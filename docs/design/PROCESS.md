# Component design process

Purpose: let any session continue the UI design without context. This is requirements gathering: no app code and no `docs/DATA_MODEL.md` changes.

## Why this process
Round 1 (archived in `docs/archive/design-proposals-v1/`) designed 37 components in isolation. Picked components made no sense on real screens. Rule: **never show a component alone; always inside full phone screens.**

## Inputs
- Find references by use case in `docs/design reference/README.md` first; icons to reuse are in `docs/design/assets/icons/`.
- Owner references (open saved captures with `python3 -m http.server` + Browser pane, viewport 393x852 iPhone 16):
  - `docs/design reference/ludoya/mobile/navigation1|navigation2/` + `navigation-actions.txt` (what each capture shows, in time order).
  - `docs/design reference/aftergame/mobile/navigation1/` + `navigation-actions.txt`.
  - `docs/design reference/heat-manuals/` (HEAT look) and `toornament/` (tables/brackets).
- App facts: `src/app/AppRoutes.tsx`, `src/app/Navigation.tsx`, `docs/USER_STORIES.md`, `docs/REQUIREMENTS.md`, `docs/DATA_MODEL.md` (read only).
- Round-1 kit to reuse: `docs/archive/design-proposals-v1/base.css` and the extracted assets in `docs/design reference/heat-manuals/assets/` (copy what is needed into the component folder (`docs/design/NN-name/assets/`); never edit the archive).
- Valid global decisions: `README.md` section "Global decisions".

## Component order (owner)
1 bottom navigation, 2 top bar, 3 side drawer, 4 background, 5 event list, 6 event detail, 7 footer (privacy policy, etc.). Status table in `README.md`. More components are added only when the owner says so.

## Loop for each component
1. **Prepare**: read the component file `components/NN-name.md`, the references that show it (Ludoya / aftergame), and what the app needs (routes, roles: anónimo / jugador / admin, states: championship live or not).
2. **Propose**: build `NN-name/proposed/NN-name.html`; ALL files generated for a component live in its own folder `docs/design/NN-name/`, laid out as in "Expected output per component" below; only `shared.css` is shared at `docs/design/` (static HTML/CSS, Spanish UI text, fake data such as Nuvolari, Ayrton, Lauda; Monza, Suzuka; 2027).
   - 3-4 options (A-D) that differ in STRUCTURE and content, not only colour.
   - Each option on full 390x844 phone frames with the surrounding screen (top bar, real-looking content, other decided components applied).
   - Light mode only (no dark backgrounds or dark bars).
   - Include the relevant states (roles, live/not live, empty, badge...).
   - Per option: pros/cons and the data it would need.
   - Verify in the Browser pane (no overflow, styled), do not commit.
3. **Decide** in two passes: first content, then style. The owner gives notes each time; notes are binding; combinations ("A structure + C look") are allowed.
4. **Show the accepted version (mandatory gate)**: whenever the owner's answer changes content or structure (even partially), BEFORE asking anything else or recording it as decided, render the result as ONE option with the new content, in context, and save the page as `NN-name/accepted/NN-name-accepted.html` and PNG images as `NN-name/accepted/NN-name-*.png`, plus the overview `NN-name/NN-name-accepted.png` (headless Chrome: `'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --headless=new --screenshot=OUT.png --window-size=W,H --force-device-scale-factor=2 file://...`). Show the images to the owner. Repeat 3-4 until the owner approves the image (content first, then style).
5. **Record**: only after the owner approves the image, update `components/NN-name.md` (Style, Content shown, States, References, Open questions; set `Status: decided` and link the approved PNGs), update the table in `README.md`, and add data needs to `DATA_REQUIREMENTS.md`. Never mark a component decided from text alone.
6. **Next component**: apply already decided components to the new mock screens, so consistency is checked in context.

## Expected output per component
Every component folder `docs/design/NN-name/` ends up like this:

```
NN-name/
├── NN-name-accepted.png      overview of the accepted version (whole accepted page, 1x)
├── accepted/                 ONLY what the owner approved
│   ├── NN-name-accepted.html   the accepted page, up to date with the final decisions
│   ├── NN-name-*.png           approved renders (per screen / state, 2x)
│   └── (tools and pages that produced an approved asset, e.g. a generator)
├── proposed/                 everything explored and not chosen: options A-D, colour or
│                             variant comparisons and their PNGs, exploration tools
└── assets/                   images the component uses (tread bars, textures, overlays)
```

Rules:
- `accepted/` never holds proposals. If a page or image is superseded by a decision, regenerate it or move it to `proposed/`; do not leave stale "accepted" files.
- Paths inside the pages are relative to their folder: `../../shared.css` and `../assets/...` from `accepted/` and `proposed/`.
- A component without own assets has no `assets/` folder and reuses the assets of the component that owns them (e.g. the top bar uses `01-bottom-nav/assets/`).
- Reusable UI icons live in `docs/design/assets/icons/`, not per component.
- The component file `components/NN-name.md` links the accepted PNGs and the overview; its status becomes `decided` only after the owner approves the image.
- The overview PNG is rendered with headless Chrome at the width of the page; regenerate it every time the accepted page changes.

## Data requirements (never touch the model)
Append one row per need to `DATA_REQUIREMENTS.md`: `DR-NNN | requirement | origin component | status`. Statuses: `proposed` (Claude suggested), `confirmed` (owner agreed), `applied` (already in the model). Applying them to `DATA_MODEL.md` is a separate task the owner triggers later.

## Working rules
- Follow the project task workflow: Claude plans, a Sonnet subagent builds the proposal file, Claude reviews it in the Browser pane before showing it to the owner.
- Reply to the owner in Spanish, concise, technical terms in English (italics); suggest answers when asking.
- Commit per finished step only when the owner asks; push to main is allowed in this personal repo.
- Documentation and code comments in English.

## Later (after components are validated)
Iterate the navigation structure with a navigable static HTML prototype (same screens linked together, options selectable in one file). It is cheaper in tokens than screenshots and lets the owner click through. Then apply decisions to the real app as normal user stories.
