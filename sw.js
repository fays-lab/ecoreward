const CACHE = "ecoreward-v3";
const SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./config.js",
  "./supabase.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // Never cache the service worker itself, API calls, or non-GET requests
  if (e.request.method !== "GET" || url.pathname.endsWith("sw.js") || url.hostname.includes("supabase")) return;

  // Static app files: cache-first (fast, works offline)
  if (url.origin === self.location.origin && !url.pathname.includes("/api/")) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const fetchPromise = fetch(e.request).then(res => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone));
          }
          return res;
        }).catch(() => hit);
        return hit || fetchPromise;
      })
    );
    return;
  }

  // Everything else (Supabase, fonts, external): network-only
  e.respondWith(fetch(e.request));
});
