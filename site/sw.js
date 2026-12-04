/*
 * Keeps Gravity working offline once it has loaded.
 *
 * - On install, every file of the site (PRECACHE) is fetched fresh and kept on this device.
 * - Pages (HTML) come from the network when there is one, so a new version shows at once;
 *   offline, the kept copy is used.
 * - Everything else (styles, scripts, fonts) comes from the kept copy, which is refreshed in
 *   the background.
 * Raise VERSION when files are added, removed or renamed. tests/check_site.mjs fails if
 * PRECACHE doesn't list every file of the site.
 */
const VERSION = "gravity-2";
const PRECACHE = [
  "./",
  "index.html",
  "kepler.html",
  "orbits.html",
  "constants.html",
  "manifest.webmanifest",
  "css/site.css",
  "js/constants.js",
  "js/physics.js",
  "js/site.js",
  "js/cannon.js",
  "js/orbit-calc.js",
  "js/ellipse-lab.js",
  "js/areas-lab.js",
  "js/constants-page.js",
  "fonts/source-serif-4-opsz.woff2",
  "fonts/source-serif-4-italic.woff2",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "vendor/katex/katex.min.css",
  "vendor/katex/katex.min.js",
  "vendor/katex/contrib/auto-render.min.js",
  "vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    // Pages: network first, the kept copy when offline.
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        const cache = await caches.open(VERSION);
        cache.put(req, res.clone());
        return res;
      } catch (e) {
        return (await caches.match(req, { ignoreSearch: true })) || caches.match("index.html");
      }
    })());
    return;
  }

  // Everything else: the kept copy at once, refreshed in the background.
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const kept = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => kept);
    if (kept) { event.waitUntil(fresh); return kept; }
    return fresh;
  })());
});
