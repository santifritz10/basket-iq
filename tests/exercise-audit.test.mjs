// Auditoría automática de la biblioteca de ejercicios: lo que no puede faltar en ningún ejercicio
// y lo que no puede retroceder. La cobertura completa por concepto se sigue en
// docs/cobertura-ejercicios.md (node scripts/audit-ejercicios.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const Board = require("../js/tactical-board.js");
const Academy = require("../js/academy.js");
const Ex = require("../js/exercises.js");
const Cat = require("../js/fundamentos-catalog.js");
const Audit = require("../js/exercise-audit.js");

const articles = readdirSync(new URL("../js/academy-content/", import.meta.url))
  .filter((f) => f.endsWith(".js") && f !== "desafios.js")
  .map((f) => require("../js/academy-content/" + f));
const report = Audit.run({ catalog: Cat, articles, exercises: Ex, board: Board, academy: Academy });

test("sin problemas automáticos: ids únicos, referencias válidas, pizarras dibujables", () => {
  assert.deepEqual(report.issues, []);
});

test("todo ejercicio de la Academia está completo: ficha, contenidos, pizarra, planificador y PDF", () => {
  const incomplete = report.exercises.filter((r) => !r.complete).map((r) => r.key + " → " + r.missing.join(", "));
  assert.deepEqual(incomplete, []);
});

test("los siete ejercicios que no tenían pizarra ahora tienen una propia y animada", () => {
  const seven = [
    "fund-bandeja:ej-paso-a-paso", "fund-bandeja:ej-dos-filas", "fund-catch-shoot:ej-parejas",
    "fund-closeout:ej-cono", "fund-closeout:ej-closeout-1c1",
    "tl-ataque-zona-2-3:ej-inversion-dos-pases", "tl-ventajas:ej-2c1-decision"
  ];
  const boards = new Set();
  for (const k of seven) {
    const r = report.exercises.find((x) => x.key === k);
    assert.ok(r, k);
    assert.ok(r.board && r.animated && r.phases >= 4, k + " " + r.boardProblems.join("; "));
    const it = Ex.find(articles, k);
    boards.add(it.article.id + ":" + it.ex.board);
  }
  assert.equal(boards.size, 7, "una pizarra distinta para cada uno, no una genérica");
});

test("la pizarra respeta la organización escrita (casos verificables)", () => {
  const board = (k) => { const it = Ex.find(articles, k); return it.article.boards.find((b) => b.id === it.ex.board).spec; };
  const teams = (spec) => Object.values(spec.players).map((p) => p.team);
  // Closeout a un cono: sin balón, un cono por fila (dos filas).
  const cono = board("fund-closeout:ej-cono");
  assert.equal(cono.cones.length, 2);
  assert.ok(!cono.phases.some((p) => p.ball));
  // Closeout y 1c1: un atacante, un defensor y el que espera.
  assert.deepEqual(teams(board("fund-closeout:ej-closeout-1c1")).sort(), ["defense", "offense", "offense"]);
  // Inversión contra la 2-3: tres atacantes contra cinco defensores.
  const inv = teams(board("tl-ataque-zona-2-3:ej-inversion-dos-pases"));
  assert.equal(inv.filter((t) => t === "offense").length, 3);
  assert.equal(inv.filter((t) => t === "defense").length, 5);
  // 2 contra 1: dos atacantes, un defensor y dos conos de salida.
  const dos = board("tl-ventajas:ej-2c1-decision");
  assert.equal(teams(dos).filter((t) => t === "defense").length, 1);
  assert.equal(dos.cones.length, 2);
  // Inversión en dos pases: exactamente dos pases antes del tiro.
  const passes = board("tl-ataque-zona-2-3:ej-inversion-dos-pases").phases.flatMap((p) => (p.strokes || []).filter((s) => s[0] === "pass"));
  assert.equal(passes.length, 2);
});

test("la auditoría detecta lo que falta (no da por completo lo que no lo está)", () => {
  const fake = [{
    id: "fake", title: "Prueba", boards: [{ id: "b", title: "B", spec: { view: { court: "half", rotation: 90 }, players: { o1: { team: "offense", label: "1", x: 5, y: 5 } }, phases: [{ name: "Uno", note: "", strokes: [["pass", "o1", "o9"]] }] } }],
    exercises: [
      { id: "a", name: "Sin pizarra", meta: { minutes: [5], materials: [], minPlayers: 1, fundamentos: ["crossover"] }, objective: "x", organization: "x", development: "x", cues: ["x"], errors: ["x"], corrections: ["x"], evaluation: ["x"], variants: ["x"] },
      { id: "b", name: "Pizarra rota", board: "b", meta: { minutes: [5], materials: [], minPlayers: 1, fundamentos: ["no-existe"] }, objective: "x" },
      { id: "c", name: "Sin datos de planificación" }
    ]
  }];
  const r = Audit.run({ catalog: Cat, articles: fake, exercises: Ex, board: Board, academy: Academy });
  const types = r.issues.map((i) => i.type);
  assert.ok(types.includes("sin-meta"));
  assert.ok(types.includes("sin-pizarra"));
  assert.ok(types.includes("referencia-invalida"));
  const b = r.exercises.find((x) => x.key === "fake:b");
  assert.ok(b.boardProblems.some((p) => /inexistente o9/.test(p)));
  assert.ok(b.missing.includes("organización") && b.missing.includes("consignas"));
  assert.equal(r.exercises.filter((x) => x.complete).length, 0);
});

test("la cobertura no retrocede", () => {
  const t = report.totals;
  assert.equal(t.areas, 8);
  assert.equal(t.concepts, Cat.CONCEPTS.length);
  // Piso al 28/11/2026. Subirlo a medida que se completan conceptos; nunca bajarlo.
  assert.ok(t.exercises >= 39, "ejercicios " + t.exercises);
  assert.ok(t.conceptsAtMinimum >= 9, "conceptos con el mínimo " + t.conceptsAtMinimum);
  assert.ok(t.conceptsWithExercises >= 22, "conceptos con ejercicios " + t.conceptsWithExercises);
});
