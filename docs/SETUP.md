# HEAT Tournament Manager: setup

Pasos únicos para dejar la infraestructura lista. Hazlos con la **cuenta de la liga** (`liga.heat.bcn@gmail.com`), no con tu cuenta personal ni con una de empresa: los *spreadsheets*, el script y las carpetas de Drive son suyos, y así el proyecto no depende de una persona. Para entrar en la web como admin sí usarás el email de cada persona (paso 2). Tiempo estimado: 20–30 minutos.

Cuando hayas hecho los pasos 6 y 8b, pásame lo que figura como *pendiente* en el "Resumen de valores" (paso 8).

**Estado:** marca cada casilla `[x]` a medida que avances (ya están marcados los pasos hechos: 1, 2 y 3 en las dos hojas). El backend usa `SpreadsheetApp.getActiveSpreadsheet()`, así que cada script va **ligado a su hoja** (*container-bound*). Por eso, al migrar a las hojas nuevas había que repetir lo que depende del script (pasos 1 a 3, 6, 8a y 8b); quedan el 6 y el 8. Las hojas y scripts anteriores (creados con otra cuenta) ya no se usan: bórralos cuando termines.

| Entorno | Hoja nueva (cuenta de la liga) |
|---|---|
| Pruebas | `1MyFvjUQVLwngwOxvfTp2D4X5qEpopqSohCRRHwlkJ8Q` |
| Real | `1pA9ZeHNefmKFjIefFjgUFB_tSaEwp4O-5gq9iMoc6yM` |

## 1. Crear los dos *spreadsheets* y su script

Repite estos pasos dos veces: una para el real y otra para el de pruebas. Los *spreadsheets* están creados en la cuenta de la liga (tabla de arriba).

- [x] **1.** Con la sesión de `liga.heat.bcn@gmail.com` iniciada, en [sheets.new](https://sheets.new) crea un *spreadsheet* vacío y ponle nombre:
   - [x] Real: `HEAT Tournament Manager`
   - [x] Pruebas: `HEAT Tournament Manager (pruebas)`
- [x] **2.** Menú **Extensions → Apps Script**. Se abre el editor del script ligado a ese *spreadsheet*.
- [x] **3.** Renombra el proyecto (arriba a la izquierda) como `HEAT Backend API (prod)` (real) o `HEAT Backend API (test)` (pruebas).
- [x] **4.** No pegues nada: `setup.gs` y la API los sube `npm run push:backend:test` / `push:backend:prod` (paso 8a). Haz ese paso antes de seguir y recarga el editor: verás `Code.gs` y `setup.gs` en **Files**.
- [x] **5.** En el desplegable de funciones elige `setupSpreadsheet` y pulsa **Run**.
- [x] **6.** Google pide autorización: elige la cuenta de la liga, **Advanced → Go to HEAT Backend API (unsafe)** y acepta. El aviso sale porque el script es tuyo y no está verificado por Google.
- [x] **7.** Vuelve al *spreadsheet*: verás todas las pestañas de [DATA_MODEL.md](DATA_MODEL.md), con `Categories` y `Points` ya rellenas.

Puedes volver a ejecutar `setupSpreadsheet` sin miedo: no borra pestañas ni filas existentes.

## 2. Rellenar los datos mínimos

En los **dos** *spreadsheets*:

- [x] `Admins`: el email con el que cada admin inicia sesión en la web (el tuyo y el de cada colaborador admin), con su nombre. No hace falta añadir la cuenta de la liga, que solo es la propietaria.
- [x] `Seasons`: una fila, por ejemplo `2027` | `Temporada 2027` | ✔ `isCurrent`.

El primer campeonato lo puedes dejar para más adelante.

En `Events`, `eventId` **se genera solo** (`event-yyyy-mm-dd`, por ejemplo `event-2027-02-01`) a partir de `date`: no lo escribas.

- Si falta `date`, `eventId` queda en blanco, la celda se marca en rojo y `startTime`, `endTime` y `circuit` no se pueden editar hasta que se rellenen.
- En un *spreadsheet* ya creado, vuelve a ejecutar `setupSpreadsheet` para activarlo; es seguro repetirlo.
- Dos eventos el mismo día repiten el id: la celda se marca en rojo como duplicada; escribe a mano un id distinto en uno de ellos (por ejemplo `event-2027-02-01-b`).
- La pestaña antes se llamaba `ChampionshipDates` (con `dateId`). Al ejecutar `setupSpreadsheet`, si existe `ChampionshipDates` y no `Events`, se renombra a `Events` (y su cabecera a `eventId`) sin perder datos, y la fórmula antigua se sustituye por la nueva. Si existen las dos pestañas no se toca nada y sale un aviso: copia los datos a mano.
- La fórmula solo se escribe si la columna `eventId` está vacía o `A2` ya tiene una fórmula automática. Si ya tiene ids a mano se respetan y `eventId` sigue siendo **obligatorio y único** (rojo si está vacío en una fila con datos o repetido).
- Todas las pestañas con un id del que depende el código (`Players`: `playerId` y `email`; `Admins`: `email`; `Categories`; `Seasons`; `Championships`; `Events`; `Locations`; `Cards`) exigen id **obligatorio y único**: la celda se pone en rojo si el id falta en una fila con datos o está repetido, y al editar la fila aparece un aviso (*toast*) con el problema y la fila. Antes, sube el `setup.gs` nuevo (contiene `onEdit`) con `npm run push:backend:test` / `push:backend:prod`; después vuelve a ejecutar `setupSpreadsheet` para activar las reglas. El aviso funciona solo, sin instalar nada más.
- Para usar ids a mano, borra la fórmula de `A2` y escribe los ids; después vuelve a ejecutar `setupSpreadsheet` para aplicar la validación.

## 3. Dar acceso a colaboradores (opcional)

- [x] En el *spreadsheet* real: **Share** → email del colaborador → **Editor** (ADM-02). Si además debe ser admin en la web, añade su email a `Admins`. No publiques ni compartas el *spreadsheet* por enlace (RNF-04).

## 4. Activar la API de Apps Script

- [x] Con la cuenta de la liga, abre [script.google.com/home/usersettings](https://script.google.com/home/usersettings) y activa **Google Apps Script API**. Permite subir el código desde el repo con `clasp` (paso 7) en vez de copiarlo a mano. Es un ajuste de la cuenta, no de la hoja: no hay que repetirlo.

## 5. Crear el *OAuth client ID*

Sirve para el botón "Iniciar sesión con Google".

- [x] **1.** Entra en [console.cloud.google.com](https://console.cloud.google.com) y crea un proyecto llamado `heat-tournament-manager`.
- [ ] **2.** Pantalla de consentimiento: en la consola, **Google Auth Platform** (o **APIs & Services → OAuth consent screen**), con la cuenta de la liga. Tiene tres pestañas que usamos: **Branding**, **Audience** y **Data Access**.
   - [x] Tipo de usuario (**Audience → User type**): **External**.
   - [x] **Branding → App information:**
     - [x] App name: `HEAT Tournament Manager`.
     - [x] User support email: `liga.heat.bcn@gmail.com`. La lista solo ofrece la cuenta con la que has entrado en la consola y los grupos que gestionas, así que entra con la cuenta de la liga (si el proyecto lo creó otra cuenta, añade la de la liga en **IAM & Admin → IAM → Grant access** con rol **Owner**).
   - [x] **Branding → App domain:**
     - [x] Application home page: `https://<tu-usuario-de-github>.github.io/Heat-Tournament-Manager/`
     - [x] Application privacy policy link: `https://<tu-usuario-de-github>.github.io/Heat-Tournament-Manager/privacidad.html` (fichero `public/privacidad.html`; **Google la exige para publicar**).
     - [ ] Application Terms of Service link: `.../terminos.html` (fichero `public/terminos.html`; opcional).
     - [x] Authorised domains: `<tu-usuario-de-github>.github.io`.
   - [x] **Branding → App logo:** déjalo vacío (subir un logo obliga a verificar la app).
   - [x] **Branding → Developer contact information:** `liga.heat.bcn@gmail.com`. Pulsa **Save**.
   - [x] **Data Access:** no añadas ningún *scope* (basta con `openid`, `email` y `profile`, que van por defecto).
   - [ ] **Publicar la app** (hazlo después de guardar Branding; la comprobación de que entra cualquier cuenta está en el paso 10):
     - [x] **1.** Ve a **Audience**. En **Publishing status** verás **Testing**.
     - [x] **2.** Pulsa **Publish app** y, en el cuadro de confirmación, **Confirm**. Si el botón sale desactivado, pasa el ratón por encima: indica qué falta en Branding (nombre, correo de soporte, página de inicio o política de privacidad).
     - [x] **3.** El estado cambia a **In production**. Con estos *scopes* básicos y sin logo, Google no pide verificación.
- [x] **3.** **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**: aplicación web `HEAT web`, con los orígenes `http://localhost:5173` y `https://<tu-usuario-de-github>.github.io`, sin URI de redirección.
- [x] **4.** Copia el **ID de cliente**: `170713796075-9tjp57s2bvlgms7tf8khf47edu61q50p.apps.googleusercontent.com`. No es secreto: va en el *frontend*. Ya está en `.env` y en la variable de GitHub; no cambia con las hojas nuevas.

## 6. Carpeta de Drive para las imágenes de perfil

Si ya creaste las carpetas con la cuenta de la liga, vale con reutilizarlas. Si las creó otra cuenta, créalas de nuevo.

- [x] **1.** En el Drive de la cuenta de la liga crea **dos carpetas**: una para el entorno real (por ejemplo `HEAT imágenes`) y otra para pruebas (`HEAT imágenes (pruebas)`). No hace falta compartirlas: la API comparte cada imagen por enlace al subirla.
- [x] **2.** Abre cada carpeta y copia su **ID**: es el último trozo de la URL (`https://drive.google.com/drive/folders/<ID>`).

Los IDs se usan en el paso 6b, en la propiedad `AVATAR_FOLDER_ID`. Sin esa propiedad, subir una imagen de perfil responde "Falta configurar la carpeta de imágenes".

### 6b. Configurar las propiedades del script

En el editor de Apps Script de cada *spreadsheet*: **Project Settings (⚙) → Script Properties → Add script property**. Pon las tres de su columna:

| Propiedad | Real (prod) | Pruebas (test) |
|---|---|---|
| `OAUTH_CLIENT_ID` | `170713796075-9tjp57s2bvlgms7tf8khf47edu61q50p.apps.googleusercontent.com` | el mismo |
| `ENVIRONMENT` | `production` | `test` |
| `AVATAR_FOLDER_ID` | ID de la carpeta real (paso 6) | ID de la carpeta de pruebas (paso 6) |

- [x] Script de test (`HEAT Backend API (test)`): las tres propiedades puestas.
- [x] Script de prod (`HEAT Backend API (prod)`): las tres propiedades puestas.

La API usa `OAUTH_CLIENT_ID` para comprobar que el *ID token* es de esta web, y `ENVIRONMENT` para avisar en modo debug.

## 7. Instalar `clasp` (para que yo pueda subir el código)

- [x] `clasp` ya viene en las dependencias del proyecto (`npx clasp`) y `clasp login` está hecho con la cuenta de la liga. Si falla un `push` con "insufficient authentication scopes", repite `npx clasp logout && npx clasp login` y marca **Seleccionar todo** en los permisos.

## 8. Subir la API y publicarla como Web App

El script de cada *spreadsheet* empieza vacío. Primero se sube el código de la API (8a) y después se publica (8b). Si publicas antes de subirlo, la URL no responderá a la API.

### 8a. Subir el código de la API (hecho en test y prod)

- [x] **1.** Copia el **Script ID** de cada script **nuevo**: Apps Script → ⚙ Project Settings. Son distintos de los anteriores.
- [x] **2.** Con `clasp login` hecho (paso 7), pon cada ID en su fichero de la raíz del repo: `.clasp.test.json` (pruebas) y `.clasp.prod.json` (real). Tienen este formato y **van en git**: el `Script ID` no da acceso por sí solo, y así cualquier persona o agente sabe a qué script sube:

```json
{ "scriptId": "<Script ID>", "rootDir": "backend/dist" }
```

- [x] **3.** Compila y sube, primero a pruebas:

```bash
npm run push:backend:test
```

- [x] **4.** Cuando pruebas funcione, sube al real:

```bash
npm run push:backend:prod
```

Cada `push` sustituye los ficheros del script por los de `backend/dist`: `Code.js` (la API), `setup.gs` (copia de `apps-script/setup.gs`) y `appsscript.json`. Así `setupSpreadsheet` siempre está disponible en el editor.

**Menú HEAT:** tras el `push`, recarga el *spreadsheet* y aparece el menú **HEAT → Force publish now**. Úsalo después de editar datos a mano en el *spreadsheet*: la web los cachea 60 s y esta opción los publica al instante. Avisa con un aviso "Published".

### 8b. Publicar como Web App

En el editor de Apps Script de **cada** *spreadsheet*, con la cuenta de la liga y después de 8a:

- [x] **1.** **Deploy → New deployment → Type: Web app**.
- [x] **2.** Execute as: **Me** (la cuenta de la liga). Who has access: **Anyone**.
- [x] **3.** La primera vez que se vuelva a desplegar con la función de imágenes, Apps Script pedirá **permiso de Drive**: acéptalo (Review permissions → tu cuenta → Allow).
- [x] **4.** Copia la **URL de la aplicación web** (termina en `/exec`):
   - [x] Test.
   - [x] Prod.
- [x] **5.** Si más tarde vuelves a subir código con `push:backend:test` o `push:backend:prod`, hay que crear una **nueva versión** en **Deploy → Manage deployments → Edit → Version: New version**; la URL no cambia.

"Anyone" es necesario para que la web pública lea sin iniciar sesión; la API filtra los datos privados y comprueba la identidad en cada escritura.

### Resumen de valores

No tienes que rellenar nada aquí: es un resumen de los valores que se crean en los pasos anteriores y de dónde queda cada uno. Los que figuran como *pendiente* los obtienes al terminar el paso indicado; cuando los tengas, pásamelos en el chat y yo creo las variables de GitHub (paso 9) y hago las pruebas. Ninguno es una contraseña, así que puedes pegarlos tal cual. **No me pases** `~/.clasprc.json` ni ninguna contraseña.

| Valor | Actual | Se obtiene en | Dónde se usa |
|---|---|---|---|
| Script ID de test | `1-abCnc2WcvNfbJ2q-srTnS4cS4zBcbrcS_o3G893ReCcvtJIu_72uGTE` | Paso 8a (hecho) | `.clasp.test.json` |
| Script ID de prod | `1yiGHu1FedS3mwpUdyU5aYv6nqP8XYILGffIIRVvxH1StztfULZoFM2RM` | Paso 8a (hecho) | `.clasp.prod.json` |
| OAuth client ID | `170713796075-9tjp57s2bvlgms7tf8khf47edu61q50p.apps.googleusercontent.com` | Paso 5 (hecho) | Propiedad `OAUTH_CLIENT_ID` (6b), variable `VITE_GOOGLE_CLIENT_ID` y `.env` |
| ID de la carpeta de imágenes de prod | *pendiente* | Paso 6 | Propiedad `AVATAR_FOLDER_ID` del script de prod (6b) |
| ID de la carpeta de imágenes de test | *pendiente* | Paso 6 | Propiedad `AVATAR_FOLDER_ID` del script de test (6b) |
| URL `/exec` del Web App de prod | *pendiente* | Paso 8b | Variable `VITE_API_URL` (9) |
| URL `/exec` del Web App de test | *pendiente* | Paso 8b | Variable `VITE_API_URL_TEST` (9) |

Las URL `/exec` no son secretas, pero no las difundas: cualquiera que las tenga puede llamar a la API.

## 9. GitHub Pages

Las variables `VITE_*` y el fichero `.env` se explican en [ARCHITECTURE.md](ARCHITECTURE.md) §6.

- [x] **1.** Crea el repo `Heat-Tournament-Manager` en GitHub (si no existe) y sube el primer *commit*.
- [x] **2.** **Settings → Pages → Source: GitHub Actions**.
- [x] **3.** **Settings → Secrets and variables → Actions → Variables** y añade (`VITE_GOOGLE_CLIENT_ID` ya está hecha; faltan las dos URL de la Web App):

| Variable | Valor |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` (hecha) | `170713796075-9tjp57s2bvlgms7tf8khf47edu61q50p.apps.googleusercontent.com` |
| `VITE_API_URL` | URL de la Web App real |
| `VITE_API_URL_TEST` | URL de la Web App de pruebas |

El *workflow* de despliegue lo añado yo con el código del *frontend*.

## 10. Comprobación final

Hazla cuando estén hechos los pasos 5 a 9. Hasta que `VITE_API_URL` apunte a un Web App, la web publicada está en modo *mock* y no lee tus *spreadsheets*: verás datos ficticios y el selector "Entrar como…" en lugar del botón de Google.

- [x] La web publicada (`https://<tu-usuario-de-github>.github.io/Heat-Tournament-Manager/`) se ha vuelto a desplegar tras crear `VITE_API_URL` (Actions → **Re-run all jobs** o un *push* a `main`).
- [x] Muestra el botón **Sign in with Google**, no el selector de usuarios de prueba.
- [x] Los datos coinciden con el *spreadsheet* real: temporada, categorías y jugadores.
- [x] Entra con una cuenta de Google que no esté en **Test users**: debe dejarte pasar (si no, la app sigue en **Testing**; mientras lo esté, solo entran los usuarios de esa lista y la sesión caduca a los 7 días).
- [x] La cuenta que figura en `Admins` ve las opciones de administración; una que no, no.
- [x] En modo debug, la web lee el *spreadsheet* de pruebas y no el real.
