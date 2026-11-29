-- =============================================================================
-- 017 — Verificación (correr después de 017-training-templates.sql)
-- =============================================================================
-- Tiene que dar: incluye_plantillas = true y restricciones = 1.
select
  bool_or(pg_get_constraintdef(oid) ilike '%training_templates%') as incluye_plantillas,
  count(*) as restricciones
from pg_constraint
where conrelid = 'public.user_app_data'::regclass
  and contype = 'c'
  and pg_get_constraintdef(oid) ilike '%data_type%';

-- Cuántas filas de plantillas hay (0 hasta que alguien guarde una con sesión iniciada).
select count(*) as filas_plantillas
from public.user_app_data
where data_type = 'training_templates';
