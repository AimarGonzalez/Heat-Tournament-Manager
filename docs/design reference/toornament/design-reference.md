# Toornament - Design Reference

Source: saved exports of the Toornament "turnkey" tournament theme (tournament "Ligue Collegiale de Sports Electroniques - LoL - 2026-27", a.k.a. "LCSE - LoL 2026-27") plus the Toornament Play game landing page (League of Legends).
Values come from the real CSS and the theme JSON inlined in the HTML (`themeSettings` in `<page-view-app site=...>`, `turnkey.css` custom properties). Anything marked **(visual)** was only read off the screenshots.

Color variants (`low2`, `high3`...) are lightness steps of the base hue, computed here from the theme's variant table (hex values are derived from the HSL, rounded).

---

## 1. Overview and overall feel

- Dark, "esports dashboard" theme: near-black violet page (`#100d17`) with slightly lighter violet surfaces for every card/row/tab.
- Flat and quiet: no shadows, no gradients, 3px radius everywhere, 1px dividers. Hierarchy comes from lightness (white text > grey-lilac text), not from borders.
- Color is used sparingly and semantically: electric blue = interactive/selected, hot pink = live/ongoing/running, green = winner score, white = primary text.
- One typeface (Noto Sans), 3 body sizes + 6 heading sizes. Dense, data-first: logos at 32px, scores big and bold in tinted boxes.
- Everything is built from a small set of reusable blocks: nav (tabs), match row, ranking table, bracket, data-list cards.

## 2. Page-to-screenshot map

| Export (HTML) | Screenshot(s) | What it shows | Confidence |
|---|---|---|---|
| desktop `Toornament Play _ League Of Legends.html` | `Toornament Play _ League Of Legend.png` | Game landing: hero banner, Featured, Upcoming/Ongoing/Past tournament card grids (3 columns), Load more | High |
| desktop `LCSE - LoL_ 2026 - 27.html` | `...27-overview.png`, `...27-stages.png` | Tournament Overview tab; second PNG = same page with the "Stages" nav dropdown open (list of 6 stages with status dots/check icons) | High (dropdown is a hover state, not in the static HTML) |
| desktop `... _ Automne Division #1.html` | `...Automne Division #1-Ranking.png`, `...-Rounds.png` | Stage 1 (Round Robin Groups) with Ranking table / Rounds (Round 1-6) sub-tabs | Medium: the saved HTML is the **Rounds** state (Round 6 active, no ranking table in it); the Ranking PNG has no matching HTML state, so the ranking table CSS/markup was taken from the *mobile* HTML export, which does contain it |
| desktop `... _ Matches.html` | `...Matches.png` | Matches tab, "Results" sub-tab, list of finished match rows with stage breadcrumb | High |
| desktop `... _ Series Automne Division #1.html` | `...Series Automne Division #1.png` | Stage 4, Single Elimination bracket (Round 1 / Round 2 columns) | High |
| mobile `LCSE - LoL_ 2026 - 27.html` | `mobile/...27.png` | Overview on phone (nav collapsed, horizontally scrolling result cards) | High |
| mobile `... _ Automne Division #1.html` | `mobile/...Automne Division #1.png` | Stage 1 Ranking on phone (table clipped to #, logo, name, P, W, D, L) | High |

Screenshot scale notes **(visual)**: desktop PNGs look like ~1.5x DPR captures of a ~1535px viewport; the mobile PNGs ~2x of a ~400px viewport. The Overview PNG shows content running almost edge to edge, unlike the other desktop pages (centered, max 1296px) - treat its outer margins as unreliable.

## 3. Design tokens

### 3.1 Color palette (theme, `inverted: true`)

| Token | Hex | Role |
|---|---|---|
| `alternate1` | `#100d17` | Page/body background (`--body-background-color`) |
| `color_7` | `#1c1929` | Hero/header band, inactive tab/pill background |
| `color_6` | `#242136` | Cards: match rows, bracket nodes, tournament cards, dividers in ranking |
| `secondary` | `#2f2a46` | Top nav bar, footer, search field, hover/active surfaces, selected tab pill |
| `standard` | `#9297af` | Base grey-lilac for text (variants below) |
| `primary` | `#0fa3ff` | Interactive blue: links, selected tab text, Login button, focus (`primary medium` = `#009dff`) |
| `alternate2` | `#ff2177` | Live/ongoing/running status (text + dot) |
| `success` | `#38e426` | Winning score / "W" |
| `warning` | `#ff9231` | Forfeit-type / registration warnings |
| `alert` | `#fa393c` | Errors |
| `color_8` | `#ffd809` | Gold accent (defined, not seen on these pages) |
| `color_9` | `#da9e73` | Bronze accent (defined, not seen) |

Text/lightness ramp of `standard` (hsl 230 15% L): `bottom` `#ffffff` (primary text) / `low4` `#e2e3e9` / `low3` `#d3d5de` / `low2` `#a7abbe` (muted: losing side, secondary labels) / `low1` `#8a8fa8` (table headings, placeholders) / `high1` `#575c75` (disabled text).
Secondary ramp (hsl 251 25%): `high3` `#201d30` (card background in `--card-background`), `high2` `#403960`, `high4` `#151320`.
Primary ramp: `medium` `#009dff`, `high1` `#007ecc` (pressed), `low1` `#33b1ff`.

Semantic colors in the match system: win score `success`, loss `standard low2`, progress/live `alternate2`, hover border `primary`, hover bg `secondary`.

### 3.2 Typography

- Family: **Noto Sans** (Google Fonts; variants regular, italic, 700, 700italic). Icons: Font Awesome 6 Pro.

| Style (theme name) | Size / line-height / weight | Used for (confirmed by inline CSS unless noted) |
|---|---|---|
| heading1 | 32px / 1.3em / 700 | (defined) |
| `typo-title-large` = heading2 | 29px / 1.3em / 700 | Tournament H1 in the hero |
| heading3 | 23px / 1.4 / 700 | (defined) |
| heading4 | 21px / 1.4 / 700 | (defined) |
| `typo-title-tiny` = heading5 | 19px / 1.4 / 700 (18px/1.3 mobile) | Stage title ("Automne Division #1"), section titles, ranking rank number |
| heading6 | 17px / 1.4 / 700 | Match result digits, bracket outcome |
| paragraph1 / `typo-text-medium` | 16px / 1.5em / 400 | Body, nav tabs (desktop), participant names |
| paragraph2 / `typo-text-small` | 14px / 1.5em / 400 | Status text ("Running", "Ongoing"), ranking headings, pills, mobile nav |
| paragraph3 / `typo-text-tiny` | 12px / 1.5em / 400 | Subdued context, bracket state |

Text colors: H1 `standard bottom` (white); subtitle/meta `standard low2`; "Ongoing" `alternate2 low1`; "Running" `alternate2`; footer copyright `standard low2` at 14px.

### 3.3 Spacing scale (`--sizing-space-*`)

| Token | Value |
|---|---|
| tiny | 4px |
| small | 8px |
| medium | 16px |
| large | 24px |
| huge | 40px |

(The generic CSS fallback uses 0.25/0.5/0.75/1.25/2.5rem, but the theme overrides it with the table above.)

### 3.4 Radii

- 3px on almost everything: buttons, cards, match rows, bracket nodes, form fields, nav pills, dropdown, modal.
- 4px badges/links-as-block, 2px small secondary badge, 10px "alternate1" pill badge. Logos of competitors: 2px (`img` border-radius in cards) or round for the tournament avatar (circle, visual).

### 3.5 Shadows and borders

- No shadows on the pages seen (`--card-shadow` exists in the generic CSS but the theme sets `--card-background` only; hover removes any shadow at <=1280px).
- Borders: matches/cards 0px; nav pills 1px; ranking divider 1px `color_6`; bracket link lines 1px `standard high2` (`#414558`); stage selected card hover border `primary`.

## 4. Layout

- **Grid system:** custom "Concerto" blocks: sections (`.layout-section`) containing CSS-grid blocks with inline `gap`, plus `.grid-flex` helpers (`spacing-tiny|small|medium|large`, `horizontal|vertical`, `size-1-of-1`, `weight-1`).
- **Content width:** `contentWidth: 1296px` (theme layout), centered (`margin: 0 auto; max-width: 1296px`), section inline padding 8px desktop / 16px mobile.
- **Page areas:** `layout-area header` (top bar + banner ad + hero + tab nav), `layout-area main`, `layout-area footer`.
- **Top bar:** grid `8fr 6fr 8fr`, height 70px (logo + Games/Circuits | search | Login).
- **Main section padding:** desktop 40px top/bottom (stage pages) / 80px top 100px bottom (landing); mobile 24px (stage pages) / 40px.
- **Breakpoints** (turnkey.css): mobile <= 600px, tablet 601-1280px, desktop >= 1281px (extra rule for 1281-1690px); misc rules at 639px and 700px. The theme JSON stores per-device overrides (`mobile`, `desktop`).
- **Desktop -> mobile behavior:**
  - Top bar: Games/Circuits/search disappear; hamburger (`☰`) + the Toornament rings logo (no "Play" wordmark) + Login button.
  - Hero: logo shrinks to ~64px (visual), H1 wraps to 2 lines, date + status share one line ("Sep 14, 2026 - May 9, 2027 - Ongoing").
  - Tab nav: desktop shows Overview / Stages / Matches / Participants / Rules; mobile shows Overview / Stages / Participants then a `☰` that holds the rest (Matches, Rules); nav has `overflow: scroll`. Tab padding 24/24 -> 16/8, text 16px -> 14px, bottom underline border removed in the mobile style (`borderWidth 0`).
  - Overview: "Latest results" mini-cards become a horizontal scroller; "Information" strip scrolls horizontally; Information + Schedule columns stack (section layout 4fr/3fr -> vertical).
  - Ranking table: `rank` 64px -> 36px, metric columns 64px -> 30px (14px/12px text), points 64px -> 40px, participant text 16 -> 14px; only #, logo, name, P, W, D, L are visible in the viewport, remaining columns (F, SF, SA, +/-, Pts) overflow to the right (visual: clipped, presumably scrollable).
  - Bracket: node width 210px -> 184px, link width 32px -> 20px, round gap `large` -> `small`.
  - Landing grid: 3 columns on desktop (`repeat(3, 1fr)`, gap 24px), fewer on small screens.

## 5. Component specs

### 5.1 Top nav bar
- Section background `secondary` `#2f2a46`, height 70px; inline padding 8px.
- Items (`ul.generic-nav`): "Play" wordmark + Games + Circuits, 16px/400, white; Font Awesome grid icon (apps) at left.
- Search: `form-field text-field` bg `secondary`, border `secondary` 1px, radius 3px, padding 8px, placeholder `standard low1` (`#8a8fa8`), text `standard low4`; a blue magnifier submit button (`primary`) attached on the right (visual: darker well `#1c1929`).
- Login: `button` global: bg `primary` (`#0fa3ff`), text white, padding 8px 16px, radius 3px, border 1px; hover bg `primary medium` (`#009dff`), active `primary high2` (`#005e99`).

### 5.2 Ad slot
- Dark rounded rectangle (~#111) centered under the top bar, max ~970px wide (visual); not a design element, ignore for the manager.

### 5.3 Tournament hero
- Band bg `color_7` `#1c1929` (visual; theme section `color_7`), padding 16/8.
- Logo: circular, ~120px desktop (visual), left; text column: H1 (29px/700, white), then flag (15x11 CSS flag) + dates 16px `low2`, then status "Ongoing" 14px `alternate2 low1` (pink, about `#ff4d94`, derived).
- Tab nav below (see 5.4), sharing the same band.

### 5.4 Tabs / navigation (`ul.generic-nav`, `li.current`)
Three nav styles are used:

| Style | Where | Item | Current | Hover |
|---|---|---|---|---|
| `primary` | Overview/Stages/Matches/Participants/Rules | padding 24x24 (16x8 mobile), 16px (14px mobile), text `standard low2`, 1px bottom border (transparent) | text + bottom border `primary medium` `#009dff` | text `primary`, border `secondary` |
| `alternate1` | Stage sub-tabs "Ranking / Rounds", Matches "Results / Upcoming" | pill: padding 16x8, 14px, text `standard low2`, bg `color_7` `#1c1929`, 1px border, radius 3px, gap 8px | text white (`standard bottom`), bg `primary medium` per theme (note: the screenshots show a **muted violet pill with blue text** (visual `#2f2a46`/`#009dff`) - the stage viewer actually uses `alternate4` for rounds, see below) | text `primary`, bg `secondary` |
| `alternate4` | Round 1..6 pills | same as above, text `standard low3`, bg `color_7` | text `primary low1`, bg + border `secondary` (`#2f2a46`) | text `primary`, bg `secondary` |
| `secondary` | "Latest results / Upcoming" | no padding box, heading5 (mobile heading6), text `standard low3`, gap 24px (16px mobile) | text white | text `primary` |

Stages dropdown (hover on "Stages", visual): list panel width ~340px, bg `secondary`, rows ~52px with 16px text, 1px darker dividers; right side status icon - pink dot = running, outlined check circle = completed. Theme `dropdownStyles.main`: bg `secondary`, border 1px `color_6`, radius 3px (0 on mobile).

### 5.5 Stage header
- Title: "1 - **Automne Division #1**" - number in `standard low2`-ish grey, name white, 19px bold (`typo-title-tiny`).
- Meta line: "Round Robin Groups / 4 slots" 16px `standard low2`; slash and count same color.
- Status (right aligned): pink dot (~10px) + "Running" 14px `alternate2` `#ff2177`; completed stage: outlined check-circle icon + "Completed" `low2`.
- Spacing: title -> sub-tabs 24px (`spacing-large`), sub-tabs -> content 16px (`spacing-medium`).

### 5.6 Ranking table (`.ranking.format-sheet.transparent`, theme `table_style1`)
- Container transparent (no card), rows are flex (`.ranking-title`, `.ranking-item.divider`), full width.
- Columns: `rank` (64px, centered; 36px mobile), `logo` (32px square), `name` (flex 1, min width via `--ranking-item-name-min-width`), `metric` x9 (64px each; 30px mobile): P, W, D, L, F, SF, SA, +/-, then `points` (64px, Pts).
- Header row: text `standard low1` (`#8a8fa8`), paragraph2 14px (12px mobile), bottom 1px divider `color_6` `#242136`.
- Body row: vertical spacing `medium` 16px + horizontal `small` 8px, 1px divider `color_6` between rows (none after the last); rank number heading5 (19px bold) `standard low3`; team name 16px (14px mobile) white `standard bottom`, link hover `primary` `#0fa3ff`; metrics 16px `standard low2`; points 16px `standard low4` (brighter than other metrics).
- Row height ~65px desktop (visual from 97px at 1.5x). Mobile row ~65px with name truncated with ellipsis ("Cegep de Gran...").
- No zebra striping, no row hover background defined (name link hover only). No highlighted rank/qualification markers in this export (`data` for top-N bands not visible).

### 5.7 Match row (`.match.format-row`, theme `row_style1`)
Used in Matches, Rounds and (smaller) in Latest results.
- Container: flex, `padding: 16px`, radius 3px, bg `color_6` `#242136`, no border; hover: border `primary`, bg `secondary` `#2f2a46`.
- Two stacked `.opponent` rows (`gap` 8px): `logo` 32px, `.name` 16px, `.result` right aligned.
- Winner: name white (`standard bottom`), `.result.win` `#38e426` bold 17px; loser: name `standard low2`, `.result.loss` `standard low2`.
- Rounds view: rows are full width (`size-1-of-1`), stacked with 24px gap (`spacing-large`), card height ~78px (visual, two-line card).
- Variants seen in data: `W` / `F` (win / forfeit) shown as the result character instead of a number.
- Context line above each row (Matches view): "Series Automne Division #1 / Main Bracket / Round 2", 14px, `standard low4` for the stage name, slash and rest `low2` (`--match-row-context-*`).

### 5.8 Match card, "Matches" tab layout (visual, theme `info`/`header` styles)
- Full-width card bg `color_6`, ~96px tall: left team (logo above name, centered), score boxes in the middle, right team (logo above name).
- Score boxes: two squares ~72x43px (visual), radius 3px, bg slightly lighter `secondary`-tone, numbers 17px/700; winner score green `#38e426`, loser score `standard low2`; winning team name white, losing team name `low2`.
- Between cards: breadcrumb line then card, 24px gaps.

### 5.9 Round pills / sub-tab pills
- See 5.4 (`alternate4`): 14px text, padding 16x8, bg `#1c1929`, current = bg `#2f2a46` with blue text, gap 8px. Pills row scrolls horizontally on overflow.

### 5.10 Bracket (theme `bracketStyles.style1`)
- Round header: box bg `secondary high4` (`#151320`), text `standard low3` 14px, radius 3px, width = node width.
- Node (match): 210px x 70px (184px mobile), margin 8px, bg/border `color_6` `#242136`, radius 3px, hover bg/border `secondary`; internal padding `small` 8px, row gap 4px.
- Participant row: 16px logo, 16px text, outcome column 20px (17px bold): win `success`, loss `standard low2`; loser name `standard low2`, winner `standard low4`/white.
- Links between rounds: 1px `standard high2` (`#414558`) elbow connectors, link width 32px (20px mobile), round spacing 24px (8px mobile).
- Names truncated with ellipsis ("College Montmo...") in the 210px node.

### 5.11 Overview: Information / Schedule (visual + `layout.section` 4fr/3fr)
- Two-column section (4fr | 3fr), gap 16px; section bg `color_7`-ish.
- Info strip: three outlined cells (game with banner image bg + logo, country flag + region, "Size 17 Teams (5-10 players)"), 1px border `secondary`-tone, height ~64px, radius ~3px; game cell uses a darkened photo with the game logo in gold.
- Contact/Website: two outlined cards (1px border, radius 3px, padding 16px), label white 16px, value `primary` blue link 14px; website card has a small external-link icon top right.
- Schedule card: outlined card "Tournament dates" label `low2`, value white 16px + "Ongoing" pink; below it a filled `secondary` bar with share icon + "LCSE - LoL | 2026 - 27".
- Timezone label "Toronto (UTC-05:00)" 12px `low2`.

### 5.12 Latest results (mini match cards)
- Horizontally laid cards (3 visible desktop, scroller on mobile): breadcrumb above ("Series Automne Division #1 / Round 2", 14px `low2`), then card bg `color_6`, two rows logo + name + score, ~80px tall; winner score green.
- Tabs "Latest results | Upcoming" use nav `secondary` (heading5, white when current, `low3` otherwise).

### 5.13 Tournament cards (Play landing, `data-list` + `.dl-list`)
- Grid `repeat(3, 1fr)`, gap 24px (`--data-list-spacing`), each card: grid, padding 16px (16px 8px 16px), bg `secondary high3` `#201d30` (`--card-background`), radius 3px.
- Content: 72px logo (radius 2px, `min-height: 72px`), then title 16px white, then flag (15x11) + "Ends on Dec 31, 2026" / date range 14px `low2`, then badge row.
- Badges: status "Ongoing" = text only `alternate2` (pink); "Registration open" = text `success` (green); "Registration upcoming/Past/N Teams/Team (5-7 players)" = pill bg `color_6`, text `standard low2`, padding 1px 4px, radius 2px, 14px (`badge secondary`).
- "Load more": outlined `primary` button (blue text on dark, radius 3px) centered below the grid.
- Section headings ("Featured", "Upcoming tournaments", "Ongoing...", "Past...") 23px bold white; empty state "No featured tournaments." 16px white.

### 5.14 Game hero (Play landing) (visual)
- Full-width banner image with dark gradient overlay, box art 122x160 left, game icon + title ("League Of Legends", ~29px bold) + "(c)Riot Games" small caption; sub-nav (Overview / Browse, `primary` style) on bottom-left; "Search tournament" field right aligned (bg `secondary`, radius 3px).

### 5.15 Footer
- Section bg `secondary` `#2f2a46`, padding 0 8px, horizontal split: logo + "(c) 2026 Toornament - All Rights Reserved" (14px `low2`) left; Support / Terms & policies links (16px) + language select ("English (US)", `form-field select-field`, bg `secondary`, chevron button) right. Mobile: stacks vertically.
- Above it a decorative faded game-art band (low opacity) with a centered ad/logo watermark.

## 6. Iconography and imagery

- Font Awesome 6 Pro (solid/regular/light/sharp/duotone, kit-loaded): magnifying glass, chevron-down, check-circle (completed), share, external link, grid (apps).
- Country flags: 15x11px CSS flags (SVG backgrounds under `/asset/country/flag/svg/`), radius 0.
- Team logos: square images, 32px in rows/tables, 16px in brackets/mini cards, 72px in tournament cards; tournament logo: circular avatar on a solid brand color (LCSE blue).
- Status dots: ~10px pink circle (running) vs outlined check circle (completed), both left of text.
- Decorative: game key art as darkened banner/background; brand "rings" logo (blue + red interlocked) top-left and in footer; watermark of the rings in a divider.

## 7. States

| State | Treatment |
|---|---|
| Nav tab hover | Text -> `primary`; border color `secondary` (primary style) or bg `secondary` (pills) |
| Nav tab current | Text `primary medium` + 1px bottom border (primary style); violet pill + blue text (pills, visual) |
| Match row hover | Border `primary` + bg `secondary` (`--match-row-hover-*`) |
| Participant name hover | Text `primary medium` (`#009dff`) |
| Match finished | `.match.completed` winner name white / loser `low2`; winner score `success` green, loser `low2` |
| Match live/in progress | State text and score `alternate2` pink (`--match-row-state-live-color`, `result-progress-color`); no live row seen in these exports |
| Walkover/forfeit | Letters `W` / `F` replace score (visual), forfeit result color `standard low2` in the match row; the generic `--color-forfeit` is orange (hsl 28 100% 50%, about `#ff8800`) |
| Stage status | Running = pink dot + "Running"; Completed = check icon + "Completed" (muted) |
| Tournament status | "Ongoing" pink text; "Registration open" green; "Registration upcoming"/"Past" muted pill |
| Disabled | Button: text `standard top`, bg/border `standard high2`; participant disabled text `standard high1`; competitor opacity 0.5 |
| Empty | Plain white 16px message, e.g. "No featured tournaments." (no illustration); Overview "Stages" empty block shows only a watermark divider |
| Focus (inputs) | bg `secondary high3` `#201d30`, border `secondary high2` (`#403960`), text white |
| Selected block choice (forms) | text white on `primary` bg |

## 8. Takeaways for a similar tournament manager

1. Use a 3-surface dark scale (`#100d17` page, `#1c1929` bands, `#242136` cards, `#2f2a46` interactive/hover) instead of borders and shadows.
2. Reserve color for meaning: blue = interactive/selected, pink = live/running, green = winner score; keep everything else white/grey-lilac.
3. Model text as a small set of tokens: 3 body sizes (16/14/12), 3 heading sizes (19/17/29) and a 5-step spacing scale (4/8/16/24/40); drive every component from them.
4. Make the match row the core component: logo 32px + name + score, two stacked opponents, loser dimmed to `low2`, winner score green, hover = border + bg change, 3px radius.
5. Ranking = transparent sheet with 1px dividers, fixed-width numeric columns (64px; 30-36px mobile), rank in bold, points slightly brighter; plan a horizontally scrollable table on mobile and prioritize #, name, P, W, D, L, Pts.
6. Stage page pattern: title + format/slots line + status on the right, sub-tabs (Ranking / Rounds), round pills, then a list of match rows - reusable for groups, brackets and series.
7. Bracket: fixed-size nodes (210x70, 184 on mobile), 1px elbow connectors, round-name header chips; truncate names with ellipsis.
8. Keep a mobile-first nav strategy: hamburger for global nav, horizontally scrollable tab row with less-used tabs in an overflow menu, 8px/16px section padding, stacked two-column sections.
9. Use compact status vocabulary with consistent iconography (pink dot Running, check Completed, "Registration open" green, muted pills for counts).
10. Cards in lists are simple: logo, title, meta line, small pill badges - 3-column grid with 24px gaps, collapsing on small screens; provide a clear text-only empty state and a "Load more" button.
