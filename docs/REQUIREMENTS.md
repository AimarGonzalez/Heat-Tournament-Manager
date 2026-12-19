# HEAT Tournament Manager: requisitos funcionales

Documentos relacionados: [ARCHITECTURE.md](ARCHITECTURE.md) (stack, decisiones técnicas, requisitos no funcionales) y [DATA_MODEL.md](DATA_MODEL.md) (modelo de datos). Estilo de código y tests en [CODE_STYLE.md](CODE_STYLE.md).

## 1. Objetivo

Plataforma web para organizar campeonatos: inscripción de participantes, seguimiento de pagos, perfiles con alias, mesas, resultados por carrera, sala de trofeos e historial. Los datos se guardan de forma remota y un admin puede editarlos a mano.

## 2. Glosario

- **Temporada**: periodo con nombre (por ejemplo "Temporada 2027") que agrupa campeonatos.
- **Campeonato**: competición dentro de una temporada. Tiene fechas y carreras. (Antes también llamado "torneo".)
- **Fecha**: día concreto de un campeonato, con horario, localización y circuito. Es un dato logístico.
- **Carrera**: unidad que otorga puntos según la posición.
- **Mesa**: grupo de jugadores que compiten entre sí.
- **Banquillo**: jugadores inscritos que aún no están en ninguna mesa.

## 3. Roles

- **Visitante**: ve la información pública del próximo campeonato, la clasificación y la sala de trofeos.
- **Participante**: visitante con sesión iniciada. Se inscribe, gestiona su perfil, introduce y valida resultados y cartas, y puede cerrar un campeonato con las validaciones necesarias.
- **Admin** (tú y colaboradores): gestiona jugadores, temporadas, campeonatos, inscripciones, pagos, categorías y mesas, y cierra campeonatos sin validaciones completas.

## 4. Requisitos por área

### 4.1 Acceso y perfil

- **ACC-01.** Los usuarios inician sesión con su cuenta de Google.
- **ACC-02.** Un usuario es admin si su email figura en la lista de admins; si no, es participante.
- **ACC-03.** Un participante puede definir y editar su alias en una página "Editar mi perfil". Solo puede modificar su propio perfil.
- **ACC-04.** La información privada de los jugadores (por ejemplo el email) nunca es visible para el público.
- **ACC-05.** (Baja prioridad) Un participante puede elegir una imagen de perfil en su página de perfil.

### 4.2 Jugadores

- **JUG-01.** Existe una base de datos persistente de los jugadores que han participado en algún campeonato.
- **JUG-02.** Un jugador se identifica de forma única entre campeonatos por su email de Google.
- **JUG-03.** Un admin puede ver y editar la información de cualquier jugador con facilidad.
- **JUG-04.** Mientras un jugador no defina alias, se muestra su nombre real.

### 4.3 Temporadas

- **TEM-01.** Un admin declara temporadas y les da un nombre (por ejemplo "Temporada 2027").
- **TEM-02.** En cada temporada se disputan múltiples campeonatos.
- **TEM-03.** La sala de trofeos se reinicia cada temporada; las temporadas anteriores se pueden consultar.

### 4.4 Campeonatos

- **CAMP-01.** Un admin puede crear y editar campeonatos.
- **CAMP-02.** Cada campeonato define: nombre, fechas, horarios, localizaciones, circuitos y gente apuntada.
- **CAMP-03.** Un campeonato tiene varias fechas, cada una con su horario, localización y circuito. Las fechas no afectan a la puntuación.
- **CAMP-04.** Un campeonato tiene varias carreras. No hay un número fijo: el admin define cuántas carreras tiene cada campeonato.
- **CAMP-05.** En cada fecha se juegan tantas carreras como sea posible.
- **CAMP-06.** Solo hay un campeonato activo a la vez; el resto son históricos.
- **CAMP-07.** Un admin inicia el campeonato cuando lo decide.
- **CAMP-08.** El campeonato se cierra a mano. Un jugador puede cerrarlo si se cumple CAMP-12 y la posición final de todas las carreras tiene al menos 2 validaciones cada una. Si no se cumple, hace falta un admin.
- **CAMP-12.** Para cerrar deben haberse terminado las carreras y estar completos los resultados: cada jugador de cada mesa tiene posición en todas las carreras definidas. Si no es así, se muestra un aviso, pero el admin puede forzar el cierre.
- **CAMP-09.** Al cerrar el campeonato se conceden los trofeos (TRO-02).
- **CAMP-10.** El admin puede editar los datos de un campeonato cerrado (por ejemplo corregir resultados). Los trofeos se recalculan con los datos editados.
- **CAMP-11.** Se mantiene un historial de campeonatos jugados, consultable.

### 4.5 Inscripción

- **INS-01.** Los jugadores se inscriben a un campeonato mediante un formulario de inscripción dentro de la propia web, con la sesión iniciada con Google.
- **INS-02.** La inscripción es al campeonato entero, no a fechas concretas.
- **INS-03.** Al terminar la inscripción, el jugador llega a una página donde ve cuánta gente está inscrita.
- **INS-04.** Un admin puede inscribir jugadores manualmente, sin que el jugador use el formulario.
- **INS-05.** Un admin puede modificar o eliminar una inscripción. Un participante no puede anular su propia inscripción.
- **INS-06.** La inscripción no tiene plazo de cierre.

### 4.6 Pagos

- **PAG-01.** Cada inscripción tiene un estado de pago (pagado o pendiente).
- **PAG-02.** El estado de pago lo marca el admin a mano. No hay conciliación automática.
- **PAG-03.** El estado de pago no es público: lo ven los admins.
- **PAG-04.** Cada jugador con sesión iniciada ve su propio estado de pago, y solo el suyo.

### 4.7 Categorías

- **CAT-01.** Cada jugador tiene una categoría. Las categorías están numeradas: la 1 es la más alta.
- **CAT-02.** Un jugador sin categoría asignada pertenece a la última categoría, la más baja.
- **CAT-03.** Un admin puede asignar una nueva categoría a un jugador en cualquier momento.
- **CAT-04.** Las categorías disponibles se editan en el spreadsheet.
- **CAT-05.** Hay un máximo de 2 categorías.

### 4.8 Mesas

- **MES-01.** Los jugadores inscritos que no están en ninguna mesa están en el banquillo. Al iniciar el campeonato todos están en el banquillo.
- **MES-02.** El admin decide cuántas mesas hay (X). Al cambiar el número de mesas, los jugadores ya asignados no cambian. Si desaparece una mesa con gente, esos jugadores vuelven al banquillo. Una mesa nueva aparece vacía.
- **MES-03.** Botón "Asignar por categoría": asigna los jugadores del banquillo a mesas según el número de mesas:
  - 1 mesa: todos a esa mesa.
  - 2 mesas: categoría 1 a la mesa 1, categoría 2 a la mesa 2.
  - 3 mesas: se reparte como con 2 mesas y la 3.ª queda vacía (la reparte el admin).
  - 4 mesas: cada categoría se reparte en 2 mesas (categoría 1 en las mesas 1 y 2, categoría 2 en las 3 y 4); los jugadores de la categoría se reparten al azar entre sus 2 mesas.
  - 5 mesas: se reparte como con 4 mesas y la 5.ª queda vacía.
- **MES-04.** Botón "Asignar aleatoriamente": reparte los jugadores del banquillo al azar entre las mesas, ignorando las categorías. No toca a quienes ya están en una mesa.
- **MES-05.** Botón "Vaciar mesas": devuelve todos los jugadores al banquillo.
- **MES-06.** El admin puede en cualquier momento pulsar un jugador para moverlo a otra mesa o al banquillo.
- **MES-07.** Todo reparto asigna a todos los jugadores a las mesas existentes.
- **MES-08.** Una mesa no tiene límite de jugadores.
- **MES-09.** Las mesas se mantienen durante todo el campeonato (todas las carreras) hasta que el admin las cambie.

### 4.9 Resultados

- **RES-01.** Cualquier jugador de una mesa puede rellenar los resultados (posiciones) de esa mesa en una carrera. No puede rellenar los de otras mesas.
- **RES-02.** Una carrera pasa a estar terminada automáticamente cuando se rellenan sus resultados.
- **RES-03.** Los puntos de cada jugador se calculan automáticamente a partir de su posición (PTS-01).
- **RES-04.** El resultado cuenta de inmediato. El admin puede corregir cualquier resultado cuando quiera.
- **RES-05.** Cualquier jugador de la mesa puede sobrescribir un resultado ya introducido; el último en guardar gana. Se registra quién lo cambió y cuándo para que el admin pueda revisarlo.

### 4.10 Cartas

- **CRT-01.** Cada jugador puede conservar hasta 3 cartas de mejora y N cartas de patrocinador (sin límite fijo).
- **CRT-02.** Las cartas que conserva cada jugador se editan como parte de los resultados de cada carrera.
- **CRT-04.** Las cartas disponibles (de mejora y de patrocinador) forman un catálogo que el admin define en el spreadsheet; el jugador elige de esa lista.
- **CRT-03.** Al final de cada carrera se guardan las cartas sobrantes de cada jugador. Se conserva el histórico: el registro de cada carrera no sobrescribe los anteriores.

### 4.11 Verificación de pares

- **VAL-01.** El resultado final (posición) de cada carrera y las cartas de cada jugador deben ser validados por otros jugadores de la misma mesa, no por quien los introdujo.
- **VAL-02.** Las validaciones son visibles: se ve quién validó cada dato.
- **VAL-03.** Una posición final de carrera está validada cuando tiene al menos 2 validaciones.
- **VAL-06.** Las cartas de un jugador en una carrera están validadas cuando tienen al menos 2 validaciones.
- **VAL-07.** Si un jugador cambia de mesa a mitad de campeonato, las validaciones de sus carreras anteriores las añade un admin desde el spreadsheet.
- **VAL-04.** Al editar un resultado o unas cartas ya validados, se borran sus validaciones y hay que validarlos de nuevo.
- **VAL-05.** Solo las validaciones de las posiciones finales condicionan el cierre del campeonato (CAMP-08); las cartas se validan, pero no lo bloquean.

### 4.12 Puntuación

- **PTS-01.** Cada carrera otorga puntos según la posición: 1.º 9, 2.º 6, 3.º 4, 4.º 3, 5.º 2, 6.º 1, 7.º y siguientes 0.
- **PTS-02.** Siempre se puntúa, también en el primer campeonato de la temporada.

### 4.13 Sala de trofeos

- **TRO-01.** Existe una sala de trofeos que muestra cuántos trofeos tiene cada jugador en la temporada: oro, plata y bronce.
- **TRO-02.** Los trofeos de un campeonato son para los 3 primeros de la clasificación del campeonato entero (oro, plata y bronce), sin distinguir mesas ni categorías.
- **TRO-03.** Los jugadores se ordenan por: más oros, luego más platas, luego más bronces, luego el resto.
- **TRO-04.** Los empates se desempatan por los puntos acumulados en toda la temporada.
- **TRO-05.** Si dos jugadores empatan a puntos en la clasificación de un campeonato, queda por delante el que terminó en mejor posición en la última carrera.

### 4.14 Página pública y bienvenida

- **PUB-01.** La página de bienvenida (Home) representa la temporada actual y muestra el estado del **campeonato visible**: los campeonatos tienen un orden y solo uno está marcado como visible (PUB-10). *Sustituye* la regla anterior de "fecha futura más cercana".
- **PUB-08.** Mientras hay un campeonato en juego, la bienvenida muestra ese campeonato con su clasificación y la información de la siguiente carrera: fecha, circuito y las cartas que tiene cada jugador.
- **PUB-09.** Cuando se han jugado todas las carreras del campeonato visible, la Home muestra su resultado final (podio y clasificación) hasta que el admin marque otro campeonato como visible.
- **PUB-02.** Muestra la información del campeonato: nombre, fechas, horarios, localizaciones y circuitos.
- **PUB-03.** Muestra una cuenta atrás hasta el inicio del campeonato.
- **PUB-04.** Muestra la lista de gente apuntada, con nombre real y alias, y una columna "Pagado": un admin ve el estado de todos; el resto solo ve el suyo. *Sustituye* la regla anterior "sin estado de pago".
- **PUB-05.** Incluye un botón "Inscribirse" que lleva al formulario de inscripción.
- **PUB-06.** La clasificación del campeonato se muestra en vivo mientras se juega.
- **PUB-07.** Toda la información pública es accesible sin iniciar sesión.
- **PUB-10.** Solo un campeonato puede estar marcado como visible a la vez; sin ninguno marcado, la Home está en "Sin campeonato".
- **PUB-11.** Estados de la Home: Sin campeonato → Próximo campeonato → Próxima carrera → Día de carrera → (Próxima carrera → Día de carrera)* → Resultado del campeonato.
- **PUB-12.** "Sin campeonato" muestra el mensaje "Estamos preparando el siguiente campeonato" y un QR del canal de WhatsApp (provisional, marcado "en construcción", hasta que exista el canal).
- **PUB-13.** "Próximo campeonato" muestra nombre, fechas, lugares, cuenta atrás, circuitos, un mensaje motivacional/informativo con recordatorio de la mecánica y la lista de inscritos (PUB-04).
- **PUB-14.** "Próxima carrera" muestra fecha, lugar, cuenta atrás y circuito.
- **PUB-15.** "Día de carrera" muestra el circuito, las mesas y el banquillo, y desde cada jugador se accede a sus cartas de mejora y de patrocinador.
- **PUB-16.** Las acciones de la Home (iniciar campeonato, iniciar carrera, repartir mesas, sortear posiciones, enviar resultado) viven en una barra inferior siempre visible; la acción principal de la página (en "Próximo campeonato", "Inscribirse") es la primera. Si convive con el panel de desarrollador, las opciones de debug quedan por debajo. Las acciones solo de admin no se muestran a quien no lo es (la barra admite mostrarlas con un símbolo de prohibido y un aviso, pero la Home no lo usa).

### 4.15 Administración

- **ADM-01.** Un admin edita los datos de jugadores, campeonatos, inscripciones y pagos de forma directa en una hoja de cálculo.
- **ADM-02.** Un admin puede dar acceso a un colaborador para ayudar a administrar sin compartir el código.

### 4.16 Aspecto visual

- **VIS-01.** El aspecto visual se inspira en el proyecto anterior (`Heat-GP-Bertran`).
- **VIS-02.** La aplicación es *mobile first*: todo es responsivo, pero se diseña y prioriza la usabilidad desde un teléfono (≈375 px de ancho): sin *scroll* horizontal, zonas táctiles de al menos 44 px, acciones principales al alcance del pulgar y respeto de las zonas seguras del dispositivo. Pantallas más grandes amplían el diseño, no lo cambian.

### 4.17 Modo debug

- **DBG-01.** Existe una vista de debug para simular campeonatos ficticios con jugadores ficticios.
- **DBG-02.** El modo debug usa una base de datos de pruebas separada de la real, y nunca modifica datos reales.
- **DBG-03.** Con la API real solo los admins acceden al modo debug. En modo *mock* el interruptor está siempre disponible, con o sin sesión.

## 5. Decisiones de producto abiertas

Ninguna por ahora.

## 6. Fuera de alcance (por ahora)

- Cobro online integrado.
- Generación automática de emparejamientos.
- Notificaciones automáticas por email.
