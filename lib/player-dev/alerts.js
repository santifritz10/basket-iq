/**
 * Panel principal ← Jugadores (avisos).
 *
 * Arma avisos cortos para la portada a partir de lo que el entrenador ya cargó en
 * Jugadores: asistencia, objetivos, evaluaciones e informes. Solo aparece algo cuando
 * hay algo para mirar. No escribe nada y no deduce resultados: un objetivo nunca se da
 * por cumplido solo, y una falta justificada no cuenta como falta.
 *
 * Reglas (fijas, sin IA):
 * - Asistencia: en los últimos 30 días, 2 o más ausencias (sin justificar) entre sus
 *   últimos 4 registros.
 * - Objetivos activos: vencidos (fecha límite pasada) o que vencen en los próximos 14 días.
 * - Objetivos activos sin ninguna medición ni nota en 30 días (desde que se crearon o desde
 *   la última), solo si no entran en el punto anterior.
 * - Evaluaciones: jugadores sin evaluación en los últimos 60 días (se informa el total, no
 *   uno por uno, para no llenar la portada).
 * - Informes: los borradores propios.
 * Solo jugadores activos a los que el usuario tiene acceso (player_members activo).
 */
import { accessMap, chunks, fetchAll } from "../shooting/lab-core.js";

export const ALERT_RULES = { attendanceDays: 30, attendanceWindow: 4, absencesMin: 2, dueSoonDays: 14, staleGoalDays: 30, assessmentDays: 60 };

function keyOf(d) {
  return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
}
function addDays(key, n) {
  const d = new Date(key + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return keyOf(d);
}
function diffDays(a, b) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
}
function shortDate(key) {
  const [, m, d] = String(key).split("-");
  return Number(d) + "/" + Number(m);
}
const day = (v) => String(v || "").slice(0, 10);

/**
 * Pura: recibe filas ya leídas y devuelve { alerts, counts }.
 * data = { players: [{ id, display_name }], attendance: [{ player_id, trained_on, status }],
 *          goals: [{ id, player_id, title, body, due_on, created_at }], checkins: [{ goal_id, measured_on, created_at, voided_at }],
 *          assessments: [{ player_id, assessed_on, voided_at }], drafts: [{ id, player_id, title }] }
 */
export function buildAlerts(data, today) {
  const R = ALERT_RULES;
  const players = (data.players || []).filter((p) => p && p.id);
  const byId = new Map(players.map((p) => [p.id, p]));
  const name = (id) => byId.get(id)?.display_name || "Jugador";
  const alerts = [];

  // Asistencia
  const fromAtt = addDays(today, -R.attendanceDays);
  const attBy = new Map();
  (data.attendance || []).forEach((a) => {
    if (!byId.has(a.player_id) || day(a.trained_on) < fromAtt || day(a.trained_on) > today) return;
    (attBy.get(a.player_id) || attBy.set(a.player_id, []).get(a.player_id)).push(a);
  });
  attBy.forEach((rows, pid) => {
    const last = rows.sort((x, y) => (day(x.trained_on) < day(y.trained_on) ? 1 : -1)).slice(0, R.attendanceWindow);
    const absent = last.filter((r) => r.status === "absent").length;
    if (absent >= R.absencesMin) {
      alerts.push({ kind: "attendance", severity: absent >= 3 ? 2 : 1, playerId: pid, player: name(pid), tab: "training",
        text: "Faltó a " + absent + " de sus últimos " + last.length + " entrenamientos" });
    }
  });

  // Objetivos
  const lastTouch = new Map();
  (data.checkins || []).forEach((c) => {
    if (c.voided_at) return;
    const d = day(c.measured_on) || day(c.created_at);
    if (d && (!lastTouch.has(c.goal_id) || lastTouch.get(c.goal_id) < d)) lastTouch.set(c.goal_id, d);
  });
  const soon = addDays(today, R.dueSoonDays);
  (data.goals || []).forEach((g) => {
    if (!byId.has(g.player_id)) return;
    const title = String(g.title || g.body || "Objetivo").trim().slice(0, 80);
    const due = day(g.due_on);
    if (due && due < today) {
      alerts.push({ kind: "goal_overdue", severity: 2, playerId: g.player_id, player: name(g.player_id), tab: "goals", text: "Objetivo vencido el " + shortDate(due) + ": " + title });
      return;
    }
    if (due && due <= soon) {
      const n = diffDays(today, due);
      alerts.push({ kind: "goal_due", severity: 1, playerId: g.player_id, player: name(g.player_id), tab: "goals",
        text: "Objetivo que vence " + (n === 0 ? "hoy" : n === 1 ? "mañana" : "el " + shortDate(due)) + ": " + title });
      return;
    }
    const touched = lastTouch.get(g.id) || day(g.created_at);
    if (touched && diffDays(touched, today) >= R.staleGoalDays) {
      alerts.push({ kind: "goal_stale", severity: 0, playerId: g.player_id, player: name(g.player_id), tab: "goals",
        text: "Hace " + diffDays(touched, today) + " días que no revisás: " + title });
    }
  });

  // Evaluaciones (resumen)
  const lastEval = new Map();
  (data.assessments || []).forEach((a) => {
    if (a.voided_at) return;
    const d = day(a.assessed_on);
    if (d && (!lastEval.has(a.player_id) || lastEval.get(a.player_id) < d)) lastEval.set(a.player_id, d);
  });
  const fromEval = addDays(today, -R.assessmentDays);
  const notEvaluated = players.filter((p) => !lastEval.has(p.id) || lastEval.get(p.id) < fromEval);

  // Informes en borrador (propios)
  const drafts = (data.drafts || []).filter((r) => byId.has(r.player_id));

  alerts.sort((a, b) => b.severity - a.severity || a.player.localeCompare(b.player, "es"));
  return {
    alerts,
    counts: {
      players: players.length,
      attendance: alerts.filter((a) => a.kind === "attendance").length,
      goals: alerts.filter((a) => a.kind.indexOf("goal") === 0).length,
      notEvaluated: notEvaluated.length,
      drafts: drafts.length
    },
    draft: drafts[0] ? { id: drafts[0].id, playerId: drafts[0].player_id, player: name(drafts[0].player_id) } : null
  };
}

function missingTable(error) {
  const code = String(error?.code || "");
  // fetchAll convierte "tabla o columna inexistente" en shooting_lab_not_installed.
  return code === "42P01" || code === "PGRST205" || code === "PGRST204" || code === "42703" || code === "shooting_lab_not_installed";
}

/** Lee una tabla por jugadores; si la tabla o una columna no existen (migración sin correr), devuelve []. */
async function readByPlayers(db, table, columns, ids, extra) {
  const rows = [];
  for (const part of chunks(ids)) {
    try {
      const r = await fetchAll(() => {
        let q = db.from(table).select(columns).in("player_id", part);
        if (extra) q = extra(q);
        return q.order("player_id", { ascending: true });
      });
      rows.push(...r.rows);
    } catch (error) {
      if (missingTable(error)) return [];
      throw error;
    }
  }
  return rows;
}

/** Lectura con permisos. today = "YYYY-MM-DD" del entrenador (por defecto, hoy en UTC). */
export async function loadPlayerAlerts(db, userId, { today } = {}) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(String(today || "")) ? today : keyOf(new Date());
  const access = await accessMap(db, userId);
  const ids = Object.keys(access);
  if (!ids.length) return buildAlerts({}, t);
  const players = [];
  for (const part of chunks(ids)) {
    const r = await fetchAll(() => db.from("players").select("id, display_name, status").in("id", part).order("id", { ascending: true }));
    players.push(...r.rows.filter((p) => p.status !== "archived"));
  }
  const pids = players.map((p) => p.id);
  const from = addDays(t, -ALERT_RULES.attendanceDays);
  const [attendance, goals, assessments, drafts] = await Promise.all([
    readByPlayers(db, "player_attendance", "player_id, trained_on, status", pids, (q) => q.gte("trained_on", from)),
    readByPlayers(db, "player_goals", "id, player_id, title, body, due_on, created_at", pids, (q) => q.eq("status", "active")),
    readByPlayers(db, "player_assessments", "player_id, assessed_on, voided_at", pids, (q) => q.gte("assessed_on", addDays(t, -ALERT_RULES.assessmentDays))),
    readByPlayers(db, "player_reports", "id, player_id, title, status, created_by_user_id", pids, (q) => q.eq("status", "draft").eq("created_by_user_id", userId))
  ]);
  const goalIds = goals.map((g) => g.id);
  const checkins = [];
  for (const part of chunks(goalIds)) {
    try {
      const r = await fetchAll(() => db.from("player_goal_checkins").select("goal_id, measured_on, created_at, voided_at").in("goal_id", part).order("goal_id", { ascending: true }));
      checkins.push(...r.rows);
    } catch (error) {
      if (!missingTable(error)) throw error;
      break;
    }
  }
  return buildAlerts({ players, attendance, goals, checkins, assessments, drafts }, t);
}
