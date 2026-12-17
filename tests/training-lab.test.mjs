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

// ---------------------------------------------------------------------------
// Fase 4: calendario, plantillas, historial y continuidad
// ---------------------------------------------------------------------------

test("calendario: grilla mensual de lunes a domingo, semana y navegación sin correr días", () => {
  const g = C.monthGrid("2026-12-15");
  assert.equal(g.weeks.length, 6);
  assert.equal(g.weeks[0][0], "2026-11-30", "diciembre 2026 empieza martes: la grilla arranca el lunes 30/11");
  assert.ok(g.weeks.flat().includes("2026-12-31"));
  assert.deepEqual(C.weekDays("2026-12-03"), ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  assert.equal(C.shiftCursor("2026-12-15", "mes", 1), "2027-01-01");
  assert.equal(C.shiftCursor("2026-03-31", "mes", -1), "2026-02-01");
  assert.equal(C.shiftCursor("2026-12-15", "semana", -1), "2026-12-08");
});

test("calendario: eventos por día con filtros, orden por horario y sin archivados ni borrados", () => {
  const list = [
    { id: 1, fecha: "2026-12-01", hora: "19:00", categoria: "U15", estado: "preparado", bloques: [] },
    { id: 2, fecha: "2026-12-01", hora: "17:30", categoria: "U13", bloques: [] },
    { id: 3, fecha: "2026-12-02", categoria: "U15", archivado_at: "2026-11-01T00:00:00Z", bloques: [] },
    C.tombstone(4),
    { id: 5, fecha: "", categoria: "U15", bloques: [] }
  ];
  const ev = C.eventsByDay(list, "2026-11-30", "2026-12-06");
  assert.deepEqual(Object.keys(ev), ["2026-12-01"]);
  assert.deepEqual(ev["2026-12-01"].map((t) => t.id), [2, 1]);
  assert.deepEqual(C.eventsByDay(list, "2026-11-30", "2026-12-06", { categoria: "U15" })["2026-12-01"].map((t) => t.id), [1]);
  assert.deepEqual(C.eventsByDay(list, "2026-11-30", "2026-12-06", { estado: "sin" })["2026-12-01"].map((t) => t.id), [2]);
  assert.equal(C.categoryColor("U15"), C.categoryColor("U15"));
  const moved = C.reschedule(list[0], "2026-12-03");
  assert.equal(moved.fecha, "2026-12-03");
  assert.equal(list[0].fecha, "2026-12-01", "no modifica el original");
  assert.equal(moved.estado, "preparado");
});

test("plantillas: se guardan sin fecha ni estado y crear un entrenamiento no modifica la plantilla", () => {
  const src = { ...C.normalize(legacy()), estado: "realizado", hora: "18:00", duracion_objetivo: 60, condiciones: { jugadores: 12 } };
  const tpl = C.templateFromTraining(src, { newId: 500, now: "2026-11-29T00:00:00Z" });
  assert.equal(tpl.es_plantilla, true);
  assert.equal(tpl.fecha, undefined);
  assert.equal(tpl.estado, undefined);
  assert.equal(tpl.hora, undefined);
  assert.equal(tpl.bloques.length, 4);
  assert.ok(tpl.bloques.every((b) => tpl.secciones.some((s) => s.id === b.seccion_id) && b.entrenamiento_id === 500));
  assert.notEqual(tpl.secciones[0].id, src.secciones[0].id, "bloques con ids propios");
  const before = JSON.stringify(tpl);
  const t = C.trainingFromTemplate(tpl, { fecha: "2026-12-05", hora: "10:00" }, { newId: 600 });
  assert.equal(JSON.stringify(tpl), before, "la plantilla queda igual");
  assert.equal(t.estado, "borrador");
  assert.equal(t.fecha, "2026-12-05");
  assert.equal(t.es_plantilla, undefined);
  assert.equal(t.plantilla_origen.id, 500);
  assert.equal(C.totalMinutes(t), 50);
  assert.ok(t.bloques.every((b) => b.entrenamiento_id === 600));
  // Editar el entrenamiento no toca la plantilla.
  const edited = C.updateItem(t, t.bloques[0].id, { duracion_minutos: 30 });
  assert.equal(C.totalMinutes(edited), 70);
  assert.equal(C.totalMinutes(tpl), 50);
});

test("plantillas: solo estructura, solo ejercicios, duplicar y filtrar", () => {
  const src = C.normalize(legacy());
  const est = C.templateFromTraining(src, { kind: "estructura", newId: 1 });
  assert.equal(est.bloques.length, 0);
  assert.equal(est.secciones.length, 3);
  const ej = C.templateFromTraining(src, { kind: "ejercicios", newId: 2 });
  assert.equal(ej.secciones.length, 1);
  assert.equal(ej.bloques.length, 4);
  const dup = C.duplicateTemplate(ej, { newId: 3 });
  assert.equal(dup.tipo_plantilla, "ejercicios");
  assert.match(dup.nombre, /\(copia\)$/);
  assert.equal(dup.bloques.length, 4);
  const fresh = C.newTemplate({ nombre: "Minibásquet", estructura: "juego" }, { newId: 4 });
  assert.equal(fresh.es_plantilla, true);
  assert.equal(fresh.estado, undefined);
  assert.equal(fresh.secciones.length, 4);
  assert.deepEqual(C.filterTemplates([est, ej, fresh, C.tombstone(9)], { tipo: "estructura" }).map((x) => x.id), [1]);
  assert.deepEqual(C.filterTemplates([est, ej, fresh], { q: "minibasquet" }).map((x) => x.id), [4]);
});

test("historial: sesiones pasadas o realizadas, filtros y resumen sin contar dos veces", () => {
  const list = [
    { id: 1, fecha: "2026-11-24", categoria: "U15", bloques: [{ id: 1, titulo: "A", duracion_minutos: 20, tipo_bloque: "x" }, { id: 2, titulo: "P", duracion_minutos: 5, tipo_bloque: "pausa" }] },
    { id: 2, fecha: "2026-11-17", categoria: "U15", estado: "realizado", bloques: [{ id: 3, titulo: "B", duracion_minutos: 30, tipo_bloque: "x" }] },
    { id: 3, fecha: "2026-12-10", categoria: "U15", bloques: [] },
    { id: 4, fecha: "2026-12-12", categoria: "U13", estado: "realizado", bloques: [] },
    { id: 5, fecha: "2026-11-20", categoria: "U13", bloques: [] }
  ];
  const today = new Date(2026, 10, 29);
  assert.deepEqual(C.historyList(list, today).map((t) => t.id), [4, 1, 5, 2], "no incluye futuros sin realizar");
  assert.deepEqual(C.historyList(list, today, { categoria: "U15" }).map((t) => t.id), [1, 2]);
  assert.deepEqual(C.historyList(list, today, { desde: "2026-11-20", hasta: "2026-11-30" }).map((t) => t.id), [1, 5]);
  const topicOf = (b) => (b.titulo === "A" ? "Pase" : null);
  const s = C.historySummary(C.historyList(list, today, { categoria: "U15" }), topicOf);
  assert.equal(s.sessions, 2);
  assert.equal(s.minutes, 55);
  assert.equal(s.done, 1);
  assert.deepEqual(s.topics, [{ topic: "Pase", minutes: 20 }]);
  assert.equal(s.unclassified, 30, "la pausa no cuenta como contenido");
  assert.equal(s.perWeek, 1);
});

test("continuidad: sesión anterior y siguiente de la misma categoría", () => {
  const list = [
    { id: 1, fecha: "2026-11-24", categoria: "U15", bloques: [] },
    { id: 2, fecha: "2026-11-26", categoria: "U15", bloques: [] },
    { id: 3, fecha: "2026-11-28", categoria: "U15", estado: "cancelado", bloques: [] },
    { id: 4, fecha: "2026-12-01", categoria: "U15", bloques: [] },
    { id: 5, fecha: "2026-11-27", categoria: "U13", bloques: [] }
  ];
  const n = C.neighbors(list, list[1]);
  assert.equal(n.prev.id, 1);
  assert.equal(n.next.id, 4, "salta la cancelada y otras categorías");
  assert.deepEqual(C.neighbors(list, { id: 9, fecha: "", categoria: "U15" }), { prev: null, next: null });
});

test("historial: las sesiones canceladas se listan pero no suman al resumen", () => {
  const list = [
    { id: 1, fecha: "2026-11-10", categoria: "U15", bloques: [{ id: 1.1, duracion_minutos: 60 }] },
    { id: 2, fecha: "2026-11-12", categoria: "U15", estado: "cancelado", bloques: [{ id: 2.1, duracion_minutos: 60 }] }
  ];
  const items = C.historyList(list, new Date(2026, 10, 29), {});
  assert.equal(items.length, 2);
  const s = C.historySummary(items);
  assert.equal(s.sessions, 1);
  assert.equal(s.minutes, 60);
  assert.equal(s.cancelled, 1);
});

// ---------------- Fase 6: modo cancha ----------------
function courtTraining() {
  return {
    id: 50, nombre: "Cancha", fecha: "2026-12-01", categoria: "U15", estado: "preparado",
    objetivos: { principal: "Pase", secundarios: ["Defensa"] },
    bloques: [
      { id: 1, tipo_bloque: "calentamiento", titulo: "A", duracion_minutos: 10, orden: 0 },
      { id: 2, tipo_bloque: "pausa", titulo: "Agua", duracion_minutos: 2, orden: 1 },
      { id: 3, tipo_bloque: "ejercicio", titulo: "B", duracion_minutos: 15, orden: 2 },
      { id: 4, tipo_bloque: "juego", titulo: "C", duracion_minutos: 20, orden: 3 }
    ]
  };
}
const MIN = 60000;

test("modo cancha: el cronómetro se reconstruye con marcas de tiempo, con pausas", () => {
  const T0 = 1_800_000_000_000;
  let t = C.startExecution(courtTraining(), T0);
  assert.equal(t.estado, "en_curso");
  assert.equal(t.ejecucion.actual, 1);
  assert.equal(t.ejecucion.corriendo, false);
  t = C.courtAction(t, "start", T0);
  // La pestaña "se duerme" 3 minutos: al volver, el tiempo sale de la marca, no de intervalos.
  assert.equal(C.currentElapsed(t.ejecucion, T0 + 3 * MIN), 3 * MIN);
  t = C.courtAction(t, "pause", T0 + 3 * MIN);
  assert.equal(C.currentElapsed(t.ejecucion, T0 + 10 * MIN), 3 * MIN, "en pausa no corre");
  t = C.courtAction(t, "resume", T0 + 10 * MIN);
  assert.equal(C.currentElapsed(t.ejecucion, T0 + 11 * MIN), 4 * MIN);
  t = C.courtAction(t, "reset", T0 + 11 * MIN);
  assert.equal(C.currentElapsed(t.ejecucion, T0 + 12 * MIN), 1 * MIN);
});

test("modo cancha: hecho, omitir, siguiente y tiempo extra no tocan lo planificado", () => {
  const T0 = 1_800_000_000_000;
  const orig = courtTraining();
  let t = C.courtAction(C.startExecution(orig, T0), "start", T0);
  t = C.courtAction(t, "time", T0, 5);
  t = C.courtAction(t, "done", T0 + 12 * MIN);
  assert.equal(t.ejecucion.actual, 2, "pasa a la siguiente pendiente");
  assert.equal(t.ejecucion.corriendo, true);
  t = C.courtAction(t, "done", T0 + 14 * MIN);
  t = C.courtAction(t, "skip", T0 + 14 * MIN);
  assert.equal(t.ejecucion.actual, 4);
  t = C.courtAction(t, "done", T0 + 30 * MIN);
  const s = C.executionSummary(t, T0 + 30 * MIN);
  assert.equal(s.rows[0].ms, 12 * MIN);
  assert.equal(s.rows[0].target, 15);
  assert.equal(s.rows[2].estado, "omitido");
  assert.equal(s.done.length, 2);
  assert.equal(s.skipped.length, 1);
  assert.equal(s.total, 3, "la pausa no cuenta como ejercicio");
  assert.equal(s.realMin, 30);
  assert.equal(s.planned, 47);
  // Lo planificado queda igual.
  assert.deepEqual(t.bloques, orig.bloques);
  t = C.courtAction(t, "finish", T0 + 31 * MIN);
  assert.equal(t.estado, "realizado");
  assert.equal(t.ejecucion.estado, "finalizada");
  assert.equal(C.realMinutesOf(t), 30);
});

test("modo cancha: anterior, ir a y deshacer", () => {
  const T0 = 1_800_000_000_000;
  let t = C.startExecution(courtTraining(), T0);
  t = C.courtAction(t, "next", T0);
  t = C.courtAction(t, "next", T0);
  assert.equal(t.ejecucion.actual, 3);
  t = C.courtAction(t, "prev", T0);
  assert.equal(t.ejecucion.actual, 2);
  t = C.courtAction(t, "goto", T0, 4);
  t = C.courtAction(t, "skip", T0);
  assert.equal(C.executionSummary(t, T0).rows[3].estado, "omitido");
  t = C.courtAction(t, "undo", T0, 4);
  assert.equal(C.executionSummary(t, T0).rows[3].estado, "pendiente");
  // Retomar una ejecución en curso no la reinicia.
  const again = C.startExecution(t, T0 + MIN);
  assert.equal(again.ejecucion.actual, t.ejecucion.actual);
});

test("evaluación: lo no marcado queda no observado y la duración real no se inventa", () => {
  const T0 = 1_800_000_000_000;
  const plain = courtTraining();
  const quick = C.buildEvaluation(plain, { valoracion: 4, objetivos: { 0: "logrado" } }, T0);
  assert.equal(quick.modo, "rapida");
  assert.deepEqual(quick.objetivos.map((o) => o.resultado), ["logrado", "no_observado"]);
  assert.equal(quick.duracion_real_min, null, "sin cronómetro ni dato manual queda sin registrar");
  assert.equal(quick.realizados, null);
  const manual = C.buildEvaluation(plain, { duracion_real_min: 70, objetivos: { 1: "cualquiera" } }, T0);
  assert.equal(manual.duracion_real_min, 70);
  assert.equal(manual.duracion_real_origen, "manual");
  assert.equal(manual.objetivos[1].resultado, "no_observado");
  const done = C.applyEvaluation(plain, quick);
  assert.equal(done.estado, "realizado");
  assert.deepEqual(done.bloques, plain.bloques);
  assert.equal(C.ratingLabel(4), "Buena");
});

test("historial: minutos reales solo de sesiones que los registraron", () => {
  const a = C.applyEvaluation(courtTraining(), { duracion_real_min: 50, objetivos: [] });
  const b = Object.assign(courtTraining(), { id: 51 });
  const s = C.historySummary([a, b]);
  assert.equal(s.realMinutes, 50);
  assert.equal(s.realKnown, 1);
  assert.equal(s.evaluated, 1);
});

test("copias y plantillas no heredan la ejecución ni la evaluación", () => {
  const T0 = 1_800_000_000_000;
  let t = C.courtAction(C.startExecution(courtTraining(), T0), "finish", T0);
  t = C.applyEvaluation(t, C.buildEvaluation(t, {}, T0));
  const dup = C.duplicateTraining(t, { newId: 99, now: "x" });
  assert.equal(dup.ejecucion, undefined);
  assert.equal(dup.evaluacion, undefined);
  const tpl = C.templateFromTraining(t, { newId: 98 });
  assert.equal(tpl.ejecucion, undefined);
  assert.equal(tpl.evaluacion, undefined);
});

// ---------------- Fase 7: análisis ----------------
function f7Training(over) {
  return Object.assign({
    id: 701, nombre: "Análisis", fecha: "2026-11-10", categoria: "U15", estado: "realizado",
    objetivos: { principal: "Mejorar el pase", secundarios: ["Defensa del balón"] },
    bloques: [
      { id: 1, tipo_bloque: "calentamiento", titulo: "Movilidad", duracion_minutos: 10, orden: 0 },
      { id: 2, tipo_bloque: "fundamentos", titulo: "Pase", duracion_minutos: 20, orden: 1, academy_ref: { exercise_key: "a:pase" } },
      { id: 3, tipo_bloque: "pausa", titulo: "Agua", duracion_minutos: 5, orden: 2 },
      { id: 4, tipo_bloque: "juego", titulo: "3c3", duracion_minutos: 15, orden: 3, academy_ref: { exercise_key: "b:3c3" } }
    ]
  }, over || {});
}
const f7Info = (b) => {
  const k = b.academy_ref && b.academy_ref.exercise_key;
  if (k === "a:pase") return { source: "fundamentos", topic: "Pase y recepción", tipo: "analitico", opposition: false, decision: false, works: ["Pase de pecho", "Pase picado", "Pase y recepción"] };
  if (k === "b:3c3") return { source: "tactical", topic: "Ventajas", tipo: "juego-reducido", opposition: true, decision: true, works: ["Pase picado", "Lectura de la ayuda"] };
  return null;
};

test("análisis: minutos exclusivos sin contar dos veces, presencia aparte y sin clasificar explícito", () => {
  const m = C.methodology(f7Training(), f7Info);
  assert.equal(m.total, 50);
  assert.equal(m.pauses, 5);
  assert.equal(m.active, 45);
  // Áreas: cada minuto una sola vez; la actividad propia queda sin clasificar.
  assert.deepEqual(m.areas, [{ label: "Pase y recepción", minutes: 20 }, { label: "Ventajas", minutes: 15 }]);
  assert.equal(m.areaNone, 10);
  assert.equal(m.areas.reduce((s, a) => s + a.minutes, 0) + m.areaNone, m.active);
  assert.deepEqual(m.work, { individual: 20, colectivo: 15, none: 10 });
  assert.deepEqual(m.opposition, { con: 15, sin: 20, none: 10 });
  assert.deepEqual(m.decision, { si: 15, no: 20, none: 10 });
  assert.deepEqual(m.tipos, [{ id: "analitico", minutes: 20 }, { id: "juego-reducido", minutes: 15 }]);
  assert.equal(m.tipoNone, 10);
  // Presencia: "Pase picado" aparece en las dos (35 min), el área principal no se repite como secundario.
  const picado = m.presence.find((p) => p.label === "Pase picado");
  assert.deepEqual([picado.minutes, picado.count], [35, 2]);
  assert.ok(!m.presence.some((p) => p.label === "Pase y recepción"));
  // El bloque de pausa no aparece en la distribución por bloques.
  assert.equal(m.blocks.reduce((s, b) => s + b.minutes, 0), 45);
});

test("análisis: un ejercicio sin tipo ni oposición cargados queda sin clasificar, no se inventa", () => {
  const m = C.methodology(f7Training(), (b) => (b.academy_ref ? { source: "otros", topic: null, works: [] } : null));
  assert.equal(m.opposition.none, 45);
  assert.equal(m.tipoNone, 45);
  assert.equal(m.areaNone, 45);
  assert.equal(m.work.none, 45);
  assert.deepEqual(m.decision, { si: 0, no: 35, none: 10 });
});

test("historial ampliado: filtro por objetivo, continuidad, resultados, pendientes y tendencia", () => {
  const a = f7Training({ id: 1, fecha: "2026-11-03", evaluacion: { objetivos: [{ texto: "Mejorar el pase", resultado: "parcial" }, { texto: "Defensa del balón", resultado: "no_observado" }], retomar: "Pase picado" }, ejecucion: { estado: "finalizada", items: { "1": { estado: "realizado", ms: 600000 } } } });
  const b = f7Training({ id: 2, fecha: "2026-11-10", objetivos: { principal: "mejorar el PASE" } });
  const c = f7Training({ id: 3, fecha: "2026-11-11", objetivos: { principal: "Tiro" }, estado: "cancelado" });
  const items = C.historyList([a, b, c], new Date(2026, 11, 1), { objetivo: "pase" });
  assert.deepEqual(items.map((t) => t.id), [2, 1]);
  const cont = C.objectiveContinuity([a, b, c]);
  assert.equal(cont.length, 1);
  assert.equal(cont[0].sesiones.length, 2);
  // La sesión sin evaluación queda como no evaluada (null), nunca como "no logrado".
  assert.deepEqual(cont[0].sesiones.map((s) => s.resultado).sort(), ["parcial", null].sort());
  const r = C.objectiveResults([a, b, c]);
  assert.deepEqual([r.parcial, r.no_observado, r.no_logrado, r.evaluated, r.notEvaluated], [1, 1, 0, 1, 1]);
  assert.deepEqual(C.pendingContents([a, b]).map((p) => p.texto), ["Pase picado"]);
  const w = C.weeklyTrend([a, b, c]);
  assert.equal(w.length, 2);
  assert.deepEqual([w[0].planned, w[0].real, w[0].realKnown], [50, 10, 1]);
  assert.deepEqual([w[1].planned, w[1].realKnown], [50, 0]);
  // Continuidad en el editor: lo pendiente de la sesión anterior evaluada.
  const next = f7Training({ id: 9, fecha: "2026-11-20", estado: "planificado" });
  assert.equal(C.previousPending([a, b, next], next).texto, "Pase picado");
  assert.equal(C.previousPending([a, b, next], a), null);
});

test("continuidad de objetivos: un objetivo repetido dentro de la misma sesión cuenta una vez", () => {
  const a = f7Training({ id: 1, objetivos: { principal: "Defensa", secundarios: ["defensa"] } });
  const b = f7Training({ id: 2, objetivos: { principal: "Defensa" } });
  const c = C.objectiveContinuity([a, b]);
  assert.equal(c[0].sesiones.length, 2);
  assert.equal(C.objectiveContinuity([a]).length, 0);
});

test("guardar a propósito: un borrador con actividades pasa a Preparado; vacío o con solo pausas, no", () => {
    const base = { id: 1, nombre: "x", estado: "borrador" };
    assert.equal(C.readyOnSave({ ...base, bloques: [{ id: "a", tipo_bloque: "fundamentos", titulo: "Pase" }] }), true);
    assert.equal(C.readyOnSave({ ...base, bloques: [] }), false);
    assert.equal(C.readyOnSave({ ...base, bloques: [{ id: "p", tipo_bloque: "pausa" }] }), false);
    assert.equal(C.readyOnSave({ ...base, estado: "preparado", bloques: [{ id: "a", tipo_bloque: "fundamentos" }] }), false);
});
