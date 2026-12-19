# Design system: Explore with me

This file records the UI/UX decisions for the site and the reasons behind them. The screens themselves are in `docs/ui-ux.pen`: one page per version, and the newest page (v4) is the current design. The code rules (tokens, Angular Material, accessibility) are in `CLAUDE.md`. Per-screen behaviour is in `frontend/docs/routes-and-map.md`.

When a decision changes, update this file in the same change and add a row to the [version history](#version-history).

## What the site is

A personal tool for finding cheap long-weekend trips in Europe: Ryanair flights, compared with Flixbus buses. It isn't a shop and doesn't need to sell anything. The design serves one person planning their own trips: it should be quick to read, calm, and honest about prices and times.

## Principles

1. **Clean and personal.** Flat surfaces, plenty of space, and no decoration that doesn't carry information. Nothing on screen tries to persuade.
2. **Decoration must mean something.** The only "art" is drawn from the trip's own data: the route line (from origin to destination) and the week flags (the weeks of the search period). If a shape isn't data, it isn't on the screen.
3. **The theme lives in details, not in pictures.** The desert journey comes through in the serif titles, the gold and night colours, the journey wording and the line motifs. Never through photos or illustrations of the book.
4. **Airport first.** From is always an airport; To is an airport or "any airport in a country". Flixbus is only a comparison.
5. **One source of truth, shareable state.** Every view reads the same trip; the trip lives in the URL.
6. **Say what is happening.** Loading, empty and error states are written in plain words.
7. **Accessible by default.** Semantic HTML, labels on every control, visible focus, AA contrast, keyboard navigation.

## Decisions

| #   | Decision                                                                                                                                                                                              | Why                                                                                                              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| D1  | **No background images.** The desert-night hero image is removed from every page.                                                                                                                     | It looked good but was about the book's theme, not the app. Images behind content add weight and lower contrast. |
| D2  | **No gradient backgrounds.** Pages, heroes and cards use flat fills.                                                                                                                                  | Keep it clean and simple; a personal tool doesn't need a marketing look.                                         |
| D3  | **Plain page headers.** An overline, the serif title and the italic tagline, centred on the page background. There's no hero band, and cards don't overlap it.                                        | Same hierarchy as before, without the image.                                                                     |
| D4  | **Overline type style.** Small capitals with wide spacing (e.g. `SEARCH · STEP 2`, `WEEK 1`) above page and card titles.                                                                              | Says where you are without extra boxes. Taken from v3.                                                           |
| D5  | **Route line motif.** A solid terracotta line from origin (night dot + code) to destination (code + pin), above the Search card and on the map's chosen route.                                        | Shows the trip itself; this is the decoration that is data (P2). From v3.                                        |
| D6  | **Week flags and the week road.** On round-trip results, a road above the week cards with one flag per week and its lowest price. The cheapest week's flag is terracotta. Flags only ever mean weeks. | Shows the whole period at a glance before the detail cards. From v3.                                             |
| D7  | **Terracotta means "best".** The cheapest week, the winning side (plane or bus) and the chosen route. Nothing else is terracotta.                                                                     | One accent = one meaning.                                                                                        |
| D8  | **Gold is for the main action and for marks on night.** Gold fills the main button (night label) and the selected toggle text. It's never text on light surfaces.                                     | Gold on paper fails contrast.                                                                                    |
| D9  | **Night is for the nav bar and selected states only.**                                                                                                                                                | Keeps the night-blue identity without dark page areas.                                                           |
| D10 | **Dropped from v3:** the dusk palette, the three skies, dashed flight paths and stars.                                                                                                                | They depend on gradients and decorative art, which D1 and D2 rule out.                                           |

## Colour

All colours are flat. Use the tokens in `frontend/src/styles.scss`. Never hardcode hex values in component CSS.

| Name       | Hex       | Token                              | Use                                                                  |
| ---------- | --------- | ---------------------------------- | -------------------------------------------------------------------- |
| Night      | `#0E1A3A` | `--color-night`                    | Nav bar, selected toggle, text on light where extra weight is needed |
| On night   | `#F5EBD3` | `--color-on-night`                 | Text on night                                                        |
| Gold       | `#E9C46A` | `--color-gold-on-primary`          | Main button fill, selected toggle text, marks on night               |
| Gold text  | `#855711` | `--color-gold` (Material tertiary) | Taglines, small labels on light                                      |
| Paper      | `#F6EFE2` | `--color-background`               | Page background                                                      |
| Surface    | `#FFFDF8` | `--color-surface`                  | Cards, sidebar                                                       |
| Terracotta | `#A6402A` | `--color-terracotta`               | Route line, cheapest, winner, overlines                              |
| Ink        | `#2B2118` | `--color-text`                     | Body text                                                            |

Contrast: ink on paper is over 13:1, night on gold about 10:1, terracotta on paper about 6:1, and on-night on night over 14:1.

## Typography

| Style        | Font                                                                 | Use                                 |
| ------------ | -------------------------------------------------------------------- | ----------------------------------- |
| Display      | Cormorant Garamond 600, `--font-size-hero`                           | Page title                          |
| Title        | Cormorant Garamond 600, 24–32                                        | Card and section titles, week dates |
| Tagline      | Cormorant Garamond italic, gold text                                 | One line under the page title       |
| Overline     | Source Sans 3 700, 12px, capitals, about +1.5px tracking, terracotta | Above page and card titles          |
| Price        | Source Sans 3 700, tabular figures                                   | Prices                              |
| Body / label | Source Sans 3 400 / 600, 14–16                                       | Everything else                     |

## Space and shape

- 8pt spacing scale (`--space-*`), with 4px steps only for fine-tuning. Smaller gaps inside a group, larger gaps between groups.
- Radii: `--radius-sm` for fields, `--radius-md` for inner panels, `--radius-lg` for cards, `--radius-pill` for buttons, toggles and chips.
- Cards are surface-coloured with a thin border. Shadows are optional and subtle; there's no glow and no glass effect.
- Buttons, inputs and selects share `--control-height`.

## Motifs

| Motif      | What it is                                                                      | Where                                                            |
| ---------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Route line | Night dot, origin code, solid terracotta line, destination code, terracotta pin | Top of the Search card; selected route on the map                |
| Week flags | Material Symbols `flag`, night for normal weeks, terracotta for the cheapest    | Week road on round-trip results; flag icon in the Cheapest badge |
| Pin        | Material Symbols `location_on`                                                  | Destination end of the route line; empty states                  |
| Overline   | See typography                                                                  | Page headers, week cards (`WEEK 1`)                              |

All motifs are built from icons, lines and text, never from images. Purely decorative parts are `aria-hidden`. The week road is interactive: each flag links to its week card, so it needs a real label (e.g. "Week 1, Thu 28 Jan, from €82, cheapest").

## Pages

- **Nav bar:** flat night with the gold-pill active link (unchanged).
- **Routes** (`/`): sidebar and full-screen map. No change except the chosen route uses the route line colour.
- **Search** (`/search`): plain page header with overline `SEARCH`, the title "Plan your journey" and a tagline, then the search card with the route line on top.
- **Plane or bus?** (`/search/trips`): plain header, a summary sentence, the week road, then the week cards (overline `WEEK n`, dates, the Ryanair and Flixbus sides, a verdict). The winner side and the cheapest card are terracotta.
- **One-way results** (`/search/results`): plain header and the results table in a card.

## In the code

v4 is live on the site (branch `feature/clean-journey`):

- Shared styles in `frontend/src/styles.scss`: `.page`, `.page-header` and `.overline`. The hero image, its shade tokens, the day gradient and `--hero-overlap` are removed.
- `components/route-line/` (Search) and `components/week-road/` (round-trip results).
- The map's chosen route and its arrow are terracotta.
- Per-screen details: `frontend/docs/routes-and-map.md`.

## Version history

| Version | Date        | Page in `ui-ux.pen` | Summary                                                                                                                                        |
| ------- | ----------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| v1      | Dec 2026    | v1 · Sand           | Sand surfaces, first wireframes, desert-night concept screen                                                                                   |
| v2      | 10 Dec 2026 | v2 · Desert night   | Night nav, image heroes, gold button, pill toggles, week cards.                                                                                |
| v3      | 11 Dec 2026 | v3 · Journey line   | Exploration: three skies (dusk/night/day), dashed paths, week road, overline                                                                   |
| v4      | 11 Dec 2026 | v4 · Clean journey  | **Current design, live on the site.** v2 screens made flat (no images, no gradients), plus v3's overline, route line, week flags and week road |
