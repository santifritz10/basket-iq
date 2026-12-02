/**
 * Shooting Lab — resumen liviano para la pantalla de inicio (lógica pura).
 *
 * La pantalla de inicio no carga registros individuales: trabaja con el
 * resumen por zonas que cada sesión ya guarda (shooting_sessions.zones) o con
 * las zonas históricas. Por eso los números de inicio son de TIROS DE CAMPO
 * (ese resumen no incluye tiros libres) y se rotulan así.
 *
 * Estados de una sesión (columna status, migración 011):
 *   draft        → Borrador: creada, todavía sin comenzar.
 *   in_progress  → En curso: se está registrando (o quedó abierta).
 *   paused       → Pausada por el entrenador (018).
 *   completed    → Finalizada.
 *   cancelled    → Cancelada (018): se conserva, pero no cuenta en los totales.
 *   archived     → Archivada (oculta del inicio, se conserva).
 * Las sesiones históricas (recording_mode = legacy_zones) siempre son registros
 * cerrados: nunca cuentan como pendientes.
 */
import { legacyZonesToMap, summarizeZoneMap } from "./model.js";

export const PENDING_STATUSES = ["draft", "in_progress", "paused"];

/** ¿La sesión espera una decisión del entrenador (continuar o finalizar)? */
export function isPendingSession(session) {
  return session?.recording_mode === "entries" && PENDING_STATUSES.includes(session?.status);
}

/** Días completos entre una fecha ISO (AAAA-MM-DD) y hoy. */
export function daysSince(fechaISO, todayISO) {
  const a = Date.parse(String(fechaISO || "").slice(0, 10));
  const b = Date.parse(String(todayISO || "").slice(0, 10));
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.max(0, Math.round((b - a) / 86400000));
}

/** Tiros de campo de una sesión a partir de su resumen por zonas. */
export function fieldLineFromZones(zones) {
  const { fg } = summarizeZoneMap(legacyZonesToMap(zones));
  return { attempts: fg.attempts, made: fg.made };
}

function byRecency(a, b) {
  return (
    String(b.fecha || "").localeCompare(String(a.fecha || "")) ||
    String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || ""))
  );
}

/**
 * sessions: [{ id, nombre, fecha, status, recording_mode, player_ids, field: {attempts, made}, ... }]
 * (player_ids = solo los participantes visibles para el usuario).
 */
export function buildHomeSummary({ sessions = [], activeGoals = 0, today = null } = {}) {
  const visible = sessions.filter((s) => s.status !== "archived" && s.status !== "cancelled");
  const pending = visible.filter(isPendingSession).sort(byRecency);
  const closed = visible.filter((s) => !isPendingSession(s));

  const field = { attempts: 0, made: 0 };
  const players = new Set();
  visible.forEach((s) => {
    field.attempts += Number(s.field?.attempts) || 0;
    field.made += Number(s.field?.made) || 0;
    (s.player_ids || []).forEach((pid) => players.add(pid));
  });

  const ordered = visible.slice().sort(byRecency);
  const lastClosed = closed.slice().sort(byRecency)[0] || null;
  const archived = sessions.filter((s) => s.status === "archived").length;

  return {
    totals: {
      sessions: visible.length,
      completed: closed.length,
      pending: pending.length,
      archived,
      field_attempts: field.attempts,
      field_made: field.made,
      players_with_sessions: players.size,
      active_goals: Number(activeGoals) || 0
    },
    pending: pending.map((s) => ({ ...s, days_open: today ? daysSince(s.fecha, today) : null })),
    last: lastClosed,
    recent: ordered.filter((s) => !isPendingSession(s)).slice(0, 4),
    has_history: sessions.length > 0
  };
}
