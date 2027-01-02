# UI design (round 2: screen-first, one component at a time)

Requirements gathering only. Nothing here changes code or `DATA_MODEL.md`.

Process to follow (and to resume in a new session): see `PROCESS.md`.

## Where things live
- `components/NN-name.md`: one file per component with the final decisions (style + content + states + open questions). Source of truth.
- `NN-name/`: one folder per component with everything generated for it: `NN-name.html` (visual proposals in a full-screen context, never isolated), helper tools, `assets/`, `accepted/` (approved PNGs). `shared.css` is the only shared file.
- `DATA_REQUIREMENTS.md`: requirements that would change the data model (`DR-NNN`). Recorded only; `DATA_MODEL.md` stays untouched until the owner approves applying them.
- Visual references: start at `docs/design reference/README.md` (index by component / use case: listings, detail pages, selectors, dialogs, drawer, tables). Sources: Ludoya, aftergame, HEAT manuals, Toornament.
- Own assets: `assets/icons/` (UI icons, SVG), plus each component's `assets/`.
- Round 1 is archived in `docs/archive/design-proposals-v1/` (reference only).

## Process per component
1. Show proposals in context (real screens, several states).
2. Iterate content until accepted; notes are binding.
3. Iterate style until accepted; notes are binding.
4. Update `components/NN-name.md`; add `DR-NNN` entries if data is needed.
5. Mark the component decided in the table below.

## Components (order set by the owner)
| # | Component | Status |
|---|---|---|
| 01 | Bottom navigation | decided; active-tab marker approved (tyre track + dither fade); colour `dark-8` (final) (palette in `PALETTE.md`) |
| 02 | Top bar | decided; white, title left, avatar + burger on the right, shadow instead of lines (2027-01-02) |
| 03 | Side drawer | decided; style B (category labels + orange left bar), content option A (2027-01-02) |
| 04 | Background | pending; designed together with 05 (one step, owner 2027-01-02) |
| 05 | Championship list | pending; designed together with 04 |
| 06 | Championship detail ("Propuesta de detalle de campeonato") | detail screen decided (style 2: bleached HEAT paper, grey user bar, striped admin bar; 2027-01-02); evento empezado (carreras and mesas) content approved, style pending |
| 07 | Footer (privacy policy, etc.) | pending |

## Global decisions (still valid unless revised)
- All proposals are LIGHT MODE only: no dark themes (owner decision, 2027-01-01).
- Page title lives in the top bar ("HEAT" on Inicio); some pages have no top bar (profile edit).
- Top bar, bottom nav and side drawer: pure white (`#FFFFFF`); no hairlines, a shadow shows they sit above the body (with a sub-header the top shadow moves to it). The drawer and its scrim sit above both bars.
- Top bar: title left-aligned, avatar and burger on the right (burger opens the drawer from the right), no notifications bell.
- Bottom nav: reduced vertical padding.
- Fixed action bars have their own solid background: user actions in a light grey bar under the top bar; admin-only actions in a yellow/black striped bar above the bottom nav (06).
- Heading text: white (black on light tyre tracks), bigger; gradient text only for special titles.

## Pending (next steps)
- **06 evento empezado (carreras list + mesas):** content option A approved (`06-championship-detail/proposed/06-championship-detail-races-content.html`, rules in `components/06-event-detail.md`). Next: apply the decided style (bleached HEAT paper, grey user bar, striped admin bar, forzar publicación striped) and run the accepted-image gate (PROCESS.md step 4), then record it.
- **Open questions:** who verifies a mesa result (same mesa per VAL-01, or any logged-in player); final tones of blue / yellow / green; whether the 06 background is reused for the list (04/05) and the app.
- **Next components:** 04 background + 05 championship list (together), 07 footer.
