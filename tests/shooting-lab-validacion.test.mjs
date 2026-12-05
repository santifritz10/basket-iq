// Shooting Lab · etapa 6 (validación): volumen de datos (paginación), permisos y autorización de las rutas.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import { addEntries, createSession, loadHomeSummary, loadOverview, loadSession } from "../lib/shooting/lab-core.js";
import { loadProfile, loadRoster } from "../lib/player-dev/core.js";
import { loadSeasonShooting } from "../lib/shooting/season-core.js";

const COACH = "aaaaaaaa-0000-4000-8000-000000000001";
const OTHER = "bbbbbbbb-0000-4000-8000-000000000002";
const pid = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const sid = (n) => `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const uuid = (n) => `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const TODAY = new Date().toISOString().slice(0, 10);

const EMPTY = {
  player_goal_checkins: [],
  player_assessments: [],
  player_stat_records: [],
  assessment_criteria: [],
  teams: [],
  team_players: [],
  player_notes: [],
  player_evolution_events: [],
  activity_events: [],
  player_plan_items: [],
  player_attendance: []
};

/** 15 jugadoras en una sesión grupal de 1200 tiros (supera el tope de 1000 filas de PostgREST). */
function bigGroup() {
  const players = Array.from({ length: 15 }, (_, i) => ({ id: pid(i + 1), display_name: `J${i + 1}`, status: "active", category: "U15" }));
  const entries = [];
  let n = 0;
  players.forEach((p) => {
    for (let k = 0; k < 80; k += 1) {
      n += 1;
      entries.push({ id: uuid(n), session_id: sid(1), player_id: p.id, scope: "player", entry_type: "shot", zone_id: k % 2 ? "t3_front" : "paint", attempts: 1, made: k % 4 === 0 ? 1 : 0, tags: [], seq: k + 1, voided_at: null, recorded_at: `${TODAY}T19:${String(Math.floor(k / 2)).padStart(2, "0")}:00Z`, client_entry_id: uuid(n) });
    }
  });
  const db = createFakeDb({
    ...EMPTY,
    players,
    player_members: players.map((p, i) => ({ id: `m${i}`, player_id: p.id, user_id: COACH, access_level: "admin", status: "active" })),
    shooting_sessions: [{ id: sid(1), nombre: "Grupal larga", fecha: TODAY, status: "in_progress", recording_mode: "entries", session_mode: "group", config: {}, zones: {}, created_by_user_id: COACH, created_at: `${TODAY}T19:00:00Z` }],
    shooting_session_players: players.map((p) => ({ session_id: sid(1), player_id: p.id })),
    shooting_entries: entries,
    player_goals: []
  });
  db.setMaxRows(1000);
  return { db, players, entries };
}

test("rendimiento: una sesión grupal de más de 1000 tiros se lee completa (antes se cortaba)", async () => {
  const { db } = bigGroup();
  const s = await loadSession(db, COACH, sid(1));
  assert.equal(s.entries.length, 1200);
});

test("rendimiento: el resumen guardado de la sesión cuenta todos los tiros (antes, solo los primeros 1000)", async () => {
  const { db, players } = bigGroup();
  await addEntries(db, COACH, sid(1), [{ entry_type: "shot", player_id: players[0].id, zone_id: "rim", made: true, seq: 999, client_entry_id: uuid(99999) }]);
  const zones = db.tables.shooting_sessions[0].zones;
  const total = Object.values(zones).reduce((a, z) => a + z.attempts, 0);
  assert.equal(total, 1201);
});

test("rendimiento: inicio, plantel y perfil no se cortan con más de 1000 filas", async () => {
  const { db, players } = bigGroup();
  const home = await loadHomeSummary(db, COACH, { today: TODAY });
  assert.equal(home.players.length, 15);
  const roster = await loadRoster(db, COACH, { since30: TODAY });
  // La última jugadora tiene sus tiros después de la fila 1000: antes quedaba sin porcentaje.
  const last = roster.players.find((p) => p.id === players[14].id);
  assert.deepEqual(last.fg30, { made: 20, att: 80 });
  const prof = await loadProfile(db, COACH, players[14].id);
  assert.equal(prof.entries.length, 80);
});

test("rendimiento: muchas sesiones y jugadores se piden en tandas (sin URLs gigantes)", async () => {
  const players = Array.from({ length: 230 }, (_, i) => ({ id: pid(i + 1), display_name: `J${i + 1}`, status: "active" }));
  const sessions = players.map((p, i) => ({ id: sid(i + 1), nombre: `S${i}`, fecha: "2026-11-01", status: "completed", recording_mode: "legacy_zones", zones: { paint: { attempts: 2, made: 1 } }, created_at: "2026-11-01T10:00:00Z" }));
  const db = createFakeDb({
    ...EMPTY,
    players,
    player_members: players.map((p, i) => ({ id: `m${i}`, player_id: p.id, user_id: COACH, access_level: "viewer", status: "active" })),
    shooting_sessions: sessions,
    shooting_session_players: sessions.map((s, i) => ({ session_id: s.id, player_id: players[i].id })),
    shooting_entries: [],
    player_goals: []
  });
  const before = db.log.length;
  const home = await loadHomeSummary(db, COACH, { today: "2026-11-30" });
  const maxIn = Math.max(...db.log.slice(before).map((q) => q.inSize || 0));
  assert.ok(maxIn <= 100, `ninguna lista «in» supera 100 ids (${maxIn})`);
  assert.equal(home.summary.truncated, false);
  const o = await loadOverview(db, COACH);
  assert.equal(o.sessions.length, 230);
});

test("permisos: un entrenador sin acceso no ve sesiones, perfiles ni datos del ciclo ajenos", async () => {
  const { db } = bigGroup();
  await assert.rejects(loadSession(db, OTHER, sid(1)), /inexistente/);
  await assert.rejects(loadProfile(db, OTHER, pid(1)), /inexistente|permiso|acceso/i);
  const season = await loadSeasonShooting(db, OTHER, { from: "2026-01-01", to: "2030-12-31" }, { today: TODAY });
  assert.equal(season.totals.sessions, 0);
  assert.equal(season.players, 0);
  await assert.rejects(addEntries(db, OTHER, sid(1), [{ entry_type: "shot", player_id: pid(1), zone_id: "rim", made: true, client_entry_id: uuid(5) }]), /inexistente/);
});

test("permisos: un lector puede ver pero no registrar ni crear sesiones", async () => {
  const { db } = bigGroup();
  db.tables.player_members.push({ id: "v1", player_id: pid(1), user_id: OTHER, access_level: "viewer", status: "active" });
  const s = await loadSession(db, OTHER, sid(1));
  assert.equal(s.session.player_ids.length, 1, "solo ve a la jugadora compartida");
  assert.equal(s.entries.length, 80, "y solo sus registros");
  await assert.rejects(addEntries(db, OTHER, sid(1), [{ entry_type: "shot", player_id: pid(1), zone_id: "rim", made: true, client_entry_id: uuid(6) }]), /permiso/);
  await assert.rejects(createSession(db, OTHER, { player_ids: [pid(1)] }), /permiso|editar/);
});

// ---------------------------------------------------------------------------
// Autorización de las rutas (revisión estática: cada ruta exige sesión y delega en el servicio)
// ---------------------------------------------------------------------------

function routeFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? routeFiles(path.join(dir, d.name)) : d.name === "route.js" ? [path.join(dir, d.name)] : []));
}

test("seguridad: todas las rutas de Shooting Lab exigen usuario y pasan su id al servicio", () => {
  const files = routeFiles("app/api/shooting-lab");
  assert.ok(files.length >= 14, `${files.length} rutas`);
  files.forEach((f) => {
    const src = fs.readFileSync(f, "utf8");
    const handlers = src.match(/export async function (GET|POST|PATCH|PUT|DELETE)/g) || [];
    assert.ok(handlers.length, `${f} sin handlers`);
    const guarded = (src.match(/withLabUser\(/g) || []).length;
    assert.equal(guarded, handlers.length, `${f}: cada handler pasa por withLabUser`);
    assert.ok(!/createSupabase|SERVICE_ROLE|GEMINI_API_KEY/.test(src), `${f}: la ruta no toca la base ni claves directamente`);
  });
});

test("seguridad: la clave de Gemini y el service role no llegan al navegador", () => {
  const dirs = ["components/shooting-lab", "components/player-dev", "js"];
  dirs.forEach((d) =>
    fs.readdirSync(d).filter((f) => /\.(js|mjs)$/.test(f)).forEach((f) => {
      const src = fs.readFileSync(path.join(d, f), "utf8");
      assert.ok(!/GEMINI_API_KEY|SUPABASE_SERVICE_ROLE|service_role/.test(src), `${d}/${f}`);
    })
  );
});
