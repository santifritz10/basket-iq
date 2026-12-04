-- =============================================================================
-- 020 — Shooting Lab 2.0 · Seguridad (NO destructiva)
-- =============================================================================
-- Qué hace: activa RLS en public.shooting_session_legacy_id_map, la única tabla del
-- esquema que todavía no lo tenía (lo detectó la auditoría del 30/11 y se confirmó en la
-- etapa 6). La tabla guarda la correspondencia entre los ids de las sesiones viejas
-- (guardadas en el navegador) y las sesiones de la base.
--
-- No se crean políticas: igual que player_legacy_id_map y player_domain_migrations, solo
-- la usa el servidor con la clave de servicio, que no pasa por RLS. Con RLS activo, un
-- usuario con su propia sesión ya no puede leer ni escribir la tabla directamente.
--
-- Qué NO hace: no borra ni modifica filas, no cambia columnas ni toca otras tablas.
-- La app sigue funcionando igual (el servidor no se ve afectado).
--
-- Cómo usarla en Supabase → SQL Editor: pegá y corré todo el archivo. Después corré
-- docs/sql/020-shooting-lab-seguridad-verificacion.sql.
-- Reversión: docs/sql/020-shooting-lab-seguridad-rollback.sql.
-- Requiere: 001 (crea la tabla).
-- =============================================================================

do $$
begin
  if to_regclass('public.shooting_session_legacy_id_map') is not null then
    execute 'alter table public.shooting_session_legacy_id_map enable row level security';
    -- Por si alguna vez se le dieron permisos directos a los roles del navegador.
    execute 'revoke all on public.shooting_session_legacy_id_map from anon, authenticated';
  end if;
end $$;
