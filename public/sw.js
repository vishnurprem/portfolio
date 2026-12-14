/*
 * Offline support for the sketch site.
 * - Pages: network first; the last good copy is kept, so returning visitors can reopen them offline.
 * - Build assets, fonts, images, Lottie files: cache first (their URLs change when they change).
 * - Anything else offline: the /sketch/offline screen, where the game still plays.
 * Bump VERSION to drop every old cache.
 */
const VERSION = "v2";
const PAGES = `vrp-pages-${VERSION}`;
const ASSETS = `vrp-assets-${VERSION}`;
const OFFLINE_URL = "/sketch/offline";

/** Fetch a page and cache it together with the scripts, styles and fonts it references. */
async function cachePageWithAssets(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return;
  const html = await res.clone().text();
  const pages = await caches.open(PAGES);
  await pages.put(url, res);
  const urls = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\/(?:_next\/static|images|fonts)\/[^"]+)"/g)) urls.add(m[1].replace(/&amp;/g, "&"));
  const assets = await caches.open(ASSETS);
  await Promise.all([...urls].map((u) => assets.add(u).catch(() => {})));
}

self.addEventListener("install", (event) => {
  event.waitUntil(cachePageWithAssets(OFFLINE_URL).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("vrp-") && k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isAsset = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/_next/image") ||
  url.pathname.startsWith("/images/") ||
  url.pathname.startsWith("/prototypes/") ||
  /\.(?:woff2?|svg|png|jpe?g|webp|avif|json|mp4)$/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_vercel/") || url.pathname === "/sw.js") return;

  // full page loads
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && (url.pathname.startsWith("/sketch") || (url.pathname === "/" && /vishnurprem\.com$/.test(url.hostname)))) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(url.pathname, { cacheName: PAGES })) || (await caches.match(OFFLINE_URL)) || Response.error()),
    );
    return;
  }

  // fingerprinted assets, images, fonts, animations
  if (isAsset(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && res.type === "basic") {
              const copy = res.clone();
              caches.open(ASSETS).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // in-app navigation data and anything else: network, falling back to a cached copy
  event.respondWith(fetch(req).catch(async () => (await caches.match(req)) || Response.error()));
});
