# HEAT Tournament Manager: estilo de código y forma de trabajo

Arquitectura en [ARCHITECTURE.md](ARCHITECTURE.md). Historias y tareas en [USER_STORIES.md](USER_STORIES.md).

## 1. Flujo de trabajo por tarea

1. **Planificar:** el plan se escribe en la historia o tarea de `USER_STORIES.md` antes de empezar (`Estado: en curso`).
2. **Implementar:** un subagente implementa el plan, con sus tests.
3. **Revisar:** otro subagente, distinto del que implementó, revisa el cambio contra el plan, este documento y los requisitos citados. Los problemas encontrados se corrigen y se vuelven a revisar.
4. **Cerrar:** con la revisión en verde y todos los tests pasando, la tarea pasa a `Estado: hecha` y se hace *commit*.

El trabajo independiente (carpetas distintas, sin dependencias entre sí) se puede hacer en paralelo.

## 2. Tests

- **Toda tarea incluye tests** que demuestran que cumple su plan y los requisitos que cita. Una tarea sin tests no está terminada.
- **Regresiones:** la suite completa (`npm test`) se ejecuta en cada *push* y PR (CI). Ningún cambio se da por bueno si rompe un test existente.
- **Bugs:** antes de corregir un bug se escribe un test que lo reproduce y falla; la corrección lo hace pasar y queda como test de regresión.
- **Qué se prueba:**
  - Reglas de negocio (`shared/domain`): tests unitarios exhaustivos, incluidos casos límite (empates, mesas vacías, 0 jugadores).
  - Backend: cada acción de la API contra un `TableStore` en memoria, incluidos permisos y que no se filtran datos privados.
  - *Frontend*: comportamiento visible con Testing Library contra el `MockApiClient`, no detalles de implementación.
- Los tests son deterministas: nada de fecha actual ni azar sin inyectar (reloj y generador aleatorio se pasan como parámetro).
- El nombre del test describe el comportamiento (`gives the tie to the player with better last-race position`).

## 3. Separación de lógica y datos

- **Las reglas de negocio no tocan los datos directamente.** Reciben datos como parámetros y devuelven resultados; no leen el *spreadsheet*, la red, el reloj ni el almacenamiento.
- **El acceso a datos no contiene reglas.** `TableStore` y los clientes de API solo leen y escriben; no deciden puntos, permisos ni estados.
- **Los servicios orquestan:** leen datos, llaman a las reglas puras y escriben el resultado. Es la única capa que mezcla ambas cosas.
- **La vista no contiene reglas:** los componentes muestran lo que les da la API o las funciones de `shared/domain`.
- Los datos derivados (puntos, clasificaciones, trofeos) se calculan; no se guardan.
- Cada módulo es dueño de sus datos; otro módulo los usa solo a través de su servicio (RNF-07).

## 4. Estilo funcional

Se prefiere programación funcional:

- **Funciones puras** siempre que se pueda: mismo resultado para los mismos parámetros, sin efectos secundarios.
- **Inmutabilidad:** no mutar parámetros ni estado compartido. Devolver objetos y arrays nuevos (`map`, `filter`, `reduce`, *spread*). `const` por defecto; `let` solo si no hay alternativa clara.
- **Efectos en los bordes:** la E/S (Sheets, red, `localStorage`, reloj, azar) vive en capas finas en los extremos; el centro es puro.
- **Composición** de funciones pequeñas en vez de clases con estado. Sin clases salvo para implementar una interfaz con estado inevitable (por ejemplo un cliente HTTP).
- **Datos explícitos:** tipos `readonly`, uniones discriminadas para estados (`{ ok: true, data } | { ok: false, error }`) en vez de excepciones para errores esperados.
- **React:** componentes funcionales y *hooks*; estado derivado calculado en el *render*, no duplicado en `useState`.

## 5. Convenciones generales

- TypeScript estricto (`strict: true`), sin `any`.
- Nombres en inglés en el código; documentos y textos de la interfaz en castellano.
- Comentarios solo para explicar un *porqué* no evidente; nada de comentarios que repitan el código.
- Ficheros pequeños y con una responsabilidad; un módulo por área funcional en `shared/domain`, `backend/src` y `src/modules`.
- **Fórmulas de hoja (`apps-script/setup.gs`):** las validaciones y reglas de formato condicional usan el separador de la configuración regional española, `;` (`COUNTIF(A:A;A2)`); con coma Google rechaza la fórmula. Vale igual para `setFormula`: todas las fórmulas de la hoja (validaciones, formatos condicionales y `setFormula`) usan `;`.
