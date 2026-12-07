// Writes dist/offline-manifest.json after each build: every photo the tour
// shows (with all its generated sizes and their byte sizes) and every audio
// file. The "Save the tour for offline" button reads it to know what to
// download and how big the download is.
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(p);
    else if (entry.name.endsWith(".html")) yield p;
  }
}

// Astro names image variants "<name>.<hash>_<variant>.webp"; everything before
// the last "_" identifies the source photo.
export const photoKey = (url) => url.slice(0, url.lastIndexOf("_") + 1);

export default function offlineManifest() {
  return {
    name: "offline-manifest",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const size = async (url) => (await stat(join(root, decodeURIComponent(url)))).size;

        const photos = new Map();
        for await (const file of htmlFiles(root)) {
          const html = await readFile(file, "utf8");
          if (html.includes('http-equiv="refresh"')) continue; // redirect stubs
          for (const [, srcset] of html.matchAll(/srcset="([^"]+)"/g)) {
            const candidates = srcset.split(",").map((c) => {
              const [url, w] = c.trim().split(/\s+/);
              return { url, w: parseInt(w, 10) };
            });
            const key = photoKey(candidates[0].url);
            if (!photos.has(key)) photos.set(key, candidates);
          }
        }
        for (const candidates of photos.values()) {
          for (const c of candidates) c.bytes = await size(c.url);
          candidates.sort((a, b) => a.w - b.w);
        }

        const audio = [];
        for (const name of (await readdir(join(root, "audio"))).sort()) {
          if (!name.endsWith(".mp3")) continue;
          const url = `/audio/${name}`;
          audio.push({ url, bytes: await size(url) });
        }

        const body = { photos: [...photos.values()], audio };
        const version = createHash("sha1").update(JSON.stringify(body)).digest("hex").slice(0, 12);
        await writeFile(join(root, "offline-manifest.json"), JSON.stringify({ version, ...body }));
        logger.info(`offline-manifest.json: ${photos.size} photos, ${audio.length} audio files`);
      },
    },
  };
}
