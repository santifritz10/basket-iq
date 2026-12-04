/**
 * Shooting Lab — etapa 5: filas del historial y exportación (lógica pura).
 *
 * Cada fila dice de dónde salen sus números (procedencia) y nunca mezcla datos de jugadores que el
 * usuario no ve: los totales salen de los registros visibles o del histórico agregado tal como se cargó.
 */
import { PROVENANCE, legacyZonesToMap, sessionProvenance, summarizeEntries, summarizeZoneMap } from "./model.js";
import { GOAL_LABEL, MODE_LABEL } from "./session-config.js";

const STATUS = {
  draft: "Borrador",
  in_progress: "En curso",
  paused: "Pausada",
  completed: "Finalizada",
  cancelled: "Cancelada",
  archived: "Archivada"
};

/** Modalidad de una sesión: la guardada (018) o la que se deduce de sus participantes. */
export function sessionModeOf(session) {
  if (session?.session_mode && MODE_LABEL[session.session_mode]) return session.session_mode;
  if (session?.config?.routine_ref) return "routine";
  return (session?.participants_total || session?.player_ids?.length || 0) > 1 ? "group" : "individual";
}

/** Una fila del historial con todo lo que pide el informe de la sección 29. */
export function historyRow(session, entries = [], playersById = {}) {
  const cfg = session?.config && typeof session.config === "object" ? session.config : {};
  let fg;
  let ft;
  if (session.recording_mode === "entries") {
    const s = summarizeEntries(entries || []);
    fg = s.fg;
    ft = s.ft;
  } else {
    const s = summarizeZoneMap(legacyZonesToMap(session.legacy_zones));
    fg = s.fg;
    ft = s.ft;
  }
  const attempts = fg.attempts + ft.attempts;
  const made = fg.made + ft.made;
  const mode = sessionModeOf(session);
  const prov = session.provenance || sessionProvenance(session);
  return {
    id: session.id,
    name: session.nombre || "Sesión de tiro",
    date: String(session.fecha || "").slice(0, 10),
    mode,
    modeLabel: MODE_LABEL[mode] || mode,
    participants: (session.player_ids || []).map((id) => playersById[id]?.display_name || "Jugador"),
    hiddenParticipants: session.hidden_participants || 0,
    durationMin: Number.isFinite(Number(cfg.duration_min)) && Number(cfg.duration_min) > 0 ? Number(cfg.duration_min) : null,
    attempts,
    made,
    pct: attempts ? Math.round((made / attempts) * 1000) / 10 : null,
    fg,
    ft,
    status: session.status || "completed",
    statusLabel: STATUS[session.status || "completed"] || session.status,
    routine: cfg.routine_ref?.name || null,
    routineId: cfg.routine_ref?.id || null,
    goal: cfg.goal && cfg.goal !== "free" ? GOAL_LABEL[cfg.goal] || cfg.goal : null,
    provenance: prov,
    provenanceLabel: PROVENANCE[prov]?.label || prov
  };
}

/** Filtros del historial (búsqueda, estado, procedencia, jugador, modalidad y período). */
export function filterHistory(sessions, { q = "", status = "active", source = "all", player = "", mode = "", from = "", to = "" } = {}, playersById = {}) {
  const term = String(q || "").trim().toLowerCase();
  return (sessions || [])
    .filter((s) => (status === "active" ? s.status !== "archived" && s.status !== "cancelled" : status === "all" ? true : s.status === status))
    .filter((s) => (source === "all" ? true : source === "entries" ? s.recording_mode === "entries" : s.recording_mode !== "entries"))
    .filter((s) => !player || (s.player_ids || []).includes(player))
    .filter((s) => !mode || sessionModeOf(s) === mode)
    .filter((s) => (!from || String(s.fecha) >= from) && (!to || String(s.fecha) <= to))
    .filter(
      (s) =>
        !term ||
        String(s.nombre || "").toLowerCase().includes(term) ||
        String(s.config?.routine_ref?.name || "").toLowerCase().includes(term) ||
        (s.player_ids || []).some((id) => String(playersById[id]?.display_name || "").toLowerCase().includes(term))
    )
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || String(b.created_at || "").localeCompare(String(a.created_at || "")));
}

function csvCell(v) {
  const s = v == null ? "" : String(v);
  // Evita que una planilla interprete el texto como fórmula.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const CSV_COLUMNS = [
  ["Fecha", (r) => r.date],
  ["Sesión", (r) => r.name],
  ["Modalidad", (r) => r.modeLabel],
  ["Participantes", (r) => r.participants.join(", ") + (r.hiddenParticipants ? ` (+${r.hiddenParticipants} sin acceso)` : "")],
  ["Duración (min)", (r) => r.durationMin ?? ""],
  ["Intentos de campo", (r) => r.fg.attempts],
  ["Convertidos de campo", (r) => r.fg.made],
  ["Tiros libres intentados", (r) => r.ft.attempts],
  ["Tiros libres convertidos", (r) => r.ft.made],
  ["% de campo", (r) => (r.fg.attempts ? String(Math.round((r.fg.made / r.fg.attempts) * 1000) / 10).replace(".", ",") : "")],
  ["Estado", (r) => r.statusLabel],
  ["Rutina", (r) => r.routine || ""],
  ["Objetivo", (r) => r.goal || ""],
  ["Procedencia", (r) => r.provenanceLabel]
];

/** CSV con «;» y BOM (se abre bien en planillas en español). */
export function historyCsv(rows) {
  const lines = [CSV_COLUMNS.map((c) => c[0]).join(";")];
  (rows || []).forEach((r) => lines.push(CSV_COLUMNS.map((c) => csvCell(c[1](r))).join(";")));
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
