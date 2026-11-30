import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../js/season-lab-core.js");
const T = require("../js/training-lab-core.js");
const Ex = require("../js/exercises.js");
const Fund = require("../js/fundamentos-catalog.js");
const Tac = require("../js/tactical-catalog.js");
const U15 = require("./fixtures/season-u15.cjs");

const deps = { fund: Fund, tactical: Tac };
const articles = readdirSync(new URL("../js/academy-content/", import.meta.url))
  .filter((f) => f.endsWith(".js") && f !== "desafios.js")
  .map((f) => require("../js/academy-content/" + f));
const items = Ex.collect(articles);

/** Planificación guardada con el módulo anterior (bimestral, sin version). */
function legacyPlan() {
  return {
    id: 1764000000000, nombre: "Plan U13 2026", categoria: "U13", temporada: 2026, metodo_planificacion: "bimestral",
    fecha_inicio: "2026-01-01", fecha_fin: "2026-12-31", usuario_id: "x",
    ciclos: [
      { id: 1764000000001, nombre: "Enero-Febrero", fecha_inicio: "2026-01-01", fecha_fin: "2026-02-28", objetivo_principal: "Dribbling", fundamentos_trabajados: "Crossover", notas: "" },
      { id: 1764000000002, nombre: "Marzo-Abril", fecha_inicio: "2026-03-01", fecha_fin: "2026-04-30", objetivo_principal: "", fundamentos_trabajados: "", notas: "" }
    ]
  };
}

test("fechas: semana desde el lunes, días y años bisiestos", () => {
  assert.equal(S.dow("2027-03-01"), 1);
  assert.equal(S.weekStart("2027-03-07"), "2027-03-01");
  assert.equal(S.addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(S.diffDays("2026-12-30", "2027-01-02"), 3);
  assert.equal(S.isDate("2027-02-29"), false);
});

test("caso U15: sesiones y minutos exactos sobre fechas reales", () => {
  const plan = S.normalizePlan(U15.plan());
  const a = S.computeAvailability(plan);
  const hand = U15.expectedByHand();
  assert.ok(a.ok);
  assert.equal(a.stats.teoricas, hand.theoretical);
  assert.equal(a.stats.disponibles, hand.sessions);
  assert.equal(a.stats.minutos, hand.minutes);
  assert.equal(a.stats.excluidas, hand.theoretical - (hand.sessions - 1));
  assert.equal(a.stats.extra, 1);
  // No es semanas × frecuencia.
  assert.notEqual(a.stats.disponibles, a.stats.semanasCalendario * 3);
  // Un partido no se cuenta como entrenamiento.
  assert.ok(a.stats.partidos > 20);
  assert.equal(a.slots.filter((s) => !s.excluido && s.origen === "recurrente" && s.dow === 6).length, 0);
  // El receso deja semanas sin entrenamiento.
  assert.ok(a.stats.semanasActivas < a.stats.semanasCalendario);
  // El torneo del viernes reemplaza esa sesión.
  const fri = a.slots.find((s) => s.fecha === "2027-08-20");
  assert.equal(fri.excluido.tipo, "partido");
});

test("duraciones distintas por día y cambio de horario puntual", () => {
  const p = S.normalizePlan(U15.plan());
  p.eventos.push({ id: "ch", tipo: "cambio_horario", fecha: "2027-03-08", minutos: 60, hora: "20:00" });
  const a = S.computeAvailability(p);
  const s = a.slots.find((x) => x.fecha === "2027-03-08");
  assert.equal(s.minutos, 60);
  assert.equal(s.hora, "20:00");
  const wed = a.slots.find((x) => x.fecha === "2027-03-10");
  assert.equal(wed.minutos, 75);
});

test("frecuencia distinta por etapa (pretemporada 4, competencia 3) y vista previa del impacto", () => {
  const before = S.normalizePlan(U15.plan());
  const after = S.normalizePlan(U15.plan());
  after.periodos = [{ id: "pre", nombre: "Pretemporada", fecha_inicio: "2027-03-01", fecha_fin: "2027-03-28", dias: [
    { id: "p1", dow: 1, minutos: 90 }, { id: "p2", dow: 2, minutos: 60 }, { id: "p3", dow: 3, minutos: 75 }, { id: "p5", dow: 5, minutos: 90 }
  ] }];
  const A = S.computeAvailability(after);
  const march = A.slots.filter((s) => s.fecha <= "2027-03-28" && !s.excluido && s.origen === "recurrente");
  assert.equal(march.filter((s) => s.dow === 2).length, 4);
  const linked = [{ id: 1, fecha: "2027-03-01", season_ref: { plan_id: before.id, slot: "2027-03-01#lun" } }];
  const d = S.diffAvailability(before, after, linked, "2027-03-15");
  assert.equal(d.agregados.filter((s) => s.dow === 2).length, 4);
  // Los ids del lunes cambian (p1 en lugar de lun): el entrenamiento vinculado figura como afectado, no se borra.
  assert.equal(d.entrenamientosAfectados.length, 1);
  assert.ok(d.pasados > 0);
});

test("temporada que cruza dos años, temporada corta y semana sin entrenamiento", () => {
  const p = S.normalizePlan({ id: 9, version: 2, nombre: "Verano", fecha_inicio: "2026-12-14", fecha_fin: "2027-01-24", disponibilidad: { dias: [{ id: "a", dow: 2, minutos: 60 }, { id: "b", dow: 4, minutos: 60 }] }, eventos: [{ id: "v", tipo: "vacaciones", fecha: "2026-12-21", fecha_fin: "2027-01-03" }] });
  const a = S.computeAvailability(p);
  assert.equal(a.stats.teoricas, 12);
  assert.equal(a.stats.disponibles, 8);
  assert.equal(a.stats.semanasCalendario, 6);
  assert.equal(a.stats.semanasActivas, 4);
  assert.deepEqual(S.weeksOf(p, a).map((w) => w.sesiones), [2, 0, 0, 2, 2, 2]);
});

test("fechas inválidas no se calculan", () => {
  assert.equal(S.computeAvailability({ fecha_inicio: "2027-05-01", fecha_fin: "2027-04-01" }).ok, false);
  const v = S.validatePlan(S.normalizePlan({ version: 2, nombre: "x", fecha_inicio: "2027-05-01", fecha_fin: "2027-04-01" }));
  assert.ok(v.errores.length);
});

test("planificación anterior: se adapta sin inventar datos y conserva ids, fechas y ciclos", () => {
  const raw = legacyPlan();
  const p = S.normalizePlan(raw);
  assert.equal(p.legacy, true);
  assert.equal(p.modelo, "bimestral");
  assert.equal(p.ciclos.length, 2);
  assert.equal(p.ciclos[0].id, 1764000000001);
  assert.equal(p.ciclos[0].foco_anterior, "Dribbling");
  assert.equal(p.ciclos[0].fundamentos_trabajados, "Crossover");
  assert.deepEqual(p.objetivos, []);
  assert.deepEqual(p.diagnostico, {});
  const a = S.computeAvailability(p);
  assert.equal(a.stats.disponibles, 0);
  assert.equal(a.stats.sinPatron, true);
  // El original no se tocó.
  assert.equal(raw.version, undefined);
  const stored = S.toStored(p, "2027-01-01T00:00:00Z");
  assert.equal(stored.version, 2);
  assert.equal(stored.id, raw.id);
  assert.equal(stored.ciclos[0].objetivo_principal, "Dribbling");
  assert.equal(stored.ciclos[0].foco_anterior, undefined);
  assert.equal(stored.legacy, undefined);
});

test("propuestas por modelo: ciclos dentro de la temporada, sin huecos ni superposiciones", () => {
  for (const m of S.MODELS) {
    const p = S.normalizePlan(U15.plan());
    p.modelo = m.id;
    const r = S.proposeStructure(p, { semanasPorCiclo: 5 });
    p.periodos = r.periodos;
    p.ciclos = r.ciclos;
    const v = S.validatePlan(p);
    assert.deepEqual(v.errores, [], m.id + ": " + JSON.stringify(v.errores));
    if (m.id === "personalizado") { assert.equal(r.ciclos.length, 0); continue; }
    assert.ok(r.ciclos.length > 1, m.id);
    const cs = r.ciclos.slice().sort((a, b) => (a.fecha_inicio < b.fecha_inicio ? -1 : 1));
    assert.equal(cs[0].fecha_inicio, p.fecha_inicio, m.id);
    assert.equal(cs[cs.length - 1].fecha_fin, p.fecha_fin, m.id);
    for (let i = 1; i < cs.length; i++) assert.equal(cs[i].fecha_inicio, S.addDays(cs[i - 1].fecha_fin, 1), m.id);
  }
});

test("tradicional usa el inicio y fin reales de la competencia; multicíclico corta en el receso", () => {
  const p = S.normalizePlan(U15.plan());
  p.modelo = "tradicional";
  const r = S.proposeStructure(p);
  assert.equal(r.periodos[1].fecha_inicio, "2027-04-10");
  p.modelo = "multiciclico";
  const m = S.proposeStructure(p);
  assert.deepEqual(m.periodos.map((x) => x.nombre), ["Apertura", "Receso", "Clausura"]);
  assert.equal(m.periodos[0].fecha_fin, "2027-07-11");
  assert.equal(m.periodos[2].fecha_inicio, "2027-07-24");
});

test("microciclos de un ciclo, numerados y con sesiones y minutos reales", () => {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [{ id: "c1", nombre: "Creación de ventajas", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-04" }];
  const a = S.computeAvailability(p);
  const ms = S.microcycles(p, p.ciclos[0], a);
  assert.equal(ms.length, 5);
  assert.equal(ms[0].sesiones, 3);
  assert.equal(ms[0].minutos, 255);
  // semana del feriado 24/3: 2 sesiones; semana del 15/3 con la sesión extra del 20/3: 4
  assert.equal(ms[2].sesiones, 4);
  assert.equal(ms[3].sesiones, 2);
  assert.equal(S.rangeStats(a, "2027-03-01", "2027-04-04").sesiones, ms.reduce((t, m) => t + m.sesiones, 0));
});

test("validaciones: estructurales vs. metodológicas", () => {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [
    { id: "a", nombre: "A", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-10", presupuesto: { "tecnica-ind": 99999 } },
    { id: "b", nombre: "B", fecha_inicio: "2027-04-01", fecha_fin: "2027-12-31", objetivo_ids: ["nope"] }
  ];
  p.disponibilidad.dias.push({ id: "dup", dow: 1, hora: "18:30", minutos: 90 });
  const v = S.validatePlan(p, { avail: S.computeAvailability(p), trainings: [{ id: 5, nombre: "Suelto", fecha: "2028-01-01", season_ref: { plan_id: p.id, ciclo_id: "zzz" } }] });
  const err = v.errores.map((e) => e.msg).join(" | ");
  const warn = v.avisos.map((e) => e.msg).join(" | ");
  assert.match(err, /fuera de la temporada/);
  assert.match(err, /objetivo que ya no existe/);
  assert.match(err, /dos entrenamientos el lunes/);
  assert.match(warn, /se superponen/);
  assert.match(warn, /asignaste 99999 min/);
  assert.match(warn, /ciclo que ya no existe/);
});

test("matriz anual: filas del catálogo real (8 áreas y todas sus subáreas) y celdas por ciclo, mes y semana", () => {
  const rows = S.contentRows(deps);
  const areas = rows.filter((r) => r.group === "fund" && r.level === 1);
  assert.equal(areas.length, 8);
  const subs = rows.filter((r) => r.group === "fund" && r.level === 2).length;
  assert.equal(subs, Fund.AREAS.reduce((t, a) => t + a.subs.length, 0));
  assert.ok(rows.some((r) => r.ref === "tl:spacing"));
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [
    { id: "c1", nombre: "Dominio", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-04", contenidos: [{ ref: "fund:dominio-balon/direccion", prioridad: "principal", fase: "introduccion" }, { ref: "concept:crossover", prioridad: "secundario", fase: "desarrollo" }] },
    { id: "c2", nombre: "Ventajas", fecha_inicio: "2027-04-05", fecha_fin: "2027-05-09", contenidos: [{ ref: "fund:dominio-balon/direccion", prioridad: "mantenimiento", fase: "consolidacion" }, { ref: "tl:ventajas", prioridad: "principal", fase: "desarrollo" }] }
  ];
  const m = S.buildMatrix(p, deps, { by: "ciclos" });
  assert.equal(m.cells["fund:dominio-balon/direccion|c1"].fase, "introduccion");
  assert.equal(m.cells["fund:dominio-balon/direccion|c2"].fase, "consolidacion");
  assert.ok(m.cells["fund:dominio-balon|c1"].inherited);
  assert.equal(m.cells["tl:ventajas|c2"].prioridad, "principal");
  const byMonth = S.buildMatrix(p, deps, { by: "meses" });
  assert.equal(byMonth.cols.length, 9);
  assert.equal(byMonth.cells["tl:ventajas|2027-04"].fase, "desarrollo");
  const byWeek = S.buildMatrix(p, deps, { by: "semanas" });
  assert.ok(byWeek.cells["fund:dominio-balon/direccion|2027-03-01"]);
  // Espiral: el mismo contenido vuelve con otra fase.
  const sp = S.spiral(p, "fund:dominio-balon/direccion", deps);
  assert.deepEqual(sp.map((x) => x.fase), ["introduccion", "consolidacion"]);
});

test("ejercicios recomendados: reales, del catálogo canónico y filtrables por condiciones", () => {
  const c = { id: "c", contenidos: [{ ref: "fund:finalizaciones", prioridad: "principal" }, { ref: "tl:ventajas", prioridad: "secundario" }] };
  const rec = S.recommendExercises(c, items, Ex, deps, {});
  assert.ok(rec.length > 5);
  rec.forEach((r) => assert.ok(Ex.find(articles, r.item.key), r.item.key));
  assert.equal(new Set(rec.map((r) => r.item.key)).size, rec.length);
  assert.equal(rec[0].prioridad, "principal");
  const few = S.recommendExercises(c, items, Ex, deps, { jugadores: 2 });
  assert.ok(few.length <= rec.length);
});

test("Training Lab: crear desde un espacio, vínculo estable, sin duplicar al regenerar", () => {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [{ id: "c1", nombre: "Dominio", foco: "Dominio del balón", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-04", contenidos: [{ ref: "fund:dominio-balon", prioridad: "principal" }] }];
  p.semanas = { "2027-03-01": { foco: "Control y coordinación", objetivos: "Proteger el balón" } };
  const a = S.computeAvailability(p);
  const slot = a.slots.find((s) => s.fecha === "2027-03-03");
  const seed = S.trainingSeed(p, slot, p.ciclos[0], deps);
  assert.equal(seed.data.fecha, "2027-03-03");
  assert.equal(seed.data.duracion_objetivo, 75);
  assert.equal(seed.data.hora, "18:30");
  assert.equal(seed.data.objetivo, "Control y coordinación");
  assert.equal(seed.data.condiciones.jugadores, 12);
  assert.equal(seed.data.condiciones.espacio, "half");
  const t = T.newTraining(seed.data, { newId: 777, now: "2027-01-01T00:00:00Z" });
  Object.assign(t, { ciclo_id: seed.extra.ciclo_id, season_ref: seed.extra.season_ref });
  assert.equal(t.duracion_objetivo, 75);
  assert.equal(t.season_ref.slot, slot.id);
  const map = S.mapTrainingsToSlots(p, a, [t]);
  assert.equal(map.bySlot[slot.id].id, 777);
  const week = a.slots.filter((s) => s.semana === "2027-03-01");
  const pre = S.bulkPreview(week, map);
  assert.equal(pre.crear.length, 2);
  assert.equal(pre.saltear[0].motivo, "Ya tiene entrenamiento");
  // Si en Training Lab cambian la fecha, sigue vinculado (por id) y se ubica en el espacio libre de ese día.
  const moved = Object.assign({}, t, { fecha: "2027-03-05" });
  const map2 = S.mapTrainingsToSlots(p, a, [moved]);
  assert.equal(map2.bySlot["2027-03-05#vie"].id, 777);
  // A un día sin espacio: queda "fuera de los espacios", no se pierde.
  const map3 = S.mapTrainingsToSlots(p, a, [Object.assign({}, t, { fecha: "2027-03-06" })]);
  assert.equal(map3.unplaced.length, 1);
});

test("quitar un ciclo nunca borra entrenamientos: los informa para desvincular", () => {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [{ id: "c1", nombre: "A", fecha_inicio: "2027-03-01", fecha_fin: "2027-03-31" }];
  p.objetivos = [{ id: "o1", nombre: "x", ciclos: ["c1"] }];
  const t = { id: 1, nombre: "Lunes", bloques: [{ id: 2 }], season_ref: { plan_id: p.id, ciclo_id: "c1" }, ciclo_id: "c1" };
  const r = S.removeCycle(p, "c1", [t]);
  assert.equal(r.plan.ciclos.length, 0);
  assert.deepEqual(r.plan.objetivos[0].ciclos, []);
  assert.equal(r.entrenamientos.length, 1);
  const u = S.unlinkTraining(t);
  assert.equal(u.season_ref, undefined);
  assert.equal(u.ciclo_id, null);
  assert.equal(u.bloques.length, 1);
});

test("Training Lab: copias y plantillas no heredan el vínculo con la temporada", () => {
  const t = T.newTraining({ nombre: "x", fecha: "2027-03-01" }, { newId: 1 });
  t.season_ref = { plan_id: 5, slot: "2027-03-01#lun" };
  t.ciclo_id = 9;
  const d = T.duplicateTraining(t, { newId: 2, fecha: "2027-03-03" });
  assert.equal(d.season_ref, undefined);
  const tpl = T.templateFromTraining(t, { newId: 3 });
  assert.equal(tpl.season_ref, undefined);
});

test("presupuesto de tiempo: restante, porcentajes y exceso", () => {
  const b = S.budgetSummary({ presupuesto: { "tecnica-ind": 600, "juego-reducido": 300 } }, 1200);
  assert.equal(b.asignado, 900);
  assert.equal(b.restante, 300);
  assert.equal(b.rows[0].pct, 50);
  assert.equal(S.pctToMinutes(25, 1200), 300);
  assert.equal(S.budgetSummary({ presupuesto: { fisica: 2000 } }, 1200).excedido, true);
});

test("dónde estamos: ciclo actual, siguiente y próximas competencias", () => {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [{ id: "a", nombre: "A", fecha_inicio: "2027-03-01", fecha_fin: "2027-04-04" }, { id: "b", nombre: "B", fecha_inicio: "2027-04-05", fecha_fin: "2027-05-09" }];
  const n = S.nowInfo(p, S.computeAvailability(p), "2027-04-01");
  assert.equal(n.estado, "durante");
  assert.equal(n.actual.id, "a");
  assert.equal(n.siguiente.id, "b");
  assert.equal(n.competencias[0].fecha, "2027-04-10");
  assert.equal(n.semana, 5);
});

test("los modelos declaran qué tan respaldados están y no se presentan como iguales", () => {
  const ev = new Set(S.MODELS.map((m) => m.evidencia));
  assert.ok(ev.size >= 3);
  S.MODELS.forEach((m) => {
    assert.ok(m.consiste && m.util && m.ventajas.length && m.limitaciones.length && m.ejemplo, m.id);
    m.fuentes.forEach((f) => assert.ok(S.SOURCES[f], f));
  });
  // Las fuentes que no se pudieron leer quedan marcadas como pendientes.
  assert.equal(S.SOURCES.usab.pendiente, true);
});

test("compatibilidad de ejercicios con condiciones del equipo U15 no se cuelga (adaptaciones incompatibles entre sí)", () => {
  const items = Ex.collect(articles);
  assert.ok(items.length > 100);
  const cond = { players: 12, court: "half", hoops: 1, materials: ["conos", "balones"] };
  let alternativas = 0;
  for (const it of items) {
    const r = Ex.checkCompatibility(it.ex, cond, null);
    assert.equal(typeof r.ok, "boolean");
    alternativas += r.alternatives.length;
    for (const ad of it.ex.adaptations || []) Ex.checkCompatibility(it.ex, { players: 1, court: "half", hoops: 0, materials: [] }, ad.id);
  }
  assert.ok(alternativas >= 0);
});
