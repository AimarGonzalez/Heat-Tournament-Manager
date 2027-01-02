# UI design (round 2: screen-first, one component at a time)

Requirements gathering only. Nothing here changes code or `DATA_MODEL.md`.

Process to follow (and to resume in a new session): see `PROCESS.md`.

## Where things live
- `components/NN-name.md`: one file per component with the final decisions (style + content + states + open questions). Source of truth.
- `NN-name/`: one folder per component with everything generated for it: `NN-name.html` (visual proposals in a full-screen context, never isolated), helper tools, `assets/`, `accepted/` (approved PNGs). `shared.css` is the only shared file.
- `DATA_REQUIREMENTS.md`: requirements that would change the data model (`DR-NNN`). Recorded only; `DATA_MODEL.md` stays untouched until the owner approves applying them.
- Visual references: start at `docs/design reference/README.md` (index by component / use case: listings, detail pages, selectors, dialogs, drawer, tables). Sources: Ludoya, aftergame, HEAT manuals, Toornament.
- Own assets: `assets/icons/` (UI icons, SVG), plus each component's `assets/`. Round 1 is archived in `docs/archive/design-proposals-v1/` (reference only).

## Process per component
1. Show proposals in context (real screens, several states).
2. Owner picks style and content; notes are binding.
3. Update `components/NN-name.md`; add `DR-NNN` entries if data is needed.
4. Mark the component decided in the table below.

## Components (order set by the owner)
| # | Component | Status |
|---|---|---|
| 01 | Bottom navigation | decided; active-tab marker approved (tyre track + dither fade); colour `dark-8` (final) (palette in `PALETTE.md`) |
| 02 | Top bar | pending |
| 03 | Side drawer | pending |
| 04 | Background | pending |
| 05 | Event list | pending |
| 06 | Event detail | pending |
| 07 | Footer (privacy policy, etc.) | pending |

## Global decisions (still valid unless revised)
- All proposals are LIGHT MODE only: no dark themes (owner decision, 2027-01-01).
- Page title lives in the top bar ("HEAT" on Inicio); some pages have no top bar (profile edit).
- Top bar: clear color, centered text, room for a burger button, square top corners, no icon.
- Bottom nav: reduced vertical padding.
- Heading text: white (black on light tyre tracks), bigger; gradient text only for special titles.

## Pending outside the components
- Decide what to do with commit `a784947` (~320 MB of reference captures, may contain personal data) before any `git push`. Nothing is pushed yet.
