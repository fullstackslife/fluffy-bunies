/* Don't Think About Fluffy Bunnies service worker
   Network-first for HTML, CSS, and JS.
   Cache-first for audio files that exist.
   Only caches audio URLs that respond OK at install time. */

const CACHE = "fluffy-bunnies-v13-nosound";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./sw.js",
  "./manifest.webmanifest",
  "./audio/audio-manifest.json",
];

const AUDIO_CANDIDATES = [
  "./audio/breathing/inhale.mp3",
  "./audio/breathing/hold.mp3",
  "./audio/breathing/exhale.mp3",
  "./audio/breathing/inhale-again.mp3",
  "./audio/breathing/exhale-again.mp3",
  "./audio/breathing/eyes-heavy.mp3",
  "./audio/breathing/doing-great.mp3",
  "./audio/breathing/last-one.mp3",
  "./audio/breathing/sleep-now.mp3",
  "./audio/bedtime/bedtime-01.mp3",
  "./audio/bedtime/bedtime-02.mp3",
  "./audio/bedtime/bedtime-03.mp3",
  "./audio/bedtime/bedtime-04.mp3",
  "./audio/bedtime/bedtime-05.mp3",
  "./audio/bedtime/bedtime-06.mp3",
  "./audio/bedtime/bedtime-07.mp3",
  "./audio/bedtime/bedtime-08.mp3",
  "./audio/bedtime/bedtime-09.mp3",
  "./audio/bedtime/bedtime-10.mp3",
  "./audio/bedtime/bedtime-11.mp3",
  "./audio/bedtime/bedtime-12.mp3",
  "./audio/stories/story-01-the-bunny-who-was-not-being-thought-about.mp3",
  "./audio/stories/story-02-the-long-yawn.mp3",
  "./audio/stories/story-03-the-quiet-burrow.mp3",
  "./audio/stories/story-04-counting-breaths-not-bunnies.mp3",
  "./audio/stories/story-05-goodnight-fluffy-bunnies.mp3",
];

function isAudioRequest(url) {
  return /\/audio\/.+\.mp3(\?|$)/i.test(url.pathname);
}

function isShellRequest(url) {
  const path = url.pathname;
  return (
    path.endsWith("/") ||
    path.endsWith(".html") ||
    path.endsWith(".css") ||
    path.endsWith(".js") ||
    path.endsWith("manifest.webmanifest") ||
    path.endsWith("audio-manifest.json")
  );
}

async function cacheExisting(cache, urls) {
  await Promise.all(
    urls.map(async (url) => {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (response && response.ok) {
          await cache.put(url, response.clone());
        }
      } catch (_) {
        /* skip missing audio or network errors */
      }
    })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(CORE_ASSETS);
      await cacheExisting(cache, AUDIO_CANDIDATES);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (isAudioRequest(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
            }
            return response;
          })
          .catch(() => caches.match(request));
      })
    );
    return;
  }

  if (isShellRequest(url) || request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("./index.html")))
    );
  }
});
