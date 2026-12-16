/* Don't Think About Fluffy Bunnies - offline cache for GitHub Pages */
const CACHE_NAME = "fluffy-bunnies-v7-real-svg-clouds";
const CORE_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./styles.css?v=7",
  "./app.js",
  "./app.js?v=7",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=7",
  "./icon-192.svg",
  "./icon-192.svg?v=7",
  "./icon-512.svg",
  "./sw.js"
];

function isCoreRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const file = path.split("/").pop() || "";
  if (request.mode === "navigate") return true;
  if (file === "" || file === "index.html") return true;
  if (file === "styles.css" || file.indexOf("styles.css") === 0) return true;
  if (file === "app.js" || file.indexOf("app.js") === 0) return true;
  if (url.search.indexOf("styles.css") !== -1) return true;
  if (url.search.indexOf("app.js") !== -1) return true;
  return false;
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      // Delete every old cache so phones cannot keep the Stop button build.
      return Promise.all(keys.map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return caches.open(CACHE_NAME).then(function (cache) {
        return cache.addAll(CORE_FILES);
      });
    }).then(function () {
      return self.clients.claim();
    }).then(function () {
      return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clients) {
        clients.forEach(function (client) {
          client.postMessage({ type: "FLUFFY_SW_UPDATED", cache: CACHE_NAME });
        });
      });
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  const core = isCoreRequest(event.request);

  // Network first for index.html, styles.css, and app.js (and all other GETs).
  // Never stale-only for those three.
  event.respondWith(
    fetch(event.request).then(function (response) {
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
        if (core || event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return undefined;
      });
    })
  );
});
