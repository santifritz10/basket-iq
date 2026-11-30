import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseSeasonPlanRequest,
  buildSeasonReviewPrompt,
  buildSeasonProposalPrompt,
  validateSeasonProposal,
  SEASON_PLAN_LIMITS
} from "../lib/assistant/season-plan.js";

const body = () => ({
  mode: "focos",
  pedido: "Quiero priorizar la defensa",
  temporada: { nombre: "U13 2027", categoria: "U13", inicio: "2027-03-01", fin: "2027-11-30", jugadores: 14, dias: ["Lunes 18:30 (75 min)"], sesiones: 110, horas: 137.5, competencias: 30 },
  objetivos: [{ nombre: "Responsabilidad defensiva", dimension: "Táctico", estado: "No evaluado", indicadores: ["Cierra ayudas"] }],
  ciclos: [
    { id: "c1", nombre: "Diagnóstico", inicio: "2027-03-01", fin: "2027-03-28", sesiones: 12, minutos: 900, contenidos: ["Dominio del balón"] },
    { id: "c2", nombre: "Defensa", inicio: "2027-03-29", fin: "2027-04-25", sesiones: 12, minutos: 900 },
    { id: "bad id!", nombre: "x", inicio: "2027-05-01", fin: "2027-05-02" }
  ],
  candidatos: [{ ref: "fund:defensa", label: "Defensa", grupo: "Fundamentos" }, { ref: "fund:pase", label: "Pase", grupo: "Fundamentos" }, { ref: "tl:ayudas", label: "Ayudas", grupo: "Tactical Lab" }, { ref: "javascript:alert(1)", label: "x" }],
  ciclosPedidos: ["c2", "zz"],
  jugadoresNombres: ["Juan Pérez"]
});

test("pedido: valida fechas, ciclos y candidatos; no acepta datos de jugadores", () => {
  const r = parseSeasonPlanRequest(body());
  assert.ok(r.ok);
  assert.equal(r.data.ciclos.length, 2, "descarta ciclos con id inválido");
  assert.equal(r.data.candidatos.length, 3, "descarta referencias inválidas");
  assert.deepEqual(r.data.ciclosPedidos, ["c2"]);
  assert.ok(!JSON.stringify(r.data).includes("Juan"), "no pasa nombres de jugadores");
  assert.equal(parseSeasonPlanRequest({ ...body(), temporada: { inicio: "x" } }).ok, false);
  assert.equal(parseSeasonPlanRequest({ ...body(), ciclosPedidos: [] }).ok, false);
  assert.equal(parseSeasonPlanRequest({ ...body(), mode: "revision", ciclosPedidos: [] }).ok, true, "la revisión no necesita ciclos elegidos");
  const long = parseSeasonPlanRequest({ ...body(), pedido: "a".repeat(5000) });
  assert.equal(long.data.pedido.length, SEASON_PLAN_LIMITS.pedidoChars);
});

test("prompts: usan los números calculados por la app", () => {
  const d = parseSeasonPlanRequest(body()).data;
  const rev = buildSeasonReviewPrompt({ ...d, mode: "revision" });
  assert.match(rev, /Sesiones disponibles \(calculadas\): 110 \(137.5 h\)/);
  assert.match(rev, /id: c2 · Defensa/);
  assert.match(rev, /sin evaluar/);
  const prop = buildSeasonProposalPrompt(d);
  assert.match(prop, /Ciclos para proponer: c2 \(Defensa\)/);
  assert.match(prop, /- fund:defensa = Defensa/);
});

test("propuesta: solo ciclos pedidos y contenidos de la lista, un único principal", () => {
  const d = parseSeasonPlanRequest(body()).data;
  const raw = {
    ciclos: [
      { id: "c2", foco: "Defensa del balón", contenidos: [{ ref: "fund:defensa", prioridad: "principal" }, { ref: "tl:ayudas", prioridad: "principal" }, { ref: "fund:inventado", prioridad: "secundario" }, { ref: "fund:defensa", prioridad: "secundario" }, { ref: "fund:pase", prioridad: "rara" }], motivo: "Objetivo defensivo" },
      { id: "c1", foco: "No pedido", contenidos: [{ ref: "fund:pase", prioridad: "principal" }] },
      { id: "c2", foco: "Duplicado", contenidos: [] }
    ],
    notas: "Revisar"
  };
  const v = validateSeasonProposal(raw, d);
  assert.equal(v.ciclos.length, 1);
  const c = v.ciclos[0];
  assert.equal(c.foco, "Defensa del balón");
  assert.deepEqual(c.contenidos.map((x) => [x.ref, x.prioridad]), [["fund:defensa", "principal"], ["tl:ayudas", "secundario"], ["fund:pase", "secundario"]]);
  assert.deepEqual(v.descartados, ["fund:inventado"]);
  assert.equal(validateSeasonProposal({}, d).ciclos.length, 0);
});
