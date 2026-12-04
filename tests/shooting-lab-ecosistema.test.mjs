// Shooting Lab · etapa 5: historial, perfil, Season Lab, informes y asistente opcional.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import { filterHistory, historyCsv, historyRow, sessionModeOf } from "../lib/shooting/history.js";
import { isShootingGoal, playerShootingSummary } from "../lib/shooting/player-summary.js";
import { buildSeasonShooting, loadSeasonShooting, parseSeasonQuery, planPlayers } from "../lib/shooting/season-core.js";
import { boardRef, groupReport, playerPeriodReport, previousPeriod, reportPeriod } from "../lib/shooting/report.js";
import {
  anonymizedPlayerSummary,
  askShootingAssistant,
  candidateExercises,
  resolveExerciseRefs,
  validateAssistantInput
} from "../lib/shooting/assistant-core.js";

const require = createRequire(import.meta.url);
const S = require("../js/season-lab-core.js");

const COACH = "aaaaaaaa-0000-4000-8000-000000000001";
const OTHER = "aaaaaaaa-0000-4000-8000-000000000009";
const P1 = "10000000-0000-4000-8000-000000000001";
const P2 = "10000000-0000-4000-8000-000000000002";
const P3 = "10000000-0000-4000-8000-000000000003"; // de otro entrenador
const R1 = "40000000-0000-4000-8000-000000000001";

function shots(sessionId, playerId, zone, attempts, made) {
  return Array.from({ length: attempts }, (_, i) => ({
    id: `${sessionId}-${playerId}-${zone}-${i}`,
    session_id: sessionId,
    player_id: playerId,
    entry_type: "shot",
    zone_id: zone,
    attempts: 1,
    made: i < made ? 1 : 0,
    tags: [],
    seq: i + 1,
    voided_at: null,
    recorded_at: "2027-03-10T20:00:00Z"
  }));
}

function sess(id, fecha, extra = {}) {
  return { id, nombre: `Sesión ${id}`, fecha, status: "completed", recording_mode: "entries", provenance: "entries", player_ids: [P1], participants_total: 1, config: {}, ...extra };
}

// ---------------------------------------------------------------------------
// Historial
// ---------------------------------------------------------------------------

test("historial: fila con modalidad, rutina, objetivo, duración y procedencia", () => {
  const s = sess("s1", "2027-03-10", { session_mode: "routine", config: { duration_min: 25, goal: "volume", routine_ref: { id: R1, name: "Triples" } }, player_ids: [P1, P2], participants_total: 3, hidden_participants: 1 });
  const row = historyRow(s, [...shots("s1", P1, "t3_front", 10, 4), ...shots("s1", P2, "ft", 5, 3)], { [P1]: { display_name: "Ana" }, [P2]: { display_name: "Bea" } });
  assert.equal(row.modeLabel, "Rutina guardada");
  assert.equal(row.routine, "Triples");
  assert.equal(row.goal, "Volumen de lanzamiento");
  assert.equal(row.durationMin, 25);
  assert.equal(row.attempts, 15);
  assert.equal(row.made, 7);
  assert.deepEqual(row.participants, ["Ana", "Bea"]);
  assert.equal(row.hiddenParticipants, 1);
  assert.equal(row.provenanceLabel, "Registros individuales");
});

test("historial: modalidad deducida y procedencia histórica sin inventar datos", () => {
  assert.equal(sessionModeOf({ player_ids: [P1, P2] }), "group");
  assert.equal(sessionModeOf({ player_ids: [P1] }), "individual");
  assert.equal(sessionModeOf({ config: { routine_ref: { id: R1 } } }), "routine");
  const legacy = historyRow({ id: "x", fecha: "2026-01-01", recording_mode: "legacy_zones", player_ids: [P1, P2], legacy_zones: { paint: { attempts: 4, made: 2 } } }, []);
  assert.equal(legacy.provenance, "legacy_group");
  assert.equal(legacy.attempts, 4);
  assert.equal(legacy.durationMin, null);
  assert.equal(legacy.routine, null);
});

test("historial: filtros por modalidad, período, rutina y estado (activas excluye archivadas y canceladas)", () => {
  const list = [
    sess("a", "2027-01-05", { session_mode: "evaluation" }),
    sess("b", "2027-02-05", { config: { routine_ref: { id: R1, name: "Triples por zonas" } } }),
    sess("c", "2027-03-05", { status: "archived" }),
    sess("d", "2027-03-06", { status: "cancelled" })
  ];
  assert.deepEqual(filterHistory(list, {}).map((s) => s.id), ["b", "a"]);
  assert.deepEqual(filterHistory(list, { mode: "evaluation" }).map((s) => s.id), ["a"]);
  assert.deepEqual(filterHistory(list, { from: "2027-02-01", to: "2027-02-28" }).map((s) => s.id), ["b"]);
  assert.deepEqual(filterHistory(list, { q: "zonas" }).map((s) => s.id), ["b"]);
  assert.deepEqual(filterHistory(list, { status: "all" }).map((s) => s.id), ["d", "c", "b", "a"]);
});

test("historial: CSV con BOM, «;», escapes y sin fórmulas", () => {
  const row = historyRow(sess("s1", "2027-03-10", { nombre: '=HYPERLINK("x");"a"' }), shots("s1", P1, "mid_l", 3, 2), { [P1]: { display_name: "Ana" } });
  const csv = historyCsv([row]);
  assert.ok(csv.startsWith("﻿Fecha;Sesión;Modalidad"));
  const line = csv.split("\r\n")[1];
  assert.ok(line.includes(`"'=HYPERLINK(""x"");""a"""`), line);
  assert.ok(line.includes(";66,7;"), "porcentaje con coma decimal");
});

// ---------------------------------------------------------------------------
// Perfil del jugador
// ---------------------------------------------------------------------------

test("perfil: última sesión, evaluaciones y rutinas realizadas; canceladas y archivadas no cuentan", () => {
  const profile = {
    sessions: [
      sess("e1", "2027-03-01", { session_mode: "evaluation" }),
      sess("r1", "2027-03-05", { config: { routine_ref: { id: R1, name: "Triples" } } }),
      sess("r2", "2027-03-08", { config: { routine_ref: { id: R1, name: "Triples" } } }),
      sess("x", "2027-03-09", { status: "cancelled" }),
      sess("y", "2027-03-10", { status: "archived" })
    ],
    entries: [...shots("e1", P1, "mid_l", 10, 5), ...shots("r1", P1, "t3_front", 10, 3), ...shots("r2", P1, "t3_front", 10, 5), ...shots("x", P1, "t3_front", 50, 50)],
    goals: [
      { id: "g1", metric_key: "shoot.fg_pct", title: "45% de campo", target_value: 45, status: "active", start_on: "2027-03-01", min_sample: 10 },
      { id: "g2", body: "Mejorar actitud", status: "active" }
    ],
    checkins: []
  };
  const sum = playerShootingSummary(profile, { today: "2027-03-15" });
  assert.equal(sum.last.id, "r2");
  assert.equal(sum.evaluations.length, 1);
  assert.deepEqual(sum.routines.map((r) => [r.name, r.sessions, r.attempts, r.made]), [["Triples", 2, 20, 8]]);
  assert.equal(sum.goals.length, 1, "solo objetivos medidos con lanzamiento");
  assert.equal(sum.goals[0].measure.sample, 30, "la cancelada no suma");
  assert.equal(sum.goals[0].goal.status, "active", "medir no cambia el estado del objetivo");
  assert.ok(isShootingGoal({ metric_key: "shoot.ft_pct" }) && !isShootingGoal({ metric_key: "match.fg_pct" }));
});

test("perfil: loadProfile devuelve la configuración de la sesión sin datos ajenos", async () => {
  const core = await import("../lib/player-dev/core.js");
  const db = createFakeDb({
    players: [{ id: P1, display_name: "Ana", status: "active", owner_user_id: COACH }],
    player_members: [{ id: "m1", player_id: P1, user_id: COACH, access_level: "admin", status: "active" }],
    shooting_sessions: [{ id: "s1", nombre: "Rutina", fecha: "2027-03-01", status: "completed", recording_mode: "entries", session_mode: "routine", config: { routine_ref: { id: R1, name: "Triples" }, duration_min: 30, goal: "routine", stations: [{ name: "x" }] } }],
    shooting_session_players: [{ session_id: "s1", player_id: P1 }],
    shooting_entries: [],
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
  });
  const prof = await core.loadProfile(db, COACH, P1);
  assert.deepEqual(prof.sessions[0].config, { goal: "routine", duration_min: 30, routine_ref: { id: R1, name: "Triples" } });
});

// ---------------------------------------------------------------------------
// Season Lab
// ---------------------------------------------------------------------------

test("Season Lab (core): vínculo de lanzamiento por ciclo, normalizado y sin datos calculados", () => {
  let plan = S.normalizePlan({ version: 2, ciclos: [{ id: "c1", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-30" }] });
  plan = S.setCycleShooting(plan, "c1", {
    rutina_ids: [R1, R1, ""],
    goal_ids: ["g1"],
    evaluaciones: [{ tipo: "final", fecha: "2027-04-28" }, { tipo: "otro", fecha: "2027-03-02" }, { tipo: "inicial", fecha: "2027-03-02" }]
  });
  assert.deepEqual(plan.ciclos[0].lanzamiento, {
    rutina_ids: [R1],
    goal_ids: ["g1"],
    evaluaciones: [{ tipo: "inicial", fecha: "2027-03-02" }, { tipo: "final", fecha: "2027-04-28" }]
  });
  const stored = S.toStored(plan, "2027-03-01T00:00:00Z");
  assert.deepEqual(S.normalizePlan(stored).ciclos[0].lanzamiento, plan.ciclos[0].lanzamiento, "se guarda y se vuelve a leer igual");
  assert.equal(S.setCycleShooting(plan, "c1", { rutina_ids: [] }).ciclos[0].lanzamiento, undefined, "vacío lo quita");
  assert.equal(S.normalizePlan({ version: 2, ciclos: [{ id: "c2" }] }).ciclos[0].lanzamiento, undefined, "los ciclos anteriores no cambian");
});

test("Season Lab (servidor): parámetros del ciclo y jugadores del plan", () => {
  assert.throws(() => parseSeasonQuery({ from: "2027-05-01", to: "2027-04-01" }), /fecha/);
  const q = parseSeasonQuery({ from: "2027-03-01", to: "2027-04-30", routines: `${R1},${R1}`, category: " Sub 15 ", team: "" });
  assert.deepEqual(q.routineIds, [R1]);
  assert.equal(q.category, "sub 15");
  const players = [{ id: P1, category: "Sub 15" }, { id: P2, category: "Sub 17", team: "Primera" }];
  assert.deepEqual(planPlayers(players, q).map((p) => p.id), [P1]);
  assert.equal(planPlayers(players, { category: "", team: "" }).length, 2);
});

function seasonDb() {
  return createFakeDb({
    players: [
      { id: P1, display_name: "Ana", status: "active", category: "U15", team: "U15 Femenino" },
      { id: P2, display_name: "Bea", status: "active", category: "U17", team: "U17" },
      { id: P3, display_name: "Ajena", status: "active", category: "U15", team: "Otro" }
    ],
    player_members: [
      { id: "m1", player_id: P1, user_id: COACH, access_level: "admin", status: "active" },
      { id: "m2", player_id: P2, user_id: COACH, access_level: "admin", status: "active" },
      { id: "m3", player_id: P3, user_id: OTHER, access_level: "admin", status: "active" }
    ],
    shooting_sessions: [
      { id: "s1", nombre: "Triples", fecha: "2027-03-10", status: "completed", recording_mode: "entries", session_mode: "routine", config: { routine_ref: { id: R1, name: "Triples" } } },
      { id: "s2", nombre: "Evaluación inicial", fecha: "2027-03-02", status: "completed", recording_mode: "entries", session_mode: "evaluation", config: {} },
      { id: "s3", nombre: "Cancelada", fecha: "2027-03-12", status: "cancelled", recording_mode: "entries", config: { routine_ref: { id: R1, name: "Triples" } } },
      { id: "s4", nombre: "Fuera del ciclo", fecha: "2027-06-01", status: "completed", recording_mode: "entries", config: { routine_ref: { id: R1, name: "Triples" } } },
      { id: "s5", nombre: "De otro", fecha: "2027-03-10", status: "completed", recording_mode: "entries", config: { routine_ref: { id: R1, name: "Triples" } } }
    ],
    shooting_session_players: [
      { session_id: "s1", player_id: P1 },
      { session_id: "s1", player_id: P2 },
      { session_id: "s2", player_id: P1 },
      { session_id: "s3", player_id: P1 },
      { session_id: "s4", player_id: P1 },
      { session_id: "s5", player_id: P3 }
    ],
    shooting_entries: [...shots("s1", P1, "t3_front", 10, 4), ...shots("s1", P2, "t3_front", 10, 9), ...shots("s2", P1, "mid_l", 20, 10), ...shots("s3", P1, "t3_front", 30, 30), ...shots("s5", P3, "t3_front", 40, 40)],
    player_goals: [
      { id: "g1", player_id: P1, metric_key: "shoot.three_pct", title: "35% en triples", target_value: 35, status: "active", start_on: "2027-03-01", min_sample: 5, created_at: "2027-03-01" },
      { id: "g3", player_id: P3, metric_key: "shoot.three_pct", title: "Ajeno", target_value: 35, status: "active", created_at: "2027-03-01" }
    ],
    player_goal_checkins: [],
    training_routines: [{ id: R1, owner_user_id: COACH, name: "Triples por zonas", module: "shooting", updated_at: "2027-01-01" }]
  });
}

test("Season Lab (servidor): previsto vs realizado, solo jugadores del plan con acceso", async () => {
  const db = seasonDb();
  const before = JSON.stringify(db.tables);
  const d = await loadSeasonShooting(db, COACH, { from: "2027-03-01", to: "2027-04-30", routines: R1, goals: "g1", category: "U15" }, { today: "2027-03-20" });
  assert.equal(d.players, 1, "solo U15 con acceso (la jugadora ajena no)");
  assert.equal(d.totals.sessions, 2, "sin canceladas ni fuera del ciclo");
  assert.equal(d.totals.attempts, 30, "en la grupal solo cuentan los tiros de los jugadores del plan");
  assert.deepEqual(d.linkedRoutines.map((r) => [r.name, r.sessions, r.attempts, r.made]), [["Triples por zonas", 1, 10, 4]]);
  assert.deepEqual(d.evaluations.map((e) => e.name), ["Evaluación inicial"]);
  assert.equal(d.goals.length, 1);
  assert.equal(d.goals[0].value, 40);
  assert.equal(d.goals[0].reached, true, "la medición alcanza la meta…");
  assert.equal(d.goals[0].status, "active", "…pero el objetivo no se marca cumplido");
  assert.ok(!d.available.goals.some((g) => g.title === "Ajeno"));
  assert.equal(JSON.stringify(db.tables), before, "no escribe nada (ni sesiones ni objetivos)");
});

test("Season Lab (servidor): rutina vinculada eliminada se informa sin inventar", () => {
  const d = buildSeasonShooting({
    overview: { players: [{ id: P1 }], sessions: [], entries: [] },
    routines: [],
    query: { from: "2027-03-01", to: "2027-03-31", routineIds: ["zzz"], goalIds: [], category: "", team: "" },
    today: "2027-03-15"
  });
  assert.equal(d.linkedRoutines[0].exists, false);
  assert.equal(d.linkedRoutines[0].sessions, 0);
  assert.equal(d.totals.attempts, 0);
});

// ---------------------------------------------------------------------------
// Informes
// ---------------------------------------------------------------------------

test("informes: período por defecto y período anterior de igual duración", () => {
  const p = reportPeriod({}, "2027-03-31");
  assert.deepEqual([p.from, p.to, p.days], ["2027-01-01", "2027-03-31", 90]);
  const q = reportPeriod({ from: "2027-03-01", to: "2027-03-10" }, "2027-03-31");
  assert.deepEqual(previousPeriod(q), { from: "2027-02-19", to: "2027-02-28", days: 10 });
  assert.deepEqual(boardRef("biblioteca-lanzamiento:ej-tiro"), { articleId: "biblioteca-lanzamiento", exerciseId: "ej-tiro" });
  assert.equal(boardRef("../x:y"), null, "la ruta del script no acepta caracteres raros");
});

test("informe grupal: solo jugadores autorizados, comparación y grupales históricas sin repartir", () => {
  const overview = {
    players: [{ id: P1, display_name: "Ana", team: "A" }, { id: P2, display_name: "Bea", team: "B" }],
    sessions: [
      sess("n", "2027-03-10", { player_ids: [P1, P2] }),
      sess("o", "2027-02-20"),
      { id: "h", fecha: "2027-03-05", status: "completed", recording_mode: "legacy_zones", provenance: "legacy_group", player_ids: [P1, P2], legacy_zones: { paint: { attempts: 50, made: 40 } } }
    ],
    entries: [...shots("n", P1, "mid_l", 10, 5), ...shots("n", P2, "mid_l", 10, 8), ...shots("o", P1, "mid_l", 10, 2)]
  };
  const rep = groupReport(overview, { from: "2027-03-01", to: "2027-03-31", days: 31 }, { team: "A" });
  assert.equal(rep.players, 1);
  assert.equal(rep.current.totals.fg.attempts, 10, "Bea (otro equipo) no suma");
  assert.equal(rep.current.unattributed, 1);
  assert.equal(rep.previous.totals.fg.made, 2);
  assert.deepEqual(rep.rows.map((r) => [r.name, r.fg.made, r.prevFg.made]), [["Ana", 5, 2]]);
});

test("informe individual: período del perfil sin canceladas", () => {
  const rep = playerPeriodReport(
    { sessions: [sess("a", "2027-03-01"), sess("b", "2027-03-02", { status: "cancelled" }), sess("c", "2026-01-01")], entries: [...shots("a", P1, "ft", 4, 3), ...shots("b", P1, "ft", 4, 4), ...shots("c", P1, "ft", 4, 4)] },
    { from: "2027-03-01", to: "2027-03-31", days: 31 }
  );
  assert.equal(rep.sessions, 1);
  assert.deepEqual([rep.totals.ft.made, rep.totals.ft.attempts], [3, 4]);
});

// ---------------------------------------------------------------------------
// Asistente
// ---------------------------------------------------------------------------

const CATALOG = [
  { key: "biblioteca-lanzamiento:a", name: "Tiro a una mano", area: "lanzamiento", minPlayers: 1, maxPlayers: 4, hoops: 1, minutes: [8, 12], route: "r-a" },
  { key: "biblioteca-lanzamiento:b", name: "Recepción y tiro en parejas", area: "lanzamiento", minPlayers: 2, maxPlayers: 6, hoops: 1, minutes: [10, 15], route: "r-b" },
  { key: "biblioteca-lanzamiento:c", name: "Dos aros", area: "lanzamiento", minPlayers: 4, maxPlayers: 12, hoops: 2, minutes: [10, 15] },
  { key: "biblioteca-lanzamiento:d", name: "Necesita 3 aros", area: "lanzamiento", minPlayers: 6, maxPlayers: 12, hoops: 3, minutes: [10, 15] }
];

test("asistente: valida la consulta y las condiciones", () => {
  assert.throws(() => validateAssistantInput({}), /pregunta/);
  assert.throws(() => validateAssistantInput({ question: "x".repeat(1001) }), /1000/);
  assert.throws(() => validateAssistantInput({ preset: "adapt", conditions: { hoops: 50 } }), /condiciones/);
  const v = validateAssistantInput({ preset: "adapt", conditions: { players: 13, hoops: 2, minutes: 20 } });
  assert.deepEqual(v.conditions, { players: 13, hoops: 2, minutes: 20 });
});

test("asistente: solo ejercicios compatibles (13 jugadores, dos aros) y claves validadas", () => {
  const c = candidateExercises(CATALOG, { players: 13, hoops: 2 });
  assert.deepEqual(c.map((x) => x.key.slice(-1)), ["a", "b", "c"]);
  const r = resolveExerciseRefs("Usá [[biblioteca-lanzamiento:b]] y [[inventado:x]]. Repetí [[biblioteca-lanzamiento:b]].", c);
  assert.equal(r.text, "Usá «Recepción y tiro en parejas» y (ejercicio no disponible). Repetí «Recepción y tiro en parejas».");
  assert.deepEqual(r.exercises.map((x) => x.key), ["biblioteca-lanzamiento:b"]);
  assert.equal(r.invalid, 1);
});

test("asistente: no envía nombres, respeta el límite y no guarda nada", async () => {
  const planResult = {
    player: { id: P1, display_name: "Sofía Pereyra", category: "U15", level: "intermedio", position: "Base" },
    window: { days: 90 },
    byZone: { t3_front: { attempts: 40, made: 12 }, ft: { attempts: 10, made: 7 } },
    plan: { data: { sessions: 4 }, blocks: [{ title: "Triple frontal", sets: 3, reps: 8 }], missing: [] }
  };
  let sent = null;
  const res = await askShootingAssistant(
    COACH,
    { question: "Tengo 13 jugadores, dos aros y 20 minutos para trabajar lanzamiento después de recepción.", player_id: P1, conditions: { players: 13, hoops: 2, minutes: 20 } },
    {
      catalog: CATALOG,
      rateLimit: () => ({ allowed: true }),
      buildInstruction: (sections) => sections.map((s) => `${s.title}:\n${s.content}`).join("\n\n"),
      loadPlan: async (pid) => {
        assert.equal(pid, P1);
        return planResult;
      },
      generate: async (req) => {
        sent = req;
        return { text: "### Propuesta\n- [[biblioteca-lanzamiento:b]] en dos aros", model: "m" };
      }
    }
  );
  assert.ok(!sent.systemInstruction.includes("Sofía") && !sent.systemInstruction.includes(P1), "sin nombre ni id del jugador");
  assert.ok(sent.systemInstruction.includes("12/40"), "usa los agregados ya calculados");
  assert.ok(!sent.systemInstruction.includes("Necesita 3 aros"), "no ofrece ejercicios incompatibles");
  assert.equal(res.answer, "### Propuesta\n- «Recepción y tiro en parejas» en dos aros");
  assert.deepEqual(res.exercises.map((x) => x.key), ["biblioteca-lanzamiento:b"]);
  assert.ok(!res.sent.playerSummary.includes("Sofía"));
  await assert.rejects(
    askShootingAssistant(COACH, { preset: "trend" }, { catalog: CATALOG, rateLimit: () => ({ allowed: false, scope: "day" }), buildInstruction: () => "", generate: async () => assert.fail("no debe llamar") }),
    /límite diario/
  );
  assert.ok(anonymizedPlayerSummary(null) === null);
});
