# Contract for writing a section partial

Goal: a gallery where each visual component of the HEAT Tournament Manager web app has 3 proposals (A/B/C) that the owner can compare and pick. Output = static HTML/CSS only (no JS needed, no frameworks, no external images; icons = inline SVG or unicode).

## Directions given by the owner
- Page layout: from Ludoya (mobile-first app shell: top bar, bottom nav ~56px, side drawer, centered content column, rounded cards).
- Event information structure and design: from Ludoya (event card: cover/banner area, title, date+time chip, location, player count, status chip, primary join button, secondary facets as chips).
- Look and feel: from the HEAT rulebooks: display font (italic, extended, heavy), heading bars (rounded, track-textured, red->orange gradient), section boxes (framed panels, dark slate boxes with cream text, cream paper notes), textured paper background, sticker/handwritten accents (use sparingly).

## The three proposals mean
- **A = Ludoya-led**: Ludoya structure/density/rounded cards/Nunito-style softness; HEAT only as small accents (colors, a display heading font).
- **B = HEAT-led**: rulebook look dominant (italic display headings, heading bars, framed section boxes, paper texture, condensed labels); structure simplified for the web.
- **C = hybrid**: the best balanced mix; the one you would pick if you had to.
They must differ in STRUCTURE/layout/emphasis, not only colors. A proposal may be dark or light.

## Files to read first
- `docs/design reference/ludoya/design-reference.md` (+ PNGs in `docs/design reference/ludoya/mobile/`, dark and `light*` captures)
- `docs/design reference/heat-manuals/design-reference.md` (+ PNGs in `docs/design reference/heat-manuals/pages/`)
- `docs/design reference/toornament/design-reference.md` (only for tables/brackets/ranking ideas)
- `docs/design-proposals/base.css` (tokens `--red --orange --slate ...`, fonts `--f-display --f-sub --f-label --f-body --f-soft --f-marker`, textures `.tex-paper .tex-paper-warm .tex-night`). You may use these; do not edit base.css.
- The real app code for the component you design (`src/modules/**`, `src/ui/**`, `src/app/**`) and `docs/USER_STORIES.md`/`docs/REQUIREMENTS.md` for what data/states each shows. The app is Spanish-language (UI text in Spanish) and uses react-bootstrap today; proposals are visual only.

## Partial format (one file per component, `sections/NN-slug.html`, NN = your assigned number range, sorted order = display order)
```html
<style>/* ALL selectors prefixed with the component slug + letter, e.g. .hdr-A-bar, .hdr-B-bar */</style>
<section class="component" id="c-SLUG" data-group="GROUP NAME">
  <h2>Component name</h2>
  <p class="c-desc">What it is, where it is used, which states are shown.</p>
  <div class="proposals">
    <article class="proposal" data-id="SLUG-A">
      <div class="p-head"><b>A</b><span>One line: what makes this proposal different.</span></div>
      <div class="stage"><div class="phone"> ...mock... </div></div>  <!-- use class="wide" instead of "phone" for desktop-width components -->
    </article>
    <!-- B and C the same -->
  </div>
</section>
```
Do not add Pick buttons or notes; the shell adds them. Use realistic fake data in Spanish (players like "Nuvolari", "Ayrton", "Lauda"; HEAT-themed circuits like "Monza", "Suzuka"; dates in 2027). Show the relevant states side by side inside each proposal (e.g. badge: pending/paid/error; row: normal/me/leader). Each proposal must be self-contained, compact (a mobile-width mock ~390px unless desktop is the point), and use `--f-*` tokens for fonts. Do not copy HEAT artwork or text from the manuals; recreate the style with CSS/SVG. Keep each partial < ~25 KB.

## Check
Run `python3 docs/design-proposals/build.py` (from repo root) to assemble `index.html`; open it if you can (e.g. Browser pane) to verify nothing overflows or is unstyled. Edit only your own `sections/` files. Final report: 3 lines max (files written, anything you were unsure about, no more).


## ADDENDUM: proposal D (add it to every existing partial)
Add a fourth `<article class="proposal" data-id="SLUG-D">` (label `<b>D</b>`) as the LAST article inside `.proposals` of each existing partial you own. Do not change A/B/C.
**D = rulebook-illustration style**, the most faithful to the HEAT PDFs (read `docs/design reference/heat-manuals/design-reference.md` section 4-6 and look at `docs/design reference/heat-manuals/pages/*.png`, especially `tunnel-vision_p3-rules.png`, `championship_p8-championship-system.png`, `championship_p4-sidebar-callouts.png`). Its two signature traits, which the owner explicitly asked for:
1. **Section headers like the manuals**: use the kit class `.d-bar` + `.d-title` (dark bar, coloured left tab, tyre-track pattern at the right, italic gradient title). Every titled block/section/card in D gets one (scale with `font-size` on the bar). Secondary headings: `.d-h2` / `.d-sub`.
2. **Backgrounds with the vintage illustration texture**: use `.d-page` (mottled gouache paper + grain + halftone + grunge vignette) or `.d-night`, with a theme class on the proposal root (`dt-green`, `dt-blue`, `dt-orange`, `dt-steel`); pick the theme per component for variety (the manuals use a different accent per book). Add `.d-halftone`, `.d-speed`, taped `.d-note`, `.d-frame` panels, `.d-torn` footers, round red `.d-dot` bullets and the occasional `.d-sticker` where they fit. All of these are defined in `base.css` (read the "D kit" block; do not edit base.css; extend with your own prefixed CSS, e.g. `.hdr-D-*`, if you need more, e.g. inline-SVG speed lines or paint strokes).
D must still be usable (contrast, tap targets >= 44px, readable body: prefer `--f-body`/`--f-label` for text). Keep the content/states identical to A-C so the four are comparable.
