// Copies every photo the content references from the old app's
// public/images folder into src/assets/photos, capped at 1600px wide.
// Astro then generates the smaller responsive sizes at build time.
//
// Usage (from web/):  node scripts/resize-photos.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.resolve(webRoot, "../public/images");
const outDir = path.join(webRoot, "src/assets/photos");
const manifest = JSON.parse(
  fs.readFileSync(path.join(webRoot, "src/data/photo-manifest.json"), "utf8"),
);
fs.mkdirSync(outDir, { recursive: true });

let before = 0, after = 0;
const missing = [];
for (const name of manifest) {
  const src = path.join(srcDir, name);
  if (!fs.existsSync(src)) { missing.push(name); continue; }
  const out = path.join(outDir, name);
  await sharp(src)
    .rotate() // respect EXIF orientation
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  before += fs.statSync(src).size;
  after += fs.statSync(out).size;
}
const mb = (n) => (n / 1048576).toFixed(1) + " MB";
console.log(`${manifest.length - missing.length} photos: ${mb(before)} -> ${mb(after)}`);
if (missing.length) console.log("MISSING:", missing.join(", "));
