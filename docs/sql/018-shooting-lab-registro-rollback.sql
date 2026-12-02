-- =============================================================================
-- 018 — Reversión. Se niega a correr si alguna sesión ya está pausada o
-- cancelada, o si algún registro tiene estación (se perdería información).
-- =============================================================================
do $$
declare
  v_states int;
  v_stations int;
begin
  select count(*) into v_states from public.shooting_sessions where status in ('paused', 'cancelled');
  select count(*) into v_stations from public.shooting_entries where station_key is not null;
  if v_states > 0 or v_stations > 0 then
    raise exception 'No se revierte: % sesiones pausadas/canceladas y % registros con estación. Finalizalas o archivalas primero.', v_states, v_stations;
  end if;

  drop index if exists public.shooting_entries_session_station_idx;
  drop index if exists public.shooting_sessions_client_request_uidx;
  alter table public.shooting_entries drop constraint if exists shooting_entries_station_key_check;
  alter table public.shooting_sessions drop constraint if exists shooting_sessions_config_size_check;
  alter table public.shooting_sessions drop constraint if exists shooting_sessions_session_mode_check;
  alter table public.shooting_sessions drop constraint if exists shooting_sessions_status_check;
  alter table public.shooting_sessions
    add constraint shooting_sessions_status_check
    check (status in ('draft', 'in_progress', 'completed', 'archived'));
  alter table public.shooting_entries drop column if exists station_key;
  alter table public.shooting_sessions drop column if exists cancelled_at;
  alter table public.shooting_sessions drop column if exists paused_at;
  alter table public.shooting_sessions drop column if exists client_request_id;
  alter table public.shooting_sessions drop column if exists config;
  alter table public.shooting_sessions drop column if exists session_mode;
end $$;
