-- =============================================================================
-- 018 — Shooting Lab 2.0 · Registro de lanzamientos (NO destructiva)
-- =============================================================================
-- Qué hace (todo aditivo, se puede correr más de una vez):
--   1. shooting_sessions:
--        - status admite además 'paused' (pausada) y 'cancelled' (cancelada).
--        - session_mode  individual | group | stations | evaluation | routine
--        - config        jsonb con la configuración elegida en el asistente
--                        (objetivo, zonas, intentos objetivo, estaciones, etc.)
--        - client_request_id  identificador que manda el navegador al crear:
--                        si se reenvía (doble clic, volver atrás, reconexión)
--                        NO se crea una segunda sesión.
--        - paused_at, cancelled_at
--   2. shooting_entries.station_key: estación de la sesión donde se tomó el
--      lanzamiento (opcional).
--
-- Qué NO hace: no borra, no modifica sesiones ni registros existentes, no toca
-- jugadores, permisos ni RLS. Las sesiones existentes quedan como están
-- (session_mode y station_key en null, config vacío).
--
-- Cómo usarla en Supabase → SQL Editor: pegá y corré todo el archivo. Después
-- corré docs/sql/018-shooting-lab-registro-verificacion.sql.
-- Reversión: docs/sql/018-shooting-lab-registro-rollback.sql.
-- =============================================================================

alter table public.shooting_sessions add column if not exists session_mode text;
alter table public.shooting_sessions add column if not exists config jsonb not null default '{}'::jsonb;
alter table public.shooting_sessions add column if not exists client_request_id uuid;
alter table public.shooting_sessions add column if not exists paused_at timestamptz;
alter table public.shooting_sessions add column if not exists cancelled_at timestamptz;

alter table public.shooting_entries add column if not exists station_key text;

do $$
begin
  -- Estados: se reemplaza la restricción por una que admite los dos nuevos.
  alter table public.shooting_sessions drop constraint if exists shooting_sessions_status_check;
  alter table public.shooting_sessions
    add constraint shooting_sessions_status_check
    check (status in ('draft', 'in_progress', 'paused', 'completed', 'cancelled', 'archived'));

  if not exists (select 1 from pg_constraint where conname = 'shooting_sessions_session_mode_check') then
    alter table public.shooting_sessions
      add constraint shooting_sessions_session_mode_check
      check (session_mode is null or session_mode in ('individual', 'group', 'stations', 'evaluation', 'routine'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'shooting_sessions_config_size_check') then
    alter table public.shooting_sessions
      add constraint shooting_sessions_config_size_check
      check (jsonb_typeof(config) = 'object' and pg_column_size(config) <= 16384);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'shooting_entries_station_key_check') then
    alter table public.shooting_entries
      add constraint shooting_entries_station_key_check
      check (station_key is null or station_key ~ '^[a-z0-9_-]{1,40}$');
  end if;
end $$;

-- Una misma solicitud de creación (por usuario) nunca crea dos sesiones.
create unique index if not exists shooting_sessions_client_request_uidx
  on public.shooting_sessions (created_by_user_id, client_request_id)
  where client_request_id is not null;

-- Progreso por estación dentro de una sesión.
create index if not exists shooting_entries_session_station_idx
  on public.shooting_entries (session_id, station_key)
  where voided_at is null and station_key is not null;
