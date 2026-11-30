import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../js/season-lab-core.js");
const T = require("../js/training-lab-core.js");
const U15 = require("./fixtures/season-u15.cjs");

function u15() {
  const p = S.normalizePlan(U15.plan());
  p.ciclos = [
    { id: "c1", nombre: "Dominio", fecha_inicio: "2027-03-01", fecha_fin: "2027-03-28", intensidad: 5 },
    { id: "c2", nombre: "Pase", fecha_inicio: "2027-03-29", fecha_fin: "2027-04-25" }
  ];
  return p;
}
function linked(p, a, fecha, extra) {
  const slot = a.slots.find((s) => s.fecha === fecha && !s.excluido);
  const cyc = p.ciclos.find((x) => S.inRange(fecha, x.fecha_inicio, x.fecha_fin));
  const seed = S.trainingSeed(p, slot, cyc, {});
  const t = T.newTraining(seed.data, { newId: Number(fecha.replace(/-/g, "")), now: "2027-01-01T00:00:00Z" });
  return Object.assign(t, { ciclo_id: seed.extra.ciclo_id, season_ref: seed.extra.season_ref }, extra || {});
}

test("session-RPE: minutos reales × RPE, solo con ambos datos y sin estimar", () => {
  const base = { id: 1, estado: "realizado", bloques: [] };
  assert.equal(T.sessionLoad({ ...base, evaluacion: { duracion_real_min: 90, rpe_sesion: 6, rpe_fuente: "jugadores" } }).ua, 540);
  assert.equal(T.sessionLoad({ ...base, evaluacion: { duracion_real_min: 87, rpe_sesion: 4 } }).ua, 348);
  assert.equal(T.sessionLoad({ ...base, evaluacion: { duracion_real_min: 90 } }), null, "sin RPE no hay carga");
  assert.equal(T.sessionLoad({ ...base, duracion_objetivo: 90, evaluacion: { rpe_sesion: 6 } }), null, "no usa la duración planificada");
  assert.equal(T.sessionLoad({ ...base, estado: "cancelado", evaluacion: { duracion_real_min: 90, rpe_sesion: 6 } }), null);
  assert.equal(T.rpeValue(""), null);
  assert.equal(T.rpeValue("0"), 0, "cero es un valor válido");
  assert.equal(T.rpeValue("6,3"), 6.5);
  assert.equal(T.rpeValue(11), null);
  // La evaluación guarda la fuente y no inventa un RPE si no se cargó.
  const t = T.newTraining({ nombre: "x", fecha: "2027-03-01", objetivo_principal: "Pase" }, { newId: 5, now: "2027-01-01T00:00:00Z" });
  const ev = T.buildEvaluation(t, { duracion_real_min: 80, rpe_sesion: "7", rpe_fuente: "entrenador" }, Date.parse("2027-03-01T20:00:00Z"));
  assert.equal(ev.rpe_sesion, 7);
  assert.equal(ev.rpe_fuente, "entrenador");
  const ev2 = T.buildEvaluation(t, { duracion_real_min: 80 }, Date.parse("2027-03-01T20:00:00Z"));
  assert.equal(ev2.rpe_sesion, null);
  assert.equal(ev2.rpe_fuente, null);
});

test("intensidad prevista: la semana manda, si no el ciclo, si no ninguna", () => {
  let p = u15();
  assert.deepEqual(S.plannedIntensity(p, "2027-03-01", "2027-03-01"), { valor: 5, origen: "ciclo", ciclo: "c1" });
  assert.equal(S.plannedIntensity(p, "2027-03-29", "2027-03-29").valor, null);
  p = S.setIntensity(p, "semana", "2027-03-08", 7);
  assert.equal(S.plannedIntensity(p, "2027-03-08", "2027-03-08").origen, "semana");
  assert.equal(S.plannedIntensity(p, "2027-03-08", "2027-03-08").valor, 7);
  p = S.setIntensity(p, "semana", "2027-03-08", "");
  assert.equal(S.plannedIntensity(p, "2027-03-08", "2027-03-08").valor, 5);
  p = S.setIntensity(p, "ciclo", "c1", null);
  assert.equal(p.ciclos[0].intensidad, undefined);
});

test("informe de carga: volumen igual al motor, carga prevista y registrada separadas por fuente", () => {
  const p = u15();
  const a = S.computeAvailability(p);
  const t1 = linked(p, a, "2027-03-01", { estado: "realizado", evaluacion: { duracion_real_min: 80, rpe_sesion: 6, rpe_fuente: "jugadores" } });
  const t2 = linked(p, a, "2027-03-03", { estado: "realizado", evaluacion: { duracion_real_min: 70, rpe_sesion: 4, rpe_fuente: "entrenador" } });
  const t3 = linked(p, a, "2027-03-05", { estado: "realizado" }); // sin evaluación: cuenta como realizada, sin carga
  const r = S.loadReport(p, a, [t1, t2, t3], { TL: T });
  assert.ok(r.ok);
  assert.equal(r.totales.sesiones, a.stats.disponibles);
  assert.equal(r.totales.minutosPrevistos, a.stats.minutos);
  const w1 = r.semanas[0];
  assert.equal(w1.intensidad, 5);
  assert.equal(w1.cargaPrevista, w1.minutosPrevistos * 5);
  assert.equal(w1.realizadas, 3);
  assert.equal(w1.minutosReales, 150);
  assert.equal(w1.cargaJugadores, 480);
  assert.equal(w1.cargaEntrenador, 280);
  const w5 = r.semanas.find((w) => w.inicio === "2027-03-29");
  assert.equal(w5.cargaPrevista, null, "sin intensidad cargada no hay carga prevista");
  assert.equal(w5.cargaJugadores, null);
  // Los meses suman lo mismo que las semanas
  assert.equal(r.meses.reduce((s, m) => s + m.minutosPrevistos, 0), a.stats.minutos);
  assert.equal(r.meses[0].cargaJugadores, 480);
  // Días de descanso: lunes, miércoles y viernes de entrenamiento + partidos de los sábados
  assert.ok(r.semanas.every((w) => w.descanso >= 0 && w.descanso <= w.dias));
});

test("avisos organizativos: cambios grandes de minutos, semanas sin descanso y competencias seguidas", () => {
  const p = u15();
  p.disponibilidad.dias = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ id: "d" + d, dow: d, hora: "18:00", minutos: 60 }));
  p.eventos = [{ id: "r1", tipo: "receso", fecha: "2027-03-17", fecha_fin: "2027-03-19", confirmado: true }, { id: "m1", tipo: "partido", fecha: "2027-04-03", confirmado: true }, { id: "m2", tipo: "partido", fecha: "2027-04-04", confirmado: true }];
  const a = S.computeAvailability(p);
  const r = S.loadReport(p, a, [], { TL: T });
  assert.ok(r.avisos.some((x) => x.tipo === "descanso" && x.semana === "2027-03-01"));
  const ch = r.avisos.find((x) => x.tipo === "cambio" && x.semana === "2027-03-15");
  assert.ok(ch, "baja de 420 a 240 minutos (-43 %)");
  assert.equal(r.semanas.find((w) => w.id === "2027-03-15").cambioMinutos, -43);
  assert.ok(r.avisos.some((x) => x.tipo === "competencias"));
  assert.ok(r.avisos.every((x) => !/lesi/i.test(x.texto)), "ningún aviso habla de lesiones");
  assert.equal(S.loadReport({ fecha_inicio: "x" }, { ok: false }, []).ok, false);
});
