import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../js/training-lab-core.js");
const P = require("../js/training-pdf.js");
const Ex = require("../js/exercises.js");

// Actividad de la Academia tal como la guarda exercises.js · buildBlock.
const academyText = [
  "OBJETIVO PRINCIPAL", "Pasar y recibir en movimiento", "",
  "ORGANIZACIÓN", "Dos filas en media cancha", "",
  "CONSIGNAS", "• Pedir la pelota con la mano", "• Pase al pecho tenso", "• Mirar antes de recibir", "• Pie de pivote firme", "",
  "VARIANTES", "• Con defensor pasivo", "",
  "OBSERVACIONES", "Ojo con Juan", "",
  "Fuente: Basket Lab · Pase › Pase en movimiento. Propuesta propia."
].join("\n");

function training() {
  return {
    id: 1, nombre: "Martes U15", fecha: "2026-12-01", hora: "18:30", categoria: "U15", duracion_objetivo: 90,
    objetivos: { principal: "Mejorar el pase", secundarios: ["Defensa del balón"] },
    notas_generales: "Llevar pecheras",
    condiciones: { jugadores: 12, espacio: "half", aros: 1, materiales: ["Conos"], balones: 6 },
    bloques: [
      { id: 11, tipo_bloque: "calentamiento", titulo: "Movilidad", descripcion: "Trote y movilidad articular\nen parejas", duracion_minutos: 10, orden: 0 },
      { id: 12, tipo_bloque: "fundamentos", titulo: "Pase en movimiento", descripcion: academyText, duracion_minutos: 20, orden: 1, observaciones: "Corregir la recepción",
        academy_ref: { article_id: "pase", exercise_id: "e1", exercise_key: "pase:e1", board_id: "b1", variant_label: "Variante: con defensor" } },
      { id: 13, tipo_bloque: "pausa", titulo: "Hidratación", duracion_minutos: 5, orden: 2 }
    ]
  };
}

const exercise = { ex: { errors: ["Recibe parado"], corrections: ["Pedir que vaya a la pelota"], evaluation: ["8 de 10 pases sin pérdida"] } };
const env = {
  Core: C,
  fmtDate: (d) => d,
  describeConditions: Ex.describeConditions,
  exerciseFor: (b) => (b.academy_ref ? exercise : null),
  topicOf: (b) => (b.academy_ref ? "Pase" : null),
  boardFrames: (b) => (b.academy_ref ? { title: "Pizarra pase", total: 6, frames: [{ n: 1, src: "data:image/png;base64,AAA", name: "Inicio", note: "" }, { n: 6, src: "data:image/png;base64,BBB", name: "Final", note: "" }], phases: [{ name: "Inicio" }, { name: "Final" }] } : null),
  playsHtml: () => ""
};

test("descarga: el texto guardado de la Academia se separa en partes; el de un registro anterior queda igual", () => {
  const s = P.parseSnapshot(academyText);
  assert.equal(s.estructurado, true);
  assert.deepEqual(s.consignas, ["Pedir la pelota con la mano", "Pase al pecho tenso", "Mirar antes de recibir", "Pie de pivote firme"]);
  assert.match(s.fuente, /^Fuente: Basket Lab/);
  const old = P.parseSnapshot("Trote\nmovilidad");
  assert.equal(old.estructurado, false);
  assert.deepEqual(old.texto, ["Trote\nmovilidad"]);
});

test("descarga: formato completo con todas las opciones", () => {
  const html = P.build(training(), { formato: "completo" }, env);
  for (const s of ["Con todo el detalle", "Martes U15", "Mejorar el pase", "Organización", "Dos filas en media cancha", "Con defensor pasivo", "Errores frecuentes y cómo intervenir", "Recibe parado", "Corregir la recepción", "Ojo con Juan", "Pizarra pase", "Llevar pecheras", "Hidratación", "Variante: con defensor", "Trote y movilidad articular", "12 jugadores", "6 balones", "Página"]) {
    assert.ok(html.includes(s), "falta: " + s);
  }
  // Muestra 2 de 6 pasos y la secuencia completa en texto.
  assert.ok(html.includes("se muestran 2"));
});

test("descarga: la práctica trae solo nombre, tiempo, explicación y pizarras", () => {
  const t = training();
  t.bloques[1].descripcion = academyText.replace("CONSIGNAS", "DESARROLLO\nPasar y correr a la otra fila\n\nMATERIALES\nDos balones\n\nCONSIGNAS");
  const html = P.build(t, {}, env);
  for (const s of ["Pase en movimiento", "20 min", "Pasar y correr a la otra fila", "base64,AAA", "base64,BBB", "2. Final", "Trote y movilidad articular", "Hidratación"]) assert.ok(html.includes(s), "falta: " + s);
  for (const s of ["Pasar y recibir en movimiento", "Mejorar el pase", "Dos balones", "Pie de pivote firme", "Con defensor pasivo", "Recibe parado", "Ojo con Juan", "Corregir la recepción", "Llevar pecheras", "Fuente: Basket Lab", "Dos filas en media cancha"]) assert.ok(!html.includes(s), "sobra: " + s);
  // Sin pizarra, la organización se suma a la explicación.
  assert.ok(P.build(t, { incluir: { pizarras: false } }, env).includes("Dos filas en media cancha"));
});

test("descarga: las opciones apagadas sacan su contenido de verdad", () => {
  const html = P.build(training(), { formato: "completo", incluir: { pizarras: false, correcciones: false, variantes: false, observaciones: false } }, env);
  for (const s of ["Pizarra pase", "Recibe parado", "Con defensor pasivo", "Corregir la recepción", "Ojo con Juan", "Llevar pecheras"]) {
    assert.ok(!html.includes(s), "no debería estar: " + s);
  }
  // La variante elegida y las consignas salen siempre.
  assert.ok(html.includes("Variante: con defensor"));
  assert.ok(html.includes("Pase al pecho tenso"));
});

test("descarga: resumen de cancha con horarios y hasta 3 consignas principales", () => {
  const html = P.build(training(), { formato: "resumen" }, env);
  assert.ok(html.includes("Resumen de cancha"));
  assert.ok(html.includes("00:10–00:30"));
  assert.ok(html.includes("Mirar antes de recibir"));
  assert.ok(!html.includes("Pie de pivote firme"));
  assert.ok(!html.includes("Pizarra pase"));
  assert.ok(!html.includes("data:image/png;base64,AAA"), "sin pizarras por defecto");
  const withBoards = P.build(training(), { formato: "resumen", incluir: { pizarras: true } }, env);
  assert.ok(withBoards.includes("data:image/png;base64,AAA"));
});

test("descarga: el informe no inventa evaluación ni duración real", () => {
  const html = P.build(training(), { formato: "informe" }, env);
  assert.ok(html.includes("Informe técnico"));
  assert.ok(html.includes("Pendiente: todavía no hay una evaluación registrada"));
  assert.ok(html.includes("Sin registrar. Este documento muestra la duración planificada (35 min)"));
  assert.ok(html.includes("Distribución metodológica"));
  assert.ok(html.includes("Pase"));
  // 20 de 35 min son de la Academia, 10 propios, 5 de pausa.
  assert.ok(html.includes("Ejercicios de la Academia: <strong>20 min</strong>"));
  assert.ok(html.includes("Actividades propias: <strong>10 min</strong>"));
});

test("descarga: opciones por formato y valores por defecto", () => {
  assert.deepEqual(Object.keys(P.FORMAT_OPTIONS.resumen).sort(), ["observaciones", "pizarras"]);
  assert.equal(P.resolveOptions("completo", {}).analisis, false);
  assert.equal(P.resolveOptions("informe", {}).analisis, true);
  assert.equal(P.resolveOptions("completo", { pizarras: false }).pizarras, false);
  // Un formato desconocido (o ninguno) cae en el principal, que es el corto.
  assert.ok(P.build(training(), { formato: "x" }, env).includes('class="fmt-practica"'));
});

test("descarga: entrenamiento anterior sin secciones ni Core igual se arma", () => {
  const t = { id: 2, nombre: "Viejo", fecha: "2025-05-01", bloques: [{ id: 1, tipo_bloque: "ejercicio", titulo: "Tiro", descripcion: "Tiro libre", duracion_minutos: 15, orden: 0 }] };
  const html = P.build(t, {}, {});
  assert.ok(html.includes("Tiro libre"));
  assert.ok(html.includes("15 min"));
});

test("descarga: el texto del usuario se escapa", () => {
  const t = training();
  t.nombre = "<script>alert(1)</script>";
  const html = P.build(t, {}, env);
  assert.ok(!html.includes("<script>alert(1)"));
});

test("descarga: el informe usa la evaluación y la duración real cuando existen", () => {
  let t = C.startExecution(training(), 0);
  t = C.courtAction(t, "start", 0);
  t = C.courtAction(t, "done", 12 * 60000);
  t = C.courtAction(t, "skip", 12 * 60000);
  t = C.courtAction(t, "finish", 12 * 60000);
  t = C.applyEvaluation(t, C.buildEvaluation(t, { valoracion: "4", objetivos: { 0: "logrado" }, retomar: "Recepción en movimiento", dificultades: "Pases flotados" }, 13 * 60000));
  const html = P.build(t, { formato: "informe" }, env);
  assert.ok(html.includes("Buena"));
  assert.ok(html.includes("Logrado"));
  // El objetivo sin marcar queda como no observado, nunca como no logrado.
  assert.ok(html.includes("No observado"));
  assert.ok(!html.includes("No logrado"));
  assert.ok(html.includes("Recepción en movimiento"));
  assert.ok(html.includes("Pases flotados"));
  assert.ok(html.includes("Real: <strong>12 min</strong>"));
  assert.ok(html.includes("Omitidos: <strong>1</strong> (Pase en movimiento)"));
  assert.ok(!html.includes("Pendiente: todavía no hay una evaluación"));
  // Lo planificado sigue igual.
  assert.ok(html.includes("35 min"));
  // El completo la agrega al final y se puede apagar.
  assert.ok(P.build(t, { formato: "completo" }, env).includes("Evaluación posterior"));
  assert.ok(!P.build(t, { formato: "completo", incluir: { evaluacion: false } }, env).includes("Evaluación posterior"));
  // Sin evaluación, el completo no muestra esa parte.
  assert.ok(!P.build(training(), { formato: "completo" }, env).includes("Evaluación posterior"));
});

test("descarga: el análisis suma las características metodológicas de las fichas, sin inventar", () => {
  const withInfo = Object.assign({}, env, {
    methodInfo: (b) => (b.academy_ref ? { source: "fundamentos", topic: "Pase", tipo: "analitico", opposition: false, decision: false, works: ["Pase de pecho"] } : null),
    taskTypeLabel: (id) => ({ analitico: "Analítico" })[id]
  });
  const html = P.build(training(), { formato: "informe" }, withInfo);
  assert.ok(html.includes("Características metodológicas"));
  assert.ok(html.includes("Analítico 20 min"));
  assert.ok(html.includes("sin clasificar 10 min"));
  assert.ok(html.includes("Sin: <strong>20 min</strong>"));
  // Sin datos de las fichas no aparece esa parte.
  assert.ok(!P.build(training(), { formato: "informe" }, env).includes("Características metodológicas"));
});
