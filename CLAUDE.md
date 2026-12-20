# Jewish Beacon History Walk: notes for Claude Code

A free self-guided walking tour of former Jewish businesses on Main Street,
Beacon, NY (jewishbeaconhistory.com).

## Branch and build rules

- **The new site (`web/`) is live** on www.jewishbeaconhistory.com, on
  Cloudflare (Workers static assets), since December 2026. The 2022 React app
  is no longer served.
- `astro-rebuild` is the production branch on Cloudflare: a merge into it goes
  live. Work happens on short-lived branches with pull requests into
  `astro-rebuild`. Other branches get preview builds.
- `main` holds a copy of `astro-rebuild` so the public repo shows the current
  site. Don't push to `main` or open pull requests into it; Banu updates it.
- The root `package.json` `build` script builds `web/` (the old React build is
  `build:react`). Settings are in `wrangler.jsonc` (root, used by branch
  builds) and `web/wrangler.jsonc`; keep them in sync.
- **Plan first, then wait for approval** on any multi-step task. After each
  major step, summarize what was done and what's next.
- **Before deleting, overwriting or renaming an existing file**, show what will
  change and wait for confirmation.
- **At the end of a task**, list every file created or changed.
- This repo is public. Keep planning notes, open questions and anything about
  people or accounts out of it.

## Content rules

- Content is one Markdown file per page in `web/src/content/` (stops,
  businesses, partners, pages). Don't rewrite historical text; flag issues
  instead.
- Don't add content layers that aren't in the source text (no timelines, themes
  or photo categories). A photo shows only its caption and credit.
- Business years come from the "Date established" line in each business's text.

## Code layout

- The **old React app** (2022) is still at the repo root: `src/`, `public/`,
  `package.json`. It is no longer served; leave it alone unless asked.
- The **new site** is in `web/`: Astro, static output, a PWA via
  `@vite-pwa/astro`, Leaflet for the map. See `web/README.md` for commands.
  - Photos: `web/src/assets/photos/` (max 1600px; Astro makes WebP sizes).
  - Audio: `web/public/audio/`.
  - Old URLs redirect via `web/src/data/redirects.json`.
- The first `npm run build` takes about 40s (image generation); later builds
  are cached. Test the PWA with `npm run build` then `npm run preview`, not
  `npm run dev`.
- Map tiles: Stadia Maps (`alidade_smooth`). A new domain or preview address may
  need to be allowed there, or tiles won't load.

## Design

Tokens live in `web/src/styles/tokens.css`; rules and components in
`web/DESIGN.md`; everything is shown on `/styleguide/`. Use role tokens, never
raw values.

| Role | Value |
| --- | --- |
| Page background (paper) | `#F4EFE6` |
| Card / raised surface | `#FFFDF8` |
| Band / inactive tab track | `#E6DED0` |
| Hairline | `#DDD3C2` |
| Text | `#2A2520` |
| Muted text | `#6B6257` |
| Slate: top bar, numbered pins, route line, next-stop bar | `#445265` |
| Terracotta: play button, primary buttons, current stop pin, progress | `#B4472B` |
| Light text on slate | `#D1D5CC` |
| Your-location dot | `#1A73E8` with a soft halo |

- Headings: Lora 600. Body and UI: Inter 400, 600, 700.
- Text and labels reach 4.5:1 contrast. (Muted text on the band colour is
  4.48:1, so use the main text colour there.)
- No emoji, no gradients. Touch targets at least 44px. Anything that moves by
  itself has a visible pause.
- Every stop, business and partner page is static HTML at its own URL with the
  full text in the page.
