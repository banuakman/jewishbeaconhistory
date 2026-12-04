# Design system

The rules every page and feature follows, so the site reads as one tour. You can
see the tokens and components on one page: run the site and open `/styleguide/`.

The tour is used in two ways, with one set of content:

- **On Main Street, on a phone.** People mostly listen and look at photos; some
  prefer to read. They follow the map with their own location on it.
- **At a desk.** Many visitors never walk the route. They browse the stops, the
  businesses and the photos.

## The look

A warm paper base, with the slate blue of the printed postcard as the second
color so the site and the postcard belong together.

| Role | Token | Value |
| --- | --- | --- |
| Page background (paper) | `--color-page` | `#F4EFE6` |
| Card / raised surface | `--color-surface` | `#FFFDF8` |
| Band / inactive tab track | `--color-surface-sunken` | `#E6DED0` |
| Hairline | `--color-border` | `#DDD3C2` |
| Text | `--color-text` | `#2A2520` |
| Muted text | `--color-text-muted` | `#6B6257` |
| Slate: top bar, next-stop bar | `--color-chrome` | `#445265` |
| Slate: numbered pins, route line | `--color-stop`, `--color-route` | `#445265` |
| Terracotta: play button, primary buttons, progress | `--color-primary`, `--color-progress` | `#B4472B` |
| Terracotta: the current stop's pin | `--color-stop-current` | `#B4472B` |
| Light text on slate | `--color-on-chrome-muted` | `#D1D5CC` |
| Your-location dot (with a soft halo) | `--color-location` | `#1A73E8` |
| Map ground / water, only if tiles are ever self-hosted or restyled | `--map-ground`, `--map-water` | `#ECE5D8` / `#C9D6D8` |

- **Headings:** Lora 600. **Body and UI:** Inter 400, 600 and 700. Both are
  self-hosted (`@fontsource`), so they work offline.
- **No emoji, no gradients.**

## Rules

1. **Use tokens, not raw values.** Colors, sizes, spacing, corners and shadows
   come from `src/styles/tokens.css`. Components use the role names
   (`--color-text`, `--color-primary`, `--space-4`), not the palette names
   (`--slate-600`), so a color can change in one place.
2. **Contrast.** Text and labels reach 4.5 : 1. White on slate is 7.9 : 1, white
   on terracotta 5.4 : 1, light labels on slate 5.3 : 1, terracotta on paper
   4.7 : 1, muted text on paper 5.2 : 1. On the band color, muted text is only
   4.48 : 1 and terracotta text 4.06 : 1, so use `--color-text` and
   `--color-primary-on-sunken` (dark terracotta, 5.44 : 1) there. Sunken cards
   do this automatically.
3. **Tap targets** are at least 44 px (`--tap-target`). People use this on a
   phone while walking.
4. **Spacing** uses the 4 px scale `--space-1` … `--space-8`.
5. **Focus** is always visible: a 3 px ring in `--color-focus` (blue; 3.93 : 1
   on paper, 3.37 : 1 on band). On slate or terracotta surfaces the blue is only
   1.77 : 1, so put `class="on-chrome"` on those surfaces to switch to a white
   ring (7.95 : 1). Don't remove outlines.
6. **Motion.** Anything that moves by itself has a visible pause. Transitions
   are short and respect "reduce motion" in the phone's settings.
7. **Content.** Text comes only from the content files. Don't add layers that
   aren't in the source text: no timeline, no themes, no photo categories, no
   "play the whole tour". A photo shows only its caption and credit.

## Screens

### Mobile: stop page, top to bottom

1. **Slate top bar:** back to Map, "Stop N of 10", and a menu button. The menu
   lists all stops, the businesses and Credits.
2. **Photo**, full width. Dots show the position in the set. A button opens it
   full screen.
3. The photo's **caption and credit**.
4. **Stop title.**
5. **Listen / Read tabs**, equal weight. The choice is remembered for the next
   stop.
   - Listen: a card with a large play button, a progress bar and the times.
     Nothing else in the card.
   - Read: the stop text.
6. **"Businesses at this stop":** a list with thumbnail, name and
   "Established &lt;year&gt;".
7. **Slate bar at the bottom:** "Next, about a N minute walk" and the next stop.
   The minutes are computed from the stops' coordinates.

### Mobile: photos and narration

- While the audio plays, photos may advance with it. With no per-photo timings,
  they advance at even intervals across the clip. This is provisional and will
  be judged on the phone test; the fallback is no auto-advance, manual swipe
  only.
- A small control on the photo, "Photos follow the audio", pauses that.
- Any touch on the photos (a swipe, or opening full screen) stops the
  auto-advance. The audio keeps playing.
- **Full screen:** dark background, pinch to zoom, swipe, caption and credit, a
  small audio control, and a "Follow audio" button to rejoin.

### Mobile: map page

- Map with numbered pins and a dotted route line between the stops.
- The visitor's location on the map, plus a "My location" button. Ask for
  location permission only when it is pressed.
- A "Save the tour to this phone" card with the line "Use it offline on your
  walk" (one line, no wrapping) and a Save button.
- The ten stops as a list, then links to All businesses and Credits.
- No short walk / long walk choice.

### Desktop

- **Slate top bar:** site name, then Tour map, Businesses, Photo archive,
  Credits.
- **Tour map:** a split screen. The map stays on the left and acts as the menu;
  clicking a number jumps to that stop. The story scrolls on the right: stop
  number, title, photo with previous / next arrows, caption, a compact audio
  player, the text, business cards, and a link to the next stop.
  - The map shows the stops and the two partner organizations only, no pins for
    businesses.
  - The split screen never replaces real pages: every stop and business keeps
    its own URL with its full content.
- **Businesses:** all of them on one page, sortable by stop, by year
  established, and A to Z.
  - The year is parsed into frontmatter from the "Date established" line in
    each business's text.
  - A decade ("1930s") sorts as its first year. A business with several dates
    sorts by the earliest.
  - A value that doesn't parse cleanly (for example "1934s") is flagged at build
    time, not silently corrected.
- **Photo archive:** every photo in a grid, opening large with caption and
  credit. Filter by stop and by business. A year filter only if years can be
  read reliably from the existing captions.

### Credits

Easy to reach everywhere: in the desktop top bar, in the mobile menu, and at the
end of the mobile stop list.

### SEO and agent visibility

- Every stop, business and partner page is static HTML at its own URL, with the
  full text in the page.
- Structured data (JSON-LD): the tour as a trip with ordered stops; each stop
  as a place with coordinates; photos with their credits; the narration text
  marked as the audio's transcript.
- `sitemap.xml`, a canonical URL and a share image for every page.
- Alt text for every photo, written from what the photo shows plus its caption.
- An `llms.txt` with a short summary and links to each stop.
- A last-updated date and a "how to cite" line on every page.

## Components (`src/components/`)

| Component | Use it for |
| --- | --- |
| `Button` | Any button or button-styled link. `variant="primary"` for the one main action on a screen, default (outlined) for the rest, `quiet` for low-key actions, `icon` for icon-only (needs `aria-label`). |
| `StopBadge` | The round stop number in lists and menus. `current` makes it terracotta, for the stop you are on. |
| `Card` | A panel grouping related things, with an optional small label. |
| `Notice` | A message with buttons. `floating` pins it to the bottom of the screen. |
| `ProgressBar` | Downloads and other long tasks. |
| `MiniPlayer` | The one audio player for the whole site, docked at the bottom. It survives page changes. |
| `AudioGuide` | The play control on a page; plays through `MiniPlayer`. |
| `OfflineDownload` | The save-the-tour card. |
| `Gallery`, `TourMap`, `Header` | Page-level pieces, built from the above. |

Plain CSS classes behind them (`.button`, `.stop-badge`, `.card`, `.notice`,
`.progress`, `.link-list`) live in `src/styles/global.css`.

The screens above are the target. Components still to build for them: slate top
bar, Listen / Read tabs, Listen card, photo carousel with dots and full screen,
next-stop bar, business list row, sortable list, photo grid.

## Page changes

The site uses Astro's client-side router (`<ClientRouter />` in `Base.astro`) so
the audio keeps playing between pages. Because of that, a component script runs
only once per visit: code that sets up things on the page must run inside
`document.addEventListener("astro:page-load", …)`, and links that change page
from script should use `navigate()` from `astro:transitions/client`.

## Adding something new

Build it from the components above first. If you need a new color or size, add
a token to `tokens.css` and a line to the style guide page, rather than writing a
hex value in a component.
