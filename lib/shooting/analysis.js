/**
 * Shooting Lab — análisis (etapa 3): evolución, características, comparación
 * entre jugadores y evaluaciones. Lógica pura, sin React ni red.
 *
 * Reglas (las mismas del panel):
 * - Nada se estima ni se completa: si no hay muestra, se dice.
 * - Una diferencia solo se informa cuando las dos partes superan la muestra mínima.
 * - El histórico no tiene características ni tipo de registro: esos análisis
 *   usan solo registros nuevos y lo aclaran.
 */
import { aggregate } from "./dashboard.js";
import { DEFAULT_MIN_SAMPLE, SHOT_TAGS, activeEntries, compareZoneMaps, pct, summarizeEntries, zoneById } from "./model.js";

export const METRICS = [
  { id: "fg", label: "Campo" },
  { id: "three", label: "Triples" },
  { id: "two", label: "Dobles" },
  { id: "ft", label: "Libres" }
];

export const GRANULARITY = [
  { id: "session", label: "Por fecha" },
  { id: "week", label: "Por semana" },
  { id: "month", label: "Por mes" }
];

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** Lunes de la semana (ISO) de una fecha AAAA-MM-DD. */
export function weekStart(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

function bucketOf(fecha, granularity) {
  const f = String(fecha || "").slice(0, 10);
  if (granularity === "week") {
    const w = weekStart(f);
    const [, m, d] = w.split("-");
    return { key: w, label: `Sem. ${Number(d)}/${Number(m)}` };
  }
  if (granularity === "month") {
    const [y, m] = f.split("-");
    return { key: `${y}-${m}`, label: `${MONTHS[Number(m) - 1]} ${y.slice(2)}` };
  }
  const [, m, d] = f.split("-");
  return { key: f, label: `${Number(d)}/${Number(m)}` };
}

/**
 * Evolución de una métrica (campo, triples, dobles, libres) agrupada por fecha,
 * semana o mes. used: lo que devuelve aggregate().used.
 * Devuelve [{ fecha, label, attempts, made, pct, sessions }] en orden.
 */
export function evolutionSeries(used, { metric = "fg", granularity = "session" } = {}) {
  const buckets = new Map();
  (used || []).forEach((u) => {
    const line = u[metric];
    if (!line || !line.attempts) return;
    const b = bucketOf(u.session.fecha, granularity);
    const cur = buckets.get(b.key) || { fecha: b.key, label: b.label, attempts: 0, made: 0, sessions: 0 };
    cur.attempts += line.attempts;
    cur.made += Math.min(line.made, line.attempts);
    cur.sessions += 1;
    buckets.set(b.key, cur);
  });
  return [...buckets.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((p) => ({ ...p, pct: pct(p.made, p.attempts) }));
}

/**
 * Tendencia simple: primera mitad vs. segunda mitad de la serie (en intentos).
 * Solo se informa si las dos mitades superan la muestra mínima.
 */
export function trendSummary(points, minSample = DEFAULT_MIN_SAMPLE) {
  if (!points || points.length < 2) return { kind: "few_points" };
  const mid = Math.floor(points.length / 2);
  const sum = (list) => list.reduce((a, p) => ({ attempts: a.attempts + p.attempts, made: a.made + p.made }), { attempts: 0, made: 0 });
  const first = sum(points.slice(0, mid));
  const second = sum(points.slice(mid));
  if (first.attempts < minSample || second.attempts < minSample) return { kind: "small_sample", first, second };
  const delta = Math.round((pct(second.made, second.attempts) - pct(first.made, first.attempts)) * 10) / 10;
  return { kind: delta > 0 ? "up" : delta < 0 ? "down" : "flat", delta, first, second };
}

/**
 * Efectividad de campo por característica (solo registros nuevos, sin libres).
 * Para cada grupo (creación, oposición, mano) compara las opciones y «sin dato».
 */
export function tagBreakdown(entries, minSample = DEFAULT_MIN_SAMPLE) {
  const field = activeEntries(entries).filter((e) => e.zone_id !== "ft" && zoneById(e.zone_id));
  const groups = [
    { id: "creation", label: "Creación del tiro" },
    { id: "defense", label: "Oposición" },
    { id: "moving", label: "Movimiento", tags: ["moving"] },
    { id: "off_screen", label: "Bloqueo", tags: ["off_screen"] },
    { id: "hand", label: "Mano (finalizaciones)", zones: ["rim", "paint"] }
  ];
  return groups
    .map((g) => {
      const tags = g.tags ? SHOT_TAGS.filter((t) => g.tags.includes(t.id)) : SHOT_TAGS.filter((t) => t.group === g.id);
      const pool = g.zones ? field.filter((e) => g.zones.includes(e.zone_id)) : field;
      const rows = tags.map((t) => {
        const s = summarizeEntries(pool.filter((e) => (e.tags || []).includes(t.id)));
        return { id: t.id, label: t.label, attempts: s.fg.attempts, made: s.fg.made, enough: s.fg.attempts >= minSample };
      });
      const rest = summarizeEntries(pool.filter((e) => !tags.some((t) => (e.tags || []).includes(t.id))));
      rows.push({ id: "none", label: g.tags ? `Sin «${tags[0].label.toLowerCase()}»` : "Sin dato", attempts: rest.fg.attempts, made: rest.fg.made, enough: rest.fg.attempts >= minSample, none: true });
      return { ...g, rows, hasData: rows.some((r) => !r.none && r.attempts > 0) };
    })
    .filter((g) => g.hasData);
}

/**
 * Compara dos jugadores con los mismos filtros. Cada uno con SUS registros:
 * el histórico grupal y los tiros sin atribuir quedan afuera para ambos.
 */
export function comparePlayers({ sessions, entries, playerA, playerB, range, source = "all", tags = [], entryType = "all", modes = [], minSample = DEFAULT_MIN_SAMPLE }) {
  const base = { sessions, entries, range, source, tags, entryType, modes };
  const a = aggregate({ ...base, playerId: playerA });
  const b = aggregate({ ...base, playerId: playerB });
  const zones = compareZoneMaps(a.byZone, b.byZone, minSample);
  const line = (x, y) => {
    const comparable = x.attempts >= minSample && y.attempts >= minSample;
    return { a: x, b: y, comparable, delta: comparable ? Math.round((pct(y.made, y.attempts) - pct(x.made, x.attempts)) * 10) / 10 : null };
  };
  return {
    a,
    b,
    zones,
    totals: {
      fg: line(a.totals.fg, b.totals.fg),
      two: line(a.totals.two, b.totals.two),
      three: line(a.totals.three, b.totals.three),
      ft: line(a.totals.ft, b.totals.ft)
    }
  };
}

function sameConditions(x = {}, y = {}) {
  const zones = (c) => [...(c.zones || [])].sort().join(",");
  return (x.shot_type || "") === (y.shot_type || "") && (x.opposition || "") === (y.opposition || "") && zones(x) === zones(y);
}

/**
 * Evaluaciones de lanzamiento de un jugador (sesiones con modalidad «evaluación»),
 * en orden. Cada una se compara con la anterior solo si tienen las mismas
 * condiciones (tipo de tiro, oposición, zonas) y suficiente muestra.
 */
export function evaluationSeries(sessions, entries, playerId, minSample = DEFAULT_MIN_SAMPLE) {
  if (!playerId) return [];
  const bySession = {};
  activeEntries(entries).forEach((e) => {
    (bySession[e.session_id] = bySession[e.session_id] || []).push(e);
  });
  const list = (sessions || [])
    .filter((s) => s.session_mode === "evaluation" && s.recording_mode === "entries" && !["archived", "cancelled"].includes(s.status) && (s.player_ids || []).includes(playerId))
    .sort((x, y) => String(x.fecha).localeCompare(String(y.fecha)) || String(x.created_at).localeCompare(String(y.created_at)));
  const rows = [];
  list.forEach((s) => {
    const sum = summarizeEntries(bySession[s.id] || [], { playerId });
    if (!sum.fg.attempts && !sum.ft.attempts) return;
    const prev = rows[rows.length - 1];
    let comparison = null;
    if (prev) {
      const same = sameConditions(prev.session.config, s.config);
      const enough = sum.fg.attempts >= minSample && prev.fg.attempts >= minSample;
      comparison = {
        same,
        enough,
        delta: same && enough ? Math.round((pct(sum.fg.made, sum.fg.attempts) - pct(prev.fg.made, prev.fg.attempts)) * 10) / 10 : null
      };
    }
    rows.push({ session: s, fg: sum.fg, three: sum.three, two: sum.two, ft: sum.ft, byZone: sum.byZone, status: s.status, comparison });
  });
  return rows;
}

/** Puntos exactos marcados en la cancha (solo registros con coordenadas). */
export function shotDots(entries) {
  return activeEntries(entries)
    .filter((e) => e.x_m != null && e.y_m != null && e.entry_type !== "series")
    .map((e) => ({ x: Number(e.x_m), y: Number(e.y_m), made: Number(e.made) === 1 }));
}

/** Grupos para filtrar «todos los jugadores» por categoría o equipo. */
export function playerGroups(players) {
  const map = new Map();
  (players || []).forEach((p) => {
    [
      ["category", p.category],
      ["team", p.team]
    ].forEach(([kind, value]) => {
      if (!value) return;
      const key = `${kind}:${value}`;
      if (!map.has(key)) map.set(key, { key, kind, label: value, ids: [] });
      map.get(key).ids.push(p.id);
    });
  });
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label) || a.kind.localeCompare(b.kind));
}
