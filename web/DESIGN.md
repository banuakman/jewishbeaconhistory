# Design system

A small set of rules so every page and new feature looks like the same tour.
You can see all of it on one page: run the site and open `/styleguide/`.

## The look

- **Headings** in Lora, tan. **Body text** in Roboto, near-black.
- **Tan** (`#816638`) is the main colour: headings, links and primary buttons.
- **Orange** is the accent: chevrons and small highlights in bright orange (`#e86c4f`), and the current stop on the map in a deeper orange (`#c63b1a`) so its number stays readable.
- **Blue** is for the map: stop pins and number badges in `#2572b9`, the dotted route in a lighter blue.
- A warm **sand** background for soft panels (the audio guide), with sand borders.

## Rules

1. **Use tokens, not raw values.** Colours, sizes, spacing, corners and shadows all come
   from `src/styles/tokens.css`. Components use the *role* names (`--color-text`,
   `--color-primary`, `--space-4`), not the palette names (`--tan-500`), so a colour
   can be changed in one place.
2. **Contrast.** Text and white-on-colour labels must reach 4.5 : 1. The bright orange
   (`--color-accent`) and light blue (`--color-route`) are for decoration only. For text
   or buttons use `--color-accent-strong`; for white numbers on blue use `--color-stop`.
3. **Tap targets** are at least 44 px high (`--tap-target`). People use this on a phone
   while walking.
4. **Spacing** uses the 4 px scale `--space-1` … `--space-8`.
5. **Focus** is always visible: a 3 px blue ring (`--color-focus`). Don't remove outlines.
6. **Motion** is short and respects "reduce motion" in the phone's settings.

## Components (`src/components/`)

| Component | Use it for |
| --- | --- |
| `Button` | Any button or button-styled link. `variant="primary"` for the one main action on a screen, default (outlined) for the rest, `quiet` for low-key actions, `icon` for icon-only (needs `aria-label`). |
| `StopBadge` | The round stop number in lists and menus. |
| `Card` | A soft panel grouping related things, with an optional small label. |
| `Notice` | A message with buttons. `floating` pins it to the bottom of the screen. |
| `ProgressBar` | Downloads and other long tasks. |
| `Gallery`, `AudioGuide`, `TourMap`, `Header` | Page-level pieces, built from the above. |

Plain CSS classes behind them (`.button`, `.stop-badge`, `.card`, `.notice`, `.progress`,
`.link-list`) live in `src/styles/global.css`.

## Adding something new

Build it from the components above first. If you need a new colour or size, add a token
to `tokens.css` and a line to the style guide page, rather than writing a hex value in a
component.
