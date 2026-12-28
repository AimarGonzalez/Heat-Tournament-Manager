# HEAT Tournament Manager: tareas

## Documentación

- [x] Rehacer `DATA_MODEL.md` con el modelo nuevo: temporadas, campeonatos, fechas, carreras, mesas, resultados, cartas con histórico y validaciones. Sustituir `Tournaments` y `Events`.
- [x] Revisar `ARCHITECTURE.md`: reglas de escritura de la API (resultados, cartas, validaciones, cierre de campeonato), concurrencia con varios jugadores escribiendo y modo debug solo para admins.
- [x] Redactar `SETUP.md`: crear el spreadsheet y la hoja de pruebas, el *OAuth client ID*, publicar Apps Script y configurar GitHub Pages.

## Setup

- [x] Hacer el primer *commit* en el repo `Heat-Tournament-Manager`: `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `TASKS.md`, `USER_STORIES.md`, `SETUP.md`, `apps-script/setup.gs`.
- [x] Copiar el código base de `Heat-GP-Bertran` al repo nuevo y decidir qué se reutiliza del aspecto visual (`VIS-01`).
- [x] Crear el spreadsheet real y el de pruebas en la cuenta de la liga ([SETUP.md](SETUP.md) paso 1.1).
- [ ] En las hojas nuevas: pestañas con `setupSpreadsheet`, `Admins` y `Seasons` ([SETUP.md](SETUP.md) pasos 1.2–1.7 y 2).
- [x] Activar la API de Apps Script e instalar `clasp` con la cuenta de la liga ([SETUP.md](SETUP.md) pasos 4 y 7).
- [ ] Configurar las propiedades de los scripts nuevos ([SETUP.md](SETUP.md) paso 6).
- [ ] Crear una carpeta de Drive por entorno para las imágenes de perfil y poner su ID en la propiedad `AVATAR_FOLDER_ID` ([SETUP.md](SETUP.md) paso 6b).
- [ ] Publicar Apps Script como Web App cuando haya código de API ([SETUP.md](SETUP.md) paso 8).
- [x] Crear el proyecto `heat-tournament-manager` en Google Cloud y publicar la pantalla de consentimiento de OAuth, externa y en producción ([SETUP.md](SETUP.md) paso 5, puntos 1 y 2).
- [x] Crear el *OAuth client ID* y guardarlo en `.env` y en la variable de GitHub `VITE_GOOGLE_CLIENT_ID` ([SETUP.md](SETUP.md) paso 5, puntos 3 y 4).
- [ ] Pantalla de consentimiento: correo de soporte de la liga, URL de privacidad y términos, y publicar la app ([SETUP.md](SETUP.md) paso 5, punto 2).
- [ ] Configurar GitHub Pages y sus variables ([SETUP.md](SETUP.md) paso 9). Hasta que existan las variables, el despliegue publica la demo en modo *mock*.
- [ ] Subir el *backend* a los scripts nuevos con `npm run push:backend:test` y `npm run push:backend:prod` ([SETUP.md](SETUP.md) paso 8a), publicar los Web App (8b), poner `VITE_API_URL` y `VITE_API_URL_TEST` y probar de punta a punta con Google real.

## Desarrollo

Ver [USER_STORIES.md](USER_STORIES.md): historias por *release* (R1 inscripción → R4 historial), con prioridad y dependencias.

### Estado de la Home (R7)

- [x] US-33 y US-44: panel de desarrollador con escenarios, entrada en modo mock, aviso de bienvenida y modo debug siempre disponible en mock.
- [x] Barra de acciones inferior: "Inscribirse" como acción principal; "Iniciar campeonato" solo para admins, con el número de carreras en un modal (1 a 20).
- [x] Inscripción y su confirmación como modales sobre la Home; ya inscrito, la barra muestra "Pago pendiente · 2 €" (amarillo) o "Pagado".
- [ ] US-39: acciones de los demás estados ("Iniciar carrera", día de carrera).
- [ ] US-34 y US-35: campeonato visible y estado de la Home derivado de él (decisiones abiertas al final de R7).
- [ ] US-36, US-37, US-38: sin campeonato (QR de WhatsApp), próximo campeonato completo y próxima carrera.
- [ ] US-40, US-41, US-42: día de carrera, selección de mesa y cartas por jugador.
- [ ] US-43: resultado del campeonato.
