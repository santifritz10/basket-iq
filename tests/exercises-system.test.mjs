// Sistema unificado de ejercicios: modelo canónico, variantes, visualización,
// incorporación al planificador (sin duplicados) y pizarras de los casos de validación.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const Board = require("../js/tactical-board.js");
const Academy = require("../js/academy.js");
const Ex = require("../js/exercises.js");

const articles = readdirSync(new URL("../js/academy-content/", import.meta.url))
  .filter((f) => f.endsWith(".js") && f !== "desafios.js")
  .map((f) => require("../js/academy-content/" + f));
const crossover = articles.find((a) => a.id === "fund-crossover");

test("cada ejercicio tiene una clave estable y única, y una ruta de ficha reversible", () => {
  const list = Ex.collect(articles);
  const keys = list.map((i) => i.key);
  assert.equal(new Set(keys).size, keys.length, "sin claves repetidas");
  for (const it of list) {
    const route = Ex.routeFor(it.key);
    assert.equal(Ex.keyFromRoute(route), it.key);
    assert.equal(Ex.find(articles, it.key).ex, it.ex);
  }
  // Mismo id de ejercicio en dos contenidos: son dos ejercicios distintos, cada uno con su clave.
  assert.notEqual(Ex.find(articles, "spacing:ej-penetrar-descargar").ex, Ex.find(articles, "fund-closeout:ej-penetrar-descargar").ex);
});

test("variantes con clave estable; las que tienen pizarra propia apuntan a una pizarra existente", () => {
  for (const it of Ex.collect(articles)) {
    const vars = Ex.variantList(it.ex);
    assert.equal(new Set(vars.map((v) => v.key)).size, vars.length, it.key);
    for (const v of vars) {
      if (v.board) assert.ok((it.article.boards || []).some((b) => b.id === v.board), it.key + " " + v.key);
    }
    for (const k of Object.keys(it.ex.variantBoards || {})) {
      assert.ok(vars.some((v) => v.key === k), "variantBoards apunta a una variante que existe: " + it.key + " " + k);
    }
  }
});

test("zigzag de crossover: secuencia animada y variantes con su propia pizarra", () => {
  const it = Ex.find(articles, "fund-crossover:ej-zigzag");
  assert.equal(Ex.visualLevel(it), 2);
  const vars = Ex.variantList(it.ex);
  assert.equal(vars.find((v) => v.key === "p:2").board, "zigzag-bandeja");
  assert.equal(vars.find((v) => v.key === "p:3").board, "zigzag-oposicion");
  assert.equal(vars.find((v) => v.key === "v:0").board, null, "la variante con señal no tiene pizarra propia");
  // La variante con oposición muestra un defensor; el original no.
  const teams = (id) => Object.values(crossover.boards.find((b) => b.id === id).spec.players).map((p) => p.team);
  assert.ok(!teams("zigzag").includes("defense"));
  assert.ok(teams("zigzag-oposicion").includes("defense"));
  // Los conos de la organización aparecen en la pizarra.
  const doc = Academy.boardFromSpec(crossover.boards.find((b) => b.id === "zigzag").spec, Board);
  assert.equal(doc.phases[0].objects.filter((o) => o.kind === "cone").length, 5);
  assert.ok(doc.phases.length >= 6);
});

test("las pizarras nuevas generan documentos animables y con un solo balón", () => {
  for (const id of ["zigzag", "zigzag-bandeja", "zigzag-oposicion", "carril"]) {
    const def = crossover.boards.find((b) => b.id === id);
    const doc = Academy.boardFromSpec(def.spec, Board);
    assert.ok(doc.phases.length >= 3, id);
    for (let pos = 0; pos <= doc.phases.length - 1; pos += 0.25) {
      const f = Board.sampleFrame(doc, pos);
      assert.ok(f.objects.filter((o) => o.kind === "ball").length <= 1, id + " un balón");
      for (const o of f.objects) {
        assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y), id);
        const maxX = def.spec.view.court === "full" ? 28 : 14;
        assert.ok(o.x >= -0.5 && o.x <= maxX + 0.5 && o.y >= -0.5 && o.y <= 15.5, id + " dentro de la cancha " + o.id);
      }
    }
  }
});

test("0 aros es un dato real: el zigzag no pide aro", () => {
  const ex = Ex.find(articles, "fund-crossover:ej-zigzag").ex;
  assert.equal(Ex.requirements(ex).hoops, 0);
  const r = Ex.checkCompatibility(ex, { players: 8, court: "half", hoops: 0, materials: ["Balones", "Conos"] });
  assert.equal(r.ok, true);
  assert.ok(!r.unknown.includes("cantidad de aros"));
});

test("sin condiciones cargadas se informa qué no se pudo comprobar (no se inventa)", () => {
  const ex = Ex.find(articles, "fund-crossover:ej-carril").ex;
  const r = Ex.checkCompatibility(ex, Ex.conditionsOf({}));
  assert.equal(r.issues.length, 0);
  assert.deepEqual(r.unknown.sort(), ["cantidad de jugadores", "espacio disponible", "materiales"].sort());
});

test("applyAddBlock: agrega una vez por operación y respeta las condiciones del entrenamiento", () => {
  const it = Ex.find(articles, "fund-crossover:ej-zigzag");
  const block = Ex.buildBlock(it, { variantKey: "p:3", minutes: 8, notes: "Mano débil" });
  assert.equal(block.academy_ref.exercise_key, "fund-crossover:ej-zigzag");
  assert.equal(block.academy_ref.board_id, "zigzag-oposicion");
  assert.match(block.academy_ref.variant_label, /oposición/);
  const cond = { jugadores: 10, espacio: "half", aros: 2, materiales: ["Balones"] };
  const list = [{ id: 1, nombre: "Martes", bloques: [{ id: 9, titulo: "Movilidad", duracion_minutos: 10, orden: 0 }], condiciones: cond }];

  const r1 = Ex.applyAddBlock(list, { opId: "op1", trainingId: 1, block, conditions: { jugadores: 4 } }, { now: "2026-11-28T10:00:00Z", blockId: 100 });
  assert.equal(r1.ok, true);
  assert.equal(list[0].bloques.length, 2);
  assert.deepEqual(list[0].condiciones, cond, "no se pisan las condiciones si no se pidió");
  assert.equal(list[0].updated_at, "2026-11-28T10:00:00Z");
  assert.equal(r1.block.orden, 1);
  assert.equal(Ex.totalMinutes(list[0].bloques), 18);

  const again = Ex.applyAddBlock(list, { opId: "op1", trainingId: 1, block }, {});
  assert.equal(again.duplicate, true);
  assert.equal(list[0].bloques.length, 2, "la misma operación no duplica");

  const intentional = Ex.applyAddBlock(list, { opId: "op2", trainingId: 1, block, updateConditions: true, conditions: { jugadores: 6, espacio: "full", aros: 1, materiales: [] } }, { blockId: 101 });
  assert.equal(intentional.ok, true);
  assert.equal(list[0].bloques.length, 3, "repetir a propósito sí agrega");
  assert.equal(list[0].condiciones.jugadores, 6, "las condiciones cambian solo cuando se pide");

  const missing = Ex.applyAddBlock(list, { opId: "op3", trainingId: 999, block });
  assert.equal(missing.ok, false);

  const created = Ex.applyAddBlock(list, { opId: "op4", newTraining: { nombre: "Nuevo", fecha: "2026-12-01", categoria: "U13" }, block, conditions: cond }, { newId: 5, blockId: 102 });
  assert.equal(created.training.id, 5);
  assert.deepEqual(created.training.condiciones, cond);
  assert.equal(list.length, 2);
});

test("el bloque no modifica el ejercicio original", () => {
  const it = Ex.find(articles, "fund-crossover:ej-zigzag");
  const before = JSON.stringify(it.ex);
  const b = Ex.buildBlock(it, { variantKey: "ad:sin-conos" });
  b.academy_ref.variant_key = "x";
  b.conceptos.push("otro");
  assert.equal(JSON.stringify(it.ex), before);
});

test("inventario: cada ejercicio tiene ficha y su estado real", () => {
  const inv = Ex.inventory(articles);
  assert.equal(inv.length, Ex.collect(articles).length);
  assert.ok(inv.every((r) => r.ficha && r.planner));
  const zz = inv.find((r) => r.key === "fund-crossover:ej-zigzag");
  assert.equal(zz.animated, true);
  assert.equal(zz.variantVisuals, 2);
  // Los que no tienen pizarra quedan marcados como pendientes (no se inventa una).
  for (const r of inv.filter((x) => !x.staticBoard)) assert.ok(r.pending.includes("pizarra"), r.key);
});

test("procedencia: original, con apoyo bibliográfico o adaptación", () => {
  const p = Ex.provenance(Ex.find(articles, "fund-crossover:ej-carril").ex);
  assert.equal(p.id, "adapted");
  assert.ok(["original", "adapted", "official"].includes(Ex.provenance(Ex.find(articles, "zona-2-3:ej-espejo").ex).id));
});
