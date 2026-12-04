// Supabase falso (Auth + un subconjunto de PostgREST en memoria) para probar
// Shooting Lab de punta a punta sin tocar el proyecto real.
// Uso: node tests/e2e/shooting-lab/mock-backend.mjs [puerto]
// Escenarios: POST /__scenario { name } → sin-jugadores | sin-sesiones | pendiente | finalizada | sin-018
// («sin-018» simula que la migración 018 no se corrió: no existe shooting_sessions.session_mode).
import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.argv[2] || 54321);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
export const USER_ID = "aaaaaaaa-0000-4000-8000-000000000001";
export const TOKEN = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER_ID, email: "coach@example.com", role: "authenticated", exp: 4102444800 })}.sig`;

const P = (n) => `10000000-0000-4000-8000-00000000000${n}`;
const S = (n) => `20000000-0000-4000-8000-00000000000${n}`;
const NAMES = ["Sofía Pereyra", "Martina Gómez", "Lucía Fernández", "Valentina Ruiz", "Camila Torres", "Julieta Díaz"];

function base() {
  return {
    players: NAMES.map((display_name, i) => ({ id: P(i + 1), display_name, status: "active", category: "U15", team: "U15 Femenino" })),
    player_members: NAMES.map((_, i) => ({ id: `m${i}`, player_id: P(i + 1), user_id: USER_ID, access_level: "admin", status: "active" })),
    player_goals: [{ id: "g1", player_id: P(1), body: "Mejorar el triple frontal desde recepción", status: "active", created_at: "2026-11-01" }],
    shooting_sessions: [],
    shooting_session_players: [],
    shooting_entries: [],
    training_routines: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        owner_user_id: USER_ID,
        name: "Triples por zonas",
        description: null,
        focus: "Lanzamiento",
        items: [
          { type: "custom", title: "Esquina izquierda", minutes: 5, zone_id: "t3_corner_l", attempts: 4, notes: "" },
          { type: "custom", title: "Frontal", minutes: 5, zone_id: "t3_front", attempts: 4, notes: "" }
        ],
        archived_at: null,
        created_at: "2026-11-20T10:00:00Z",
        updated_at: "2026-11-20T10:00:00Z"
      }
    ],
    user_app_data: []
  };
}

function entries(sessionId, playerId, list) {
  let seq = 0;
  const out = [];
  list.forEach(([zone_id, attempts, made]) => {
    for (let i = 0; i < attempts; i++) {
      out.push({ id: crypto.randomUUID(), session_id: sessionId, player_id: playerId, scope: "player", entry_type: "shot", zone_id, tags: [], attempts: 1, made: i < made ? 1 : 0, x_m: null, y_m: null, seq: ++seq, recorded_at: "2026-11-27T20:00:00Z", client_entry_id: crypto.randomUUID(), voided_at: null, created_at: "2026-11-27T20:00:00Z" });
    }
  });
  return out;
}

function zonesOf(list) {
  const z = {};
  list.filter((e) => !e.voided_at && e.zone_id !== "ft").forEach((e) => {
    const id = e.zone_id === "rim" ? "paint" : e.zone_id;
    z[id] = z[id] || { attempts: 0, made: 0 };
    z[id].attempts += e.attempts;
    z[id].made += e.made;
  });
  return z;
}

const SCENARIOS = {
  "sin-jugadores": () => ({ ...base(), players: [], player_members: [], player_goals: [] }),
  "sin-sesiones": () => base(),
  "sin-018": () => ({ ...base(), __no018: true }),
  finalizada: () => {
    const db = base();
    const e = entries(S(1), P(1), [["t3_corner_l", 20, 13], ["t3_left45", 15, 7], ["t3_front", 20, 9], ["t3_right45", 25, 9], ["t3_corner_r", 20, 7], ["mid_l", 15, 7], ["mid_r", 15, 5], ["paint", 15, 9]]);
    db.shooting_sessions.push({ id: S(1), nombre: "Sesión de tiro 27/11", fecha: "2026-11-27", status: "completed", recording_mode: "entries", zones: zonesOf(e), notes: null, finished_at: "2026-11-27T21:00:00Z", created_at: "2026-11-27T19:00:00Z", updated_at: "2026-11-27T21:00:00Z", created_by_user_id: USER_ID, session_type: "individual" });
    db.shooting_session_players.push({ session_id: S(1), player_id: P(1) });
    db.shooting_entries.push(...e);
    // Histórico grupal (sin atribución individual): se conserva como colectivo.
    db.shooting_sessions.push({ id: S(2), nombre: "Tiro por zonas (histórico)", fecha: "2026-10-14", status: "completed", recording_mode: "legacy_zones", zones: { t3_front: { attempts: 30, made: 11 }, mid_c: { attempts: 24, made: 12 }, paint: { attempts: 40, made: 26 } }, created_at: "2026-10-14T19:00:00Z", updated_at: "2026-10-14T19:00:00Z", created_by_user_id: USER_ID, session_type: "group" });
    db.shooting_session_players.push({ session_id: S(2), player_id: P(2) }, { session_id: S(2), player_id: P(3) });
    return db;
  },
  pendiente: () => {
    const db = SCENARIOS.finalizada();
    const e = entries(S(3), P(2), [["t3_front", 6, 3], ["mid_c", 4, 2]]);
    db.shooting_sessions.push({ id: S(3), nombre: "Recepción y lanzamiento · U15", fecha: "2026-11-29", status: "in_progress", recording_mode: "entries", zones: zonesOf(e), notes: "Trabajo de pies antes de recibir.", created_at: "2026-11-29T19:00:00Z", updated_at: "2026-11-29T19:30:00Z", created_by_user_id: USER_ID, session_type: "group" });
    db.shooting_session_players.push({ session_id: S(3), player_id: P(2) }, { session_id: S(3), player_id: P(4) }, { session_id: S(3), player_id: P(5) });
    db.shooting_entries.push(...e);
    return db;
  }
};

// Rutinas (etapa 4): datos para el plan sugerido, un entrenamiento de Training Lab con bloques
// y un jugador con nivel y puesto cargados.
SCENARIOS.rutinas = () => {
  const db = SCENARIOS.finalizada();
  db.players[0].level = "intermedio";
  db.players[0].position = "Escolta";
  // Segunda sesión de P1 en modalidad evaluación (para el desafío «mejorar la evaluación»).
  const e = entries(S(4), P(1), [["t3_corner_l", 20, 6], ["t3_corner_r", 20, 5], ["mid_c", 20, 12], ["paint", 20, 14], ["ft", 20, 15]]);
  db.shooting_sessions.push({ id: S(4), nombre: "Evaluación de tiro 20/11", fecha: "2026-11-20", status: "completed", recording_mode: "entries", session_mode: "evaluation", zones: zonesOf(e), created_at: "2026-11-20T19:00:00Z", updated_at: "2026-11-20T20:00:00Z", created_by_user_id: USER_ID, session_type: "individual" });
  db.shooting_session_players.push({ session_id: S(4), player_id: P(1) });
  db.shooting_entries.push(...e);
  db.user_app_data.push({
    user_id: USER_ID,
    data_type: "trainings",
    payload: [
      {
        id: 1764700000001,
        nombre: "Martes U15 · Tiro",
        fecha: "2026-12-09",
        categoria: "U15",
        estado: "borrador",
        secciones: [
          { id: "sec-1", nombre: "Entrada en calor", tipo: "entrada" },
          { id: "sec-2", nombre: "Bloque de tiro", tipo: "tiro" }
        ],
        bloques: [{ id: 1, seccion_id: "sec-1", titulo: "Movilidad", duracion_minutos: 10, tipo_bloque: "entrada", orden: 0 }],
        updated_at: "2026-12-01T10:00:00Z"
      }
    ]
  });
  return db;
};

// Ecosistema (etapa 5): sesión con rutina, cancelada, objetivo de lanzamiento, nota y una
// planificación de Season Lab con un ciclo que cubre esas fechas.
SCENARIOS.ecosistema = () => {
  const db = SCENARIOS.rutinas();
  const R1 = "40000000-0000-4000-8000-000000000001";
  const e = entries(S(5), P(1), [["t3_front", 10, 5], ["t3_corner_l", 10, 4]]);
  db.shooting_sessions.push({ id: S(5), nombre: "Rutina de triples", fecha: "2026-11-25", status: "completed", recording_mode: "entries", session_mode: "routine", config: { goal: "routine", duration_min: 30, routine_ref: { id: R1, name: "Triples por zonas" } }, zones: zonesOf(e), created_at: "2026-11-25T19:00:00Z", updated_at: "2026-11-25T20:00:00Z", created_by_user_id: USER_ID, session_type: "individual" });
  db.shooting_session_players.push({ session_id: S(5), player_id: P(1) });
  db.shooting_entries.push(...e);
  const c = entries(S(6), P(1), [["t3_front", 30, 30]]);
  db.shooting_sessions.push({ id: S(6), nombre: "Cancelada", fecha: "2026-11-26", status: "cancelled", recording_mode: "entries", config: {}, zones: zonesOf(c), created_at: "2026-11-26T19:00:00Z", updated_at: "2026-11-26T19:10:00Z", created_by_user_id: USER_ID, session_type: "individual" });
  db.shooting_session_players.push({ session_id: S(6), player_id: P(1) });
  db.shooting_entries.push(...c);
  db.training_routines[0].module = "shooting";
  db.training_routines[0].details = { objective: "Volumen de triples en las cinco posiciones", level: "intermedio", players: 4, hoops: 2 };
  db.training_routines[0].items = [
    { exercise_key: "biblioteca-lanzamiento:ej-tiro-una-mano", title: "Tiro a una mano", sets: 2, reps: 8, rest_seconds: 30, zone_ids: ["rim"] },
    { type: "custom", title: "Frontal", minutes: 5, zone_id: "t3_front", attempts: 4, notes: "Pies hacia el aro antes de recibir." }
  ];
  db.player_goals.push({ id: "50000000-0000-4000-8000-000000000001", player_id: P(1), title: "40% de campo en entrenamiento", body: "40% de campo en entrenamiento", metric_key: "shoot.fg_pct", target_value: 40, comparison: "gte", min_sample: 50, status: "active", start_on: "2026-11-01", created_at: "2026-11-01T10:00:00Z" });
  db.player_notes = [{ id: "60000000-0000-4000-8000-000000000001", player_id: P(1), body: "Mejoró el equilibrio al recibir.", note_type: "technical", visibility: "collaborators", created_by_user_id: USER_ID, created_at: "2026-11-27T22:00:00Z" }];
  db.user_app_data.push({
    user_id: USER_ID,
    data_type: "annual_plans",
    payload: [
      {
        id: 1765000000001,
        version: 2,
        estado: "activa",
        nombre: "Temporada U15",
        categoria: "U15",
        equipo: "U15 Femenino",
        temporada: 2026,
        fecha_inicio: "2026-08-01",
        fecha_fin: "2027-03-31",
        modelo: "personalizado",
        modo: "simple",
        contexto: {},
        disponibilidad: { dias: [{ dow: 2, hora: "19:00", minutos: 90 }, { dow: 4, hora: "19:00", minutos: 90 }] },
        eventos: [],
        diagnostico: {},
        objetivos: [],
        periodos: [],
        ciclos: [{ id: "c1", nombre: "Ciclo de lanzamiento", fecha_inicio: "2026-11-01", fecha_fin: "2026-12-31", estado: "en_curso", contenidos: [], recursos: [], progresion: [], objetivo_ids: [], presupuesto: {}, color: "#ff8a1f" }],
        semanas: {},
        created_at: "2026-08-01T10:00:00Z",
        updated_at: "2026-11-01T10:00:00Z"
      }
    ]
  });
  return db;
};

// Análisis (etapa 3): varios meses, características, puntos, evaluaciones y > 1000 registros.
SCENARIOS.analisis = () => {
  const db = SCENARIOS.finalizada();
  db.players[4].category = "U17";
  db.players[4].team = "U17 Femenino";
  db.players[5].category = "U17";
  db.players[5].team = "U17 Femenino";
  const zones = ["t3_corner_l", "t3_left45", "t3_front", "t3_right45", "t3_corner_r", "mid_l", "mid_c", "mid_r", "paint", "rim", "ft"];
  const tagsets = [["catch", "uncontested"], ["off_dribble", "contested"], ["catch", "contested"], ["off_dribble"], []];
  let rnd = 7;
  const rand = () => ((rnd = (rnd * 48271) % 2147483647) / 2147483647);
  let n = 10;
  const day = (i) => new Date(Date.UTC(2026, 6, 1) + i * 86400000).toISOString().slice(0, 10);
  // 24 sesiones grupales (jugadoras 1, 2, 5) desde julio, 60 tiros c/u por jugadora → 4320 registros.
  for (let k = 0; k < 24; k += 1) {
    const id = `21000000-0000-4000-8000-${String(k).padStart(12, "0")}`;
    const fecha = day(k * 6);
    const players = [P(1), P(2), P(5)];
    const list = [];
    players.forEach((pid, pi) => {
      for (let i = 0; i < 60; i += 1) {
        const zone_id = zones[(i + k + pi) % zones.length];
        const skill = 0.35 + pi * 0.05 + k * 0.006;
        const made = rand() < skill ? 1 : 0;
        const precise = i % 15 === 0 && zone_id !== "ft";
        list.push({ id: crypto.randomUUID(), session_id: id, player_id: pid, scope: "player", entry_type: i % 20 === 19 ? "series" : "shot", zone_id, tags: zone_id === "ft" ? [] : tagsets[i % tagsets.length], attempts: i % 20 === 19 ? 5 : 1, made: i % 20 === 19 ? 2 + (k % 3) : made, x_m: precise ? -3 + (i % 7) : null, y_m: precise ? 2 + (i % 5) : null, seq: ++n, recorded_at: `${fecha}T19:${String(i % 60).padStart(2, "0")}:00Z`, client_entry_id: crypto.randomUUID(), voided_at: null, created_at: `${fecha}T19:00:00Z` });
      }
    });
    db.shooting_sessions.push({ id, nombre: `Tiro grupal ${k + 1}`, fecha, status: "completed", recording_mode: "entries", session_mode: "group", config: { goal: "volume" }, zones: zonesOf(list), created_at: `${fecha}T19:00:00Z`, updated_at: `${fecha}T21:00:00Z`, created_by_user_id: USER_ID, session_type: "group" });
    players.forEach((pid) => db.shooting_session_players.push({ session_id: id, player_id: pid }));
    db.shooting_entries.push(...list);
  }
  // 3 evaluaciones de Sofía (mismas condiciones en las dos primeras).
  [["2026-09-01", 9, "catch"], ["2026-10-15", 13, "catch"], ["2026-11-25", 12, "off_dribble"]].forEach(([fecha, made, shot_type], i) => {
    const id = `22000000-0000-4000-8000-00000000000${i}`;
    const e = [{ id: crypto.randomUUID(), session_id: id, player_id: P(1), scope: "player", entry_type: "series", zone_id: "t3_front", tags: [shot_type], attempts: 25, made, x_m: null, y_m: null, seq: null, recorded_at: `${fecha}T19:00:00Z`, client_entry_id: crypto.randomUUID(), voided_at: null, created_at: `${fecha}T19:00:00Z` }];
    db.shooting_sessions.push({ id, nombre: `Evaluación triple frontal ${i + 1}`, fecha, status: "completed", recording_mode: "entries", session_mode: "evaluation", config: { goal: "technical", zones: ["t3_front"], shot_type }, zones: zonesOf(e), created_at: `${fecha}T19:00:00Z`, updated_at: `${fecha}T19:30:00Z`, created_by_user_id: USER_ID, session_type: "individual" });
    db.shooting_session_players.push({ session_id: id, player_id: P(1) });
    db.shooting_entries.push(...e);
  });
  db.player_assessments = [
    ["b1", "2026-09-01", 3, 2],
    ["b2", "2026-11-20", 4, 3]
  ].flatMap(([batch_id, assessed_on, mech, cons]) => [
    { id: crypto.randomUUID(), player_id: P(1), batch_id, assessed_on, evaluator_user_id: USER_ID, dimension: "shooting", criterion_key: "shot_mechanics", criterion_label: "Mecánica", scale_max: 5, value: mech, notes: batch_id === "b2" ? "Codo alineado; falta terminar arriba." : null, context: "training", source: "manual", voided_at: null },
    { id: crypto.randomUUID(), player_id: P(1), batch_id, assessed_on, evaluator_user_id: USER_ID, dimension: "shooting", criterion_key: "shot_consistency", criterion_label: "Consistencia", scale_max: 5, value: cons, notes: null, context: "training", source: "manual", voided_at: null }
  ]);
  return db;
};

let scenario = "finalizada";
let tables = SCENARIOS[scenario]();

function send(res, status, body, extra = {}) {
  res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*", ...extra });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(null);
      }
    });
  });
}

function parseValue(v) {
  if (v === "null") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  return v.replace(/^"(.*)"$/, "$1");
}

function filtersFrom(url) {
  const fs = [];
  for (const [key, raw] of url.searchParams) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(key)) continue;
    const m = raw.match(/^(not\.)?(eq|neq|in|is|gt|gte|lt|lte)\.(.*)$/);
    if (!m) continue;
    const [, not, op, val] = m;
    let f;
    if (op === "eq") f = (r) => String(r[key]) === String(parseValue(val));
    else if (op === "neq") f = (r) => String(r[key]) !== String(parseValue(val));
    else if (op === "is") f = (r) => (parseValue(val) === null ? r[key] == null : r[key] === parseValue(val));
    else if (op === "in") {
      const set = new Set(val.replace(/^\(|\)$/g, "").split(",").filter(Boolean).map(parseValue).map(String));
      f = (r) => set.has(String(r[key]));
    } else {
      const cmp = { gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b }[op];
      f = (r) => cmp(String(r[key]), String(parseValue(val)));
    }
    fs.push(not ? (r) => !f(r) : f);
  }
  return (r) => fs.every((f) => f(r));
}

function finish(req, res, rows, { status = 200 } = {}) {
  const wantsObject = /vnd\.pgrst\.object/.test(req.headers.accept || "");
  if (wantsObject) {
    if (rows.length !== 1) return send(res, 406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `Results contain ${rows.length} rows` });
    return send(res, status, rows[0]);
  }
  return send(res, status, rows);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const p = url.pathname;
  if (req.method === "OPTIONS") return send(res, 204);
  if (p === "/__scenario" && req.method === "POST") {
    const body = await readBody(req);
    if (!SCENARIOS[body?.name]) return send(res, 400, { error: "escenario desconocido" });
    scenario = body.name;
    tables = SCENARIOS[scenario]();
    return send(res, 200, { ok: true, scenario });
  }
  if (p === "/__dump") return send(res, 200, tables);
  if (p === "/auth/v1/user") {
    const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (token !== TOKEN) return send(res, 401, { code: 401, msg: "invalid token" });
    return send(res, 200, { id: USER_ID, aud: "authenticated", role: "authenticated", email: "coach@example.com", user_metadata: { full_name: "Coach" }, app_metadata: {} });
  }
  if (p.startsWith("/rest/v1/")) {
    const table = p.slice("/rest/v1/".length);
    if (!tables[table]) tables[table] = [];
    const match = filtersFrom(url);
    const prefer = String(req.headers.prefer || "");
    const representation = /return=representation/.test(prefer);
    if (tables.__no018 && table === "shooting_sessions") {
      const sel = String(url.searchParams.get("select") || "");
      const body = req.method === "POST" || req.method === "PATCH" ? JSON.stringify((await readBody(req)) || {}) : "";
      if (/session_mode|config|client_request_id|paused_at|cancelled_at/.test(sel) || /"(session_mode|config|client_request_id)"/.test(body)) {
        return send(res, 400, { code: "42703", message: "column shooting_sessions.session_mode does not exist" });
      }
      if (body) req.__body = JSON.parse(body);
    }
    if (req.method === "GET" || req.method === "HEAD") {
      let rows = tables[table].filter(match).map((r) => ({ ...r }));
      const order = url.searchParams.get("order");
      if (order) {
        const [col, dir] = order.split(",")[0].split(".");
        rows.sort((a, b) => (dir === "desc" ? -1 : 1) * String(a[col] ?? "").localeCompare(String(b[col] ?? "")));
      }
      const offset = Number(url.searchParams.get("offset"));
      if (offset) rows = rows.slice(offset);
      const limit = Number(url.searchParams.get("limit"));
      if (limit) rows = rows.slice(0, limit);
      rows = rows.slice(0, 1000); // como PostgREST: máximo 1000 filas por respuesta
      return finish(req, res, rows);
    }
    if (req.method === "POST") {
      const body = req.__body ?? (await readBody(req));
      const list = (Array.isArray(body) ? body : [body]).filter(Boolean);
      const onConflict = url.searchParams.get("on_conflict");
      const ignore = /resolution=ignore-duplicates/.test(prefer);
      const merge = /resolution=merge-duplicates/.test(prefer);
      const out = [];
      for (const raw of list) {
        const row = { ...raw };
        if (onConflict) {
          const cols = onConflict.split(",");
          const dup = tables[table].find((e) => cols.every((c) => String(e[c]) === String(row[c])));
          if (dup && ignore) continue;
          if (dup && merge) {
            Object.assign(dup, row);
            out.push({ ...dup });
            continue;
          }
        }
        if (!row.id && table !== "shooting_session_players") row.id = crypto.randomUUID();
        const now = new Date().toISOString();
        row.created_at = row.created_at || now;
        if (table === "shooting_sessions") row.updated_at = now;
        if (table === "shooting_entries") {
          row.recorded_at = row.recorded_at || now;
          row.voided_at = row.voided_at ?? null;
        }
        tables[table].push(row);
        out.push({ ...row });
      }
      return representation ? finish(req, res, out, { status: 201 }) : send(res, 201);
    }
    if (req.method === "PATCH") {
      const body = req.__body ?? ((await readBody(req)) || {});
      const rows = tables[table].filter(match);
      rows.forEach((r) => Object.assign(r, body, table === "shooting_sessions" ? { updated_at: new Date().toISOString() } : {}));
      return representation ? finish(req, res, rows.map((r) => ({ ...r }))) : send(res, 204);
    }
    if (req.method === "DELETE") {
      const victims = tables[table].filter(match);
      tables[table] = tables[table].filter((r) => !match(r));
      if (table === "shooting_sessions") {
        const ids = new Set(victims.map((v) => v.id));
        tables.shooting_entries = tables.shooting_entries.filter((e) => !ids.has(e.session_id));
        tables.shooting_session_players = tables.shooting_session_players.filter((x) => !ids.has(x.session_id));
      }
      return representation ? finish(req, res, victims) : send(res, 204);
    }
  }
  return send(res, 404, { error: "not found", path: p });
});

server.listen(PORT, "127.0.0.1", () => console.log(`mock backend on ${PORT} · token ${TOKEN}`));
