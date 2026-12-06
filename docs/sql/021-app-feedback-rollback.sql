-- Reversión de 021: borra la vista y la tabla de opiniones (se pierden las opiniones guardadas).
drop view if exists public.app_feedback_resumen;
drop table if exists public.app_feedback;
