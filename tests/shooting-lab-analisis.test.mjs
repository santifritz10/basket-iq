import { test } from "node:test";
import assert from "node:assert/strict";
import { aggregate, buildDashboard, customRange } from "../lib/shooting/dashboard.js";
import { comparePlayers, evaluationSeries, evolutionSeries, playerGroups, shotDots, tagBreakdown, trendSummary, weekStart } from "../lib/shooting/analysis.js";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import { loadOverview, loadShootingAssessments } from "../lib/shooting/lab-core.js";

const P1 = "10000000-0000-4000-8000-000000000001";
const P2 = "10000000-0000-4000-8000-000000000002";
const P3 = "10000000-0000-4000-8000-000000000003";
const COACH = "aaaaaaaa-0000-4000-8000-000000000001";
const ALL = { from: null, to: "2026-12-31" };

let n = 0;
function shot(session_id, player_id, zone_id, made, extra = {}) {
  n += 1;
  return { id: `e${n}`, client_entry_id: `c${n}`, session_id, player_id, scope: player_id ? "player" : "collective", entry_type: "shot", zone_id, attempts: 1, made: made ? 1 : 0, tags: [], voided_at: null, recorded_at: `2026-11-01T10:00:${String(n % 60).padStart(2, "0")}Z`, ...extra };
}
function series(session_id, player_id, zone_id, attempts, made, extra = {}) {
  n += 1;
  return { id: `e${n}`, client_entry_id: `c${n}`, session_id, player_id, scope: "player", entry_type: "series", zone_id, attempts, made, tags: [], voided_at: null, recorded_at: "2026-11-01T10:00:00Z", ...extra };
}
const S = (id, fecha, player_ids, extra = {}) => ({ id, fecha, player_ids, status: "completed", recording_mode: "entries", provenance: "entries", created_at: `${fecha}T10:00:00Z`, ...extra });

const sessions = [
  S("s1", "2026-11-02", [P1, P2], { session_mode: "group" }),
  S("s2", "2026-11-20", [P1], { session_mode: "individual" }),
  { id: "h1", fecha: "2026-10-10", player_ids: [P1, P2], status: "completed", recording_mode: "legacy_zones", provenance: "legacy_group", legacy_zones: { t3_front: { attempts: 30, made: 12 } } },
  { id: "h2", fecha: "2026-10-12", player_ids: [P1], status: "completed", recording_mode: "legacy_zones", provenance: "legacy_single", legacy_zones: { mid_c: { attempts: 10, made: 5 } } }
];
const entries = [
  shot("s1", P1, "t3_front", true, { tags: ["catch", "uncontested"] }),
  shot("s1", P1, "t3_front", false, { tags: ["off_dribble"], x_m: 1, y_m: 6 }),
  shot("s1", P2, "rim", true, { tags: ["left_hand"] }),
  shot("s1", null, "ft", true),
  series("s2", P1, "t3_corner_l", 10, 6, { tags: ["catch"] }),
  shot("s2", P1, "ft", false, { voided_at: "2026-11-20T10:00:00Z" })
];

test("aggregate: filtro por grupo de jugadores excluye colectivos e histórico grupal", () => {
  const a = aggregate({ sessions, entries, playerIds: [P1, P3], range: ALL });
  assert.deepEqual(a.totals.fg, { attempts: 22, made: 12 });
  assert.equal(a.totals.ft.attempts, 0);
  assert.equal(a.excluded.groupLegacy, 1);
  assert.equal(a.entries.length, 3);
});

test("aggregate: tipo de registro y modalidad excluyen el histórico y lo informan", () => {
  const onlyShots = aggregate({ sessions, entries, range: ALL, entryType: "shot" });
  assert.deepEqual(onlyShots.totals.fg, { attempts: 3, made: 2 });
  assert.equal(onlyShots.excluded.typeLegacy, 2);
  const onlySeries = aggregate({ sessions, entries, range: ALL, entryType: "series" });
  assert.deepEqual(onlySeries.totals.fg, { attempts: 10, made: 6 });
  const individual = aggregate({ sessions, entries, range: ALL, modes: ["individual"] });
  assert.deepEqual(individual.totals.fg, { attempts: 10, made: 6 });
  assert.equal(individual.excluded.modeLegacy, 2);
});

test("período personalizado: fechas invertidas se ordenan y el anterior dura lo mismo", () => {
  const r = customRange("2026-11-30", "2026-11-01", "2026-12-02");
  assert.equal(r.from, "2026-11-01");
  assert.equal(r.to, "2026-11-30");
  assert.deepEqual(r.previous, { from: "2026-10-02", to: "2026-10-31" });
  const d = buildDashboard({ sessions, entries, periodId: "custom", from: "2026-11-10", to: "2026-11-30", today: "2026-12-02" });
  assert.equal(d.current.used.length, 1);
  assert.equal(d.current.used[0].session.id, "s2");
});

test("evolución: por fecha, semana y mes, con dobles/triples/libres", () => {
  const used = aggregate({ sessions, entries, range: ALL }).used;
  const byDate = evolutionSeries(used, { metric: "fg" });
  assert.deepEqual(byDate.map((p) => p.fecha), ["2026-10-10", "2026-10-12", "2026-11-02", "2026-11-20"]);
  const months = evolutionSeries(used, { metric: "three", granularity: "month" });
  assert.deepEqual(months.map((p) => [p.fecha, p.attempts, p.made]), [["2026-10", 30, 12], ["2026-11", 12, 7]]);
  assert.equal(months[0].label, "oct 26");
  const weeks = evolutionSeries(used, { metric: "ft", granularity: "week" });
  assert.deepEqual(weeks.map((p) => p.attempts), [1]);
  assert.equal(weekStart("2026-11-01"), "2026-10-26");
});

test("tendencia: solo con muestra suficiente en ambas mitades", () => {
  assert.equal(trendSummary([{ attempts: 5, made: 1 }]).kind, "few_points");
  assert.equal(trendSummary([{ attempts: 5, made: 1 }, { attempts: 5, made: 4 }], 20).kind, "small_sample");
  const t = trendSummary([{ attempts: 20, made: 8 }, { attempts: 20, made: 12 }], 20);
  assert.equal(t.kind, "up");
  assert.equal(t.delta, 20);
});

test("características: separa opciones y «sin dato», sin libres", () => {
  const g = tagBreakdown(entries, 5);
  const creation = g.find((x) => x.id === "creation");
  assert.deepEqual(creation.rows.map((r) => [r.id, r.attempts, r.made]), [["catch", 11, 7], ["off_dribble", 1, 0], ["none", 1, 1]]);
  assert.equal(creation.rows[0].enough, true);
  const hand = g.find((x) => x.id === "hand");
  assert.deepEqual(hand.rows.map((r) => r.attempts), [0, 1, 0]);
  assert.ok(!g.some((x) => x.id === "off_screen"));
});

test("comparar jugadores: cada uno con lo suyo y diferencia solo con muestra", () => {
  const c = comparePlayers({ sessions, entries, playerA: P1, playerB: P2, range: ALL, minSample: 1 });
  assert.deepEqual(c.totals.fg.a, { attempts: 22, made: 12 });
  assert.deepEqual(c.totals.fg.b, { attempts: 1, made: 1 });
  assert.equal(c.totals.fg.delta, Math.round((100 - (12 / 22) * 100) * 10) / 10);
  const strict = comparePlayers({ sessions, entries, playerA: P1, playerB: P2, range: ALL, minSample: 20 });
  assert.equal(strict.totals.fg.delta, null);
});

test("evaluaciones: compara solo con las mismas condiciones y muestra", () => {
  const evals = [
    S("v1", "2026-09-01", [P1], { session_mode: "evaluation", config: { zones: ["t3_front"], shot_type: "catch" } }),
    S("v2", "2026-10-01", [P1], { session_mode: "evaluation", config: { zones: ["t3_front"], shot_type: "catch" } }),
    S("v3", "2026-11-01", [P1], { session_mode: "evaluation", config: { zones: ["t3_front"], shot_type: "off_dribble" } }),
    S("v4", "2026-11-15", [P1], { session_mode: "evaluation", status: "cancelled", config: {} })
  ];
  const ev = [series("v1", P1, "t3_front", 20, 8), series("v2", P1, "t3_front", 20, 11), series("v3", P1, "t3_front", 20, 9), series("v4", P1, "t3_front", 20, 20)];
  const rows = evaluationSeries(evals, ev, P1, 20);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].comparison, null);
  assert.equal(rows[1].comparison.delta, 15);
  assert.equal(rows[2].comparison.same, false);
  assert.equal(rows[2].comparison.delta, null);
  assert.deepEqual(evaluationSeries(evals, ev, null), []);
});

test("puntos marcados y grupos por categoría/equipo", () => {
  assert.deepEqual(shotDots(entries), [{ x: 1, y: 6, made: false }]);
  const g = playerGroups([{ id: P1, category: "U15", team: "A" }, { id: P2, category: "U15" }, { id: P3 }]);
  assert.deepEqual(g.map((x) => [x.key, x.ids.length]), [["team:A", 1], ["category:U15", 2]]);
});

test("loadOverview lee más de 1000 registros (paginado) y en tandas de ids", async () => {
  const members = [P1].map((p) => ({ id: `m-${p}`, player_id: p, user_id: COACH, access_level: "admin", status: "active" }));
  const many = Array.from({ length: 150 }, (_, i) => ({ id: `30000000-0000-4000-8000-${String(i).padStart(12, "0")}`, nombre: `S${i}`, fecha: "2026-11-01", status: "completed", recording_mode: "entries", zones: {} }));
  const rows = [];
  many.forEach((s, i) => {
    for (let k = 0; k < 10; k += 1) rows.push({ id: `${i}-${k}`, session_id: s.id, player_id: P1, scope: "player", entry_type: "shot", zone_id: "rim", attempts: 1, made: 1, tags: [], voided_at: null, recorded_at: `2026-11-01T10:${String(k).padStart(2, "0")}:00Z`, client_entry_id: `${i}-${k}` });
  });
  const db = createFakeDb({
    players: [{ id: P1, display_name: "J1", status: "active" }],
    player_members: members,
    shooting_sessions: many,
    shooting_session_players: many.map((s) => ({ session_id: s.id, player_id: P1 })),
    shooting_entries: rows
  });
  db.setMaxRows(1000);
  const o = await loadOverview(db, COACH);
  assert.equal(o.sessions.length, 150);
  assert.equal(o.entries.length, 1500);
  assert.equal(o.meta.truncated, false);
});

test("evaluaciones técnicas: solo lectura, con acceso y sin la tabla", async () => {
  const OTHER = "bbbbbbbb-0000-4000-8000-000000000002";
  const db = createFakeDb({
    players: [{ id: P1, display_name: "J1", status: "active" }],
    player_members: [{ id: "m1", player_id: P1, user_id: COACH, access_level: "viewer", status: "active" }],
    player_assessments: [
      { id: "a1", player_id: P1, batch_id: "b1", assessed_on: "2026-09-01", dimension: "shooting", criterion_key: "shot_mechanics", criterion_label: "Mecánica", scale_max: 5, value: 3, context: "training", voided_at: null },
      { id: "a2", player_id: P1, batch_id: "b2", assessed_on: "2026-11-01", dimension: "shooting", criterion_key: "shot_mechanics", criterion_label: "Mecánica", scale_max: 5, value: 4, context: "training", voided_at: null },
      { id: "a3", player_id: P1, batch_id: "b2", assessed_on: "2026-11-01", dimension: "dribbling", criterion_key: "drib_control", criterion_label: "Control", scale_max: 5, value: 2, context: "training", voided_at: null },
      { id: "a4", player_id: P1, batch_id: "b3", assessed_on: "2026-11-05", dimension: "shooting", criterion_key: "shot_mechanics", criterion_label: "Mecánica", scale_max: 5, value: 1, context: "training", voided_at: "2026-11-06" }
    ]
  });
  const r = await loadShootingAssessments(db, COACH, P1);
  assert.equal(r.installed, true);
  assert.deepEqual(r.batches.map((b) => [b.batch_id, b.items.map((i) => i.value)]), [["b1", [3]], ["b2", [4]]]);
  await assert.rejects(loadShootingAssessments(db, OTHER, P1), (e) => e.status === 403);
  db.dropTable("player_assessments");
  assert.deepEqual(await loadShootingAssessments(db, COACH, P1), { installed: false, batches: [] });
});
