// Auditoría de cobertura de ejercicios de la Academia.
// Uso: node scripts/audit-ejercicios.mjs            -> imprime el resumen y escribe docs/cobertura-ejercicios.{md,json}
//      node scripts/audit-ejercicios.mjs --strict   -> además sale con código 1 si falta cobertura mínima
// Todos los números salen del catálogo real; no hay valores escritos a mano.
import { createRequire } from "node:module";
import { readdirSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);
const Board = require("../js/tactical-board.js");
const Academy = require("../js/academy.js");
const Ex = require("../js/exercises.js");
const Cat = require("../js/fundamentos-catalog.js");
const Audit = require("../js/exercise-audit.js");

const articles = readdirSync(new URL("js/academy-content/", root))
  .filter((f) => f.endsWith(".js") && f !== "desafios.js")
  .map((f) => require("../js/academy-content/" + f));

const r = Audit.run({ catalog: Cat, articles, exercises: Ex, board: Board, academy: Academy });
const t = r.totals;
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0) + " %";
const yes = (v) => (v ? "sí" : "no");
const STATUS = { "sin-ejercicios": "Sin ejercicios", insuficiente: "Menos del mínimo", incompleto: "Ejercicios incompletos", minimo: "Mínimo cumplido", objetivo: "Objetivo cumplido" };

const md = [];
md.push("# Cobertura de ejercicios de la Academia");
md.push("");
md.push("Generado por `node scripts/audit-ejercicios.mjs` a partir del catálogo real (`js/fundamentos-catalog.js` y `js/academy-content/`). No editar a mano: volver a correr el script.");
md.push("");
md.push(`Mínimo por concepto: ${r.minPerConcept} ejercicios completos. Objetivo habitual: ${r.targetPerConcept}.`);
md.push("");
md.push("## Resumen");
md.push("");
md.push("| Pregunta | Dato |");
md.push("| --- | ---: |");
md.push(`| Fundamentos principales (áreas) | ${t.areas} |`);
md.push(`| Subáreas (categorías dentro de cada área) | ${t.subareas} |`);
md.push(`| Subáreas sin ninguna tarjeta de concepto (ni propia ni compartida) | ${t.subareasWithoutConcepts} |`);
md.push(`| Subáreas con al menos un ejercicio | ${t.subareasWithExercises} |`);
md.push(`| Subáreas completas (todos sus conceptos con el mínimo) | ${t.subareasComplete} |`);
md.push(`| Conceptos técnicos (tarjetas de técnica o subfundamento) | ${t.concepts} |`);
md.push(`| Variantes técnicas dentro de los conceptos | ${t.conceptVariants} |`);
md.push(`| Conceptos con al menos un ejercicio | ${t.conceptsWithExercises} |`);
md.push(`| Conceptos sin ejercicios | ${t.conceptsWithoutExercises} |`);
md.push(`| Conceptos con el mínimo cumplido (${r.minPerConcept} completos) | ${t.conceptsAtMinimum} |`);
md.push(`| Conceptos con el objetivo cumplido (${r.targetPerConcept}) | ${t.conceptsAtTarget} |`);
md.push(`| Ejercicios en la Academia | ${t.exercises} |`);
md.push(`| Ejercicios completos | ${t.exercisesComplete} |`);
md.push(`| Con pizarra válida | ${t.withBoard} |`);
md.push(`| Con secuencia animada | ${t.animated} |`);
md.push(`| Con simulación interactiva | ${t.interactive} |`);
md.push(`| Se pueden añadir al entrenamiento | ${t.planner} |`);
md.push(`| Con representación para el PDF | ${t.pdf} |`);
md.push(`| Ejercicios que no trabajan ningún concepto de Fundamentos | ${t.orphanExercises} |`);
md.push(`| Ejercicios completos que faltan para el mínimo | ${t.exercisesNeeded} |`);
md.push(`| **Cobertura (conceptos con el mínimo / conceptos)** | **${t.coverage} %** |`);
md.push("");
md.push("## Por fundamento");
md.push("");
md.push("| Fundamento | Subáreas | Conceptos | Con ejercicios | Completos | Pendientes | Ejercicios | Con pizarra | Animados | Interactivos | Planificador | PDF | Cobertura |");
md.push("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |");
for (const a of r.areas) {
  md.push(`| ${a.name} | ${a.subareas} | ${a.concepts} | ${a.conceptsWithExercises} | ${a.conceptsComplete} | ${a.conceptsPending} | ${a.exercises} | ${a.withBoard} | ${a.animated} | ${a.interactive} | ${a.planner} | ${a.pdf} | ${a.coverage} % |`);
}
md.push("");
md.push("Un ejercicio que trabaja conceptos de dos fundamentos cuenta en los dos; por eso la suma de la columna Ejercicios puede superar el total.");
md.push("");
md.push("## Subáreas sin tarjetas de concepto");
md.push("");
md.push("Estas subáreas aparecen en el menú de Fundamentos pero no tienen ninguna tarjeta de concepto, ni propia ni compartida desde otra subárea, así que hoy no pueden mostrar ejercicios. Hay que crear sus conceptos (o asociarles conceptos existentes) antes de cargarles ejercicios.");
md.push("");
for (const g of r.structuralGaps) md.push(`- ${g.areaName} · ${g.name} (\`${g.area}/${g.id}\`)`);
if (!r.structuralGaps.length) md.push("Ninguna.");
md.push("");
md.push("## Por concepto");
for (const a of r.areas) {
  md.push("");
  md.push(`### ${a.name}`);
  md.push("");
  md.push("| Subárea | Concepto | Nivel | Ficha completa | Ejercicios | Completos | Pizarra | Animados | Estado |");
  md.push("| --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |");
  for (const c of r.concepts.filter((x) => x.area === a.id)) {
    md.push(`| ${c.subName} | ${c.name} | ${c.level} | ${yes(c.hasArticle)} | ${c.exercises} | ${c.completeExercises} | ${c.withBoard} | ${c.animated} | ${STATUS[c.status]} |`);
  }
}
md.push("");
md.push("## Ejercicios");
md.push("");
md.push("| Ejercicio | Clave | Conceptos | Pizarra | Fases | Planificador | PDF | Falta |");
md.push("| --- | --- | --- | --- | ---: | --- | --- | --- |");
for (const e of r.exercises) {
  md.push(`| ${e.name} | \`${e.key}\` | ${e.concepts.join(", ") || "—"} | ${yes(e.board)} | ${e.phases} | ${yes(e.planner)} | ${yes(e.pdf)} | ${e.missing.join(", ") || "—"} |`);
}
md.push("");
md.push("## Problemas detectados automáticamente");
md.push("");
if (!r.issues.length) md.push("Ninguno.");
for (const i of r.issues) md.push(`- **${i.type}** · \`${i.ref}\` · ${i.msg || ""}`);
md.push("");
md.push("## Requiere revisión humana");
md.push("");
for (const m of r.manualReview) md.push("- " + m);
md.push("");

writeFileSync(new URL("docs/cobertura-ejercicios.md", root), md.join("\n"));
writeFileSync(new URL("docs/cobertura-ejercicios.json", root), JSON.stringify({ totals: t, areas: r.areas, concepts: r.concepts, exercises: r.exercises, issues: r.issues }, null, 1));

console.log(`Áreas ${t.areas} · subáreas ${t.subareas} · conceptos ${t.concepts}`);
console.log(`Conceptos con ejercicios ${t.conceptsWithExercises} · sin ejercicios ${t.conceptsWithoutExercises} · con mínimo ${t.conceptsAtMinimum} (${pct(t.conceptsAtMinimum, t.concepts)})`);
console.log(`Ejercicios ${t.exercises} · completos ${t.exercisesComplete} · pizarra ${t.withBoard} · animados ${t.animated} · interactivos ${t.interactive} · planificador ${t.planner} · PDF ${t.pdf}`);
console.log(`Subáreas sin conceptos ${t.subareasWithoutConcepts} · subáreas con ejercicios ${t.subareasWithExercises} · completas ${t.subareasComplete}`);
console.log(`Problemas automáticos: ${r.issues.length}`);
for (const i of r.issues) console.log(" -", i.type, i.ref, i.msg || "");
if (process.argv.includes("--strict") && (r.issues.length || t.conceptsAtMinimum < t.concepts || t.subareasWithoutConcepts)) process.exit(1);
