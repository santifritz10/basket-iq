# Training Lab · Planificación de entrenamientos

Hoja de ruta e informe de la primera intervención (fases 0 a 3). Training Lab **reemplaza la interfaz** del planificador anterior pero **conserva sus datos**: no hay un segundo planificador, ni otra biblioteca, ni otro motor de pizarra.

Rama: `claude/project-thread-thctc2` · Estado: PR abierto, sin merge ni deploy.

---

## 1. Visión

Que el entrenador arme una sesión real en pocos minutos y que sirva en la cancha. El flujo es:

1. Elegir o crear un entrenamiento.
2. Ordenarlo en bloques.
3. Llenarlo con ejercicios reales de la Academia, filtrados por las condiciones de ese día (jugadores, espacio, aros, materiales).
4. Ver la cronología.
5. Exportarlo.

Todo lo determinista (duraciones, horarios, compatibilidad, búsqueda) se calcula sin IA.

## 2. Estado inicial (auditoría, fase 0)

| Tema | Encontrado | Qué se hizo |
| --- | --- | --- |
| Almacenamiento | Un blob JSON por usuario en `user_app_data` (`data_type = "trainings"`, RLS por usuario) + copia local `basketLab_entrenamientos__<userId>` | Se mantiene. Campos nuevos aditivos dentro del blob |
| Borrado | Al borrar en un dispositivo, otro dispositivo podía "resucitar" el entrenamiento al sincronizar | Marca de borrado `{ id, deleted, deleted_at, updated_at }` que se conserva en la fusión |
| Fechas | `new Date("YYYY-MM-DD")` se leía en UTC: en Argentina la lista y el PDF mostraban el día anterior | Fechas locales (`parseLocalDate`, `localKey`), arreglado también en el PDF |
| Guardado | Se subía el blob entero: podía pisar cambios hechos en otro dispositivo | Antes de subir se lee la copia de la cuenta y se fusiona (`mergeForSave`) y, si el mismo entrenamiento cambió después de abrirlo, se avisa del conflicto |
| Editor | Lista plana de bloques por tipo, modal por bloque, sin duración objetivo, sin horarios, sin estado | Reemplazado por el editor de Training Lab |
| PDF | Funcionaba (`buildEntrenamientoPrintHtml`) | Se conserva la misma función y el mismo formato, agrupado por bloques y con cronología. Los entrenamientos anteriores siguen exportando igual (verificado) |
| Biblioteca | Canónica: `BasketExercises.collect(BasketAcademy.list())`, 210 ejercicios | Training Lab la usa directamente (no copia datos) |

## 3. Arquitectura

```
js/training-lab-core.js   Lógica pura (sin DOM): modelo, secciones, cronología, fechas, filtros,
                          fusión/conflictos, índice y búsqueda de la biblioteca. Se testea en Node.
js/training-lab.js        Interfaz: inicio, Mis entrenamientos, modal de nuevo, editor (biblioteca,
                          sesión, detalle). Recibe un "host" de main.js (guardar, sincronizar, imprimir).
css/training-lab.css      Estilos con prefijo .trl (no toca estilos globales).
js/main.js                Rutas (planificacion, trlab_lista, trlab_editor__<id>), host, guardado local
                          + remoto con fusión, PDF.
js/exercises.js           applyAddBlock respeta los bloques (secciones) del entrenamiento; el modal
                          «Añadir al entrenamiento» de la Academia deja elegir el bloque.
```

Reutilizado sin duplicar:
- `BasketExercises`: catálogo, `buildBlock`, `checkCompatibility`, `describeConditions`.
- `BasketExerciseFicha.render`: la ficha del ejercicio en el panel de detalle.
- `BasketAcademy.mountViewer`: pizarra y simulación.
- `BasketFundCatalog` y `BasketTacticalCatalog`: áreas, conceptos, alias en inglés.
- `BasketModal`.
- La miniatura de la pizarra (`renderBoardThumb`).

### Modelo de datos (aditivo, dentro del blob `trainings`)

Los campos que ya existían (`id, nombre, fecha, categoria, ciclo_id, notas_generales, condiciones, bloques[]`) siguen igual.

Campos nuevos (todos opcionales):

| Campo | Uso |
| --- | --- |
| `estado` | borrador · preparado · en_curso · realizado · cancelado (sin valor = "Sin estado") |
| `hora`, `lugar`, `duracion_objetivo` | Datos de la sesión |
| `objetivos { principal, secundarios[], contenidos[], reforzar[] }` | Objetivos |
| `contexto { nivel, momento, trabajado, necesidades }` | Contexto |
| `secciones[] { id, nombre, tipo, color, colapsada }` | Bloques del entrenador, en orden |
| `bloques[].seccion_id` | Bloque al que pertenece la actividad |
| `bloques[].observaciones`, `consignas_propias`, `procedencia` | Ajustes de la actividad. `procedencia` vale `academia`, `propia` o `pausa` |
| `archivado_at`, `updated_at`, `created_at` | Archivo y sincronización |
| Marca de borrado `{ id, deleted, deleted_at, updated_at }` | Borrado que no se revierte entre dispositivos |

Compatibilidad hacia atrás: un entrenamiento sin `secciones` se muestra agrupando las actividades consecutivas del mismo `tipo_bloque`. No se escribe nada hasta que el entrenador lo edita. `bloques[].orden` sigue siendo el orden global de ejecución, así que el código anterior y el PDF lo leen bien.

### Migraciones SQL

- Fases 0–3: **ninguna**. Todo vive en el blob JSON existente.
- Fase 4: **`docs/sql/017-training-templates.sql`** (aditiva). Solo agrega `training_templates` a la restricción CHECK de `user_app_data.data_type`; no crea tablas, no cambia RLS ni toca filas. Verificación y reversión en `017-training-templates-verificacion.sql` y `017-training-templates-rollback.sql`. Copia en `/mnt/project-files/training-lab/sql/`.
  - **Mientras no se ejecute:** las plantillas funcionan igual pero se guardan solo en el dispositivo. La pantalla Plantillas lo avisa. Los entrenamientos no se ven afectados.
  - Cómo aplicarla: Supabase → SQL Editor → pegar `017-training-templates.sql` → Run → correr la verificación (tiene que dar `incluye_plantillas = true`, `restricciones = 1`).

### Plantillas (fase 4)

Las plantillas viven en un tipo de dato propio (`training_templates`, clave local `basketLab_trainingTemplates`) y no dentro de `trainings`. Así el asistente, el plan del jugador y el PDF no confunden una plantilla con una sesión real. Tienen la misma forma que un entrenamiento más `es_plantilla: true`, `tipo_plantilla` (`completa`, `estructura` o `ejercicios`), `descripcion` y `origen`; no tienen fecha, horario ni estado. Un entrenamiento creado desde una plantilla guarda `plantilla_origen { id, nombre }`. Las actividades conservan su referencia a la Academia (pizarra incluida): no se copia el catálogo.

## 4. Qué quedó hecho

### Fase 1 · Identidad y navegación
- Portada "Training Lab · Planificación de entrenamientos". El logo no cambió.
- Indicadores reales calculados de los datos guardados: entrenamientos y minutos de esta semana (lunes a domingo, hora local), equipos activos en 30 días, borradores y próximo entrenamiento.
- Próximos entrenamientos y accesos rápidos: biblioteca, favoritos, Mis entrenamientos, asistente y editados recientemente.
- Navegación interna: Inicio, Mis entrenamientos y Biblioteca. En el menú lateral, el ítem se llama "Training Lab".
- Mis entrenamientos:
  - Búsqueda y filtros por período, categoría, estado, tema y orden.
  - Vista de tarjetas o filas, de a 24.
  - Acciones: PDF, duplicar, archivar/desarchivar y borrar con confirmación.
- Nuevo entrenamiento: desde cero, desde la Academia o copiando uno anterior. Tiene fecha, horario, categoría, duración objetivo (90 por defecto) y estructura inicial.

### Fase 2 · Editor por bloques
- Bloques con nombre, color, colapsar, duplicar, mover y borrar (con deshacer). Hay 8 tipos predefinidos y bloque en blanco.
- Tarjetas compactas con miniatura de pizarra, área, nivel, jugadores, horario, minutos editables (−/+) y menú.
- Cronología: barra por bloque con horarios `00:00–00:20`, total contra objetivo, minutos disponibles y aviso si se pasa.
- Arrastrar y soltar actividades y bloques. Alternativas sin arrastre: flechas del teclado en el asa, "Subir/Bajar" en el menú y "Mover a…".
- Actividad propia (con jugadas guardadas de "Mi libro de juego") y pausa.
- Panel de detalle con los ajustes de esta sesión (minutos, bloque, variante, observaciones, consignas). La ficha de la Academia, la pizarra y la simulación no se modifican.
- Guardado:
  - Local inmediato y en la cuenta con espera de 1,2 s.
  - Estados reales: sin cambios, cambios sin guardar, guardando, guardado, guardado en este dispositivo, sin conexión, error con "Reintentar" y conflicto con "Resolver".
  - Conflicto: usar la otra versión, guardar la mía como copia, o mantener la mía.
  - `Ctrl/Cmd + S` guarda. Al salir del editor se guarda lo pendiente.
- Distribución según el ancho real del editor (no del navegador):
  - Desde 1300 px: tres columnas.
  - Desde 880 px: biblioteca y sesión, con el detalle como panel superpuesto.
  - Menos de 880 px: pestañas Biblioteca, Sesión y Detalle.

### Fase 3 · Biblioteca integrada
- Los 210 ejercicios del catálogo canónico, agrupados por las áreas de Fundamentos y de Tactical Lab.
- Búsqueda con alias y sinónimos español/inglés (bloqueo directo ↔ pick and roll, dominio del balón ↔ ball handling, juego reducido ↔ 2c2/3c3, etc.).
- Relevancia determinista: primero el fundamento o concepto exacto, después el nombre, con palabra completa.
- Filtros:
  - Favoritos (los mismos ★ de la biblioteca) y recientes (de tus entrenamientos).
  - Con pizarra y compatibles con las condiciones de la sesión.
  - Nivel, duración, jugadores, oposición, tipo y etapa.
- Compatibilidad determinista con `checkCompatibility`: compatible, hay adaptación compatible, requiere adaptación, o insuficiente. En el detalle se puede aplicar la adaptación.
- Añadido rápido al bloque elegido, con bloqueo de doble clic y "Deshacer". Añadido personalizado con variante, minutos y observaciones.
- Sugerencia: reutilizar las condiciones del último entrenamiento de la misma categoría.

### Fase 4 · Organización
- **Navegación:** Inicio, Calendario, Mis entrenamientos, Plantillas, Historial y Biblioteca.
- **Calendario:**
  - Vistas mes, semana y agenda (4 semanas), con anterior/siguiente y "Hoy". Semanas de lunes a domingo, fechas locales (sin corrimientos por UTC).
  - Filtros por equipo/categoría y estado.
  - Cada evento muestra horario, nombre, equipo, duración y estado. El color es por categoría pero nunca es la única señal: el texto siempre está, y en celular las barras de color llevan texto para lectores de pantalla.
  - "+" en cada día crea un entrenamiento con esa fecha.
  - Reprogramar arrastrando a otro día (con "Deshacer") o, sin arrastre, con "Cambiar fecha" en el menú del evento (semana y agenda).
- **Duplicar en otra fecha:** desde Mis entrenamientos, el calendario o el editor. La copia queda como borrador con la misma hora y actividades.
- **Plantillas:**
  - Crear desde cero, o "Guardar como plantilla" desde un entrenamiento (sesión completa, solo estructura de bloques, o conjunto de ejercicios).
  - Buscar y filtrar por tipo y categoría. Editar (con el mismo editor, sin fecha ni estado), duplicar, vista previa y eliminar con confirmación.
  - "Usar" crea un entrenamiento nuevo en borrador; la plantilla no cambia (probado).
  - **No se incluyen plantillas "originales de Basket Lab":** el pedido las permite solo si están bien fundamentadas, y no hay hoy una base desarrollada para eso. Ninguna plantilla se presenta como universal.
- **Historial básico:**
  - Sesiones con fecha pasada o marcadas como realizadas, de la más nueva a la más vieja. Filtros por período, equipo y contenido de la Academia.
  - Muestra minutos **planificados**. Duración real: "sin registrar". Evaluación: "No evaluado". No se inventa ningún dato: ambas cosas llegan con el modo cancha (fase 6).
  - Resumen: sesiones, minutos planificados, frecuencia semanal y minutos por área de la Academia. Las sesiones canceladas se listan pero no se cuentan.
- **Continuidad:** en el editor, la sesión anterior y la siguiente de la misma categoría (sin canceladas ni archivadas), con su objetivo, para abrirlas con un clic.

### Fase 5 · Descargar (PDF)
- **Nombre:** los botones y menús dicen **"Descargar"** en vez de "PDF": Training Lab, la pizarra táctica (antes "Exportar PDF"), "Mi libro de juego" (antes "PDF") e informes de jugadores (antes "Imprimir / PDF" e "Imprimir o guardar como PDF"). Solo quedan las indicaciones que nombran la opción del navegador «Guardar como PDF».
- **Cómo funciona:** sigue siendo el exportador de siempre (documento HTML + diálogo de impresión del navegador → "Guardar como PDF"). No se agregó ninguna librería ni servicio. El armado se movió a `js/training-pdf.js` (función pura, con tests) y `main.js` le pasa pizarras, jugadas, logo y fechas.
- **Diálogo "Descargar entrenamiento":** elegir formato, qué incluir, y "Vista previa" o "Descargar". Recuerda la última elección en ese navegador. "Vista previa" (topbar y menús) abre directo el último formato, con su propio botón Descargar.
- **Formatos:**
  - **Entrenamiento completo** (principal): información general, objetivos, condiciones y materiales, cronología, cada ejercicio con objetivo, organización, desarrollo, reglas, consignas, materiales, variante elegida, otras variantes, errores frecuentes y cómo intervenir, qué observar, observaciones, pizarras (hasta 4 fotogramas + la secuencia completa en texto) y fuente.
  - **Resumen de cancha:** tabla por bloque con horario, ejercicio, hasta 3 consignas principales (las propias de la sesión o las de la ficha) y minutos. Con pizarras: la pizarra inicial chica. 1–2 hojas para 90 min.
  - **Informe técnico:** planificación, objetivos, distribución metodológica (minutos y % por bloque y por área de la Academia; Academia vs. propias vs. pausas), contenidos trabajados, observaciones. **Duración real: "Sin registrar"**, **evaluación posterior y aspectos a retomar: "Pendiente"** (no hay datos todavía; llegan con el modo cancha).
- **Opciones (todas cambian el documento):** pizarras, correcciones, otras variantes, observaciones personales y análisis. Se muestran solo las que aplican a cada formato; "Pizarras" se deshabilita si el entrenamiento no tiene. No hay opción "evaluación posterior" porque todavía no existe ese dato.
- **Diseño A4:** logo oficial (PNG incrustado, el mismo de los correos), naranja sobre fondo blanco, sin fondos oscuros, encabezado de ejercicio que no queda solo al final de la hoja, fotogramas que no se cortan, numeración "Página X de Y" y nombre del entrenamiento al pie (márgenes de página de Chrome/Edge; Safari y Firefox no los muestran y queda el pie de documento al final).
- La variante elegida usa su pizarra propia cuando la tiene (la misma lógica de antes).

### Fase 6 · Modo cancha y evaluación posterior
- **Entrada:** botón "Modo cancha" en el editor y en los menús de Mis entrenamientos, calendario y editor (ruta `trlab_cancha__<id>`). "Evaluar sesión" en el editor, la lista y el historial.
- **Pantalla (pensada para el celular):** encabezado con nombre, equipo, ejercicios hechos (n de N, con barra) y tiempo de la sesión. Un ejercicio por vez: bloque, nombre, cronómetro grande "de X min" con lo que queda o lo que se pasó, objetivo, hasta 3 consignas (las propias primero), organización, a corregir (errores → corrección de la ficha), observaciones propias, pizarra (paso inicial, con "Ver los N pasos") y "Ver ficha completa y simulación". Abajo: el ejercicio siguiente con sus minutos y materiales, la lista de todos los ejercicios (para saltar a cualquiera) y "Terminar sesión".
- **Controles:** Iniciar, Pausar, Reanudar, Reiniciar, −1/+1 min, Anterior, Siguiente, Hecho (pasa al siguiente pendiente), Omitir y Deshacer. No hay editor dentro del modo cancha.
- **Cronómetro:** guarda marcas de tiempo (`desde` + milisegundos acumulados por ejercicio), no cuenta segundos en memoria. Si la pantalla se apaga, se cambia de app o se recarga la página, al volver muestra el tiempo correcto (probado recargando con 9 minutos simulados). Mientras corre pide mantener la pantalla encendida (Wake Lock, si el navegador lo permite) y vibra una vez al cumplirse el tiempo (si el teléfono lo permite). **No se promete** que el navegador ejecute nada en segundo plano: el tiempo se recalcula al volver.
- **Planificado vs. real:** lo que pasa en la cancha se guarda aparte en `ejecucion` (estado, inicio/fin, ejercicio actual, y por ejercicio: estado realizado/omitido/pendiente, ms y minutos agregados). Los bloques, minutos y orden planificados **no cambian** (probado). Abrir el modo cancha y mirar no guarda nada: se registra con la primera acción. Terminar pasa el entrenamiento a "Realizado".
- **Evaluación posterior** (`evaluacion`, siempre opcional): rápida (valoración general de 5 niveles, resultado por objetivo y duración real) o con más detalle (dificultades, aspectos positivos, contenidos a retomar, observaciones personales). Lo que no se marca queda **"No observado", nunca "No logrado"**. La duración real sale del cronómetro o se carga a mano; si no hay ninguna, queda "sin registrar". Se puede editar después.
- **Historial:** minutos reales cuando existen (KPI "real: X min en N sesiones registradas"), sesiones evaluadas, chip "Evaluado · Buena" (abre la evaluación) o botón "Evaluar".
- **Descargar:** el informe técnico usa la duración real, los ejercicios realizados y omitidos, la valoración, los objetivos con su resultado, dificultades, positivos y contenidos a retomar. Sin datos sigue diciendo "Sin registrar"/"Pendiente". El formato completo suma esas secciones al final solo si la sesión fue evaluada (opción "Evaluación posterior", que solo aparece en ese caso).
- Copias y plantillas no heredan `ejecucion` ni `evaluacion`. Los entrenamientos del planificador anterior funcionan en el modo cancha sin que se les agreguen secciones.
- **Offline (punto 33 del pedido):** no está hecho. Sin conexión, lo que se guarda queda en el dispositivo y se sincroniza como el resto de la app cuando vuelve la conexión, pero no hay un modo offline completo (eso es la fase 8).

### Fase 7 · Análisis metodológico e historial ampliado
- **Análisis de la sesión** (editor ⋯ y Mis entrenamientos ⋯ → "Análisis"; ruta `trlab_analisis__<id>`):
  - **Distribución del tiempo (exclusiva, cada minuto una vez):** por bloque y por fundamento o área de la Academia (el área principal de cada ejercicio). Las actividades propias o sin ficha quedan como "Sin clasificar". Las pausas se informan aparte y no entran.
  - **Características metodológicas:**
    - Trabajo individual o colectivo: según el área de la Academia de origen (Fundamentos = individual, Tactical Lab = colectivo).
    - Oposición: el dato `meta.opposition` de la ficha; si falta, los defensores dibujados en su pizarra (el mismo criterio que el filtro de la biblioteca); sin ninguno de los dos, "Sin clasificar".
    - Toma de decisiones: solo si la ficha lo declara entre sus contenidos ("Toma de decisiones" o "Lectura …"). Si no, "No figura en la ficha" (no se afirma que no la tenga).
    - Tipo de tarea: `meta.tipo` de la ficha (analítico, juego reducido, global, situación real, etc.). Si falta, "Sin clasificar".
  - **Contenidos presentes (no exclusivos):** todo lo que trabaja cada ejercicio además de su área principal, con minutos y cantidad de ejercicios. Se aclara que se superponen y no suman el total.
  - Sin porcentajes ideales ni calificaciones: el texto lo dice explícitamente.
- **Historial ampliado:**
  - Nuevo filtro por objetivo (texto, sin tildes ni mayúsculas), además de período, equipo y contenido.
  - Minutos por semana: planificados y reales en el mismo eje, con tabla alternativa. Los reales solo cuentan sesiones registradas.
  - Evaluaciones: cantidad de objetivos logrados, parciales, no logrados y no observados. Las sesiones sin evaluar no cuentan y se dicen aparte.
  - Contenidos a retomar (de las evaluaciones), con link a cada sesión.
  - Continuidad de objetivos: objetivos que se repiten en más de una sesión (mismo texto), con el resultado de cada una o "No evaluado".
  - En cada sesión: lo anotado para retomar y las observaciones de la evaluación.
  - Análisis metodológico acumulado del período (desplegable).
- **Continuidad en el editor:** si la sesión anterior evaluada de la misma categoría dejó algo para retomar, aparece arriba como "Para retomar".
- **Descargar:** la sección de análisis (informe y completo con análisis) suma las características metodológicas.
- **Límite de los datos:** 39 de los 210 ejercicios de la Academia no tienen `meta.tipo` ni `meta.opposition` cargados. La oposición se resuelve con su pizarra, pero el tipo de tarea queda "Sin clasificar" hasta completar esas fichas (trabajo de contenido, no de código).

### Fase 8 · Integraciones (asistente, Shooting Lab, Seguimiento, sin conexión)

- **Asistente (Gemini, la misma infraestructura):** nueva ruta `POST /api/assistant/training-plan` que reutiliza `generateAssistantReply`, el límite de uso (6 por minuto, 100 por día), la autenticación y las claves del servidor. Dos modos:
  - **Propuesta:** el entrenador escribe qué quiere trabajar y sus condiciones. La app elige por código hasta 45 ejercicios **reales** compatibles (filtro de compatibilidad + coincidencia de palabras) y Gemini solo elige entre ellos, con respuesta JSON por esquema. El servidor y el navegador descartan cualquier id que no esté en la lista (se informa cuántos), los minutos se limitan y **el total lo suma la app**. La propuesta se muestra para revisar y se aplica con "Agregar al entrenamiento" (bloques nuevos al final, el objetivo solo si estaba vacío, con Deshacer) o "Crear entrenamiento con esta propuesta" (borrador nuevo). Nunca pisa una sesión sola.
  - **Reflexión:** desde el historial, un resumen de las sesiones filtradas (objetivos, minutos, evaluaciones, contenidos, a retomar; hasta 20) para que el asistente marque lo que se repite y lo pendiente.
  - No se envían datos de jugadores. Sumar minutos, filtrar, ordenar, materiales, pizarras, estadísticas y la descarga siguen siendo código.
- **Seguimiento y Shooting Lab (objetivos):** `GET /api/player-dev/training-needs?categoria=` devuelve solo **conteos agregados** de objetivos activos de los jugadores que el usuario puede ver (mismo `accessMap` de Seguimiento), traducidos a temas de búsqueda (mano débil, tiro libre, triple, lanzamiento, defensa…). Los objetivos manuales o de partido no se traducen (no hay diagnóstico automático). Aparecen como chips en la biblioteca y en el asistente; solo orientan la búsqueda, es de solo lectura y no cambia evaluaciones ni objetivos.
- **Rutinas de tiro:** "Agregar una rutina" (menú ⋯ del editor) lista las rutinas de Shooting Lab (`/api/player-dev/planning`, sin cambios) y copia sus ítems al bloque elegido: los ejercicios del catálogo como ejercicios, los demás como actividad propia con zona y cantidad de lanzamientos. Queda la referencia `rutina_ref`; la rutina original no cambia y las estadísticas de tiro no se mezclan con la evaluación de la sesión.
- **Sin conexión:** no existe service worker ni PWA en el proyecto, y montar uno ahora excede la fase. "Descargar copia sin conexión" genera un archivo HTML autocontenido (formato completo, pizarras como imágenes incrustadas, sin pedidos a la red, sin impresión automática) que se abre en el celular sin internet. La copia avisa que no se actualiza. La descarga para imprimir sigue igual.
- **Modelo de juego:** no se construyó. Los bloques ya guardan referencias (`academy_ref`, `rutina_ref`, `origen_asistente`) a las que se podrá sumar una del modelo de juego sin migrar.
- Corrección de fase 7: los enlaces a sesiones dentro de "Para retomar" y de la continuidad de objetivos tapaban todo el panel (y el botón del historial). Ahora el área de toque es solo el enlace.

## 5. Pruebas

- Fase 8:
  - `node --test tests/*.test.mjs`: **285 de 285 OK** (6 nuevas en `tests/training-integrations.test.mjs`: validación del pedido sin datos de jugadores, ids inventados descartados y minutos sumados por código, reflexión, traducción y agregado de objetivos, lectura de objetivos aislada por usuario y sin escrituras, nombres de zonas iguales a Shooting Lab).
  - Navegador: sesión U15 con el servidor simulado (la validación es la real, la respuesta de Gemini es fija) → chips de objetivos en la biblioteca, propuesta con un id inventado descartado, agregar y deshacer, crear entrenamiento desde la propuesta, agregar una rutina, reflexión sobre 5 sesiones y copia sin conexión abierta con la red cortada (29 pizarras incrustadas, sin pedidos externos). Sin desborde a 390 px.
  - Capturas: `/mnt/project-files/training-lab/capturas/fase8-*.png`.
  - **No verificado:** una llamada real a Gemini (no hay clave en el entorno) ni las rutas contra Supabase real (las de Seguimiento requieren el modo relacional).

- Fase 7:
  - `node --test tests/*.test.mjs`: **279 de 279 OK** (5 nuevas: minutos exclusivos sin doble conteo y presencia aparte, sin clasificar cuando falta el dato, historial con filtro por objetivo, continuidad, resultados, pendientes y tendencia, objetivo repetido en la misma sesión, análisis en la descarga).
  - Navegador: sesión U15 de 90 min con 7 ejercicios reales y 5 sesiones anteriores de prueba (3 evaluadas) → análisis de la sesión, continuidad "Para retomar" en el editor, historial ampliado, filtro por objetivo y vista previa del informe. Sin desborde a 390 y 768 px.
  - Capturas: `/mnt/project-files/training-lab/capturas/fase7-*.png`.
- Fase 6:
  - `node --test tests/*.test.mjs`: **274 de 274 OK** (7 nuevas: cronómetro con pausa/reanudar/reiniciar por marcas de tiempo, hecho/omitir/tiempo sin tocar lo planificado, anterior/ir a/deshacer, evaluación con "no observado" por defecto y duración sin inventar, minutos reales en el historial, copias y plantillas sin ejecución, informe con evaluación).
  - Navegador (Chromium emulando celular de 390 px): sesión U15 de 90 min con 7 ejercicios reales → Modo cancha desde el editor, Iniciar, recarga con 9 min simulados (el cronómetro siguió en 09:03 y corriendo), +1 min, Pausar (el tiempo queda quieto), Hecho, Omitir, lista, Anterior, Deshacer, pizarra con 8 pasos, ficha completa, Terminar y evaluar, historial y vista previa del informe. Lo planificado quedó idéntico. Entrenamiento del planificador anterior: abre en el modo cancha y no gana secciones. Sin desborde horizontal a 390 px. Pruebas de fases anteriores repetidas: OK.
  - Capturas: `/mnt/project-files/training-lab/capturas/fase6-*.png`.
  - **No verificado:** un teléfono real (pantalla apagada de verdad, Wake Lock y vibración), Safari iOS y la sincronización con Supabase.
- Fase 5:
  - `node --test tests/*.test.mjs`: **267 de 267 OK** (8 nuevas en `tests/training-pdf.test.mjs`: lectura del texto guardado, formato completo, opciones apagadas que sacan contenido, resumen, informe sin datos inventados, opciones por formato, entrenamiento anterior sin Core, escape de texto).
  - Navegador: sesión U15 de 90 min con 7 ejercicios reales → los 3 formatos en vista previa y PDF (Chromium): completo 15 hojas, resumen 2, informe 2. Opciones apagadas sacan pizarras y correcciones. "Descargar" abre el documento y cierra el diálogo. Entrenamiento del planificador anterior: fecha correcta (24/11/2026), "Pizarras" deshabilitado. Ningún texto "PDF" visible en Training Lab. Diálogo sin desborde a 390 px. Pruebas de fases 1–4 repetidas: OK.
  - PDFs de muestra: `/mnt/project-files/training-lab/pdf/fase5-*.pdf`. Capturas: `capturas/fase5-*.png`.
  - **No verificado:** el diálogo de impresión real (headless no lo muestra) y Safari/Firefox.
- Fase 4:
  - `node --test tests/*.test.mjs`: **259 de 259 OK** (7 nuevas: grilla y navegación del calendario, filtros, plantillas sin fecha ni estado, crear desde plantilla sin modificarla, tipos/duplicar/filtrar, historial y resumen, canceladas fuera del resumen, continuidad).
  - Navegador (Playwright, datos de prueba con 15 sesiones U13/U15/U17/Primera): calendario mes/semana/agenda, filtro por equipo, arrastrar para reprogramar y deshacer, "Cambiar fecha" por menú, crear desde un día (fecha precargada), guardar como plantilla, plantilla desde cero en el editor (sin fecha ni estado), usar plantilla y editar el entrenamiento (la plantilla queda idéntica), continuidad, duplicar en otra fecha, historial y eliminar plantilla (el entrenamiento creado sigue). Sin desborde horizontal a 390 px. Se repitieron las pruebas de fases 1–3 (aceptación U15, PDF, teclado, anchos): OK.
  - Capturas: `/mnt/project-files/training-lab/capturas/fase4-*.png`.
  - **No verificado:** la migración 017 en Supabase real y la sincronización de plantillas entre dispositivos (sin credenciales en el entorno).
- Fases 0–3: `node --test tests/*.test.mjs`: **252 de 252 OK**. Incluye 12 nuevas en `tests/training-lab.test.mjs`:
  - Entrenamientos anteriores, cronología y operaciones con deshacer.
  - Fechas locales y marcas de borrado.
  - Fusión y conflictos.
  - Sinónimos y relevancia, compatibilidad, y añadir desde la Academia a un bloque.
- Navegador (Playwright con Chromium, como invitado, datos en `localStorage`):
  - **Aceptación U15 de 90 min:**
    - Se creó desde el modal con estructura técnico-táctica, 12 jugadores, media cancha y 1 aro.
    - Se agregaron 7 ejercicios reales del catálogo buscando dominio del balón, pase, finalización, lanzamiento, defensa individual, rebote y juego reducido.
    - Se ajustó a 90/90 min, se guardó, se recargó la página (7 actividades, 5 bloques, 90 min y condiciones intactas) y se exportó.
    - El PDF contiene los 7 ejercicios.
  - Entrenamiento creado con el planificador anterior: se abre, se reordena arrastrando y con teclado, y exporta con la fecha correcta (24/11/2026).
  - Sin desborde horizontal a 360, 390, 768, 1024, 1440 y 1920 px.
- Capturas y PDF de la prueba: `/mnt/project-files/training-lab/capturas/`.
- **No verificado:**
  - `next build`: no hay `node_modules` en el entorno.
  - Sincronización real con Supabase: el entorno no tiene credenciales. La lógica de fusión y conflictos está cubierta por los tests unitarios.

## 6. Limitaciones y riesgos

- **Carrera mínima al guardar:** entre leer la copia de la cuenta y escribirla, otro dispositivo podría escribir. La ventana es de milisegundos y la solución completa necesita guardar por entrenamiento (fase futura con tabla propia).
- **Página Next `/trainings` (DataTypeModule):** escribe el blob completo y muestra las marcas de borrado como filas. Si se usa, puede eliminar marcas de borrado (no entrenamientos). Conviene retirarla o filtrarla.
- **Sin migración:** el blob crece con cada entrenamiento. Con cientos de sesiones conviene pasar a una tabla `trainings` por fila (ver fase 7).
- **Biblioteca sin "trabajo por jugador":** las condiciones son de la sesión, no del equipo.
- **Plantillas sin migración:** hasta correr 017 quedan solo en el dispositivo; si el usuario cambia de navegador no las ve.
- **Descarga:** el formato principal es «Práctica» (nombre, tiempo, explicación y pizarras de los pasos); la ficha entera sale con «Con todo el detalle». depende del diálogo de impresión del navegador, que se lanza desde un visor dentro de la app (`js/print-doc.js`, sin ventanas emergentes en computadora). No hay archivo .pdf generado en el servidor.
- **Historial:** filtra por período, equipo y contenido; el filtro por objetivo queda para la fase 7 (los objetivos son texto libre y no hay todavía una clasificación confiable).
- **Arrastrar en el calendario:** usa arrastre nativo del navegador, que en pantallas táctiles no siempre funciona. Para eso está "Cambiar fecha".
- **Modo cancha:** el tiempo en segundo plano depende del navegador; el cronómetro se recalcula al volver pero no avisa con la pantalla apagada. Wake Lock y vibración no existen en todos los navegadores (Safari iOS no vibra). Sin modo offline completo (ver la copia sin conexión de la fase 8).
- **Asistente:** la calidad depende de Gemini y del pedido; con el plan gratuito puede responder lento o agotar el límite diario. Si responde mal, la app lo descarta y avisa en vez de inventar.
- **Copia sin conexión:** es una foto del momento (unos 3 MB con pizarras); no se sincroniza ni registra el modo cancha.
- **Objetivos de jugadores:** solo se traducen los que tienen métrica conocida; el resto se cuenta como "sin tema" y no orienta la búsqueda.
- **Miniaturas:** se generan en el navegador la primera vez (después quedan en memoria). En equipos lentos la primera carga de la biblioteca puede tardar un poco.

## 7. Próximas fases (pendientes, no implementadas)

Según el orden del pedido original:

| Fase | Contenido |
| --- | --- |
| Modelo de juego | Definirlo y vincularlo a los bloques (la estructura ya lo admite) |
| Sin conexión completo | Service worker con auditoría previa; hoy está la copia descargable |

También queda pendiente, sin fase asignada: tabla `trainings` por fila (guardado por entrenamiento) y vínculo del calendario con la planificación anual.

## 8. Decisiones

- Se evolucionó el planificador existente (mismas claves de almacenamiento, mismo PDF) en vez de crear otro.
- Los bloques del entrenador (`secciones`) son independientes del `tipo_bloque` histórico, que se conserva para el PDF anterior y para el asistente.
- No hay migración SQL en esta etapa: todos los campos son aditivos dentro del JSON existente.
- La distribución del editor depende del ancho del propio editor (ResizeObserver), porque el menú lateral cambia el espacio disponible.
- Nada de lo determinista usa Gemini.
- Las plantillas usan el mismo editor (modo plantilla del host) en vez de una pantalla aparte, y un tipo de dato propio para no mezclarse con las sesiones reales.
