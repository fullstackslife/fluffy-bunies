/* Don't Think About Fluffy Bunnies - offline cache for GitHub Pages */
const CACHE_NAME = "fluffy-bunnies-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./styles.css?v=5",
  "./app.js",
  "./app.js?v=5",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=5",
  "./icon-192.svg",
  "./icon-192.svg?v=5",
  "./icon-512.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) return caches.delete(key);
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    }).then(function () {
      return self.clients.matchAll({ type: "window" }).then(function (clients) {
        clients.forEach(function (client) {
          client.postMessage({ type: "FLUFFY_SW_UPDATED", cache: CACHE_NAME });
        });
      });
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  // Always try network first so phones leave the old bunny-to-cloud build behind.
  event.respondWith(
    fetch(event.request, { cache: "no-store" }).then(function (response) {
      if (response && response.status === 200 && response.type !== "opaque") {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return undefined;
      });
    })
  );
});
