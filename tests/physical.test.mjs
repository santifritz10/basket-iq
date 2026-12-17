// Preparación física: contenido completo y revisable, filtros combinables, pizarras con material
// del club, carga de trabajo en el bloque del entrenamiento y convivencia con los ejercicios técnicos.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const Board = require("../js/tactical-board.js");
const Academy = require("../js/academy.js");
const Ex = require("../js/exercises.js");
const P = require("../js/physical-core.js");
const Core = require("../js/training-lab-core.js");
const Pdf = require("../js/training-pdf.js");
const Videos = require("../js/video-catalog.js");
const physVideos = require("../js/physical-content/pf-videos.js");
Videos.register(physVideos);

const physFiles = readdirSync(new URL("../js/physical-content/", import.meta.url)).filter((f) => f.endsWith(".js") && f !== "pf-videos.js");
const articles = physFiles.map((f) => require("../js/physical-content/" + f));
articles.forEach((a) => P.register(a));
const items = P.collect(articles);

// Pisos de la biblioteca: suben a medida que se suman ejercicios, nunca bajan.
const FLOOR = { activacion: 25, "entrada-calor": 25, propiocepcion: 25, fuerza: 30, velocidad: 25, evaluacion: 10 };

test("cada categoría con contenido alcanza su piso de ejercicios", () => {
  const c = P.counts(items);
  for (const [cat, n] of Object.entries(FLOOR)) assert.ok((c.categoria[cat] || 0) >= n, `${cat}: ${c.categoria[cat]} < ${n}`);
});

test("claves y nombres únicos; artículos marcados como preparación física", () => {
  const keys = items.map((i) => i.key);
  assert.equal(new Set(keys).size, keys.length);
  const names = items.map((i) => i.ex.name.toLowerCase());
  assert.equal(new Set(names).size, names.length, "sin nombres repetidos");
  for (const a of articles) {
    assert.equal(a.domain, "fisica");
    assert.ok(P.category(a.physCategory), a.id);
  }
});

test("cada ficha tiene los 20 campos pedidos, con valores válidos", () => {
  const caps = P.CAPACITIES.map((x) => x[0]);
  const modes = P.MODALITIES.map((x) => x[0]);
  const mats = P.MATERIALS.map((x) => x[0]);
  for (const { key, ex } of items) {
    const ph = ex.physical;
    assert.ok(ex.name && ex.meta.fundamento, key + " nombre y categoría");
    assert.ok(ex.objective && ex.meta.objetivo, key + " objetivo");
    assert.ok(ph.capacities.length && ph.capacities.every((c) => caps.includes(c)), key + " capacidades");
    assert.ok(String(ex.development).length > 80, key + " descripción detallada");
    assert.ok(ex.organization, key + " organización");
    assert.ok(ex.players && ex.meta.minPlayers >= 1, key + " cantidad de jugadores");
    assert.ok(modes.includes(ph.mode), key + " modalidad");
    assert.ok(ph.equip.every((m) => mats.includes(m)), key + " solo materiales del club");
    assert.ok(ex.materials, key + " materiales");
    assert.ok(Array.isArray(ex.meta.minutes) && ex.meta.minutes[0] <= ex.meta.minutes[1], key + " tiempo");
    const d = ph.dose;
    assert.ok(d.t || d.r, key + " tiempo o repeticiones");
    assert.ok(d.s || d.t, key + " series");
    assert.ok(d.i, key + " intensidad");
    assert.ok(ex.cues.length >= 2, key + " aspectos técnicos");
    assert.ok(ex.errors.length >= 2, key + " errores frecuentes");
    assert.ok(ex.variants.length >= 1, key + " variantes");
    assert.ok(ex.progressions.length >= 1, key + " progresiones");
    assert.ok(ex.regressions.length >= 1, key + " regresiones");
    assert.ok(ph.ages.length >= 1, key + " edades");
    assert.ok(P.LEVELS.includes(ex.meta.level), key + " nivel");
    if (ex.mode === "parejas") assert.ok(ex.meta.minPlayers >= 2);
    if (ph.mode === "parejas") assert.ok(ex.meta.minPlayers >= 2, key + " parejas necesita 2");
  }
});

test("la carga se adapta por edad: cada edad recomendada tiene su fila y no se repite el mismo texto", () => {
  for (const { key, ex } of items) {
    const ph = ex.physical;
    assert.ok(ph.loads.length >= 2, key + " al menos dos grupos de edad");
    for (const age of ph.ages) assert.ok(ph.loads.some((l) => l.ages.includes(age)), `${key}: falta la carga de ${age}`);
    for (const l of ph.loads) assert.ok(l.ages.every((a) => ph.ages.includes(a)), `${key}: carga para una edad no recomendada`);
    const sig = ph.loads.map((l) => [l.t, l.r, l.s, l.rec, l.i, l.n].join("|"));
    assert.equal(new Set(sig).size, sig.length, key + " cargas por edad distintas");
  }
});

test("las categorías formativas no reciben cargas máximas", () => {
  for (const { key, ex } of items) {
    for (const l of ex.physical.loads) {
      if (l.ages.some((a) => a === "U9" || a === "U11")) assert.ok(!/máxima/i.test(l.i), key + " intensidad máxima en formativas");
    }
  }
});

test("la mayoría de la biblioteca se hace sin materiales y hay de las tres modalidades", () => {
  const c = P.counts(items);
  assert.ok(c.sinMateriales / c.total >= 0.5, `sin materiales: ${c.sinMateriales}/${c.total}`);
  for (const m of ["individual", "parejas", "grupal"]) assert.ok(c.modalidad[m] > 0, m);
});

test("pizarras: las que existen se construyen sin error; las que faltan explican por qué alcanza la ficha", () => {
  for (const it of items) {
    const ex = it.ex;
    if (!ex.board) {
      assert.ok(ex.physical.noBoard, it.key + " sin pizarra y sin explicación");
      continue;
    }
    const def = it.article.boards.find((b) => b.id === ex.board);
    assert.ok(def, it.key + " pizarra inexistente");
    const doc = Academy.boardFromSpec(def.spec, Board);
    assert.ok(doc.phases.length >= 2, it.key + " al menos organización y una acción");
    for (const ph of doc.phases) assert.ok(ph.note, it.key + " cada fase explica qué pasa");
    assert.ok(Ex.visualLevel(it) >= 1);
  }
});

test("el motor de pizarra conserva el material de preparación física", () => {
  const doc = Board.normalizeDoc({
    version: 2, view: { court: "half", rotation: 90 },
    phases: [{ id: "f", objects: [
      { id: "l", kind: "ladder", x: 4, y: 5, len: 4, axis: "x" },
      { id: "h", kind: "hurdle", x: 6, y: 5, axis: "y" },
      { id: "m", kind: "marker", x: 8, y: 5, color: "#22c55e" },
      { id: "t", kind: "tball", x: 9, y: 5 }
    ], strokes: [] }]
  });
  const kinds = doc.phases[0].objects.map((o) => o.kind);
  assert.deepEqual(kinds, ["ladder", "hurdle", "marker", "tball"]);
  assert.equal(doc.phases[0].objects[0].len, 4);
  assert.equal(doc.phases[0].objects[2].color, "#22c55e");
});

test("filtros combinables: categoría, capacidad, modalidad, materiales, nivel, edad y texto", () => {
  const all = items.length;
  assert.equal(P.filter(items, {}).length, all);
  const sin = P.filter(items, { material: "sin" });
  assert.ok(sin.length > 0 && sin.every((i) => i.ex.physical.equip.length === 0));
  const conos = P.filter(items, { material: "conos" });
  assert.ok(conos.every((i) => i.ex.physical.equip.some((m) => m === "conos" || m === "tortugas")));
  const combo = P.filter(items, { categoria: "activacion", modalidad: "parejas", edad: "U9" });
  assert.ok(combo.length > 0);
  for (const i of combo) {
    assert.equal(i.ex.physical.category, "activacion");
    assert.equal(i.ex.physical.mode, "parejas");
    assert.ok(i.ex.physical.ages.includes("U9"));
  }
  const cap = P.filter(items, { capacidad: "reaccion", nivel: "Inicial" });
  assert.ok(cap.every((i) => i.ex.physical.capacities.includes("reaccion") && i.ex.meta.level === "Inicial"));
  assert.ok(P.filter(items, { q: "escalerita" }).length > 0);
  assert.ok(P.filter(items, { q: "tobillo movilidad" }).length > 0, "varias palabras");
  assert.equal(P.filter(items, { categoria: "activacion", material: "vallas", edad: "U9", modalidad: "parejas", q: "zzz" }).length, 0);
});

test("buildBlock: el bloque físico lleva la carga editable y la referencia al ejercicio", () => {
  const it = items.find((i) => i.ex.physical.loads.length >= 2);
  const block = Ex.buildBlock(it, { minutes: 6 });
  assert.equal(block.academy_ref.domain, "fisica");
  assert.equal(block.academy_ref.exercise_key, it.key);
  assert.ok(block.carga && (block.carga.r || block.carga.t));
  const age = it.ex.physical.loads[0].ages[0];
  const byAge = Ex.buildBlock(it, { age });
  const row = it.ex.physical.loads[0];
  assert.equal(byAge.carga.r, row.r);
  assert.equal(byAge.carga_edad, age);
  const own = Ex.buildBlock(it, { carga: { s: "4", r: "12", rec: "45 s", i: "Alta", t: "" } });
  assert.deepEqual(own.carga, { t: "", r: "12", s: "4", rec: "45 s", i: "Alta" });
  assert.equal(Ex.buildBlock(it, { carga: { t: "", r: "", s: "", rec: "", i: "" } }).carga, null);
  // El ejercicio original no cambia.
  assert.notEqual(it.ex.physical.dose.r, "12");
});

test("applyAddBlock: un ejercicio físico va al bloque de su categoría y convive con los técnicos", () => {
  const tech = Ex.buildBlock({ key: "x:y", ex: { id: "y", name: "Técnico", meta: { minutes: [5, 10], blockType: "fundamentos" }, objective: "o" }, article: { id: "x", title: "T" } }, {});
  const fuerza = items.find((i) => i.ex.physical.category === "activacion");
  const training = {
    id: 1, nombre: "Sesión", bloques: [],
    secciones: [
      { id: "s1", nombre: "Activación", tipo: "calentamiento" },
      { id: "s2", nombre: "Técnica individual", tipo: "fundamentos" },
      { id: "s3", nombre: "Velocidad y agilidad", tipo: "fisico" }
    ]
  };
  let r = Ex.applyAddBlock([training], { opId: "a", trainingId: 1, block: tech }, {});
  r = Ex.applyAddBlock(r.trainings, { opId: "b", trainingId: 1, block: Ex.buildBlock(fuerza, {}) }, {});
  assert.equal(r.block.seccion_id, "s1", "activación al bloque «Activación»");
  assert.equal(r.training.bloques.length, 2);
  assert.ok(r.training.bloques.some((b) => !b.academy_ref.domain));
});

test("Training Lab: la biblioteca integrada agrupa la preparación física y filtra por sus criterios", () => {
  const deps = { physical: P };
  const index = Core.buildIndex(items, deps);
  assert.ok(index.every((r) => r.source === "fisica" && r.area.startsWith("fisica:")));
  const areas = Core.libraryAreas(index, deps);
  assert.ok(areas.some((a) => a.group === "Preparación física" && a.count > 0));
  const all = Core.searchLibrary(items, index, { area: "fisica" }, { Ex, Ph: P });
  assert.equal(all.length, items.length);
  assert.equal(Core.searchLibrary(items, index, { area: "basquet" }, { Ex, Ph: P }).length, 0, "«Todo básquet» no muestra ejercicios físicos");
  const pairs = Core.searchLibrary(items, index, { modalidad: "parejas", material: "sin" }, { Ex, Ph: P });
  assert.ok(pairs.length > 0);
  for (const i of pairs) assert.ok(items[i].ex.physical.mode === "parejas" && !items[i].ex.physical.equip.length);
  assert.ok(Core.searchLibrary(items, index, { q: "escalerita" }, { Ex, Ph: P }).length > 0);
  assert.ok(Core.STRUCTURES.some((s) => s.id === "completa-fisica" && s.sections.length === 8));
});

test("Descargar: la carga de trabajo sale en el formato completo y en el resumen", () => {
  assert.deepEqual(Pdf.loadLines({ s: "3", r: "10", rec: "60 s", i: "Moderada", t: "" }), ["Repeticiones: 10", "Series: 3", "Recuperación: 60 s", "Intensidad: Moderada"]);
  assert.equal(Pdf.loadShort({ s: "3", r: "10", rec: "60 s", i: "Moderada" }), "3 × 10 · rec. 60 s · Moderada");
  assert.deepEqual(Pdf.loadLines(null), []);
});

test("videos: solo los registrados y comprobados; cada uno apunta a su ejercicio", () => {
  assert.deepEqual(Videos.validate(), []);
  const ids = new Set(items.map((i) => i.ex.id));
  for (const v of physVideos) {
    assert.ok(v.concepts.every((c) => c.id.startsWith("fisica:") && ids.has(c.id.slice(7))), v.id);
    assert.equal(v.check.method, "oembed");
  }
  for (const it of items) {
    const vid = it.ex.physical.video;
    if (vid) {
      assert.ok(Videos.get(vid), it.key + " video inexistente");
      assert.ok(Videos.get(vid).concepts.some((c) => c.id === "fisica:" + it.ex.id), it.key + " el video no está relacionado con el ejercicio");
    }
  }
  // Los videos de preparación física no se listan en Fundamentos.
  assert.ok(physVideos.every((v) => !Videos.VIDEOS.includes(v)));
});

test("Yo-Yo: el cronograma sigue la tabla de referencia (91 tramos, 3640 m) y la versión infantil usa 16 m", async () => {
  const PT = (await import("../js/physical-tests.js")).default;
  const s = PT.yoyoSchedule("ir1");
  assert.equal(s.length, 91);
  assert.equal(s[s.length - 1].cum, 3640);
  assert.equal(s[0].label, "5.1");
  assert.equal(s[0].kmh, 10);
  assert.equal(s[10].cum, 440, "4 tramos a 10-13 km/h y 7 a 13,5-14 km/h hasta 440 m");
  assert.equal(s[11].label, "14.1");
  assert.equal(s[11].kmh, 14.5);
  assert.equal(s[s.length - 1].label, "23.8");
  assert.equal(s[s.length - 1].kmh, 19);
  // 20 m a 10 km/h = 7,2 s; 10 s de recuperación entre tramos
  assert.ok(Math.abs(s[0].legSec - 7.2) < 1e-9);
  assert.ok(Math.abs(s[1].start - (s[0].end + 10)) < 1e-9);
  const c = PT.yoyoSchedule("ir1c");
  assert.equal(c[c.length - 1].cum, 91 * 32);
  assert.equal(c[5].start, s[5].start, "mismos pitidos que el original");
});

test("Yo-Yo: estado y distancia registrada al salir por faltas o por retiro", async () => {
  const PT = (await import("../js/physical-tests.js")).default;
  const s = PT.yoyoSchedule("ir1");
  assert.equal(PT.yoyoStateAt(s, 1).phase, "lead");
  assert.equal(PT.yoyoStateAt(s, s[2].start + 0.5).phase, "ida");
  assert.equal(PT.yoyoStateAt(s, s[2].turn + 0.5).phase, "vuelta");
  assert.equal(PT.yoyoStateAt(s, s[2].end + 0.5).phase, "recuperacion");
  // Segunda falta durante el tramo 3 (índice 2): cuenta hasta el tramo 2 (80 m).
  assert.equal(PT.yoyoResultAt(s, s[2].turn + 0.5, "falta").cum, 80);
  // Retiro durante la recuperación del tramo 3: el tramo 3 cuenta (120 m).
  assert.equal(PT.yoyoResultAt(s, s[2].end + 0.5, "retiro").cum, 120);
  assert.equal(PT.yoyoResultAt(s, s[0].start + 1, "falta").cum, 0);
});

test("tests: mejor intento, historial por jugador y planilla", async () => {
  const PT = (await import("../js/physical-tests.js")).default;
  assert.equal(PT.best([3.41, 3.38, null], "lower"), 3.38);
  assert.equal(PT.best([20, 25], "higher"), 25);
  assert.equal(PT.best([], "higher"), null);
  const sessions = [
    { testKey: "x", testName: "Sprint", date: "2026-03-01", unit: "s", entries: [{ name: "Ana", value: 3.6 }, { name: "Leo", value: 3.4 }] },
    { testKey: "x", testName: "Sprint", date: "2026-06-01", unit: "s", entries: [{ name: "ana", value: 3.5 }] },
    { testKey: "y", testName: "Otro", date: "2026-06-01", entries: [{ name: "Ana", value: 9 }] }
  ];
  const h = PT.history(sessions, "x");
  assert.equal(h.length, 2);
  assert.deepEqual(h[0].results.map((r) => r.value), [3.5, 3.6], "más reciente primero, mismo jugador sin importar mayúsculas");
  assert.match(PT.csv(sessions), /Fecha;Test;Versión;Jugador/);
  assert.deepEqual(PT.namesFromText("Ana\nLeo, ana;  Juan "), ["Ana", "Leo", "Juan"]);
});

test("cada test de la categoría Evaluaciones dice cómo se registra", () => {
  const tests = items.filter((i) => i.ex.physical.category === "evaluacion");
  assert.ok(tests.length >= 10);
  for (const { key, ex, article } of tests) {
    const t = ex.physical.test;
    assert.ok(t && t.kind && t.unit && t.label && ["higher", "lower"].includes(t.better), key);
    for (const r of ex.refs || []) assert.ok(article.sources.some((s) => s.id === r), key + " cita " + r);
  }
  assert.ok(tests.some((i) => i.ex.physical.test.kind === "yoyo" && i.ex.physical.test.version === "ir1"));
  assert.ok(tests.some((i) => i.ex.physical.test.version === "ir1c"));
});
