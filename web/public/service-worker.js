// Retires the 2022 app's service worker.
//
// The 2022 app registered a service worker at this exact path. On phones that
// installed it, it keeps serving the old app from its cache. Browsers check
// this file for updates, find this version, and run it: it clears the old
// app's caches, removes itself, and reloads open pages, so the visitor lands
// on the new site. The new site's own service worker is /sw.js; its saved
// tour, photos and map tiles are left alone.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set(["tour-offline", "photos", "map-tiles-v2"]);
      for (const name of await caches.keys()) {
        // The old app's caches: Workbox precache and runtime caches, and "images".
        if (!keep.has(name) && (name.startsWith("workbox-") || name === "images")) await caches.delete(name);
      }
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window" });
      for (const page of pages) page.navigate(page.url);
    })(),
  );
});
