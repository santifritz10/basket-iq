# SQL — Dominio jugador (Fase 0)

Ejecutar en **Supabase SQL Editor** en este orden:

1. `001-player-domain-schema.sql` — tablas, índices, triggers
2. `002-player-domain-rls.sql` — funciones helper y políticas RLS
3. `003-player-domain-realtime.sql` — checklist Realtime (dashboard o SQL)
4. `004-legacy-archive.sql` — *(opcional, post-cutover)* marcar blobs archivados

## Asistente IA

- `007-assistant-conversations.sql` — historial persistente de conversaciones del asistente
  (tablas `assistant_conversations` y `assistant_messages`, con RLS). Solo crea tablas nuevas.
  Mientras no se ejecute, `/assistant` sigue funcionando pero sin guardar los chats.
- `009-assistant-academy-context.sql` — agrega la columna opcional `academy_context` a
  `assistant_conversations` para que "Analizar con mi Asistente IA" mantenga el contexto de la guía
  en las preguntas de seguimiento. Solo agrega una columna; no toca datos. Sin ella, la primera
  respuesta usa el contexto igual, pero las siguientes ya no.

## Basket Lab Academy

- `008-learning-progress.sql` — permite guardar en `user_app_data` el tipo `learning_progress`
  (favoritos y punto de lectura de los contenidos educativos). Solo amplía la restricción CHECK
  de `data_type`; no toca datos. Mientras no se ejecute, favoritos y lectura quedan solo en el dispositivo.

## Training Lab

- `017-training-templates.sql` — permite guardar en `user_app_data` el tipo `training_templates`
  (plantillas del planificador). Solo amplía la restricción CHECK de `data_type`; no toca datos.
  Mientras no se ejecute, las plantillas funcionan pero quedan solo en el dispositivo.
  Verificación: `017-training-templates-verificacion.sql`. Reversión: `017-training-templates-rollback.sql`.

## Autenticación

- `010-auth-profiles.sql` — columnas opcionales de onboarding en `profiles` (rol deportivo, club,
  categorías) y trigger que crea el perfil al registrarse. No borra ni cambia datos existentes.
  Sin esta migración la app funciona igual: guarda esos datos en la cuenta del usuario.
  Reversión: `010-auth-profiles-rollback.sql`.

## Shooting Lab

- `011-shooting-lab.sql` — agrega a `shooting_sessions` estado, modo de registro, notas y fechas
  de cierre/archivo (las sesiones existentes quedan como «finalizadas» e «históricas») y crea
  `shooting_entries` (cada tiro o serie a nombre de un jugador, con RLS). No copia, reparte ni
  borra datos existentes; guarda antes una foto de control en `shooting_lab_migration_snapshot`.
  Pasos: 1) correr la consulta de prevalidación del principio, 2) correr el archivo completo,
  3) correr las consultas de verificación comentadas al final. Se puede correr dos veces.
  Reversión: `011-shooting-lab-rollback.sql` (se niega si ya hay registros nuevos).
- `018-shooting-lab-registro.sql` — Shooting Lab 2.0, registro: estados «pausada» y «cancelada»,
  modalidad y configuración de la sesión (`session_mode`, `config`), creación sin duplicados
  (`client_request_id`) y estación de cada registro (`shooting_entries.station_key`). Solo agrega;
  no cambia sesiones ni registros existentes. Sin esta migración Shooting Lab sigue funcionando,
  pero sin pausar/cancelar, sin estaciones y sin guardar la configuración del asistente.
  Verificación: `018-shooting-lab-registro-verificacion.sql`. Reversión: `018-shooting-lab-registro-rollback.sql`.
- `019-shooting-lab-rutinas.sql` — datos generales de las rutinas de lanzamiento en `training_routines`
  (`details`, `module`, `template_key`, `source_routine_id`, `client_request_id`). Solo agrega.
  Verificación y reversión en los archivos `-verificacion` y `-rollback`.
- `020-shooting-lab-seguridad.sql` — activa RLS en `shooting_session_legacy_id_map` (la única tabla
  sin RLS). Sin políticas: solo la usa el servidor. No toca filas.
  Verificación: `020-shooting-lab-seguridad-verificacion.sql`. Reversión: `020-shooting-lab-seguridad-rollback.sql`.

## Jugadores Lab (desarrollo del jugador)

- `012-player-development.sql` — crea `assessment_criteria`, `player_assessments` (evaluaciones con
  fecha, contexto y evaluador), `player_stat_records` (partidos y entrenamientos por separado, con
  intentos y convertidos), `teams` y `team_players` (equipos por usuario con historial), todas con
  RLS. No modifica `players`: copia los porcentajes cargados en `game_stats` a un registro
  «histórico manual» de solo lectura (sin inventar intentos) y deja las estrellas antiguas como
  están (se confirman a mano desde la app). Guarda una foto de control en
  `player_dev_migration_snapshot`. Se puede correr dos veces.
  Verificación: `012-player-development-verificacion.sql`.
  Reversión: `012-player-development-rollback.sql` (se niega si ya hay datos nuevos).

## Objetivos medibles y notas (Jugadores Lab, etapa 3)

- `013-goals-notes.sql` — agrega a `player_goals` columnas opcionales para objetivos medibles
  (título, tipo, métrica, valor inicial, meta, unidad, fechas, prioridad, muestra mínima,
  observaciones, fecha y valor de cumplimiento) y crea `player_goal_checkins` (mediciones y
  evidencias manuales; se anulan, no se borran). Agrega a `player_notes` tipo, visibilidad
  (colaboradores / privada) y vínculo opcional con evaluación, sesión, objetivo o partido, y ajusta
  sus políticas: una nota privada solo la ve y modifica su autor. No cambia textos ni estados
  existentes (foto de control en `goals_notes_migration_snapshot`). Se puede correr dos veces.
  Verificación: `013-goals-notes-verificacion.sql`. Reversión: `013-goals-notes-rollback.sql`.

## Integración deportiva (Jugadores Lab, etapa 4)

- `014-player-plan.sql` — crea `training_routines` (rutinas de cada entrenador; se archivan, no
  se borran), `player_plan_items` (trabajo PLANIFICADO por jugador: ejercicio de la biblioteca,
  rutina, plan de tiro sugerido o tarea propia, con vínculo opcional a objetivo y a entrenamiento
  del planificador; se marca realizado/no se hizo/cancelado) y `player_attendance` (asistencia a
  entrenamientos del planificador). RLS activo en las tres. No modifica el planificador ni ninguna
  tabla existente. Lo planificado nunca cambia objetivos. Se puede correr dos veces.
  Verificación: `014-player-plan-verificacion.sql`. Reversión: `014-player-plan-rollback.sql`
  (se niega si ya hay datos).

## Informes de desarrollo (Jugadores Lab, etapa 5)

- `015-player-reports.sql` — reutiliza `player_reports`: agrega `status` (borrador / compartido /
  archivado), `period_from`, `period_to`, `shared_at`, `archived_at`. Las filas existentes quedan
  con `status` NULL y se tratan como compartidas (nadie pierde acceso). Un borrador solo lo ve y
  edita su autor; agrega la política de edición (antes no había). Sin delete. No modifica filas.
  Verificación: `015-player-reports-verificacion.sql` (5 columnas, rls true, 3 políticas).
  Reversión: `015-player-reports-rollback.sql` (se niega si ya hay informes nuevos).

## Fotos y escudos en Storage (Jugadores Lab, etapa 6)

- `016-player-media-storage.sql` — agrega `photo_path` y `shield_path` a `players` y crea el bucket
  PRIVADO `player-media` (1 MB por archivo, webp/jpeg/png). No toca `photo_url` ni `club_shield_url`:
  las imágenes viejas se copian y verifican desde la app, y se liberan solo si el entrenador lo pide.
  Sin políticas para usuarios: solo el servidor usa el bucket y entrega enlaces firmados (1 hora).
  Verificación: `016-player-media-storage-verificacion.sql` (columnas = 2, bucket_privado = true).
  Reversión: `016-player-media-storage-rollback.sql` (se niega si ya hay archivos).

Documentación general del sistema de jugadores: `docs/jugadores-lab.md`.

## Staging primero

Probar en proyecto de staging antes de producción.

## Rollback (solo si tablas vacías)

Eliminar en orden inverso de dependencias. No ejecutar en producción con datos.

## Verificación

```sql
-- Usuario sin membresía no debe ver jugadores
select count(*) from public.players;  -- 0 filas con JWT de usuario sin acceso

-- Tablas creadas
select tablename from pg_tables
where schemaname = 'public'
  and tablename like 'player%'
order by tablename;
```

## Opiniones de la app

- `021-app-feedback.sql` — tabla `app_feedback` (estrellas 1 a 5 y opinión opcional, una por usuario)
  y vista `app_feedback_resumen` (promedio y total). Solo crea objetos nuevos. Mientras no se ejecute,
  la tarjeta de opiniones del panel se ve pero avisa que todavía no está disponible.
  Las opiniones se leen en Supabase → Table Editor → `app_feedback`. Reversión: `021-app-feedback-rollback.sql`.
