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

Requisito previo: tareas de *Setup* de [TASKS.md](TASKS.md) (*spreadsheets*, Apps Script, *OAuth client ID*, código base).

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

Requisitos: ACC-05. Pendiente: decisión técnica de dónde se almacena ([ARCHITECTURE.md](ARCHITECTURE.md) §5).
