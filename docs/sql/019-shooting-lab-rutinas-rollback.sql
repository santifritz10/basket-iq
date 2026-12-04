-- =============================================================================
-- 019 — Reversión. Se niega a correr si alguna rutina ya tiene datos generales,
-- módulo, modelo u origen cargados (se perdería información).
-- =============================================================================
do $$
declare
  v_used int;
begin
  select count(*) into v_used from public.training_routines
  where details <> '{}'::jsonb or module is not null or template_key is not null or source_routine_id is not null or client_request_id is not null;
  if v_used > 0 then
    raise exception 'No se revierte: % rutinas ya usan los datos de la 019.', v_used;
  end if;

  drop index if exists public.training_routines_client_request_uidx;
  alter table public.training_routines drop constraint if exists training_routines_template_key_check;
  alter table public.training_routines drop constraint if exists training_routines_module_check;
  alter table public.training_routines drop constraint if exists training_routines_details_check;
  alter table public.training_routines drop column if exists client_request_id;
  alter table public.training_routines drop column if exists source_routine_id;
  alter table public.training_routines drop column if exists template_key;
  alter table public.training_routines drop column if exists module;
  alter table public.training_routines drop column if exists details;
end $$;
