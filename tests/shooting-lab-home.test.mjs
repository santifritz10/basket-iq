// Shooting Lab 2.0 · Etapa 1: inicio, estado de entrada y navegación.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import { addEntries, createSession, loadHomeSummary, updateSession } from "../lib/shooting/lab-core.js";
import { buildHomeSummary, daysSince, fieldLineFromZones, isPendingSession } from "../lib/shooting/home.js";
import { AREAS, urlForView, viewFromSearch } from "../lib/shooting/navigation.js";
import { sectionHref } from "../lib/app-shell/sections.js";

const COACH = "aaaaaaaa-0000-4000-8000-000000000001";
const OTHER = "bbbbbbbb-0000-4000-8000-000000000002";
const P1 = "10000000-0000-4000-8000-000000000001";
const P2 = "10000000-0000-4000-8000-000000000002";
const PX = "10000000-0000-4000-8000-000000000009";
let n = 0;
const cid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const member = (player_id, user_id, access_level) => ({ id: `m-${player_id}-${user_id}`, player_id, user_id, access_level, status: "active" });

function seed(extra = {}) {
  return createFakeDb({
    players: [P1, P2, PX].map((id, i) => ({ id, display_name: `Jugador ${i + 1}`, status: "active" })),
    player_members: [member(P1, COACH, "admin"), member(P2, COACH, "admin"), member(PX, OTHER, "admin"), member(P1, OTHER, "editor")],
    ...extra
  });
}

const shot = (player_id, zone_id, made) => ({ client_entry_id: cid(), scope: "player", entry_type: "shot", player_id, zone_id, attempts: 1, made: made ? 1 : 0 });

// ---------------------------------------------------------------- navegación

test("entrar a /shooting sin parámetros muestra el inicio (nunca una sesión)", () => {
  assert.deepEqual(viewFromSearch(""), { name: "inicio" });
  assert.deepEqual(viewFromSearch("?foo=bar"), { name: "inicio" });
  assert.equal(urlForView({ name: "inicio" }), "/shooting");
});

test("las cinco áreas y los enlaces viejos siguen funcionando", () => {
  assert.deepEqual(AREAS.map((a) => a.id), ["inicio", "registrar", "analisis", "rutinas", "historial"]);
  assert.deepEqual(viewFromSearch("?view=history"), { name: "historial" });
  assert.deepEqual(viewFromSearch("?view=new"), { name: "registrar" });
  assert.deepEqual(viewFromSearch("?view=dashboard"), { name: "analisis" });
  assert.deepEqual(viewFromSearch("?view=cualquiera"), { name: "inicio" });
  // Enlace explícito desde el perfil del jugador: análisis de ese jugador.
  assert.deepEqual(viewFromSearch(`?player=${P1}`), { name: "analisis" });
  // Una sesión solo se abre si la dirección la nombra.
  assert.deepEqual(viewFromSearch("?session=abc"), { name: "session", id: "abc" });
  assert.equal(urlForView({ name: "analisis" }, P1), `/shooting?view=analisis&player=${P1}`);
  assert.equal(urlForView({ name: "historial" }, P1), "/shooting?view=historial");
});

test("la barra lateral compartida lleva a la app principal con la sección pedida", () => {
  assert.equal(sectionHref("fundamentos"), "/?seccion=fundamentos");
  assert.equal(sectionHref("planificacion"), "/?seccion=planificacion");
  assert.equal(sectionHref("dashboard"), "/");
  assert.equal(sectionHref("shooting_training"), "/shooting");
  assert.equal(sectionHref("player_tracking", { playersHref: "/players" }), "/players");
  assert.equal(sectionHref("player_tracking"), "/?seccion=player_tracking");
  assert.equal(sectionHref("x' onerror='alert(1)"), "/");
});

test("la barra lateral se toma de index.html (una sola fuente) y dice «Shooting Lab»", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<aside class="sidebar">/);
  assert.match(html, /loadContent\('shooting_training'\)">Shooting Lab</);
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  assert.match(main, /function openRequestedSection\(\)/);
});

// ------------------------------------------------------------ resumen (puro)

test("estados: solo borradores y en curso de sesiones nuevas son pendientes", () => {
  assert.equal(isPendingSession({ recording_mode: "entries", status: "in_progress" }), true);
  assert.equal(isPendingSession({ recording_mode: "entries", status: "draft" }), true);
  assert.equal(isPendingSession({ recording_mode: "entries", status: "completed" }), false);
  assert.equal(isPendingSession({ recording_mode: "entries", status: "archived" }), false);
  // Un histórico nunca es una sesión abierta, aunque su estado diga otra cosa.
  assert.equal(isPendingSession({ recording_mode: "legacy_zones", status: "in_progress" }), false);
});

test("resumen sin sesiones: nada inventado", () => {
  const s = buildHomeSummary({ sessions: [] });
  assert.equal(s.has_history, false);
  assert.equal(s.totals.field_attempts, 0);
  assert.equal(s.last, null);
  assert.deepEqual(s.pending, []);
});

test("resumen: tiros de campo sin libres, archivadas fuera, última finalizada", () => {
  const sessions = [
    { id: "a", nombre: "A", fecha: "2026-11-20", status: "completed", recording_mode: "entries", player_ids: [P1], field: { attempts: 10, made: 5 } },
    { id: "b", nombre: "B", fecha: "2026-11-28", status: "in_progress", recording_mode: "entries", player_ids: [P2], field: { attempts: 4, made: 1 } },
    { id: "c", nombre: "C", fecha: "2026-11-25", status: "archived", recording_mode: "entries", player_ids: [P1], field: { attempts: 50, made: 50 } },
    { id: "d", nombre: "D", fecha: "2026-11-10", status: "completed", recording_mode: "legacy_zones", player_ids: [P1, P2], field: { attempts: 20, made: 8 } }
  ];
  const s = buildHomeSummary({ sessions, today: "2026-12-01", activeGoals: 2 });
  assert.equal(s.totals.field_attempts, 34);
  assert.equal(s.totals.field_made, 14);
  assert.equal(s.totals.completed, 2);
  assert.equal(s.totals.pending, 1);
  assert.equal(s.totals.archived, 1);
  assert.equal(s.totals.players_with_sessions, 2);
  assert.equal(s.totals.active_goals, 2);
  assert.equal(s.last.id, "a", "la última finalizada, no la pendiente");
  assert.equal(s.pending[0].id, "b");
  assert.equal(s.pending[0].days_open, 3);
  assert.deepEqual(s.recent.map((x) => x.id), ["a", "d"]);
});

test("tiros de campo desde el resumen por zonas (aro dentro de pintura, sin libres)", () => {
  assert.deepEqual(fieldLineFromZones({ paint: { attempts: 5, made: 3 }, t3_front: { attempts: 4, made: 1 }, ft: { attempts: 10, made: 9 } }), { attempts: 9, made: 4 });
  assert.deepEqual(fieldLineFromZones(null), { attempts: 0, made: 0 });
  assert.equal(daysSince("2026-11-30", "2026-12-02"), 2);
  assert.equal(daysSince("x", "2026-12-02"), null);
});

// ------------------------------------------------------- resumen (servidor)

test("loadHomeSummary no crea ni modifica sesiones", async () => {
  const db = seed();
  const { session } = await createSession(db, COACH, { nombre: "Abierta", player_ids: [P1] });
  const before = JSON.stringify(db.tables.shooting_sessions);
  const writes = db.log.length;
  const home = await loadHomeSummary(db, COACH, { today: session.fecha });
  assert.equal(JSON.stringify(db.tables.shooting_sessions), before);
  assert.ok(db.log.slice(writes).every((l) => l.op === "select"), "solo lecturas");
  assert.equal(home.summary.pending.length, 1);
  assert.equal(home.summary.pending[0].nombre, "Abierta");
});

test("loadHomeSummary: finalizada no figura como pendiente; números reales", async () => {
  const db = seed();
  const { session } = await createSession(db, COACH, { nombre: "Martes", player_ids: [P1, P2] });
  await addEntries(db, COACH, session.id, [shot(P1, "t3_front", true), shot(P1, "t3_front", false), shot(P2, "paint", true), { ...shot(P2, "ft", true) }]);
  await updateSession(db, COACH, session.id, { action: "finish" });
  const home = await loadHomeSummary(db, COACH);
  assert.equal(home.summary.pending.length, 0);
  assert.equal(home.summary.last.id, session.id);
  assert.equal(home.summary.totals.field_attempts, 3, "el tiro libre no entra en los tiros de campo");
  assert.equal(home.summary.totals.field_made, 2);
  assert.equal(home.summary.totals.players_with_sessions, 2);
});

test("loadHomeSummary: en sesiones compartidas solo cuenta lo que el usuario puede ver", async () => {
  const db = seed();
  // OTHER entrena a P1 (editor) y a PX (suyo). COACH solo ve a P1.
  const { session } = await createSession(db, OTHER, { nombre: "Compartida", player_ids: [P1, PX] });
  await addEntries(db, OTHER, session.id, [shot(P1, "mid_c", true), shot(PX, "mid_c", true), shot(PX, "mid_c", true)]);
  const home = await loadHomeSummary(db, COACH);
  const s = home.summary.pending[0];
  assert.equal(s.hidden_participants, 1);
  assert.deepEqual(s.field, { attempts: 1, made: 1 }, "no suma los tiros del jugador ajeno");
  assert.equal(home.summary.totals.field_attempts, 1);
});

test("loadHomeSummary: sin jugadores devuelve un resumen vacío", async () => {
  const db = seed();
  const home = await loadHomeSummary(db, "dddddddd-0000-4000-8000-000000000004");
  assert.deepEqual(home.players, []);
  assert.equal(home.summary.has_history, false);
});

test("históricos grupales se conservan como colectivos y nunca son pendientes", async () => {
  const S = "20000000-0000-4000-8000-000000000001";
  const db = seed({
    shooting_sessions: [{ id: S, nombre: "Viejo grupal", fecha: "2026-10-01", status: "completed", recording_mode: "legacy_zones", zones: { t3_front: { attempts: 10, made: 4 } }, created_at: "2026-10-01" }],
    shooting_session_players: [{ session_id: S, player_id: P1 }, { session_id: S, player_id: P2 }]
  });
  const home = await loadHomeSummary(db, COACH);
  assert.equal(home.summary.pending.length, 0);
  assert.equal(home.summary.recent[0].provenance, "legacy_group");
  assert.deepEqual(home.summary.recent[0].field, { attempts: 10, made: 4 });
});
