-- =============================================================================
-- 019 — Verificación (solo lectura; correr después de 019-shooting-lab-rutinas.sql)
-- =============================================================================
-- a) Columnas nuevas: tiene que devolver 5 filas.
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'training_routines'
  and column_name in ('details', 'module', 'template_key', 'source_routine_id', 'client_request_id')
order by 1;

-- b) Restricciones e índice: tiene que devolver 4 filas.
select conname as nombre from pg_constraint
where conname in ('training_routines_details_check', 'training_routines_module_check', 'training_routines_template_key_check')
union all
select indexname from pg_indexes where schemaname = 'public' and indexname = 'training_routines_client_request_uidx';

-- c) Las rutinas existentes siguen ahí, con sus ejercicios (mismos conteos que antes de correr la 019).
select count(*) as rutinas, sum(jsonb_array_length(items)) as ejercicios from public.training_routines;
