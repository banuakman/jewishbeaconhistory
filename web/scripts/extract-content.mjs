// One-off migration: reads the old Create React App source (../src/App.js)
// and writes one Markdown file per stop / business / partner into src/content.
// Kept in the repo as a record of how the content was moved; safe to delete
// once the old app is retired.
//
// Usage (from web/):  node scripts/extract-content.mjs
import { parse } from "@babel/parser";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, "..");
const oldApp = path.resolve(webRoot, "../src/App.js");
const contentDir = path.join(webRoot, "src/content");
const overrides = JSON.parse(
  fs.readFileSync(path.join(here, "content-overrides.json"), "utf8"),
);

// Coordinates copied from the old src/Components/Map/index.jsx
const coords = {
  "/stop1": [41.50824, -73.97739],
  "/stop2": [41.50818, -73.97517],
  "/stop3": [41.50644, -73.97276],
  "/stop4": [41.50531, -73.97095],
  "/stop5": [41.50492, -73.96988],
  "/stop6": [41.50336, -73.96727],
  "/stop7": [41.50239, -73.96602],
  "/stop8": [41.50193, -73.96439],
  "/stop9": [41.50269, -73.96314],
  "/stop10": [41.50166, -73.9611],
  "/beaconhebrewalliance": [41.50522126463467, -73.96568542352239],
  "/beaconhistoricalsociety": [41.504112456175555, -73.95916229102383],
};
const partnerIds = {
  "/beaconhebrewalliance": "beacon-hebrew-alliance",
  "/beaconhistoricalsociety": "beacon-historical-society",
};

const ast = parse(fs.readFileSync(oldApp, "utf8"), {
  sourceType: "module",
  plugins: ["jsx"],
});

// ---------- tiny AST helpers ----------
function walk(node, fn) {
  if (!node || typeof node.type !== "string") return;
  fn(node);
  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "start" || key === "end") continue;
    const v = node[key];
    if (Array.isArray(v)) v.forEach((c) => walk(c, fn));
    else if (v && typeof v.type === "string") walk(v, fn);
  }
}
const elName = (el) => el.openingElement.name.name;
function attr(el, name) {
  const a = el.openingElement.attributes.find((x) => x.name?.name === name);
  if (!a) return undefined;
  if (a.value === null) return true;
  if (a.value.type === "StringLiteral") return a.value.value;
  return evalNode(a.value.expression);
}
function jsxText(el) {
  return el.children
    .map((c) =>
      c.type === "JSXText"
        ? c.value.replace(/\s+/g, " ")
        : c.type === "JSXExpressionContainer"
          ? String(evalNode(c.expression) ?? "")
          : "",
    )
    .join("")
    .trim();
}
function evalNode(n) {
  switch (n.type) {
    case "StringLiteral":
    case "NumericLiteral":
    case "BooleanLiteral":
      return n.value;
    case "TemplateLiteral":
      return n.quasis.map((q) => q.value.cooked).join("");
    case "ArrayExpression":
      return n.elements.map(evalNode);
    case "ObjectExpression":
      return Object.fromEntries(
        n.properties.map((p) => [p.key.name ?? p.key.value, evalNode(p.value)]),
      );
    case "JSXElement": {
      const name = elName(n);
      if (name === "br") return { br: true };
      if (name === "a") return { link: attr(n, "href"), text: jsxText(n) };
      throw new Error("Unexpected JSX in data: " + name);
    }
    default:
      throw new Error("Unhandled node " + n.type);
  }
}
function find(root, name) {
  const out = [];
  walk(root, (n) => {
    if (n.type === "JSXElement" && elName(n) === name) out.push(n);
  });
  return out;
}

// ---------- text conversion ----------
function toMarkdown(parts) {
  if (!parts) return "";
  if (typeof parts === "string") parts = [parts];
  const raw = parts
    .map((p) =>
      typeof p === "string"
        ? p
        : p.br
          ? "\n"
          : `[${p.text}](${p.link})`,
    )
    .join("");
  return raw
    .split(/\n{2,}/)
    .map((para) =>
      para
        .split("\n")
        .map((l) => l.replace(/[ \t]+/g, " ").trim())
        .filter(Boolean)
        .join("  \n"),
    )
    .filter(Boolean)
    .join("\n\n");
}
function parseCredits(parts) {
  const map = {};
  if (!parts) return map;
  for (const p of parts) {
    if (typeof p !== "string") continue;
    const m = p.trim().match(/^\((\d+)\)\s*(.+)$/);
    if (m) map[m[1]] = m[2].trim();
  }
  return map;
}
function splitCaption(caption, credits) {
  const m = caption.match(/^(.*?)\s*\((\d+)\)\s*$/s);
  if (!m) return { caption: caption.trim() };
  return { caption: m[1].trim(), credit: credits[m[2]] };
}

// ---------- YAML output ----------
const q = (s) => JSON.stringify(s); // JSON strings are valid YAML
function yaml(obj, indent = 0) {
  const pad = "  ".repeat(indent);
  let out = "";
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      if (!v.length) continue;
      out += `${pad}${k}:\n`;
      for (const item of v) {
        if (typeof item === "object") {
          const lines = yaml(item, indent + 2).split("\n").filter(Boolean);
          out += `${pad}  - ${lines[0].trim()}\n`;
          for (const l of lines.slice(1)) out += `${l}\n`;
        } else out += `${pad}  - ${typeof item === "string" ? q(item) : item}\n`;
      }
    } else if (typeof v === "object") {
      out += `${pad}${k}:\n${yaml(v, indent + 1)}`;
    } else out += `${pad}${k}: ${typeof v === "string" ? q(v) : v}\n`;
  }
  return out;
}
function writeEntry(file, data, body) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `---\n${yaml(data)}---\n\n${body.trim()}\n`);
}

// ---------- read every <Route> ----------
const routes = [];
for (const route of find(ast, "Route")) {
  const p = attr(route, "path");
  const elementAttr = route.openingElement.attributes.find(
    (a) => a.name.name === "element",
  );
  const root = elementAttr.value.expression;
  const one = (name) => find(root, name)[0];
  const header = one("Header");
  const slider = one("Slider");
  const audio = one("AudioPlayer");
  const desc = one("Description");
  const crumbs = one("Breadcrumb");
  const credits = one("PhotoCredits");
  routes.push({
    path: p,
    pageTitle: header && attr(header, "text"),
    slides: slider ? attr(slider, "sliderdata") : [],
    audio: audio && attr(audio, "audiofile"),
    heading: desc && attr(desc, "header"),
    text: desc && attr(desc, "text"),
    stopno: crumbs && Number(attr(crumbs, "stopno")),
    links: find(root, "Link").map((l) => ({
      text: attr(l, "text"),
      to: attr(l, "to"),
    })),
    credits: parseCredits(credits && attr(credits, "credits")),
  });
}

// link label + order of each business, as listed on its hub stop
const linkInfo = {};
for (const r of routes)
  r.links.forEach(
    (l, i) => (linkInfo[l.to.toLowerCase()] = { label: l.text, order: i + 1 }),
  );

const photoDir = "../../assets/photos"; // relative to the entry file
const redirects = {};
const report = [];
let counts = { stops: 0, businesses: 0, partners: 0 };

for (const r of routes) {
  if (r.path === "/" || r.path === "/credits") continue;
  const ov = overrides[r.path] ?? {};
  const slides = ov.photos
    ? ov.photos
    : r.slides.map((s) => ({
        file: path.basename(s.imglink),
        ...splitCaption(s.caption, r.credits),
      }));
  const depth = /^\/stop\d+_/.test(r.path) ? "../" : "";
  const photos = slides.map((s) => ({
    src: `${depth}${photoDir}/${s.file}`,
    caption: s.caption,
    credit: s.credit,
    alt: s.alt,
  }));
  const body = ov.body ?? toMarkdown(r.text);
  const title = ov.title ?? r.heading ?? r.pageTitle;
  const audio = r.audio && /\.mp3$/i.test(r.audio) ? path.basename(r.audio) : undefined;
  if (r.audio && !audio) report.push(`${r.path}: skipped non-mp3 audio ${r.audio}`);
  if (ov.note) report.push(`${r.path}: ${ov.note}`);

  const stopMatch = r.path.match(/^\/stop(\d+)$/);
  const bizMatch = r.path.match(/^\/stop(\d+)_(.+)$/);
  if (stopMatch) {
    const n = Number(stopMatch[1]);
    const [lat, lng] = coords[r.path];
    writeEntry(
      path.join(contentDir, "stops", `${n}.md`),
      {
        number: n,
        title,
        lat,
        lng,
        audio,
        partners: r.links.map((l) => partnerIds[l.to]).filter(Boolean),
        photos,
      },
      body,
    );
    redirects[r.path] = `/stops/${n}/`;
    counts.stops++;
  } else if (bizMatch) {
    const n = Number(bizMatch[1]);
    const slug = (ov.slug ?? bizMatch[2])
      .replace(/([a-z])([A-Z])/g, "$1-$2")
      .toLowerCase();
    const info = linkInfo[r.path.toLowerCase()];
    if (!info)
      report.push(
        `${r.path}: the old hub stop page never linked to this page; it is now listed on stop ${n}`,
      );
    writeEntry(
      path.join(contentDir, "businesses", String(n), `${slug}.md`),
      {
        stop: n,
        order: info?.order ?? 99,
        title,
        listLabel: info?.label ?? title,
        audio,
        photos,
      },
      body,
    );
    redirects[r.path] = `/stops/${n}/${slug}/`;
    counts.businesses++;
  } else if (partnerIds[r.path]) {
    const id = partnerIds[r.path];
    const [lat, lng] = coords[r.path];
    writeEntry(
      path.join(contentDir, "partners", `${id}.md`),
      {
        title,
        shortName: id === "beacon-hebrew-alliance" ? "BHA" : "BHS",
        lat,
        lng,
        photos,
      },
      body,
    );
    redirects[r.path] = `/${id}/`;
    counts.partners++;
  } else report.push(`${r.path}: not migrated (unknown page type)`);
}

// home intro
const home = routes.find((r) => r.path === "/");
fs.mkdirSync(path.join(contentDir, "pages"), { recursive: true });
fs.writeFileSync(
  path.join(contentDir, "pages", "home.md"),
  `---\ntitle: "Jewish Beacon History Walk"\n---\n\n${toMarkdown(home.text)}\n`,
);

fs.mkdirSync(path.join(webRoot, "src/data"), { recursive: true });
fs.writeFileSync(
  path.join(webRoot, "src/data/redirects.json"),
  JSON.stringify(redirects, null, 2) + "\n",
);

// which photo files does the content need?
const needed = new Set();
for (const f of fs.readdirSync(contentDir, { recursive: true })) {
  if (!String(f).endsWith(".md")) continue;
  const txt = fs.readFileSync(path.join(contentDir, String(f)), "utf8");
  for (const m of txt.matchAll(/assets\/photos\/([^"\n]+)/g)) needed.add(m[1]);
}
fs.writeFileSync(
  path.join(webRoot, "src/data/photo-manifest.json"),
  JSON.stringify([...needed].sort(), null, 2) + "\n",
);

console.log(counts, `photos referenced: ${needed.size}`);
if (report.length) console.log("NOTES:\n - " + report.join("\n - "));
