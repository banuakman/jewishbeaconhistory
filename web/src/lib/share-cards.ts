// Share cards: the 1200 x 630 picture that link previews show (Messages,
// WhatsApp, Facebook, LinkedIn, Slack, X, AI tools). Layout A, approved by
// Banu 2026-12-20: a slate panel on the left with the page's name, the photo
// on the right with its credit in the panel. Everything comes from the
// Markdown; src/pages/og/[...card].jpg.ts draws them at build time.
import type { ImageMetadata } from "astro";
import { getCollection } from "astro:content";
import { SITE_NAME } from "./seo";

export type ShareCard = {
  /** The page this card is for, e.g. "/stops/1/" */
  path: string;
  /** The small line above the name, e.g. "Stop 1 of 10" */
  kicker: string;
  title: string;
  photo: { src: ImageMetadata; credit?: string };
};

/** Where a page's card is served. */
export const cardUrl = (path: string) => `/og/${path === "/" ? "home" : path.replace(/^\/|\/$/g, "")}.jpg`;

/** Which photo a card uses, when the first photo isn't the best one for a
 *  small preview (its index in the page's photo list). */
const PICK: Record<string, number> = {
  // Stop 1 opens with today's Polhill Park; its 1906 view of Beskin's and
  // Snidaman's on Bank Square reads better small, and stands for the walk.
  "/": 4,
  "/stops/1/": 4,
};

let cache: Promise<ShareCard[]> | undefined;

/** Every share card on the site, one per indexed page. */
export function shareCards(): Promise<ShareCard[]> {
  return (cache ??= build());
}

async function build(): Promise<ShareCard[]> {
  const stops = (await getCollection("stops")).sort((a, b) => a.data.number - b.data.number);
  const businesses = await getCollection("businesses");
  const partners = await getCollection("partners");
  const total = stops.length;
  const photo = (path: string, photos: ShareCard["photo"][]) => photos[PICK[path] ?? 0] ?? photos[0];
  const sitePhoto = photo("/", stops[0].data.photos);

  const cards: ShareCard[] = [
    { path: "/", kicker: "Main Street, Beacon, NY", title: SITE_NAME, photo: sitePhoto },
    { path: "/businesses/", kicker: SITE_NAME, title: "Businesses on the walk", photo: sitePhoto },
    { path: "/photos/", kicker: SITE_NAME, title: "Photo archive", photo: sitePhoto },
    { path: "/credits/", kicker: SITE_NAME, title: "Credits", photo: sitePhoto },
  ];
  for (const s of stops) {
    const path = `/stops/${s.data.number}/`;
    cards.push({ path, kicker: `Stop ${s.data.number} of ${total}`, title: s.data.title, photo: photo(path, s.data.photos) });
  }
  for (const b of businesses) {
    const path = `/stops/${b.id}/`;
    const hub = stops.find((s) => s.data.number === b.data.stop)!;
    const photos = b.data.photos.length ? b.data.photos : hub.data.photos;
    cards.push({ path, kicker: `Stop ${hub.data.number}: ${hub.data.title}`, title: b.data.title, photo: photo(path, photos) });
  }
  for (const p of partners) {
    const path = `/${p.id}/`;
    cards.push({ path, kicker: SITE_NAME, title: p.data.title, photo: p.data.photos.length ? photo(path, p.data.photos) : sitePhoto });
  }
  return cards;
}
