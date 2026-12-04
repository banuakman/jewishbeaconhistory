# Jewish Beacon History Walk: redesign brief for Claude Code

From Banu's planning conversation, Dec 3, 2026. This replaces "keep the current
look" in the phase 1 plan and in `CLAUDE.md`. Please read it, then propose how
it changes step 0 (design system) and steps 1 to 3 before building anything.
Save this file in the repo (suggested: `docs/2026-12-03-redesign-brief.md`) and
update `CLAUDE.md` to point to it.

From now on Claude Code is the only place that writes code and deploys. The
planning chat will not push to the repo again.

## 1. Branch and hosting

- Keep working on `astro-rebuild`. Cloudflare already uses it as the production
  branch, so there is no reason to move to `main`.
- Do not merge to `main` until switch-over. The root `package.json` build script
  now builds the new site, and Heroku still deploys `main` with the old app's
  start command, so a merge could break the live site.
- Before switch-over: Banu turns off Heroku automatic deploys, the current
  `main` commit gets a tag (suggested `live-2022`), then the domain and Google
  Analytics move. Analytics waits until then.
- Preview addresses change with each push. Banu will try a wildcard
  (`*.banu-9cb.workers.dev`) in Stadia Maps.
- Test old links without a trailing slash (`/stop1`) on the Cloudflare preview.
  They returned 404 in local preview.

## 2. Who uses it

Two situations, one set of content:

- **On Main Street, on a phone.** People mostly listen and look at photos. Some
  prefer to read. They follow the map with their own location on it.
- **At a desk.** A good share of visitors never walk the route. They browse the
  stops, the businesses and the photos.

This is Anna Brady Marcus's research project. Do not add content layers she did
not write (no timeline, no themes, no photo categories), and do not create new
writing or tagging work for her. Her photo caption and credit are the only text
shown with a photo.

## 3. Look

Warm base, with the slate blue from the printed postcard as the second color so
the site and the postcard belong together.

| Role | Value |
| --- | --- |
| Page background (paper) | `#F4EFE6` |
| Card / raised surface | `#FFFDF8` |
| Band / inactive tab track | `#E6DED0` |
| Hairline | `#DDD3C2` |
| Text | `#2A2520` |
| Muted text | `#6B6257` |
| Slate (postcard): top bar, numbered pins, route line, next-stop bar | `#445265` |
| Terracotta: play button, primary buttons, current stop pin, progress | `#B4472B` |
| Light text on slate (labels) | `#D1D5CC` |
| Your-location dot | `#1A73E8` with a soft halo |
| Map ground / water (if tiles are ever self-hosted or restyled) | `#ECE5D8` / `#C9D6D8` |

- Headings: Lora 600. Body and UI: Inter (400, 600, 700).
- White text on slate and on terracotta both pass 4.5:1. The old orange
  `#e86c4f` is retired.
- No emoji, no gradients. Touch targets at least 44px.
- The `/styleguide/` page and shared tokens in step 0 are still wanted. Build
  them from this table.

## 4. Mobile

### Stop page, top to bottom

1. Slate top bar: back to Map, "Stop 1 of 10", menu button (all stops,
   businesses, credits).
2. Photo, full width. Dots show position. A button opens the photo full screen.
3. Anna's caption and credit.
4. Stop title.
5. **Listen / Read tabs**, equal weight. The choice is remembered for the next
   stop.
   - Listen: a card with a large play button, progress bar and times. Nothing
     else in the card (no narrator credit, no hints).
   - Read: the stop text.
6. "Businesses at this stop": a list with thumbnail, name and "Established
   &lt;year&gt;".
7. Slate bar at the bottom: "Next, about a N minute walk" and the next stop.
   The minutes are computed from the coordinates.

### Photos and narration

- While audio plays, photos may advance with it. A small control on the photo
  ("Photos follow the audio") pauses that. Anything that moves by itself must
  have a visible pause.
- Any touch on the photos (swipe, or opening full screen) stops the
  auto-advance. Audio keeps playing.
- Full screen: dark background, pinch to zoom, swipe, caption and credit, a
  small audio control, and a "Follow audio" button to rejoin.
- If syncing photos to audio needs per-photo timestamps that do not exist,
  say so and propose the simplest version (for example even spacing across the
  clip) before building. Do not ask Anna for timings.

### Map page

- Map with numbered pins and a dotted route line between the stops.
- The visitor's location on the map, as in the 2022 site, plus a "My location"
  button. Ask for permission only when they press it.
- "Save the tour to this phone" card with the line "Use it offline on your
  walk" (one line, no wrapping) and a Save button. This is the phase 1 download
  feature.
- The ten stops as a list, then links to All businesses and Credits.
- No short walk / long walk choice.

## 5. Desktop

- Slate top bar: site name, then **Tour map, Businesses, Photo archive,
  Credits**.
- **Tour map** is a split screen. The map stays on the left and acts as the
  menu; clicking a number jumps to that stop. The story scrolls on the right:
  stop number, title, photo with previous/next arrows, caption, a compact audio
  player, the text, business cards, and a link to the next stop.
- The map shows stops only (and BHA and BHS). No pins for businesses.
- The split-screen must not replace real pages. Every stop and business keeps
  its own URL with full HTML content (see section 7).
- **Businesses**: all 18 on one page, sortable by stop, by year established,
  and A to Z. The year comes from the "Date established" line already in each
  business's text. Parse it into frontmatter; do not ask Anna for new data.
  - Decades ("1930s") sort as the first year of the decade.
  - The Tailors page has several dates; sort it by the earliest (1848).
  - The Beacon Theatre page says "1934s". Flag it for Banu and Anna rather than
    silently fixing it.
- **Photo archive**: all photos in a grid, opening large with caption and
  credit. Filter by stop and by business. A year filter is optional, and only
  if years can be read reliably from the existing captions.
- No timeline, no themes page, no "play the whole tour".

## 6. Credits

Credits must be easy to reach on both phone and desktop: in the desktop top
bar, in the mobile menu, and at the end of the mobile stop list.

## 7. SEO and agent visibility

- Every stop, business and partner page is static HTML at its own URL with the
  full text in the page.
- Structured data (JSON-LD): the tour as a trip with ordered stops; each stop
  as a place with coordinates; photos with their credits; the narration text
  marked as the audio transcript.
- `sitemap.xml`, a canonical URL and a share image per page.
- Alt text for every photo (phase 2). Write it from what the photo shows plus
  Anna's caption; she does not need to supply it.
- An `llms.txt` with a short summary and links to each stop.
- A last-updated date and a "how to cite" line per page.
- Open question for Banu and BHS: allow AI crawlers in `robots.txt`? The
  planning chat suggested yes for a public history project. Not decided.

## 8. Map tiles

The 2022 site already used Stadia Maps ("alidade_smooth") with Leaflet, so
nothing changes there for now. When building the offline download, look at
bundling tiles for the small Main Street area so the map works without signal.
Propose it first; it is not approved.

## 9. Still open

1. First-visit note wording (Banu to review).
2. Keep the stop 8 and stop 9 business pages listed on their stops?
3. The CC BY-NC-ND Garment Worker photo on the Tailors page: keep?
4. BHS page still describes the April 2022 exhibition.
5. AI crawler policy (section 7).

## 10. Reference

The mockups are on a private design canvas in Banu's Claude account, titled
"Jewish Beacon History Walk: redesign concepts". Claude Code cannot open it, so
this brief is written to stand alone. If a layout detail is unclear, ask Banu
for a screenshot of the relevant screen: mobile stop, mobile photo full screen,
mobile map, desktop tour map, desktop businesses.
