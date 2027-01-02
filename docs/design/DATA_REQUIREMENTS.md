# Data requirements from the UI design

Requirements only: `docs/DATA_MODEL.md` is NOT modified. Each entry says what the UI needs, where it comes from, and its status.

Statuses: `proposed` (suggested by Claude), `confirmed` (owner agreed), `applied` (already in the data model).

| ID | Requirement | Origin (component) | Status |
|---|---|---|---|
| DR-001 | A way to resolve "the active championship" for the Liga tab (the tab opens its detail page directly). Needs a defined behavior when none is active (e.g. next scheduled one, or last finished). | 01 Bottom navigation | proposed |
| DR-002 | Calendario (monthly view) needs dated items: each race with its date (and possibly championship start/end), queryable by month, past and future. | 01 Bottom navigation | proposed |
| DR-003 | Payment state per registration: "pendiente de pago" (default after registering) and "pagado", shown on the INSCRITO button; an admin marks it. | 06 Championship detail | proposed |
| DR-004 | Attendance state per registration: inscrito or "quizás" (can change to "no puedo asistir" = cancel). | 06 Championship detail | proposed |
| DR-005 | Guests per registration: up to 5 people, each with a name (shown as "+X invitados"). | 06 Championship detail | proposed |
| DR-006 | Championship dates carry weekday-ready date, time range and place (text + Google Maps URL). The price is NOT shown per date (payment info lives in the aviso). | 06 Championship detail | proposed |
| DR-007 | Championship circuits: the list of circuits of the championship (4), each with name and a 3:2 image. | 06 Championship detail | proposed |
| DR-008 | Championship texts: payment aviso (importe, account, contact, refund rule), compromiso aviso, formato (módulos and expansiones lists). | 06 Championship detail | proposed |
| DR-009 | Carreras pre-created from the spreadsheet with a state: sin empezar, configurando, activa, terminada n/m (n = mesas with verified result). | 06 Championship detail (evento empezado) | proposed |
| DR-010 | Per carrera and mesa: assigned circuit; history of circuits played by each mesa (used to grey out circuits in the picker). | 06 Championship detail (evento empezado) | proposed |
| DR-011 | "Publicar carrera": publishing saves the configuration (mesas, players, circuits) on the server and makes it visible to everyone; before that only admins see it. | 06 Championship detail (evento empezado) | proposed |
| DR-012 | Per mesa result: order of runners editable by everyone after publishing, automatic points, published result pending verification until 2 other logged-in players verify; admin can force publication. Open: must verifiers sit in that mesa? | 06 Championship detail (evento empezado) | proposed |
| DR-013 | Player lists (mesas, banquillo, clasificación) show photo, name, category badge (1 or 2) and current points. | 06 Championship detail (evento empezado) | proposed |
