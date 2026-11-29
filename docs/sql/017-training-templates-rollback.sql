-- =============================================================================
-- 017 — Reversión de 017-training-templates.sql
-- =============================================================================
-- Vuelve a la restricción de 008 (sin 'training_templates').
--
-- ATENCIÓN: si algún usuario ya sincronizó plantillas, la restricción nueva no
-- se puede crear mientras existan esas filas y este script falla sin cambiar
-- nada (está dentro de una transacción). En ese caso hay dos opciones:
--   a) no revertir (la columna extra en la lista no molesta a nada), o
--   b) exportar primero esas filas y borrar SOLO las de data_type = 'training_templates':
--        -- select * from public.user_app_data where data_type = 'training_templates';
--        -- delete from public.user_app_data where data_type = 'training_templates';
--      Las plantillas seguirían en el navegador de cada usuario, pero ya no se sincronizarían.

begin;

do $$
declare
  c record;
begin
  for c in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'user_app_data'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%data_type%'
  loop
    execute format('alter table public.user_app_data drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.user_app_data
  add constraint user_app_data_data_type_check
  check (data_type in (
    'plays',
    'trainings',
    'annual_plans',
    'shooting_heatmap',
    'players_tracking',
    'learning_progress'
  ));

commit;
