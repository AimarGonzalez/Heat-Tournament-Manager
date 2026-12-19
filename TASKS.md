# HEAT Tournament Manager: tareas

## Documentación

- [x] Rehacer `DATA_MODEL.md` con el modelo nuevo: temporadas, campeonatos, fechas, carreras, mesas, resultados, cartas con histórico y validaciones. Sustituir `Tournaments` y `Events`.
- [x] Revisar `ARCHITECTURE.md`: reglas de escritura de la API (resultados, cartas, validaciones, cierre de campeonato), concurrencia con varios jugadores escribiendo y modo debug solo para admins.
- [x] Redactar `SETUP.md`: crear el spreadsheet y la hoja de pruebas, el *OAuth client ID*, publicar Apps Script y configurar GitHub Pages.

## Setup

- [x] Hacer el primer *commit* en el repo `Heat-Tournament-Manager`: `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `TASKS.md`, `USER_STORIES.md`, `SETUP.md`, `apps-script/setup.gs`.
- [x] Copiar el código base de `Heat-GP-Bertran` al repo nuevo y decidir qué se reutiliza del aspecto visual (`VIS-01`).
- [ ] Crear el spreadsheet real y el de pruebas con las pestañas definidas ([SETUP.md](SETUP.md) pasos 1–3).
- [ ] Activar la API de Apps Script, configurar propiedades e instalar `clasp` ([SETUP.md](SETUP.md) pasos 4, 6 y 7).
- [ ] Crear una carpeta de Drive por entorno para las imágenes de perfil y poner su ID en la propiedad `AVATAR_FOLDER_ID` ([SETUP.md](SETUP.md) paso 6b).
- [ ] Publicar Apps Script como Web App cuando haya código de API ([SETUP.md](SETUP.md) paso 8).
- [ ] Crear el *OAuth client ID* en Google Cloud Console y autorizar el dominio de GitHub Pages ([SETUP.md](SETUP.md) paso 5).
- [ ] Configurar GitHub Pages y sus variables ([SETUP.md](SETUP.md) paso 9). Hasta que existan las variables, el despliegue publica la demo en modo *mock*.
- [ ] Subir el *backend* con `npm run push:backend` (necesita `.clasp.json` con el ID del script) y probar de punta a punta con Google real.

## Desarrollo

Ver [USER_STORIES.md](USER_STORIES.md): historias por *release* (R1 inscripción → R4 historial), con prioridad y dependencias.
