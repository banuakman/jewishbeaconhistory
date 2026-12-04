import { defineConfig } from "astro/config";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import offlineManifest from "./src/integrations/offline-manifest.mjs";
import legacyRedirects from "./src/data/redirects.json" with { type: "json" };

// https://astro.build/config
export default defineConfig({
  site: "https://www.jewishbeaconhistory.com",
  trailingSlash: "always",
  // Every URL of the 2022 app keeps working and forwards to its new address.
  redirects: legacyRedirects,
  integrations: [
    offlineManifest(),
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
