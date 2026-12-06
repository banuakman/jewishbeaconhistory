import { defineConfig } from "astro/config";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import sitemap from "@astrojs/sitemap";
import offlineManifest from "./src/integrations/offline-manifest.mjs";
import cloudflareRedirects from "./src/integrations/cloudflare-redirects.mjs";
import legacyRedirects from "./src/data/redirects.json" with { type: "json" };

// https://astro.build/config
export default defineConfig({
  site: "https://www.jewishbeaconhistory.com",
  trailingSlash: "always",
  // Every URL of the 2022 app keeps working and forwards to its new address.
  redirects: legacyRedirects,
  integrations: [
    offlineManifest(),
    // 301 redirects for the old addresses on Cloudflare (dist/_redirects).
    cloudflareRedirects(legacyRedirects),
    // sitemap-index.xml for search engines (listed in robots.txt). Leaves out
    // the hidden style guide and the old addresses that only redirect.
    sitemap({
      filter: (page) =>
        !page.includes("/styleguide/") &&
        !Object.keys(legacyRedirects).some((from) => page === `https://www.jewishbeaconhistory.com${from}/`),
    }),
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
        theme_color: "#445265",
        background_color: "#f4efe6",
        // "any" icons are the 2022 artwork as-is (full tree on the rounded
        // navy square). The "maskable" ones put the same tree inside the
        // middle 80% safe zone on solid navy, so circle and squircle masks
        // never clip it. Never mark one file as both.
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icon-1024.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
          { src: "/icons/icon-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      // Our own service worker (src/sw.ts) so photos and audio can be saved
      // for offline use. The list of files to install is injected at build.
      strategies: "buildSW",
      buildSW: {
        swSrc: "src/sw.ts",
        globPatterns: ["**/*.{html,css,js,svg,png,ico,woff2}"],
        globIgnores: ["**/_astro/*.{jpg,jpeg,webp}", "service-worker.js"],
      },
    }),
  ],
});
