# Shooting Lab 2.0

Reforma por etapas de Shooting Lab. Cada etapa se revisa y aprueba antes de pasar a la siguiente.

## Etapa 1 — Arquitectura y experiencia de entrada (PR #44)

### Auditoría (estado al 2026-12-02)

| Tema | Hallazgo |
|---|---|
| Ruta `/shooting` | Página de Next en `app/(lab)/` (ya no existe: Jugadores también pasó a `app/(shell)/`) con layout propio de pantalla completa (`#lab-scroll`, 100dvh) y su propio encabezado (logo, Panel/Historial/+Sesión). No usaba la barra lateral. |
| Por qué era "otra app" | La barra lateral solo existe en el marcado de `index.html`, que `app/page.js` inyecta en `/`. Las páginas de Next (`/shooting`, `/players`, `/assistant`, `/trainings`…) se construyeron aparte, cada una con su marco. |
| Estado inicial | La vista por defecto era el **panel de estadísticas** (todos los jugadores, 90 días) con «Para retomar» y «Sesiones recientes» mezclados con los números. No se abría ni creaba ninguna sesión sola, no se restauraba una sesión desde el navegador: la sensación de "sesión abierta" venía del diseño de la entrada. |
| Persistencia local | Solo los umbrales de color (`shootingLab.settings`) y la cola de registros pendientes de cada sesión (`lib/shooting/offline-queue.js`, dentro de la sesión abierta). |
| Consultas | La entrada llamaba a `GET /api/shooting-lab`, que trae hasta 300 sesiones **y todos los registros individuales** de todas. PostgREST corta en 1000 filas: con más de ~1000 tiros las estadísticas pueden quedar incompletas sin aviso (a resolver en la etapa 3 con agregados/paginación). |
| Estados de sesión | `draft`, `in_progress`, `completed`, `archived` (SQL 011). No existen «pausada» ni «cancelada» (etapa 2, requiere ampliar el CHECK con una migración aditiva). |
| Datos | Relacional: `players`, `player_members` (permisos), `shooting_sessions` + `shooting_session_players` (001), `shooting_entries` (011, idempotente por `client_entry_id`, anulación con `voided_at`), `player_goals`, `player_evolution_events` (actividad), `training_routines` (014). Legado: blobs `shooting_heatmap` y `players_tracking` en `user_app_data`, solo los usa el módulo viejo (`js/shooting-zones-heatmap.js`) con el modo relacional apagado; en modo relacional no se escriben. `PLAYER_CENTRIC_ENABLED` está activo en producción. No hay una tercera estructura. |
| Permisos / RLS | RLS en las tablas de tiro (002, 011). La API usa la clave de servicio y verifica todo en `lib/shooting/lab-core.js` contra `player_members`. Pendiente de la auditoría general: `shooting_session_legacy_id_map` sin RLS. |
| Mapa | SVG con zonas rectangulares en la media distancia y las esquinas (etapa 3). |
| Clasificación | 8 características propias (`SHOT_TAGS`), no conectadas a la taxonomía de la Academia (etapa 3). |
| Plan sugerido | `suggestShootingPlan`: por zona, muestra mínima y objetivos de texto libre (etapa 4). |
| Rutinas | `training_routines` (se crean en Jugadores Lab › Entrenamiento; Training Lab las copia como bloques con `rutina_ref`). |
| Exportaciones | Shooting Lab no exporta; los informes viven en Jugadores Lab (etapa 5). |
| Error previo ajeno | El script `sidebar-ui-enhancer` de `app/page.js` tira un `SyntaxError` (comillas). No cambia nada visible; no se tocó. |

### Decisiones

- **Una sola barra lateral.** `components/app-shell/AppShell.js` toma el `<aside class="sidebar">` del mismo `index.html` (`getLegacySidebarMarkup`) y usa las clases de estructura de siempre (`.container`, `.sidebar`, `#content`), así hereda `css/app-shell.css`: logo, responsive, barras de desplazamiento y `#content` como área de desplazamiento. Nada se copia.
- **Los clics del menú** llaman a `loadContent('…')`. En las pantallas de Next, `AppShellBridge` define esas funciones para ir a `/?seccion=<id>`; `js/main.js` (`openRequestedSection`) abre esa sección al iniciar y limpia la dirección. Shooting Lab y Jugadores van directo a su página.
- **Grupo de rutas `app/(shell)`**: pantallas de Next dentro de la estructura principal. Hoy solo `/shooting`; `/players` puede sumarse después con una línea.
- **Entrada**: `/shooting` siempre abre el **Inicio**. Una sesión solo se abre si la dirección la nombra (`?session=`) o el entrenador la elige. `?player=` (enlace desde el perfil del jugador) abre el Análisis de ese jugador. Las direcciones viejas (`?view=history`, `?view=new`) siguen funcionando.
- **Inicio liviano**: `GET /api/shooting-lab/home` no lee registros individuales; usa el resumen por zonas que cada sesión ya guarda (`shooting_sessions.zones`). En sesiones compartidas con jugadores que el usuario no ve, suma solo los registros visibles. Por eso los totales del inicio son de **tiros de campo** y se rotulan así.
- **Análisis e Historial** cargan los registros recién cuando se abren.
- **Sesión pendiente** = sesión nueva en `draft` o `in_progress`. Se muestra en una tarjeta con Continuar / Ver detalles / Finalizar (con confirmación). Los históricos nunca cuentan como pendientes.

### Pruebas

- `tests/shooting-lab-home.test.mjs` (13 pruebas): navegación, barra lateral, estados, resumen, permisos en sesiones compartidas, que entrar no escribe nada.
- `tests/e2e/shooting-lab/` (33 comprobaciones de punta a punta con un Supabase falso): ver encabezado de `suite.cjs` para correrlas.

### Pendiente para próximas etapas

Asistente de creación y modo cancha (2), estados pausada/cancelada (2), mapa FIBA y estadísticas con agregados (3), biblioteca y constructor de rutinas, desafíos (4), Season Lab, perfiles, informes, IA (5), validación (6).

## Etapa 2 — Registro (modo cancha, asistente, sesiones grupales)

### Qué cambia
- **Asistente de nueva sesión** (`SessionWizard.js`, reemplaza a `SessionForm.js`): modalidad (individual,
  grupal, por estaciones, evaluación, rutina guardada) → participantes (filtro por categoría/equipo) →
  objetivo → configuración opcional (tipo de tiro, oposición, aros, material, zonas, estaciones).
  «Inicio rápido» desde el paso 2. Un `client_request_id` por asistente: doble toque, ida y vuelta o
  reintento devuelven la misma sesión.
- **Modo cancha** (`CourtMode.js` + `court.module.css`): pantalla completa de alto contraste que se abre
  solo por acción explícita; jugador activo, estación, zonas (las de la estación/sesión), características,
  marcador del jugador activo (intentos, convertidos, %), progreso del objetivo, últimos tiros, botones
  grandes Convertido / Fallado / Deshacer, serie con contadores, pausa, finalizar, progreso grupal.
  Atajos C/F/Z/N/1–9/Esc que no actúan con el foco en un campo. `?cancha=1` en la dirección + selección
  guardada en el dispositivo: una recarga vuelve al mismo punto.
- **Guardado** (`useShotRecorder.js`, extraído de LiveSession): la misma cola local idempotente de la
  etapa anterior, ahora compartida por la vista clásica y el modo cancha. Sin señal se sigue registrando en
  ese dispositivo y se envía al volver; no se promete un modo sin conexión completo.
- **Sesiones grupales**: `GroupProgress.js` y `participantProgress()` muestran el progreso de cada jugador
  (total o por estación) y quién no completó. Los tiros «sin atribuir» nunca se reparten.
- **Estados**: pausada y cancelada. Cancelar conserva los registros, no cuenta en totales y no se reactiva.

### Persistencia — migración 018 (aditiva, la corre el responsable en Supabase)
`docs/sql/018-shooting-lab-registro.sql` (+ verificación y reversión). Sin ella todo sigue funcionando:
se crea la sesión sin configuración, la pausa del modo cancha es solo local y se avisa en pantalla. Si la
base rechaza las columnas nuevas, el error nombra la 018 (no la 011).

### Pruebas
- `node --test`: 358 OK (nuevos: `tests/shooting-lab-registro.test.mjs` y 9 casos en `shooting-lab-core`).
- e2e etapa 2 (`tests/e2e/shooting-lab/suite-etapa2.cjs`): 51/51. e2e etapa 1: 33/33.
  Reiniciar `next start` antes de la suite de etapa 2 (el servidor recuerda 60 s que la 018 está instalada).

### Pendiente
- Invitados temporales (participantes sin ficha en Jugadores Lab): no soportado, se avisa en el asistente.
- Rotación automática de grupos entre estaciones (hoy se elige la estación a mano).
- Etapa 3: mapa, estadísticas, filtros, evolución (incluye el límite de 1000 filas del panel).

## Etapa 3 — Análisis (mapa, estadísticas, filtros, evolución, comparaciones, evaluación)

### Problema encontrado
`loadOverview` pedía los registros en una sola consulta: PostgREST devuelve como máximo 1000 filas, así que
con más registros el panel mostraba estadísticas incompletas **sin avisar**. Ahora todo se lee de a páginas
(`fetchAll`) y con listas de ids cortas (100) para no exceder el largo de la URL. Tope de seguridad de 2000
sesiones con aviso visible (`meta.truncated`).

### Qué cambia
- **Filtros**: jugador o categoría/equipo, período (30/90 días, 12 meses, todo o fechas), procedencia, tipo de
  registro (tiro a tiro / series), modalidad, características, comparación con el período anterior y «Quitar
  filtros». El histórico que un filtro excluye se informa.
- **Mapa**: puntos marcados opcionales; tabla por zona con «% del volumen».
- **Evolución** (`lib/shooting/analysis.js`): campo, dobles, triples o libres; por fecha, semana o mes;
  tendencia (primera vs. segunda mitad) solo con muestra suficiente.
- **Por característica**: recepción vs. dribbling, oposición, movimiento, bloqueo y mano (finalizaciones),
  con «sin dato» y marca de muestra chica. Solo registros nuevos.
- **Comparar con otro jugador**: mismo período y filtros, cada uno con sus registros; diferencia solo con
  muestra mínima en ambos.
- **Evaluación del lanzamiento**: mediciones (sesiones de modalidad «Evaluación») comparadas con la anterior
  solo si tienen las mismas condiciones, y evaluación técnica de Jugadores Lab (dimensión «Tiro», solo
  lectura, `GET /api/shooting-lab/technical`) con enlace para cargarla allá. No se duplica el evaluador.
- Corrección: en celular, al abrir Shooting Lab la página a veces quedaba unos píxeles arriba del contenido
  (la barra lateral terminaba de acomodarse después). Ahora se re-alinea hasta que la persona se desplaza.

### Pruebas
- `node --test`: 369 OK (nuevo `tests/shooting-lab-analisis.test.mjs`, incluye paginación con 1500 registros).
- e2e etapa 3 (`suite-etapa3.cjs`, escenario `analisis` con 4468 registros): 22/22. Etapas 1 y 2: 33/33 y 51/51.

### Sin migraciones
La etapa 3 no agrega columnas ni tablas.

## Etapa 4 — Rutinas, constructor, desafíos, plan sugerido, Academia y Training Lab

### Qué cambia

- **Rutinas** (`Shooting Lab › Rutinas`): pestañas Mis rutinas, Modelos, Desafíos y Plan sugerido (`?view=rutinas&tab=…`). Las rutinas son las mismas de `training_routines` (Jugadores Lab y Training Lab las siguen leyendo); no hay una biblioteca paralela.
- **Constructor** (`components/shooting-lab/RoutineBuilder.js`): ejercicios de la Academia (catálogo de lanzamiento de `lib/server/academy-library.js`, clave estable `artículo:ejercicio`) o propios; series, intentos, descansos, zonas, estación, meta, variante de dificultad de la Academia; reordenar. Resumen con duración estimada, intentos por jugador, estaciones, material y compatibilidad con jugadores y aros. Las estimaciones se rotulan como tales.
- **Modelos** (`ROUTINE_MODELS` en `lib/shooting/routines.js`): diez, solo con ejercicios que existen. «Tiro después de bloqueo» declara que la Academia no tiene ese ejercicio.
- **Desafíos**: son objetivos de `player_goals` con métricas de lanzamiento nuevas (`shoot.made`, `shoot.three_made`, `shoot.zone_made:<zona>`, `shoot.eval_fg_pct`, `shoot.tag_pct:<característica>`). Progreso con lo registrado; nunca se cumplen solos; sin rankings. Las sesiones canceladas ya no cuentan para los objetivos.
- **Plan sugerido** (`lib/shooting/plan.js`): reglas explícitas (medir antes de corregir con poca muestra, objetivos primero, zonas por debajo de la referencia con muestra suficiente, contexto recepción/dribbling, tiros libres, mantenimiento), filtrado por nivel, jugadores, aros y tiempo. Editable; solo se guarda si el entrenador lo pide (como rutina).
- **Training Lab**: «Añadir al entrenamiento» abre el editor con `?rutina=&op=&parte=`; Training Lab agrega copias editables (con pizarra, objetivos, correcciones, series y zonas en observaciones) en el bloque elegido. El `op` evita duplicar si se repite la confirmación. `rutina_ref` guarda la rutina y el ejercicio de la Academia.
- **Sesión desde una rutina**: «Iniciar sesión» abre el asistente con la rutina y sus estaciones ya elegidas.

### Persistencia — migración 019 (aditiva)

`docs/sql/019-shooting-lab-rutinas.sql` agrega a `training_routines` `details`, `module`, `template_key`, `source_routine_id` y `client_request_id` (índice único por dueño). Sin la 019 las rutinas se guardan igual (nombre y ejercicios) y la app avisa. Verificación y reversión en los archivos `-verificacion` y `-rollback` (la reversión se niega si las columnas tienen datos).

### Pruebas

- `tests/shooting-lab-rutinas.test.mjs` (13): catálogo y modelos, validación, resumen, estaciones, plan, métricas de desafíos, idempotencia y la 019 ausente.
- `tests/e2e/shooting-lab/suite-etapa4.cjs` (30, escenario `rutinas`): incluye Training Lab real (sin CDN) recibiendo la rutina sin duplicar.

## Etapa 5 — Ecosistema (Season Lab, perfil del jugador, historial, informes y asistente)

### Qué cambia

- **Historial** (`lib/shooting/history.js`, `components/shooting-lab/History.js`): cada sesión muestra modalidad, duración, rutina, objetivo, intentos y conversiones, además de fecha, estado, participantes y procedencia. Filtros nuevos por modalidad y período (más búsqueda por rutina); «Exportar CSV» con los filtros actuales (BOM, `;`, coma decimal, celdas protegidas contra fórmulas). Duplicar configuración, archivar y eliminar con confirmación ya estaban en el detalle de la sesión. Las activas excluyen archivadas y canceladas; en curso siguen en Inicio.
- **Perfil del jugador** (Jugadores Lab › Lanzamiento, `lib/shooting/player-summary.js`): última sesión, evaluaciones de lanzamiento, rutinas realizadas, objetivos de lanzamiento medidos (nunca se marcan cumplidos solos) y accesos a Shooting Lab, plan sugerido e informe. Se aclara que los números salen de Shooting Lab y que estadísticas de partido y notas no se modifican. Las sesiones canceladas ya no cuentan en el perfil. `loadProfile` devuelve la configuración de cada sesión (rutina, objetivo, duración), sin datos de otros jugadores.
- **Season Lab** (pestaña «Lanzamiento» del ciclo, `js/season-lab.js`): el ciclo guarda solo referencias en `ciclo.lanzamiento` (`rutina_ids`, `goal_ids`, `evaluaciones` con tipo inicial/seguimiento/final y fecha) dentro del mismo `annual_plans` (`setCycleShooting`/`normalizeShooting` en `js/season-lab-core.js`). Lo realizado lo calcula `GET /api/shooting-lab/season` (`lib/shooting/season-core.js`): sesiones del ciclo de los jugadores del plan (categoría o equipo) con acceso, sin archivadas, borradores ni canceladas; sesiones por rutina vinculada; evaluaciones; objetivos medidos. Solo lectura: no crea sesiones ni cambia objetivos.
- **Informes** (`/shooting/informe`, `components/shooting-lab/Report.js`, `lib/shooting/report.js`): hoja clara para imprimir o guardar PDF, sin barra lateral.
  - Jugador: identidad, período, sesiones, KPIs, mapa y tabla por zona, evolución, objetivos, evaluaciones (incluye las técnicas de Jugadores Lab), rutinas realizadas, observaciones compartidas (opcional; nunca las privadas) y rutina sugerida.
  - Grupo: solo jugadores con acceso, filtro por equipo o categoría, volumen colectivo, comparación con el período anterior de igual duración, distribución por zona, resultados individuales y observaciones del entrenador (se escriben antes de imprimir, no se guardan).
  - Rutina: objetivo, organización, material, avisos de compatibilidad, series, repeticiones, pausas, zonas, puntos a corregir (de la Academia y del entrenador) y la pizarra de cada ejercicio, dibujada con el mismo motor de la app (`tactical-board.js` + `academy.js`).
  - Accesos: perfil del jugador, Análisis (jugador o grupo) y cada rutina («PDF»).
- **Asistente opcional** (`lib/shooting/assistant-core.js`, `POST /api/shooting-lab/assistant`, `ShootingAssistant.js` en Plan sugerido): solo con el botón; nunca al abrir. Consultas rápidas (adaptar a condiciones, interpretar tendencia, formular objetivo, qué falta) o pregunta libre. Se envían las condiciones, los ejercicios compatibles de la Academia y, si se elige, un resumen anonimizado (categoría, nivel, posición, totales por zona y la propuesta calculada; sin nombre ni id). Las claves de ejercicios que menciona el modelo se validan: las inventadas se descartan. La respuesta se rotula «Sugerencia» y solo puede abrirse como borrador sin guardar en el constructor. Clave de Gemini solo en el servidor, límite de consultas existente, sin historial guardado.

### Persistencia

Sin migraciones. El vínculo de Season Lab vive en `annual_plans` (campo aditivo del ciclo; las planificaciones anteriores no cambian). Nada de lo nuevo escribe en las tablas de Shooting Lab.

### Pruebas

- `tests/shooting-lab-ecosistema.test.mjs` (16): historial y CSV, resumen del perfil, `loadProfile`, vínculo del ciclo (guarda y vuelve a leer igual), previsto vs realizado con permisos y sin escrituras, informes, asistente (sin nombres, claves validadas, límite).
- `tests/e2e/shooting-lab/suite-etapa5.cjs` (33, escenario `ecosistema`): historial, perfil, los tres informes con PDF, asistente sin clave de Gemini, Season Lab real guardando el vínculo, celular.

## Etapa 6 — Validación (rendimiento, seguridad, responsive, accesibilidad, regresión)

### Rendimiento

PostgREST devuelve como máximo 1000 filas por consulta. Varias lecturas no paginaban y se cortaban en silencio. Ahora todas usan `fetchAll` (páginas de 1000 con orden estable) y las listas `in (…)` van en tandas de 100 ids (`chunks`), así la URL no crece con el plantel.

| Lectura | Antes | Ahora |
| --- | --- | --- |
| `loadSession` (registros de una sesión grupal grande) | se cortaba en 1000 tiros | completa, ordenada por `recorded_at, id` |
| `refreshZonesCache` (resumen guardado de la sesión) | contaba solo los primeros 1000 | cuenta todo; columnas mínimas |
| `loadHomeSummary` | vínculos, sesiones y objetivos sin paginar | paginado y en tandas; `truncated` real |
| `loadRoster` (FG 30 días del plantel) | porcentajes incompletos y contaba canceladas | paginado; sin canceladas, archivadas ni borradores |
| `loadProfile`, `loadOverview` (objetivos), `accessMap`, `listPlayersForLab`, `season-core` | sin paginar / `in` sin límite | paginado y en tandas |

Índices: los existentes cubren las consultas (`player_members` por usuario y jugador, `shooting_session_players` por jugador, `shooting_entries` por sesión y jugador, `player_goals` por jugador, `training_routines` por dueño). No hace falta una migración de índices. No hay imágenes en base64 guardadas. El inicio sigue sin cargar registros individuales.

### Seguridad

- Cada ruta de `app/api/shooting-lab` pasa por `withLabUser` (sesión obligatoria) y delega en el servicio con el id del usuario. Ninguna ruta toca la base ni claves directamente (prueba estática).
- Permisos con datos: un entrenador sin acceso no ve sesiones, perfiles ni datos del ciclo ajenos y no puede registrar. Un lector ve solo a su jugador y sus registros, y no puede registrar ni crear sesiones.
- La clave de Gemini y el service role no aparecen en código del navegador.
- `shooting_session_legacy_id_map` era la única tabla de Shooting Lab sin RLS. La migración **020** (opcional, no destructiva, con verificación y reversión) la activa sin políticas: solo la usa el servidor.
- Dependencias: `next` 15.5.14 → 15.5.29 (parche, mismo major, vía `npm audit fix` sin `--force`). Quedan dos avisos que solo se resuelven con cambios de versión mayor: `zod` 3 → 4 (lo usan la validación del asistente y las rutas de datos) y el `postcss` interno de Next (solo en el build). Quedan documentados; no se actualizan sin pruebas propias.

### Responsive y accesibilidad

- `tests/e2e/shooting-lab/suite-etapa6.cjs` recorre 9 pantallas (inicio, registrar, análisis, rutinas, plan sugerido, historial, informe, perfil y plantel) en 6 tamaños: escritorio 1440, notebook 1280×800, tablet horizontal y vertical, celular y celular chico de 360 px. Comprueba que nada desborde a lo ancho y que no haya errores en la consola.
- Modo cancha: la grilla de zonas entra completa, Convertido y Fallado se ven sin desplazar y miden 44 px o más. En pantallas táctiles todos los botones del modo cancha (Progreso, Pausar, Finalizar, Salir, etiquetas y Tiro a tiro/Serie) miden ahora 44 px o más; antes medían 36 a 40 px (`court.module.css`, `@media (pointer: coarse)`).
- axe-core (WCAG 2.1 A y AA) en las 9 pantallas y en el modo cancha: sin problemas graves ni críticos. `axe-core` se agregó solo como dependencia de desarrollo.
- Teclado: el foco se ve en la navegación, Enter abre el área y un tiro se registra sin mouse. La zona elegida se anuncia con `aria-pressed` y los resultados se leen en texto, no solo con color.

### Pruebas obligatorias (sección 36)

| # | Prueba | Dónde |
| --- | --- | --- |
| 1–2 | Entrar desde la sidebar; layout principal | `suite.cjs` 1, 1b, 2, 2b–2d |
| 3–5 | Sin sesiones, con pendiente, con finalizadas | `suite.cjs` 3, 4, 5 |
| 6–9 | Individual, convertidos/fallados, deshacer, serie | `suite-etapa2.cjs` 6–9 |
| 10–12 | Grupal, resultados independientes, cambiar de jugador | `suite-etapa2.cjs` 10–12 |
| 13–16 | Pausar/reanudar, recargar, finalizar, no reactivar | `suite-etapa2.cjs` 13–16; `suite.cjs` 15–16 |
| 17–21 | Estadísticas, período, mapa, libres aparte, comparar períodos | `suite-etapa3.cjs`; libres: `shooting-lab-analisis.test.mjs` |
| 22–24 | Rutina, ejercicios de la Academia, a Training Lab | `suite-etapa4.cjs` 5–10, 23–27 |
| 25 | Descargar el entrenamiento con pizarras | Las copias llevan la pizarra (`suite-etapa4.cjs` 26) y la descarga la incluye (`training-pdf.test.mjs`) |
| 26 | Evolución desde el perfil | `suite-etapa5.cjs` 7–11 |
| 27 | Permisos | `shooting-lab-validacion.test.mjs`, `shooting-lab-core.test.mjs` |
| 28 | Datos históricos | `suite.cjs` 5c–5d, `suite-etapa3.cjs` 1 |
| 29 | Celular y tablet | `suite-etapa6.cjs` (6 tamaños) y las secciones de celular de cada suite |
| 30 | Sin regresiones en otros módulos | `npm test` completo; `suite-etapa6.cjs` (Season Lab, Training Lab, Academia) |

### Hallazgo fuera del alcance

`app/page.js` arma el script `sidebar-ui-enhancer` con comillas sin escapar en el enlace de «Seguimiento de Jugadores» (desde el commit «arreglos bugs en players»). El script no llega a ejecutarse y el navegador registra `SyntaxError … appendChild`. No se corrige acá: arreglarlo activaría un código viejo que reescribe la barra lateral, y la navegación actual la maneja el AppShell. Las suites lo filtran con nombre propio. Conviene decidir aparte si se borra ese script.
