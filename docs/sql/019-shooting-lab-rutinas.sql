-- =============================================================================
-- 019 — Shooting Lab 2.0 · Rutinas de lanzamiento (NO destructiva)
-- =============================================================================
-- Qué hace (todo aditivo, se puede correr más de una vez), solo en training_routines
-- (la misma tabla de rutinas que ya usan Jugadores Lab y Training Lab):
--   - details            jsonb con los datos generales de la rutina: objetivo, nivel,
--                        jugadores, aros, material, criterios de evaluación, puntos a
--                        corregir, variantes y explicación.
--   - module             'shooting' para las rutinas creadas desde Shooting Lab (null = otras).
--   - template_key       modelo de Shooting Lab del que partió (si partió de uno).
--   - source_routine_id  rutina original cuando se duplica.
--   - client_request_id  identificador que manda el navegador al crear: si se reenvía
--                        (doble clic, reconexión) NO se crea una segunda rutina.
--
-- Qué NO hace: no borra ni modifica rutinas existentes (quedan con details vacío y
-- module en null), no toca jugadores, objetivos, permisos ni RLS. Los ejercicios de cada
-- rutina siguen en la columna items: series, intentos, descansos, zonas, estación y
-- variante se guardan ahí, dentro de cada ejercicio.
--
-- Cómo usarla en Supabase → SQL Editor: pegá y corré todo el archivo. Después
-- corré docs/sql/019-shooting-lab-rutinas-verificacion.sql.
-- Reversión: docs/sql/019-shooting-lab-rutinas-rollback.sql.
-- Requiere: 014 (training_routines).
-- =============================================================================

alter table public.training_routines add column if not exists details jsonb not null default '{}'::jsonb;
alter table public.training_routines add column if not exists module text;
alter table public.training_routines add column if not exists template_key text;
alter table public.training_routines add column if not exists source_routine_id uuid;
alter table public.training_routines add column if not exists client_request_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'training_routines_details_check') then
    alter table public.training_routines
      add constraint training_routines_details_check
      check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 32768);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_routines_module_check') then
    alter table public.training_routines
      add constraint training_routines_module_check
      check (module is null or module in ('shooting'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'training_routines_template_key_check') then
    alter table public.training_routines
      add constraint training_routines_template_key_check
      check (template_key is null or template_key ~ '^[a-z0-9_-]{1,40}$');
  end if;
end $$;

-- Una misma solicitud de creación (por usuario) nunca crea dos rutinas.
create unique index if not exists training_routines_client_request_uidx
  on public.training_routines (owner_user_id, client_request_id)
  where client_request_id is not null;
