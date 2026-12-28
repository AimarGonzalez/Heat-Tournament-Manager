# HEAT Tournament Manager

Web para gestionar los campeonatos de HEAT: inscripción, mesas, resultados, validación y trofeos. *Frontend* en React (GitHub Pages) y *backend* en Google Apps Script sobre Google Sheets.

## Arrancar

```
npm install
npm run dev
```

Sin configuración arranca en modo *mock* (datos ficticios en memoria, sin *backend*). Copia `.env.example` a `.env` para cambiarlo.

Otros comandos: `npm test`, `npm run lint`, `npm run build`, `npm run build:backend`, `npm run push:backend:test` y `npm run push:backend:prod` (clasp; ver [SETUP.md](docs/SETUP.md)).

## Local y publicado

- **Local** (`npm run dev`): http://localhost:5173/Heat-Tournament-Manager/. Solo la ves tú, mientras el comando está en marcha. No publica nada.
- **Publicado**: cada *push* a `main` despliega en GitHub Pages: https://aimargonzalez.github.io/Heat-Tournament-Manager/. Lo hace `.github/workflows/deploy.yml`.
- **Modo de la web publicada**: sale en modo *mock* hasta que se configure la variable `VITE_API_URL` en GitHub (ver [SETUP.md](docs/SETUP.md) paso 9).

## Documentos

- [REQUIREMENTS.md](docs/REQUIREMENTS.md): requisitos
- [ARCHITECTURE.md](docs/ARCHITECTURE.md): arquitectura
- [DATA_MODEL.md](docs/DATA_MODEL.md): modelo de datos
- [SETUP.md](docs/SETUP.md): puesta en marcha de Google
- [CODE_STYLE.md](docs/CODE_STYLE.md): estilo y forma de trabajo
- [USER_STORIES.md](docs/USER_STORIES.md): historias y tareas
