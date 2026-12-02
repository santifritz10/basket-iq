import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialTagsFromConfig,
  normalizeMode,
  participantProgress,
  stationsFromRoutine,
  validateSessionConfig,
  zonesFor
} from "../lib/shooting/session-config.js";
import { buildHomeSummary, isPendingSession } from "../lib/shooting/home.js";
import { urlForView, viewFromSearch } from "../lib/shooting/navigation.js";
import { validateEntryInput } from "../lib/shooting/model.js";

const P1 = "10000000-0000-4000-8000-000000000001";
const P2 = "10000000-0000-4000-8000-000000000002";
const P3 = "10000000-0000-4000-8000-000000000003";

test("configuración vacía = registro libre", () => {
  const v = validateSessionConfig({});
  assert.equal(v.ok, true);
  assert.deepEqual(v.value, { goal: "free" });
});

test("configuración: limpia, valida rangos y numera estaciones", () => {
  const v = validateSessionConfig({
    goal: "efficiency",
    duration_min: "45",
    target_attempts: 50,
    hoops: 3,
    zones: ["t3_front", "t3_front", "ft"],
    shot_type: "catch",
    opposition: "nada",
    material: "  10   pelotas ",
    stations: [{ name: "  Esquinas ", zones: ["t3_corner_l"], target_attempts: 20 }, { zones: [] }]
  });
  assert.equal(v.ok, true);
  assert.equal(v.value.duration_min, 45);
  assert.deepEqual(v.value.zones, ["t3_front", "ft"]);
  assert.equal(v.value.opposition, undefined);
  assert.equal(v.value.material, "10 pelotas");
  assert.deepEqual(v.value.stations, [
    { key: "e1", name: "Esquinas", zones: ["t3_corner_l"], target_attempts: 20 },
    { key: "e2", name: "Estación 2" }
  ]);
  const bad = validateSessionConfig({ target_attempts: 0, hoops: 40, zones: ["luna"], stations: Array.from({ length: 9 }, () => ({})) });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.length >= 4);
});

test("modalidad: se normaliza según la cantidad de jugadores", () => {
  assert.equal(normalizeMode("stations", 4), "stations");
  assert.equal(normalizeMode("cualquiera", 1), "individual");
  assert.equal(normalizeMode(undefined, 3), "group");
});

test("características iniciales y zonas sugeridas para el modo cancha", () => {
  assert.deepEqual(initialTagsFromConfig({ shot_type: "off_dribble", goal: "pressure" }), ["off_dribble", "contested"]);
  assert.deepEqual(zonesFor({ zones: ["ft"] }, { zones: ["rim"] }), ["rim"]);
  assert.deepEqual(zonesFor({ zones: ["ft"] }, null), ["ft"]);
  assert.ok(zonesFor({}).includes("ft"));
});

test("rutina → estaciones: no inventa zonas", () => {
  const st = stationsFromRoutine({ items: [{ title: "Esquinas", zone_id: "t3_corner_l", attempts: 20 }, { title: "Movilidad" }, { title: "X", zone_id: "inventada" }] });
  assert.deepEqual(st, [
    { key: "e1", name: "Esquinas", zones: ["t3_corner_l"], target_attempts: 20 },
    { key: "e2", name: "Movilidad" },
    { key: "e3", name: "X" }
  ]);
});

test("progreso grupal: cada jugador suma lo suyo; los colectivos no se reparten", () => {
  const config = { stations: [{ key: "e1", name: "A", target_attempts: 3 }, { key: "e2", name: "B" }], target_attempts: 2 };
  const entries = [
    { player_id: P1, station_key: "e1", attempts: 1, made: 1 },
    { player_id: P1, station_key: "e1", attempts: 1, made: 0 },
    { player_id: P1, station_key: "e1", attempts: 1, made: 1 },
    { player_id: P1, station_key: "e2", attempts: 5, made: 3 },
    { player_id: P2, station_key: "e1", attempts: 1, made: 1, voided_at: "2026-12-01" },
    { player_id: null, station_key: "e1", attempts: 30, made: 20 }
  ];
  const p = participantProgress(entries, [P1, P2, P3], config);
  const r1 = p.rows[0];
  assert.deepEqual(r1.total, { attempts: 8, made: 5 });
  assert.equal(r1.stations.e1.done, true);
  assert.equal(r1.stations.e2.target, 2);
  assert.equal(r1.done, true);
  assert.equal(p.rows[1].total.attempts, 0);
  assert.deepEqual(p.incomplete, [P2, P3]);
  // Sin estaciones ni objetivo: nadie figura como incompleto.
  assert.deepEqual(participantProgress(entries, [P1, P2], {}).incomplete, []);
});

test("registro con estación: se valida la clave", () => {
  const base = { entry_type: "shot", player_id: P1, zone_id: "rim", made: true, seq: 1, client_entry_id: "00000000-0000-4000-8000-000000000001" };
  assert.equal(validateEntryInput({ ...base, station_key: "e2" }).value.station_key, "e2");
  assert.equal(validateEntryInput({ ...base, station_key: "E 2!" }).ok, false);
});

test("inicio: pausadas cuentan como pendientes, canceladas no cuentan", () => {
  const mk = (id, status, attempts) => ({ id, nombre: id, fecha: "2026-12-01", status, recording_mode: "entries", player_ids: [P1], field: { attempts, made: 1 } });
  const s = buildHomeSummary({ sessions: [mk("a", "paused", 10), mk("b", "cancelled", 50), mk("c", "completed", 5)], today: "2026-12-02" });
  assert.equal(isPendingSession(mk("a", "paused", 1)), true);
  assert.deepEqual(s.pending.map((x) => x.id), ["a"]);
  assert.equal(s.totals.field_attempts, 15);
  assert.equal(s.totals.sessions, 2);
  assert.ok(!s.recent.some((x) => x.id === "b"));
});

test("navegación: el modo cancha queda en la dirección y vuelve al recargar", () => {
  assert.deepEqual(viewFromSearch("?session=abc&cancha=1"), { name: "session", id: "abc", court: true });
  assert.deepEqual(viewFromSearch("?session=abc"), { name: "session", id: "abc" });
  assert.equal(urlForView({ name: "session", id: "abc", court: true }), "/shooting?session=abc&cancha=1");
  assert.equal(urlForView({ name: "session", id: "abc" }), "/shooting?session=abc");
});
