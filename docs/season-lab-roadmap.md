# Season Lab · Planificación de temporada

Hoja de ruta e informe. Primera intervención (PR #39, fusionado): fases 0, 1, 2 y la parte esencial de la 3.
Segunda intervención (PR #40, fusionado): resto de la fase 3 y fase 4.
Tercera intervención (PR #41, fusionado): fase 5 (descargas).
Cuarta intervención: fase 6 sin Mi libro de juego (queda para otro momento, a pedido).
Season Lab **transforma** el módulo «Planificación anual»: no hay un segundo planificador. Usa los mismos datos
(`user_app_data`, tipo `annual_plans`), el mismo editor de entrenamientos (Training Lab) y los mismos catálogos
(Academia, Fundamentos, Tactical Lab, biblioteca de ejercicios).

Rama: `claude/project-thread-rk3j4u` · Estado de la cuarta intervención: PR abierto, sin merge ni deploy.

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

- Haddad M., Stylianides G., Djaoui L., Dellal A., Chamari K. (2017). *Session-RPE Method for Training Load
  Monitoring: Validity, Ecological Usefulness, and Influencing Factors*. Frontiers in Neuroscience 11:612.
  doi:10.3389/fnins.2017.00612. Leída en parte: fórmula (RPE × duración en minutos, unidades arbitrarias), escala
  CR-10 modificada y ejemplo. El método original (Foster y otros, 2001) se cita a través de esta revisión, sin
  haberlo leído directamente.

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

Resto de fase 3: contenidos propios por semana (editor en la pestaña Semanas del ciclo).

Fase 4:

- **Evaluación de cada ciclo** (pestaña Evaluación del ciclo): sesiones previstas, vinculadas, realizadas,
  canceladas y sin registro; minutos planificados y reales (solo de sesiones con duración real cargada);
  contenidos planificados vs practicados (solo entrenamientos marcados como realizados, sin bloques omitidos);
  aprendizaje observado por contenido (logrado, en proceso, no logrado, no evaluado), estado de cada objetivo con
  historial por ciclo, decisión (avanzar, consolidar, ajustar, repetir) y cierre del ciclo. Todo calculado sin IA.
- **Matriz con capas**: planificado, practicado y observado.
- **Balance de temporada** (pestaña Balance): planificado vs realizado por ciclo, objetivos con su historial,
  cierre de temporada (estado finalizada + versión «Cierre de temporada») y reapertura.
- **Versiones**: guardar una versión con nombre (hasta 10), ver diferencias y restaurar; antes de restaurar se
  guarda una copia del estado actual.
- **Plantillas de temporada**: guardar una temporada como plantilla (fechas relativas; sin eventos, diagnóstico,
  evaluaciones ni entrenamientos vinculados) y crear una temporada nueva desde una plantilla, con fechas nuevas y
  ciclos ajustados. Las plantillas no aparecen en el selector de ciclos de Training Lab ni en el asistente.

Fase 5 (`js/season-lab-export.js`, motor puro `BasketSeasonExport`): botón **Descargar** en la temporada y en cada
ciclo, con cuatro formatos:

- **Documento** para imprimir o guardar como PDF: datos generales, objetivos, etapas y ciclos, detalle de cada
  ciclo, competencias y recesos, calendario de sesiones (opcional) y planificado vs realizado con evaluaciones y
  cierre. Vista previa antes de descargar. No incluye diagnóstico ni datos de jugadores.
- **Calendario ICS** (Google, Apple, Outlook): sesiones con horario real, partidos, evaluaciones y recesos; filtros
  por tipo y «solo desde hoy». Los cancelados no se exportan. Identificadores estables para reimportar sin duplicar.
- **Planilla de sesiones (CSV)**: una fila por espacio, con el entrenamiento vinculado, su estado y minutos reales.
- **Planilla de ciclos (CSV)**: fechas, sesiones, foco, contenidos, objetivos y planificado vs realizado.

Los CSV usan punto y coma y UTF-8 con BOM (Excel en español) y neutralizan celdas que parecen fórmulas.

Fase 6 (sin Mi libro de juego):

- **Carga** (pestaña nueva): volumen previsto por semana o por mes (sesiones, minutos, partidos, días sin actividad),
  intensidad prevista que define el entrenador por ciclo o por semana (0 a 10), carga prevista (minutos ×
  intensidad, como estimación) y carga registrada por session-RPE (duración real × RPE), separando lo informado
  por los jugadores de la estimación del entrenador. Gráficos semanales o mensuales y tabla. Avisos solo
  organizativos: cambios de 30 % o más en minutos previstos entre semanas completas, semanas sin días libres y
  competencias en días consecutivos. Sin umbrales de riesgo ni predicción de lesiones.
- **Training Lab**: la evaluación de la sesión suma un RPE opcional (0 a 10) con su fuente. Nada se estima solo.
- **Seguimiento de jugadores**: en la evaluación de cada ciclo y en el balance se listan los jugadores de la
  categoría o equipo de la temporada con sus metas, con acceso a la ficha. Solo lectura, sin valoraciones
  automáticas, y nunca se envía al asistente. Con el modo relacional de jugadores activo se muestra el acceso a
  /players.
- **Asistente (Gemini)**: botón «Asistente» con dos usos: revisar la planificación (texto, no cambia nada) y
  proponer foco y contenidos para los ciclos elegidos, solo con contenidos de la app. El servidor
  (`/api/assistant/season-plan`, `lib/assistant/season-plan.js`) descarta ciclos y referencias que no existen;
  el entrenador elige qué aplicar, se agregan contenidos sin borrar nada y antes se guarda una versión. Se envían
  fechas y totales calculados por la app y ningún dato de jugadores.
- **Corrección**: el segundo guardado de una misma temporada se marcaba como conflicto y no subía a la cuenta
  (quedaba solo en el dispositivo). Ahora se compara con la versión sobre la que se editó.

## 7. Pruebas

- `npm test`: 327 pruebas, 0 fallas (incluye 4 de carga y 3 del asistente de temporada).
- Prueba de punta a punta con Playwright contra la app local (Supabase simulado, datos de prueba): inicio,
  propuesta del asistente, mapa, ciclos, contenidos, ejercicios, tiempo, borradores (3 creados = vista previa, sin
  duplicados al repetir), apertura en Training Lab, suspensión con vista de impacto y cancelación sin tocar
  entrenamientos, matriz, objetivo cualitativo, plan anterior, error de guardado visible, borrado con marca y
  entrenamientos conservados, celular sin desplazamiento horizontal. Sin errores en consola.
- Fase 4 (Playwright): contenidos por semana, evaluación de ciclo con decisión y cierre, capas de la matriz,
  balance, versiones (guardar y restaurar), cierre y reapertura de temporada, plantilla y temporada nueva desde
  plantilla, celular. Sin errores en consola.
- Fase 5 (Playwright): descarga real de ICS y CSV (temporada y ciclo), vista previa del documento de temporada y
  de ciclo, opciones recordadas, datos sin cambios, celular. Sin errores en consola.
- No se ejecutó `next build` (sin dependencias instaladas en este entorno): lo valida Vercel en el PR.

## 8. Pendiente (fases siguientes)

- Integración con Mi libro de juego (cuando el entrenador defina qué contenido va ahí).
- Foto de portada `public/images/season-lab/season-lab-hero.webp` (infraestructura lista, hoy se usa un gráfico
  propio). Verificar los manuales FIBA/WABC y USA Basketball.

## 9. Riesgos y limitaciones

- La página `/annual-plans` de Next sobrescribe la lista completa: conviene retirarla o adaptarla.
- «Practicado» depende de que el entrenamiento esté marcado como realizado en Training Lab.
- Las versiones guardan hasta 10 copias dentro del mismo plan (las más viejas se descartan).
- La propuesta automática es un punto de partida orientativo, no una prescripción.
