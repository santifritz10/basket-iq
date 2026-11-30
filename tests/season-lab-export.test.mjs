import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../js/season-lab-core.js");
const X = require("../js/season-lab-export.js");
const T = require("../js/training-lab-core.js");
const Fund = require("../js/fundamentos-catalog.js");
const Tac = require("../js/tactical-catalog.js");
const U15 = require("./fixtures/season-u15.cjs");

const deps = { fund: Fund, tactical: Tac };

function u15() {
  const p = S.normalizePlan(U15.plan());
  p.objetivos = [{ id: "o1", nombre: "Reconocer ventajas", dimension: "tactico", estado: "en_progreso", indicadores: ["Ataca closeouts"] }];
  p.ciclos = [
    { id: "c1", nombre: "Dominio", fecha_inicio: "2027-03-01", fecha_fin: "2027-03-28", color: "#ff8b2b", contenidos: [{ ref: "fund:dominio-balon", prioridad: "principal", fase: "D" }, { ref: "fund:pase", prioridad: "secundario" }], objetivo_ids: ["o1"] },
    { id: "c2", nombre: "Pase; recepción", fecha_inicio: "2027-03-29", fecha_fin: "2027-04-25", contenidos: [{ ref: "fund:pase", prioridad: "principal" }] }
  ];
  return p;
}
function linked(p, a, fecha, ciclo, extra) {
  const slot = a.slots.find((s) => s.fecha === fecha && !s.excluido);
  const seed = S.trainingSeed(p, slot, ciclo, deps);
  const t = T.newTraining(seed.data, { newId: Number(fecha.replace(/-/g, "")), now: "2027-01-01T00:00:00Z" });
  Object.assign(t, { ciclo_id: seed.extra.ciclo_id, season_ref: seed.extra.season_ref, nombre: "Sesión " + fecha }, extra || {});
  return t;
}
function parseCsv(text) {
  assert.ok(text.startsWith("﻿"), "lleva BOM para Excel");
  return text.slice(1).trim().split("\r\n");
}

test("CSV de sesiones: una fila por espacio, con los mismos totales que el motor", () => {
  const p = u15();
  const a = S.computeAvailability(p);
  const t = linked(p, a, "2027-03-01", p.ciclos[0], { estado: "realizado", evaluacion: { duracion_real_min: 80, objetivos: [] } });
  const rows = X.sessionRows(p, a, [t], { deps, TL: T });
  assert.equal(rows.length, a.slots.length);
  assert.equal(rows.filter((r) => r.disponible).length, a.stats.disponibles);
  assert.equal(rows.filter((r) => r.disponible).reduce((s, r) => s + r.minutos, 0), a.stats.minutos);
  const first = rows.find((r) => r.fecha === "2027-03-01");
  assert.equal(first.ciclo, "Dominio");
  assert.equal(first.entrenamiento, "Sesión 2027-03-01");
  assert.equal(first.estado, "Realizado");
  assert.equal(first.minutosReales, 80);
  const recess = rows.find((r) => r.fecha === U15.RECESO[0] && !r.disponible);
  assert.ok(recess && recess.motivo, "los espacios excluidos llevan el motivo");

  const lines = parseCsv(X.sessionsCsv(p, a, [t], { deps, TL: T }));
  assert.equal(lines.length, a.slots.length + 1);
  assert.match(lines[0], /^Fecha;Día;Hora;Minutos;/);
  assert.match(lines[1], /^2027-03-01;Lunes;/);
  // Filtrado por ciclo y desde una fecha
  const c1 = X.sessionRows(p, a, [], { ciclo: "c1", incluirExcluidos: false });
  assert.equal(c1.length, S.rangeStats(a, "2027-03-01", "2027-03-28").sesiones);
  assert.ok(X.sessionRows(p, a, [], { desde: "2027-11-01" }).every((r) => r.fecha >= "2027-11-01"));
});

test("CSV: escapa punto y coma, comillas y fórmulas", () => {
  const csv = X.toCsv(["a", "b", "c"], [["Pase; recepción", 'Dijo "ya"', "=HYPERLINK(1)"], [-3, "-", "@x"]]);
  const lines = parseCsv(csv);
  assert.equal(lines[1], '"Pase; recepción";"Dijo ""ya""";\'=HYPERLINK(1)');
  assert.equal(lines[2], "-3;'-;'@x");
});

test("CSV de ciclos: previstas y realizadas del balance, contenidos y objetivos con nombre", () => {
  const p = u15();
  const a = S.computeAvailability(p);
  const t = linked(p, a, "2027-03-01", p.ciclos[0], { estado: "realizado" });
  const lines = parseCsv(X.cyclesCsv(p, a, [t], { deps, TL: T, today: "2027-05-01" }));
  assert.equal(lines.length, 3);
  const c1 = lines[1].split(";");
  const rep = S.cycleReport(p, p.ciclos[0], a, [t], { deps, TL: T, today: "2027-05-01" });
  assert.equal(c1[0], "Dominio");
  assert.equal(c1[5], String(rep.previstas));
  assert.equal(c1[14], "1");
  assert.equal(c1[9], S.refLabel("fund:dominio-balon", deps));
  assert.equal(c1[11], "Reconocer ventajas");
  assert.match(lines[2], /^"Pase; recepción";/);
});

test("ICS: sesiones con hora real, partidos, recesos de varios días y líneas de 75 bytes", () => {
  const p = u15();
  const a = S.computeAvailability(p);
  const t = linked(p, a, "2027-03-03", p.ciclos[0], { estado: "cancelado" });
  const r = X.toIcs(p, a, [t], { deps, now: "2027-02-01T12:00:00Z" });
  const ics = r.ics;
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.equal(r.sesiones, a.stats.disponibles - 1, "la sesión cancelada no va al calendario");
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, r.sesiones + r.eventos);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, (ics.match(/END:VEVENT/g) || []).length);
  const monday = p.disponibilidad.dias.find((d) => d.dow === 1);
  const end = (+monday.hora.slice(0, 2)) * 60 + (+monday.hora.slice(3)) + monday.minutos;
  const hh = String(Math.floor(end / 60)).padStart(2, "0"), mm = String(end % 60).padStart(2, "0");
  assert.ok(ics.includes("DTSTART:20270301T" + monday.hora.replace(":", "") + "00\r\nDTEND:20270301T" + hh + mm + "00"));
  assert.ok(!ics.includes("DTSTART:20270303T"), "no exporta la sesión cancelada");
  assert.ok(ics.includes("DTSTAMP:20270201T120000Z"));
  assert.ok(ics.includes("SUMMARY:Partido oficial: Fecha 1"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270712\r\nDTEND;VALUE=DATE:20270724"), "receso de varios días como evento de día completo");
  assert.ok(ics.includes("Pase\\; recepción"), "escapa el punto y coma");
  ics.split("\r\n").forEach((l) => assert.ok(Buffer.byteLength(l, "utf8") <= 75, "línea larga: " + l));
  // Opciones: solo partidos, desde una fecha
  const only = X.toIcs(p, a, [], { sesiones: false, otros: false, desde: "2027-10-01" });
  assert.equal(only.sesiones, 0);
  assert.ok(only.eventos > 0 && !only.ics.includes("VALUE=DATE:20270712"));
  // UID estables: la misma temporada exportada dos veces se actualiza en vez de duplicarse
  const again = X.toIcs(p, a, [t], { deps, now: "2027-03-01T00:00:00Z" });
  assert.deepEqual(again.ics.match(/UID:[^\r]+/g), ics.match(/UID:[^\r]+/g));
});

test("ICS: plegado sin partir caracteres", () => {
  const line = "DESCRIPTION:" + "ñ".repeat(80);
  const folded = X.fold(line);
  folded.split("\r\n").forEach((l) => assert.ok(Buffer.byteLength(l, "utf8") <= 75));
  assert.equal(folded.split("\r\n").map((l, i) => (i ? l.slice(1) : l)).join(""), line);
});

test("documento: incluye lo elegido, sin datos de jugadores, y el de un ciclo solo trae ese ciclo", () => {
  const p = u15();
  p.diagnostico = { "dominio-balon": { estado: "inicial", nota: "NOTA-PRIVADA" } };
  const a = S.computeAvailability(p);
  const t = linked(p, a, "2027-03-01", p.ciclos[0], { estado: "realizado" });
  const p2 = S.applyCycleEvaluation(p, "c1", { fecha: "2027-03-28", decision: "consolidar", contenidos: { "fund:dominio-balon": "desarrollo" }, objetivos: { o1: "parcial" }, logros: "Mejor protección" });
  const html = X.documentHtml(p2, a, [t], { deps, TL: T, today: "2027-05-01", preview: true, now: "2027-05-01T10:00:00Z" });
  assert.match(html, /<h1>U15 · Temporada 2027 \(prueba\)<\/h1>/);
  assert.ok(html.includes("Reconocer ventajas"));
  assert.ok(html.includes("Planificado vs realizado"));
  assert.ok(html.includes("Consolidar antes de avanzar"));
  assert.ok(html.includes("Mejor protección"));
  assert.ok(html.includes(String(a.stats.disponibles)));
  assert.ok(!html.includes("NOTA-PRIVADA"), "no incluye el diagnóstico");
  assert.ok(!html.includes("window.print();});"), "la vista previa no abre la impresión sola");
  assert.ok(!html.includes("Calendario de sesiones"), "el calendario de sesiones es opcional");
  const withCal = X.documentHtml(p2, a, [t], { deps, incluir: { sesiones: true, balance: false, objetivos: false } });
  assert.ok(withCal.includes("Calendario de sesiones") && !withCal.includes("Planificado vs realizado") && !withCal.includes("Objetivos de la temporada"));
  assert.ok(withCal.includes("window.print"));
  const cyc = X.documentHtml(p2, a, [t], { deps, ciclo: "c2", preview: true });
  assert.match(cyc, /<h1>Pase; recepción<\/h1>/);
  assert.ok(!cyc.includes(">Dominio<"));
  // Escapa el HTML que escribe el entrenador
  const evil = u15(); evil.nombre = "<img src=x onerror=alert(1)>";
  assert.ok(!X.documentHtml(evil, a, [], { deps }).includes("<img src=x"));
});

test("nombre de archivo seguro", () => {
  assert.equal(X.fileName("U15 · Temporada 2027 (prueba)", "csv"), "u15-temporada-2027-prueba.csv");
  assert.equal(X.fileName("", "ics"), "temporada.ics");
});
