/**
 * Shooting Lab — modalidades, objetivos y configuración de una sesión (lógica pura).
 * La usan el asistente de creación, el servidor (validación) y el modo cancha.
 *
 * Nada de esto es obligatorio: una sesión sin configuración es un «registro libre».
 */
import { FIELD_ZONES, zoneById } from "./model.js";

export const SESSION_MODES = [
  { id: "individual", label: "Individual", text: "Un jugador, tiro por tiro o por series." },
  { id: "group", label: "Grupal", text: "Varios jugadores; cada uno conserva sus propios resultados." },
  { id: "stations", label: "Por estaciones", text: "Grupos que rotan por estaciones con zonas y objetivo propios." },
  { id: "evaluation", label: "Evaluación de lanzamiento", text: "Una medición con las mismas condiciones para comparar después." },
  { id: "routine", label: "Rutina guardada", text: "Usa una de tus rutinas de lanzamiento como guía." }
];
const MODE_IDS = new Set(SESSION_MODES.map((m) => m.id));

export const SESSION_GOALS = [
  { id: "free", label: "Registro libre" },
  { id: "volume", label: "Volumen de lanzamiento" },
  { id: "efficiency", label: "Efectividad" },
  { id: "technical", label: "Evaluación técnica" },
  { id: "routine", label: "Rutina específica" },
  { id: "pressure", label: "Lanzamiento bajo presión" },
  { id: "moving", label: "Lanzamiento en movimiento" }
];
const GOAL_IDS = new Set(SESSION_GOALS.map((g) => g.id));

/** Tipo de tiro y oposición: los mismos identificadores que las características de cada registro. */
export const SHOT_TYPES = [
  { id: "", label: "Sin especificar" },
  { id: "catch", label: "Recepción y lanzamiento" },
  { id: "off_dribble", label: "Después de dribbling" }
];
export const OPPOSITION = [
  { id: "", label: "Sin especificar" },
  { id: "uncontested", label: "Sin oposición" },
  { id: "contested", label: "Con oposición" }
];

export const MODE_LABEL = Object.fromEntries(SESSION_MODES.map((m) => [m.id, m.label]));
export const GOAL_LABEL = Object.fromEntries(SESSION_GOALS.map((g) => [g.id, g.label]));

const MAX_STATIONS = 8;

function text(value, max) {
  const s = String(value ?? "").replace(/\s+/g, " ").trim();
  return s ? s.slice(0, max) : "";
}

function intOrNull(value, min, max, label, errors) {
  if (value === "" || value == null) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    errors.push(`${label}: tiene que ser un número entero entre ${min} y ${max}.`);
    return null;
  }
  return n;
}

function cleanZones(list, errors) {
  const zones = [...new Set((Array.isArray(list) ? list : []).map(String))];
  const bad = zones.filter((z) => !zoneById(z));
  if (bad.length) errors.push("Hay zonas desconocidas.");
  return zones.filter((z) => zoneById(z));
}

export function stationKey(index) {
  return `e${index + 1}`;
}

export function normalizeMode(mode, playerCount = 1) {
  if (MODE_IDS.has(mode)) return mode;
  return playerCount > 1 ? "group" : "individual";
}

/**
 * Valida y limpia la configuración. Todo es opcional.
 * Devuelve { ok, errors, value } con value listo para guardar en shooting_sessions.config.
 */
export function validateSessionConfig(input = {}) {
  const errors = [];
  const src = input && typeof input === "object" ? input : {};
  const value = {};

  value.goal = GOAL_IDS.has(src.goal) ? src.goal : "free";
  const duration = intOrNull(src.duration_min, 1, 300, "Duración", errors);
  if (duration != null) value.duration_min = duration;
  const target = intOrNull(src.target_attempts, 1, 1000, "Intentos objetivo por jugador", errors);
  if (target != null) value.target_attempts = target;
  const hoops = intOrNull(src.hoops, 1, 12, "Aros", errors);
  if (hoops != null) value.hoops = hoops;

  const zones = cleanZones(src.zones, errors);
  if (zones.length) value.zones = zones;

  if (SHOT_TYPES.some((t) => t.id && t.id === src.shot_type)) value.shot_type = src.shot_type;
  if (OPPOSITION.some((t) => t.id && t.id === src.opposition)) value.opposition = src.opposition;

  const material = text(src.material, 200);
  if (material) value.material = material;

  if (src.routine_ref && typeof src.routine_ref === "object" && src.routine_ref.id) {
    value.routine_ref = { id: String(src.routine_ref.id).slice(0, 64), name: text(src.routine_ref.name, 120) || "Rutina" };
  }

  if (Array.isArray(src.stations) && src.stations.length) {
    if (src.stations.length > MAX_STATIONS) errors.push(`Hasta ${MAX_STATIONS} estaciones por sesión.`);
    value.stations = src.stations.slice(0, MAX_STATIONS).map((st, i) => {
      const name = text(st?.name, 60) || `Estación ${i + 1}`;
      const stationZones = cleanZones(st?.zones, errors);
      const out = { key: stationKey(i), name };
      if (stationZones.length) out.zones = stationZones;
      const t = intOrNull(st?.target_attempts, 1, 1000, `Intentos de «${name}»`, errors);
      if (t != null) out.target_attempts = t;
      return out;
    });
  }

  return { ok: errors.length === 0, errors, value };
}

/** Características con las que arranca el modo cancha (se pueden cambiar en cualquier momento). */
export function initialTagsFromConfig(config = {}) {
  const tags = [];
  if (config.shot_type) tags.push(config.shot_type);
  if (config.opposition) tags.push(config.opposition);
  if (config.goal === "moving") tags.push("moving");
  if (config.goal === "pressure" && !config.opposition) tags.push("contested");
  return tags;
}

/** Zonas sugeridas para registrar: las de la estación, las de la sesión o todas. */
export function zonesFor(config = {}, station = null) {
  if (station?.zones?.length) return station.zones;
  if (config.zones?.length) return config.zones;
  return [...FIELD_ZONES.map((z) => z.id), "ft"];
}

/**
 * Construye estaciones a partir de una rutina guardada (training_routines):
 * cada ejercicio con zona o lanzamientos se convierte en una estación.
 * No inventa zonas: si el ejercicio no tiene, la estación queda sin zona fija.
 */
export function stationsFromRoutine(routine) {
  const items = Array.isArray(routine?.items) ? routine.items : [];
  return items.slice(0, MAX_STATIONS).map((it, i) => ({
    key: stationKey(i),
    name: text(it.title, 60) || `Estación ${i + 1}`,
    ...(it.zone_id && zoneById(it.zone_id) ? { zones: [it.zone_id] } : {}),
    ...(Number.isInteger(it.attempts) && it.attempts > 0 ? { target_attempts: it.attempts } : {})
  }));
}

// ---------------------------------------------------------------------------
// Progreso (solo con registros reales; nunca reparte totales del grupo)
// ---------------------------------------------------------------------------

function sumLine(entries) {
  return entries.reduce(
    (acc, e) => {
      const a = Number(e.attempts) || 0;
      acc.attempts += a;
      acc.made += Math.min(Number(e.made) || 0, a);
      return acc;
    },
    { attempts: 0, made: 0 }
  );
}

/**
 * Progreso de cada participante. Con estaciones: por estación; sin estaciones: total.
 * entries: registros activos (sin anulados). Los colectivos no cuentan para nadie.
 * Devuelve { rows: [{ player_id, total, stations: { key: { attempts, made, target, done } }, done }], incomplete: [player_id] }
 */
export function participantProgress(entries, participants, config = {}) {
  const active = (entries || []).filter((e) => !e.voided_at && e.player_id);
  const stations = config.stations || [];
  const rows = (participants || []).map((pid) => {
    const mine = active.filter((e) => e.player_id === pid);
    const total = sumLine(mine);
    const byStation = {};
    stations.forEach((st) => {
      const line = sumLine(mine.filter((e) => e.station_key === st.key));
      const target = st.target_attempts ?? config.target_attempts ?? null;
      byStation[st.key] = { ...line, target, done: target != null ? line.attempts >= target : null };
    });
    let done = null;
    if (stations.length) {
      const withTarget = stations.filter((st) => byStation[st.key].target != null);
      done = withTarget.length ? withTarget.every((st) => byStation[st.key].done) : null;
    } else if (config.target_attempts) {
      done = total.attempts >= config.target_attempts;
    }
    return { player_id: pid, total, stations: byStation, target: stations.length ? null : config.target_attempts ?? null, done };
  });
  return { rows, incomplete: rows.filter((r) => r.done === false).map((r) => r.player_id) };
}
