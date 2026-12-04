// Small build-time helpers for the tour pages. Everything here runs when the
// site is built, so the results are in the HTML and work offline.
import durations from "../data/audio-durations.json";

/** Walking time between two points: straight-line distance plus 20%, at
 *  80 metres a minute, rounded up to a whole minute (at least 1). */
export function walkMinutes(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  const metres = 2 * R * Math.asin(Math.sqrt(h));
  return Math.max(1, Math.ceil((metres * 1.2) / 80));
}

export type Established = {
  /** What to show after "Established" */
  label: string;
  /** For sorting: the earliest year mentioned (a decade counts as its first year) */
  year?: number;
};

const warned = new Set<string>();

/** Reads the "Date established:" (or "Dates established:") line from a
 *  business's text. The text itself is never changed. A value that doesn't
 *  parse cleanly is shown as written and reported at build time. */
export function established(id: string, body = ""): Established | undefined {
  const m = body.match(/^Dates? established:\s*(.+?)\s*$/im);
  if (!m) return undefined;
  const raw = m[1];
  const years = [...raw.matchAll(/\b(1[6-9]\d\d|20\d\d)(?:'?s)?(?=\b|\s|$|\))/g)].map((y) => Number(y[1]));
  const clean = /^(1[6-9]\d0|20\d0)'?s$|^(1[6-9]\d\d|20\d\d)$/;
  const single = raw.match(clean);
  if (single) {
    const decade = single[1];
    return { label: decade ? `${decade}s` : raw, year: Number(decade ?? single[2]) };
  }
  if (years.length > 1) {
    const earliest = Math.min(...years);
    return { label: String(earliest), year: earliest };
  }
  if (!warned.has(id)) {
    warned.add(id);
    console.warn(`[established] ${id}: "${raw}" doesn't parse cleanly; shown as written. Please check the source text.`);
  }
  return { label: raw, year: years[0] };
}

/** Length of an audio file in seconds, from src/data/audio-durations.json. */
export function audioSeconds(file?: string): number | undefined {
  return file ? (durations as Record<string, number>)[file] : undefined;
}

export const fmtTime = (s = 0) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
