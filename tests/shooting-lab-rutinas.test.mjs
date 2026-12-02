// Shooting Lab · etapa 4: rutinas, modelos, plan sugerido, desafíos y persistencia.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import {
  ROUTINE_MODELS,
  catalogFromArticles,
  catalogIndex,
  catalogList,
  draftFromModel,
  duplicateDraft,
  fichaHref,
  itemMinutes,
  resolvedModels,
  routineStations,
  routineSummary,
  validateRoutineDetails
} from "../lib/shooting/routines.js";
import { buildShootingPlan, pickExercises, planToRoutine } from "../lib/shooting/plan.js";
import { emptyZoneMap } from "../lib/shooting/model.js";
import { measureGoal, metricCatalog, shootingDays } from "../lib/player-dev/goals.js";
import { plannerTrainings, validateRoutineInput } from "../lib/player-dev/plan.js";
import * as pcore from "../lib/player-dev/plan-core.js";
import { stationsFromRoutine } from "../lib/shooting/session-config.js";
import { urlForView, viewFromSearch } from "../lib/shooting/navigation.js";

const require = createRequire(import.meta.url);
const E = require("../js/exercises.js");
const dir = path.resolve("js/academy-content");
const ARTICLES = fs
  .readdirSync(dir)
  .filter((f) => /^(biblioteca|fund|tl)-.*\.js$/.test(f))
  .map((f) => require(path.join(dir, f)));
const CATALOG = catalogFromArticles(ARTICLES, E);
const IDX = catalogIndex(CATALOG);
const U = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

test("catálogo: ejercicios de lanzamiento de la Academia con claves estables y ruta a la ficha", () => {
  assert.ok(CATALOG.length > 50, `hay ${CATALOG.length}`);
  CATALOG.forEach((x) => {
    assert.match(x.key, /^[a-z0-9-]+:[a-z0-9-]+$/i);
    assert.ok(x.name && x.area);
  });
  const one = CATALOG.find((x) => x.route);
  assert.match(fichaHref(one), /^\/\?seccion=ejercicio__/);
  const light = catalogList(CATALOG);
  assert.ok(!("corrections" in light[0]) && !("variants" in light[0]), "la lista liviana no trae el detalle");
  assert.ok(JSON.stringify(light).length < JSON.stringify(CATALOG).length / 2);
});

test("modelos: diez, solo con ejercicios que existen; lo que falta se declara", () => {
  assert.equal(ROUTINE_MODELS.length, 10);
  ROUTINE_MODELS.forEach((m) => m.items.forEach((it) => assert.ok(IDX[it.exercise_key], `${m.key}: ${it.exercise_key} no existe`)));
  const models = resolvedModels(IDX);
  const screen = models.find((m) => m.key === "despues-bloqueo");
  assert.ok(screen.missing.length, "el tiro tras bloqueo no tiene ejercicio: se avisa");
  const resolvedWithout = resolvedModels({});
  assert.ok(resolvedWithout.every((m) => m.items.length === 0 && m.missing.length > 0), "si un ejercicio desaparece se marca, no se inventa");
  const d = draftFromModel(models[0]);
  assert.equal(d.template_key, models[0].key);
  assert.equal(d.details.players, models[0].players);
});

test("validación: datos generales e ítems de lanzamiento", () => {
  assert.deepEqual(validateRoutineDetails({ level: "intermedio", players: 8, hoops: 2, objective: "  Tiro  " }).value, { level: "intermedio", players: 8, hoops: 2, objective: "Tiro" });
  assert.equal(validateRoutineDetails({ level: "pro" }).ok, false);
  assert.equal(validateRoutineDetails({ players: 0 }).ok, false);
  assert.equal(validateRoutineDetails({ hoops: 21 }).ok, false);

  const key = ROUTINE_MODELS[0].items[0].exercise_key;
  const ok = validateRoutineInput(
    { name: "R", module: "shooting", details: { players: 6, hoops: 2 }, items: [{ exercise_key: key, sets: 3, reps: 8, rest_seconds: 45, zone_ids: ["rim"], goal: "6 de 8" }] },
    ARTICLES,
    { catalogByKey: IDX }
  );
  assert.equal(ok.ok, true, ok.errors?.join(" "));
  const it = ok.value.items[0];
  assert.equal(it.attempts, 24, "intentos = series × repeticiones");
  assert.equal(it.zone_id, "rim", "una sola zona: se mantiene zone_id para lo que ya lo leía");
  assert.equal(it.title, IDX[key].name, "el título sale de la Academia");
  assert.equal(ok.value.module, "shooting");

  const bad = validateRoutineInput({ name: "R", items: [{ exercise_key: key, sets: 0, reps: 500, zone_ids: ["luna"] }] }, ARTICLES, { catalogByKey: IDX });
  assert.equal(bad.ok, false);
  const ghost = validateRoutineInput({ name: "R", items: [{ exercise_key: "no:existe" }] }, ARTICLES, { catalogByKey: IDX });
  assert.equal(ghost.ok, false, "no se aceptan ejercicios inexistentes");
  const variant = validateRoutineInput({ name: "R", items: [{ exercise_key: key, variant_key: "v:inventada" }] }, ARTICLES, { catalogByKey: IDX });
  assert.equal(variant.ok, false, "la variante tiene que ser del ejercicio");
  assert.equal(validateRoutineInput({ name: "R", items: [], module: "otro" }, ARTICLES).ok, false);
});

test("resumen: estimación de tiempo, intentos, estaciones y compatibilidad", () => {
  const key = ROUTINE_MODELS[0].items[0].exercise_key;
  const entry = IDX[key];
  assert.equal(itemMinutes({ minutes: 12 }, entry).basis, "planned");
  assert.equal(itemMinutes({ sets: 10, reps: 20, rest_seconds: 60 }, null).minutes, Math.round((200 * 6 + 9 * 60) / 60));
  assert.equal(itemMinutes({ sets: 1, reps: 1 }, entry).basis, "academy", "la duración de la Academia es el piso");
  assert.equal(itemMinutes({}, null).basis, "none");

  const s = routineSummary({ details: { players: 12, hoops: 1 }, items: [{ exercise_key: key, sets: 2, reps: 10, station: "A" }, { title: "Libres", attempts: 20, station: "B" }, { exercise_key: "no:existe" }] }, IDX);
  assert.equal(s.attemptsPerPlayer, 40);
  assert.equal(s.stations, 2);
  assert.equal(s.missing.length, 1);
  assert.ok(s.issues.some((i) => /jugadores por aro/.test(i.text)));
  const noHoops = routineSummary({ details: { players: 4, hoops: 0 }, items: [{ title: "x", attempts: 10 }] }, IDX);
  assert.ok(noHoops.issues.some((i) => i.hard && /no hay aros/.test(i.text)));
  const few = routineSummary({ details: { players: 1, hoops: 1 }, items: [{ exercise_key: CATALOG.find((x) => x.minPlayers > 1).key }] }, IDX);
  assert.ok(few.issues.some((i) => i.hard && /al menos/.test(i.text)));
});

test("estaciones de la sesión: agrupadas por estación o una por ejercicio", () => {
  const r = { items: [{ title: "Esquinas", station: "Aro 1", zone_ids: ["t3_corner_l"], sets: 2, reps: 10 }, { title: "Codos", station: "Aro 1", zone_ids: ["mid_l"], attempts: 10 }, { title: "Libres", zone_id: "ft", attempts: 20 }] };
  const st = routineStations(r);
  assert.equal(st.length, 2);
  assert.deepEqual(st[0], { key: "e1", name: "Aro 1", zones: ["t3_corner_l", "mid_l"], target_attempts: 30 });
  assert.equal(st[1].name, "Libres");
  assert.deepEqual(stationsFromRoutine(r), st, "el asistente de sesión usa la misma regla");
});

test("duplicar: copia propia con referencia a la original", () => {
  const d = duplicateDraft({ id: "x1", name: "Base", items: [{ title: "a" }], details: { level: "inicial" } });
  assert.equal(d.name, "Base (copia)");
  assert.equal(d.source_routine_id, "x1");
  assert.ok(!("id" in d));
});

function zoneMap(rows) {
  const m = emptyZoneMap();
  Object.entries(rows).forEach(([z, [made, att]]) => (m[z] = { made, attempts: att }));
  return m;
}

test("plan sugerido: con poca muestra primero se mide (no se corrige)", () => {
  const plan = buildShootingPlan({ byZone: zoneMap({ t3_front: [1, 8] }), sessions: 1, catalog: CATALOG, conditions: { minutes: 30 } });
  assert.equal(plan.blocks[0].kind, "evaluation");
  assert.ok(!plan.blocks.some((b) => b.kind === "correct"));
  assert.ok(plan.estimated);
  plan.blocks.forEach((b) => {
    assert.ok(b.why.length >= 1, "cada bloque explica por qué");
    assert.ok(IDX[b.exercise_key], "ejercicio de la Academia");
  });
});

test("plan sugerido: corrige con muestra suficiente, prioriza objetivos y respeta el tiempo", () => {
  const byZone = zoneMap({ t3_corner_l: [5, 40], t3_corner_r: [6, 40], mid_c: [25, 40], paint: [30, 45], ft: [30, 40] });
  const goal = { id: "g1", title: "Libres al 80%", metric_key: "shoot.ft_pct", status: "active" };
  const plan = buildShootingPlan({ byZone, sessions: 6, goals: [goal], catalog: CATALOG, conditions: { minutes: 40, players: 4, hoops: 2 } });
  assert.equal(plan.blocks[0].kind, "goal", "el objetivo activo va primero");
  assert.equal(plan.blocks[0].goal_id, "g1");
  const three = plan.blocks.find((b) => b.kind === "correct");
  assert.ok(three, "hay un bloque para corregir");
  assert.deepEqual(new Set(three.zone_ids), new Set(["t3_corner_l", "t3_corner_r"]), "las zonas parecidas se agrupan");
  assert.ok(plan.blocks.reduce((a, b) => a + b.minutes, 0) <= 40);
  const short = buildShootingPlan({ byZone, sessions: 6, goals: [goal], catalog: CATALOG, conditions: { minutes: 10 } });
  assert.ok(short.blocks.reduce((a, b) => a + b.minutes, 0) <= 10, "con 10 minutos el plan no se pasa del tiempo");
  const r = planToRoutine(plan, { playerName: "Ana", date: "2026-12-02" });
  assert.equal(r.items.length, plan.blocks.length);
  assert.equal(r.template_key, "plan-sugerido");
  assert.equal(validateRoutineInput(r, ARTICLES, { catalogByKey: IDX }).ok, true, "el plan se guarda como rutina válida");
});

test("plan sugerido: sin nivel cargado no propone ejercicios avanzados", () => {
  const opts = pickExercises(CATALOG, "three", {});
  assert.ok(opts.length);
  assert.ok(opts.every((x) => x.level !== "avanzado"));
});

test("desafíos: métricas nuevas medidas con lo realizado; canceladas no cuentan", () => {
  const keys = metricCatalog([]).map((m) => m.key);
  ["shoot.made", "shoot.three_made", "shoot.eval_fg_pct", "shoot.zone_made:t3_corner_l", "shoot.tag_pct:catch"].forEach((k) => assert.ok(keys.includes(k), k));
  const entries = (sid, zone, made, n, tags = []) => Array.from({ length: n }, (_, i) => ({ session_id: sid, zone_id: zone, entry_type: "shot", attempts: 1, made: i < made ? 1 : 0, tags }));
  const profile = {
    sessions: [
      { id: "s1", fecha: "2026-11-01", status: "completed", recording_mode: "entries", session_mode: "evaluation" },
      { id: "s2", fecha: "2026-11-10", status: "completed", recording_mode: "entries", session_mode: "evaluation" },
      { id: "s3", fecha: "2026-11-12", status: "cancelled", recording_mode: "entries" }
    ],
    entries: [...entries("s1", "t3_corner_l", 8, 20), ...entries("s2", "t3_corner_l", 12, 20, ["catch"]), ...entries("s3", "t3_corner_l", 20, 20)],
    goals: []
  };
  const days = shootingDays(profile);
  assert.equal(days.length, 2, "la sesión cancelada no cuenta");
  const today = "2026-11-30";
  const made = measureGoal({ metric_key: "shoot.zone_made:t3_corner_l", target_value: 30, start_on: "2026-11-01", due_on: today, status: "active" }, profile, { today, days });
  assert.equal(made.value, 20);
  assert.equal(made.reached, false);
  const ev = measureGoal({ metric_key: "shoot.eval_fg_pct", target_value: 55, start_on: "2026-11-01", due_on: today, status: "active" }, profile, { today, days });
  assert.equal(ev.value, 60, "la última evaluación, no el promedio con el entrenamiento");
  assert.equal(ev.meets, true);
});

test("persistencia: crear es idempotente; sin la 019 se guarda lo básico y se avisa", async () => {
  const db = createFakeDb({ training_routines: [] });
  const req = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
  const key = ROUTINE_MODELS[0].items[0].exercise_key;
  const body = { name: "Tiro", module: "shooting", details: { level: "inicial" }, client_request_id: req, items: [{ exercise_key: key, sets: 2, reps: 5 }] };
  const a = await pcore.createRoutine(db, U, body, { articles: ARTICLES, catalogByKey: IDX });
  const b = await pcore.createRoutine(db, U, body, { articles: ARTICLES, catalogByKey: IDX });
  assert.equal(a.routine.id, b.routine.id);
  assert.equal(b.duplicate, true);
  assert.equal(db.tables.training_routines.length, 1, "un reintento no duplica");

  const old = createFakeDb({ training_routines: [] });
  old.dropColumn("training_routines", "details");
  const c = await pcore.createRoutine(old, U, { ...body, client_request_id: undefined }, { articles: ARTICLES, catalogByKey: IDX });
  assert.deepEqual(c.warnings, ["routine_details_not_installed"]);
  assert.equal(old.tables.training_routines[0].name, "Tiro");
  assert.ok(!("details" in old.tables.training_routines[0]));
  const up = await pcore.updateRoutine(old, U, c.routine.id, { details: { level: "avanzado" }, name: "Tiro 2" }, { articles: ARTICLES, catalogByKey: IDX });
  assert.deepEqual(up.warnings, ["routine_details_not_installed"]);
  assert.equal(up.routine.name, "Tiro 2");
  const arch = await pcore.updateRoutine(db, U, a.routine.id, { archived: true }, { articles: ARTICLES, catalogByKey: IDX });
  assert.ok(arch.routine.archived_at, "archivar no borra");
});

test("planificador: los entrenamientos traen sus bloques para elegir dónde agregar la rutina", () => {
  const out = plannerTrainings([{ id: 17, nombre: "Martes", secciones: [{ id: "s1", nombre: "Entrada en calor", tipo: "x" }, { id: "s2", nombre: "Tiro" }], bloques: [] }]);
  assert.deepEqual(out[0].sections, [
    { id: "s1", name: "Entrada en calor" },
    { id: "s2", name: "Tiro" }
  ]);
});

test("navegación: pestañas de rutinas y jugador en desafíos y plan", () => {
  assert.deepEqual(viewFromSearch("?view=rutinas&tab=plan"), { name: "rutinas", tab: "plan" });
  assert.deepEqual(viewFromSearch("?view=rutinas&tab=xx"), { name: "rutinas" });
  assert.match(urlForView({ name: "rutinas", tab: "desafios" }, "p1"), /tab=desafios.*player=p1|player=p1.*tab=desafios/);
  assert.doesNotMatch(urlForView({ name: "rutinas" }, "p1"), /player=/);
});
