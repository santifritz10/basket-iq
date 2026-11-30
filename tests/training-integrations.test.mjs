import { test } from "node:test";
import assert from "node:assert/strict";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import {
  buildProposalPrompt,
  parseJsonReply,
  parseTrainingPlanRequest,
  validateProposal
} from "../lib/assistant/training-plan.js";
import { aggregateNeeds, goalFocus, loadTrainingNeeds } from "../lib/player-dev/training-needs.js";

const cands = [
  { key: "fund-bandeja:ej-dos-filas", nombre: "Bandeja en dos filas", minutos: [8, 12] },
  { key: "fund-closeout:ej-cono", nombre: "Closeout a un cono", minutos: [6, 8] }
];

test("asistente Training Lab: el pedido se valida y no acepta claves raras ni datos extra", () => {
  const r = parseTrainingPlanRequest({
    pedido: "12 jugadores U15, media cancha, 75 minutos, finalizaciones con mano débil",
    condiciones: { jugadores: "12", aros: 1, duracion: 75, espacio: "half", materiales: ["Conos"] },
    candidatos: [...cands, { key: "../etc/passwd", nombre: "x" }, cands[0], { key: "a:b", nombre: "y", jugadores_nombres: ["Juan"] }],
    jugadores: [{ nombre: "Juan" }]
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.candidatos.map((c) => c.key), ["fund-bandeja:ej-dos-filas", "fund-closeout:ej-cono", "a:b"]);
  assert.equal(r.data.condiciones.jugadores, 12);
  assert.ok(!("jugadores_nombres" in r.data.candidatos[2]));
  assert.ok(!("jugadores" in r.data && Array.isArray(r.data.jugadores)));
  assert.equal(parseTrainingPlanRequest({ pedido: "corto", candidatos: cands }).ok, false);
  assert.equal(parseTrainingPlanRequest({ pedido: "quiero trabajar defensa", candidatos: [] }).ok, false);
  const p = buildProposalPrompt(r.data);
  assert.ok(p.includes("key: fund-closeout:ej-cono"));
  assert.ok(!p.includes("Juan"));
});

test("asistente Training Lab: se descartan claves inventadas y los minutos se suman sin IA", () => {
  const raw = parseJsonReply('```json\n{"objetivo_principal":"Finalizar","bloques":[{"nombre":"Técnica","tipo":"fundamentos","ejercicios":[{"key":"fund-bandeja:ej-dos-filas","minutos":10,"motivo":"bandeja"},{"key":"inventado:ej-1","minutos":15},{"key":"fund-bandeja:ej-dos-filas","minutos":5}]},{"nombre":"Vacío","tipo":"raro","ejercicios":[{"key":"otro:x","minutos":5}]},{"nombre":"Defensa","tipo":"raro","ejercicios":[{"key":"fund-closeout:ej-cono","minutos":999}]}]}\n```');
  const v = validateProposal(raw, cands, 75);
  assert.deepEqual(v.descartados, ["inventado:ej-1", "otro:x"]);
  assert.equal(v.bloques.length, 2);
  assert.equal(v.bloques[0].ejercicios.length, 1);
  // Minutos fuera de rango: se usa el máximo de la ficha.
  assert.equal(v.bloques[1].ejercicios[0].minutos, 8);
  assert.equal(v.bloques[1].tipo, "ejercicio");
  assert.equal(v.total, 18);
  assert.equal(v.objetivo_min, 75);
  assert.equal(parseJsonReply("no es json"), null);
});

test("asistente Training Lab: la reflexión necesita sesiones y no recibe jugadores", () => {
  assert.equal(parseTrainingPlanRequest({ mode: "reflexion", historial: [] }).ok, false);
  const r = parseTrainingPlanRequest({ mode: "reflexion", historial: [{ fecha: "2026-11-01", nombre: "U15", objetivo: "Pase", minutos: 90, jugadores: ["Ana"] }] });
  assert.equal(r.ok, true);
  assert.ok(!JSON.stringify(r.data).includes("Ana"));
});

test("seguimiento → Training Lab: foco por métrica, sin interpretar texto libre ni partidos", () => {
  assert.equal(goalFocus({ metric_key: "assess:drib_weak_hand" }).id, "mano-debil");
  assert.equal(goalFocus({ metric_key: "shoot.zone_pct:t3_corner_l" }).id, "lanzamiento-sl");
  assert.equal(goalFocus({ metric_key: "shoot.ft_pct" }).id, "tiro-libre");
  assert.equal(goalFocus({ metric_key: "match.points_avg" }), null);
  assert.equal(goalFocus({ title: "Mejorar la mano izquierda" }), null);
  const players = [{ id: "a", category: "U15" }, { id: "b", category: "u15" }, { id: "c", category: "U17" }];
  const goals = [
    { player_id: "a", metric_key: "assess:drib_weak_hand" },
    { player_id: "b", metric_key: "assess:drib_weak_hand" },
    { player_id: "b", metric_key: "match.points_avg" },
    { player_id: "c", metric_key: "assess:def_on_ball" }
  ];
  const r = aggregateNeeds(players, goals, "U15");
  assert.equal(r.scope, "categoria");
  assert.equal(r.players, 2);
  assert.deepEqual(r.focuses.map((f) => [f.id, f.players]), [["mano-debil", 2]]);
  assert.equal(r.unmapped, 1);
  // Sin nombres ni ids en el resultado.
  assert.ok(!JSON.stringify(r).includes('"a"'));
  // Categoría sin jugadores: usa todos y lo dice.
  assert.equal(aggregateNeeds(players, goals, "Primera").scope, "todos");
});

test("seguimiento → Training Lab: solo jugadores del usuario, sin escribir nada", async () => {
  const U = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const V = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const P1 = "11111111-1111-4111-8111-111111111111";
  const P2 = "22222222-2222-4222-8222-222222222222";
  const db = createFakeDb({
    players: [{ id: P1, category: "U15", status: "active" }, { id: P2, category: "U15", status: "active" }],
    player_members: [
      { player_id: P1, user_id: U, access_level: "admin", status: "active" },
      { player_id: P2, user_id: V, access_level: "admin", status: "active" }
    ],
    player_goals: [
      { id: "g1", player_id: P1, status: "active", metric_key: "assess:def_on_ball" },
      { id: "g2", player_id: P2, status: "active", metric_key: "assess:drib_weak_hand" },
      { id: "g3", player_id: P1, status: "achieved", metric_key: "assess:drib_weak_hand" }
    ]
  });
  const before = JSON.stringify(db.tables ? db.tables.player_goals : null);
  const r = await loadTrainingNeeds(db, U, { categoria: "U15" });
  assert.equal(r.players, 1);
  assert.deepEqual(r.focuses.map((f) => f.id), ["defensa-individual"]);
  assert.equal(JSON.stringify(db.tables ? db.tables.player_goals : null), before);
});

test("los nombres de zonas del Training Lab coinciden con los de Shooting Lab", async () => {
  const { createRequire } = await import("node:module");
  const Core = createRequire(import.meta.url)("../js/training-lab-core.js");
  const { ALL_ZONES } = await import("../lib/shooting/model.js");
  assert.deepEqual(Object.keys(Core.SHOT_ZONE_LABELS).sort(), ALL_ZONES.map((z) => z.id).sort());
  ALL_ZONES.forEach((z) => assert.equal(Core.shotZoneLabel(z.id), z.label));
  assert.equal(Core.shotZoneLabel("inexistente"), "");
});
