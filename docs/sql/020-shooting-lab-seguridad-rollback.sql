-- =============================================================================
-- 020 — Reversión. Vuelve a dejar la tabla sin RLS (como antes). No toca filas.
-- Solo hace falta si algún proceso externo leía la tabla con una clave de usuario.
-- =============================================================================
alter table public.shooting_session_legacy_id_map disable row level security;
