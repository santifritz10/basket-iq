import "server-only";
import { createSupabaseServiceServerClient } from "@/lib/server/supabase";
import { playerDomainFlags } from "@/lib/server/player-domain-flags";
import { recordActivityEvent } from "@/services/server/activity-service";
import * as core from "@/lib/shooting/lab-core";
import * as trainingCore from "@/lib/shooting/training-core";
import * as seasonCore from "@/lib/shooting/season-core";
import * as assistantCore from "@/lib/shooting/assistant-core";
import { generateAssistantReply } from "@/lib/server/assistant/gemini";
import { checkRateLimit } from "@/lib/server/assistant/rate-limit";
import { buildSystemInstruction } from "@/lib/server/assistant/prompts";
import { SHOOTING_AREAS, catalogList } from "@/lib/shooting/routines";
import { LIBRARY_ARTICLES, getShootingCatalog } from "@/lib/server/academy-library";

/**
 * Shooting Lab escribe solo en el modelo relacional. Si el modo relacional
 * no está activo, los jugadores viven en el JSON antiguo y no hay a quién
 * atribuir un tiro: se bloquea con un aviso claro.
 */
function requireRelationalMode() {
  if (!playerDomainFlags.write) {
    throw new core.LabError(
      "Shooting Lab necesita el modo de jugadores relacional (PLAYER_CENTRIC_ENABLED).",
      409,
      "player_domain_inactive"
    );
  }
}

function db() {
  return createSupabaseServiceServerClient();
}

async function onActivity(userId, { playerId, eventType, entityId, summary, metadata }) {
  try {
    await recordActivityEvent({
      playerId,
      actorUserId: userId,
      eventType,
      entityType: "shooting_session",
      entityId,
      summary,
      metadata: metadata || {}
    });
  } catch (error) {
    // El registro de actividad nunca debe impedir guardar los tiros.
    console.warn("[ShootingLab] activity event failed", error?.message || error);
  }
}

// Qué migraciones están instaladas: se consulta como mucho una vez por minuto.
let featuresCache = { at: 0, value: null };
async function labFeatures(client) {
  if (featuresCache.value && Date.now() - featuresCache.at < 60_000) return featuresCache.value;
  const schema = await core.schemaStatus(client);
  const value = { registro: schema.registro === true };
  // Solo se recuerda cuando está instalada: así, apenas se corre la migración, se detecta.
  if (value.registro) featuresCache = { at: Date.now(), value };
  return value;
}

async function deps(userId, client) {
  return { onActivity: (e) => onActivity(userId, e), features: await labFeatures(client) };
}

export function shootingLabMode() {
  return { relational: playerDomainFlags.write, realtime: playerDomainFlags.realtime };
}

export async function getShootingLabOverview(userId) {
  const mode = shootingLabMode();
  if (!mode.relational) return { mode, schema: { installed: false }, players: [], sessions: [], entries: [], goals: [] };
  const client = db();
  const schema = await core.schemaStatus(client);
  if (!schema.installed) {
    const players = await core.listPlayersForLab(client, userId);
    return { mode, schema, players, sessions: [], entries: [], goals: [] };
  }
  const overview = await core.loadOverview(client, userId);
  return { mode, schema, ...overview };
}

/** Inicio de Shooting Lab: jugadores + resumen liviano (sin registros individuales). */
export async function getShootingLabHome(userId) {
  const mode = shootingLabMode();
  if (!mode.relational) return { mode, schema: { installed: false }, players: [], summary: null };
  const client = db();
  const schema = await core.schemaStatus(client);
  if (!schema.installed) {
    const players = await core.listPlayersForLab(client, userId);
    return { mode, schema, players, summary: null };
  }
  const home = await core.loadHomeSummary(client, userId);
  return { mode, schema, ...home };
}

export async function getShootingLabSession(userId, sessionId) {
  requireRelationalMode();
  return core.loadSession(db(), userId, sessionId);
}

export async function createShootingLabSession(userId, body) {
  requireRelationalMode();
  const client = db();
  return core.createSession(client, userId, body, await deps(userId, client));
}

export async function updateShootingLabSession(userId, sessionId, body) {
  requireRelationalMode();
  const client = db();
  return core.updateSession(client, userId, sessionId, body, await deps(userId, client));
}

export async function duplicateShootingLabSession(userId, sessionId, body) {
  requireRelationalMode();
  const client = db();
  return core.duplicateSession(client, userId, sessionId, body, await deps(userId, client));
}

export async function deleteShootingLabSession(userId, sessionId, body) {
  requireRelationalMode();
  const client = db();
  return core.deleteSession(client, userId, sessionId, body, await deps(userId, client));
}

export async function addShootingLabEntries(userId, sessionId, items) {
  requireRelationalMode();
  const client = db();
  return core.addEntries(client, userId, sessionId, items, { features: await labFeatures(client) });
}

export async function voidShootingLabEntry(userId, sessionId, entryId) {
  requireRelationalMode();
  return core.voidEntry(db(), userId, sessionId, entryId);
}

export async function getShootingAssessments(userId, playerId) {
  requireRelationalMode();
  return core.loadShootingAssessments(db(), userId, playerId);
}

// --- Etapa 4: rutinas, desafíos y plan sugerido ---
// Las rutinas son las de training_routines (las mismas de Jugadores Lab y Training Lab) y los
// desafíos son objetivos de player_goals: no hay estructuras paralelas.

function trainingDeps() {
  return { articles: LIBRARY_ARTICLES, catalog: getShootingCatalog() };
}

export function getShootingCatalogList() {
  return { areas: SHOOTING_AREAS, exercises: catalogList(getShootingCatalog()) };
}

export function getShootingExercise(key) {
  const entry = getShootingCatalog().find((x) => x.key === key);
  if (!entry) throw new core.LabError("Ese ejercicio no está en la Academia.", 404, "not_found");
  return { exercise: entry };
}

export async function getShootingRoutines(userId) {
  requireRelationalMode();
  return trainingCore.loadShootingRoutines(db(), userId, { catalog: getShootingCatalog() });
}

export async function createShootingRoutine(userId, body) {
  requireRelationalMode();
  return trainingCore.createShootingRoutine(db(), userId, body, trainingDeps());
}

export async function updateShootingRoutine(userId, routineId, body) {
  requireRelationalMode();
  return trainingCore.updateShootingRoutine(db(), userId, routineId, body, trainingDeps());
}

export async function duplicateShootingRoutine(userId, routineId, body) {
  requireRelationalMode();
  return trainingCore.duplicateShootingRoutine(db(), userId, routineId, body, trainingDeps());
}

export async function getShootingChallenges(userId, playerId) {
  requireRelationalMode();
  return trainingCore.loadChallenges(db(), userId, playerId);
}

export async function getShootingPlan(userId, playerId, query) {
  requireRelationalMode();
  return trainingCore.suggestPlan(db(), userId, playerId, query, { catalog: getShootingCatalog() });
}

// --- Etapa 5: Season Lab, asistente ---

/** Lanzamiento previsto vs realizado en un ciclo de Season Lab (solo lectura). */
export async function getSeasonShooting(userId, query) {
  requireRelationalMode();
  return seasonCore.loadSeasonShooting(db(), userId, query, { today: new Date().toISOString().slice(0, 10) });
}

/** Asistente opcional: solo a pedido, con datos anonimizados y ejercicios validados contra la Academia. */
export async function askShootingAssistant(userId, body) {
  requireRelationalMode();
  const client = db();
  const catalog = getShootingCatalog();
  return assistantCore.askShootingAssistant(userId, body, {
    generate: generateAssistantReply,
    rateLimit: checkRateLimit,
    buildInstruction: (sections) => buildSystemInstruction("tecnico", sections, { persistent: false }),
    catalog,
    loadPlan: (playerId, c) =>
      trainingCore.suggestPlan(client, userId, playerId, { minutes: c.minutes ?? undefined, players: c.players ?? undefined, hoops: c.hoops ?? undefined, days: 90 }, { catalog })
  });
}
