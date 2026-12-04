/// <reference lib="webworker" />
// The service worker. It keeps the site working without signal:
// - every page, style, script, font and icon is saved when the site is installed;
//   pages still come from the network first when there is signal
// - photos are saved as they are viewed, and all at once by "Save the tour"
// - audio is played from the saved copy once the tour has been saved
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "@vite-pwa/workbox-swkit/precaching";
import { registerRoute, setCatchHandler } from "@vite-pwa/workbox-swkit/routing";
import { CacheFirst, StaleWhileRevalidate } from "@vite-pwa/workbox-swkit/strategies";
import { RangeRequestsPlugin } from "@vite-pwa/workbox-swkit/range-requests";
import { CacheableResponsePlugin } from "@vite-pwa/workbox-swkit/cacheable-response";
import { ExpirationPlugin } from "@vite-pwa/workbox-swkit/expiration";

declare let self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<string | { url: string; revision: string | null }> };

/** Cache filled by the "Save the tour for offline" button. Keep in sync with OfflineDownload.astro. */
const OFFLINE_CACHE = "tour-offline";
const PHOTO_CACHE = "photos";

// A new version waits until the page says it's a good moment (no narration
// playing), then takes over. See src/components/UpdatePrompt.astro.
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

// Pages: the network first, so a reload always shows the latest version of
// the tour. With no answer within a few seconds (no signal on Main Street),
// the saved copy.
const PAGE_TIMEOUT_MS = 3000;
// The friendly 404 page, saved as "/404/" (or "/404.html").
const notFoundPage = async () => (await matchPrecache("/404/")) ?? (await matchPrecache("/404.html"));
const savedPage = async (url: URL) => {
  const p = url.pathname;
  for (const key of p.endsWith("/") ? [`${p}index.html`, p] : [`${p}/index.html`, p]) {
    const hit = await matchPrecache(key);
    if (hit) return hit;
  }
  return undefined;
};
registerRoute(
  ({ request, url }) =>
    url.origin === self.location.origin &&
    (request.mode === "navigate" || (request.headers.get("accept") ?? "").includes("text/html")),
  async ({ request, url }) => {
    const network = fetch(request);
    const timeout = new Promise<undefined>((resolve) => setTimeout(resolve, PAGE_TIMEOUT_MS));
    try {
      const response = await Promise.race([network, timeout]);
      if (response) return response;
    } catch {}
    const saved = await savedPage(url);
    if (saved) return saved;
    // Nothing saved: keep waiting for the network, then the friendly 404.
    try {
      return await network;
    } catch {
      return (await notFoundPage()) ?? Response.error();
    }
  },
);

precacheAndRoute(self.__WB_MANIFEST, {
  // Old links have no trailing slash (/stop1); look up /stop1/ for them.
  urlManipulation: ({ url }) => (url.pathname.endsWith("/") ? [] : [new URL(`${url.pathname}/`, url)]),
});
cleanupOutdatedCaches();

const sameOrigin = (url: URL) => url.origin === self.location.origin;

// Photos: saved copy first, then the network. Offline, if this exact size
// isn't saved, show any saved size of the same photo.
const isPhoto = (url: URL) => sameOrigin(url) && url.pathname.startsWith("/_astro/") && /\.(webp|avif|jpe?g|png)$/.test(url.pathname);
const photoKey = (path: string) => path.slice(0, path.lastIndexOf("_") + 1);

registerRoute(
  ({ url }) => isPhoto(url),
  async ({ request, url }) => {
    const saved = await caches.match(request);
    if (saved) return saved;
    try {
      const response = await fetch(request);
      if (response.ok) (await caches.open(PHOTO_CACHE)).put(request, response.clone());
      return response;
    } catch (error) {
      const key = photoKey(url.pathname);
      for (const name of [OFFLINE_CACHE, PHOTO_CACHE]) {
        const cache = await caches.open(name);
        const match = (await cache.keys()).find((r) => new URL(r.url).pathname.startsWith(key));
        if (match) return (await cache.match(match))!;
      }
      throw error;
    }
  },
);

// Audio: from the saved tour when it's there, including the partial
// ("range") requests phones make when you skip around in a track.
registerRoute(
  ({ url }) => sameOrigin(url) && url.pathname.startsWith("/audio/"),
  new CacheFirst({
    cacheName: OFFLINE_CACHE,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new RangeRequestsPlugin()],
  }),
);

// Map tiles: show what was seen before, refresh in the background. Only
// tiles that loaded are kept (status 200); an error tile is never saved.
const TILE_CACHE = "map-tiles-v2";
registerRoute(
  ({ url }) => url.hostname === "tiles.stadiamaps.com",
  new StaleWhileRevalidate({
    cacheName: TILE_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  }),
);

// The old tile cache could hold error tiles (it saved responses it couldn't
// inspect): drop it.
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.delete("map-tiles"));
});

// A page that was never saved, while offline: show the friendly 404.
setCatchHandler(async ({ request }) => {
  if (request.destination === "document") return (await notFoundPage()) ?? Response.error();
  return Response.error();
});
