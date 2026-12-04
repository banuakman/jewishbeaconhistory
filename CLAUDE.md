# Jewish Beacon History Walk: rebuild handover

Read this first. It is the handover from the planning conversation (Dec 3, 2026)
to the build sessions in Claude Code.

## What this is

A free self-guided walking tour of former Jewish businesses on Main Street,
Beacon, NY (jewishbeaconhistory.com). Made in 2022 by Banu Akman for the Beacon
Hebrew Alliance and the Beacon Historical Society; text and narration by Anna
Brady Marcus. Banu maintains it.

## Ground rules

- **Read [`docs/2026-12-03-redesign-brief.md`](docs/2026-12-03-redesign-brief.md)**
  for how the site should look and behave. Claude Code is the only place that
  writes code and deploys.

- **Never touch `main`.** The live site deploys from `main` on Heroku. All work
  happens on the `astro-rebuild` branch until Banu says to switch over.
- **Plan first, then wait for Banu's OK** on any multi-step task. After each
  major step, summarize what was done and what's next.
- **Before deleting, overwriting or renaming an existing file**, show what will
  change and wait for confirmation.
- **At the end of a task**, list every file created or changed, with a link.
- Keep the content true to Anna's source docs in the project Drive folders.
  Don't rewrite historical text; flag issues instead.

## Current state (branch `astro-rebuild`)

- The **old React app** (Create React App, 2022) is still at the repo root:
  `src/`, `public/`, `package.json`. It's untouched apart from 10 photos added to
  `public/images/`.
- The **new site** is in `web/`: Astro 7, static output, a PWA via
  `@vite-pwa/astro`, Leaflet for the map. See `web/README.md` for commands and
  where content lives.
  - Content is one Markdown file per page: 10 stops, 18 businesses,
    2 partners (BHA, BHS), plus home and credits. It was extracted from the old
    `src/App.js` by `web/scripts/extract-content.mjs`, and every old paragraph,
    caption and credit was verified as present.
  - Photos are resized to max 1600px in `web/src/assets/photos/` (71 MB down to
    32 MB). Astro makes responsive WebP sizes at build time.
  - Audio is in `web/public/audio/` (13 MP3s).
  - All 30 old URLs redirect to the new ones (`web/src/data/redirects.json`).
  - `npm run build` passes and outputs 33 pages.

## Decisions already made

- Astro rebuild, not an in-place upgrade of the React app.
- It must be a PWA.
- No database: content stays as files in the repo. A visual editor can be added
  on top later if Anna or BHS want to edit without code.
- **Design and layout follow the redesign brief:
  [`docs/2026-12-03-redesign-brief.md`](docs/2026-12-03-redesign-brief.md).**
  It replaces the old "keep the current look" (tan `#816638`, orange `#e86c4f`,
  blue pins): warm paper base, postcard slate `#445265`, terracotta `#B4472B`,
  Lora 600 headings and Inter body text. Read it before any UI work.
- Hosting: Cloudflare (Workers static assets, free tier), chosen Dec 3, 2026.
  Production branch is `astro-rebuild`. Branch pushes get preview builds. The
  domain and Google Analytics move only at switch-over.
- **Do not merge to `main` before switch-over.** The root `package.json`
  `build` script now builds `web/` (the old React build is `build:react`), and
  Heroku still deploys `main`, so a merge could break the live site.
- The Tailors page (stop 9) was a copy of the Bernstein page in the old app. It
  was rebuilt from Anna's "Tailors Card (hub stop 9)" Google Doc.
- Bernstein's Toy Store (stop 8) photo captions were fixed from Anna's
  "Bernstein's Toys Card (hub stop 8)" doc.
- Stops 8 and 9 now link to those two business pages; the old site never did.
- Fixed a "20220" typo on the BHS page and the old URL typo
  `/stop7_BeaconTheather`, which now redirects.

## Open questions for Banu

1. Keep the stop 8 and stop 9 business pages listed on their stops (new
   behavior)?
2. The Garment Worker statue photo on the Tailors page is CC BY-NC-ND. Keep it?
3. The BHS page still describes the April 2022 exhibition. New text is needed
   from Banu, Anna or BHS.
4. Final host: stay on Heroku, or move to a static host?

## Next phases (in order)

1. **Tour usability**
   - A "Download the whole tour for offline" button that caches all photos and
     audio.
   - Audio that keeps playing between pages, as a persistent mini-player.
   - A clearer first-visit "how this works" note.
   - Test on a real phone on Main Street.
2. **Accessibility and content pass**
   - Write `alt` text for every photo; today only captions exist (`alt` field
     in the frontmatter).
   - Keyboard and screen-reader check.
   - BHS copy update.
   - Add the Yali Lewis interview (Anna's Drive, `Yali Lewis interview
     IMG_8298.MOV`, 63 MB) as compressed audio or video on the Lewis & Pine
     page.
3. **Switch-over** (only when Banu approves)
   - Move `web/` to the repo root and remove the old React app (show the file
     list first).
   - Unregister the old service worker for returning visitors.
   - Set up hosting and redirects, then point the domain.
   - Consider a fresh repo without the 290 MB of history.

## Things to know

- The map tiles come from Stadia Maps (`alidade_smooth`), same as the old site.
  A new domain or preview URL may need registering in the Stadia account, or
  tiles won't load there.
- Google Analytics `G-H18PWXNQ2D` was on the old site and is not yet wired into
  the new one. Ask whether it is still wanted.
- The first `npm run build` takes about 40s because of image generation; later
  builds are cached.
- To test the PWA (offline, the update prompt), use `npm run build` then
  `npm run preview`, not `npm run dev`.
- Source material from Anna (photos, card docs, interviews) is in Google Drive:
  the "Walking Tour Hub Stop #1–#10" folders, shared by annabradynuse@gmail.com.
