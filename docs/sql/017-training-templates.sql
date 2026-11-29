-- =============================================================================
-- 017 — Training Lab · Plantillas de entrenamiento
-- Ejecutar en Supabase SQL Editor (después de 008).
-- =============================================================================
-- Qué hace: agrega 'training_templates' a los tipos de dato permitidos en
-- public.user_app_data. No borra ni modifica filas existentes: solo reemplaza
-- la restricción CHECK de data_type por otra con la lista ampliada.
-- Se puede correr más de una vez.
--
-- Mientras no se ejecute, las plantillas funcionan igual pero quedan guardadas
-- solo en el dispositivo (la app lo avisa en la pantalla Plantillas).
-- Reversión: 017-training-templates-rollback.sql
-- Verificación: 017-training-templates-verificacion.sql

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
    'learning_progress',
    'training_templates'
  ));

commit;
