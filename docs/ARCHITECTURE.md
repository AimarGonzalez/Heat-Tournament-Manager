# HEAT Tournament Manager: arquitectura

Requisitos funcionales en [REQUIREMENTS.md](REQUIREMENTS.md). Modelo de datos en [DATA_MODEL.md](DATA_MODEL.md). Estilo de código y tests en [CODE_STYLE.md](CODE_STYLE.md).

## 1. Requisitos no funcionales

- **RNF-01.** Coste cero: herramientas gratuitas de Google y GitHub Pages.
- **RNF-02.** El admin edita los datos sin tocar código.
- **RNF-03.** La página pública carga en pocos segundos (lecturas cacheadas).
- **RNF-04.** Los datos privados (emails) no se exponen en la web pública. El spreadsheet no se comparte ni se publica.
- **RNF-05.** Un colaborador puede ayudar a administrar con acceso solo al spreadsheet.
- **RNF-06.** Escala objetivo: decenas o pocos cientos de jugadores por torneo.
- **RNF-07.** Modularidad en lógica, datos y vista: cada área funcional es un módulo que se puede entender, cambiar y probar por separado (ver §3, Modularidad).

## 2. Stack

| Capa | Herramienta | Por qué |
|---|---|---|
| Frontend | React + Vite + TypeScript en GitHub Pages | Ya está montado y es gratis (Vite: ver §6) |
| Backend | Google Apps Script publicado como Web App | Gratis, JSON sobre HTTP, vive junto al spreadsheet |
| Base de datos | Google Sheets | Edición manual trivial para admin y colaboradores |
| Login | Google Identity Services (Google Sign-In) | Gratis; el *frontend* obtiene un *ID token* que Apps Script verifica |
| Caché | `CacheService` de Apps Script | Evita lecturas lentas del spreadsheet en cada visita |

## 3. Arquitectura

```
Admin ─────────edita directamente──────> Sheet
Frontend (GitHub Pages) ──fetch──> Apps Script Web App ──lee/escribe──> Sheet
```

### Modularidad

Cada área funcional (identidad, competición, inscripción, pagos, mesas, resultados, cartas, validación, trofeos, debug) es un módulo con tres capas separadas:

- **Datos:** cada módulo es dueño de sus pestañas del *spreadsheet* ([DATA_MODEL.md](DATA_MODEL.md) §1). Ningún módulo lee ni escribe directamente las pestañas de otro.
- **Lógica:** en Apps Script, un fichero `.gs` por módulo con su servicio. Un módulo usa a otro solo a través de las funciones públicas de su servicio. Las reglas de negocio (puntos, repartos de mesas, validaciones, cierre, trofeos) son funciones puras, sin acceso al *spreadsheet*, para poder probarlas aisladas.
- **Vista:** en el *frontend*, una carpeta por módulo con sus componentes, *hooks* y llamadas a la API. Los componentes compartidos viven en una carpeta común y no conocen ningún módulo.

Los datos derivados (puntos, clasificaciones, trofeos, estado de una carrera) se calculan en la lógica y no se guardan, para que no se desincronicen al editar a mano.

### Estructura del código

```
shared/domain/   Tipos y reglas de negocio puras (TS), usadas por frontend y backend
shared/api/      Contrato de la API: acciones, peticiones y respuestas
backend/src/     Apps Script en TS: un módulo por área + router + acceso a Sheets
backend/dist/    Salida de esbuild (Code.js + appsscript.json) que sube clasp
src/             Frontend: app/ (rutas, layout), modules/<área>/, ui/ (comunes), api/ (clientes)
```

- El backend accede a los datos a través de una interfaz `TableStore`: una implementación sobre `SpreadsheetApp` y otra en memoria para tests.
- El *frontend* habla con una interfaz `ApiClient`: una implementación HTTP y otra *mock* en memoria. La *mock* permite desarrollar y publicar una demo sin backend (`VITE_API_MODE=mock`).
- Tests con Vitest para `shared/`, `backend/` y `src/`.

### Transporte HTTP

Apps Script no permite cabeceras CORS propias, así que:

- Lecturas públicas: `GET ?action=<acción>`.
- Escrituras y lecturas con identidad: `POST` con `Content-Type: text/plain` (evita el *preflight*) y cuerpo JSON `{ action, idToken, payload }`.
- Respuesta: `{ ok: true, data }` o `{ ok: false, error: { code, message } }`.
- La verificación del *ID token* usa `https://oauth2.googleapis.com/tokeninfo`, comprueba `aud` = `OAUTH_CLIENT_ID`, `email_verified` y caducidad, y cachea el resultado hasta que caduca el token.

### Flujo de login

1. El *frontend* muestra el botón de Google Sign-In y obtiene un *ID token* (JWT).
2. En cada llamada que requiere identidad, envía el token a Apps Script.
3. Apps Script verifica el token con Google, extrae el email y lo cruza con `Players` y `Admins`.
4. Las lecturas públicas (próximo torneo, inscritos) no requieren login y van cacheadas.

Requiere crear un *OAuth client ID* en Google Cloud Console (gratis) y añadir el dominio de GitHub Pages como origen autorizado.

### API

- **Lecturas públicas:** devuelven solo campos públicos; la API filtra los privados (email) antes de responder.
- **Escrituras de participante:** solo sobre la fila del email verificado (alias).
- **Escrituras de admin:** solo si el email verificado figura en `Admins`.

### Modo debug

- Un segundo spreadsheet con la misma estructura actúa de base de datos de pruebas.
- El *frontend* elige la URL de la API (real o de pruebas) según el modo.
- El modo debug nunca apunta al spreadsheet real.

## 4. Decisión: Google Sheets + Apps Script + Google Sign-In

**A favor**
- Edición manual inmediata, con historial de versiones y compartición por persona.
- Gratis y sin servidor que mantener.
- Encaja con la familiaridad con las herramientas de Google.

**En contra**
- Latencia de 1 a 3 s por llamada a Apps Script, más si está frío. Se mitiga con caché.
- Cada escritura con identidad añade ~1 s por la verificación del token.
- Cuotas de Apps Script (tiempo de ejecución diario, ejecuciones simultáneas). Suficientes para esta escala.
- Sin integridad de datos: se mitiga con validación de datos en las columnas y chequeos en el script.
- Solo cuentas de Google; no hay email y contraseña.

### Alternativas descartadas

| Opción | Edición manual | Login | Coste | Motivo del descarte |
|---|---|---|---|---|
| Firebase Auth + Firestore | Regular (consola) | Google, email/contraseña, *magic link* | Gratis (Spark); Functions requieren plan Blaze | Edición manual incómoda, Forms no encaja, NoSQL sin *joins* |
| Supabase Auth + Postgres | Buena (*table editor*) | Google, *magic link* | Gratis, pero se pausa tras 1 semana sin uso | Pausa por inactividad; más setup |
| Airtable | Excelente | Limitado | Plan gratis con límites de registros | Menos integrado con Forms |

Si más adelante hace falta login sin cuenta de Google o más volumen, Supabase es la salida natural. Migrar es viable porque el frontend solo habla con una capa de API.

## 5. Decisiones técnicas

1. **Modo debug solo para admins (DBG-03):** la implementación de pruebas (`ENVIRONMENT=test`) exige un *ID token* de admin en todas las acciones, también las de lectura. En modo debug el *frontend* envía todo por `POST` con token.
2. **Caducidad de la caché:** 60 s para las lecturas públicas. Cada escritura desde la API invalida la caché afectada; una edición manual en el *spreadsheet* se ve en como mucho 60 s.
3. **Imagen de perfil:** se guarda en una carpeta de Drive del propietario del script, una por entorno (propiedad `AVATAR_FOLDER_ID`). Los archivos se comparten como "cualquiera con el enlace puede ver" y la URL pública (`https://lh3.googleusercontent.com/d/<id>`) se guarda en `Players.avatarUrl`. El *spreadsheet* no se expone. El *frontend* recorta y reduce la imagen a 256×256 antes de subirla (máximo 300 KB en el servidor).

### Abiertas

Ninguna.

## 6. Vite y la configuración (`.env`)

### Qué es Vite y qué hace aquí

Vite es la herramienta que convierte el código del *frontend* (React y TypeScript, en `src/`) en una web que el navegador entiende. Hace dos trabajos:

- **Servidor de desarrollo** (`npm run dev`): sirve la web en `http://localhost:5173/Heat-Tournament-Manager/` y la recarga al instante cada vez que guardas un fichero. Solo la ves tú, mientras el comando está en marcha.
- **Compilación** (`npm run build`): junta y minimiza todo el código en ficheros estáticos en `dist/`. Es lo que GitHub Pages publica; no hay servidor propio.

También copia tal cual lo que hay en `public/` (el icono, `privacidad.html`, `terminos.html`) a la raíz de la web publicada. Por eso `public/privacidad.html` se sirve como `/privacidad.html`, sin `/public/`.

Su configuración está en `vite.config.ts`: el prefijo de la web (`base: '/Heat-Tournament-Manager/'`, porque GitHub Pages la sirve en esa subruta), el alias `@shared` y el puerto 5173.

### Variables de entorno y `.env`

El *frontend* necesita datos que cambian según dónde se ejecuta: la URL de la API, el ID de cliente de Google y si debe usar datos de mentira (*mock*). No se escriben en el código; se leen de **variables de entorno** que Vite incrusta en la web al compilar (`import.meta.env`). Solo las que empiezan por `VITE_` llegan al navegador.

| Variable | Qué es |
|---|---|
| `VITE_API_MODE` | `mock` (datos ficticios en memoria) o `http` (API real) |
| `VITE_API_URL` | URL `/exec` del Web App real |
| `VITE_API_URL_TEST` | URL `/exec` del Web App de pruebas (la usa el modo debug) |
| `VITE_GOOGLE_CLIENT_ID` | ID de cliente OAuth del botón "Iniciar sesión con Google" |

Dónde se ponen, según el caso:

- **En tu ordenador (`npm run dev`):** en el fichero `.env` de la raíz del repo, con líneas `NOMBRE=valor`. Se crea copiando `.env.example` (la plantilla, que sí está en git). `.env` está en `.gitignore`: es tuyo y no se sube. Si no existe, la web arranca en modo *mock*.
- **En la web publicada:** en GitHub, **Settings → Secrets and variables → Actions → Variables**. El *workflow* `deploy.yml` las pasa al `npm run build`. Si `VITE_API_URL` está vacía, publica en modo *mock*.

Ninguna de estas variables es secreta: acaban dentro del JavaScript público. Los secretos (si los hubiera) no pueden ir en `VITE_*`. Cambiar una variable exige volver a compilar: en local, reinicia `npm run dev`; en GitHub, relanza el despliegue.
