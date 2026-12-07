// Writes src/data/audio-durations.json: the length of each MP3 in public/audio,
// in seconds, so the Listen card can show the total time before anything loads
// (and offline). Run after adding or replacing audio: node scripts/audio-durations.mjs
// Needs ffprobe (part of ffmpeg).
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";

const dir = new URL("../public/audio/", import.meta.url);
const out = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith(".mp3")).sort()) {
  const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", new URL(f, dir).pathname]);
  out[f] = Math.round(Number(String(s).trim()));
}
writeFileSync(new URL("../src/data/audio-durations.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(out);
