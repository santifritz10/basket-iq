# Sistema de ejercicios: de la Academia al entrenamiento

Última revisión: 28/11/2026. Rama `claude/project-thread-rngln8`.

## 1. Causas confirmadas

### Problema visual del modal «Añadir al entrenamiento»
Reproducido en la app (Next) con la ficha de Crossover → Entrenar → «Zigzag de crossover entre conos».

- `css/styles.css` tenía `body.app-body > * { position: relative; z-index: 1; }` (para dejar el contenido por encima del fondo difuminado).
- Esa regla (especificidad body + clase + `*`) le ganaba a `.tb-modal { position: fixed }` de `css/tactical-board.css`.
- Todo diálogo agregado a `<body>` quedaba `position: relative`, **después** del contenedor de la app (alto 100dvh) y con `html, body { overflow: hidden }`: aparecía debajo del contenido, con el fondo negro tapando parte de la pantalla, y la tarjeta con scroll propio y los botones fuera de la vista.
- Afectaba a todos los diálogos agregados a `<body>`: añadir ejercicio, diálogos de la pizarra táctica, modal genérico de la app y el del Asistente IA.

### Problema de incorporación al entrenamiento
No era un fallo del guardado local en sí: con el modal visible, el bloque se guardaba. Las causas, verificadas con pruebas:

1. **Causa común con el problema visual**: el botón «Añadir» quedaba fuera de la pantalla (body sin scroll), así que en la práctica no se podía confirmar.
2. **Confirmación doble escondida**: si había una incompatibilidad (por ejemplo, el zigzag pide conos y el modal arrancaba con «Conos» sin marcar), el primer clic solo agregaba un aviso al final del formulario —fuera de la vista— y no guardaba.
3. **Sincronización entre dispositivos**: los entrenamientos no tenían `updated_at`. Al iniciar sesión en otro dispositivo con una copia vieja, la combinación por id (`mergeArrayDataById`) consideraba las dos versiones iguales y ganaba la copia local vieja, que después se subía y pisaba el bloque nuevo en la cuenta.
4. **Éxito sin confirmación**: el mensaje «Listo» aparecía antes de que la cuenta confirmara el guardado (la subida era en segundo plano y los errores solo iban a la consola).
5. Otros defectos encontrados en el camino: cada «Añadir» creaba además una copia de la pizarra en «Mis jugadas guardadas» (duplicados); las condiciones del entrenamiento se sobrescribían en silencio; un ejercicio con `hoops: 0` se trataba como si pidiera 1 aro; desde la biblioteca, «Ver ficha» buscaba el ejercicio solo por su id y con ids repetidos (`ej-penetrar-descargar`, `ej-deslizamientos`, `ej-atacar`) abría el contenido equivocado; los bloques del laboratorio táctico no tenían enlace para volver a la ficha.

## 2. Qué cambió

- **Diálogos** (`js/modal-kit.js`, `window.BasketModal`): un solo componente para diálogos sobre toda la app. Encabezado y botones fijos, cuerpo con scroll, fondo bloqueado y posición restaurada al cerrar, Escape, foco atrapado y devuelto al botón que lo abrió, hoja inferior en celular. La regla global de `styles.css` ahora excluye los diálogos (`:not(.tb-modal):not(.bl-modal):not([role="dialog"])`), lo que arregla también los demás diálogos sin tocar el z-index.
- **Guardado**: una sola función, `addExerciseBlockToTraining` (main.js), que usa la lista y el guardado del planificador (`getEntrenamientos` / `saveEntrenamientos`) y la función pura `BasketExercises.applyAddBlock`. Espera la confirmación de la cuenta (`persistDataTypeNow`) y devuelve `remote | local | offline | error`. Si la cuenta falla, el modal lo dice y ofrece «Reintentar sincronización»; si no se pudo guardar nada, conserva la selección para reintentar. Cada apertura del modal tiene un `opId`: el doble clic o el reintento no duplican; «Añadir otra vez» es una operación nueva a propósito.
- **`updated_at` en entrenamientos**: `saveEntrenamientos` marca los entrenamientos que cambiaron, así la sincronización sabe cuál es la versión nueva.
- **Modal simplificado**: entrenamiento, bloque, duración (con la duración total antes → después), variante, observaciones. Las condiciones (jugadores, espacio, aros, materiales) se leen del entrenamiento; solo se cambian con «Editar condiciones del entrenamiento», que aclara que se modifica el entrenamiento. Las incompatibilidades avisan pero no bloquean, y si hay una adaptación que las resuelve se ofrece.
- **Modelo canónico** (`js/exercises.js`): clave estable `<artículo>:<ejercicio>` (la misma que ya usaban los favoritos `ex:<clave>`), `find`, `variantList` (adaptaciones, variantes, progresiones, regresiones con clave `ad:|v:|p:|r:`), `visualLevel`, `provenance`, `inventory`. Los ejercicios siguen viviendo una sola vez dentro de su contenido educativo; se encuentran desde cada fundamento por `meta.fundamentos`.
- **Ficha individual** (`js/exercise-ficha.js`, ruta `ejercicio__<artículo>__<ejercicio>`): encabezado (fundamentos, otros conceptos, nivel, jugadores, duración, espacio, materiales, procedencia), visualización a la izquierda y pestañas a la derecha (Ejecución, Organización, Variantes, Correcciones, Evaluación, Fuentes; las vacías no se muestran), acciones Añadir / Guardar / Abrir en pizarra. En celular, una columna con las acciones fijas abajo.
- **Tarjetas clickeables** en la biblioteca y en Fundamentos: un enlace estirado cubre la tarjeta y los botones quedan por encima (sin elementos interactivos anidados; Enter abre la ficha). Al volver a la biblioteca se conservan filtros y posición.
- **Planificador**: el bloque guarda `academy_ref` (clave, variante, pizarra, versión del contenido) y un resumen breve como snapshot. Desde el bloque, «Ver ficha, pizarra y consignas» abre la ficha en modo consulta (ajustes de la sesión, qué sigue, volver al entrenamiento). Al editar el bloque se puede cambiar la variante, las observaciones y las consignas de la sesión; el original no cambia. El PDF dibuja la pizarra del ejercicio sin copiarla a «Jugadas».
- **Visualización**: se reutiliza el visor de la Academia (reproducir, pausar, reiniciar, paso adelante/atrás, puntos de progreso, velocidad, explicación sincronizada por fase). `boardFromSpec` ahora dibuja conos (`spec.cones` / `phase.cones`). Las variantes con pizarra propia se declaran en `ex.variantBoards`; las que no tienen, lo avisan.
- **Abrir en pizarra**: abre una copia editable; si el entrenador la guarda queda en «Mis jugadas guardadas» con la procedencia en la descripción. No se creó otra biblioteca.
- **Favoritos**: «Guardar» marca `ex:<clave>` en `learning_progress` (la misma marca en biblioteca, Fundamentos, contenidos y ficha). Guardar, crear una variante personal y añadir al entrenamiento son tres acciones distintas que ya no generan copias del ejercicio.

Sin SQL nuevo: todo usa `user_app_data` (`trainings`, `learning_progress`, `plays`) con las políticas RLS existentes.

## 3. Casos de validación

- **Zigzag de crossover entre conos**: secuencia de 9 pasos (organización, cada cono, salida, vuelta con la mano débil, rotación). Variantes con pizarra propia: «Terminar con bandeja» (la fila sale de media cancha hacia el aro) y la progresión nueva «Con oposición: un defensor pasivo entre los dos últimos conos». Las demás variantes avisan que muestran la organización original.
- **Uno contra uno en carril**: pizarra nueva de 4 pasos en cancha completa con carriles.
- Los demás casos pedidos ya tenían secuencias animadas y se validaron en la ficha: lanzamiento (Ronda de cinco lugares con descarga), finalización (Persecución desde media cancha), defensa individual y juego de pies (Penetrar, descargar y cerrar 2 contra 2), rebote (Tiro, búsqueda y bloqueo desde la zona), ataque colectivo (Penetrar y descargar con receptores), defensa colectiva (Zona espejo con cuatro pasadores).
- **Juego en el poste**: no hay ningún ejercicio de poste en Basket Lab todavía. Queda pendiente; no se inventó uno.

## 4. Inventario (39 ejercicios)

| | Cantidad |
|---|---|
| Ejercicios con identidad propia | 39 |
| Con ficha individual | 39 |
| Con explicación completa (objetivo, desarrollo, reglas) | 39 |
| Con organización | 39 |
| Con consignas y errores | 39 |
| Con criterios de evaluación | 39 |
| Con pizarra (estática o animada) | 32 |
| Con secuencia animada (nivel 2) | 32 |
| Con escenario interactivo (nivel 3) | 0 |
| Con variantes | 39 |
| Con alguna variante con pizarra propia | 1 (zigzag) |
| Con bibliografía citada | 34 |
| Completos (todo lo anterior + pizarra) | 32 |

Sin pizarra todavía (7): Bandeja paso a paso, Bandejas en dos filas, Tiro de recepción en parejas, Closeout a un cono, Closeout y uno contra uno, Inversión en dos pases contra la zona, 2 contra 1: pasar o seguir.

Los 71 conceptos de Fundamentos que todavía usan la página anterior (ventajas, desventajas, momentos) no tienen ejercicios estructurados: no se cuentan como ejercicios.

### Detalle por ejercicio

| Ejercicio | Contenido | Pizarra | Variantes (con pizarra) | Fuentes | Procedencia | Pendiente |
|---|---|---|---|---|---|---|
| Bandeja paso a paso | Bandeja | pendiente | 9 (0) | sí | Basket Lab + bibliografía | pizarra, visualización de variantes |
| Bandejas en dos filas | Bandeja | pendiente | 8 (0) | — | Original Basket Lab | pizarra, visualización de variantes |
| Persecución desde media cancha | Bandeja | animada | 8 (0) | — | Original Basket Lab | visualización de variantes |
| Tiro de recepción en parejas | Catch and shoot | pendiente | 8 (0) | — | Original Basket Lab | pizarra, visualización de variantes |
| Ronda de cinco lugares con descarga | Catch and shoot | animada | 8 (0) | — | Original Basket Lab | visualización de variantes |
| Closeout a un cono | Closeout | pendiente | 8 (0) | sí | Basket Lab + bibliografía | pizarra, visualización de variantes |
| Closeout y uno contra uno | Closeout | pendiente | 6 (0) | sí | Basket Lab + bibliografía | pizarra, visualización de variantes |
| Penetrar, descargar y cerrar (2 contra 2) | Closeout | animada | 6 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Zigzag de crossover entre conos | Crossover | animada | 11 (2) | sí | Basket Lab + bibliografía | — |
| Uno contra uno en carril | Crossover | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 2 contra 2 con cobertura señalada | Pick and roll | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 3 contra 3: pick and roll con la esquina ocupada | Pick and roll | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 4 contra 4: mostrar y recuperar | Pick and roll | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Girar, encauzar y doblar 2 contra 2 | Presión y salidas de presión | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 4 contra 4 con doble e interceptores | Presión y salidas de presión | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Salida de presión por áreas | Presión y salidas de presión | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Juego del rompecabezas | Spacing en ataque | animada | 10 (0) | sí | Bibliografía | visualización de variantes |
| Cinco abiertos con cortes y reemplazos | Spacing en ataque | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Penetrar y descargar con receptores | Spacing en ataque | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 2 contra 1 continuo con pregunta | Superioridades numéricas | animada | 11 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 3 contra 2 y 2 contra 1 de vuelta | Superioridades numéricas | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 4 contra 3 con trailer | Superioridades numéricas | animada | 11 (0) | — | Original Basket Lab | visualización de variantes |
| 5 contra 0 con reglas de movimiento | 5 Out | animada | 6 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 5 contra 5 en 5 Out con reglas | 5 Out | animada | 7 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 5 contra 5 contra 2-3 con puntos por acción | Ataque contra zona 2-3 | animada | 7 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Inversión en dos pases contra la zona | Ataque contra zona 2-3 | pendiente | 4 (0) | sí | Basket Lab + bibliografía | pizarra, visualización de variantes |
| Tiro y vuelta: 4 contra 4 con transición | Balance defensivo | animada | 7 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 2 contra 2 de pick and roll contra drop | Drop | animada | 7 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 2 contra 1: pasar o seguir | Creación y aprovechamiento de ventajas | pendiente | 6 (0) | sí | Basket Lab + bibliografía | pizarra, visualización de variantes |
| 3 contra 3: la ventaja viaja | Creación y aprovechamiento de ventajas | animada | 7 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Deslizamientos de la 1-3-1 contra seis pasadores | Defensa zonal 1-3-1 | animada | 11 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Trampa en la esquina y rotación detrás | Defensa zonal 1-3-1 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Atacar la 1-3-1: dos contra uno sobre el alero | Defensa zonal 1-3-1 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Zona espejo con cuatro pasadores | Defensa zonal 2-3 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| 4 contra 5 con línea de recogida | Defensa zonal 2-3 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Tiro, búsqueda y bloqueo desde la zona | Defensa zonal 2-3 | animada | 11 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Desplazamientos de la 3-2 con cinco pasadores | Defensa zonal 3-2 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Esquina, caída del lado débil y rebote | Defensa zonal 3-2 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |
| Atacar la 3-2 con dos bases y poste alto | Defensa zonal 3-2 | animada | 10 (0) | sí | Basket Lab + bibliografía | visualización de variantes |

## 5. Pendiente (fase 5)

- Pizarras de los 7 ejercicios sin visualización.
- Pizarras propias para variantes (hoy solo el zigzag tiene).
- Nivel 3 (escenarios interactivos): el simulador existe (`js/simulator.js`, contra zona 2-3) pero ningún ejercicio está ligado a un escenario propio; para enlazarlo, declarar `ex.simulator` y el escenario correspondiente.
- Ejercicios de juego en el poste.
- Modo ejecución de entrenamiento (pantalla de práctica paso a paso): no existe en el planificador. La ficha en modo consulta cubre «qué sigue, cuánto dura, cómo se organiza, qué corregir y cómo se ve»; un modo ejecución completo queda documentado como posibilidad.
- Duración objetivo de la sesión: el entrenamiento no tiene ese campo; hoy el modal muestra la duración total antes y después.
- Asistente IA: las fichas nuevas no están en el registro del asistente (`lib/server/assistant/academy-registry.js`); no se tocó.

## 6. Cómo probar

- `npm test` (pruebas unitarias, incluye `tests/exercises-system.test.mjs`).
- Flujo completo: Fundamentos → Crossover → Enseñar/Entrenar → «Añadir al entrenamiento»; biblioteca → tocar una tarjeta; planificador → «Ver ficha, pizarra y consignas».
