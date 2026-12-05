// Writes dist/_redirects after each build, so Cloudflare answers every 2022
// address with a permanent (301) redirect, with or without the trailing
// slash. Astro's own redirect pages (an HTML page that forwards) stay as the
// fallback for local preview and for the offline copy.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export default function cloudflareRedirects(redirects) {
  return {
    name: "cloudflare-redirects",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const lines = ["# Generated from src/data/redirects.json at build time."];
        for (const [from, to] of Object.entries(redirects)) {
          lines.push(`${from} ${to} 301`, `${from}/ ${to} 301`);
        }
        await writeFile(join(fileURLToPath(dir), "_redirects"), lines.join("\n") + "\n");
        logger.info(`_redirects: ${Object.keys(redirects).length} old addresses`);
      },
    },
  };
}
