# Jewish Beacon History Walk

A free self-guided walking tour along Main Street in Beacon, New York, past the businesses of the Jewish families who helped build the city. Ten stops, with audio, archive photos and a map.

Live site: https://www.jewishbeaconhistory.com

## Who made it

The walk was created in 2022 for the Beacon Hebrew Alliance and the Beacon Historical Society. Anna Brady Marcus researched, wrote and narrated it. Banu Akman designed and built the site and maintains it. Photo credits are on each page and on the credits page.

## How it was built

The first version (2022) was a React app, already a progressive web app, with all the content inside the code.

In 2026 it was rebuilt:

- Astro, as a static site. Every stop and business is a Markdown file, so the text can be edited without touching code.
- Still a progressive web app, and now visitors can save the whole tour to their phone and use it offline on the walk.
- Leaflet for the map, with a line connecting the stops and the visitor's location.
- Redesigned for two uses: listening and browsing photos on a phone while walking, and reading on a desktop with the map beside the story.
- Old links from the 2022 site still work.

The planning, design and build were done by Banu working with Claude: design decisions in a shared mockup, code in Claude Code, each change reviewed before it was merged.

## Run it locally

```bash
cd web
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build into web/dist
npm run preview  # serve the production build (needed to test offline/PWA)
```

## Content

The text, audio and photos belong to their authors and to the archives credited on each page.
