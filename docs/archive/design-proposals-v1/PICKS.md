# UI picks (owner decisions, 2026-12-31)

Source: gallery `docs/design-proposals/index.html`. Letters = proposal ids (`<slug>-<letter>`). Notes are binding modifications to the picked proposal.

## Global decisions

- **Heading font treatment**: white (or black if the tyre-track bar is light) bold text, bigger size. The red→orange gradient title text is too noisy and low contrast: use it only for special occasions/titles.
- **Tyre-track titles**: allowed in important sections (see Section box).
- **Buttons**: flat by default; some buttons may get volume (D-kit style) when on busy backgrounds.
- **Textured backgrounds**: use the D texture (also in white variant) for section boxes.
- Tap targets >= 44px stay.

## App shell & foundations

| Component | Pick | Notes |
|---|---|---|
| Heading bar (`c-heading-bar-tab`) | A (yellow tab) | Bigger text, white font (black if track is light). No gradient text except special titles. |
| Top bar (`c-top-bar`) | A | Clear color. No icon. Text centered, leaving room for a burger menu button. Top corners NOT rounded. |
| Bottom nav (`c-bottom-nav`) | A | Reduce vertical margin/padding. |
| Side drawer (`c-side-drawer`) | A | |
| Page title header (`c-page-title-header`) | none: removed as a body component | The page title goes in the top bar, not in the page body. Inicio shows "HEAT"; other sections show their page title; some pages have no top bar (e.g. profile edit) and need no title. |
| Section box (`c-section-box`) | A + C + D | A base; thin line between title and body (from C); textured background even in white (from D); optional tyre-track title for important sections. |
| Buttons (`c-buttons`) | A | Optional volume variant for busy backgrounds. |
| Status badges and chips (`c-status-badges-chips`) | B | |
| Form controls (`c-form-controls`) | A | |

## Identity

| Component | Pick | Notes |
|---|---|---|
| Login prompt (`c-login-prompt`) | A | |
| User menu (`c-user-menu`) | A | |
| Player avatar (`c-player-avatar`) | A | Add the small shadow from D and the leader crown from C. |
| Profile edit page (`c-profile-edit`) | A | |

## Feedback & actions

| Component | Pick | Notes |
|---|---|---|
| Toast & confirm dialog (`c-toast-and-dialog`) | A | |
| Loading, empty & error (`c-loading-empty-error`) | A | Use the empty state of B. Error state: red button. |
| Action bar (`c-action-bar`) | A | Tighter: less margin/padding around buttons. When there are more options, add a small vertical-three-dots button for extra actions. |
| Dev panel, mock mode (`c-dev-panel`) | C | |

## Championship (home)

| Component | Pick | Notes |
|---|---|---|
| Championship card (`c-championship-card`) | C | |
| Countdown banner (`c-countdown-banner`) | A | |
| Championship dates (`c-championship-dates`) | A | Use the colors of B. |
| Registered players (`c-registered-players`) | A | No level label (expert, etc.). |
| Registration flow (`c-registration-flow`) | A | |
| Finished championship (`c-finished-championship`) | C | |

## History & trophies

| Component | Pick | Notes |
|---|---|---|
| Trophies room (`c-trophies-room`) | C | |
| History list (`c-history-list`) | D | |
| Championship detail, closed (`c-championship-detail`) | A | |

## Race

| Component | Pick | Notes |
|---|---|---|
| Next race card (`c-next-race`) | A | |
| Standings table (`c-standings-table`) | A | |
| Race results (`c-race-results`) | A | |
| Tables board (`c-tables-board`) | A | |
| Results form (`c-results-form`) | C (UX) + A (look & feel) | Interaction/flow of C, visual style of A. |
| Validation control (`c-validation-control`) | A | |

## Admin

| Component | Pick | Notes |
|---|---|---|
| Closing panel (`c-closing-panel`) | A | |
| Admin registrations (`c-admin-registrations`) | A | |
| Start championship (`c-start-championship`) | A | |
