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

The approved design canvas is the visual reference for every screen below.
Where this section and the canvas disagree, the canvas wins and this section
is corrected.

### Mobile: top bar and menu

- **Slate top bar**, 52px tall, white text.
  - On a stop or business page: back link on the left ("Map" on a stop,
    "Stop N" on a business), a small uppercase "STOP N OF 10" in the middle,
    and a menu button on the right (icon only, with an accessible name).
  - On home and other pages: the site name (links to home) and the menu button.
- **The menu** opens full screen, with the slate bar at the top showing the
  site name and a close button. Items, top to bottom:
  1. **Map:** plain link to home.
  2. **Tour stops:** an expandable section. The whole row is one button with
     `aria-expanded` that toggles it; there is no separate link on the label.
     A down caret when closed, an up caret when open. Inside: the ten stops,
     each with its number badge.
  3. **All businesses:** plain link, no submenu.
  4. **Photo archive:** plain link.
  5. **Beacon Hebrew Alliance** and **Beacon Historical Society:** plain links.
  6. **Credits:** plain link.
  7. **"Save the tour to this phone"** with the line "Use it offline on your
     walk" and a Save button, pinned to the bottom of the screen on the band
     color.
- **Current page:**
  - On a stop page, Tour stops starts open and that stop is highlighted.
  - On a business page, Tour stops starts closed and All businesses is
    highlighted.
  - On any other page, Tour stops starts closed and that page's own row is
    highlighted.
  - The highlight is a band-colored row with bold text and
    `aria-current="page"`. A current stop also gets the terracotta badge.
    Color is never the only signal.
- Plain links have no arrow icon. Top-level rows are at least 52px tall; stop
  rows at least 44px.
- Focus stays inside the menu while it is open, and Escape closes it.
- With Tour stops closed, the whole menu fits without scrolling on a
  375 × 550 viewport.

### Mobile: stop page, top to bottom

1. **Slate top bar** (above).
2. **Photo**, full width, in the photo frame (see "Photo frame" below).
   - On the photo: a full-screen button (top right, round, dark) and dots
     showing the position in the set (bottom center, white).
   - While the audio plays, a "Pause slideshow" button sits bottom left on
     the photo (see below).
   - Swipe to move between photos.
3. The photo's **caption**, then its **credit** in muted italic, in one small
   line under the photo. No "Photo:" prefix.
4. **Stop title** (Lora, 26px).
5. **Listen / Read tabs**, equal weight, on a band-colored track. The choice is
   remembered for the next stop.
   - Listen: a cream card with a 64px terracotta play button, then "Audio
     guide", a thin progress bar and the times. Nothing else in the card.
   - Read: the stop text.
6. **"Businesses at this stop":** rows with a 44px rounded thumbnail, the name,
   "Established &lt;year&gt;" and a terracotta chevron, divided by hairlines.
7. **Slate next-stop bar:** a small uppercase line "Next, about a N minute
   walk" in light slate, the next stop's name in Inter 600, and a round white
   arrow button. The minutes are computed from the stops' coordinates.
   On the last stop it reads "Back to the tour map" and leads home.
8. Nothing below the bar: stop and business pages have no site footer.

### Mobile: business page

The stop-page layout, with three differences:

- With no audio, the text shows directly, with no Listen / Read tabs.
- Below the text, "Other businesses at stop N" lists the others at that stop.
- The bottom bar says "Back to stop N".

### Photo frame (phone, full screen and desktop)

- Never crop a photo.
- The frame uses the photos' own prepared shape, 2500 × 1370. Photos of that
  shape fill it edge to edge with nothing cut off.
- A photo of any other shape is fitted whole inside the frame, centered on a
  neutral background (the dark ink color, as behind the photo on the canvas).
- The same rule applies in full screen and on desktop.

### Captions and line breaks

- "N of M" is its own element, never part of the caption: on desktop it sits
  at the right end of the caption row, and drops to its own line when the row
  is too narrow. It never breaks inside ("1 of" / "6"). On a phone the dots
  show the position instead, and "Photo 1 of 6" is still there for screen
  readers (not shown), announced as the photo changes.
- Captions, credits and body paragraphs use `text-wrap: pretty` (no lone word
  on the last line); headings and the home page's one-line intro use
  `text-wrap: balance`. Browsers without support wrap as usual; there is no
  script fallback.

### Mobile: photos and narration

- While the audio plays, photos may advance with it (the slideshow). With no
  per-photo timings, they advance at even intervals across the clip. This is provisional and will
  be judged on the phone test; the fallback is no auto-advance, manual swipe
  only.
- The slideshow button on the photo (shown while this page's audio plays)
  reads "Pause slideshow" with a pause icon while photos are advancing, and
  pauses them. Once stopped it reads "Play slideshow" with a play icon and
  turns it back on. Pressing play on the page's audio card also turns it back
  on. The visible label is the button's accessible name.
- Any touch on the photos (a swipe, or opening full screen) stops the
  auto-advance. The audio keeps playing.
- **Full screen:** near-black background; "N of M" at the top center and the
  close button (an X) at the top right of the screen; the photo (whole, never cropped) with pinch to zoom (or double-tap /
  double-click) and swipe; caption and
  credit; the hint "Pinch to zoom. Swipe for the next photo."; and at the
  bottom a dark bar with a pause button, "Audio keeps playing" with
  "Slideshow paused" under it, and a terracotta "Resume slideshow" button
  that rejoins.
- Full screen always loads the largest size available for each photo, so it
  stays sharp when zoomed.

### Home (the map page)

Home is the map page, on phone and desktop. The site name in the top bar and
"Map" in the menu both go to home.

One-line intro, on both, also used as the home page's meta description:
"A self-guided walk along Main Street, past the businesses of the Jewish
families who helped build Beacon, New York."

**Phone, top to bottom:**

1. Slate bar with the site name and the menu button.
2. The one-line intro.
3. The map: numbered pins, a dotted slate route line, pins for the two partner
   organizations, and a "My location" button. Ask for location permission only
   when it is pressed.
   - With location off, every pin is slate.
   - Once the visitor turns on My location, their location shows and the
     nearest stop's pin turns terracotta. Away from Main Street (off the
     map's area) no stop is marked nearest, and a line says the map stays on
     the tour.
4. The "Save the tour to this phone" card with "Use it offline on your walk"
   (one line, no wrapping) and a Save button.
5. The ten stops: number badge, name, a line under it ("N min from stop N−1"),
   and a small thumbnail. "Nearest to you" (and a terracotta badge) appears
   only on the nearest stop, and only after the visitor turns on My location.
6. Links to All businesses and Credits.
7. "About the walk": the first paragraph of the home introduction and a "Read
   more about the walk" link. It expands in place to show the rest and becomes
   "Show less"; no page change. All paragraphs are in the page HTML whether
   expanded or not.
8. "Start at stop 1", a full-width terracotta button on a band-colored strip,
   pinned to the bottom of the screen (not in the page flow). The page has
   bottom padding so the strip never covers the last content.

No short walk / long walk choice.

**Desktop:** the split screen with no stop selected, so all pins are slate.
Right panel: a small "Beacon, New York" line, the title, the one-line intro,
"Start at stop 1" (primary) and "Browse the businesses" (secondary), "About the
walk" with the full home introduction, then the ten stops as a list. Stop 1
follows when the visitor starts.

### Desktop

- **Slate top bar:** site name (links to home), then Tour map, Businesses,
  Photo archive, Credits. The current section is a white pill.
- **A stop:** the split screen. The map stays on the left and acts as the menu;
  clicking a number jumps to that stop ("Click a number to jump to that stop").
  The story scrolls on the right: "Stop N of 10", title, photo with previous /
  next arrows and "N of M" beside the caption and credit, a compact "Listen to
  this stop" player, the text, the businesses at the stop, and the next-stop
  bar: the small label "Next stop" above "Stop N+1: title". Each stop is its
  own page, so nothing loads as you scroll. On stop 10 the bar reads "Back to
  the tour map" and goes to home.
  - The map shows the stops and the two partner organizations only, no pins for
    businesses.
  - The map view fits the route and the two partner pins with modest padding,
    so the route fills most of the panel and neighboring pins (4 and 5, 6 to
    9) stay clearly apart. The phone map uses the same fit. On a stop,
    business or partner page the whole route stays in view and only the
    current pin changes color; the map never zooms in on it.
  - The split screen never replaces real pages: every stop and business keeps
    its own URL with its full content.
- **All businesses:** "Businesses on the walk", a count line, and a "Sort by"
  control (Stop, Year established, A to Z). One row per business: name, year,
  and its stop's badge and name.
  - The year is parsed from the "Date established" line in each business's
    text and shown as written there (for example "1848 to 1930s").
  - A decade ("1930s") sorts as its first year. A business with several dates
    sorts by the earliest.
  - A value that doesn't parse cleanly is shown as written and flagged at
    build time, not silently corrected. The Beacon Theatre's "1934s" shows as
    "1934s", warns at build time, and sorts as 1934.
- **A business:** opens in the same right-hand panel as a stop, in place of
  the stop's story: "Stop N of 10" and a "Back to stop N" link at the top, then
  the title, photo, audio (if it has any), text, and "Other businesses at stop
  N". The map stays as it is, with the business's stop pin in terracotta (the
  current stop) and no pins for businesses. The business keeps its own URL.
- **Photos:** clicking a photo opens it large on a dark overlay, whole and
  never cropped, with its caption and credit and "N of M" at the top.
  - A visible dark margin stays all round the photo. A click anywhere on that
    margin closes the view. A click on the photo itself does not close it
    (on stop, business and partner pages it zooms).
  - The close button sits on the photo's top-right corner: a dark pill with
    the X and the word "Close".
  - Previous / next arrows sit on the photo's left and right edges.
  - Escape also closes it. On closing, the page shows the photo that was
    showing in the large view (even if the visitor moved to another one
    there) and focus goes to that photo. In the archive, focus returns to the
    thumbnail that opened it.
  - The same on stop, business and partner pages and the photo archive.
- **Photo archive:** every photo in a grid, opening large with caption and
  credit. Filter by stop and by business; the business list follows the
  chosen stop. In the grid each caption and credit shows in full, never
  cut short, followed by a link to the page the photo is on; cards in a row
  can be different heights. There is no year filter: the captions give dates in too many forms
  ("c. 1890s", "1917-1921", "March 6, 2022", none at all) to read reliably.
  Same layout on a phone, two photos to a row.

### Partner pages (Beacon Hebrew Alliance, Beacon Historical Society)

- **Phone:** the stop-page layout. Top bar with "Map" back link and the
  partner's short name in the middle. Photo frame, caption and credit, title,
  then the text directly (Listen / Read only if a partner has audio). The
  bottom bar goes back to the stop the partner is listed at ("Back to stop
  N"), or to the map if it isn't listed at a stop. In the menu, the partner's
  row is highlighted while its page is open.
- **Desktop:** the split screen. The partner's page fills the right-hand panel;
  on the map its pin (BHA or BHS) is terracotta and every stop pin is slate.
- Both keep their own URL with the full text in the page.

### Docked audio player

The phase 1 mini-player, docked to the bottom of the screen.

- **When it shows:** while a track is playing, and also while it is paused
  partway through, so the visitor can resume after moving to another page. It
  goes away when the track ends or the visitor closes it. The close button
  stops the audio and hides the player.
- **When it hides:** while that track's own audio card is on screen (the card
  already has the controls); while the menu or the full-screen photo is open
  (full screen has its own audio bar).
- **What it holds:** play / pause, the stop's title, a thin progress bar, and
  close. It is slate, 64px tall, full width. Play / pause and close each have
  an accessible name ("Play" / "Pause", "Stop and close the player").
- **Stacking:**
  - On stop and business pages the next-stop bar is in the page flow, at the
    end of the page. The docked player sits over the bottom of the screen, and
    the page gets bottom padding the height of the player, so at the end of
    the page the player sits just below the next-stop bar and never covers it.
  - On phone home, the player sits directly above the pinned "Start at stop 1"
    strip; the page's bottom padding is the height of both.
  - Desktop: the player docks to the bottom of the right-hand panel only, not
    over the map, and hides while the compact player in the story is on
    screen.

### Credits

Easy to reach everywhere: in the desktop top bar, in the mobile menu, and
after the stop list on home.

### Updates (no notice, no button)

- A new version of the site takes over by itself: pages always come from the
  network first (the saved copy only after 3 seconds without an answer), so a
  reload shows the latest version. The new service worker takes over as soon
  as nothing is playing; the next page the visitor opens is then a full load
  of the new version.
- Narration is never cut off: while audio plays, the switch waits until it
  stops, and page changes stay in place so the audio carries on.
- A tour saved for offline use updates itself in the background after a new
  version arrives. The old files stay usable until the new ones are in.
- The 2022 app's service worker (`/service-worker.js`) is replaced by a
  version that clears the old app's caches and removes itself, so phones that
  installed the old app reach the new site on their next visit.

### Sharing

- **Share button** (`ShareButton`): a quiet button with a share icon and the
  word "Share", beside the title on stop, business and partner pages; "Share
  the walk" on the home page (under the intro on desktop, after "About the walk"
  on phones). It opens the browser's own share sheet where there is one
  (phones, Safari); elsewhere it copies the page's link, and the label reads
  "Link copied" for three seconds. No third-party share widgets or scripts.
- **Share cards**: every indexed page has its own 1200 x 630 link-preview
  picture at `/og/<page>.jpg` (layout A, chosen by Banu 2026-12-20): a slate
  panel on the left with a small kicker ("Stop 1 of 10", or the stop a business
  is at), the name in Lora, a terracotta bar, "Jewish Beacon History Walk" and
  "Main Street, Beacon, NY", and the photo's credit; the photo fills the right.
  Drawn at build time from the Markdown by `src/pages/og/[...card].jpg.ts`;
  the list of cards and photo choices is `src/lib/share-cards.ts`. A card uses
  the page's first photo unless `PICK` there names another.

### SEO and agent visibility

- Every stop, business and partner page is static HTML at its own URL, with the
  full text in the page.
- Structured data (JSON-LD): the tour as a trip with ordered stops; each stop
  as a place with coordinates; photos with their credits; the narration text
  marked as the audio's transcript.
- `sitemap.xml`, a canonical URL and a share image for every page.
- Alt text for every photo, written from what the photo shows plus its caption.
- `llms.txt` at the site root: a short summary of the walk and a link to each
  stop (and to the businesses and partner pages).
- A last-updated date on every page, taken from when its content file last
  changed, shown in the page and in its structured data.
- A "How to cite" line on every page: the page title, "Jewish Beacon History
  Walk", the page's URL, and the last-updated date.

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
| `ShareButton` | Share this page: the share sheet, or copy the link. |
| `Gallery`, `TourMap`, `TopBar` | Page-level pieces, built from the above. |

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
