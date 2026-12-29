# HEAT Tournament Manager: modelo de datos

Requisitos en [REQUIREMENTS.md](REQUIREMENTS.md). Arquitectura en [ARCHITECTURE.md](ARCHITECTURE.md).

## 1. Pestañas por módulo

Cada módulo es dueño de sus pestañas (RNF-07). Las columnas marcadas con † son privadas (§4).

### Identidad

| Pestaña | Columnas |
|---|---|
| `Players` | `playerId`, `email`†, `name`, `alias`, `category`, `avatarUrl`, `createdAt`† |
| `Admins` | `email`†, `name`† |

- `avatarUrl`: URL pública de la imagen en la carpeta de Drive del entorno (`AVATAR_FOLDER_ID`); vacío = sin imagen. La escribe la API (`uploadAvatar`/`removeAvatar`), no se edita a mano.
- `category`: número de categoría; vacío = la última (CAT-02).
- La fila de `Players` se crea al iniciar sesión por primera vez o la añade un admin.

### Configuración

| Pestaña | Columnas |
|---|---|
| `Categories` | `category`, `name` |
| `Points` | `position`, `points` |
| `Cards` | `cardId`, `type` (`upgrade`/`sponsor`), `name`, `active` |

- `Categories`: como máximo 2 filas (CAT-05); la 1 es la más alta.
- `Points`: la tabla de PTS-01. Una posición que no figura da 0 puntos.
- `Cards`: catálogo de cartas (CRT-04). `active` = FALSE oculta la carta sin borrar el histórico.

### Competición

| Pestaña | Columnas |
|---|---|
| `Seasons` | `seasonId`, `name`, `isCurrent` |
| `Championships` | `championshipId`, `seasonId`, `name`, `status`, `raceCount`, `tableCount`, `startedAt`, `closedAt`, `closedBy`, `forcedClose` |
| `Events` | `eventId`, `championshipId`, `date`, `startTime`, `endTime`, `locationId`, `circuit` |
| `Locations` | `locationId`, `name`, `address`, `mapsUrl` |

- `Seasons.isCurrent`: exactamente una temporada actual.
- Ids obligatorios y únicos: `Players.playerId` y `Players.email`, `Admins.email`, `Categories.category`, `Seasons.seasonId`, `Championships.championshipId`, `Events.eventId`, `Locations.locationId`, `Cards.cardId`. Vacío o repetido rompe las referencias del código. `setupSpreadsheet` añade validación y marca la celda en rojo, y al editar una fila con problema sale un aviso (*toast*) con la fila.
- `Events.eventId`: obligatorio y único. Se genera solo con una fórmula en `A2` (`event-yyyy-mm-dd`, por ejemplo `event-2027-02-01`) a partir de `date`; queda en blanco si falta `date`. Dos eventos el mismo día repiten el id: la regla roja de duplicado lo marca y hay que escribir a mano otro id distinto. En blanco o repetido rompe la "próxima carrera" y las *keys* de la web, por eso `setupSpreadsheet` marca la celda en rojo y bloquea `startTime`, `endTime` y `circuit` mientras esté vacío. Si la columna ya tiene ids manuales no se toca la fórmula y se aplica validación de obligatorio y único. La pestaña antes se llamaba `ChampionshipDates` (columna `dateId`): `setupSpreadsheet` la renombra a `Events` conservando los datos, y sustituye la fórmula antigua por la nueva.
- `Championships.status`:
  - `draft`: en preparación, no visible.
  - `published`: visible e inscripción abierta.
  - `in_progress`: iniciado (CAMP-07). Como mucho uno a la vez (CAMP-06).
  - `closed`: cerrado; cuenta para trofeos e historial.
- `raceCount`: número de carreras del campeonato (CAMP-04).
- `tableCount`: número de mesas (MES-02).
- `forcedClose`: TRUE si un admin cerró sin cumplir CAMP-08 o CAMP-12.

### Inscripción y pagos

| Pestaña | Columnas |
|---|---|
| `Registrations` | `championshipId`, `playerId`, `registeredAt`†, `source`† (`web`/`manual`), `paid`†, `paidAt`† |

### Mesas

| Pestaña | Columnas |
|---|---|
| `TableAssignments` | `championshipId`, `playerId`, `tableNumber` |

- Un inscrito sin fila (o con `tableNumber` vacío) está en el banquillo (MES-01).

### Resultados y cartas

| Pestaña | Columnas |
|---|---|
| `Results` | `championshipId`, `raceNumber`, `playerId`, `tableNumber`, `position`, `updatedBy`, `updatedAt` |
| `PlayerCards` | `championshipId`, `raceNumber`, `playerId`, `cardId`, `updatedBy`, `updatedAt` |

- `Results.tableNumber`: mesa del jugador al guardar el resultado. Fija quién puede validarlo aunque luego cambie de mesa (VAL-01, VAL-07).
- `position`: posición dentro de su mesa.
- `PlayerCards`: una fila por carta conservada al final de la carrera. Cada carrera tiene sus filas; no se sobrescriben las de carreras anteriores (CRT-03).

### Validación

| Pestaña | Columnas |
|---|---|
| `Validations` | `championshipId`, `raceNumber`, `playerId`, `kind` (`position`/`cards`), `validatorId`, `validatedAt` |

- `playerId`: jugador cuyo dato se valida. `validatorId`: quien valida.
- Al editar una posición o unas cartas se borran sus filas de `Validations` (VAL-04).
- El admin puede añadir filas a mano (VAL-07).

### Auditoría

| Pestaña | Columnas |
|---|---|
| `ChangeLog` | `timestamp`, `actorId`, `entity`, `entityKey`, `oldValue`, `newValue` |

- Registra cada escritura hecha desde la web sobre resultados, cartas, validaciones, mesas y cierres (RES-05).

## 2. Claves y relaciones

| Pestaña | Clave única | Referencias |
|---|---|---|
| `Players` | `playerId`; `email` también único (JUG-02) | — |
| `Championships` | `championshipId` | `seasonId` → `Seasons` |
| `Events` | `eventId` | `championshipId` → `Championships`, `locationId` → `Locations` |
| `Registrations` | (`championshipId`, `playerId`) | `Championships`, `Players` |
| `TableAssignments` | (`championshipId`, `playerId`) | `Registrations` |
| `Results` | (`championshipId`, `raceNumber`, `playerId`) | `Registrations` |
| `PlayerCards` | (`championshipId`, `raceNumber`, `playerId`, `cardId`) | `Registrations`, `Cards` |
| `Validations` | (`championshipId`, `raceNumber`, `playerId`, `kind`, `validatorId`) | `Results`, `Players` |

**Identificadores:** texto corto y legible, porque el admin los escribe a mano.

| Entidad | Convención | Ejemplo |
|---|---|---|
| Jugador | `P` + número | `P0042` (lo genera la API) |
| Temporada | año o nombre corto | `2027` |
| Campeonato | temporada + número | `2027-01` |
| Fecha | campeonato + letra | `2027-01-A` |
| Localización, carta | nombre corto | `bertran`, `turbo-1` |

## 3. Datos derivados (no se guardan)

| Dato | Cómo se calcula |
|---|---|
| Puntos de un resultado | `position` → `Points` |
| Carrera terminada (RES-02) | Todos los jugadores con mesa tienen `position` en esa carrera |
| Clasificación de un campeonato | Suma de puntos; empate: mejor posición en la última carrera (TRO-05) |
| Siguiente carrera (PUB-08) | Primer `raceNumber` sin terminar; fecha y circuito del próximo evento (`Events`) |
| Próximo campeonato (PUB-01) | `published` con la fecha futura más cercana |
| Trofeos (TRO-02) | Los 3 primeros de cada campeonato `closed` |
| Sala de trofeos (TRO-01) | Trofeos de la temporada; orden TRO-03, empate por puntos de la temporada (TRO-04) |
| Validado (VAL-03, VAL-06) | Al menos 2 filas en `Validations` para el dato |

Al calcularse en cada lectura (con caché), corregir un campeonato cerrado recalcula los trofeos solo (CAMP-10).

## 4. Campos públicos y privados

- **Privados:** las columnas marcadas con †, y las pestañas `Admins` y `ChangeLog` enteras. La API nunca las devuelve en lecturas públicas.
- **Excepciones con sesión:** un participante recibe su propio `paid` (PAG-04); un admin recibe todo.
- **Públicos:** el resto. `name` y `alias` son públicos (PUB-04).

## 5. Validación de datos en el *spreadsheet*

| Columna | Regla |
|---|---|
| `paid`, `active`, `isCurrent`, `forcedClose` | Casilla de verificación |
| `status`, `type`, `kind`, `source` | Desplegable con los valores permitidos |
| `category` | Desplegable con los valores de `Categories` |
| `seasonId`, `locationId`, `cardId`, `championshipId` | Desplegable con los valores de su pestaña |
| `raceNumber`, `tableNumber`, `position`, `points` | Número entero ≥ 1 (`points` ≥ 0) |
| Fechas y horas | Formato de fecha y hora |

La API vuelve a comprobar las reglas al escribir; la validación del *spreadsheet* solo protege la edición manual.

## 6. Base de datos de pruebas (debug)

- Segundo *spreadsheet* con las mismas pestañas, creado con el mismo script ([SETUP.md](SETUP.md)).
- Se rellena con jugadores y campeonatos ficticios (DBG-01).
- Nunca comparte datos con el *spreadsheet* real.
