// Draws each share card (see src/lib/share-cards.ts) as a 1200 x 630 JPEG at
// build time: the text panel with satori, the photo and the final image with
// sharp. Colours and fonts are the design tokens (web/src/styles/tokens.css).
import type { APIRoute, GetStaticPaths } from "astro";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";
import { SITE_NAME } from "../../lib/seo";
import { cardUrl, shareCards, type ShareCard } from "../../lib/share-cards";

const W = 1200;
const H = 630;
const PANEL = 470;
const SLATE = "#445265"; // --slate-600
const ON_SLATE = "#D1D5CC"; // light text on slate
const TERRACOTTA = "#B4472B"; // accent bar
const PLACE = "Main Street, Beacon, NY";

const require = createRequire(import.meta.url);
const font = (file: string) => readFile(require.resolve(`@fontsource/${file}`));
let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    font("lora/files/lora-latin-600-normal.woff"),
    font("inter/files/inter-latin-400-normal.woff"),
    font("inter/files/inter-latin-600-normal.woff"),
  ]).then(([lora, inter4, inter6]) => [
    { name: "Lora", data: lora, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: inter4, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: inter6, weight: 600 as const, style: "normal" as const },
  ]));

// satori takes React-style element trees; these build them without JSX.
type Node = { type: string; props: Record<string, unknown> };
const el = (style: Record<string, unknown>, ...children: (Node | string | false | undefined)[]): Node => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children: children.filter(Boolean) },
});

const INNER = PANEL - 96; // panel width less its side padding

function panel(card: ShareCard): Node {
  const size = card.title.length <= 24 ? 60 : card.title.length <= 44 ? 50 : 42;
  const footer = [card.title !== SITE_NAME && card.kicker !== SITE_NAME && SITE_NAME, card.kicker !== PLACE && PLACE].filter(
    (l): l is string => !!l,
  );
  return el(
    { width: PANEL, height: H, boxSizing: "border-box", padding: "56px 48px 44px", flexDirection: "column", justifyContent: "space-between", background: SLATE, color: "#FFFFFF", fontFamily: "Inter" },
    el(
      { flexDirection: "column" },
      el({ width: INNER, fontSize: 22, fontWeight: 600, letterSpacing: 1.8, textTransform: "uppercase", color: ON_SLATE, lineHeight: 1.3 }, card.kicker),
      el({ width: INNER, fontFamily: "Lora", fontWeight: 600, fontSize: size, lineHeight: 1.12, marginTop: 20 }, card.title),
      el({ width: 64, height: 6, background: TERRACOTTA, marginTop: 28 }),
    ),
    el(
      { width: INNER, flexDirection: "column", color: ON_SLATE },
      ...footer.map((line, i) => el({ width: INNER, fontSize: 24, lineHeight: 1.35, fontWeight: i === 0 && footer.length > 1 ? 600 : 400 }, line)),
      card.photo.credit && el({ width: INNER, fontSize: 17, lineHeight: 1.35, marginTop: footer.length ? 16 : 0 }, `Photo: ${card.photo.credit}`),
    ),
  );
}

export const getStaticPaths = (async () =>
  (await shareCards()).map((card) => ({
    params: { card: cardUrl(card.path).replace(/^\/og\/|\.jpg$/g, "") },
    props: { card },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const card = props.card as ShareCard;
  const svg = await satori(panel(card) as never, { width: PANEL, height: H, fonts: await loadFonts() });
  // In a build, an imported image carries the path of its source file.
  const src = card.photo.src as typeof card.photo.src & { fsPath: string };
  const photo = await sharp(src.fsPath).rotate().resize(W - PANEL, H, { fit: "cover" }).toBuffer();
  const jpeg = await sharp({ create: { width: W, height: H, channels: 3, background: SLATE } })
    .composite([
      { input: Buffer.from(svg), left: 0, top: 0 },
      { input: photo, left: PANEL, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
};
