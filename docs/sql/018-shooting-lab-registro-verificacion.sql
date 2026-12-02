-- =============================================================================
-- 018 — Verificación (solo lectura; correr después de 018-shooting-lab-registro.sql)
-- =============================================================================
-- a) Columnas nuevas: tiene que devolver 6 filas.
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and ((table_name = 'shooting_sessions' and column_name in ('session_mode', 'config', 'client_request_id', 'paused_at', 'cancelled_at'))
    or (table_name = 'shooting_entries' and column_name = 'station_key'))
order by 1, 2;

-- b) Los estados admitidos incluyen paused y cancelled (debe decir true).
select pg_get_constraintdef(oid) ilike '%paused%' and pg_get_constraintdef(oid) ilike '%cancelled%' as estados_nuevos
from pg_constraint where conname = 'shooting_sessions_status_check';

-- c) Las sesiones existentes no cambiaron de estado (mismos conteos que antes).
select status, recording_mode, count(*) from public.shooting_sessions group by 1, 2 order by 1, 2;

-- d) Las sesiones históricas siguen intactas (debe devolver 0 filas; usa la foto de 011).
select snap.session_id
from public.shooting_lab_migration_snapshot snap
left join public.shooting_sessions s on s.id = snap.session_id
where s.id is null
   or (s.recording_mode = 'legacy_zones' and md5(coalesce(s.zones, '{}'::jsonb)::text) <> snap.zones_md5);
