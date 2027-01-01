# Bottom navigation

Status: decided (owner approved the accepted image, 2027-01-01; `../accepted/01-bottom-nav-*.png`). Content 3 tabs; style option A. PENDING: active-tab marker (paper or tyre track, intensity 1-3): see `../accepted/01-bottom-nav-selected-variants.png` and `proposals/01-bottom-nav-selected.html`. Reference drawing: `proposals/01-bottom-nav.html` (drawn with the old 4-5 tab set; only the style applies).

## Content shown (decided by owner, 2027-01-01)
Three tabs, left to right:
1. **Calendario**
2. **Liga**: default section. Goes straight to the detail page of the active championship.
3. **Trofeos**

- Profile is NOT a tab: reachable from the user icon in the top bar and from the side drawer.
- Same three tabs for every role (anónimo, jugador, admin).
- **Calendario**: monthly view (month grid with marks on days that have a race).
- Other destinations: Historial -> side drawer; Admin -> side drawer; Mesas -> inside Liga; Resultados -> undecided, to be decided when Liga is designed.

## Style
Option A: icon + label on every tab, light background, rounded active pill (Ludoya-like). Light mode only; reduced vertical padding; tap targets >= 44px.

## Active-tab marker (approved look, 2027-01-01)
Worn tyre-track mark on a flat coloured button. Owner liked the four colourways (`accepted/01-bottom-nav-selected-v15.png`, source `proposals/01-bottom-nav-selected-15.html`):
- Shape: pill 110x44 inside the tab, corners cut at 45 degrees, 7px. Outline 3px, same colour as the button fill (so it only frames the tread).
- Tread: single-colour PNG with transparent background, centred crop (offset -404px at 100% height). Opacity fade applies ONLY to the tread: 100/100/100/80 % at 0/20/80/100 % of the width. The fill is flat.
- Text and icon of the active tab: white (ink on light fills).
- Colourways: Negro tread #1A1B1F on fill #45474F; Naranja tread #A83F06 on #E8781A; Marron rojizo tread #4A1B10 on #A8503A; Azul tread #101F47 on #3E5C9A.
- Assets: `proposals/assets/tyre-bar-{dark,orange,brown,blue}.png` (1059x71). Owner-picked palette of 21 combinations (dark/medium/light x 7): see `../PALETTE.md`, `../palette.json` and `../accepted/01-bottom-nav-palette.png`. Which one ships is still to decide.

## States
- Active tab highlight; badge support still to decide (e.g. pending result to enter).

## References
- Ludoya bottom nav (Inicio, Explorar, Notificaciones, Mensajes, Perfil), aftergame bottom nav (Home, Explore, +, Collection, Profile).

## Data requirements
- DR-001 (proposed, see `../DATA_REQUIREMENTS.md`).

## Open questions
- Calendario month view: which events get a mark (races only, or championship start/end too)? Tap on a day shows what?
- What does "Liga" show when there is no active championship?
- Where does Resultados go (decide with Liga).
- Badge on tabs (e.g. pending result): not decided.
