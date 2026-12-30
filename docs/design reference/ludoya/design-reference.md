# Ludoya - Design Reference (mobile, dark + light themes, Spanish UI)

Source: saved page exports in `docs/design reference/ludoya/mobile/` (Angular 22 + Angular Material M3, `body.theme-dark`) and their PNG screenshots. Values come from `styles-TSYBJJ4N.css` plus the component `<style>` blocks inlined in each HTML. Anything marked **(visual)** was read from a screenshot only. Anything marked **(computed)** is my arithmetic on a `color-mix()` rule, not a value in the CSS.

Sections 1-8 describe the **dark** theme (the exports were saved with `body.theme-dark`). The **light** theme is in section 9 (CSS `.theme-light` rules plus three light PNGs).

## 1. Overview and feel

- Dark, deep navy-teal canvas (`#08151E`) with slightly lighter rounded cards. Calm, "app-like", content-dense but airy.
- Material 3 base (`--mat-sys-*` tokens, pill buttons, state layers) re-skinned with a custom "look" layer: big radii (22px cards, 28px large), pill chips, heavy weights (800 card titles, 800 chips), font Nunito.
- Each content domain has its own accent color, shown as a 4px left border on its card and a tinted icon: Communities orange, Events magenta, Plays teal, Stats green. Primary brand color is muted teal `#4DA1A1`.
- Cover art (game boxes, event posters) carries most of the color. Chrome stays dark and quiet.
- Screenshots are 1004px wide, which is about 502 CSS px at 2x **(visual)**. Evidence: the profile avatar is 84px in CSS plus a 4px frame, and it measures about 184px in the PNG.

## 2. Page-to-screenshot map

| HTML export | Screenshot(s) | Screen | Confidence |
|---|---|---|---|
| `Muro — Ludoya.html` | `Muro — Ludoya.png`, `Muro — Ludoya-sidemenu.png` | Home dashboard ("Muro", route `/`); the second PNG has the left drawer open | High. The drawer markup is in the same HTML (closed state). |
| `Muro — Ludoya-explorar.html` | `Muro — Ludoya-explorar.png` | Explore, "Eventos" tab, list mode | High |
| `Ludoya.html` | `Ludoya-profile.png` | Own profile (originally titled "Aimar Gonzalez (@aimargonzalez)"; `<cb-user>`) | High. The asset paths inside the HTML confirm it. |
| `Root — Ludoya-partidaRoot.html` | `Root — Ludoya-partidaRoot.png`, `-2.png` | Planned game / event detail ("Root"), shown as a drawer over the Explore page | High. PNG 1 is the top (collapsed banner, details, game info). PNG 2 is the same page scrolled down (expansions, participants, comments). |

Light-theme screenshots (same folder; the HTML exports are dark only, so light PNGs have no markup of their own and reuse the HTML of their dark counterpart):

| Light PNG | Screen | Dark counterpart | Confidence |
|---|---|---|---|
| `light-Ludoya.png` | **Home dashboard ("Muro")**: title "Ludoya" + logo, newcomer card, Comunidades, Eventos, Partidas, start of Estadísticas | `Muro — Ludoya.png` (NOT `Ludoya-profile.png`) | High. It was announced as the profile (`Ludoya.html`), but the PNG shows the home page. No light capture of the profile exists. |
| `light - Muro — Ludoya-explorar.png` | Explore, "Eventos" tab, list mode | `Muro — Ludoya-explorar.png` | High |
| `light - Root — Ludoya-partidaRoot.png` | Event detail "Root", same scroll position as dark PNG 1 | `Root — Ludoya-partidaRoot.png` | High |

Not captured in light: profile page, side drawer, Root scrolled (participants, comments), dialogs. Their light values below come from the CSS only.

Notes:
- The Root HTML is the full Explore page plus the event-detail drawer (`.main-drawer-host > .drawer-view`).
- PNG 1 has the event banner expanded (magenta header with art). PNG 2 has the banner collapsed to a plain top bar with the centered title "Root".

## 3. Design tokens

### 3.1 Color (dark theme)

M3 system tokens (`html{color-scheme:dark;...}`):

| Role | Token | Hex |
|---|---|---|
| App background / surface | `--mat-sys-background`, `-surface` | `#08151E` |
| Surface container lowest / low | `--mat-sys-surface-container-lowest`, `-low` | `#050F17` / `#0E1D28` |
| Surface container | `--mat-sys-surface-container` | `#12212D` |
| Surface container high | `-high` | `#192C3A` |
| Surface container highest | `-highest` (also `--secondary-panel-color`, e.g. "+10" badge, banner of the download bar) | `#233746` |
| Surface bright | `--mat-sys-surface-bright` | `#263B4B` |
| Text (on surface) | `--mat-app-text-color` | `#D9E4E7` |
| Secondary text | `--secondary-text-color` = `on-surface-variant` | `#E1E1F0` per CSS. It renders visibly dimmer in screenshots **(visual)**, probably via opacity in the component. |
| Primary | `--mat-sys-primary` = `--primary-color` | `#4DA1A1` |
| On-primary | `--mat-sys-on-primary` (override in `.theme-dark`) | `#002b2b` (M3 base `#003737`) |
| Primary container / on | | `#005050` / `#8EC3C3` |
| Secondary / container | | `#B8CCCC` / `#3A4B4A` |
| Tertiary = accent (magenta-pink) | `--accent-color` | `#F0648E`; container `#872047` |
| Error / container | | `#FFB4AB` / `#93000A` |
| Outline / variant | | `#8F8F9F` / `#454554` |
| Inverse surface / on | used for "Editar perfil" and confirmed RSVP button | `#D9E4E7` / `#1F3242` |
| Dialog backdrop | `--dialog-backdrop-color` | `rgba(0,0,0,.6)` |

Derived surfaces (dark), from `body.theme-dark`:

| Token | Rule | Value |
|---|---|---|
| `--card-bg-color` | 6% text over bg | about `#15212A` **(computed)** |
| `--mat-app-background-color-variant` (nested tiles, inputs, chips, event cards inside a card) | 11% text over bg | about `#1F2C34` **(computed)** |
| `--mat-divider-color` | 10% text, transparent | `rgba(217,228,231,.10)` |
| `--look-card-border` | 9% text | |
| `--look-sub-border` (inner cards: group, event, template) | 13% text | |
| Header/bottom-nav border | 20% text | |

Domain accents (`--card-accent`, tab colors; from the `--bnr-*` palette):

| Domain | Hex |
|---|---|
| Communities / Comunidades | `#e8821a` (orange) |
| Events / Eventos | `#db2777` (magenta) |
| Plays / Partidas | `#0bb3a2` (teal) |
| Stats / Estadísticas | `#2f8f2e` (green) |
| Games tab | `#86c40a` (lime) |
| Market tab | `#f5b50a` (yellow) |
| People tab | `#64748b` (slate) |
| Newcomer card left border | `#f25c54` (coral) |

Banner palette (event header gradient/wash): `--bnr-<color>-vivid/-dark` for blue `#3b82f6`/`#1e3a8a`, green `#22c55e`/`#15803d`, lime, magenta `#db2777`/`#9d174d`, orange, purple `#7b2ff7`/`#2b1055`, teal `#0bb3a2`/`#04403a`, yellow. The event banner uses magenta.

Semantic/status colors (dark values):

| Meaning | Hex |
|---|---|
| Positive / open / "now" | `#66BB6A` (now `#81C784`; fills `#2E7D32`) |
| Negative | `#FF8A8C` (fill `#BA1A1A`) |
| Tentative / "quizás" | `#E6A817` |
| Info / reserved | `#74B4D0` (fill `#1565C0`) |
| Admin | `#8FA9E8` |
| Invited | `#B9A2E3` |
| Neutral / past / finished | `#8B939B` (fill `#545E68`) |
| Trade / Wanted | `#CE93D8` / `#F48FB1` |
| Warning | `#FFCA28` |
| Star / gold | `#df9a57` / `#e0b64a` |
| Like (heart) / badge | `#FF5449` / `#D32F2F` (text `#fff`) |
| Link | `#86b8e4` in `--text-link-color`. The screenshots show teal links **(visual)**. |
| Player experience chips | no-experience `#d4a876`, learner `#d4c06a`, regular `#8bbe8e`, expert `#7bafd4` |

A full light theme also exists (primary `#1A6B6B`; the page background is white `#FFFFFF`, see section 9). It is switched by `body.theme-light` and `prefers-color-scheme: light`.

### 3.2 Typography

- Family: `--look-font: "Nunito", "Nunito Fallback", "Roboto", "Helvetica Neue", sans-serif`. Applied to `body, button, input, textarea, select` and all `--mat-sys-*-font` tokens. Material Symbols (Outlined and legacy Material Icons, ligature font) for icons.
- The exports do not include a Nunito `@font-face`. Only the metric-matched fallback is defined (`size-adjust:101.4%`, `ascent-override:99.7%`, `descent-override:34.8%`). The screenshots therefore render in a Roboto-like fallback, and the real app is Nunito **(visual)**.
- Size scale (`--text-N`, rem, base 16px):

| Token | Size |
|---|---|
| 11 | .6875rem (11px) |
| 12 | .75rem (12px) |
| 13 | .8125rem (13px) |
| 14 | .875rem (14px) |
| 15 | .9375rem (15px) |
| 16 | 1rem (16px) |
| 18 | 1.125rem (18px) |
| 20 | 1.25rem (20px) |
| 22 | 1.375rem (22px) |
| 24 | 1.5rem (24px) |
| 28 | 1.75rem (28px) |
| 32 | 2rem (32px) |

- Usage and weights seen in CSS:

| Element | Size / weight / tracking |
|---|---|
| App title in header (`.section-title`) | 22px/700, letter-spacing -.01em. Overridden to 28px/900, -.02em when unstyled (home logo title). |
| Card title (`.card-label`) | 18px/800 (look override of 700), -.01em |
| Card count / "see more" | 14px/500, secondary color |
| Event title in a card (`.meetup-title`) | 15px/700, 2-line clamp |
| Event title in the Explore list | 16px/700, one line with ellipsis |
| Event date | 13px/400 (list: 15px) |
| Group title / count | 16px/700 / 14px/400 |
| Drawer item | 20px (weight 400 in the base rule; the screenshot looks bold **(visual)**) |
| Bottom-nav label | 12px/700 (11px/400, 600 when active, before the "look" override) |
| Tab label (Explore) | 12px; selected 600 |
| Chip (`.tag`) | 12px/600, overridden to 800, letter-spacing .02em |
| Facet chip | 14px/800 |
| Stats tile value / label | 16px/700 / 11px |
| Gauge value | 22px/700 |
| Section label ("Eventos pasados") | 13px/800, secondary |
| Profile name | 1.4rem; handle 1.2rem; follows count 16px/700 + 16px/400 |
| Event banner title | 18px base, 22px at >=600px, weight 700 |
| Game info stat value / label | 14px/700 / 11px, uppercase, letter-spacing .06em, weight 700 |
| Game description | 14px, line-height 1.45, secondary color |
| Participant name / username | 16px/700 / 16px/400 |
| Comment form text | 14px |

- Line-heights: M3 defaults are not in the export (typescale variables come from the Material runtime, so not verified). Explicit values seen: 1.45 (game description), 1.25 (banner title), 1.2 (profile location), 1.15 (cover caption), 1 (nav label).

### 3.3 Spacing

No numeric scale tokens. Values seen: 2, 4, 6, 8, 10, 12, 14, 16, 20, 32px.

| Token / pattern | Value |
|---|---|
| `--card-stack-gap` (vertical gap between cards) | 20px |
| Dashboard container padding | `20px 8px 0` |
| Card padding | `14px 12px` (with accent: `padding-left:9px` plus a 4px border) |
| Card header margin-bottom | 10px |
| Horizontal scroller gap (`--scroll-row-gap`) | 8px default, 20px when it holds cards, 4px for game covers |
| Page side margins in detail/profile | 12-16px |
| Min touch rows | 40-48px (drawer item 46px, newcomer card 58px) |

### 3.4 Radii

| Token | Value |
|---|---|
| `--radius-xs` | 4px |
| `--radius-sm` | 8px |
| `--radius-md` | 22px (the base `:root` says 12px; a later "look" override sets 22px) |
| `--radius-lg` | 28px (base 16px) |
| `--radius-pill` | 999px |

Other shapes: M3 button/icon-button/toggle = full (9999px), dialog/bottom-sheet 28px, FAB circle 56px (the M3 token says 16px, but `.round-button` forces 50%), chips (`.tag`) pill, event-detail participant row 4px, hex avatar clip-path for communities and organizers.

### 3.5 Shadows and elevation

- Cards have no shadow in dark (`--card-shadow:none`, flat with border). Header and bottom nav have no shadow, only a 1px border.
- Tokens: `--shadow-1: 0 1px 2px rgba(0,0,0,.3), 0 1px 3px 1px rgba(0,0,0,.15)`. `--shadow-2` and `--shadow-3` step up (`0 2px 6px 2px`, `0 4px 8px 3px`).
- Active bottom-nav pill glow: `0 6px 18px -6px color-mix(primary 80%, transparent)`.
- Floating header after scroll: `0 2px 8px #00000014`.
- Material elevation levels 0-24 exist as `--mat-app-elevation-shadow-level-N`.

### 3.6 Z-index and layers

| Layer | z-index |
|---|---|
| FAB wrapper (`.main-action-position`) | 30000 |
| Bottom nav | 1000 |
| Floating header (profile) | 1000 |
| Explore tab bar (sticky) | 999 |
| Filter block (sticky) | 998 |
| Nav labels (inner) | 1000 |
| Unread badges | 5 |
| Dialogs / overlays | `cdk-overlay-container`, and 30100-30200 values |

## 4. Layout

- Shell: `mat-sidenav-container` > `mat-sidenav` (left drawer, `over` mode) + `mat-sidenav-content.app-container` > `.page-slot`. The bottom nav is `position:fixed` inside `cb-footer-authed`.
- Width variables: `--auth-width:400px`, `--narrow-width:640px`, `--wide-width:1000px`, `--console-width:1100px`, `--console-wide-width:1440px`, `--public-card-width:420px`. The right panel is `min(650px,100vw)`. The bottom nav has `max-width:1150px; margin:0 auto`.
- Breakpoints found: `max-width:500px` (image modal), `max-width:599px` and `min-width:600px` (banner title size, hint menu margins), `max-width:650px` (dialogs), `max-width:767px`, `min-width:1150px` (sidenav z-index), `hover:hover`, `prefers-color-scheme`, `prefers-reduced-motion`, `print`. The app is effectively one fluid column on phones.
- Viewport meta: `width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover`. `theme-color` is `#1A1A2E`.
- Left drawer: `width:320px; max-width:calc(75vw + 1px)`. Inner container `width:min(319px,75vw)`, padding 16px, right border 1px divider. Transition `.3s cubic-bezier(.4,0,.2,1)`.
- Bottom space: `html` sets `--bottom-nav-offset:56px; --bottom-nav-shown:1`. `.empty-space` is 128px tall at the end of the page so content clears the nav and FAB.
- Safe areas: `env(safe-area-inset-bottom)` is used only in floating sheets and pills (`.create-sheet`, tour/help pills, `calc(80px + env(...))`). The bottom nav itself has no inset padding in the CSS I found.
- Sticky stack on Explore: header (download banner 48px+, then toolbar) > tab bar (`top:137px`) > filter block (`top:203px`). The filter block can "tuck" (`translateY(-100%)`) on scroll.
- Profile and event detail use a floating transparent header (`.floating`) that becomes `bg + border` after scrolling (`.scrolled`).

## 5. Component specs

### 5.1 Top bar (Home) - `mat-toolbar.header-toolbar.sticky`

- Row layout: `menu` icon button (left, 40px state layer), centered logo (`ludoya.svg`, height 24px, margin-right 4px) + title "Ludoya", `more_vert` icon button (right). Space-between, align-center.
- Height 57px (`--header-height:57px` set inline). Background `var(--mat-app-background-color)`. Bottom border `1px` at 20% text color. No shadow.
- Title: `.section-title` 28px/900, letter-spacing -.02em, margin `0 4px`.

### 5.2 Newcomer card ("Siguiente · 3 de 4 hechos / Tu estantería") - `.nc.compact`

- Border `1px` primary at 35%, **left border 4px `#f25c54`**, radius 22px, bg = primary 6% over app background (about `#0F2230` **(computed)**).
- Row button min-height 58px, padding `8px 6px 8px 10px`, gap 12px.
- Icon bubble `.ic` 36x36, radius 50%, bg primary 16%, icon color primary. `.ic.done` is filled primary with on-primary icon. A 16px badge sits at the bottom-right.
- Right: `expand_more` chevron. Two text lines: small status line, title below (bold) **(visual)**.

### 5.3 Dashboard card - `cb-card > .card-container.has-accent`

- `border:1px solid var(--mat-divider-color)`, radius 22px, padding `14px 12px`, `border-left:4px solid var(--card-accent)`, bg `--card-bg-color`.
- Header: flex, space-between, gap 8px. Left: 20px icon in the accent color + `h2.card-label` (18px/800). Right: `.see-more-button.card-count` ("12 partidas" 14px/500 secondary + `chevron_right` 20px). Hover bg `--secondary-panel-color`.
- The whole card is wrapped in an `<a class="card-link">` (full-card tap target).
- Horizontal content uses `cb-scroll-row` (`display:flex; overflow-x:auto; scrollbar hidden; gap`). Edge fade by `mask-image: linear-gradient(to right,#000 calc(100% - 48px),transparent)` (`.fade-end`, 48px under nav, 32px otherwise). A small round `arrow_forward` button (`.nav.next`) overlays the right edge.

### 5.4 Community tile (`.group`)

- Inner card: border `1px var(--look-sub-border)`, radius 8px (`--radius-sm`), padding 8px, bg `--mat-app-background-color-variant`.
- Hex avatar (clip-path hexagon, bg primary) with the club logo, then title (16px/700, max-width 140px, ellipsis), "42 miembros" (14px secondary), and chips row.
- Chips (`.tag`): height 22px, padding `3px 10px`, radius pill, 12px/800. Default = tinted primary (bg 15% primary, text primary). "Club" is the `.type-badge` variant with a 12-14px icon, in blue-ish **(visual)**.

### 5.5 Event card in a card (`.meetup-container`)

- Radius 8px, padding 8px, min-height 56px, bg variant, border `1px var(--look-sub-border)`.
- Grid: `picture | text` over `chips`. Picture 80x80 (`cb-image width/height=80`, radius 4px, `object-fit:cover`), margin-right 8px. Past events get `opacity:.55` on the picture and secondary-colored title.
- Date 13px secondary; title 15px/700 clamp 2; location row with a 14px icon and 13px/500 name.
- Chip row (`.card-chips`, gap 4px, margin-top 8px): attendance ("Jugué", "Asistí") is an outlined chip (`border 1px primary 40%`, text primary); "Terminada" is neutral gray tint; "Recomendado" is a purple tint (`--bnr-purple-vivid` 18% bg) with a star. Price `€2` with a `payments` icon. Counters (dice, calendar, group icons at 14px) with "+2 quizás" in tentative `#E6A817`/500.
- Event items in the scroller: `flex:0 0 auto; max-width:calc(100% - 48px)` so the next card peeks.

### 5.6 Games row (`.game-cover`)

- Cover tile 72x72 (inline), radius 4px, `object-fit:cover`, gap 4px between tiles.
- Top-right label (`.top-label`, e.g. "2d"): bg `#0009`, white, 11px, padding `2px 4px`, at `top:2px;right:2px`.
- Bottom-right overlapped player avatars (`--avatar-size:18px`), round, 1px padding, bg per player; winner gets a crown SVG (`crown.svg`, 0.6x avatar, at top -0.3x avatar). "+2" bubble: circle `18px`, bg `--secondary-panel-color`, 0.6x avatar font, 700.
- Fallback title (`.no-cover-name`) overlays the cover when the image fails (`#0009`, 9px).
- "+10" tile (`.more-badge`): same height, bg `#233746`, radius 4px, padding `0 8px`, 14px text.

### 5.7 Stats card

- `.tiles`: grid `repeat(3, auto)`, gap `8px 12px`. Each tile: value 16px/700 with a 14px secondary icon, label 11px secondary.
- Win-rate gauge: SVG ring 64px default (`--gauge-size`), track = divider color, value arc green (about `#66BB6A`), center value 22px/700, caption 12px secondary, sub 11px at .8 opacity, help icon scaled .6.
- Highlights row (`.highlights`): `border-top:1px var(--mat-divider-color)`, margin-top 10px, padding-top 8px, gap 14px; contains "JUEGO TOP / Heat" (thumbnail + uppercase label) and "ÍNDICE H" (icon + help).

### 5.8 Bottom navigation - `.bottom-nav > mat-toolbar.botToolbarNav`

- Fixed, height 56px, padding `0 6px`, bg app background, top border `1px var(--look-card-border)`. Five items evenly spaced (`space-around`): Inicio (home), Explorar (explore), Notificaciones (bell), Mensajes (mail), Perfil (24px circular avatar).
- Item: column, gap 3px, `padding:4px 10px 3px`, `min-width:60px`, radius pill. Icon 24px, label 12px/700, color secondary.
- Active: **filled pill** bg `--primary-color` `#4DA1A1`, icon + text `--mat-sys-on-primary`, glow shadow `0 6px 18px -6px primary 80%`. Profile avatar active state: `box-shadow:0 0 0 2px primary` ring.
- Unread badge: 16px high, min-width 16px, pill, bg `#D32F2F`, 11px/500 white text, `top:6px; left:50%`.
- Hidden when the game-selection bar is active.
- Icons: Home uses filled "Material Icons" when active; the others use "Material Symbols Outlined" **(namespace seen in markup)**.

### 5.9 FAB (create)

- `button.mdc-fab.round-button.middle-button`: 56x56, circle, bg primary `#4DA1A1`, plus icon 32px in `--mat-sys-on-primary`.
- Wrapper `.main-action-position`: `position:fixed; bottom:74px; right:20px; z-index:30000`. A labeled variant (`.round-button.labeled`) is pill-shaped: `padding:0 20px 0 14px; gap:6px; radius 28px`.
- The FAB overlaps card content; the page gets 128px bottom spacer. It opens a "create" sheet (`.create-sheet`: fixed bottom, max-height 85vh, radius `28px 28px 0 0`, padding `12px 0 calc(16px + safe-area)`).

### 5.10 Left drawer (side menu)

- Width up to 320px (75vw cap), bg app background (`#08151E`), padding 16px, scrim over the content (dimmed page, **(visual)**).
- Account chip: pill (`radius 999px`, padding `8px 12px`, gap 10px, hover bg text 8%): 40px-ish circular avatar (visual), name 16px/700, handle 14px secondary, `more_horiz` icon. Divider below with `margin:6px 0`.
- Items (`.drawer-button`): full width, min-height 46px, left-aligned, icon 24px with margin-right 12px, label 20px; items: Mi perfil, Premium, Configuración, Más (expandable chevron), Ayuda. Active item gets weight 700. Menu-open state: bg text 8%.
- Footer: "Cerrar sesión" (logout icon) with the handle on the right, separated by a top divider.

### 5.11 Explore header, tabs, filters

- Download-app bar (`.download-app-row`): bg `#233746`, padding `4px 16px`, min-height 48px, centered text 14px + text button "Descargar la app" (radius 28px, height 36px, padding `0 16px`, weight 500, 18px icon) + close icon. Dismissible.
- Search field (`.header-search`): height 40px, radius 28px, padding `0 4px 0 12px`, bg text 8% (look override), no border, input 14px, placeholder secondary, 24px search icon.
- Tab bar (`cb-explore-tab-bar.top-tabs`): sticky, bg app background, bottom border 20% text. Five equal tabs (`flex:1`), padding `2px 0 8px`, gap 3px. Icon in a pill `52x30` (radius 22px). Label 12px. Selected: icon pill tinted with the tab color at 18% bg, icon in tab color, label color = tab color 45% mixed into text, weight 600, plus a **3px underline** at the bottom (`left/right:20%`, radius `3px 3px 0 0`, tab color). Inactive text = text color 72%.
- Toolbar row (`.filter-block`): view-mode toggle (list / map / calendar) in a pill container (padding 2px, border 1px divider, radius 28px, bg variant); each button 36x36, selected icon uses `--accent-color` (pink `#F0648E`). Location chooser: full-width pill, min-height 40px, padding `0 8px 0 12px`, bg variant, border 1px divider, radius 28px; pin icon + "Castelldefels" + `expand_more`.
- Facet chips row (`cb-scroll-row.facet-row`, gap 6px, fade-end): sort chip (text button, 14px/600, primary icon 18px, vertical divider 1px) then `.facet-chip` pills: radius 28px, 14px/800, bg text 8%, no border, icon 16px secondary, dropdown caret. Main button padding `4px 4px 4px 10px`. **Set** state: bg primary, text on-primary, border primary, weight 600, trailing clear button. Toggle chips ("Solo con plazas disponibles") have no caret.

### 5.12 Explore event list item (`cb-event-preview`)

- Not boxed. Items are separated by `mat-divider`; padding `12px 16px` (`.meetup-container` alt rule), with-mosaic padding-bottom 8px.
- Row 1: image 88x88 (radius 4px), 12px gap. Right column: date 15px (green `--time-now-color` `#81C784` when running: "Lun 28 dic 16:00 - Mañana 20:00"), title 16px/700 one line, location row (icon + 15px name, distance "24 km" right-aligned secondary), `about-row` (margin-top 6px, gap 12px): tag line with 14px icon ("Competitivo") and organizer ("Organizado por:" + hex avatar).
- Row 2 (margin-top 8px, gap 12px): status chip ("En progreso", "Abierta" = positive tint; `.tag.finished/.closed/.full` = neutral tint) and right-aligned participant count with a `groups` 14px icon ("0/14").
- Child mosaic (`cb-event-child-mosaic`, padding `0 16px 12px 32px`): count line ("4 actividades · 2 abiertas", 16px icon) then a scroll row of tiles 64x64 thumbnails (radius 4px) with a seats chip top-right (`.seats`: 11px/700, padding `1px 4px`, radius 8px; open = bg `#2E7D32`, full = bg `#545E68`, text white), caption "mié 16:00" at the bottom (white on dark gradient **(visual)**), and a `+2` more-chip (bg `#233746`, radius 8px, padding `0 12px`, 14px).

### 5.13 Profile page

- Floating transparent header (`mat-toolbar.floating.floating-fixed`) with menu and more icons over the cover. After scroll: bg app background, bottom border 12% text, shadow `0 2px 8px #00000014`. Title (name) fades in.
- Cover (`.user-cover`): `aspect-ratio:4/1; min-height:150px; width:100%`. With no image it is a gradient set inline: `linear-gradient(170deg, #729735, color-mix(#86B23E 30%, app-bg))`. A 72px top scrim gradient (bg at 70% to transparent). Edit-cover button: 40px round, bg `#00000073`, white icon, `bottom:8px; right:8px`.
- Header block `.user-header`: margin `0 12px`, gap 8px. Avatar row has `margin-top:-36px` (overlaps the cover). Avatar 84px, inside a frame with `padding:4px; radius 50%; bg app background` (a ring effect). On the right, "Editar perfil" flat button: M3 filled, height 40px, pill, inline `background:var(--mat-sys-inverse-surface); color:var(--mat-sys-inverse-on-surface)` (light pill on dark), edit icon 18px left of label.
- Name `1.4rem` bold + handle `1.2rem` secondary (wrap allowed). "1 Siguiendo": count 16px/700 + label 16px secondary. Location row: 24px pin icon secondary + "Castelldefels" weight 500.
- Then `card-stack.profile-cards` with the same dashboard cards (Partidas, Estadísticas, Comunidades).

### 5.14 Event detail (planned game)

- Banner header (`cb-header.event-banner`, `--banner-full:72px` at >=600px, 64px base): `.banner-row` with art image (`background-size:cover; background-position:60% 30%`, mask `linear-gradient(to left,#000,transparent 62%)`, opacity `.35`/`.4`), a wash of the vivid banner color (18-22% of `--banner-vivid`, magenta `#db2777`) and a 1px bottom border in the vivid color. Content: back arrow, 48x48 game box thumbnail (radius 8px, shadow `0 1px 3px #00000040`), title 22px/700 (2-line clamp), `more_vert`. The banner collapses on scroll (`--banner-collapse` 0 to 1): the thumbnail disappears and the title becomes a centered 1-line title (`left/right:56px`) on a plain bar (PNG 2).
- Host line (`.by`, margin `6px 16px 8px`, gap 6px): "Partida pública por" + small round initials avatar ("Gu", teal) + bold name.
- Facts block (margin `8px 16px`): 24px icons (pin, calendar, tag), values weight 500; location is a link (teal). Tag chip (`.tag-chip`): padding `1px 8px`, radius 22px, 12px, 13px icon.
- Primary CTA "Unirse": full-width M3 filled button (`mat-flat-button color=primary`), height 40px, pill, bg primary `#4DA1A1`, text on-primary, leading `event_available` icon. In the PNG the button looks about 40px tall with a soft teal glow **(visual)**. Other RSVP states (`.rsvp-button`): min-width 150px; pending = accent bg + `on-tertiary`; awaiting = outlined, secondary text; confirmed = inverse surface; tentative = `#e6a81726` bg + `#c48f10` text; declined = `#e0e0e0` bg + `#909090` text.
- "Detalles" subtitle (`.subtitle`: 13px/800 secondary, margin `8px 0 4px`) then markdown body; links teal and underlined.
- "Organizado con" row: `handshake` icon, text, hex avatar, bold org name (link).
- Game info (`.hv-ed-row`, gap 14px): box art 112x112 (radius 8px, shadow `0 4px 16px #00000073`), `.hv-ed-stats` 2-column grid (`gap:8px 4px`) of stats: 16px icon + value (14px/700) + label (11px/700, uppercase, tracking .06em, secondary); "ideal a 3 o 4" has a dotted underline (`text-decoration: underline dotted 1.5px`, offset 3px). "Ver en BGG" is a ghost chip (`.hv-chip.hv-bgg-inline`: padding `4px 10px`, 12px, bg transparent, pill; BGG icon 13x19; the screenshot shows a pill bg **(visual)**).
- Description: 14px/1.45, secondary, clamped to 3 lines (`--clamp-lines:3`) with ellipsis and a "Ver más" toggle (link color).
- Expansions: rows with `+` (20px/700 secondary), 25x25 thumbnail (radius 4px, shadow `0 0 4px #00000080`), name 14px/700 (the PNG shows larger **(visual)**), margin `4px 16px 0`.
- Participants: heading "Participantes" 20px/700 + " · 3/5" secondary + "+1 quizás" tentative color. Row (`.player-row`): margin-top 8px, padding 8px, radius 4px, bg variant, width `calc(100% - 16px)`. 40px avatar with `.seat-ring`; name 16px/700 + username 16px secondary (margin-left 6px); subtitle chips below (gap 8px).
  - `.status-chip`: 12px/600, `line-height:.75rem`, padding `1px 6px`, radius 12px, 1px outline. "filled" variant = no border + tinted background: Competente (green `#8bbe8e`), Sin experiencia (`#d4a876`). Outlined: Reservado (info `#74B4D0`), Quizás (tentative `#E6A817`).
  - Empty slot (`.player-row.empty-slot`): `1px dashed`, transparent bg, 40px dashed circle with "+", italic 16px label "Plaza disponible", color `--mat-sys-outline-variant` `#454554`.
  - No-show row: opacity .5 + strikethrough name.
- Actions (`.post-actions`): comment and heart icons 18px (font 1.15rem), count 14px (min-width 40px); liked heart `#FF5449`.
- Comment field: outlined `mat-form-field` (radius 4px outline), label "Publica un comentario", send icon button 40px round at the right-bottom. Comment: avatar 40px, header "name @handle · 3d" (15px), body, reply/like actions, "..." menu. Replies indent 42px with 2px left border.

## 6. Iconography and imagery

- Icons: Google Material Symbols (Outlined) + Material Icons (ligatures, `mat-icon`). Typical sizes: 24px default, 20px card/see-more, 18px chips/search, 16px stat/facet icons, 14px inline meta. Colors: secondary text by default, accent color for card header icons.
- Brand: `ludoya.svg` (a rounded-square multicolor mark: pink, teal, orange, yellow) at 24px high next to the wordmark.
- Avatars: round by default (`border-radius:50%`, `object-fit:cover`); communities and organizers use a **hex** clip-path (`--hex-clip`, bg primary). Initials fallback: white weight-500 text on a colored circle (inline per-user colors like `rgb(4,91,165)`). Anonymous players use meeple SVGs (`meeple_2..5.svg`). Winners have a crown SVG.
- Imagery is mostly user content: game box covers (square, 4px radius), event posters (80/88px, 4px), community logos (hex), profile cover (gradient fallback).
- Hint/help: `help_outline` icon buttons scaled .6 open a small `mat-menu` tooltip.

## 7. States

| State | Behavior |
|---|---|
| Hover (pointer devices only, `@media(hover:hover)`) | `.see-more-button`, `.sort-chip`, tab (`color:text`), chooser border (35% text), account chip bg 8% text; Material state layers 8% hover / 12% focus / 12% pressed |
| Focus-visible | `outline:2px solid var(--primary-color)` (+ offset 1-2px) |
| Active/selected | Bottom nav = filled primary pill; Explore tab = tinted icon pill + 3px underline; view-mode button = accent icon; facet chip `.set` = filled primary; drawer item weight 700 |
| Pressed | Material ripple; tap highlight disabled (`-webkit-tap-highlight-color:transparent`) |
| Past / finished | picture opacity .55, title in secondary color, "Terminada" gray chip; hover restores opacity |
| Disabled | Material tokens: 12% container, 38% content; `.mode-button:disabled` opacity .3; `.tile.canceled` opacity .5 + line-through caption |
| Empty | Dashed placeholders: "Plaza disponible". Empty widgets simply `display:none` (`.card-stack>:empty`) |
| Loading | Images lazy with `cb-img-loaded`; fallback names if `cb-img-error`; RSVP spinner (`.rsvp-spinner`); `.post-placeholder` skeleton blocks in the feed; `cursor:progress` while a button is pending |
| Error/toast | `--toast-tint` error/primary, icon via `--toast-icon` |
| Motion | Drawer 0.3s cubic-bezier(.4,0,.2,1); nav hide `transform .3s ease-in-out`; filter-block tuck 0.2s; `prefers-reduced-motion` is honored |
| Theme switch | `body.theme-dark` / `body.theme-light`, plus `@media (prefers-color-scheme: light)` fallback on `html` (and `body:not(.theme-dark)` rules). State layers, focus ring, radii, spacing and typography are identical in both themes; only color, border strength, shadows, logo and a few wash/blend values change (section 9) |

## 8. Takeaways for a mobile-first tournament manager

- Copy the shell: sticky 56-57px top bar, 5-item bottom nav with a filled-pill active state, one global FAB at `bottom:74px; right:20px` (56px circle), left drawer for account/settings. Reserve ~128px of bottom padding.
- Use a dark layered surface scale (bg, card +6% text, nested tile +11% text) with 1px low-contrast borders instead of shadows. It stays readable outdoors and cheap to theme (one text color mixed at fixed percentages).
- Give each domain (Tournaments, Rounds/Matches, Players, Standings) a card accent color on a 4px left border and a tinted header icon. It adds wayfinding without extra UI.
- Card pattern: header = icon + 18px/800 title on the left, "N items >" count link on the right, horizontal scroller below with a fade-out edge and a peeking next item. Make the whole card tappable.
- Status chips: one 22px pill component with tinted bg + same-hue text; map statuses to semantic hues (open/in progress green, tentative amber, finished gray, canceled red, reserved blue). Reuse it for participant states ("Presente", "Retirado", "En espera").
- Participant list rows: 4px-radius row on the variant surface, 40px avatar, name 16/700 + @handle, chip subtitle, and a dashed empty "seat" row. This maps directly to player slots, bye slots and registrations.
- Detail pages: collapsing colored banner (art + wash + collapsing title), a single full-width pill CTA ("Unirse" / "Inscribirse"), then a facts block with 24px icons (place, date, tags). Keep the primary action above the fold.
- Stats: compact tile grid (icon + 16/700 value + 11px label) plus one ring gauge (win rate) is enough for the player profile. Use the same tiles for standings summary.
- Explore-style discovery: sticky tab bar with per-tab colors, a toolbar with list/map/calendar toggle, and a horizontal-scroll facet chip row (14/800 pills, filled when set). Good for tournament lists and filters (game, date, location, open seats).
- Typography: one family (Nunito or a similar rounded sans) with only a few weights (400/500/700/800), sizes on a fixed 11-32px token scale, and 22-28px card radius to keep the friendly feel. Use cover art as the color source and keep the chrome neutral.
- Keep touch targets at 40px+ (icon buttons 40px, inputs 40px, nav items 56px, drawer items 46px) even when the text is 11-14px.
- Theming: build both themes from the same recipe (one text color mixed at fixed percentages over the page bg). Light uses a lower mix (card 4%, nested 8%) and a visible 1px border since there is no shadow; dark uses 6% / 11%. Re-tune semantic colors per theme (darker, higher-contrast hues in light) and keep the primary action filled in both (`#4DA1A1` dark, `#1A6B6B` light). Keep domain accent colors identical in both themes (they are hard-coded per card in Ludoya). Swap the logo to an outlined variant on light.

## 9. Light theme

Source: `.theme-light{...}` (class on `body`, mirrors `.theme-dark`), the later "look" layer `body.theme-light{...}`, and the `@media(prefers-color-scheme:light)` block (same values on `html`, applied when the body has no `.theme-dark`). Light PNGs: `light-Ludoya.png` (Home), `light - Muro — Ludoya-explorar.png`, `light - Root — Ludoya-partidaRoot.png`.

Only color, border strength, shadows, wash/blend values and the logo change. Layout, spacing, radii, type scale, weights, z-index and component structure are the same as dark.

### 9.1 Overview and feel

- Warm-neutral white canvas: the page background is **pure white** (`#FFFFFF`), not the M3 `#FAFAF5` (see 9.2). Cards are a barely-grey white with a visible 1px grey border and no shadow. Text is warm near-black `#1E1B18`.
- Primary becomes deep teal `#1A6B6B` (dark: lighter `#4DA1A1`). Filled primary surfaces (active nav pill, FAB, "Unirse") are dark teal with white text, so they carry more weight than in dark.
- Tertiary/accent changes from light pink `#F0648E` to a deeper raspberry `#B0265A`.
- The logo switches to an outlined variant (9.5). Domain card accents (orange/magenta/teal/green) are unchanged.

### 9.2 Token table (dark vs light)

Values from `.theme-dark` / `.theme-light` unless noted. "(computed)" = my arithmetic on `color-mix()`.

| Token | Dark | Light |
|---|---|---|
| `color-scheme` | dark | light |
| Page background `--mat-app-background-color` | `#08151E` (`surface`) | `#FFFFFF` (`surface-container-lowest`, set by `body.theme-light`). `--mat-sys-background`/`surface` is `#FAFAF5` but is **not** the page bg. |
| Sidebar bg `--sidebar-bg-color` | `#08151E` (`surface`) | `#FAFAF5` (`surface`), so the drawer is slightly warmer than the page |
| Text `--mat-app-text-color` (`on-surface`) | `#D9E4E7` | `#1E1B18` |
| Secondary text `on-surface-variant` | `#E1E1F0` (`.theme-dark`; `html` fallback `#C5C5D6`) | `#4D463C` |
| Placeholder | secondary 62% transparent | same rule: `#4D463C` 62% transparent |
| Primary / `--primary-color` | `#4DA1A1` | `#1A6B6B` |
| On-primary | `#002b2b` (html override; M3 `#003737`) | `#FFFFFF` |
| Primary container / on | `#005050` / `#8EC3C3` | `#8EC3C3` / `#005050` |
| Secondary / container | `#B8CCCC` / `#3A4B4A` | `#516362` / `#D4E8E8` |
| Tertiary = accent | `#F0648E`, container `#872047`, on `#5E1130` | `#B0265A`, container `#FFD9E3`, on `#FFFFFF`, on-container `#872047` |
| Error / container / on-container | `#FFB4AB` / `#93000A` / `#FFDAD6` | `#BA1A1A` / `#FFDAD6` / `#93000A` |
| Outline / variant | `#8F8F9F` / `#454554` | `#7E766A` / `#CEC6B8` |
| Surface variant | `#454554` | `#EAE1D3` |
| Surface container lowest | `#050F17` | `#FFFFFF` |
| Surface container low | `#0E1D28` | `#F4F4F1` |
| Surface container | `#12212D` | `#EEEEEB` |
| Surface container high | `#192C3A` | `#E8E8E5` |
| Surface container highest | `#233746` | `#E3E3E0` |
| Surface dim | `#08151E` | `#DADAD6` |
| Surface bright | `#263B4B` | `#FAFAF5` |
| `--secondary-panel-color` (e.g. "+10" tile, download bar) | `#233746` (container-highest) | `#DADAD6` (surface-dim) |
| Inverse surface / on | `#D9E4E7` / `#1F3242` | `#342F2B` / `#F1F1EE` |
| `--card-bg-color` | 6% text over bg = `#15212A` (computed) | 4% text over bg = `#F6F6F6` (computed). The `.theme-light` base rule says `surface-container-lowest`, but `body.theme-light` overrides it. |
| `--mat-app-background-color-variant` (nested tiles, chips, inputs) | 11% = `#1F2C34` (computed) | 8% = `#EDEDED` (computed) |
| `--look-card-border` (outer cards, header/nav top border uses 20% text) | 9% text | 7% text = `#EFEFEF` over white (computed) |
| `--look-sub-border` (inner cards) | 13% text | 11% text = `#DEDEDE` over card (computed) |
| `--mat-divider-color` | 10% text (look layer), 20% in base | 20% text = `#D2D1D1` (computed). The dark look layer reduces it to 10%; `body.theme-light` does not. |
| Header / bottom-nav border | 20% text (header), look-card-border (nav) | same rules: 20% text `#D2D1D1` (header), 7% (nav top border) |
| Dialog backdrop | `rgba(0,0,0,.6)` | `rgba(0,0,0,.32)` |
| Drawer scrim | bg 75% transparent | bg 75% transparent (same rule; reads as a white veil) |
| Link `--text-link-color` | `#86b8e4` | `#3a6ea8` |
| Table row / outlined-button outline | `#2A3B4A` | `#E0E0DC` |
| Button-toggle selected border / bg | `#2A3B4A` / `#1D2B37` | primary 50% transparent / primary 12% over variant |
| Menu / select / dialog container | variant bg / `surface-elevated` (container-high `#192C3A`) | `surface-elevated` = `#FFFFFF` |
| Filled button container | `--primary-color` | `--mat-sys-primary` (same `#1A6B6B`) |
| Focus ring | `2px solid primary` | same, with the light primary |

Note on the page background: `body.theme-light{--mat-app-background-color: var(--mat-sys-surface-container-lowest)}` is the effective rule, so every "app background" consumer (header, bottom nav, tab bar, FAB halo, derived mixes) is `#FFFFFF`. The PNGs agree: the page is white, with only cards, chips and nested tiles in light grey **(visual)**.

### 9.3 Semantic and domain colors

Status colors (`--status-*`): text colors get darker in light for contrast; fills stay the same.

| Meaning | Dark | Light |
|---|---|---|
| Positive text / graphic | `#66BB6A` / same | `#256B29` / `#2FA34B` |
| Negative text / graphic | `#FF8A8C` / same | `#AD1F1F` / `#E53935` |
| Info / reserved | `#74B4D0` | `#2E6382` |
| Admin | `#8FA9E8` | `#4A5FAE` |
| Invited | `#B9A2E3` | `#6A4FA0` |
| Tentative text / graphic | `#E6A817` / same | `#7D5800` / `#CC8500` |
| Trade / Wanted | `#CE93D8` / `#F48FB1` | `#7B1FA2` / `#AD1457` |
| Neutral / past | `#8B939B` | `#6B7178` |
| Fills (positive / negative / info / tentative / trade / wanted / neutral) | `#2E7D32` / `#BA1A1A` / `#1565C0` / `#7D5800` / `#7B1FA2` / `#AD1457` / `#545E68` | identical |
| On-fill text | `#FFFFFF` | `#FFFFFF` |
| Time: now / today / soon / past | `#81C784` / `#5BA8B5` / `#7B9BD4` / `#8B939B` | `#1B5E20` / `#3D8A96` / `#4A6FA5` / `#6B7178` |
| Warning / container / on-container | `#FFCA28` / 16% tint / `#FFCA28` | `#856600` / `#fff4e5` / `#6b4a00` |
| Star / gold | `#df9a57` / `#e0b64a` | `#cf8239` / `#7D5800` |
| Like heart / badge | `#FF5449` / `#D32F2F` | `#D32F2F` / `#C62828` |
| Player experience (none / learner / regular / expert) | `#d4a876` / `#d4c06a` / `#8bbe8e` / `#7bafd4` | `#c49052` / `#c4a832` / `#6b9e6e` / `#5b8db8` |
| Premium CTA accent amount | 15% | 20% |

Banner palette (`--bnr-*`): light shifts everything lighter and more saturated.

| Color | Dark vivid / dark | Light vivid / dark |
|---|---|---|
| blue | `#2563eb` / `#0b1e54` | `#3b82f6` / `#1e3a8a` |
| teal | `#0bb3a2` / `#04403a` | `#14c4b0` / `#0a7d72` |
| green | `#16a34a` / `#06371f` | `#22c55e` / `#15803d` |
| orange | `#e8821a` / `#6d2a00` | `#f59e0b` / `#9a4d00` |
| lime | `#86c40a` / `#38470a` | `#98d40a` / `#5b7d0a` |
| magenta | `#db2777` / `#5a1140` | `#ec4899` / `#9d174d` |
| yellow | `#f5b50a` / `#7a5300` | `#facc15` / `#a16207` |
| purple | `#7b2ff7` / `#2b1055` | `#8b5cf6` / `#5b21b6` |

(Doc section 3.1 lists the dark vivid values, which is why the dark `#db2777`/`#e8821a` there match the domain accents.)

**Domain card accents are not themed.** `--card-accent` is set inline per card (`#e8821a` communities, `#db2777` events, `#0bb3a2` plays, `#2f8f2e` stats, `#7b2ff7` in the markup) and is identical in light. The light PNGs show the same orange / magenta / teal left bars **(visual)**, so they do not use the lighter `--bnr-*-vivid` values.

Contrast (computed from the CSS values, WCAG ratio, over `#FFFFFF`):

| Pair | Ratio |
|---|---|
| Text `#1E1B18` | 17.1 |
| Secondary `#4D463C` | 9.3 |
| Primary `#1A6B6B` (text/icons) | 6.3 |
| White on primary pill/FAB | 6.3 |
| Link `#3a6ea8` | 5.3 |
| Positive `#256B29` / negative `#AD1F1F` / info `#2E6382` / tentative `#7D5800` | 6.5 / 7.0 / 6.5 / 6.4 |
| Neutral/past `#6B7178` | 4.9 |
| Time "today" `#3D8A96` | 4.0 (below 4.5) |
| Experience chips `#c49052`, `#c4a832`, `#6b9e6e`, `#5b8db8` | 2.8 / 2.3 / 3.1 / 3.5 (below 3:1 for two of them, used as chip text, see Uncertainties) |
| Star `#cf8239` | 3.0 |

For comparison, dark: text on bg 14.3, primary `#4DA1A1` 6.1, on-primary `#002b2b` on primary 5.0.

### 9.4 Elevation, borders, shadows

| Item | Dark | Light |
|---|---|---|
| Card shadow (effective) | none | none (`body.theme-light` sets `--card-shadow:none`; the `.theme-light` base value `0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)` is overridden, and `cb-card>.card-container` forces `box-shadow:none!important`). Depth comes from the 4% grey card bg + 1px `#EFEFEF` border. |
| Header toolbar shadow | none | token `0 1px 3px rgba(0,0,0,.06)`; the PNGs show the 1px `#D2D1D1`-ish border line, any shadow is imperceptible **(visual)** |
| Drawer side shadow | none | `1px 0 4px rgba(0,0,0,.06)` |
| Menu panel (`.mat-mdc-menu-panel`) | n/a (dark uses the variant bg, no extra rule found) | `0 2px 8px #0000001a` (applies to any non-dark theme) |
| Active bottom-nav pill glow | `0 6px 18px -6px primary 80%` | same rule with the light primary: a dark-teal glow, clearly visible under the pill in the PNGs **(visual)** |
| "Unirse" CTA | soft teal glow **(visual)** | soft teal-tinted glow below the button **(visual)** |
| Box art on event detail | `0 4px 16px #00000073` | same rule in the CSS; in the PNG the shadow is much softer on white **(visual)**, I did not find a light override |
| Floating profile header after scroll | `0 2px 8px #00000014` | same (not captured in light) |
| Elevation levels 0-24 | same Material shadow tokens | same |

Border strength summary: cards 9% (dark) vs 7% (light) of text color; inner cards 13% vs 11%; but light text is darker over white, so light borders read as crisp light-grey lines (`#EFEFEF` cards, `#DEDEDE` inner tiles).

### 9.5 Component differences (light)

Everything not listed here is identical in structure, size and spacing to section 5.

- **Top bar (Home):** bg `#FFFFFF`, bottom border 20% text (`#D2D1D1`). Logo `ludoya.svg` is replaced by `ludoya-contour.svg` via `.theme-light img[src$="ludoya.svg"]{content:url(/assets/ludoya-contour.svg)}` (also in the `prefers-color-scheme: light` fallback). The PNG shows the multicolor mark with a dark outline **(visual)**. Title "Ludoya" is near-black `#1E1B18` at 28px/900.
- **Newcomer card:** the CSS recipe (primary 6% over bg) gives `#F1F6F6` (computed) in light. The PNG shows a clearly stronger teal-tinted fill with a teal 1px border and the coral `#f25c54` left border **(visual)**, see Uncertainties. Icon bubble: primary 16% = `#DAE7E7` (computed) with a `#1A6B6B` icon; the PNG matches. Two text lines in `#1E1B18` / secondary.
- **Dashboard card:** bg `#F6F6F6` (computed), 1px border `#EFEFEF` (computed), radius 22px, accent 4px left bar identical to dark. In the PNG the cards read as light grey on white with a faint border **(visual)**. Header icon colors are the (unthemed) accents; title 18px/800 `#1E1B18`; count link secondary `#4D463C`.
- **Community tile / event card in a card:** bg `#EDEDED` (computed), border `#DEDEDE` (computed), noticeably grayer than the card. The "+10" tile uses `--secondary-panel-color` `#DADAD6` (dark: `#233746`) with `#1E1B18` text.
- **Chips (`.tag`):** same shape (22px, pill, 12px/800). Default = primary 15% tint with `#1A6B6B` text (`Miembro`). `Club` (`.type-badge`) renders blue text on a light-blue tint in both themes **(visual)**. `Recomendado` is purple (`#8b5cf6` tint 18% with purple text, which looks `#7c4dff`-ish) **(visual)**. `Asistí` = outlined primary 40% with `#1A6B6B` text. `Terminada` = neutral tint of `#6B7178` 15% with `#6B7178` text. Status chips: "En progreso" and "Abierta" use positive `#256B29` text on a green 15% tint (`#E7EFE8`-ish, computed from the rule) **(visual: pale green with dark green text)**. Counters line uses `#1E1B18` icons and "+2 quizás" in tentative `#7D5800` (olive-brown in the PNG).
- **Games row:** unchanged. "2d" label keeps `#0009` bg with white text; avatars on the cover keep their per-user colors.
- **Bottom navigation:** bg `#FFFFFF`, top border 7% text. Inactive icon+label `#4D463C` (secondary). Active item: pill bg `#1A6B6B`, icon and label **white** (`on-primary #FFFFFF`), glow `0 6px 18px -6px` of primary 80%. The dark version has dark text `#002b2b` on light teal; the light version is the inverse (light on dark teal). Unread badge is `#C62828` in light (dark `#D32F2F`), text white.
- **FAB:** bg `#1A6B6B`, plus icon `#FFFFFF`. Dark: `#4DA1A1` with `#002b2b`. Same 56px circle and position.
- **Left drawer (CSS only, not captured):** bg `--sidebar-bg-color` = `#FAFAF5` (page is `#FFFFFF`), right border divider (20% text), side shadow `1px 0 4px rgba(0,0,0,.06)`, scrim = bg 75% transparent (white veil instead of a dark dim). Item and chip text `#1E1B18`, handle `#4D463C`.
- **Explore header:** search field bg text 8% = `#EDEDED` (computed), no border; the PNG shows a light-grey pill with `#4D463C` placeholder **(visual)**. The download-app bar uses `--secondary-panel-color` `#DADAD6` (not in the light PNG; it was dismissed).
- **Explore tab bar:** bg white, bottom border `#D2D1D1`. Inactive labels = text 72%. Selected: icon pill = the tab color at 18% (magenta `#db2777` -> `#F9D8E7` computed; the PNG pill is pink **(visual)**), label in the tab color (mixed 45% into text), 3px underline in the tab color. Same structure as dark.
- **View-mode toggle / location chooser:** container bg `#EDEDED`, border 1px divider, 28px radius, selected icon uses `--accent-color` = `#B0265A` (dark: `#F0648E`). In the PNG the list icon is raspberry on a light-grey pill **(visual)**.
- **Facet chips:** bg text 8% = `#EDEDED` (computed), no border, 14px/800, icon secondary. `.set` state: primary fill `#1A6B6B`, text `#FFFFFF` (not captured in light).
- **Explore list items:** unchanged layout. "Now" date: `--time-now-color` `#1B5E20` (dark `#81C784`), dark green in the PNG **(visual)**. Seats chips: open = `#2E7D32` with white text, full = `#545E68` with white text (same fills as dark). "4 plazas" / "Completo" look the same as dark **(visual)**. Separators are `mat-divider` in the 20% text color.
- **Event detail banner:** `--banner-wash-strength` 18% (dark 22%), `--banner-wash-art-opacity` .35 (dark .4), art blend **multiply** (dark: normal), `--event-wash-filter` `blur(14px) saturate(1.5) brightness(1.2)` (dark `... saturate(1.3) brightness(.85)`), `--event-wash-opacity` .18 (dark .26), `--banner-filter` `brightness(.42) saturate(.65)` (same). Result: a **pale pink** header (magenta `#ec4899` 18% over white = `#FCDEED`, computed) with faint multiplied art, a 1px raspberry-pink bottom border, and near-black title/back arrow/`more_vert` (dark: white on a dark magenta wash). Game box thumbnail keeps its radius 8px and shadow.
- **Event detail body:** page bg white. Facts block icons `#1E1B18`; location link teal `#1A6B6B` (a primary-colored link, not `--text-link-color`). Tag chip: bg variant `#EDEDED` with secondary text. "Unirse": `mat-flat-button` primary `#1A6B6B` with white text and a teal-tinted glow. "Detalles" subtitle secondary 13px/800. Markdown link: teal `#1A6B6B`, underlined (PNG matches) **(visual)**. "Ver más" uses `--text-link-color` `#3a6ea8` (blue) in light vs `#86b8e4` in dark. "Ver en BGG" chip shows a light-grey pill `#EDEDED`-ish with an orange BGG icon **(visual)**. Stats labels uppercase 11px secondary; expansion rows unchanged.
- **Participants / RSVP (CSS only, not captured):** player row bg variant `#EDEDED`; empty slot dashed border and label use `outline-variant` `#CEC6B8` (dark `#454554`), which is very pale on white; RSVP confirmed = inverse surface `#342F2B` with `#F1F1EE` text (dark: light pill, dark text); tentative = `#e6a81726` bg + `#c48f10` text; declined = `#e0e0e0` bg + `#909090` text (those RSVP colors are hard-coded and the same in both themes).
- **Profile (CSS only):** "Editar perfil" uses `inverse-surface`/`inverse-on-surface`, so it becomes a **dark** pill (`#342F2B`, text `#F1F1EE`) on light; avatar frame ring bg is the page white; cover gradient fallback is inline and unchanged; floating header after scroll = white bg + border + shadow.
- **Gauge / stats (CSS only):** gauge arc uses `--status-positive-graphic` `#2FA34B` (dark `#66BB6A`), track = divider color.
- **Post-game banner (light only rule, not captured):** `body.theme-light .post-game-banner` builds a pastel banner from the banner color: `--banner-pastel` = vivid 8% over card bg, secondary text = `#15161a` 58% over vivid, primary = black 38% over vivid, time colors `#1d4ed8` (soon) / `#0f766e` (today) / `#15803d` (now), with a left-to-right pastel fade. Applies to finished games.

### 9.6 Light theme checklist (for the tournament manager)

- Page `#FFFFFF`, card = text 4% over bg (`#F6F6F6`), nested tile = text 8% (`#EDEDED`), card border text 7%, inner border text 11%, dividers/header border text 20%. No shadows on cards.
- Text `#1E1B18`, secondary `#4D463C`, primary `#1A6B6B` with white on-primary, accent `#B0265A`, link `#3a6ea8`, error `#BA1A1A`.
- Use the darker semantic text colors from 9.3 and keep the fills unchanged; the same pill component then works in both themes.
- Active nav pill, FAB and primary CTA stay filled primary in both themes; only the fill/on-fill pair changes.
- Provide an outlined logo variant on light; pale tinted washes (18%) instead of dark washes for headers/banners.

## Uncertainties

- Typescale line-heights and the M3 default label/body sizes are not in the exports (set by the Material runtime), so they are not listed as verified.
- Many component rules exist twice (base component and a later "look" override). I list the effective value where I could tell (`--radius-md` 22px, card title 800, chip 800). Some overrides may be media/state dependent.
- The real font is Nunito, but the exports lack the `@font-face`. The PNGs show the fallback.
- The text "secondary" color looks dimmer in screenshots than `#E1E1F0`. A second dark value, `#C5C5D6`, exists on `html` (and in the `prefers-color-scheme: dark` block), so the dimmer look may come from that fallback or from opacity in the component; I could not tell which applies where. Contrast on `#08151E` is 14.3 (`#E1E1F0`) vs 10.9 (`#C5C5D6`).
- Colors marked **(computed)** are derived from `color-mix()` percentages over the theme's page background (`#08151E` dark, `#FFFFFF` light).
- Both themes are now covered: dark visually (5 PNGs) and light visually for Home, Explore and Event detail (top). Light profile, drawer, Root scrolled (participants/comments), dialogs, facet `.set` state and the post-game banner are CSS-only; no light PNG exists for them.
- `light-Ludoya.png` was labelled as the profile but shows the Home dashboard. I mapped it to `Muro — Ludoya.png`. There is no light capture of the profile page.
- Secondary text in light: CSS `#4D463C` (contrast 9.3 on white) matches the PNGs, which show clearly readable dark-grey secondary text (unlike dark, where the text reads dimmer than the CSS). So the dark-only "dimmer than CSS" effect is not reproduced in light. **(visual)**
- Newcomer card in light: CSS recipe (primary 6% over bg) gives `#F1F6F6` (computed), but the PNG shows a visibly stronger teal tint. The light card may use another percentage or a `.theme-light` component override that I did not find. **(visual)**
- Page background: `--mat-sys-background`/`surface` are `#FAFAF5` but the page uses `surface-container-lowest` `#FFFFFF`; only the drawer uses `#FAFAF5`. The white page in the PNGs agrees, but the drawer (not captured) cannot be verified.
- Domain accents appear identical in both themes in the PNGs, while `--bnr-*-vivid` differs per theme. I assume the accents are only hard-coded inline (`--card-accent`); the Explore selected-tab color in light may use the themed palette (magenta `#ec4899`-based pill vs `#db2777`), which I could not distinguish by eye.
- Light chip tints (`Recomendado` purple, `Club` blue, status greens) are my reading of the PNG plus the 15-18% tint rules; exact hexes were not sampled from pixels. **(visual)**
- Contrast flags in the CSS values: experience chip colors in light (`#c4a832` at 2.3:1, `#c49052` at 2.8:1 over white) and time "today" `#3D8A96` (4.0:1) are below WCAG AA for text; `--exp-*` may be used as dot/border colors rather than text, which I did not verify.
- Box-art shadow `0 4px 16px #00000073` has no light override in the CSS, but looks lighter on white in the PNG, probably because of the white backdrop. **(visual)**
- The header `--header-toolbar-shadow` is defined in light but the PNGs show only a 1px border, so the shadow is either overridden by the look layer or imperceptible.
