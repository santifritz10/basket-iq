import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../js/training-lab-core.js");
const Ex = require("../js/exercises.js");
const Fund = require("../js/fundamentos-catalog.js");
const Tac = require("../js/tactical-catalog.js");

const articles = readdirSync(new URL("../js/academy-content/", import.meta.url))
  .filter((f) => f.endsWith(".js") && f !== "desafios.js")
  .map((f) => require("../js/academy-content/" + f));

/** Entrenamiento guardado con el planificador anterior (sin secciones ni estado). */
function legacy() {
  return {
    id: 1764200000000,
    nombre: "Martes",
    fecha: "2026-11-24",
    categoria: "U15",
    bloques: [
      { id: 1.5, tipo_bloque: "calentamiento", titulo: "Movilidad", duracion_minutos: 10, orden: 0 },
      { id: 2.5, tipo_bloque: "calentamiento", titulo: "Activación", duracion_minutos: 5, orden: 1 },
      { id: 3.5, tipo_bloque: "fundamentos", titulo: "Zigzag", duracion_minutos: 15, orden: 2 },
      { id: 4.5, tipo_bloque: "tiro", titulo: "Tiro", duracion_minutos: 20, orden: 3 }
    ]
  };
}

test("normalize agrupa un entrenamiento anterior en bloques sin perder actividades ni orden", () => {
  const src = legacy();
  const before = JSON.stringify(src);
  const t = C.normalize(src);
  assert.equal(JSON.stringify(src), before, "no modifica el original");
  assert.deepEqual(t.secciones.map((s) => s.nombre), ["Calentamiento", "Fundamentos", "Tiro"]);
  assert.deepEqual(t.bloques.map((b) => b.titulo), ["Movilidad", "Activación", "Zigzag", "Tiro"]);
  assert.deepEqual(t.bloques.map((b) => b.orden), [0, 1, 2, 3]);
  assert.ok(t.bloques.every((b) => t.secciones.some((s) => s.id === b.seccion_id)));
  assert.equal(C.totalMinutes(t), 50);
});

test("la cronología calcula horarios por bloque y avisa cuando se pasa del objetivo", () => {
  const t = { ...C.normalize(legacy()), duracion_objetivo: 45 };
  const tl = C.timeline(t);
  assert.equal(tl.total, 50);
  assert.equal(tl.over, 5);
  assert.equal(tl.remaining, 0);
  assert.deepEqual(tl.sections.map((s) => [s.start, s.end]), [[0, 15], [15, 30], [30, 50]]);
  assert.equal(C.fmtClock(75), "01:15");
});

test("mover, duplicar, borrar y restaurar actividades mantiene un orden consistente", () => {
  let t = C.normalize(legacy());
  const [cal, fund] = t.secciones;
  // Bajar la última del calentamiento la pasa al bloque siguiente.
  t = C.moveItemBy(t, 2.5, 1);
  assert.equal(C.findItem(t, 2.5).seccion_id, fund.id);
  assert.deepEqual(t.bloques.map((b) => b.titulo), ["Movilidad", "Activación", "Zigzag", "Tiro"]);
  t = C.moveItemBy(t, 2.5, 1);
  assert.deepEqual(t.bloques.map((b) => b.titulo), ["Movilidad", "Zigzag", "Activación", "Tiro"]);
  const dup = C.duplicateItem(t, 3.5);
  assert.equal(dup.training.bloques.length, 5);
  assert.notEqual(String(dup.item.id), "3.5");
  const rem = C.removeItem(dup.training, 1.5);
  assert.equal(C.itemsOf(rem.training, cal.id).length, 0);
  const back = C.restoreItem(rem.training, rem.removed);
  assert.equal(C.findItem(back, 1.5).seccion_id, cal.id);
  assert.deepEqual(back.bloques.map((b) => b.orden), [0, 1, 2, 3, 4]);
});

test("borrar un bloque con actividades se puede deshacer", () => {
  const t = C.normalize(legacy());
  const sec = t.secciones[0];
  const r = C.removeSection(t, sec.id);
  assert.equal(r.training.secciones.length, 2);
  assert.equal(r.training.bloques.length, 2);
  const back = C.restoreSection(r.training, r.removed);
  assert.equal(back.secciones[0].id, sec.id);
  assert.equal(back.bloques.length, 4);
});

test("los minutos se acotan a valores válidos", () => {
  assert.equal(C.clampMinutes(-3), 1);
  assert.equal(C.clampMinutes("12"), 12);
  assert.ok(C.clampMinutes(9999) <= 300);
});

test("las fechas se leen en hora local (no se corren un día)", () => {
  const d = C.parseLocalDate("2026-12-01");
  assert.equal(d.getDate(), 1);
  assert.equal(d.getMonth(), 11);
  assert.equal(C.localKey(d), "2026-12-01");
  const w = C.weekRange(new Date(2026, 10, 29)); // domingo
  assert.equal(w.start, "2026-11-23");
  assert.equal(w.end, "2026-11-29");
});

test("un entrenamiento borrado queda como marca y no aparece en las listas", () => {
  const list = [C.normalize(legacy()), C.tombstone(99, "2026-11-29T10:00:00.000Z")];
  assert.equal(C.visible(list).length, 1);
  assert.equal(C.homeStats(list, new Date(2026, 10, 25)).total, 1);
});

test("guardar fusiona con la cuenta y detecta conflictos con otro dispositivo", () => {
  const base = "2026-11-29T10:00:00.000Z";
  const mine = { id: 1, nombre: "Mío", updated_at: "2026-11-29T10:05:00.000Z" };
  const other = { id: 2, nombre: "Otro", updated_at: "2026-11-29T10:01:00.000Z" };
  // Sin cambios remotos: se guarda y se conserva el entrenamiento de otro dispositivo.
  const ok = C.mergeForSave([{ id: 1, updated_at: base }], [{ id: 1, updated_at: base }, other], mine, base);
  assert.equal(ok.conflict, false);
  assert.deepEqual(ok.list.map((x) => x.nombre || x.id), ["Mío", "Otro"]);
  // Alguien lo editó después de abrirlo: conflicto y no se pisa.
  const remote = { id: 1, nombre: "Remoto", updated_at: "2026-11-29T10:03:00.000Z" };
  const bad = C.mergeForSave([], [remote], mine, base);
  assert.equal(bad.conflict, true);
  assert.equal(bad.remote.nombre, "Remoto");
  assert.equal(bad.list[0].nombre, "Remoto");
  // Un borrado en otro dispositivo (marca más nueva) no lo resucita una copia local vieja.
  const tomb = C.tombstone(2, "2026-11-29T10:04:00.000Z");
  const m = C.mergeForSave([other], [tomb], mine, null);
  assert.equal(m.list.find((x) => x.id === 2).deleted, true);
});

test("nuevo entrenamiento con estructura inicial y estado borrador", () => {
  const t = C.newTraining({ nombre: "U15", fecha: "2026-12-01", duracion_objetivo: 90, estructura: "tecnico-tactica" }, { newId: 5 });
  assert.equal(t.estado, "borrador");
  assert.equal(t.duracion_objetivo, 90);
  assert.equal(t.secciones.length, 5);
  const copy = C.duplicateTraining({ ...C.normalize(legacy()), estado: "realizado" }, { newId: 6 });
  assert.equal(copy.id, 6);
  assert.equal(copy.estado, "borrador");
  assert.equal(copy.bloques.length, 4);
  assert.ok(copy.bloques.every((b) => b.entrenamiento_id === 6));
});

test("búsqueda de la biblioteca: sinónimos en español e inglés y relevancia determinista", () => {
  assert.ok(C.expandQuery("bloqueo directo").includes("pick and roll"));
  assert.ok(C.expandQuery("ball handling").includes("dominio del balon"));
  const items = Ex.collect(articles);
  const index = C.buildIndex(items, { fund: Fund, tactical: Tac });
  const keys = (q) => C.searchLibrary(items, index, { q }, { Ex }).map((i) => items[i].key);
  const pnr = keys("bloqueo directo");
  assert.ok(pnr.length > 0);
  assert.deepEqual(pnr, keys("pick and roll"), "mismo resultado con el término en inglés");
  const reb = keys("rebote");
  assert.match(items.find((x) => x.key === reb[0]).ex.meta.fundamento, /rebote/i, "primero los de fundamento Rebote");
  assert.ok(keys("juego reducido").length > 0);
  assert.deepEqual(keys("rebote"), reb, "mismo orden en cada búsqueda");
});

test("la compatibilidad con 12 jugadores, media cancha y 1 aro es determinista", () => {
  const items = Ex.collect(articles);
  const cond = { players: 12, court: "half", hoops: 1, materials: ["Balones"] };
  const a = items.map((it) => C.compatState(Ex.checkCompatibility(it.ex, cond, null)).id);
  const b = items.map((it) => C.compatState(Ex.checkCompatibility(it.ex, cond, null)).id);
  assert.deepEqual(a, b);
  assert.ok(a.includes("compatible"));
});

test("añadir desde la Academia respeta el bloque elegido del entrenamiento", () => {
  const t = C.normalize(legacy());
  const target = t.secciones[1];
  const item = Ex.collect(articles)[0];
  const block = Ex.buildBlock(item, {});
  const r = Ex.applyAddBlock([t], { trainingId: t.id, sectionId: target.id, block }, { now: "2026-11-29T12:00:00.000Z", blockId: 77 });
  assert.equal(r.ok, true);
  assert.equal(r.block.seccion_id, target.id);
  const n = C.normalize(r.training);
  assert.deepEqual(C.itemsOf(n, target.id).map((b) => b.id), [3.5, 77]);
  assert.equal(r.block.academy_ref.exercise_key, item.key);
});
