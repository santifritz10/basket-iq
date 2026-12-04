-- =============================================================================
-- 020 — Verificación (solo lectura; correr después de 020-shooting-lab-seguridad.sql)
-- =============================================================================
-- a) RLS activo: tiene que devolver rls_activo = true.
select relname as tabla, relrowsecurity as rls_activo
from pg_class
where oid = 'public.shooting_session_legacy_id_map'::regclass;

-- b) Tablas públicas que siguen sin RLS (informativo): shooting_session_legacy_id_map ya no tiene que aparecer.
select c.relname as tabla_sin_rls
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
order by 1;

-- c) Las filas siguen ahí (el mismo número que antes de correr la 020).
select count(*) as filas from public.shooting_session_legacy_id_map;
