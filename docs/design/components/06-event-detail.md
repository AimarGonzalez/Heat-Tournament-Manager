# Championship detail ("Propuesta de detalle de campeonato")

Status: decided for the detail screen (owner approved the accepted image, 2027-01-02; `../06-championship-detail/accepted/06-championship-detail-*.png` (9 frames, 2x), overview `../06-championship-detail/06-championship-detail-accepted.png`, source `../06-championship-detail/accepted/06-championship-detail-accepted.html`). The "evento empezado" screens (carreras and mesas) are also decided (owner approved the accepted image, 2027-01-02; 8 frames `../06-championship-detail/accepted/06-championship-detail-races-*.png`, overview `../06-championship-detail/06-championship-detail-races-accepted.png`, source `../06-championship-detail/accepted/06-championship-detail-races-accepted.html`). Explorations are in `../06-championship-detail/proposed/` (content options A-D, 2 style proposals, tables content, races content).

Naming: call it "Propuesta de detalle de campeonato" (not "Detalle 06"). Championship + event: the started championship is called "evento empezado".

## Style (proposal 2 "Limpio sobre papel HEAT")
- Page background: bleached (neutral white) HEAT paper texture; white cards with soft shadow, no borders; rounded pill buttons.
- Fixed bars, both with their own solid background (never hidden by scroll):
  - User bar under the top bar: light grey `#E4E6EA` with soft shadow. Holds the user actions.
  - Admin bar above the bottom nav: diagonal yellow/black hazard stripes with white buttons (admin-only actions). Players and anónimos have no bottom bar.
- Action colours (tones provisional): INSCRIBIRME and LOGIN blue `#2F5BEA`; QUIZÁS yellow `#F5B700`; INSCRITO green (paid) or light yellow with amber border (payment pending); VER CARRERAS blue.
- Top bar: back arrow, championship name (only here, not repeated in the page), state chip under the name (PRÓXIMO / EN CURSO / TERMINADO). LOGIN in the top bar is blue (change proposed to the accepted top bar, owner agreed by approving this image).
- Fecha card: calendar box (day number + month), "Sábado · 19:30–22:00", underlined Maps link with pin icon; all text in the same ink colour; no price.
- Circuitos: one block after the fechas, 2-column grid of 3:2 tiles (circuit image, translucent black name strip).
- Avisos after the circuitos: payment aviso (amber) then compromiso aviso (reddish).
- Icons like Ludoya / aftergame (calendar, pin, flag, person-plus, warning).

## Content shown (content option D, approved)
- Próximo: user bar with the registration actions; fechas de carreras (date, weekday, hora, lugar link); circuitos; avisos (pago, compromiso); continúa: inscritos, formato (módulos: Tiempo atmosférico y Estado de la pista, Sistema de Campeonato, Modo torneo; expansiones: full list).
  - Not registered (anónimo or jugador): INSCRIBIRME (60%) and QUIZÁS (40%) side by side; anónimo is asked to log in first.
  - Chosen option takes the whole width: `INSCRITO ▾` (opens the modal to edit attendance: Inscribirme, Quizás, No puedo asistir), or `QUIZÁS ▾`. After registering the payment is pending: the INSCRITO button is yellow and shows "Pendiente de pago" with a warning icon inside; when paid it is green with "Pagado".
  - Inscrito only: a "TRAER A ALGUIEN" button below (up to 5 people, a name per person, modal with Guardar); if guests exist it reads "(+X invitados) ▾" and edits them.
  - Admin: the same user bar plus EMPEZAR CAMPEONATO in the admin bar.
- En curso: user bar with VER CARRERAS (everyone, admin included); siguiente carrera (with "Tu mesa") and clasificación; admin bar: CERRAR CAMPEONATO + FORZAR CIERRE.
- Terminado: VER CARRERAS; podio and clasificación final; admin bar: CORREGIR RESULTADOS.

## Evento empezado (decided: option A "Mesas apiladas", decided style applied)
Pages: `../06-championship-detail/proposed/06-championship-detail-tables-content.html` (mesa preparation options) and `06-championship-detail-races-content.html` (chosen option A).
- VER CARRERAS opens the list of carreras (created from the spreadsheet, probably 4) with the clasificación below.
- Carrera labels: sin empezar (no label), CONFIGURANDO, ACTIVA, TERMINADA n/m (n = mesas with verified result, m = number of mesas).
- Inside a carrera an admin edits the mesas (number of mesas, add/assign/remove players, rules MES-01..09) and assigns a circuit per mesa; the picker lists all circuits, greyed when not prepared for the event or already played by that mesa; the mesa shows "Circuitos jugados". PUBLICAR CARRERA saves to the server and makes the configuration visible to everyone.
- After publishing, everyone can TERMINAR CARRERA per mesa: the mesa is editable by everyone, runners are ordered with up/down arrows and points are assigned automatically (9, 6, 4, 3, 2, 1, 0). An admin keeps EDITAR MESAS.
- Each mesa publishes its result separately: result pending verification until 2 other logged-in players verify it; then it is final. An admin can force the publication of an unverified result with FORZAR PUBLICACIÓN (striped yellow/black button inside that mesa card, because it is admin-only).
- Each person in a mesa/banquillo shows photo, name, category badge (1 or 2) and current points.

## States
- Próximo: anónimo, jugador not registered, inscrito (pago pendiente / pagado), quizás, admin.
- En curso: jugador, admin. Terminado: jugador, admin.
- Modals: editar asistencia, traer a alguien.

## References
- Ludoya A06 / A08, aftergame A05 / A10 / A11 / A14 (event detail, RSVP, bottom sheets): see `docs/design reference/README.md`.
- HEAT paper and tyre assets in `../06-championship-detail/assets/` (local mock-ups only); track image `track-france.jpg` is only a placeholder.

## Data requirements
See DR-003…DR-013 in `../DATA_REQUIREMENTS.md`.

## Open questions
- Verification of a mesa result: must the 2 verifiers sit in that mesa (VAL-01) or can any logged-in player verify?
- Tones of blue, yellow and green (provisional); contrast between the pending-payment yellow INSCRITO and the QUIZÁS yellow was not compared side by side.
- Whether the background is reused for the championship list (05) and the rest of the app (04).
- Where the compromiso aviso, Inscritos and Formato blocks appear after "Continúa" (not drawn in the accepted frames).
