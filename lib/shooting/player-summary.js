/**
 * Shooting Lab — etapa 5: lo que el perfil del jugador muestra de lanzamiento (lógica pura).
 *
 * Todo sale de lo registrado en Shooting Lab (sesiones visibles del perfil). No modifica estadísticas
 * manuales ni objetivos: solo los mide. Un objetivo nunca se marca cumplido por completar una rutina.
 */
import { legacyZonesToMap, summarizeEntries, summarizeZoneMap } from "./model.js";
import { GOAL_LABEL, MODE_LABEL } from "./session-config.js";
import { measureGoal } from "../player-dev/goals.js";

const COUNTED = (s) => s.status !== "archived" && s.status !== "draft" && s.status !== "cancelled";

function ownTotals(session, entriesBySession) {
  if (session.recording_mode === "entries") return summarizeEntries(entriesBySession[session.id] || []);
  if (session.provenance === "legacy_single") return summarizeZoneMap(legacyZonesToMap(session.legacy_zones));
  return null; // grupal histórica: no se atribuye al jugador
}

/** Solo objetivos medidos con datos de lanzamiento de entrenamiento. */
export function isShootingGoal(goal) {
  return String(goal?.metric_key || "").startsWith("shoot.");
}

export function playerShootingSummary(profile, { today, criteria = [] } = {}) {
  const entriesBySession = {};
  (profile.entries || []).forEach((e) => (entriesBySession[e.session_id] = entriesBySession[e.session_id] || []).push(e));
  const counted = (profile.sessions || []).filter(COUNTED).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));

  const rows = counted.map((s) => {
    const t = ownTotals(s, entriesBySession);
    return {
      id: s.id,
      name: s.nombre,
      date: String(s.fecha || "").slice(0, 10),
      status: s.status,
      mode: s.session_mode || null,
      modeLabel: s.session_mode ? MODE_LABEL[s.session_mode] || s.session_mode : null,
      goal: s.config?.goal && s.config.goal !== "free" ? GOAL_LABEL[s.config.goal] || s.config.goal : null,
      routine: s.config?.routine_ref || null,
      durationMin: s.config?.duration_min || null,
      provenance: s.provenance,
      participants: s.participants_total || 0,
      fg: t ? t.fg : null,
      ft: t ? t.ft : null
    };
  });

  const last = rows[0] || null;
  const evaluations = rows.filter((r) => r.mode === "evaluation");

  const routineMap = new Map();
  rows.forEach((r) => {
    if (!r.routine?.id) return;
    const cur = routineMap.get(r.routine.id) || { id: r.routine.id, name: r.routine.name || "Rutina", sessions: 0, last: r.date, attempts: 0, made: 0 };
    cur.sessions += 1;
    if (r.date > cur.last) cur.last = r.date;
    cur.attempts += r.fg?.attempts || 0;
    cur.made += r.fg?.made || 0;
    routineMap.set(r.routine.id, cur);
  });
  const routines = [...routineMap.values()].sort((a, b) => b.last.localeCompare(a.last));

  const goals = (profile.goals || [])
    .filter((g) => isShootingGoal(g) && g.status !== "archived")
    .map((g) => ({ goal: g, measure: measureGoal(g, profile, { today, criteria }) }));

  return { last, evaluations, routines, goals, sessions: rows };
}
