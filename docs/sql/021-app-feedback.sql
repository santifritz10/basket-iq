-- =============================================================================
-- 021 — Opiniones y calificaciones de la app (NO destructiva)
-- =============================================================================
-- Qué hace: crea la tabla public.app_feedback, donde se guardan las estrellas (1 a 5)
-- y la opinión que cada usuario deja desde la tarjeta "Redes Basket Lab" del panel.
-- Cada usuario tiene una sola fila: si vuelve a opinar, se actualiza la suya.
-- También crea la vista public.app_feedback_resumen con el promedio y el total.
--
-- Cómo leer las opiniones: Supabase → Table Editor → app_feedback (o la vista
-- app_feedback_resumen para ver el promedio).
--
-- Seguridad: RLS activo y sin políticas. Solo el servidor (clave de servicio) lee y
-- escribe; un usuario no puede ver las opiniones de otros.
--
-- Qué NO hace: no toca ninguna tabla existente.
-- Cómo usarla en Supabase → SQL Editor: pegá y corré todo el archivo.
-- Reversión: docs/sql/021-app-feedback-rollback.sql.
-- =============================================================================

create table if not exists public.app_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  user_email text,
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists app_feedback_updated_at_idx on public.app_feedback (updated_at desc);

alter table public.app_feedback enable row level security;
revoke all on public.app_feedback from anon, authenticated;

create or replace view public.app_feedback_resumen
with (security_invoker = true) as
select
  count(*)::int as total_opiniones,
  round(avg(rating)::numeric, 2) as promedio_estrellas,
  count(*) filter (where rating = 5)::int as cinco_estrellas,
  count(*) filter (where rating = 4)::int as cuatro_estrellas,
  count(*) filter (where rating = 3)::int as tres_estrellas,
  count(*) filter (where rating = 2)::int as dos_estrellas,
  count(*) filter (where rating = 1)::int as una_estrella,
  count(*) filter (where comment is not null and comment <> '')::int as con_comentario
from public.app_feedback;

revoke all on public.app_feedback_resumen from anon, authenticated;
