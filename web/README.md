# Jewish Beacon History Walk — rebuilt site

Static site built with [Astro](https://astro.build). This folder sits next to the
original 2022 React app (repo root) while the rebuild is in progress.

## Run it

```bash
cd web
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build into web/dist
npm run preview  # serve the production build (needed to test offline/PWA)
```

## Where things live

| What | Where |
| --- | --- |
| The ten hub stops | `src/content/stops/1.md` … `10.md` |
| Business pages | `src/content/businesses/<stop number>/<name>.md` |
| BHA and BHS pages | `src/content/partners/` |
| Home intro and credits text | `src/content/pages/` |
| Photos (max 1600px wide) | `src/assets/photos/` |
| Audio | `public/audio/` |
| Old URL → new URL list | `src/data/redirects.json` |

To add a business: add a Markdown file in the stop's folder, put its photos in
`src/assets/photos/`, and list them under `photos:` with a caption and credit.
It appears on the stop page automatically. Map pins come from the `lat`/`lng`
in each stop file.

## Migration scripts

`scripts/extract-content.mjs` and `scripts/resize-photos.mjs` moved the content
out of the old `src/App.js` and `public/images`. They only matter while the old
app is still in the repo. `scripts/content-overrides.json` records the pages
that were corrected during the move (Bernstein's Toy Store, the Tailors page).
