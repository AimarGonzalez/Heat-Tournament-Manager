# HEAT rulebooks: design reference

Extracted from the printed rulebooks of HEAT (Days of Wonder). Purpose: reuse the visual language in the HEAT Tournament Manager web/mobile app.

Legend: exact = read from PDF text spans; (sampled) = pixel-sampled from renders, about +/-4 per channel; (visual) = estimated by eye.

## 1. Overview and overall feel

- Retro 1960s Grand Prix racing, drawn as vintage gouache / comic-book illustration (halftone dots, grain, paint strokes). Not flat, not minimal.
- Each page is a scrapbook / race-programme layout: textured pale page, rounded heading bars styled like tyre tracks, cards and photos in rounded frames, taped paper notes.
- Warm, energetic, friendly, with high contrast between dark panels and light pages. Typography is condensed and sporty, with italic, extended headings (speed feel).
- The accent colour changes per expansion (green, blue, orange). The base game / Championship book is neutral light blue-grey with red-orange headings and dark navy-slate panels.
- Page content is dense but airy: condensed body text, generous gaps between sections, one illustration or example block per section.

## 2. Source map

| Source PDF (in `/Users/aimar.gonzalez/Documents/personal/boardgames/HEAT/`) | Pages | Used for |
|---|---|---|
| `heat-expansion_tunnel_vision-en.pdf` (642 x 855 pt, 4 pp; `-es` is the same manual, used only to confirm fonts and colors) | p1 cover, p2 components, p3 rules sections, p4 draft + credits | Green theme, heading bars, example boxes, credits footer, component panels |
| `heat-expansion_heavy_rain_rules-es.pdf` (666 x 878 pt, 4 pp) | p1 cover, p3 rules | Blue/teal theme |
| `heat-expansion_terreno_inestable_rules-es.pdf` (666 x 878 pt, 4 pp) | p1 cover, p3 rules | Orange/cream theme |
| `heat-advanced_play_and_championship_system-es.pdf` (595 x 808 pt, 12 pp) | p1 cover, p3 upgrade catalogue, p4 steps + symbol sidebar, p8 championship setup, p9 post-race + scorepad, p10 example boxes, p11 tournament mode, p12 reference back page | Neutral theme, dark symbol panels, step bullets, scorepad, callouts |

Kept renders (640 px wide) are in `pages/`:
`tunnel-vision_p1-cover`, `_p3-rules`, `_p4-draft-credits`; `heavy-rain_p1-cover`, `_p3-rules`; `unstable-terrain_p1-cover`, `_p3-rules`; `championship_p1-cover`, `_p4-sidebar-callouts`, `_p8-championship-system`, `_p10-example-boxes`, `_p12-back-reference`.

Notes on the files: the expansion PDFs are print files with crop marks and bleed (pages are slightly larger than trim); there are no printed scoring tables in the manuals. Scoring is shown on a handwritten-style scorepad illustration (Championship p9).

## 3. Design tokens

### 3.1 Colors

Text colors are exact (PDF text spans). Backgrounds and panels are sampled from renders.

**Text (exact)**

| Role | Hex | Where |
|---|---|---|
| Body text, expansions | `#1A1919` | Tunnel Vision, Heavy Rain, Unstable Terrain body and headings |
| Body text, Championship book | `#000000` | all body text |
| Text on dark panels, expansions | `#FFFFFE` / `#FFF6DA` (cream) | example boxes, cover tagline, credits |
| Text on dark panels, Championship | `#FFFFFF`, `#FFEAC1` (cream), `#CAE8F3` (pale blue) | symbol sidebar |
| "Note / Attention" label (blue, bold italic) | `#005093` (Tunnel Vision), `#273777` (ES books) | `Note:` / `Atencion:` run-in labels |
| Warning red text | `#881A1F` | Heavy Rain |
| Dark teal text | `#0B242A`, `#054660` | Heavy Rain / Championship |
| Bullet dots | `#9C1006` red (main), `#004F9F` blue (secondary) | Championship step lists (ZapfDingbats glyph) |
| Cover pale-yellow accent | `#FFF799` | Unstable Terrain |
| Event-card title blue | `#273777` | Event card thumbnails |

**Backgrounds, panels and accents (sampled)**

| Theme | Page bg | Heading bar | Frame / dark panel | Cover tagline panel | Callout (cream) |
|---|---|---|---|---|---|
| Tunnel Vision (green) | `#D4E4BC` to `#F4F4E4`, mottled | `#047C44` (tyre-track texture, darker `#045C4C`) | photo frame `#045C4C`; example panel `#045444`; footer `#04443C` | `#142C24` | `#F4ECD4` |
| Heavy Rain (blue) | `#D4E4E4` (blue-grey, water droplets) | `#047C9C` | frame `#0C546C` | `#044C64` | n/a |
| Unstable Terrain (orange) | `#FCFCF4` / `#F4ECDC` (cream, paper) | `#E47C34` (visual: orange to yellow track texture) | frame `#843424` | `#4C241C` | n/a |
| Championship / base (neutral) | `#E1E8EF` (light blue-grey, speckled) | `#AC1404` to `#E47404` red-to-orange gradient left to right | dark slate `#3C4454` and `#2C3444` | n/a | `#F4F0E8` paper note |

Other colors:

| Role | Value |
|---|---|
| Heading text on bars | white to yellow-orange gradient with dark outline (see 3.2) |
| Championship subheads on page | italic, red-to-orange gradient `#C43404` to `#E47404` (sampled) |
| Championship subheads on dark panel | warm yellow ~`#FFB800` (visual) |
| Light-blue panel (Championship examples) | `#C4E4EC` |
| Mint panel (Tunnel Vision components) | `#DCECDC` |
| Lilac panel (player set, Tunnel Vision) | pale purple-grey (visual) |
| Player colors | red, blue, green, yellow, plus purple in Tunnel Vision (cars, tokens and example squares) |
| Taped paper notes | cream `#F4F0E8` with a slight rotation (~-2 deg, visual) and translucent tape strips |

Semantic game colors (from symbols and cards, visual):

| Meaning | Color |
|---|---|
| Heat / Forced Engine card | red-orange flame on red-orange card (hot) |
| Stress card | purple/blue striped card |
| Cooling | blue thermometer |
| Slipstream / Boost | green |
| Scrap, Reshuffle (discard) | grey |
| Mandatory symbol | yellow exclamation in a ring on a dark circle |
| Speed limit marker | black number on white circle; "0" chevron on orange diamond |
| "Fastest / more" | bold sign (+ / -) on green / red round token |

### 3.2 Typography

Embedded fonts, read from the PDF font tables (exact names):

| Font | Where seen | Free / web |
|---|---|---|
| Better Faster Italic | Section headings, cover subtitles, subheads, taglines, "Note" labels | Not in Google Fonts (decorative; licence not verified here) |
| Barlow Condensed (Regular, Medium, SemiBold, Bold, italics) | Body text, captions, lists | Free, Google Fonts (OFL) |
| Asap Condensed (Regular, Medium, SemiBold, Bold, italics) | Secondary body / sidebar text, callouts | Free, Google Fonts (OFL) |
| Russo One | Sub-subheads (e.g. "Draft", upgrade category names) | Free, Google Fonts |
| Permanent Marker | Handwritten stickers ("RUSH IN THE DARK"), tape notes | Free, Google Fonts |
| Rubik (Bold Italic), Roboto Slab (Bold), Sriracha | Small labels, handwritten scorepad digits (Sriracha) | Free, Google Fonts |
| Aachen Bold, Univers LT Pro Bold Condensed, URW Bernhard Gothic Ultra, Myriad Pro Semibold, Alternate Gothic No3 D | Logo/pack labels, icon captions | Commercial (Adobe/Linotype/URW); not web-free |
| Swistblnk Monthoers | Author names on covers (grunge brush look) | Display freeware; web licence not verified |
| ZapfDingbats | Bullet dots in Championship book | System dingbat; replace with CSS circles |

Which font is used for which role is inferred visually from glyph shapes (visual); the font list itself is exact.

Sizes by role (exact from text spans; pt on the 642 pt wide Tunnel Vision page, scale about 1.0 to 1.04 for the other books):

| Role | Size | Style |
|---|---|---|
| Section heading (on bar) | 25 pt | Better Faster Italic, white-to-yellow gradient with dark outline; no tracking change |
| Subheading ("Draft") | 17 pt | Russo One, dark text |
| Body | 12.5 pt (11 pt in Championship book, 595 pt page) | Barlow Condensed Regular/Medium, color `#1A1919` |
| Example box text | 11.5 pt | Barlow Condensed, cream on dark green |
| Note / Attention | 12.5 pt | Bold italic; run-in label in blue |
| Captions, card text | 5 to 9 pt | Condensed, caps for card titles |
| Footer credits | 8 pt | Barlow/Asap Condensed |
| Cover title "HEAT" | huge distressed block capitals, red-to-orange gradient with halftone grain (logo artwork, not a font) | n/a |

- Line height: body about 1.2 to 1.3 (visual). Body is ragged-right in expansions (justified in Spanish Heavy Rain / Unstable Terrain, which creates uneven word gaps; avoid).
- Case: body sentence case; card/field labels and cover bylines uppercase; headings Title Case. No wide letter-spacing; the look comes from condensed width.

### 3.3 Spacing and layout grid (visual)

- Page: portrait, about 595 x 842 pt trim. Text area about 8 to 10 percent margin left/right, top margin about 70 pt before the first heading bar, bottom about 50 pt with the page number.
- Columns: 1 or 2 columns (2 columns with a ~15 to 20 pt gutter) inside the same page; sections alternate between full-width and 2-column, with images floated to one column.
- Vertical rhythm: heading bar, then ~15 pt gap, then text; ~30 to 40 pt between sections.
- Page number: bold number inside a flame/speed-lines badge, bottom center (green in Tunnel Vision, blue in Heavy Rain, orange in Unstable Terrain, blue in Championship).

### 3.4 Borders, radii, shadows, dividers (visual)

| Item | Style |
|---|---|
| Heading bar | full-width pill, radius ~8 pt, tyre-track texture (chevron tread, ragged "worn" right end), short light vertical bar at the left edge (accent stripe white to red gradient) |
| Photo / board frames | thick dark rounded frame (~6 pt) in the theme dark color, radius ~8 to 10 pt, soft drop shadow |
| Callout / example box | rounded rect radius ~10 pt, dark fill + thin light border + thin gold line along the top edge; cream version has a dark green/red outline |
| Info panel (components, symbols) | tinted rounded panel, radius ~12 pt, no hard border |
| Taped note | light paper, ~2 deg rotation, translucent tape strips at the corners |
| Dividers | dotted vertical white line between columns in the dark symbol panel; hand-drawn tape / ragged-edge top on dark panels |
| Shadows | subtle, soft, only on frames and taped notes |

## 4. Layout patterns

- **Page header:** none; pages start with a heading bar. Footer holds the page number badge and (print file only) crop marks and file info.
- **Heading hierarchy:** 1) full-width tyre-track bar with white italic text; 2) italic gradient title without bar (Championship, e.g. "Preparacion de un Campeonato", 2 lines); 3) Russo One bold dark subhead (e.g. "Draft"); 4) run-in bold labels inside bullets.
- **Intro callout (page top):** cream rounded box with green or red outline, taped at top-left, with a handwritten "RUSH IN THE DARK!" sticker overlapping the corner (Tunnel Vision p2).
- **Sidebars:** Championship p4/p12 use a full-width dark slate panel at the bottom with two columns of "symbol + title + description" rows; yellow panel title with decorative dashes ("Simbolo obligatorio" / "Simbolos opcionales"), blue-white item titles, white description text; dotted vertical separator.
- **Example boxes:** dark green (expansions) or pale blue panel (Championship p10) holding a heading ("Ejemplo:") plus short colored squares matching player colors, then illustration of track + cards. Large colored numbers ("9", "13") annotate results on the board.
- **Step lists:** round red dot bullets with bold run-in lead word (Championship p4, p8, p9); blue dot bullets for second-level or alternate notes.
- **Tables / scoring:** no printed tables. Scoring uses a scorepad illustration: grid with player-color header icons, hand-written blue digits, small subscript for ties. Championship progress is shown as one column per player color.
- **Diagrams and annotation:** colored arrows over the board (blue, purple, green) matching each player; ghost cars as red outlined icons; numbers in big bold color at the arrow end; callout labels as taped rotated paper in italic (e.g. "Modifica tu Coche", "Prensa", "Clasificacion final").
- **Iconography:** red-outlined round icons for steps; small round symbol badges for icons (wrench = modify car, handshake = sponsorship, camera = press, cloud = weather); flat, thick outline, rounded, 1 to 2 colors with white interior. Heat = flame, stress = purple striped card, cooling = thermometer, gear = cogwheel icon, track = speed-limit circle and chevron diamond. Component lists use a steering-wheel icon as the bullet (Tunnel Vision p2).
- **Credits footer:** dark green panel with ragged top edge (torn paper), studio logo + credit rows with yellow role names (Tunnel Vision p4).
- **Cover info badges:** three small red rounded squares with white icon + label ("+1", "10+", "60'") bottom right; Days of Wonder logo bottom center.

## 5. Per-expansion differences

| Book | Accent | Page texture | Cover feel | Dark panels |
|---|---|---|---|---|
| Tunnel Vision | green `#047C44` with orange-red titles; purple player (car 9) | light green, mottled | tunnel with night and forest, green grunge border | green `#045444` |
| Heavy Rain (Lluvia Torrencial) | teal-blue `#047C9C`; deep red text accent `#881A1F` | pale blue with water drops | dark storm blue, rain streaks | navy teal `#044C64` |
| Unstable Terrain (Terreno Inestable) | orange `#E47C34` and brick red `#843424` | cream paper, warm | sunny desert/gravel, pale sky | brown `#4C241C` |
| Championship / Advanced Play | red to orange gradient `#AC1404` to `#E47404`; navy-slate panels | cool light blue-grey, speckled | four-panel collage of racing cars, blue/orange title | slate `#3C4454` |

Structure is identical across books: heading bar, text, framed board image, then notes and cream callouts. Only palette, texture and cover art change.

## 6. Imagery and illustration style

- Painted-comic look: visible brush texture, halftone dot shading on edges, speed lines, grain overlays, strong saturated colors and a vintage 1960s cars aesthetic.
- Covers are full-bleed illustrations of one car with number roundel, large title logo; a dark taped tagline panel with an italic cream text and gold border sits near the bottom.
- Interior uses top-down board photos / renders of tracks in rounded dark frames, card fan photos with slight rotation, and cut-out cars.
- Taped paper notes, torn edges and speckle overlays give a handmade scrapbook feel.

## 7. Takeaways for the HEAT Tournament Manager

- **Palette:** cream/pale blue-grey page bg `#E1E8EF` (or warm `#FCFCF4`), dark slate `#3C4454` for panels/nav, red-orange `#AC1404` to `#E47404` as the primary accent (matches the HEAT logo), ink `#1A1919`. Use the per-expansion accents (green, teal, orange) only as optional event themes.
- **Type pairing (web equivalents):** headings italic extended bold, e.g. Exo 2 800 italic or Russo One with `transform: skew(-8deg)`; body and tables Barlow Condensed (exact match, free); secondary Asap Condensed; handwritten stickers Permanent Marker; scores and handwritten numbers Sriracha. Better Faster, Aachen and Univers are not free for web.
- **Components to mirror:** (1) tyre-track heading bar with italic white title (CSS gradient + repeating chevron pattern); (2) dark rounded info panel with gold top line for results/standings; (3) cream "taped note" for tips; (4) red dot bullets with bold lead word for setup steps; (5) round page-number / step badges with flame motif; (6) player-color squares and tokens for standings.
- **Scoring tables:** the manuals have none; build them like the scorepad: player-color icon per column, large handwritten-style digits, gold/red highlight for the leader, subdued blue-grey grid.
- **Condensed fonts save space on mobile:** body at 15 to 16 px with condensed Barlow works well; keep line-height ~1.3.
- **Radius and shadow:** 8 to 12 px radius, dark 4 to 6 px border frames for images, soft shadows only on cards.
- **Semantic colors:** heat red-orange, stress purple, cooling blue, slipstream green; use them for badges and status chips only.
- **Avoid:** justified text (uneven gaps in the Spanish books), photo textures behind data tables, heavy distressed or halftone effects on text, tiny card-title sizes (5 px or smaller), too many saturated colors at once, and reusing the logo or illustrations (copyright, Days of Wonder).
