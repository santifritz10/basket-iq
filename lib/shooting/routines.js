/**
 * Shooting Lab — rutinas de lanzamiento (etapa 4). Lógica pura, sin React ni red.
 *
 * Reglas:
 * - Las rutinas viven en training_routines (la misma tabla que leen Jugadores Lab y Training Lab):
 *   no hay una biblioteca paralela.
 * - Los ejercicios son referencias estables «artículo:ejercicio» al catálogo canónico de la
 *   Academia. Nunca se copian ni se recrean; si falta uno, se dice.
 * - Todo lo que se calcula sin datos reales (duración, intentos previstos) se rotula como estimación.
 */
import { ALL_ZONES, zoneById } from "./model.js";

export const SHOOTING_AREAS = [
  { id: "lanzamiento", label: "Lanzamiento" },
  { id: "finalizaciones", label: "Finalizaciones" },
  { id: "juego-pies", label: "Juego de pies" },
  { id: "dominio-balon", label: "Dominio del balón" },
  { id: "pase", label: "Pase y recepción" }
];
const AREA_ORDER = Object.fromEntries(SHOOTING_AREAS.map((a, i) => [a.id, i]));
export const areaLabel = (id) => SHOOTING_AREAS.find((a) => a.id === id)?.label || id;

export const ROUTINE_LEVELS = [
  { id: "inicial", label: "Inicial" },
  { id: "intermedio", label: "Intermedio" },
  { id: "avanzado", label: "Avanzado" }
];

/** Segundos por lanzamiento para estimar la duración (tiro + rebote + volver a posición). */
export const SECONDS_PER_ATTEMPT = 6;
export const MAX_ITEMS = 30;
const MAX_STATIONS = 8;

const text = (v, max) => {
  const s = String(v ?? "").trim();
  return s ? s.slice(0, max) : null;
};
const intOrNull = (v) => (v === "" || v == null ? null : Number(v));
const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// ---------------------------------------------------------------------------
// Catálogo (a partir de los mismos módulos de la Academia)
// ---------------------------------------------------------------------------

/**
 * Ejercicios de las áreas de lanzamiento, finalizaciones, juego de pies, dominio y pase.
 * E = BasketExercises (js/exercises.js): se reutilizan su clave, áreas, variantes y ruta de ficha.
 */
export function catalogFromArticles(articles, E) {
  const plain = (v) => (E.plain ? E.plain(v) : String(v || ""));
  return E.collect(articles || [])
    .map((it) => {
      const areas = E.areasOf(it).filter((a) => a in AREA_ORDER);
      if (!areas.length) return null;
      const ex = it.ex;
      const m = ex.meta || {};
      areas.sort((a, b) => AREA_ORDER[a] - AREA_ORDER[b]);
      return {
        key: it.key,
        name: ex.name,
        area: areas[0],
        areas,
        source: it.article.title,
        concepts: (m.fundamentos || []).slice(),
        works: asList(ex.works).slice(0, 6),
        level: m.level || null,
        categories: (m.categories || []).slice(),
        minPlayers: m.minPlayers || 1,
        maxPlayers: m.maxPlayers || null,
        hoops: m.hoops != null ? Number(m.hoops) : 1,
        minutes: Array.isArray(m.minutes) ? m.minutes.slice(0, 2) : null,
        materials: (m.materials || []).slice(),
        tipo: m.tipo || null,
        etapa: m.etapa || null,
        opposition: Boolean(m.opposition),
        objective: plain(ex.objective).slice(0, 400),
        corrections: asList(ex.corrections).map(plain).slice(0, 5),
        errors: asList(ex.errors).map(plain).slice(0, 5),
        evaluation: asList(ex.evaluation).map(plain).slice(0, 5),
        variants: E.variantList(ex).map((v) => ({ key: v.key, group: v.group, label: String(v.label).slice(0, 160), board: Boolean(v.board) })),
        visual: E.visualLevel(it),
        hasBoard: Boolean(ex.board),
        route: E.routeFor(it.key)
      };
    })
    .filter(Boolean)
    .sort((a, b) => AREA_ORDER[a.area] - AREA_ORDER[b.area] || a.name.localeCompare(b.name, "es"));
}

/** Campos que viajan en la lista (el resto se pide al abrir el detalle). */
const LIST_FIELDS = ["key", "name", "area", "areas", "concepts", "level", "minPlayers", "maxPlayers", "hoops", "minutes", "materials", "tipo", "opposition", "visual", "route"];
export function catalogList(catalog) {
  return (catalog || []).map((x) => Object.fromEntries(LIST_FIELDS.map((k) => [k, x[k]])));
}

export function catalogIndex(catalog) {
  return Object.fromEntries((catalog || []).map((x) => [x.key, x]));
}

/** Enlace a la ficha del ejercicio en la Academia (explicación, pizarra, simulación, variantes). */
export function fichaHref(entry) {
  return entry?.route ? `/?seccion=${encodeURIComponent(entry.route)}` : null;
}

// ---------------------------------------------------------------------------
// Validación (la usa el servidor; el navegador la usa para avisar antes de guardar)
// ---------------------------------------------------------------------------

/** Datos generales de la rutina (columna details, migración 019). */
export function validateRoutineDetails(input) {
  const src = input && typeof input === "object" ? input : {};
  const errors = [];
  const v = {};
  const objective = text(src.objective, 300);
  if (objective) v.objective = objective;
  if (src.level) {
    if (ROUTINE_LEVELS.some((l) => l.id === src.level)) v.level = src.level;
    else errors.push("Nivel inválido.");
  }
  [
    ["players", 1, 60, "La cantidad de jugadores"],
    ["hoops", 0, 20, "La cantidad de aros"],
    ["planned_minutes", 1, 240, "La duración prevista"]
  ].forEach(([k, min, max, label]) => {
    const n = intOrNull(src[k]);
    if (n == null) return;
    if (!Number.isInteger(n) || n < min || n > max) errors.push(`${label} tiene que ser un número entre ${min} y ${max}.`);
    else v[k] = n;
  });
  [
    ["category", 80],
    ["materials", 300],
    ["evaluation", 1500],
    ["corrections", 1500],
    ["variants", 1500],
    ["explanation", 3000]
  ].forEach(([k, max]) => {
    const t = text(src[k], max);
    if (t) v[k] = t;
  });
  return { ok: !errors.length, errors, value: v };
}

/**
 * Campos de lanzamiento de un ítem (comunes a ejercicios de la Academia y propios).
 * Mantiene attempts (total por jugador) y zone_id (si hay una sola zona) para lo que ya
 * leían Training Lab, Jugadores Lab y el asistente de sesión.
 */
export function validateItemShooting(it, i, errors, entry = null) {
  const out = {};
  const sets = intOrNull(it?.sets);
  const reps = intOrNull(it?.reps);
  const rest = intOrNull(it?.rest_seconds);
  if (sets != null && (!Number.isInteger(sets) || sets < 1 || sets > 50)) errors.push(`Series inválidas en el ejercicio ${i + 1}.`);
  else if (sets != null) out.sets = sets;
  if (reps != null && (!Number.isInteger(reps) || reps < 1 || reps > 200)) errors.push(`Intentos por serie inválidos en el ejercicio ${i + 1}.`);
  else if (reps != null) out.reps = reps;
  if (rest != null && (!Number.isInteger(rest) || rest < 0 || rest > 900)) errors.push(`Descanso inválido en el ejercicio ${i + 1}.`);
  else if (rest != null) out.rest_seconds = rest;

  const zones = [...new Set(asList(it?.zone_ids).concat(it?.zone_id ? [it.zone_id] : []).map(String))];
  const bad = zones.filter((z) => !zoneById(z));
  if (bad.length) errors.push(`Zona inválida en el ejercicio ${i + 1}.`);
  const zone_ids = zones.filter((z) => zoneById(z)).slice(0, ALL_ZONES.length);
  if (zone_ids.length) out.zone_ids = zone_ids;
  out.zone_id = zone_ids.length === 1 ? zone_ids[0] : null;

  let attempts = intOrNull(it?.attempts);
  if (out.sets && out.reps) attempts = out.sets * out.reps;
  if (attempts != null && (!Number.isInteger(attempts) || attempts < 1 || attempts > 2000)) errors.push(`Lanzamientos inválidos en el ejercicio ${i + 1}.`);
  out.attempts = attempts != null && Number.isInteger(attempts) && attempts >= 1 && attempts <= 2000 ? attempts : null;

  const station = text(it?.station, 40);
  if (station) out.station = station;
  const goal = text(it?.goal, 200);
  if (goal) out.goal = goal;

  if (it?.variant_key) {
    const vk = String(it.variant_key).slice(0, 40);
    const variant = entry ? entry.variants.find((x) => x.key === vk) : null;
    if (entry && !variant) errors.push(`La variante del ejercicio ${i + 1} no existe.`);
    else if (variant) {
      out.variant_key = vk;
      out.variant_label = `${variant.group}: ${variant.label}`.slice(0, 200);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Resumen automático (estimaciones, rotuladas como tales)
// ---------------------------------------------------------------------------

/** Minutos estimados de un ítem y cómo se calcularon. */
export function itemMinutes(item, entry = null) {
  const planned = Number(item?.minutes);
  if (Number.isFinite(planned) && planned > 0) return { minutes: planned, basis: "planned" };
  const sets = Number(item?.sets) || 0;
  const reps = Number(item?.reps) || 0;
  const attempts = sets && reps ? sets * reps : Number(item?.attempts) || 0;
  const rest = sets > 1 ? (Number(item?.rest_seconds) || 0) * (sets - 1) : 0;
  const byAttempts = attempts ? Math.max(1, Math.round((attempts * SECONDS_PER_ATTEMPT + rest) / 60)) : 0;
  // La duración de la Academia incluye organización y explicación: es el piso de la estimación.
  if (entry?.minutes) return { minutes: Math.max(Number(entry.minutes[0]) || 0, byAttempts), basis: "academy" };
  if (byAttempts) return { minutes: byAttempts, basis: "attempts" };
  return { minutes: 0, basis: "none" };
}

/**
 * Resumen de una rutina: duración estimada, intentos previstos por jugador, estaciones,
 * material y compatibilidad con los jugadores y aros indicados.
 */
export function routineSummary(routine, catalogByKey = {}, conditions = {}) {
  const items = Array.isArray(routine?.items) ? routine.items : [];
  const details = routine?.details || {};
  const players = intOrNull(conditions.players ?? details.players);
  const hoops = intOrNull(conditions.hoops ?? details.hoops);
  let minutes = 0;
  let attempts = 0;
  let withoutTime = 0;
  const bases = new Set();
  const materials = new Set();
  const stations = new Set();
  const issues = [];
  const missing = [];
  items.forEach((it, i) => {
    const entry = it.exercise_key ? catalogByKey[it.exercise_key] : null;
    if (it.exercise_key && !entry) missing.push({ index: i, title: it.title || it.exercise_key });
    const t = itemMinutes(it, entry);
    minutes += t.minutes;
    if (t.basis === "none") withoutTime += 1;
    else bases.add(t.basis);
    const a = Number(it.sets) && Number(it.reps) ? it.sets * it.reps : Number(it.attempts) || 0;
    attempts += a;
    if (it.station) stations.add(it.station);
    (entry?.materials || []).forEach((m) => materials.add(m));
    if (!entry) return;
    const name = it.title || entry.name;
    if (players != null && players < entry.minPlayers) issues.push({ index: i, hard: true, text: `«${name}» necesita al menos ${entry.minPlayers} jugadores (hay ${players}).` });
    else if (players != null && entry.maxPlayers && players > entry.maxPlayers) issues.push({ index: i, hard: false, text: `«${name}» está pensado para hasta ${entry.maxPlayers} jugadores (hay ${players}): habrá más espera o conviene armar grupos.` });
    if (hoops != null && entry.hoops > hoops) issues.push({ index: i, hard: true, text: `«${name}» necesita ${entry.hoops} aro(s) (hay ${hoops}).` });
  });
  const rests = items.reduce((acc, it) => acc + (Number(it.sets) > 1 ? (Number(it.rest_seconds) || 0) * (it.sets - 1) : 0), 0);
  const perHoop = players && hoops ? players / hoops : null;
  if (perHoop && perHoop > 3) {
    issues.push({ index: null, hard: false, text: `Hay unos ${Math.ceil(perHoop)} jugadores por aro: el tiempo real va a ser mayor que la estimación (se espera turno).` });
  }
  if (players != null && hoops === 0 && items.some((it) => (it.exercise_key ? (catalogByKey[it.exercise_key]?.hoops || 0) > 0 : Number(it.attempts) > 0))) {
    issues.push({ index: null, hard: true, text: "La rutina tiene lanzamientos y no hay aros disponibles." });
  }
  return {
    minutes,
    plannedMinutes: details.planned_minutes || null,
    restMinutes: Math.round(rests / 60),
    estimateBasis: [...bases],
    withoutTime,
    attemptsPerPlayer: attempts,
    stations: stations.size,
    stationNames: [...stations],
    materials: [...materials],
    extraMaterials: details.materials || null,
    players,
    hoops,
    issues,
    missing,
    exercises: items.length
  };
}

// ---------------------------------------------------------------------------
// De la rutina a la sesión de tiro (asistente de Shooting Lab)
// ---------------------------------------------------------------------------

/**
 * Estaciones para una sesión a partir de una rutina. Si los ítems tienen estación, se agrupan
 * por estación (zonas y lanzamientos sumados); si no, cada ítem es una estación.
 */
export function routineStations(routine) {
  const items = Array.isArray(routine?.items) ? routine.items : [];
  const groups = [];
  const byName = new Map();
  items.forEach((it, i) => {
    const name = text(it.station, 60) || text(it.title, 60) || `Estación ${i + 1}`;
    let g = it.station ? byName.get(name) : null;
    if (!g) {
      g = { name, zones: new Set(), attempts: 0 };
      groups.push(g);
      if (it.station) byName.set(name, g);
    }
    asList(it.zone_ids).concat(it.zone_id ? [it.zone_id] : []).forEach((z) => zoneById(z) && g.zones.add(z));
    const a = Number(it.sets) && Number(it.reps) ? it.sets * it.reps : Number(it.attempts) || 0;
    g.attempts += a;
  });
  return groups.slice(0, MAX_STATIONS).map((g, i) => ({
    key: `e${i + 1}`,
    name: g.name,
    ...(g.zones.size ? { zones: [...g.zones] } : {}),
    ...(g.attempts > 0 ? { target_attempts: Math.min(g.attempts, 2000) } : {})
  }));
}

// ---------------------------------------------------------------------------
// Modelos de rutina (para adaptar, no prescripciones universales)
// ---------------------------------------------------------------------------

/**
 * Diez modelos armados SOLO con ejercicios que existen en la Academia. Los volúmenes son un punto
 * de partida modesto para adaptar al nivel y la cantidad de jugadores. Cuando un modelo necesita un
 * ejercicio que la Academia no tiene, se marca en «missing» en lugar de inventarlo.
 */
export const ROUTINE_MODELS = [
  {
    key: "cercano-coordinacion",
    name: "Lanzamiento cercano y coordinación",
    level: "inicial",
    objective: "Construir la mecánica cerca del aro antes de alejarse.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-tiro-una-mano", sets: 3, reps: 8, rest_seconds: 45, zone_ids: ["rim"] },
      { exercise_key: "biblioteca-lanzamiento:ej-cinco-puntos-zona", sets: 2, reps: 10, rest_seconds: 60, zone_ids: ["paint"] }
    ]
  },
  {
    key: "recepcion-lanzamiento",
    name: "Recepción y lanzamiento",
    level: "inicial",
    objective: "Llegar preparado al pase y tirar desde la recepción sin botar.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "fund-catch-shoot:ej-parejas", sets: 3, reps: 5, rest_seconds: 30, zone_ids: ["paint", "mid_c"] },
      { exercise_key: "biblioteca-lanzamiento:ej-suspension-codo", sets: 2, reps: 10, rest_seconds: 60, zone_ids: ["mid_l", "mid_r"] }
    ]
  },
  {
    key: "cinco-posiciones",
    name: "Lanzamiento desde cinco posiciones",
    level: "intermedio",
    objective: "Tirar desde distintos ángulos con la misma rutina de pies y manos.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-cinco-puntos-zona", sets: 1, reps: 10, rest_seconds: 30, zone_ids: ["paint"] },
      { exercise_key: "fund-catch-shoot:ej-cinco-lugares", sets: 2, reps: 5, rest_seconds: 60, zone_ids: ["t3_corner_l", "t3_left45", "t3_front", "t3_right45", "t3_corner_r"] }
    ]
  },
  {
    key: "despues-dribbling",
    name: "Lanzamiento después de dribbling",
    level: "intermedio",
    objective: "Frenar en equilibrio después del bote y tirar en suspensión.",
    players: 4,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-pullup-un-bote", sets: 3, reps: 6, rest_seconds: 45, zone_ids: ["mid_l", "mid_r"] },
      { exercise_key: "biblioteca-lanzamiento:ej-pullup-closeout", sets: 2, reps: 6, rest_seconds: 60, zone_ids: ["mid_l", "mid_c", "mid_r"] }
    ]
  },
  {
    key: "en-movimiento",
    name: "Lanzamiento en movimiento",
    level: "intermedio",
    objective: "Salir corriendo, frenar orientado al aro y tirar desde la recepción.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-suspension-codo", sets: 2, reps: 10, rest_seconds: 60, zone_ids: ["mid_l", "mid_r"] },
      { exercise_key: "fund-catch-shoot:ej-cinco-lugares", sets: 2, reps: 5, rest_seconds: 60, zone_ids: ["t3_corner_l", "t3_left45", "t3_front", "t3_right45", "t3_corner_r"] }
    ]
  },
  {
    key: "despues-bloqueo",
    name: "Lanzamiento después de bloqueo",
    level: "avanzado",
    objective: "Tirar saliendo de un bloqueo indirecto.",
    players: 6,
    hoops: 2,
    items: [{ exercise_key: "fund-catch-shoot:ej-parejas", sets: 2, reps: 5, rest_seconds: 30, zone_ids: ["mid_l", "mid_r"] }],
    missing: ["Tiro saliendo de un bloqueo indirecto (salida recta, curl o fade): la Academia todavía no tiene ese ejercicio. Agregalo como ejercicio propio o pedí que se sume a la biblioteca."]
  },
  {
    key: "oposicion-progresiva",
    name: "Lanzamiento con oposición progresiva",
    level: "avanzado",
    objective: "Sostener la mecánica cuando aparece el defensor, de menos a más oposición.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-step-in-salta", sets: 2, reps: 6, rest_seconds: 45 },
      { exercise_key: "biblioteca-lanzamiento:ej-pullup-closeout", sets: 2, reps: 6, rest_seconds: 45 },
      { exercise_key: "biblioteca-lanzamiento:ej-closeout-tres-opciones", sets: 2, reps: 6, rest_seconds: 60 }
    ]
  },
  {
    key: "tiros-libres",
    name: "Tiros libres",
    level: "inicial",
    objective: "Una rutina previa estable y tiros libres con cansancio y presión.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-libre-rutina", sets: 3, reps: 5, rest_seconds: 30, zone_ids: ["ft"] },
      { exercise_key: "biblioteca-lanzamiento:ej-libre-fatiga", sets: 3, reps: 2, rest_seconds: 60, zone_ids: ["ft"] }
    ]
  },
  {
    key: "finalizaciones-flotadoras",
    name: "Finalizaciones y flotadoras",
    level: "intermedio",
    objective: "Elegir la finalización según el defensor: bandeja, mano lejos o flotadora.",
    players: 6,
    hoops: 2,
    items: [
      { exercise_key: "fund-bandeja:ej-paso-a-paso", sets: 2, reps: 6, rest_seconds: 30, zone_ids: ["rim"] },
      { exercise_key: "biblioteca-finalizaciones:ej-mano-escudo", sets: 2, reps: 6, rest_seconds: 30, zone_ids: ["rim"] },
      { exercise_key: "biblioteca-finalizaciones:ej-floater-escudo", sets: 2, reps: 6, rest_seconds: 45, zone_ids: ["paint"] }
    ]
  },
  {
    key: "decisiones",
    name: "Toma de decisiones y lanzamiento",
    level: "avanzado",
    objective: "Leer al defensor y elegir entre tirar, pasar o atacar.",
    players: 8,
    hoops: 2,
    items: [
      { exercise_key: "biblioteca-lanzamiento:ej-closeout-tres-opciones", sets: 2, reps: 6, rest_seconds: 60 },
      { exercise_key: "biblioteca-finalizaciones:ej-floater-lectura", sets: 2, reps: 6, rest_seconds: 60 },
      { exercise_key: "biblioteca-finalizaciones:ej-eurostep-2c1", sets: 2, reps: 6, rest_seconds: 60 }
    ]
  }
];

/**
 * Modelos con los datos del catálogo resueltos. Un ejercicio que no está en el catálogo se marca
 * (missing) y no se incluye en lo que se guarda.
 */
export function resolvedModels(catalogByKey) {
  return ROUTINE_MODELS.map((m) => {
    const items = m.items.map((it) => {
      const entry = catalogByKey[it.exercise_key];
      return entry ? { type: "exercise", title: entry.name, ...it } : { type: "missing", title: it.exercise_key, ...it };
    });
    return {
      ...m,
      items: items.filter((it) => it.type !== "missing"),
      missing: [...(m.missing || []), ...items.filter((it) => it.type === "missing").map((it) => `El ejercicio ${it.exercise_key} ya no está en la Academia.`)]
    };
  });
}

/** Borrador de rutina a partir de un modelo (lo que abre el constructor). */
export function draftFromModel(model) {
  return {
    name: model.name,
    focus: "Lanzamiento",
    description: model.objective,
    template_key: model.key,
    details: { objective: model.objective, level: model.level, players: model.players, hoops: model.hoops },
    items: model.items.map((it) => ({ ...it }))
  };
}

/** Copia de una rutina para «Duplicar» (sin id, con nombre propio). */
export function duplicateDraft(routine) {
  return {
    name: `${routine.name} (copia)`.slice(0, 120),
    description: routine.description || null,
    focus: routine.focus || null,
    details: { ...(routine.details || {}) },
    items: (routine.items || []).map((it) => ({ ...it })),
    source_routine_id: routine.id || null
  };
}
