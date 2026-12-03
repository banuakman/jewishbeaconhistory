import { defineConfig } from "astro/config";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import legacyRedirects from "./src/data/redirects.json" with { type: "json" };

// https://astro.build/config
export default defineConfig({
  site: "https://www.jewishbeaconhistory.com",
  trailingSlash: "always",
  // Every URL of the 2022 app keeps working and forwards to its new address.
  redirects: legacyRedirects,
  integrations: [
    AstroPWAIntegration({
      registerType: "prompt",
      manifest: {
        name: "Jewish Beacon History Walk",
        short_name: "Beacon Walk",
        description:
          "A free self-guided walking tour of the Jewish businesses that once lined Main Street in Beacon, NY.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#816638",
        background_color: "#ffffff",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/icon-1024.png", sizes: "1024x1024", type: "image/png" },
          {
            src: "/icons/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Pages, styles, scripts, fonts and icons are available offline
        // as soon as the app is installed. Photos are cached as they are
        // viewed; audio and a "download the whole tour" option come later.
        globPatterns: ["**/*.{html,css,js,svg,png,ico,woff2}"],
        globIgnores: ["**/_astro/*.{jpg,jpeg,webp}"],
        navigateFallback: "/404.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.startsWith("/_astro/") &&
              /\.(webp|jpe?g|png)$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: "photos",
              expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 180 },
            },
          },
          {
            urlPattern: ({ url }) => url.hostname === "tiles.stadiamaps.com",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "map-tiles",
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
