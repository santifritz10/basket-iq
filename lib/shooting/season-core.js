/**
 * Shooting Lab — etapa 5: lo que Season Lab muestra de lanzamiento en un ciclo (solo lectura).
 *
 * Season Lab guarda en el ciclo qué rutinas, objetivos y evaluaciones de lanzamiento se prevén
 * (referencias, en annual_plans). Esto calcula lo realizado con lo registrado en Shooting Lab:
 * - solo jugadores que el usuario puede ver (loadOverview ya aplica permisos);
 * - sin sesiones archivadas, borradores ni canceladas;
 * - los objetivos se miden, nunca se marcan cumplidos (lo confirma el entrenador);
 * - no crea sesiones ni entrenamientos.
 */
import { measureGoal } from "../player-dev/goals.js";
import { softPlan } from "../player-dev/plan-core.js";
import { legacyZonesToMap, summarizeEntries, summarizeZoneMap } from "./model.js";
import { chunks, fetchAll, loadOverview } from "./lab-core.js";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COUNTED = (s) => s.status !== "archived" && s.status !== "draft" && s.status !== "cancelled";

export class SeasonShootingError extends Error {
  constructor(message, status = 400, code = "invalid") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function normTxt(v) {
  return String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function idList(v) {
  return [...new Set(String(v || "").split(",").map((x) => x.trim()).filter(Boolean))].slice(0, 40);
}

export function parseSeasonQuery(q = {}) {
  const from = String(q.from || "");
  const to = String(q.to || "");
  if (!DATE.test(from) || !DATE.test(to) || from > to) throw new SeasonShootingError("El ciclo necesita fecha de inicio y de fin válidas.", 400, "invalid_range");
  return {
    from,
    to,
    routineIds: idList(q.routines),
    goalIds: idList(q.goals),
    category: normTxt(q.category).slice(0, 80),
    team: normTxt(q.team).slice(0, 80)
  };
}

/** Jugadores del plan: misma regla que Season Lab (categoría o equipo). Sin ninguno de los dos, todos los visibles. */
export function planPlayers(players, { category, team }) {
  if (!category && !team) return players;
  return players.filter((p) => (category && normTxt(p.category) === category) || (team && normTxt(p.team) === team));
}

/** Totales de una sesión contando solo a los jugadores del plan (y el histórico de un solo jugador). */
function sessionTotals(session, entries, playerSet) {
  if (session.recording_mode === "entries") {
    return summarizeEntries((entries || []).filter((e) => e.player_id && playerSet.has(e.player_id)));
  }
  if (session.provenance === "legacy_single" && playerSet.has(session.player_ids[0])) return summarizeZoneMap(legacyZonesToMap(session.legacy_zones));
  return null; // grupal histórica sin atribución: no se reparte
}

/**
 * Cálculo puro (sin base de datos) para poder probarlo:
 * overview = { players, sessions, entries }, goals = player_goals de lanzamiento, checkins.
 */
export function buildSeasonShooting({ overview, routines = [], goals = [], checkins = [], query, today }) {
  const players = planPlayers(overview.players || [], query);
  const playerSet = new Set(players.map((p) => p.id));
  const entriesBySession = {};
  (overview.entries || []).forEach((e) => (entriesBySession[e.session_id] = entriesBySession[e.session_id] || []).push(e));

  const inCycle = (overview.sessions || []).filter(
    (s) => COUNTED(s) && String(s.fecha) >= query.from && String(s.fecha) <= query.to && (s.player_ids || []).some((id) => playerSet.has(id))
  );

  const totals = { sessions: 0, attempts: 0, made: 0, ftAttempts: 0, ftMade: 0, unattributed: 0 };
  const rows = inCycle.map((s) => {
    const t = sessionTotals(s, entriesBySession[s.id], playerSet);
    totals.sessions += 1;
    if (!t) totals.unattributed += 1;
    else {
      totals.attempts += t.fg.attempts;
      totals.made += t.fg.made;
      totals.ftAttempts += t.ft.attempts;
      totals.ftMade += t.ft.made;
    }
    return {
      id: s.id,
      name: s.nombre,
      date: String(s.fecha).slice(0, 10),
      mode: s.session_mode || null,
      routine_id: s.config?.routine_ref?.id || null,
      routine_name: s.config?.routine_ref?.name || null,
      fg: t ? { attempts: t.fg.attempts, made: t.fg.made } : null
    };
  });

  const routineById = Object.fromEntries(routines.map((r) => [r.id, r]));
  const linkedRoutines = query.routineIds.map((id) => {
    const done = rows.filter((r) => r.routine_id === id);
    return {
      id,
      name: routineById[id]?.name || done[0]?.routine_name || "Rutina eliminada o sin acceso",
      exists: Boolean(routineById[id]),
      sessions: done.length,
      last: done.length ? done.map((d) => d.date).sort().pop() : null,
      attempts: done.reduce((a, d) => a + (d.fg?.attempts || 0), 0),
      made: done.reduce((a, d) => a + (d.fg?.made || 0), 0)
    };
  });
  const otherRoutineSessions = rows.filter((r) => r.routine_id && !query.routineIds.includes(r.routine_id)).length;

  const evaluations = rows.filter((r) => r.mode === "evaluation").map((r) => ({ id: r.id, name: r.name, date: r.date, fg: r.fg }));

  // Objetivos: se miden con lo realizado del jugador (mismo cálculo que Jugadores Lab).
  const nameOf = Object.fromEntries(players.map((p) => [p.id, p.display_name]));
  const profileFor = (pid) => ({
    sessions: (overview.sessions || []).filter((s) => (s.player_ids || []).includes(pid)),
    entries: (overview.entries || []).filter((e) => e.player_id === pid),
    checkins: checkins.filter((c) => c.player_id === pid),
    stats: [],
    assessments: []
  });
  const profiles = {};
  const measured = goals
    .filter((g) => playerSet.has(g.player_id))
    .map((g) => {
      profiles[g.player_id] = profiles[g.player_id] || profileFor(g.player_id);
      const m = measureGoal(g, profiles[g.player_id], { today });
      return {
        id: g.id,
        player_id: g.player_id,
        player_name: nameOf[g.player_id] || "Jugador",
        title: g.title || g.body || "Objetivo",
        status: g.status,
        linked: query.goalIds.includes(g.id),
        target: g.target_value == null ? null : Number(g.target_value),
        unit: m.metric?.unit || "",
        value: m.value,
        sample: m.sample,
        sampleUnit: m.sampleUnit,
        enough: m.enough,
        meets: m.meets,
        // «reached» es solo lo que dice la medición; el estado lo cambia el entrenador en el perfil.
        reached: m.reached
      };
    });

  return {
    range: { from: query.from, to: query.to },
    players: players.length,
    totals,
    sessions: rows,
    linkedRoutines,
    otherRoutineSessions,
    evaluations,
    goals: measured.filter((g) => g.linked),
    available: {
      routines: routines.map((r) => ({ id: r.id, name: r.name, shooting: r.module === "shooting" })),
      goals: measured.filter((g) => g.status === "active" || g.linked).map(({ id, title, player_name, status }) => ({ id, title, player_name, status }))
    }
  };
}

export async function loadSeasonShooting(db, userId, rawQuery, { today }) {
  const query = parseSeasonQuery(rawQuery);
  const overview = await loadOverview(db, userId, { includeArchived: false });
  const ids = (overview.players || []).map((p) => p.id);
  const flags = { installed: true };
  const routines =
    softPlan(await db.from("training_routines").select("id, name, module, updated_at").eq("owner_user_id", userId).order("updated_at", { ascending: false }), [], flags) || [];
  let goals = [];
  let checkins = [];
  if (ids.length) {
    try {
      for (const part of chunks(ids)) {
        goals.push(...(await fetchAll(() => db.from("player_goals").select("*").in("player_id", part).order("id", { ascending: true }))).rows);
      }
      goals = goals.filter((x) => String(x.metric_key || "").startsWith("shoot."));
      for (const part of chunks(goals.map((x) => x.id))) {
        checkins.push(...(await fetchAll(() => db.from("player_goal_checkins").select("*").in("goal_id", part).is("voided_at", null).order("id", { ascending: true }))).rows);
      }
    } catch {
      // Sin las tablas de objetivos (013) se muestra lo realizado igual, sin objetivos.
      goals = [];
      checkins = [];
    }
  }
  return buildSeasonShooting({ overview, routines, goals: goals.filter((g) => g.status !== "archived"), checkins, query, today });
}
