# HEAT Tournament Manager: user stories

Derivadas de [REQUIREMENTS.md](REQUIREMENTS.md). Cada historia cita los requisitos que cubre.

**Prioridad:** *Must* (imprescindible para su *release*), *Should* (importante, puede esperar a la siguiente), *Could* (si sobra tiempo).

**Orden de trabajo:** por *release*; dentro de cada una, en el orden listado (respeta dependencias).

## Resumen

| *Release* | Objetivo | Historias |
|---|---|---|
| R1. Inscripción (MVP) | Publicar el próximo campeonato y que la gente se inscriba | US-01 … US-09 |
| R2. Jugar el campeonato | Mesas, resultados y clasificación en vivo | US-10 … US-18 |
| R3. Validación, cierre y trofeos | Verificación de pares, cartas validadas, cierre y sala de trofeos | US-19 … US-25 |
| R4. Historial y gestión | Historial, temporadas anteriores y administración web | US-26 … US-30 |
| R5. Presentación del repo | Licencia y README del repo público | US-31 … US-32 |

Requisito previo: tareas de *Setup* de [TASKS.md](TASKS.md) (*spreadsheets*, Apps Script, *OAuth client ID*, código base).

**Estado:** cada historia o tarea lleva `Estado: pendiente | en curso | hecha`. Flujo de trabajo, tests y estilo: [CODE_STYLE.md](CODE_STYLE.md).

---

## Tareas técnicas

### T-01. *Scaffold* del proyecto · Estado: hecha

Base sobre la que trabajan todas las historias. Sigue [ARCHITECTURE.md](ARCHITECTURE.md) §3 (estructura del código y transporte).

Plan:
1. Vite + React 19 + TypeScript + react-bootstrap + bootstrap-icons + react-router (`HashRouter`, por GitHub Pages). `base: '/Heat-Tournament-Manager/'`.
2. Vitest (+ Testing Library y jsdom para `src/`), ESLint como en `Heat-GP-Bertran`. *Scripts*: `dev`, `build`, `test`, `lint`, `build:backend`, `push:backend` (clasp).
3. Carpetas `shared/domain`, `shared/api`, `backend/src`, `src/{app,modules,ui,api}` con alias `@shared`.
4. `shared/domain/types.ts`: un tipo por pestaña de [DATA_MODEL.md](DATA_MODEL.md) y `displayName(player)` (alias o nombre, JUG-04).
5. `shared/api/contract.ts`: contrato de las acciones de R1 (ver abajo) y el sobre de respuesta.
6. Backend: esbuild empaqueta `backend/src/main.ts` en `backend/dist/Code.js` exponiendo `doGet` y `doPost` globales; `backend/appsscript.json` (zona `Europe/Madrid`, V8, *webapp* `executeAs: USER_DEPLOYING`, `access: ANYONE_ANONYMOUS`); `.clasp.json.example` con `rootDir: backend/dist`. `main.ts` solo responde `{ ok: true, data: { status: 'ok' } }` a `action=ping`.
7. Frontend mínimo: *layout* con barra superior y estilo heredado de `Heat-GP-Bertran` (fondos de `src/assets/background`, icono `public/heat-icon-100.png`), ruta `/` con un texto provisional.
8. GitHub Actions: `ci.yml` (lint, test, build y build:backend en cada *push* y PR) y `deploy.yml` (GitHub Pages en *push* a `main`; si la variable `VITE_API_URL` no existe, compila con `VITE_API_MODE=mock`).
9. README corto: qué es, cómo arrancar (`npm run dev`), enlaces a los documentos.

Contrato R1 (`shared/api/contract.ts`):

| Acción | Acceso | Petición | Respuesta |
|---|---|---|---|
| `ping` | público | — | `{ status: 'ok' }` |
| `getHome` | público | — | `{ championship: PublicChampionship \| null, registeredPlayers: PublicPlayer[] }` |
| `getSession` | sesión | — | `{ player: PrivatePlayer, isAdmin: boolean, environment: 'production' \| 'test' }` (crea el jugador si no existe) |
| `updateProfile` | sesión | `{ alias: string }` | `{ player: PrivatePlayer }` |
| `register` | sesión | `{ championshipId }` | `{ registeredCount: number, alreadyRegistered: boolean }` |
| `getMyRegistration` | sesión | `{ championshipId }` | `{ registered: boolean, paid: boolean \| null }` |

- `PublicPlayer`: `playerId`, `name`, `alias`, `displayName`, `avatarUrl`. `PrivatePlayer`: `PublicPlayer` + `email`, `category`.
- `PublicChampionship`: `championshipId`, `seasonId`, `name`, `status`, `dates[]` con `dateId`, `date`, `startTime`, `endTime`, `circuit` y `location` (`locationId`, `name`, `address`, `mapsUrl`) o `null`.
- Códigos de error: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `INVALID_INPUT`, `CONFLICT`, `INTERNAL`.

Hecho cuando: `npm ci && npm run lint && npm test && npm run build && npm run build:backend` pasan.

### T-02. Reglas de competición puras · Estado: hecha

Funciones puras con tests en `shared/domain/` (sin I/O). Cubre la lógica de R2/R3 para que las historias solo conecten datos y vista.

- `points.ts`: puntos por posición con la tabla de `Points` (PTS-01).
- `standings.ts`: clasificación de un campeonato; empate por mejor posición en la última carrera en la que ambos tienen posición (TRO-05); si persiste, mismo puesto.
- `races.ts`: carrera terminada (RES-02), siguiente carrera y su fecha (PUB-08).
- `trophies.ts`: trofeos de un campeonato cerrado (TRO-02) y sala de trofeos de una temporada con su orden (TRO-01, TRO-03, TRO-04).

Detalle:
- Clasificación: suma de puntos de todas las carreras; ranking de competición (1, 1, 3). Desempate entre dos jugadores: la última carrera en la que ambos tienen posición; gana la posición más baja. Si siguen empatados (o no coinciden en ninguna carrera), comparten puesto.
- Siguiente carrera: el primer `raceNumber` (1…`raceCount`) no terminado; su fecha es la primera `ChampionshipDate` con `date` ≥ hoy (hoy se inyecta como `YYYY-MM-DD`). `null` si todas están terminadas.
- Empate circular entre 3 o más jugadores (A gana a B, B a C y C a A por la última carrera común): todo el grupo comparte puesto.
- Trofeos: oro, plata y bronce a los puestos 1, 2 y 3 de la clasificación; un puesto compartido da la misma medalla a todos los empatados.
- Sala de trofeos: todos los jugadores con resultados en campeonatos cerrados de la temporada, con oros, platas, bronces y puntos de la temporada; orden TRO-03 y desempate TRO-04.

### T-03. Reglas de mesas, validación y cierre puras · Estado: hecha

Funciones puras con tests en `shared/domain/`.

- `tables.ts`: cambiar número de mesas (MES-02), asignar por categoría (MES-03), aleatorio (MES-04, con generador aleatorio inyectable), vaciar (MES-05), mover (MES-06).
- `validation.ts`: quién puede validar (VAL-01), estado validado (VAL-03, VAL-06), qué validaciones se borran al editar (VAL-04).
- `closing.ts`: comprobación de cierre con la lista de lo que falta (CAMP-08, CAMP-12, VAL-05) y si un participante o solo un admin puede cerrar.

Detalle:
- Mesas: los repartos solo mueven a jugadores del banquillo y, dentro de las mesas que les tocan, los colocan en la menos poblada (empates al azar), así quedan equilibradas. Jugador sin categoría = categoría 2. Con más de 5 mesas, las mesas a partir de la 5.ª quedan vacías en "por categoría". Con 0 mesas no se reparte. Mover a una mesa inexistente es un error.
- Validación: puede validar un jugador que estaba en la misma mesa en esa carrera, que no es el jugador validado ni quien introdujo el dato, y que no lo ha validado ya. La mesa del validador la decide quien llama (parámetro).
- Cierre: faltan resultados si algún jugador con mesa no tiene posición en alguna carrera 1…`raceCount`. Un participante puede cerrar si no falta ningún resultado y todas las posiciones tienen ≥ 2 validaciones; si no, solo un admin, forzando el cierre. Las cartas no cuentan.
- Nota para US-22: con `raceCount` 0 o sin jugadores sentados, `evaluateClosing` permite cerrar; el servicio debe exigir además al menos una carrera y jugadores en mesa. `resizeTables` no valida que el número de mesas sea un entero ≥ 0: lo valida quien llama.

### T-04. Backend R1 · Estado: hecha

En `backend/src/`, con tests sobre `TableStore` en memoria. Cubre la parte de servidor de US-01 a US-09.

- `store/`: `TableStore` (leer filas como objetos, añadir, actualizar por clave) con implementación `SpreadsheetApp` y en memoria.
- `http/`: *router* de acciones, sobre de respuesta, errores, lectura de `GET`/`POST`.
- `identity/`: verificación del *ID token* (con `fetch` inyectable), rol admin, alta del jugador en `getSession` con `playerId` correlativo `P0001`.
- `competition/`: `getHome` (campeonato `published` con la fecha futura más cercana, PUB-01).
- `registration/`: `register`, `getMyRegistration`.
- `privacy/`: proyecciones públicas y privadas; test que comprueba que ninguna respuesta pública lleva `email` ni `paid`.
- Caché pública de 60 s invalidada al escribir; modo `test` exige admin en todo (ARCHITECTURE §5).

### T-05. Frontend R1 · Estado: hecha

En `src/`. Cubre la parte de vista de US-01 a US-08.

- `api/`: `HttpApiClient` y `MockApiClient` (datos ficticios en memoria: un campeonato publicado con 2 fechas, 6 jugadores, un admin).
- `modules/identity/`: login con Google Identity Services; en modo *mock*, selector de usuario ficticio. Contexto de sesión.
- `modules/home/`: bienvenida con datos del campeonato, cuenta atrás, inscritos y botón "Inscribirse" (US-05, US-06).
- `modules/registration/`: inscripción y página de confirmación con número de inscritos; estado de pago propio (US-07, US-08).
- `modules/profile/`: "Editar mi perfil" con alias (US-04).
- `modules/debug/`: interruptor de modo debug visible solo para admins, que cambia a la API de pruebas, y aviso permanente mientras está activo (US-01).

### T-06. Backend R2 · Estado: hecha

En `backend/src/`, reutilizando las reglas puras de T-02 y T-03. Cubre la parte de servidor de US-10 a US-18.

Contrato R2 (se añade a `shared/api/contract.ts`):

| Acción | Acceso | Petición | Respuesta |
|---|---|---|---|
| `getHome` (ampliada) | público | — | además: `live: LiveChampionship \| null` |
| `startChampionship` | admin | `{ championshipId, raceCount }` | `{ live: LiveChampionship }` |
| `setTableCount` | admin | `{ championshipId, tableCount }` | `{ live }` |
| `assignTables` | admin | `{ championshipId, mode: 'category' \| 'random' }` | `{ live }` |
| `emptyTables` | admin | `{ championshipId }` | `{ live }` |
| `movePlayer` | admin | `{ championshipId, playerId, tableNumber \| null }` | `{ live }` |
| `setPlayerCategory` | admin | `{ playerId, category \| null }` | `{ player: PrivatePlayer }` |
| `saveRaceResults` | sesión | `{ championshipId, raceNumber, tableNumber, positions: { playerId, position }[] }` | `{ live }` |
| `generateDebugChampionship` | admin, solo `test` | `{ playerCount, fillResults }` | `{ championshipId }` |

- `LiveChampionship`: `PublicChampionship` + `raceCount`, `tableCount`; `tables: { tableNumber, players: PublicPlayer[] }[]`; `bench: PublicPlayer[]`; `races: { raceNumber, finished }[]`; `results: { raceNumber, playerId, tableNumber, position, points }[]`; `standings: { player: PublicPlayer, totalPoints, rank }[]`; `nextRace: { raceNumber, date } \| null`.
- `live` es el campeonato `in_progress` (como mucho uno, CAMP-06). Con `live`, la bienvenida lo muestra en vez del próximo (PUB-08).
- `startChampionship`: solo desde `published`, y solo si no hay otro `in_progress`; pone `startedAt` y todos los inscritos al banquillo (MES-01).
- Mesas: llaman a las funciones de `shared/domain/tables.ts`; `tableCount` entero ≥ 0.
- `saveRaceResults` (RES-01, RES-04, RES-05): el usuario está sentado en esa mesa, o es admin; `positions` solo de jugadores de esa mesa, enteros únicos entre 1 y el tamaño de la mesa; se permite guardado parcial. Guarda `tableNumber`, `updatedBy`, `updatedAt`, escribe en `ChangeLog` y borra las validaciones de las posiciones que cambian (VAL-04).
- `generateDebugChampionship` (US-18): solo con `ENVIRONMENT=test`; crea N jugadores ficticios, un campeonato `published` con inscritos y, si `fillResults`, lo inicia, reparte mesas y rellena resultados al azar.
- Toda escritura invalida la caché pública.
- Pendiente de R1: `updateProfile` usa `validateAlias` de `shared/domain/alias.ts`.

### T-07. Frontend R2 · Estado: hecha

En `src/`, contra el contrato R2. Cubre la vista de US-11 a US-18. Se divide en dos:

- **T-07a** (en paralelo con T-06): pendientes de la *review* de R1 y métodos R2 del `HttpApiClient` (las acciones `admin` también llevan token).
- **T-07b** (tras T-06): el `MockApiClient` deja de reimplementar reglas y pasa a ejecutar el *router* del *backend* en el navegador con `TableStore` en memoria, un verificador de token ficticio (`mock:<playerId>`) y datos iniciales; después, las vistas R2:

- `modules/live/`: bienvenida en vivo: clasificación, siguiente carrera (fecha y circuito), mesas con sus jugadores y resultados por carrera (PUB-06, PUB-08). Refresco cada 30 s.
- `modules/tables/` (admin): número de mesas, botones "Asignar por categoría", "Asignar aleatoriamente", "Vaciar mesas", banquillo, y mover un jugador pulsándolo (selector de mesa o banquillo). Cambiar categoría de un jugador desde aquí.
- `modules/results/`: por carrera y mesa, formulario de posiciones para los jugadores sentados en esa mesa (o admin); muestra quién guardó y cuándo.
- `modules/admin/`: "Iniciar campeonato" con número de carreras.
- `modules/debug/`: botón "Generar campeonato de prueba" (jugadores y resultados al azar) visible en modo debug.
- Pendientes de la *review* de R1: la imagen de fondo cubre toda la ventana; el modo debug se desactiva al quedar sin sesión; el *mock* de `register` devuelve `CONFLICT` si el campeonato no está `published` (como el *backend*); `readEnvelope` comprueba la forma de la respuesta; la confirmación no repite la petición `getHome`.

### T-08. Backend R3 · Estado: hecha

En `backend/src/` y `shared/domain/`. Cubre la parte de servidor de US-19 a US-25. El contrato R3 ya está en `shared/api/contract.ts` (acciones `saveRaceCards`, `validate`, `closeChampionship`, `getTrophyRoom`; `LiveChampionship` con cartas, validaciones y estado de cierre; `getHome.lastFinished`).

- `shared/domain/cards.ts` (puro, con tests): una selección de cartas es válida si todas existen en el catálogo y están activas, no se repiten y hay como mucho 3 de mejora (CRT-01, CRT-04).
- `saveRaceCards` (CRT-02, CRT-03): puede guardarlas un jugador sentado ahora en la mesa del jugador afectado, o un admin; el jugador afectado debe estar sentado; carrera en 1…`raceCount`. Sustituye las filas de esa carrera y jugador, sin tocar las de otras carreras. Si cambian, borra sus validaciones `cards` (VAL-04) y escribe en `ChangeLog`.
- `validate` (VAL-01…07): usa `canValidate`. La mesa del validador en esa carrera es la de su fila de `Results` en esa carrera o, si no tiene, su asiento actual. La mesa del dato es la de su fila de `Results` (posición) o el asiento del jugador al guardar las cartas. Exige que el dato exista.
- `LiveChampionship`: cada resultado lleva `validatorIds` e `isValidated`; `cards` por carrera y jugador con validaciones; `currentCards` = cartas de la última carrera con cartas de cada jugador (PUB-08); `cardCatalog` = cartas activas; `closing` desde `evaluateClosing`.
- `closeChampionship` (CAMP-08, CAMP-09, CAMP-12, VAL-05): solo `in_progress`. Un participante puede cerrar si `participantCanClose`, hay al menos una carrera y algún jugador sentado; si no, `FORBIDDEN`. Un admin puede cerrar siempre con `force: true` (si falta algo y `force` es `false`, `CONFLICT` con el detalle). Pone `closed`, `closedAt`, `closedBy`, `forcedClose`; escribe en `ChangeLog`. Devuelve el campeonato terminado con clasificación y podio (`championshipTrophies`).
- `getHome.lastFinished` (PUB-09): el campeonato `closed` más reciente (por `closedAt`) cuando no hay ninguno `in_progress`. El *frontend* decide si mostrarlo (solo si no hay próximo publicado).
- `getTrophyRoom` (TRO-01…05, TEM-03): temporada pedida o la actual; `seasons` para el selector; entradas con `trophyRoom` sobre sus campeonatos cerrados. Público y cacheado.
- Toda escritura invalida la caché pública.

### T-09. Frontend R3 · Estado: hecha

Tras T-07b y T-08. Dos partes en paralelo:

- **T-09a** (*backend*): todos los mensajes de error en castellano (la interfaz los muestra tal cual); `LiveChampionship` añade `categories` (`{ category, name }[]` de la pestaña `Categories`) y `playerCategories` (`{ playerId, category }[]` de los jugadores inscritos), para que la página de mesas no use una lista fija.
- **T-09b** (*frontend*): añade los 4 métodos R3 a `ApiClient` y sus clientes, la página de mesas usa `categories`/`playerCategories`, y las vistas:

- `modules/results/`: cartas por jugador y carrera (selector del catálogo, máximo 3 de mejora) junto a las posiciones.
- `modules/validation/`: en cada posición y cartas de mi mesa, botón "Validar" si puedo, y lista de quién validó; marca de validado (2 o más).
- `modules/closing/`: estado de cierre con lo que falta; botón "Cerrar campeonato" para participantes cuando se puede, y "Forzar cierre" para admins.
- `modules/live/`: cartas actuales de cada jugador en la bienvenida (US-20).
- `modules/home/`: tras el cierre, si no hay próximo, resultado final con podio (US-25).
- `modules/trophies/` (ruta `/trofeos`): sala de trofeos con selector de temporada (US-24, US-27).
- Pendientes de la *review* de T-07b: una sola consulta `getHome` compartida entre la navegación y la bienvenida (hoy hay dos sondeos cada 30 s); la página de mesas muestra las categorías guardadas al cargar; mensajes de los tests en castellano tras T-09a.

### T-10. Backend R4 · Estado: hecha

En `backend/src/`. Cubre la parte de servidor de US-26 a US-29. Contrato R4 ya en `shared/api/contract.ts` (sin tocar `client.ts`, que se amplía en T-11).

- `getHistory` (CAMP-11): campeonatos `closed` de una temporada (o todos si no se indica), del más reciente al más antiguo, con podio. Público y cacheado.
- `getChampionship` (CAMP-11): un campeonato `closed` con clasificación y podio; `NOT_FOUND` si no existe o no está cerrado. Público.
- Corregir un campeonato cerrado (CAMP-10): `saveRaceResults` y `saveRaceCards` aceptan un campeonato `closed` solo si quien llama es admin (los participantes siguen limitados a `in_progress`). Los trofeos se recalculan solos porque son derivados; la caché se invalida.
- Administración web (US-29, PAG-02, INS-04, INS-05): `getAdminOverview` (jugadores con email y categoría, inscripciones con pago), `setPaid` (pone `paidAt` al marcar y lo vacía al desmarcar), `adminRegister` (origen `manual`, idempotente), `removeRegistration` (también borra su asiento de `TableAssignments` si lo tiene). Todo admin, con `ChangeLog`.

### T-11. Frontend R4 · Estado: hecha

En `src/`, tras T-09b y T-10: métodos R4 en `ApiClient`; páginas `/historial` (lista y detalle de campeonato), selector de temporada en `/trofeos` ya hecho en T-09b, `/admin` con jugadores, inscripciones y pagos (marcar pagado, inscribir, borrar), y edición de resultados de un campeonato cerrado para admins desde el detalle del historial.

### T-12. Test de integración de un campeonato completo · Estado: hecha

En `backend/src/integration/`. Un test que recorre un campeonato entero a través del *router* (como lo haría la web) sobre `TableStore` en memoria, para detectar regresiones entre módulos: inscripción de 8 jugadores, inicio, mesas por categoría, resultados de todas las carreras por jugadores de cada mesa, cartas, validaciones cruzadas, cierre por un participante, podio, sala de trofeos, historial y corrección posterior por un admin con recálculo del podio. Otro escenario: cierre forzado por admin con datos incompletos.

### T-13. `updatedById` en resultados y cartas · Estado: hecha

`LiveResult` y `LiveCards` añaden `updatedById` (el `playerId` de quien guardó), para que la vista no ofrezca "Validar" a quien introdujo el dato (VAL-01). `updatedBy` sigue siendo el nombre visible. Es un identificador público, no un dato privado.

### T-14. Corregir un campeonato cerrado desde el historial · Estado: hecha

Cierra US-28 (CAMP-10) en la vista. `getChampionship` devuelve además `detail: LiveChampionship` (mesas, carreras, resultados, cartas, catálogo y categorías del campeonato cerrado; datos públicos). En `/historial/:championshipId`, un admin ve "Corregir resultados", que reutiliza `ResultsForm` sobre `detail`; al guardar se recargan el detalle, el podio y la sala de trofeos.

- **T-14a** (*backend*): construir `detail` con la misma proyección que `live` y tests.
- **T-14b** (*frontend*): la sección de corrección para admins, con tests.
- Pendientes de la *review* de T-11 (en T-14b): `setSaving(false)` en `finally`; controles de `/admin` desactivados mientras hay una petición en curso; tests de desmarcar pago y de error en una acción de admin.

### T-15. Imagen de perfil en una carpeta de Drive · Estado: hecha

Cierra US-30 (ACC-05). Decisión: las imágenes se guardan en una carpeta de Drive del propietario del script (una por entorno), compartidas como "cualquiera con el enlace puede ver". El *spreadsheet* no se expone.

Plan:
1. **Contrato** (`shared/api/contract.ts`): acción `uploadAvatar` (`session`), `request {mimeType: 'image/jpeg' | 'image/png' | 'image/webp', dataBase64: string}`, `response {player: PrivatePlayer}`. Acción `removeAvatar` (`session`), `request {}`, misma respuesta.
2. **Reglas puras** (`backend/src/identity/avatar.ts` o módulo `avatar/`): validar tipo MIME y tamaño (como máximo 300 KB una vez decodificado; base64 válido; no vacío). Mensajes en castellano. Nombre de archivo `<playerId>.<ext>`.
3. **Dependencia** `avatarStore` en `Deps` (interfaz `AvatarStore {save(fileName, mimeType, dataBase64) => url; removeAll(fileName prefix playerId) => void}`):
   - Implementación Drive en `main.ts` / `avatar/driveAvatarStore.ts`: carpeta de la propiedad `AVATAR_FOLDER_ID`; antes de guardar borra (papelera) los archivos anteriores del jugador; crea el archivo con `Utilities.newBlob(Utilities.base64Decode(...))`, `setSharing(ANYONE_WITH_LINK, VIEW)`; URL `https://lh3.googleusercontent.com/d/<fileId>`.
   - Sin `AVATAR_FOLDER_ID` → error `INTERNAL` con mensaje claro ("Falta configurar la carpeta de imágenes").
   - Implementación en memoria para tests y para el modo *mock* (devuelve una *data URL*).
4. **Servicio**: guarda la URL en `Players.avatarUrl` del jugador de la sesión, registra en `ChangeLog`, invalida la caché pública y devuelve el `PrivatePlayer`. `removeAvatar` borra los archivos y deja `avatarUrl` vacío.
5. **Frontend** (`src/modules/profile`): en `/perfil`, la imagen actual (`PlayerAvatar`), un *input* de archivo (`accept="image/*"`), y botones "Quitar imagen". Antes de subir, recorta al centro y redimensiona a 256×256 JPEG (calidad 0.85) con un *canvas*; esa función va aparte e inyectable para poder simularla en los tests (jsdom no tiene *canvas*). Botones desactivados mientras sube; errores visibles.
6. **Tests**: reglas (tipos, tamaño, base64), servicio con el *store* en memoria (sube, reemplaza, quita, sin sesión → `UNAUTHENTICATED`, ChangeLog, caché), *router*, y la vista (subir con el redimensionado simulado, quitar, error).
7. **Docs**: [ARCHITECTURE.md](ARCHITECTURE.md) §5 decisión cerrada; [SETUP.md](SETUP.md): crear la carpeta, propiedad `AVATAR_FOLDER_ID`, y que el script pedirá permiso de Drive al volver a desplegar.

### T-16. La página de inicio muestra solo el campeonato en curso · Estado: hecha

Mientras hay un campeonato `in_progress`, la página de inicio muestra solo ese campeonato (clasificación, siguiente carrera, mesas…), no la sección "Próximo campeonato" ni el botón "Inscribirse".

Plan:
1. `src/modules/home/Home.tsx`: si `home.live !== null`, no se pinta `Upcoming`. `getHome` no cambia: `championship` sigue siendo el próximo campeonato publicado, porque `/inscripcion` lo usa y solo se puede inscribir en un campeonato `published`.
2. Tests en `Home.test.tsx`: con un campeonato en curso y otro publicado, se ve el en curso y no aparecen "Próximo campeonato" ni "Inscribirse"; sin campeonato en curso, todo sigue como antes.

---

## R1. Inscripción (MVP)

### US-01. Base de datos de pruebas y modo debug · *Must*

Como admin quiero una base de datos de pruebas separada para probar la web sin tocar datos reales.

- Existe un segundo *spreadsheet* con la misma estructura que el real.
- El *frontend* elige la API real o la de pruebas según el modo; el modo debug nunca apunta al real.
- Un indicador visible avisa de que se está en modo debug.
- Solo los admins pueden activar el modo debug (depende de US-02 para la comprobación).

Requisitos: DBG-02, DBG-03. Depende de: *Setup*.

### US-02. Iniciar sesión con Google · *Must*

Como jugador quiero iniciar sesión con mi cuenta de Google para inscribirme y gestionar mi perfil.

- Botón de Google Sign-In; tras iniciar sesión se ve el nombre del usuario y un botón para cerrar sesión.
- Apps Script verifica el *ID token* en cada llamada con identidad.
- Si el email figura en `Admins`, el usuario es admin; si no, participante.
- La primera vez que alguien inicia sesión se crea su fila en `Players` con nombre y email.

Requisitos: ACC-01, ACC-02, JUG-01, JUG-02.

### US-03. Datos privados protegidos · *Must*

Como jugador quiero que mi email no sea visible para nadie salvo los admins.

- Ninguna respuesta pública de la API incluye emails ni estado de pago.
- Prueba: inspeccionar las respuestas públicas y comprobar que no contienen campos privados.

Requisitos: ACC-04, PAG-03, RNF-04. Depende de: US-02.

### US-04. Editar mi alias · *Must*

Como participante quiero definir mi alias para que se me reconozca en la web.

- Página "Editar mi perfil" accesible con sesión iniciada.
- Solo puedo editar mi propio perfil; la API rechaza escrituras sobre otros jugadores.
- Si no tengo alias, se muestra mi nombre real en toda la web.

Requisitos: ACC-03, JUG-04. Depende de: US-02.

### US-05. Ver el próximo campeonato · *Must*

Como visitante quiero ver la información del próximo campeonato sin iniciar sesión.

- La página de bienvenida muestra el campeonato con la fecha futura más cercana.
- Muestra nombre y, por cada fecha: día, horario, localización y circuito.
- Muestra una cuenta atrás hasta el inicio.
- Lecturas cacheadas: la página carga en pocos segundos.
- Si no hay próximo campeonato, se muestra un mensaje.

Requisitos: PUB-01, PUB-02, PUB-03, PUB-07, CAMP-02, CAMP-03, RNF-03.

### US-06. Ver la lista de inscritos · *Must*

Como visitante quiero ver quién está apuntado al próximo campeonato.

- Lista con nombre real y alias, sin estado de pago ni email.
- Se ve el número total de inscritos.

Requisitos: PUB-04. Depende de: US-05.

### US-07. Inscribirme a un campeonato · *Must*

Como participante quiero inscribirme al próximo campeonato desde la web.

- Botón "Inscribirse" en la bienvenida; si no hay sesión, pide iniciarla.
- La inscripción es al campeonato entero; se crea con estado de pago pendiente.
- No me puedo inscribir dos veces al mismo campeonato.
- No hay plazo de cierre: la inscripción sigue abierta.
- No puedo anular mi inscripción; solo el admin.
- Al terminar llego a una página con el número de inscritos.

Requisitos: INS-01, INS-02, INS-03, INS-05, INS-06, PUB-05, PAG-01. Depende de: US-02, US-05.

### US-08. Ver mi estado de pago · *Must*

Como participante quiero ver si mi inscripción está pagada.

- Con sesión iniciada veo "Pagado" o "Pendiente" en mi inscripción.
- Solo veo el mío; la API no devuelve el de otros a un participante.

Requisitos: PAG-04. Depende de: US-07.

### US-09. Gestionar campeonatos, inscripciones y pagos desde el *spreadsheet* · *Must*

Como admin quiero crear campeonatos, inscribir jugadores y marcar pagos en el *spreadsheet* para no depender de una interfaz web en el MVP.

- Pestañas con validación de datos (casillas, desplegables, fechas) para campeonatos, fechas, inscripciones y pagos.
- Un cambio en el *spreadsheet* se refleja en la web cuando caduca la caché.
- Un colaborador puede administrar con acceso solo al *spreadsheet*.

Requisitos: ADM-01, ADM-02, CAMP-01, INS-04, INS-05, PAG-02, JUG-03, RNF-02, RNF-05.

---

## R2. Jugar el campeonato

### US-10. Temporadas · *Must*

Como admin quiero declarar temporadas con nombre y asignarles campeonatos.

- Cada campeonato pertenece a una temporada.
- Se define en el *spreadsheet*.

Requisitos: TEM-01, TEM-02.

### US-11. Definir carreras e iniciar el campeonato · *Must*

Como admin quiero definir cuántas carreras tiene un campeonato e iniciarlo cuando decida.

- El admin fija el número de carreras del campeonato.
- Botón "Iniciar campeonato" (solo admin); solo puede haber uno activo a la vez.
- Al iniciar, todos los inscritos están en el banquillo.

Requisitos: CAMP-04, CAMP-05, CAMP-06, CAMP-07, MES-01. Depende de: US-09.

### US-12. Categorías de jugadores · *Must*

Como admin quiero asignar una categoría (1 o 2) a cada jugador para repartir las mesas.

- Máximo 2 categorías; la 1 es la más alta.
- Un jugador sin categoría está en la última.
- El admin puede cambiarla en cualquier momento.

Requisitos: CAT-01 … CAT-05.

### US-13. Gestionar el número de mesas · *Must*

Como admin quiero fijar cuántas mesas hay sin perder las asignaciones existentes.

- Al añadir mesas, las nuevas aparecen vacías.
- Al quitar una mesa con gente, sus jugadores vuelven al banquillo.
- Las mesas no tienen límite de jugadores y se mantienen todo el campeonato.

Requisitos: MES-02, MES-08, MES-09. Depende de: US-11.

### US-14. Repartir jugadores en mesas · *Must*

Como admin quiero repartir el banquillo en mesas con un botón.

- "Asignar por categoría" sigue las reglas de MES-03 para 1 a 5 mesas.
- "Asignar aleatoriamente" reparte el banquillo al azar ignorando categorías y sin tocar a quien ya tiene mesa.
- "Vaciar mesas" devuelve a todos al banquillo.
- Tras cualquier reparto, nadie queda en el banquillo.

Requisitos: MES-03, MES-04, MES-05, MES-07. Depende de: US-12, US-13.

### US-15. Mover un jugador a mano · *Must*

Como admin quiero pulsar un jugador y moverlo a otra mesa o al banquillo.

Requisitos: MES-06. Depende de: US-13.

### US-16. Introducir resultados de una carrera · *Must*

Como participante quiero introducir las posiciones de mi mesa en una carrera para que cuenten en la clasificación.

- Solo los jugadores de una mesa pueden rellenar o sobrescribir las posiciones de esa mesa; gana el último en guardar.
- Se registra quién cambió cada resultado y cuándo.
- La carrera pasa a terminada cuando tiene todos los resultados.
- Los puntos se calculan solos: 9, 6, 4, 3, 2, 1 y 0 a partir del 7.º.
- El admin puede corregir cualquier resultado.

Requisitos: RES-01 … RES-05, PTS-01, PTS-02. Depende de: US-14.

### US-17. Clasificación en vivo · *Must*

Como visitante quiero ver la clasificación del campeonato mientras se juega.

- Mientras hay campeonato en juego, la bienvenida lo muestra con su clasificación (suma de puntos de todas las carreras).
- Muestra la siguiente carrera: fecha y circuito.
- Se actualiza al recargar o cada pocos segundos, sin iniciar sesión.

Requisitos: PUB-06, PUB-08 (sin cartas, ver US-20). Depende de: US-16.

### US-18. Simular campeonatos ficticios · *Should*

Como admin quiero generar jugadores y campeonatos ficticios en modo debug para probar mesas, resultados y cierre.

- Botón que crea N jugadores ficticios inscritos en un campeonato de pruebas.
- Opción de rellenar resultados al azar.
- Solo escribe en la base de datos de pruebas.

Requisitos: DBG-01. Depende de: US-01, US-16.

---

## R3. Validación, cierre y trofeos

### US-19. Registrar las cartas de cada carrera · *Must*

Como participante quiero registrar las cartas que conserva cada jugador al final de una carrera.

- Hasta 3 cartas de mejora y cualquier número de patrocinador, elegidas del catálogo del *spreadsheet*.
- Se editan junto a los resultados de la carrera.
- Cada carrera guarda su propio registro; no sobrescribe los anteriores.

Requisitos: CRT-01 … CRT-04. Depende de: US-16.

### US-20. Ver las cartas en la bienvenida · *Should*

Como visitante quiero ver las cartas que tiene cada jugador antes de la siguiente carrera.

Requisitos: PUB-08. Depende de: US-17, US-19.

### US-21. Validar resultados y cartas · *Must*

Como participante quiero validar las posiciones y cartas de los jugadores de mi mesa para que el resultado sea fiable.

- Solo pueden validar jugadores de la misma mesa, nunca quien introdujo el dato.
- Se ve quién validó cada dato.
- Una posición o unas cartas están validadas con al menos 2 validaciones.
- Editar un dato validado borra sus validaciones.
- El admin puede añadir validaciones desde el *spreadsheet* (jugadores que cambiaron de mesa).

Requisitos: VAL-01 … VAL-07. Depende de: US-16, US-19.

### US-22. Cerrar el campeonato · *Must*

Como participante o admin quiero cerrar el campeonato al terminar para conceder los trofeos.

- Un participante puede cerrarlo si todas las posiciones finales tienen 2 validaciones y los resultados están completos.
- Si falta algo, se muestra un aviso con lo pendiente y solo un admin puede forzar el cierre.
- Las cartas sin validar no bloquean el cierre.

Requisitos: CAMP-08, CAMP-12, VAL-05. Depende de: US-21.

### US-23. Conceder trofeos al cerrar · *Must*

Como jugador quiero que al cerrar el campeonato los 3 primeros reciban oro, plata y bronce.

- Sobre la clasificación del campeonato entero, sin distinguir mesas ni categorías.
- Empate a puntos: queda por delante el que terminó mejor en la última carrera.

Requisitos: CAMP-09, TRO-02, TRO-05. Depende de: US-22.

### US-24. Sala de trofeos de la temporada · *Must*

Como visitante quiero ver cuántos trofeos tiene cada jugador en la temporada actual.

- Orden: más oros, más platas, más bronces; empates por puntos de la temporada.
- Se reinicia con cada temporada.

Requisitos: TRO-01, TRO-03, TRO-04, TEM-03. Depende de: US-10, US-23.

### US-25. Bienvenida tras el cierre · *Must*

Como visitante quiero que, al cerrarse el campeonato, la bienvenida muestre el siguiente o el resultado final.

- Si hay próximo campeonato publicado, muestra ese.
- Si no, muestra el resultado final del último.

Requisitos: PUB-09. Depende de: US-22.

---

## R4. Historial y gestión

### US-26. Historial de campeonatos · *Should*

Como visitante quiero consultar los campeonatos ya jugados con su clasificación final.

Requisitos: CAMP-11.

### US-27. Temporadas anteriores · *Should*

Como visitante quiero consultar la sala de trofeos de temporadas pasadas.

Requisitos: TEM-03. Depende de: US-24.

### US-28. Corregir un campeonato cerrado · *Should*

Como admin quiero editar resultados de un campeonato cerrado y que los trofeos se recalculen.

Requisitos: CAMP-10. Depende de: US-23.

### US-29. Administración web de jugadores, inscripciones y pagos · *Could*

Como admin quiero ver y editar jugadores, inscripciones y pagos desde la web, además de en el *spreadsheet*.

Requisitos: JUG-03, INS-04, INS-05, PAG-02, CAT-03.

### US-30. Imagen de perfil · *Could*

Como participante quiero elegir una imagen de perfil.

Requisitos: ACC-05. Plan: T-15 (carpeta de Drive).

---

## R5. Presentación del repo

### US-31. Licencia GPL-3.0 · *Should* · Estado: pendiente

Como autor quiero que el repo tenga la misma licencia que el repo antiguo ([Heat-GP-Bertran](https://github.com/AimarGonzalez/Heat-GP-Bertran/)) para que el código público tenga condiciones de uso claras.

- `LICENSE` en la raíz con el texto de GPL-3.0, copiado tal cual del repo antiguo.
- `package.json` con `"license": "GPL-3.0-only"` (o el identificador SPDX que corresponda al texto copiado).
- GitHub detecta la licencia (aparece "GPL-3.0" en la página del repo).

### US-32. README decorado como el del repo antiguo · *Could* · Estado: pendiente

Como visitante del repo quiero un README atractivo que explique qué es la web y cómo probarla.

Tomar como modelo el README de [Heat-GP-Bertran](https://github.com/AimarGonzalez/Heat-GP-Bertran/):
- *Banner* de HEAT arriba (imagen en `src/assets/readme/`, reutilizando la del repo antiguo).
- *Badges* de shields.io: licencia GPL-3.0 y las versiones reales de React, TypeScript y Vite de `package.json`.
- Secciones con emoji: 🏁 Acerca de, 🎮 Aplicación en vivo (enlace a https://aimargonzalez.github.io/Heat-Tournament-Manager/), ✨ Funcionalidades, 🏎️ Formato del campeonato (puntos 9-6-4-3-2-1, mesas, cartas, validación), 🛠️ Desarrollo (comandos actuales), 🧰 Tecnologías (React, Vite, Apps Script, Google Sheets), 📋 Licencia y 🙏 Agradecimientos (HEAT y Days of Wonder).
- Dos capturas de la web en `src/assets/screenshots/` (en modo *mock*), lado a lado.
- Se mantienen los enlaces a los documentos del proyecto (REQUIREMENTS, ARCHITECTURE, etc.).
- Mismo idioma que el README actual (castellano).

Depende de: US-31 (el *badge* y la sección de licencia).
