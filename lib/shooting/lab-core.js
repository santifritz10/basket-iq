/**
 * Shooting Lab — reglas del servidor (permisos, persistencia, anti-duplicados).
 * Recibe el cliente de Supabase por parámetro (`db`) para poder probarse sin red.
 * Lo usa services/server/shooting-lab-service.js con la clave de servicio:
 * por eso TODAS las verificaciones de permisos se hacen acá.
 */
import {
  isUuid,
  sessionProvenance,
  summarizeEntries,
  validateEntryInput,
  zonesCacheFromEntries
} from "./model.js";
import { buildHomeSummary, fieldLineFromZones } from "./home.js";
import { normalizeMode, validateSessionConfig } from "./session-config.js";

const RANK = { viewer: 1, editor: 2, admin: 3 };
const MAX_BATCH = 200;
const MAX_SESSIONS = 2000;
const PAGE = 1000; // PostgREST devuelve como máximo 1000 filas por consulta
const ID_CHUNK = 100; // listas «in (...)» cortas para no exceder el largo de la URL

export function chunks(list, size = ID_CHUNK) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/**
 * Lee TODAS las filas de una consulta, de a páginas (sin esto, PostgREST corta en
 * 1000 filas en silencio y el análisis quedaría incompleto). makeQuery() debe
 * devolver una consulta nueva con un orden estable. Devuelve { rows, truncated }.
 */
export async function fetchAll(makeQuery, { max = Infinity } = {}) {
  const rows = [];
  for (let from = 0; from < max; from += PAGE) {
    const page = check(await makeQuery().range(from, Math.min(from + PAGE, max) - 1)) || [];
    rows.push(...page);
    if (page.length < Math.min(PAGE, max - from)) return { rows, truncated: false };
  }
  return { rows, truncated: rows.length >= max };
}

export const SESSION_STATUSES = ["draft", "in_progress", "paused", "completed", "cancelled", "archived"];
/** Estados que admiten registros nuevos. */
const OPEN_STATUSES = ["draft", "in_progress"];

function requireRegistro(features, what) {
  if (features && features.registro === false) {
    throw new LabError(`Para ${what} falta correr la migración docs/sql/018-shooting-lab-registro.sql en Supabase.`, 409, "registro_not_installed");
  }
}

export class LabError extends Error {
  constructor(message, status = 400, code = "bad_request") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function satisfies(level, min) {
  return (RANK[level] || 0) >= (RANK[min] || 0);
}

/** Traduce errores de "tabla o columna inexistente" a un aviso entendible. */
export function isNotInstalledError(error) {
  const code = String(error?.code || "");
  const msg = String(error?.message || "");
  return (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST205" ||
    code === "PGRST204" ||
    /shooting_entries|recording_mode/.test(msg) && /does not exist|schema cache|Could not find/i.test(msg)
  );
}

function check(result) {
  if (result.error) {
    if (isNotInstalledError(result.error)) {
      throw new LabError(
        "Falta correr la migración docs/sql/011-shooting-lab.sql en Supabase.",
        503,
        "shooting_lab_not_installed"
      );
    }
    throw result.error;
  }
  return result.data;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function cleanName(value) {
  const name = String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  return name || "Sesión de tiro";
}

function cleanDate(value) {
  const s = String(value || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : today();
}

function cleanNotes(value) {
  if (value == null) return null;
  const s = String(value).trim().slice(0, 2000);
  return s || null;
}

// ---------------------------------------------------------------------------
// Accesos
// ---------------------------------------------------------------------------

/** { [playerId]: 'viewer'|'editor'|'admin' } para los jugadores con membresía activa. */
export async function accessMap(db, userId, playerIds = null) {
  const base = () => db.from("player_members").select("player_id, access_level").eq("user_id", userId).eq("status", "active");
  let rows = [];
  if (playerIds) {
    if (!playerIds.length) return {};
    for (const ids of chunks(playerIds)) rows.push(...(await fetchAll(() => base().in("player_id", ids).order("player_id", { ascending: true }))).rows);
  } else {
    rows = (await fetchAll(() => base().order("player_id", { ascending: true }))).rows;
  }
  const map = {};
  (rows || []).forEach((r) => {
    map[r.player_id] = r.access_level;
  });
  return map;
}

function requireAll(access, playerIds, min, message) {
  const missing = playerIds.filter((pid) => !satisfies(access[pid], min));
  if (missing.length) throw new LabError(message || "No tenés permiso sobre todos los jugadores de la sesión.", 403, "forbidden");
}

async function loadParticipants(db, sessionIds) {
  if (!sessionIds.length) return {};
  const rows = [];
  for (const ids of chunks(sessionIds)) {
    const r = await fetchAll(() => db.from("shooting_session_players").select("session_id, player_id").in("session_id", ids).order("session_id", { ascending: true }));
    rows.push(...r.rows);
  }
  const map = {};
  rows.forEach((r) => {
    (map[r.session_id] = map[r.session_id] || []).push(r.player_id);
  });
  return map;
}

/** Carga una sesión y verifica que el usuario tenga acceso a algún participante. */
async function loadSessionForUser(db, userId, sessionId) {
  if (!isUuid(sessionId)) throw new LabError("Sesión inexistente.", 404, "not_found");
  const session = check(await db.from("shooting_sessions").select("*").eq("id", sessionId).maybeSingle());
  if (!session) throw new LabError("Sesión inexistente.", 404, "not_found");
  const participants = (await loadParticipants(db, [sessionId]))[sessionId] || [];
  const access = await accessMap(db, userId, participants);
  const visible = participants.filter((pid) => satisfies(access[pid], "viewer"));
  // Sin participantes visibles la sesión no existe para este usuario.
  if (!visible.length) throw new LabError("Sesión inexistente.", 404, "not_found");
  return { session, participants, visible, access };
}

/** Registros que el usuario puede ver: de jugadores accesibles + colectivos. */
function visibleEntries(entries, access) {
  return (entries || []).filter((e) => (e.player_id ? satisfies(access[e.player_id], "viewer") : true));
}

function publicEntry(e) {
  return {
    id: e.id,
    session_id: e.session_id,
    player_id: e.player_id,
    scope: e.scope,
    entry_type: e.entry_type,
    zone_id: e.zone_id,
    tags: e.tags || [],
    attempts: e.attempts,
    made: e.made,
    x_m: e.x_m == null ? null : Number(e.x_m),
    y_m: e.y_m == null ? null : Number(e.y_m),
    seq: e.seq,
    recorded_at: e.recorded_at,
    client_entry_id: e.client_entry_id,
    station_key: e.station_key || null,
    voided_at: e.voided_at,
    created_by_user_id: e.created_by_user_id,
    created_at: e.created_at
  };
}

function publicSession(session, participants, access, { hiddenCount = 0 } = {}) {
  const playerIds = participants.filter((pid) => satisfies(access[pid], "viewer"));
  const canEdit = playerIds.length > 0 && participants.every((pid) => satisfies(access[pid], "editor"));
  const canDelete = playerIds.length > 0 && participants.every((pid) => satisfies(access[pid], "admin"));
  const base = {
    id: session.id,
    nombre: session.nombre,
    fecha: session.fecha,
    status: session.status || "completed",
    recording_mode: session.recording_mode || "legacy_zones",
    notes: session.notes || null,
    finished_at: session.finished_at || null,
    archived_at: session.archived_at || null,
    paused_at: session.paused_at || null,
    cancelled_at: session.cancelled_at || null,
    session_mode: session.session_mode || null,
    config: session.config && typeof session.config === "object" ? session.config : {},
    created_at: session.created_at,
    updated_at: session.updated_at,
    created_by_user_id: session.created_by_user_id,
    player_ids: playerIds,
    participants_total: participants.length,
    hidden_participants: hiddenCount || participants.length - playerIds.length,
    can_edit: canEdit,
    can_delete: canDelete
  };
  base.provenance = sessionProvenance({ recording_mode: base.recording_mode, player_ids: participants });
  // Las zonas agregadas solo se exponen para el histórico; en sesiones nuevas
  // se calculan desde los registros visibles (sin datos de jugadores ajenos).
  base.legacy_zones = base.recording_mode === "legacy_zones" ? session.zones || {} : null;
  return base;
}

// ---------------------------------------------------------------------------
// Lecturas
// ---------------------------------------------------------------------------

export async function listPlayersForLab(db, userId) {
  const access = await accessMap(db, userId);
  const ids = Object.keys(access);
  if (!ids.length) return [];
  const rows = [];
  for (const part of chunks(ids)) {
    rows.push(...(check(await db.from("players").select("id, display_name, position, team, category, status").in("id", part).eq("status", "active")) || []));
  }
  return rows
    .map((p) => ({ ...p, access_level: access[p.id] }))
    .sort((a, b) => String(a.display_name).localeCompare(String(b.display_name), "es"));
}

/**
 * Todo lo que necesita el panel: jugadores, sesiones visibles con sus registros
 * visibles y objetivos activos de texto libre.
 */
export async function loadOverview(db, userId, { includeArchived = true } = {}) {
  const players = await listPlayersForLab(db, userId);
  const access = {};
  players.forEach((p) => {
    access[p.id] = p.access_level;
  });
  const playerIds = players.map((p) => p.id);
  if (!playerIds.length) return { players, sessions: [], entries: [], goals: [], meta: { truncated: false, sessions: 0, entries: 0 } };

  // Todo se lee completo, de a páginas y con listas de ids cortas.
  const links = [];
  for (const ids of chunks(playerIds)) {
    const r = await fetchAll(() => db.from("shooting_session_players").select("session_id, player_id").in("player_id", ids).order("session_id", { ascending: true }));
    links.push(...r.rows);
  }
  const sessionIds = [...new Set(links.map((l) => l.session_id))];
  let sessions = [];
  for (const ids of chunks(sessionIds)) {
    const r = await fetchAll(() => db.from("shooting_sessions").select("*").in("id", ids).order("id", { ascending: true }));
    sessions.push(...r.rows);
  }
  sessions.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || String(b.created_at || "").localeCompare(String(a.created_at || "")));
  // Tope de seguridad muy alto (solo para cuentas enormes): si se alcanza, se avisa.
  const sessionsTruncated = sessions.length > MAX_SESSIONS;
  if (sessionsTruncated) sessions = sessions.slice(0, MAX_SESSIONS);
  if (!includeArchived) sessions = sessions.filter((s) => s.status !== "archived");

  const participants = await loadParticipants(db, sessions.map((s) => s.id));
  const entrySessionIds = sessions.filter((s) => s.recording_mode === "entries").map((s) => s.id);
  const entries = [];
  for (const ids of chunks(entrySessionIds)) {
    const r = await fetchAll(() =>
      db.from("shooting_entries").select("*").in("session_id", ids).is("voided_at", null).order("recorded_at", { ascending: true }).order("id", { ascending: true })
    );
    entries.push(...r.rows);
  }
  entries.sort((a, b) => String(a.recorded_at).localeCompare(String(b.recorded_at)));

  const goals = [];
  for (const ids of chunks(playerIds)) {
    goals.push(...(await fetchAll(() => db.from("player_goals").select("id, player_id, body, status, created_at").in("player_id", ids).eq("status", "active").order("id", { ascending: true }))).rows);
  }

  const visible = visibleEntries(entries, access).map(publicEntry);
  return {
    players,
    sessions: sessions.map((s) => publicSession(s, participants[s.id] || [], access)),
    entries: visible,
    goals,
    meta: { truncated: sessionsTruncated, sessions: sessions.length, entries: visible.length }
  };
}

/**
 * Resumen liviano para la pantalla de inicio: NO lee registros individuales
 * (salvo en sesiones compartidas con jugadores que el usuario no ve, donde el
 * resumen guardado incluiría datos ajenos). Nunca crea ni modifica sesiones.
 */
export async function loadHomeSummary(db, userId, { today: todayISO = today() } = {}) {
  const players = await listPlayersForLab(db, userId);
  const access = {};
  players.forEach((p) => {
    access[p.id] = p.access_level;
  });
  const playerIds = players.map((p) => p.id);
  if (!playerIds.length) return { players, summary: buildHomeSummary({ today: todayISO }) };

  // De a páginas y con listas cortas: PostgREST corta en 1000 filas y la URL tiene un largo máximo.
  const links = [];
  for (const ids of chunks(playerIds)) {
    links.push(...(await fetchAll(() => db.from("shooting_session_players").select("session_id, player_id").in("player_id", ids).order("session_id", { ascending: true }))).rows);
  }
  const sessionIds = [...new Set(links.map((l) => l.session_id))];
  let rows = [];
  for (const ids of chunks(sessionIds)) {
    rows.push(...(await fetchAll(() => db.from("shooting_sessions").select("*").in("id", ids).order("id", { ascending: true }))).rows);
  }
  rows.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || String(b.created_at || "").localeCompare(String(a.created_at || "")));
  const homeTruncated = rows.length > MAX_SESSIONS;
  if (homeTruncated) rows = rows.slice(0, MAX_SESSIONS);
  const participants = await loadParticipants(db, rows.map((s) => s.id));

  // Sesiones nuevas compartidas con jugadores ocultos: se suman solo los registros visibles.
  const shared = rows.filter(
    (s) => s.recording_mode === "entries" && (participants[s.id] || []).some((pid) => !satisfies(access[pid], "viewer"))
  );
  const sharedLines = {};
  if (shared.length) {
    const entries = [];
    for (const ids of chunks(shared.map((s) => s.id))) {
      entries.push(
        ...(await fetchAll(() =>
          db.from("shooting_entries").select("id, session_id, player_id, zone_id, attempts, made, entry_type, voided_at").in("session_id", ids).is("voided_at", null).order("id", { ascending: true })
        )).rows
      );
    }
    shared.forEach((s) => {
      const mine = visibleEntries(entries.filter((e) => e.session_id === s.id), access);
      sharedLines[s.id] = fieldLineFromZones(zonesCacheFromEntries(mine));
    });
  }

  const sessions = rows.map((s) => {
    const pub = publicSession(s, participants[s.id] || [], access);
    return {
      id: pub.id,
      nombre: pub.nombre,
      fecha: pub.fecha,
      status: pub.status,
      recording_mode: pub.recording_mode,
      provenance: pub.provenance,
      session_mode: pub.session_mode,
      config: pub.config,
      player_ids: pub.player_ids,
      participants_total: pub.participants_total,
      hidden_participants: pub.hidden_participants,
      can_edit: pub.can_edit,
      notes: pub.notes,
      finished_at: pub.finished_at,
      created_at: pub.created_at,
      updated_at: pub.updated_at,
      field: sharedLines[s.id] || fieldLineFromZones(s.zones)
    };
  });

  let activeGoals = 0;
  for (const ids of chunks(playerIds)) {
    activeGoals += (await fetchAll(() => db.from("player_goals").select("id").in("player_id", ids).eq("status", "active").order("id", { ascending: true }))).rows.length;
  }
  return {
    players,
    summary: { ...buildHomeSummary({ sessions, activeGoals, today: todayISO }), truncated: homeTruncated }
  };
}

export async function loadSession(db, userId, sessionId) {
  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  let entries = [];
  if (session.recording_mode === "entries") {
    // Una sesión grupal larga supera fácilmente las 1000 filas: se lee completa, de a páginas.
    entries = (await fetchAll(() => db.from("shooting_entries").select("*").eq("session_id", sessionId).order("recorded_at", { ascending: true }).order("id", { ascending: true }))).rows;
  }
  return {
    session: publicSession(session, participants, access),
    entries: visibleEntries(entries, access).map(publicEntry)
  };
}

// ---------------------------------------------------------------------------
// Escrituras de sesiones
// ---------------------------------------------------------------------------

export async function createSession(db, userId, body, { onActivity, features } = {}) {
  const playerIds = [...new Set((Array.isArray(body?.player_ids) ? body.player_ids : []).map(String))];
  if (!playerIds.length) throw new LabError("Elegí al menos un jugador.", 400, "players_required");
  if (playerIds.length > 30) throw new LabError("Una sesión admite hasta 30 jugadores.", 400, "too_many_players");
  if (!playerIds.every(isUuid)) throw new LabError("Jugador inválido.", 400, "bad_player");
  const access = await accessMap(db, userId, playerIds);
  requireAll(access, playerIds, "editor", "Solo podés crear sesiones con jugadores que podés editar.");

  // Asistente (018): modalidad, configuración y creación sin duplicados.
  const registro = !features || features.registro !== false;
  const extra = {};
  if (registro) {
    const requestId = body?.client_request_id == null || body.client_request_id === "" ? null : String(body.client_request_id);
    if (requestId != null && !isUuid(requestId)) throw new LabError("Solicitud inválida.", 400, "bad_request_id");
    if (requestId) {
      // La misma solicitud ya creó una sesión (doble clic, volver atrás, reconexión): se devuelve esa.
      const existing = check(
        await db.from("shooting_sessions").select("id").eq("created_by_user_id", userId).eq("client_request_id", requestId).maybeSingle()
      );
      if (existing) return { ...(await loadSession(db, userId, existing.id)), reused: true };
      extra.client_request_id = requestId;
    }
    const cfg = validateSessionConfig(body?.config || {});
    if (!cfg.ok) {
      const err = new LabError(cfg.errors[0], 400, "invalid_config");
      err.details = cfg.errors;
      throw err;
    }
    extra.session_mode = normalizeMode(body?.session_mode, playerIds.length);
    if (extra.session_mode === "individual" && playerIds.length > 1) {
      throw new LabError("Una sesión individual es de un solo jugador.", 400, "individual_single_player");
    }
    extra.config = cfg.value;
  }

  const status = body?.status === "draft" ? "draft" : "in_progress";
  const row = {
    nombre: cleanName(body?.nombre),
    fecha: cleanDate(body?.fecha),
    zones: {},
    session_type: playerIds.length > 1 ? "group" : "individual",
    status,
    recording_mode: "entries",
    notes: cleanNotes(body?.notes),
    created_by_user_id: userId,
    updated_by_user_id: userId,
    ...extra
  };
  const inserted = await db.from("shooting_sessions").insert(row).select("*").single();
  if (inserted.error && inserted.error.code === "23505" && extra.client_request_id) {
    // Dos envíos simultáneos de la misma solicitud: gana el primero.
    const existing = check(
      await db.from("shooting_sessions").select("id").eq("created_by_user_id", userId).eq("client_request_id", extra.client_request_id).maybeSingle()
    );
    if (existing) return { ...(await loadSession(db, userId, existing.id)), reused: true };
  }
  if (inserted.error && Object.keys(extra).length && /session_mode|config|client_request_id/.test(String(inserted.error.message || ""))) {
    // La base todavía no tiene las columnas de 018: aviso preciso (no «falta 011»).
    requireRegistro({ registro: false }, "guardar la modalidad y la configuración");
  }
  const session = check(inserted);
  const junction = await db.from("shooting_session_players").insert(playerIds.map((pid) => ({ session_id: session.id, player_id: pid })));
  if (junction.error) {
    // Sin participantes la sesión no sirve: se deshace la creación.
    await db.from("shooting_sessions").delete().eq("id", session.id);
    check(junction);
  }
  if (onActivity) {
    await Promise.all(
      playerIds.map((pid) =>
        onActivity({ playerId: pid, eventType: "shooting_session.created", entityId: session.id, summary: `Sesión de tiro: ${row.nombre}` })
      )
    );
  }
  return loadSession(db, userId, session.id);
}

const TRANSITIONS = {
  start: { from: ["draft"], to: "in_progress" },
  pause: { from: ["in_progress"], to: "paused", needs: "pausar una sesión" },
  finish: { from: ["draft", "in_progress", "paused"], to: "completed" },
  resume: { from: ["completed", "paused"], to: "in_progress" },
  cancel: { from: ["draft", "in_progress", "paused"], to: "cancelled", needs: "cancelar una sesión" },
  archive: { from: ["draft", "in_progress", "paused", "completed"], to: "archived" },
  unarchive: { from: ["archived"], to: "completed" }
};

/**
 * Cambia datos o estado de la sesión. body: { nombre?, fecha?, notes?, action?, add_player_ids?, remove_player_ids? }
 * No permite tocar las zonas: en sesiones nuevas son un resumen calculado.
 */
export async function updateSession(db, userId, sessionId, body, { onActivity, features } = {}) {
  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  requireAll(access, participants, "editor");

  const updates = { updated_by_user_id: userId };
  if (body?.nombre !== undefined) updates.nombre = cleanName(body.nombre);
  if (body?.fecha !== undefined) updates.fecha = cleanDate(body.fecha);
  if (body?.notes !== undefined) updates.notes = cleanNotes(body.notes);
  if (body?.config !== undefined) {
    requireRegistro(features, "guardar la configuración");
    if (session.recording_mode !== "entries") throw new LabError("Las sesiones históricas no se modifican.", 409, "legacy_readonly");
    const cfg = validateSessionConfig(body.config || {});
    if (!cfg.ok) throw new LabError(cfg.errors[0], 400, "invalid_config");
    updates.config = cfg.value;
  }

  const current = session.status || "completed";
  let transition = null;
  if (body?.action) {
    transition = TRANSITIONS[body.action];
    if (!transition) throw new LabError("Acción desconocida.", 400, "bad_action");
    if (transition.needs) requireRegistro(features, transition.needs);
    if (!transition.from.includes(current)) throw new LabError("La sesión no está en un estado que permita esa acción.", 409, "bad_transition");
    if (session.recording_mode !== "entries" && ["start", "resume"].includes(body.action)) {
      throw new LabError("Las sesiones históricas no se pueden reanudar: se conservan como están.", 409, "legacy_readonly");
    }
    updates.status = transition.to;
    const now = new Date().toISOString();
    if (body.action === "finish") updates.finished_at = now;
    if (body.action === "archive") updates.archived_at = now;
    if (body.action === "pause") updates.paused_at = now;
    if (body.action === "resume" && current === "paused") updates.paused_at = null;
    if (body.action === "cancel") updates.cancelled_at = now;
    if (body.action === "unarchive") updates.archived_at = null;
  }

  const add = [...new Set((body?.add_player_ids || []).map(String))].filter((pid) => !participants.includes(pid));
  const remove = [...new Set((body?.remove_player_ids || []).map(String))].filter((pid) => participants.includes(pid));
  if ((add.length || remove.length) && session.recording_mode !== "entries") {
    throw new LabError("Los participantes de una sesión histórica no se modifican.", 409, "legacy_readonly");
  }
  if (add.length) {
    if (!add.every(isUuid)) throw new LabError("Jugador inválido.", 400, "bad_player");
    const addAccess = await accessMap(db, userId, add);
    requireAll(addAccess, add, "editor", "Solo podés sumar jugadores que podés editar.");
  }
  if (remove.length) {
    if (participants.length - remove.length + add.length < 1) throw new LabError("La sesión necesita al menos un jugador.", 400, "players_required");
    const withEntries = check(await db.from("shooting_entries").select("player_id").eq("session_id", sessionId).in("player_id", remove)) || [];
    if (withEntries.length) {
      throw new LabError("No se puede quitar a un jugador que ya tiene registros en la sesión.", 409, "player_has_entries");
    }
  }

  check(await db.from("shooting_sessions").update(updates).eq("id", sessionId));
  if (add.length) check(await db.from("shooting_session_players").insert(add.map((pid) => ({ session_id: sessionId, player_id: pid }))));
  if (remove.length) check(await db.from("shooting_session_players").delete().eq("session_id", sessionId).in("player_id", remove));
  if (add.length || remove.length) {
    const count = participants.length + add.length - remove.length;
    check(await db.from("shooting_sessions").update({ session_type: count > 1 ? "group" : "individual" }).eq("id", sessionId));
  }

  const result = await loadSession(db, userId, sessionId);
  if (onActivity && body?.action === "finish" && session.recording_mode === "entries") {
    await Promise.all(
      result.session.player_ids.map((pid) => {
        const s = summarizeEntries(result.entries, { playerId: pid });
        return onActivity({
          playerId: pid,
          eventType: "shooting_session.completed",
          entityId: sessionId,
          summary: `Sesión de tiro completada: ${result.session.nombre}`,
          metadata: { fg: s.fg, ft: s.ft, shots: s.shots, series: s.series }
        });
      })
    );
  }
  return result;
}

/** Copia nombre y participantes (los que el usuario puede editar). Nunca copia registros. */
export async function duplicateSession(db, userId, sessionId, body = {}, deps) {
  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  const editable = participants.filter((pid) => satisfies(access[pid], "editor"));
  if (!editable.length) throw new LabError("No tenés permiso para duplicar esta sesión.", 403, "forbidden");
  return createSession(
    db,
    userId,
    {
      nombre: body.nombre || `${session.nombre} (copia)`,
      fecha: body.fecha || today(),
      player_ids: editable,
      status: "draft",
      notes: session.notes,
      // Se copia la configuración (modalidad, objetivo, estaciones), nunca los resultados.
      session_mode: session.session_mode || undefined,
      config: session.config || {}
    },
    deps
  );
}

/**
 * Elimina una sesión y sus registros. Exige ser admin de todos los participantes
 * y escribir el nombre exacto de la sesión como confirmación.
 */
export async function deleteSession(db, userId, sessionId, body = {}, { onActivity } = {}) {
  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  requireAll(access, participants, "admin", "Solo un administrador de todos los jugadores puede eliminar la sesión. Podés archivarla.");
  if (String(body?.confirm_name || "").trim() !== String(session.nombre).trim()) {
    throw new LabError("Para eliminar, escribí el nombre exacto de la sesión.", 400, "confirmation_required");
  }
  check(await db.from("shooting_sessions").delete().eq("id", sessionId));
  if (onActivity) {
    await Promise.all(
      participants.map((pid) =>
        onActivity({ playerId: pid, eventType: "shooting_session.deleted", entityId: sessionId, summary: `Sesión eliminada: ${session.nombre}` })
      )
    );
  }
  return { deleted: true };
}

// ---------------------------------------------------------------------------
// Registros
// ---------------------------------------------------------------------------

async function refreshZonesCache(db, sessionId) {
  // Solo las columnas del resumen y todas las páginas (antes, con más de 1000 tiros el resumen quedaba corto).
  const { rows } = await fetchAll(() => db.from("shooting_entries").select("id, zone_id, attempts, made, voided_at").eq("session_id", sessionId).is("voided_at", null).order("id", { ascending: true }));
  check(await db.from("shooting_sessions").update({ zones: zonesCacheFromEntries(rows) }).eq("id", sessionId));
}

/**
 * Guarda uno o varios registros. Repetir el mismo client_entry_id no duplica:
 * devuelve el registro ya guardado.
 */
export async function addEntries(db, userId, sessionId, items, { features } = {}) {
  const list = Array.isArray(items) ? items : [items];
  if (!list.length) throw new LabError("No hay registros para guardar.", 400, "empty");
  if (list.length > MAX_BATCH) throw new LabError(`Máximo ${MAX_BATCH} registros por envío.`, 400, "too_many");

  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  if (session.recording_mode !== "entries") {
    throw new LabError("Las sesiones históricas no admiten registros nuevos. Creá una sesión nueva.", 409, "legacy_readonly");
  }
  const status = session.status || "completed";
  if (status === "paused") throw new LabError("La sesión está pausada. Reanudala para seguir registrando.", 409, "session_paused");
  if (status === "cancelled") throw new LabError("La sesión está cancelada: no admite registros.", 409, "session_closed");
  if (!OPEN_STATUSES.includes(status)) {
    throw new LabError("La sesión está finalizada. Reanudala para seguir registrando.", 409, "session_closed");
  }
  const stationKeys = new Set((session.config?.stations || []).map((st) => st.key));

  const rows = [];
  const errors = [];
  list.forEach((item, index) => {
    const v = validateEntryInput(item);
    if (!v.ok) {
      errors.push({ index, errors: v.errors });
      return;
    }
    const value = v.value;
    if (value.scope === "player") {
      if (!participants.includes(value.player_id)) {
        errors.push({ index, errors: ["El jugador no participa de esta sesión."] });
        return;
      }
      if (!satisfies(access[value.player_id], "editor")) {
        errors.push({ index, errors: ["No tenés permiso para registrar tiros de ese jugador."] });
        return;
      }
    } else if (!participants.every((pid) => satisfies(access[pid], "editor"))) {
      errors.push({ index, errors: ["Los registros colectivos requieren permiso sobre todos los jugadores."] });
      return;
    }
    if (value.station_key && (features?.registro === false || !stationKeys.has(value.station_key))) {
      errors.push({ index, errors: ["La estación no existe en esta sesión."] });
      return;
    }
    rows.push({
      session_id: sessionId,
      ...(value.station_key ? { station_key: value.station_key } : {}),
      player_id: value.player_id,
      scope: value.scope,
      entry_type: value.entry_type,
      zone_id: value.zone_id,
      tags: value.tags,
      attempts: value.attempts,
      made: value.made,
      x_m: value.x_m,
      y_m: value.y_m,
      seq: value.seq,
      ...(value.recorded_at ? { recorded_at: value.recorded_at } : {}),
      client_entry_id: value.client_entry_id,
      created_by_user_id: userId
    });
  });
  if (errors.length) {
    const err = new LabError(errors[0].errors[0], 400, "invalid_entries");
    err.details = errors;
    throw err;
  }

  check(
    await db.from("shooting_entries").upsert(rows, { onConflict: "session_id,client_entry_id", ignoreDuplicates: true })
  );
  const saved = check(
    await db.from("shooting_entries").select("*").eq("session_id", sessionId).in("client_entry_id", rows.map((r) => r.client_entry_id))
  ) || [];

  const updates = { updated_by_user_id: userId };
  if (status === "draft") updates.status = "in_progress";
  check(await db.from("shooting_sessions").update(updates).eq("id", sessionId));
  await refreshZonesCache(db, sessionId);

  return { entries: visibleEntries(saved, access).map(publicEntry) };
}

/** «Deshacer»: anula el registro (queda en la base con fecha y autor de la anulación). */
export async function voidEntry(db, userId, sessionId, entryId) {
  if (!isUuid(entryId)) throw new LabError("Registro inexistente.", 404, "not_found");
  const { session, participants, access } = await loadSessionForUser(db, userId, sessionId);
  const entry = check(await db.from("shooting_entries").select("*").eq("id", entryId).eq("session_id", sessionId).maybeSingle());
  if (!entry) throw new LabError("Registro inexistente.", 404, "not_found");
  if (entry.player_id ? !satisfies(access[entry.player_id], "editor") : !participants.every((pid) => satisfies(access[pid], "editor"))) {
    throw new LabError("No tenés permiso para modificar ese registro.", 403, "forbidden");
  }
  const status = session.status || "completed";
  if (!OPEN_STATUSES.includes(status)) {
    throw new LabError(status === "paused" ? "La sesión está pausada. Reanudala para corregir registros." : "La sesión está finalizada. Reanudala para corregir registros.", 409, "session_closed");
  }
  if (!entry.voided_at) {
    check(
      await db
        .from("shooting_entries")
        .update({ voided_at: new Date().toISOString(), voided_by_user_id: userId })
        .eq("id", entryId)
        .is("voided_at", null)
    );
    await refreshZonesCache(db, sessionId);
  }
  const updated = check(await db.from("shooting_entries").select("*").eq("id", entryId).maybeSingle());
  return { entry: publicEntry(updated) };
}

/** ¿Está instalada la migración 011? */
export async function schemaStatus(db) {
  const r = await db.from("shooting_entries").select("id").limit(1);
  if (r.error) {
    if (isNotInstalledError(r.error)) return { installed: false };
    throw r.error;
  }
  // 018 (registro): columnas nuevas de sesión.
  const r18 = await db.from("shooting_sessions").select("session_mode").limit(1);
  if (r18.error) {
    if (isNotInstalledError(r18.error) || /session_mode/.test(String(r18.error.message || ""))) return { installed: true, registro: false };
    throw r18.error;
  }
  return { installed: true, registro: true };
}

/**
 * Evaluaciones técnicas de lanzamiento de un jugador (Jugadores Lab, migración
 * 012, dimensión «shooting»). Shooting Lab solo las LEE: se cargan y editan en
 * Jugadores Lab, así no hay dos lugares para evaluar lo mismo.
 * Devuelve { installed, batches: [{ batch_id, assessed_on, context, items: [...] }] }.
 */
export async function loadShootingAssessments(db, userId, playerId) {
  if (!isUuid(playerId)) throw new LabError("Jugador inválido.", 400, "bad_player");
  const access = await accessMap(db, userId, [playerId]);
  requireAll(access, [playerId], "viewer", "No tenés acceso a este jugador.");
  const r = await db
    .from("player_assessments")
    .select("batch_id, assessed_on, context, criterion_key, criterion_label, scale_max, value, notes, voided_at")
    .eq("player_id", playerId)
    .eq("dimension", "shooting")
    .is("voided_at", null)
    .order("assessed_on", { ascending: true });
  if (r.error) {
    if (isNotInstalledError(r.error)) return { installed: false, batches: [] };
    throw r.error;
  }
  const byBatch = new Map();
  (r.data || []).forEach((row) => {
    if (!byBatch.has(row.batch_id)) byBatch.set(row.batch_id, { batch_id: row.batch_id, assessed_on: row.assessed_on, context: row.context, items: [] });
    byBatch.get(row.batch_id).items.push({
      key: row.criterion_key,
      label: row.criterion_label,
      value: row.value,
      scale_max: row.scale_max,
      notes: row.notes || null
    });
  });
  const batches = [...byBatch.values()].sort((a, b) => String(a.assessed_on).localeCompare(String(b.assessed_on)));
  return { installed: true, batches };
}
