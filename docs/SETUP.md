# HEAT Tournament Manager: setup

Pasos únicos para dejar la infraestructura lista. Hazlos con la **cuenta de la liga** (`liga.heat.bcn@gmail.com`), no con tu cuenta personal ni con una de empresa: los *spreadsheets*, el script y las carpetas de Drive son suyos, y así el proyecto no depende de una persona. Para entrar en la web como admin sí usarás el email de cada persona (paso 2). Tiempo estimado: 20–30 minutos.

Al terminar, pásame los valores de la tabla del paso 8.

## 1. Crear los dos *spreadsheets*

Repite estos pasos dos veces: una para el real y otra para el de pruebas.

1. Con la sesión de `liga.heat.bcn@gmail.com` iniciada, en [sheets.new](https://sheets.new) crea un *spreadsheet* vacío y ponle nombre:
   - Real: `HEAT Tournament Manager`
   - Pruebas: `HEAT Tournament Manager (pruebas)`
2. Menú **Extensiones → Apps Script**. Se abre el editor del script ligado a ese *spreadsheet*.
3. Renombra el proyecto (arriba a la izquierda) como `HEAT API` o `HEAT API (pruebas)`.
4. Borra el contenido de `Código.gs` y pega el de [`apps-script/setup.gs`](apps-script/setup.gs). Guarda.
5. En el desplegable de funciones elige `setupSpreadsheet` y pulsa **Ejecutar**.
6. Google pide autorización: elige la cuenta de la liga, **Configuración avanzada → Ir a HEAT API (no seguro)** y acepta. El aviso sale porque el script es tuyo y no está verificado por Google.
7. Vuelve al *spreadsheet*: verás todas las pestañas de [DATA_MODEL.md](DATA_MODEL.md), con `Categories` y `Points` ya rellenas.

Puedes volver a ejecutar `setupSpreadsheet` sin miedo: no borra pestañas ni filas existentes.

## 2. Rellenar los datos mínimos

En los **dos** *spreadsheets*:

- `Admins`: el email con el que cada admin inicia sesión en la web (el tuyo y el de cada colaborador admin), con su nombre. No hace falta añadir la cuenta de la liga, que solo es la propietaria.
- `Seasons`: una fila, por ejemplo `2027` | `Temporada 2027` | ✔ `isCurrent`.

El primer campeonato lo puedes dejar para más adelante.

## 3. Dar acceso a colaboradores (opcional)

En el *spreadsheet* real: **Compartir** → email del colaborador → **Editor** (ADM-02). Si además debe ser admin en la web, añade su email a `Admins`. No publiques ni compartas el *spreadsheet* por enlace (RNF-04).

## 4. Activar la API de Apps Script

Con la cuenta de la liga, abre [script.google.com/home/usersettings](https://script.google.com/home/usersettings) y activa **Google Apps Script API**. Permite subir el código desde el repo con `clasp` (paso 7) en vez de copiarlo a mano.

## 5. Crear el *OAuth client ID*

Sirve para el botón "Iniciar sesión con Google".

1. Entra en [console.cloud.google.com](https://console.cloud.google.com) y crea un proyecto llamado `heat-tournament-manager`.
2. **APIs y servicios → Pantalla de consentimiento de OAuth** (o **Google Auth Platform → Branding**):
   - Tipo de usuario: **Externo**.
   - Nombre de la app: `HEAT Tournament Manager`; email de asistencia: el tuyo.
   - *Scopes*: no añadas ninguno (basta con `openid`, `email` y `profile`, que van por defecto).
   - Página de inicio: `https://<tu-usuario-de-github>.github.io/Heat-Tournament-Manager/`. Política de privacidad: `.../privacidad.html` (la sirve la propia web, fichero `public/privacidad.html`; Google la exige para publicar). Términos de servicio: `.../terminos.html` (`public/terminos.html`). Logo: déjalo vacío (obliga a verificar la app).
   - **Publica la app** (estado "En producción"). Si la dejas en "Prueba", solo podrán entrar los usuarios de prueba que añadas a mano. Con estos *scopes* básicos Google no exige verificación.
3. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**:
   - Tipo: **Aplicación web**.
   - Nombre: `HEAT web`.
   - **Orígenes de JavaScript autorizados**:
     - `http://localhost:5173` (desarrollo)
     - `https://<tu-usuario-de-github>.github.io` (producción)
   - No hace falta ningún URI de redirección.
4. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`). No es secreto: va en el *frontend*.

## 6. Configurar las propiedades del script

En el editor de Apps Script de **cada** *spreadsheet*: **Configuración del proyecto (⚙) → Propiedades del script → Añadir propiedad**:

| Propiedad | Real | Pruebas |
|---|---|---|
| `OAUTH_CLIENT_ID` | el ID de cliente del paso 5 | el mismo |
| `ENVIRONMENT` | `production` | `test` |

| `AVATAR_FOLDER_ID` | ID de la carpeta de Drive del paso 6b (real) | ID de la carpeta de pruebas |

La API usa `OAUTH_CLIENT_ID` para comprobar que el *ID token* es de esta web, y `ENVIRONMENT` para avisar en modo debug.

### 6b. Carpeta de Drive para las imágenes de perfil

1. En el Drive de la cuenta de la liga crea **dos carpetas**: una para el entorno real (por ejemplo `HEAT imágenes`) y otra para pruebas (`HEAT imágenes (pruebas)`). No hace falta compartirlas: la API comparte cada imagen por enlace al subirla.
2. Abre cada carpeta y copia su **ID**: es el último trozo de la URL (`https://drive.google.com/drive/folders/<ID>`).
3. Guarda cada ID en la propiedad `AVATAR_FOLDER_ID` del script del entorno correspondiente (tabla anterior).

Sin esta propiedad, subir una imagen de perfil responde "Falta configurar la carpeta de imágenes".

## 7. Instalar `clasp` (para que yo pueda subir el código)

En una terminal, con Node instalado:

```bash
npm install -g @google/clasp
```

```bash
clasp login
```

`clasp login` abre el navegador: inicia sesión con la **cuenta de la liga** y acepta (es la propietaria de los scripts). Las credenciales se quedan en tu máquina (`~/.clasprc.json`).

## 8. Subir la API y publicarla como Web App

El script de cada *spreadsheet* solo tiene `setup.gs`. Primero se sube el código de la API (8a) y después se publica (8b). Si publicas antes de subirlo, la URL no responderá a la API.

### 8a. Subir el código de la API

1. Copia el **ID de secuencia de comandos** de cada script: Apps Script → ⚙ Configuración del proyecto.
2. Con `clasp login` hecho (paso 7), desde la raíz del repo, apunta `.clasp.json` al script de **pruebas** (primero el de pruebas):

```bash
echo '{"scriptId":"<ID-del-script-de-pruebas>","rootDir":"backend/dist"}' > .clasp.json
```

3. Compila y sube:

```bash
npm run push:backend
```

4. Repite con el ID del script **real**. `.clasp.json` está en `.gitignore`.

Cada `push` sustituye el contenido del script (incluido `setup.gs`, que ya no hace falta: las pestañas se quedan en la hoja).

### 8b. Publicar como Web App

En el editor de Apps Script de **cada** *spreadsheet*, con la cuenta de la liga y después de 8a:

1. **Implementar → Nueva implementación → Tipo: Aplicación web**.
2. Ejecutar como: **Yo** (la cuenta de la liga). Quién tiene acceso: **Cualquier usuario**.
3. La primera vez que se vuelva a desplegar con la función de imágenes, Apps Script pedirá **permiso de Drive**: acéptalo (Revisar permisos → tu cuenta → Permitir).
4. Copia la **URL de la aplicación web** (termina en `/exec`).
5. Si más tarde vuelves a subir código con `push:backend`, hay que crear una **nueva versión** en **Implementar → Administrar implementaciones → Editar → Nueva versión**; la URL no cambia.

"Cualquier usuario" es necesario para que la web pública lea sin iniciar sesión; la API filtra los datos privados y comprueba la identidad en cada escritura.

### Valores que necesito

| Valor | Dónde está | ¿Secreto? |
|---|---|---|
| ID del script real | Apps Script → ⚙ Configuración del proyecto → ID | No |
| ID del script de pruebas | Ídem, en el de pruebas | No |
| ID de cliente OAuth | Paso 5 | No |
| URL de la Web App real | Paso 8 (más adelante) | No, pero no la difundas |
| URL de la Web App de pruebas | Paso 8 (más adelante) | No, pero no la difundas |
| ID de la carpeta de imágenes real | Paso 6b | No |
| ID de la carpeta de imágenes de pruebas | Paso 6b | No |
| Usuario de GitHub | — | No |

Ninguno es una contraseña: me los puedes pegar en el chat. **No me pases** `~/.clasprc.json` ni ninguna contraseña.

## 9. GitHub Pages

1. Crea el repo `Heat-Tournament-Manager` en GitHub (si no existe) y sube el primer *commit*.
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions → Variables** y añade:

| Variable | Valor |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | ID de cliente OAuth |
| `VITE_API_URL` | URL de la Web App real |
| `VITE_API_URL_TEST` | URL de la Web App de pruebas |

El *workflow* de despliegue lo añado yo con el código del *frontend*.
