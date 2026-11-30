# Season Lab · Planificación de temporada

Hoja de ruta e informe de la primera intervención (fases 0, 1, 2 y la parte esencial de la 3).
Season Lab **transforma** el módulo «Planificación anual»: no hay un segundo planificador. Usa los mismos datos
(`user_app_data`, tipo `annual_plans`), el mismo editor de entrenamientos (Training Lab) y los mismos catálogos
(Academia, Fundamentos, Tactical Lab, biblioteca de ejercicios).

Rama: `claude/project-thread-rk3j4u` · Estado: PR abierto, sin merge ni deploy.

## 1. Visión

Diseñar la temporada sobre **fechas reales** (no semanas teóricas), organizarla en etapas y ciclos con focos y
contenidos, y bajarla a cada entrenamiento de Training Lab sin duplicar nada. Ningún modelo se impone: los ocho
comparten un mismo motor y todo es editable. Nada se calcula con inteligencia artificial: fechas, sumas y
porcentajes son deterministas y están cubiertos por pruebas.

## 2. Auditoría (fase 0)

Lo que había:

- `js/main.js` (`renderPlanificacionAnualView`, `renderPlanificacionAnualDetalleView`, `editarCiclo`): plan con
  nombre, categoría, año y método **bimestral** (6 ciclos) o **flexible**. Ciclos con `objetivo_principal`,
  `fundamentos_trabajados`, `notas`. Los entrenamientos se asociaban por `ciclo_id` (selector en Training Lab) o por
  fecha y categoría.
- Sin disponibilidad, calendario, objetivos, diagnóstico ni matriz. Ciclos atados al año calendario.
- **Borrado con riesgo de resurrección**: `deletePlanificacionAnual` filtraba el plan del arreglo; al sincronizar
  con otro dispositivo (fusión por id) el plan podía volver. Corregido con marcas de borrado.
- `getAllCiclos` alimenta el selector de ciclo de Training Lab: los ids nuevos son texto y el selector los
  convertía a número (`NaN`). Corregido (`data-idval`).
- El resumen del asistente (`lib/assistant/academy-context.js`) leía los planes sin filtrar borrados. Corregido
  (también ignora borradores y usa el foco nuevo).
- Riesgo conocido, sin cambios: la página Next `/annual-plans` (DataTypeModule) escribe la lista completa.

**Error encontrado en Training Lab (anterior a este trabajo):** `BasketExercises.checkCompatibility` entraba en
recursión infinita cuando un ejercicio tenía dos adaptaciones incompatibles con las condiciones del entrenamiento
(por ejemplo 12 jugadores, media cancha, un aro). Abrir ese entrenamiento rompía con «Maximum call stack size
exceeded». Corregido (alternativas a un solo nivel) y cubierto por una prueba que lo reproducía.

## 3. Bibliografía

Verificada (leída):

- Lyakh V. y otros (2016). *Periodization in Team Sport Games – A Review of Current Knowledge and Modern Trends in
  Competitive Sports*. Journal of Human Kinetics 54:173–180. doi:10.1515/hukin-2016-0053. Revisión sobre
  **deportistas de élite**: presenta la periodización tradicional y la de bloques (Issurin) y sus límites en deportes
  de equipo con calendarios largos. Se cita solo como marco general, no como norma para formativas.
- Vretaros A. (2024). *Periodização dos conteúdos nos microciclos…* RECIMA21 5(9). doi:10.47820/recima21.v5i9.5706.
  **Solo se leyó el resumen.**

Pendiente de verificación (se muestran como tales y **no se cita su contenido**):

- FIBA/WABC, manuales de entrenadores niveles 1, 2 y 3 (secciones de planificación de temporada). Los PDF no se
  pudieron leer con las herramientas disponibles.
- USA Basketball, *Youth Basketball Guidelines* (página con contenido dinámico; no se muestran cifras).

Clasificación de cada modelo (`evidencia` en `MODELS`): revisión (tradicional), modelo descrito (bloques, ATR),
práctica habitual (multicíclico, flexible, bimestral) y propuesta de Basket Lab (desarrollo, personalizado). La
planificación por objetivos de desarrollo y la personalizada se presentan como organización propuesta, **no como
modelos validados**.

## 4. Arquitectura

| Archivo | Rol |
|---|---|
| `js/season-lab-core.js` | Motor puro (UMD, `BasketSeasonLabCore`): fechas, disponibilidad, propuesta por modelo, semanas, validaciones, presupuesto, matriz, recomendaciones, vínculo con Training Lab. Sin DOM. |
| `js/season-lab.js` | Pantallas (`BasketSeasonLab.render(container, route, host)`). Reutiliza las clases de Training Lab (`.trl-*`) y `BasketModal`. |
| `css/season-lab.css` | Estilos `.ssl-*` (responsive). |
| `js/main.js` | Rutas, host (`getSeasonLabHost`), guardado con `syncListItemRemote`, borrado con marca. |
| `tests/season-lab.test.mjs` + `tests/fixtures/season-u15.cjs` | 20 pruebas del motor con la temporada U15 de la sección 51. |

Rutas: `planificacion_anual` (inicio), `season__<id>[__resumen|mapa|ciclos|calendario|contenidos|objetivos]`,
`season__<id>__ciclo__<cid>[__general|contenidos|semanas|ejercicios|tiempo]`, `season_asistente__<id>[__<paso>]`.
`planificacion_anual_<id>` (enlaces viejos) sigue funcionando. Si el módulo nuevo no carga, se muestra la vista
anterior.

## 5. Modelo de datos (aditivo, sin migración)

Todo vive dentro del blob `annual_plans`. Los campos anteriores se conservan; los nuevos son opcionales.

- Plan: `version: 2`, `estado` (borrador, activa, pausada, finalizada, archivada), `asistente_paso`, `modelo`,
  `modo` (simple/avanzado: mismo dato, distinto vocabulario), `equipo`, `nivel_competitivo`, edades, `jugadores`,
  `contexto`, `disponibilidad.dias[{id, dow, hora, minutos, tipo, lugar}]`, `eventos[]`, `diagnostico{}`,
  `objetivos[]`, `periodos[{id, nombre, nivel, parent_id, fechas, proposito, color, dias?}]`, `semanas{}`.
- Ciclo: además de lo anterior, `periodo_id`, `foco`, `contenidos[{ref, prioridad, fase, nota}]`, `recursos[]`
  (claves de ejercicio), `progresion[]`, `objetivo_ids[]`, `presupuesto{}`, `estado`, `color`, `dias?`.
- Entrenamiento (Training Lab): `ciclo_id` (como antes) + `season_ref {plan_id, ciclo_id, slot, semana}`. Duplicar
  un entrenamiento o crear una plantilla **no** copia `season_ref`.
- Los espacios de entrenamiento («reservas») se **calculan**, no se guardan. Un entrenamiento se ubica por su
  `slot` y, si cambió de fecha en Training Lab, por su fecha: nunca se pierde.
- Referencias de contenido: `fund:<área>`, `fund:<área>/<subárea>`, `concept:<id>`, `tl:<familia>`, `tl:<entrada>`,
  `fis:*`, `edu:*`.

**Migraciones SQL: ninguna.** No hay que correr nada en Supabase.

## 6. Qué quedó hecho

Fase 1: identidad Season Lab (hub, buscador, menú), portada con indicadores reales, asistente de 9 pasos con
borrador, ocho modelos con explicación y fuentes, días con duración propia, disponibilidad real fecha por fecha
(vacaciones, recesos, feriados, suspensiones, partidos que reemplazan, sesiones extra, cambios de horario,
frecuencia por etapa o ciclo), vista de impacto antes de cambios en temporadas confirmadas, planes anteriores
accesibles con aviso.

Fase 2: etapas (con nivel macro), ciclos y semanas; foco, contenidos con prioridad y momento (I/D/C/M/E);
objetivos cualitativos con indicadores; mapa tipo Gantt con zoom (temporada, mensual, semanal) y cronología en
celular; calendario mensual, agenda y lista; matriz anual por ciclo, mes o semana con las 8 áreas, sus subáreas y
Tactical Lab; detalle de cada celda con espiral y ejercicios; validaciones (errores vs advertencias).

Fase 3 esencial: crear el entrenamiento de un espacio, vincular uno existente, duplicar una sesión anterior,
desvincular, abrir y descargar; borradores por semana o ciclo con vista previa y sin duplicados; recursos del ciclo
y progresión por etapas con criterio para avanzar; ejercicios recomendados desde la biblioteca real, con filtro de
compatibilidad; presupuesto de tiempo por área sin doble conteo.

## 7. Pruebas

- `npm test`: 306 pruebas, 0 fallas (20 de Season Lab).
- Prueba de punta a punta con Playwright contra la app local (Supabase simulado, datos de prueba): inicio,
  propuesta del asistente, mapa, ciclos, contenidos, ejercicios, tiempo, borradores (3 creados = vista previa, sin
  duplicados al repetir), apertura en Training Lab, suspensión con vista de impacto y cancelación sin tocar
  entrenamientos, matriz, objetivo cualitativo, plan anterior, error de guardado visible, borrado con marca y
  entrenamientos conservados, celular sin desplazamiento horizontal. Sin errores en consola.
- No se ejecutó `next build` (sin dependencias instaladas en este entorno): lo valida Vercel en el PR.

## 8. Pendiente (fases siguientes)

- Fase 4: evaluación de ciclos y cierre de temporada, versiones de la planificación, planificado vs realizado
  completo (aprendizaje observado por contenido).
- Fase 5: descargas de la temporada (documento, CSV, calendario ICS), plantillas de temporada.
- Fase 6: Gemini (solo sugerencias, sin datos sensibles de menores), carga y RPE de sesión, seguimiento individual,
  Mi libro de juego.
- Foto de portada `public/images/season-lab/season-lab-hero.webp` (infraestructura lista, hoy se usa un gráfico
  propio). Verificar los manuales FIBA/WABC y USA Basketball.

## 9. Riesgos y limitaciones

- La página `/annual-plans` de Next sobrescribe la lista completa: conviene retirarla o adaptarla.
- Contenidos semanales propios (`semanas[].contenidos`) existen en el modelo pero todavía no tienen editor.
- La matriz muestra **exposición planificada**; la práctica real y el aprendizaje observado llegan en la fase 4.
- La propuesta automática es un punto de partida orientativo, no una prescripción.
