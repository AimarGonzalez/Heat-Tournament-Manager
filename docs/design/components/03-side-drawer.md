# Side drawer

Status: decided (owner approved the accepted image, 2027-01-02; `../03-side-drawer/accepted/03-side-drawer-anonimo.png`, `-jugador.png`, `-admin.png`, overview `../03-side-drawer/03-side-drawer-accepted.png`, source `../03-side-drawer/accepted/03-side-drawer-accepted.html`). Explorations are kept in `../03-side-drawer/proposed/` (content options A-C, style options A-C, first style pass in `style-v1/`).

## Style (option B "categorías y barra lateral")
- Background: pure white (`#FFFFFF`), same as the top bar and the bottom nav; no hairlines between areas.
- Opens from the right (the burger is on the right of the top bar); about 300px of the 390px phone.
- Sits above the top bar and the bottom nav; the scrim covers both.
- Small grey uppercase category labels (Mi cuenta / Competición / Administración), each entry with an icon.
- Current page: orange left bar, light orange tint, orange icon, bold label.
- Header: logged in = avatar + name + role (`ADM` tag on the avatar for admin); anónimo = "HEAT" + "Campeonatos de karting" and an orange `LOGIN` button.
- Footer: `Cerrar sesión` (red, logged in only), `Protección de datos`, and the version line.

## Content shown (approved 2027-01-02, content option A "mínimo")
- Anónimo: LOGIN, Historial (Competición), Protección de datos, Versión.
- Jugador: Perfil (Mi cuenta), Historial (Competición), Cerrar sesión, Protección de datos, Versión.
- Admin: Perfil (Mi cuenta), Historial (Competición), Admin (Administración), Cerrar sesión, Protección de datos, Versión.
- Not included for now (owner will decide later): Resultados, Mesas. Inicio and Trofeos are not in the drawer (Trofeos is in the bottom nav).

## States
- Anónimo, Jugador (current page highlighted, shown on Historial), Admin.
- Drawer open: above both bars, scrim over the rest.

## References
- aftergame A21 (side drawer with sections): see `docs/design reference/README.md`.
- Icons: `../assets/icons/` plus the inline icons in the accepted page (`user`, clock, shield, logout, login, lock).

## Data requirements
None new. The role decides the Admin entry and the `ADM` tag; the version string comes from the app build.

## Open questions
- Where Resultados and Mesas go (owner decides later; likely under Competición and Administración).
