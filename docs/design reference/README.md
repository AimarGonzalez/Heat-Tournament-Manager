# Visual reference index

Where an agent should look for visual references, by component or use case. Each entry points to a numbered screenshot; the action that produced it is described in the `navigation-actions.txt` of the same folder (same id, e.g. `A06`).

## How captures are named

- `docs/design reference/<app>/mobile/<navigation>/A<NN>_hh-mm-ss.png`; `A<NN>` is the action id in that folder's `navigation-actions.txt`.
- Viewport: Ludoya Inicio 502x866, the rest 393x852 (iPhone 16), light mode, 1x.
- Original SingleFile `.html` captures are local only (not in the repo). A few were re-captured on 2 Jan 2027 (noted in each `navigation-actions.txt`).
- aftergame `A17` and `A18` are copies of `A09` and `A08`.
- Screens show a real account (names, avatars). Treat them as private reference; do not reuse the data.

## Which reference for what

### Listados de eventos / partidas

Ver: cabecera de lista, tarjeta de evento, estados (Abierta, Terminada, Cancelada, Asistí), filtros, vacíos.

- **Ludoya·Explorar A01**: Explorar > Eventos: filtros (Actividad, Público…), tabs de sección, tarjetas con estado y plazas. [`A01_00-52-10.png`](<ludoya/mobile/navigation2 - Explorar/A01_00-52-10.png>)
- **Ludoya·Inicio A04**: Eventos del usuario, pestaña Próximos. [`A04_14-46-54.png`](<ludoya/mobile/navigation1 - Inicio/A04_14-46-54.png>)
- **Ludoya·Inicio A05**: Eventos pasados: tarjetas Terminada/Cancelada/Jugué/Asistí, resultado y posición. [`A05_14-47-12.png`](<ludoya/mobile/navigation1 - Inicio/A05_14-47-12.png>)
- **Ludoya·Inicio A10**: Lista de Partidas del usuario. [`A10_14-50-07.png`](<ludoya/mobile/navigation1 - Inicio/A10_14-50-07.png>)
- **aftergame A09**: Próximos eventos agrupados por mes, con buscador y filtro. [`A09_15-31-16.png`](<aftergame/mobile/navigation1/A09_15-31-16.png>)
- **aftergame A03**: Explore > Events: carrusel y descubrimiento. [`A03_15-28-44.png`](<aftergame/mobile/navigation1/A03_15-28-44.png>)
- **aftergame A02**: Explore > Groups (listado de grupos). [`A02_15-28-21.png`](<aftergame/mobile/navigation1/A02_15-28-21.png>)
- **Ludoya·Inicio A02**: Listado de comunidades. [`A02_14-46-10.png`](<ludoya/mobile/navigation1 - Inicio/A02_14-46-10.png>)

### Pantalla de inicio / dashboard

Ver: tarjetas resumen por sección, estado vacío.

- **Ludoya·Inicio A01**: Inicio: secciones Comunidades, Eventos, Partidas, Estadísticas con 'ver todo'. [`A01_14-45-34.png`](<ludoya/mobile/navigation1 - Inicio/A01_14-45-34.png>)
- **aftergame A01**: Home vacío ('Your gaming feed') con acciones sugeridas. [`A01_15-27-47.png`](<aftergame/mobile/navigation1/A01_15-27-47.png>)
- **aftergame A20**: Home tras navegar. [`A20_15-53-50.png`](<aftergame/mobile/navigation1/A20_15-53-50.png>)

### Páginas de detalle

Ver: cabecera con título, estado, organizador, fecha, lista de participantes, botón principal.

- **Ludoya·Inicio A06**: Detalle de evento terminado (liga): estado, fecha, juego, participantes, 'Ir a la partida registrada'. [`A06_00-46-50.png`](<ludoya/mobile/navigation1 - Inicio/A06_00-46-50.png>)
- **Ludoya·Inicio A08**: Detalle de evento público largo: cartel, sede, fechas, 'Registrar partida'. [`A08_00-47-55.png`](<ludoya/mobile/navigation1 - Inicio/A08_00-47-55.png>)
- **Ludoya·Explorar A02**: Detalle de evento con bottom nav. [`A02_15-16-02.png`](<ludoya/mobile/navigation2 - Explorar/A02_15-16-02.png>)
- **Ludoya·Explorar A07**: Detalle de partida con botón 'Unirse' y ficha del juego. [`A07_00-53-20.png`](<ludoya/mobile/navigation2 - Explorar/A07_00-53-20.png>)
- **Ludoya·Explorar A10**: Detalle tras unirse: 'Asistiré' + 'Traer a alguien'. [`A10_15-20-47.png`](<ludoya/mobile/navigation2 - Explorar/A10_15-20-47.png>)
- **aftergame A05**: Detalle de evento: RSVP, fecha, lugar, asistentes. [`A05_15-29-56.png`](<aftergame/mobile/navigation1/A05_15-29-56.png>)
- **aftergame A10**: Detalle de partida con plazas (Players 1/5). [`A10_15-31-42.png`](<aftergame/mobile/navigation1/A10_15-31-42.png>)
- **aftergame A13**: Detalle tras confirmar: toast + 'Going' + 'Invite'. [`A13_15-32-39.png`](<aftergame/mobile/navigation1/A13_15-32-39.png>)

### Selectores, diálogos y bottom sheets

Ver: elegir una opción, confirmar, cancelar una acción.

- **Ludoya·Explorar A03**: Diálogo de asistencia (selector + Cancelar/Unirse). [`A03_15-16-27.png`](<ludoya/mobile/navigation2 - Explorar/A03_15-16-27.png>)
- **Ludoya·Explorar A04**: Desplegable dentro de un diálogo (Asistiré/Quizás/No puedo). [`A04_15-17-00.png`](<ludoya/mobile/navigation2 - Explorar/A04_15-17-00.png>)
- **Ludoya·Explorar A11**: Menú desplegable con acción destructiva ('Salir de la partida'). [`A11_15-21-02.png`](<ludoya/mobile/navigation2 - Explorar/A11_15-21-02.png>)
- **Ludoya·Explorar A12**: Diálogo de confirmación de acción destructiva. [`A12_15-21-25.png`](<ludoya/mobile/navigation2 - Explorar/A12_15-21-25.png>)
- **Ludoya·Explorar A05**: Diálogo de confirmación de éxito ('¡Estás dentro!'). [`A05_15-17-20.png`](<ludoya/mobile/navigation2 - Explorar/A05_15-17-20.png>)
- **aftergame A11**: Bottom sheet con opciones de una sola elección + stepper de invitados. [`A11_15-32-10.png`](<aftergame/mobile/navigation1/A11_15-32-10.png>)
- **aftergame A12**: Misma sheet con opción seleccionada y botón activo. [`A12_15-32-27.png`](<aftergame/mobile/navigation1/A12_15-32-27.png>)
- **aftergame A14**: Bottom sheet de opciones de asistencia. [`A14_15-33-07.png`](<aftergame/mobile/navigation1/A14_15-33-07.png>)
- **aftergame A15**: Bottom sheet 'Update response'. [`A15_15-33-32.png`](<aftergame/mobile/navigation1/A15_15-33-32.png>)

### Feedback tras una acción (toasts, estados)

Ver: confirmación visible tras guardar.

- **aftergame A13**: Toast 'Updated attendance.' + botón de estado. [`A13_15-32-39.png`](<aftergame/mobile/navigation1/A13_15-32-39.png>)
- **aftergame A16**: Estado 'Can't go' + 'Add to calendar'. [`A16_15-33-47.png`](<aftergame/mobile/navigation1/A16_15-33-47.png>)
- **Ludoya·Explorar A13**: Detalle de nuevo sin unirse. [`A13_15-21-43.png`](<ludoya/mobile/navigation2 - Explorar/A13_15-21-43.png>)

### Perfil, drawer y navegación

Ver: menú lateral, perfil con estadísticas.

- **aftergame A21**: Side drawer (menú lateral) con secciones y ajustes. [`A21_15-54-05.png`](<aftergame/mobile/navigation1/A21_15-54-05.png>)
- **aftergame A19**: Perfil con estadísticas, editar perfil, actividad. [`A19_15-53-19.png`](<aftergame/mobile/navigation1/A19_15-53-19.png>)

### Tablas, rankings y brackets

- Toornament (dark theme, data-first): [`toornament/design-reference.md`](toornament/design-reference.md) maps every page to its PNG (ranking table, rounds, matches, bracket, stage dropdown). Desktop and mobile PNGs in `toornament/desktop` and `toornament/mobile`.
- HEAT scorepad (handwritten-style score table): `heat-manuals/pages/championship_p8-championship-system` and `_p10-example-boxes`.

### Look and feel HEAT (colour, type, textures)

- [`heat-manuals/design-reference.md`](heat-manuals/design-reference.md): tokens (colours, fonts), heading bars, callouts, example boxes. Page renders in `heat-manuals/pages/`.
- Reusable art (tyre bars, paper, tape, rulebook icons): `heat-manuals/assets/` (see its `README.md`; rulebook art is for local mock-ups only, not for publishing).

### Other Ludoya notes

- [`ludoya/design-reference.md`](ludoya/design-reference.md): written analysis of the Ludoya app.
- `ludoya/archived/`: older Ludoya captures (profile, wall, explore); kept for reference, not numbered.

## Own assets (what the app will actually use)

- UI icons (SVG, `currentColor`): `docs/design/assets/icons/` (see its `README.md`).
- Bottom nav marker, tyre bars and paper: `docs/design/01-bottom-nav/assets/`.
- Colours: `docs/design/PALETTE.md` and `palette.json`. Approved screens: `docs/design/NN-name/accepted/`.

## Rules for agents

- Pick the reference by use case here, open the PNG, then read the matching action in `navigation-actions.txt` to know what was clicked.
- References are inspiration, not specs: follow `docs/design/components/NN-name.md` decisions and `README.md` global decisions (light mode only).
- Do not copy third-party artwork or icons into the app.
