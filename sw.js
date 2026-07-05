/* Jobber Pipeline — service worker.
   Strategy:
   - App shell (this origin): cache-first, so the app opens instantly and works
     offline. Bump CACHE when the shell changes (export_mobile.py rewrites this).
   - CDN libs (React/Tailwind): stale-while-revalidate, cached on first use.
   - Data (the GitHub Gist API): never cached here — the app keeps its own
     last-good copy in localStorage and shows that when offline.
*/
const CACHE = "jobber-shell-v3";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never intercept the data API — the app handles its own offline fallback.
  if (url.hostname === "api.github.com" || url.hostname === "api.anthropic.com" ||
      url.hostname.endsWith("githubusercontent.com")) {
    return;
  }

  // Same-origin shell: cache-first.
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
    return;
  }

  // Cross-origin CDN: stale-while-revalidate.
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      const network = fetch(req).then((res) => {
        if (res && res.status === 200) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
