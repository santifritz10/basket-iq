/**
 * Shooting Lab — etapa 4 (entrenamiento): reglas del servidor para rutinas, desafíos y plan sugerido.
 *
 * - Rutinas: misma tabla training_routines (lib/player-dev/plan-core.js). Shooting Lab solo suma
 *   datos (019) y su propio módulo; Jugadores Lab y Training Lab las siguen leyendo igual.
 * - Desafíos: son objetivos del sistema existente (player_goals) con métricas de lanzamiento. No hay
 *   un segundo sistema de objetivos; el progreso se calcula con measureGoal (datos realizados).
 * - Plan sugerido: se calcula con lo realizado por el jugador y el catálogo de la Academia; no escribe nada.
 */
import { DevError, loadProfile, today as todayISO } from "../player-dev/core.js";
import { measureGoal, metricCatalog, shootingDays, inPeriod } from "../player-dev/goals.js";
import { createRoutine, isRoutine019Missing, softPlan, updateRoutine, userTrainings } from "../player-dev/plan-core.js";
import { isUuid } from "../player-dev/model.js";
import { tagBreakdown } from "./analysis.js";
import { emptyZoneMap, summarizeZoneMap } from "./model.js";
import { buildShootingPlan } from "./plan.js";
import { catalogIndex, duplicateDraft, resolvedModels } from "./routines.js";

/** ¿Está la 019? Se prueba leyendo la columna (sin tocar datos). */
async function routines019(db) {
  const r = await db.from("training_routines").select("details").limit(1);
  if (!r.error) return true;
  if (isRoutine019Missing(r.error)) return false;
  return null; // otra causa (por ejemplo, falta la 014): lo informa loadPlanning
}

export async function loadShootingRoutines(db, userId, { catalog = [] } = {}) {
  const flags = { installed: true };
  const routines = softPlan(await db.from("training_routines").select("*").eq("owner_user_id", userId).order("updated_at", { ascending: false }), [], flags) || [];
  const idx = catalogIndex(catalog);
  return {
    schema: { plan: flags.installed, details: flags.installed ? await routines019(db) : false },
    routines,
    models: resolvedModels(idx),
    trainings: await userTrainings(db, userId)
  };
}

function shootingBody(body) {
  return { ...(body || {}), module: "shooting", focus: body?.focus || "Lanzamiento" };
}

export async function createShootingRoutine(db, userId, body, { articles = [], catalog = [] } = {}) {
  return createRoutine(db, userId, shootingBody(body), { articles, catalogByKey: catalogIndex(catalog) });
}

export async function updateShootingRoutine(db, userId, routineId, body, { articles = [], catalog = [] } = {}) {
  return updateRoutine(db, userId, routineId, body || {}, { articles, catalogByKey: catalogIndex(catalog) });
}

/** Copia propia de una rutina (la original no cambia). Idempotente con client_request_id. */
export async function duplicateShootingRoutine(db, userId, routineId, body, deps) {
  if (!isUuid(routineId)) throw new DevError("Rutina inexistente.", 404, "not_found");
  const original = softPlan(await db.from("training_routines").select("*").eq("id", routineId).eq("owner_user_id", userId).maybeSingle(), null, { installed: true });
  if (!original) throw new DevError("Rutina inexistente.", 404, "not_found");
  const draft = duplicateDraft(original);
  return createShootingRoutine(db, userId, { ...draft, name: body?.name || draft.name, client_request_id: body?.client_request_id }, deps);
}

// ---------------------------------------------------------------------------
// Desafíos (objetivos de lanzamiento del sistema de objetivos existente)
// ---------------------------------------------------------------------------

const isShootingMetric = (key) => String(key || "").startsWith("shoot.");

/** Métricas de lanzamiento que se pueden usar como desafío (las mismas de Jugadores Lab). */
export function shootingMetrics() {
  return metricCatalog([]).filter((m) => isShootingMetric(m.key));
}

/**
 * Desafíos de un jugador: sus objetivos con métrica de lanzamiento y el progreso calculado con lo
 * realizado. También devuelve la última evaluación de lanzamiento como referencia inicial posible.
 */
export async function loadChallenges(db, userId, playerId, { today = todayISO() } = {}) {
  const profile = await loadProfile(db, userId, playerId);
  const days = shootingDays(profile);
  const goals = (profile.goals || [])
    .filter((g) => isShootingMetric(g.metric_key))
    .map((g) => {
      const m = measureGoal(g, profile, { today, days });
      return {
        ...g,
        measure: {
          value: m.value,
          sample: m.sample,
          sampleUnit: m.sampleUnit,
          minSample: m.minSample,
          enough: m.enough,
          progress: m.progress,
          meets: m.meets,
          reached: m.reached,
          overdue: m.overdue,
          period: m.period,
          evidence: m.evidence,
          series: m.series.slice(-20)
        }
      };
    });
  const evals = days.filter((d) => d.mode === "evaluation").map((d) => ({ date: d.date, ...summarizeZoneMap(d.map).fg }));
  const lastEval = evals.length ? evals[evals.length - 1] : null;
  return {
    schema: profile.schema,
    access_level: profile.access_level,
    player: pickPlayer(profile.player),
    goals,
    lastEvaluation: lastEval ? { date: lastEval.date, attempts: lastEval.attempts, made: lastEval.made } : null,
    metrics: shootingMetrics()
  };
}

function pickPlayer(p) {
  return p ? { id: p.id, display_name: p.display_name, category: p.category || null, level: p.level || null, position: p.position || null, team: p.team || null } : null;
}

// ---------------------------------------------------------------------------
// Plan sugerido
// ---------------------------------------------------------------------------

const WINDOWS = { 30: 30, 90: 90, 180: 180, 365: 365 };

function minusDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Plan de tiro sugerido para un jugador (no guarda nada). */
export async function suggestPlan(db, userId, playerId, query = {}, { catalog = [], today = todayISO() } = {}) {
  const profile = await loadProfile(db, userId, playerId);
  const windowDays = WINDOWS[Number(query.days)] || 90;
  const from = minusDays(today, windowDays);
  const days = shootingDays(profile).filter((d) => inPeriod(d.date, from, today));
  const byZone = emptyZoneMap();
  days.forEach((d) =>
    Object.keys(byZone).forEach((z) => {
      byZone[z].attempts += d.map[z]?.attempts || 0;
      byZone[z].made += d.map[z]?.made || 0;
    })
  );
  const entries = days.flatMap((d) => d.entries || []);
  const goals = (profile.goals || []).filter((g) => g.status === "active" && isShootingMetric(g.metric_key));
  const minSample = Math.max(5, Math.min(200, Number(query.minSample) || 20));
  const plan = buildShootingPlan({
    byZone,
    sessions: days.length,
    tagRows: tagBreakdown(entries, minSample),
    goals,
    player: profile.player,
    catalog,
    conditions: { minutes: query.minutes, players: query.players, hoops: query.hoops },
    minSample
  });
  return { player: pickPlayer(profile.player), window: { days: windowDays, from, to: today }, plan, byZone };
}

