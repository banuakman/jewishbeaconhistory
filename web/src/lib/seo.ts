// Build-time helpers for search engines, AI tools and link previews: short
// page summaries and schema.org structured data (JSON-LD). Everything is
// taken from the existing Markdown; nothing here adds new content.
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { audioSeconds } from "./tour";

export const SITE = "https://www.jewishbeaconhistory.com";
export const SITE_NAME = "Jewish Beacon History Walk";
export const abs = (path: string) => new URL(path, SITE).href;

/** The two organizations that produced the walk (from the credits page). */
export const PRODUCERS = [
  { "@type": "Organization", "@id": `${SITE}/beacon-hebrew-alliance/#org`, name: "Beacon Hebrew Alliance", url: "https://www.beaconhebrewalliance.org/" },
  { "@type": "Organization", "@id": `${SITE}/beacon-historical-society/#org`, name: "Beacon Historical Society", url: "https://www.beaconhistorical.org/" },
];
const producerRefs = PRODUCERS.map((p) => ({ "@id": p["@id"] }));

const BEACON = { "@type": "City", name: "Beacon, New York" };

/** The "Key: value" lines at the top of a business or partner text. */
export function facts(body = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/^([A-Z][A-Za-z ]{1,30}):\s*(.+?)\s*$/gm)) {
    out[m[1].trim()] ??= m[2].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  }
  return out;
}

/** A plain-text summary of a page: its first paragraph that is prose (not a
 *  "Key: value" line or a heading), cut at a word boundary. */
export function summary(body = "", max = 160): string | undefined {
  const para = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith("#") && !p.split("\n").every((l) => /^[A-Z][A-Za-z ]{1,30}:\s/.test(l.trim())));
  if (!para) return undefined;
  const text = para
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
}

/** A 1200px-wide JPEG of a photo for link previews (og:image). */
export async function shareImage(src: ImageMetadata) {
  const img = await getImage({ src, width: Math.min(1200, src.width), format: "jpeg", quality: 80 });
  return { url: abs(img.src), width: img.attributes.width as number, height: img.attributes.height as number };
}

type Photo = { src: ImageMetadata; caption: string; credit?: string };

/** schema.org ImageObjects for a page's photos, with caption and credit. */
export async function imageObjects(photos: Photo[]) {
  return Promise.all(
    photos.map(async (p) => {
      const img = await getImage({ src: p.src, width: Math.min(1600, p.src.width), format: "webp" });
      return {
        "@type": "ImageObject",
        contentUrl: abs(img.src),
        caption: p.caption,
        ...(p.credit && { creditText: p.credit }),
      };
    }),
  );
}

/** The audio guide for a page, as a schema.org AudioObject. */
export function audioObject(file: string | undefined, name: string) {
  if (!file) return undefined;
  const s = audioSeconds(file);
  return {
    "@type": "AudioObject",
    name,
    contentUrl: abs(`/audio/${file}`),
    encodingFormat: "audio/mpeg",
    ...(s && { duration: `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S` }),
  };
}

/** Breadcrumbs, from Home down to the current page. */
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Tour map", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** A postal address in Beacon, from the text's "Address" line. */
export function beaconAddress(street?: string) {
  if (!street) return undefined;
  return { "@type": "PostalAddress", streetAddress: street, addressLocality: "Beacon", addressRegion: "NY", addressCountry: "US" };
}

export const ref = {
  site: { "@id": `${SITE}/#website` },
  tour: { "@id": `${SITE}/#tour` },
  producers: producerRefs,
  beacon: BEACON,
};
