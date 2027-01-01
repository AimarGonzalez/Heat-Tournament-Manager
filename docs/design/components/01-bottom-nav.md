# Bottom navigation

Status: decided (content: 3 tabs; style: option A). Reference drawing: `proposals/01-bottom-nav.html` (drawn with the old 4-5 tab set; only the style applies).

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
