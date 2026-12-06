import { test } from "node:test";
import assert from "node:assert/strict";
import { createFakeDb } from "./helpers/fake-supabase.mjs";
import { buildAlerts, loadPlayerAlerts } from "../lib/player-dev/alerts.js";

const TODAY = "2026-12-10";
const players = [
    { id: "a", display_name: "Ana" },
    { id: "b", display_name: "Bruno" },
    { id: "c", display_name: "Carla" }
];

test("asistencia: 2 o más ausencias en los últimos 4 registros de 30 días; las justificadas no cuentan", () => {
    const att = [
        { player_id: "a", trained_on: "2026-12-09", status: "absent" },
        { player_id: "a", trained_on: "2026-12-07", status: "present" },
        { player_id: "a", trained_on: "2026-12-04", status: "absent" },
        { player_id: "a", trained_on: "2026-12-02", status: "present" },
        { player_id: "a", trained_on: "2026-11-30", status: "absent" }, // quinto: fuera de los últimos 4
        { player_id: "b", trained_on: "2026-12-09", status: "excused" },
        { player_id: "b", trained_on: "2026-12-07", status: "excused" },
        { player_id: "b", trained_on: "2026-12-04", status: "absent" },
        { player_id: "c", trained_on: "2026-10-01", status: "absent" },
        { player_id: "c", trained_on: "2026-10-03", status: "absent" }
    ];
    const r = buildAlerts({ players, attendance: att }, TODAY);
    const a = r.alerts.filter((x) => x.kind === "attendance");
    assert.equal(a.length, 1);
    assert.equal(a[0].player, "Ana");
    assert.equal(a[0].text, "Faltó a 2 de sus últimos 4 entrenamientos");
    assert.equal(r.counts.attendance, 1);
});

test("objetivos: vencidos, por vencer en 14 días y sin revisar hace 30 días", () => {
    const goals = [
        { id: "g1", player_id: "a", title: "Mano izquierda", due_on: "2026-12-01", created_at: "2026-11-01T00:00:00Z" },
        { id: "g2", player_id: "b", title: "Tiro libre 70%", due_on: "2026-12-11", created_at: "2026-11-20T00:00:00Z" },
        { id: "g3", player_id: "c", title: "Defensa", due_on: null, created_at: "2026-10-01T00:00:00Z" },
        { id: "g4", player_id: "c", title: "Rebote", due_on: null, created_at: "2026-10-01T00:00:00Z" },
        { id: "g5", player_id: "a", title: "Lejano", due_on: "2027-03-01", created_at: "2026-12-01T00:00:00Z" }
    ];
    const checkins = [
        { goal_id: "g4", measured_on: "2026-12-05" },
        { goal_id: "g3", measured_on: "2026-12-08", voided_at: "2026-12-08T10:00:00Z" }
    ];
    const r = buildAlerts({ players, goals, checkins }, TODAY);
    const byKind = Object.fromEntries(r.alerts.map((x) => [x.kind + ":" + x.playerId, x.text]));
    assert.equal(byKind["goal_overdue:a"], "Objetivo vencido el 1/12: Mano izquierda");
    assert.equal(byKind["goal_due:b"], "Objetivo que vence mañana: Tiro libre 70%");
    assert.equal(byKind["goal_stale:c"], "Hace 70 días que no revisás: Defensa");
    assert.equal(r.alerts.filter((x) => x.playerId === "c").length, 1, "Rebote tiene medición reciente");
    assert.equal(r.counts.goals, 3);
    // Lo más urgente primero.
    assert.equal(r.alerts[0].kind, "goal_overdue");
    assert.ok(r.alerts.every((x) => x.tab === "goals"));
});

test("evaluaciones y borradores: resumen, sin repetir por jugador", () => {
    const assessments = [
        { player_id: "a", assessed_on: "2026-11-20" },
        { player_id: "b", assessed_on: "2026-09-01" },
        { player_id: "c", assessed_on: "2026-12-01", voided_at: "2026-12-02T00:00:00Z" }
    ];
    const drafts = [{ id: "r1", player_id: "b", title: "Informe" }, { id: "r2", player_id: "zz", title: "Ajeno" }];
    const r = buildAlerts({ players, assessments, drafts }, TODAY);
    assert.equal(r.counts.notEvaluated, 2);
    assert.equal(r.counts.drafts, 1);
    assert.deepEqual(r.draft, { id: "r1", playerId: "b", player: "Bruno" });
    assert.equal(r.alerts.length, 0);
});

test("carga con permisos: solo jugadores activos con acceso; no escribe; tolera tablas sin migrar", async () => {
    const U = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const V = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const seed = {
        players: [
            { id: "p1", display_name: "Ana", status: "active" },
            { id: "p2", display_name: "Bruno", status: "archived" },
            { id: "p3", display_name: "Otro", status: "active" }
        ],
        player_members: [
            { player_id: "p1", user_id: U, access_level: "admin", status: "active" },
            { player_id: "p2", user_id: U, access_level: "admin", status: "active" },
            { player_id: "p3", user_id: V, access_level: "admin", status: "active" }
        ],
        player_goals: [
            { id: "g1", player_id: "p1", status: "active", title: "Mano izquierda", due_on: "2026-12-01", created_at: "2026-11-01T00:00:00Z" },
            { id: "g2", player_id: "p1", status: "completed", title: "Hecho", due_on: "2026-12-01", created_at: "2026-11-01T00:00:00Z" },
            { id: "g3", player_id: "p3", status: "active", title: "Ajeno", due_on: "2026-12-01", created_at: "2026-11-01T00:00:00Z" }
        ],
        player_goal_checkins: [],
        player_attendance: [
            { player_id: "p1", trained_on: "2026-12-09", status: "absent" },
            { player_id: "p1", trained_on: "2026-12-08", status: "absent" },
            { player_id: "p2", trained_on: "2026-12-09", status: "absent" },
            { player_id: "p2", trained_on: "2026-12-08", status: "absent" }
        ],
        player_assessments: [],
        player_reports: [
            { id: "r1", player_id: "p1", title: "Mío", status: "draft", created_by_user_id: U },
            { id: "r2", player_id: "p1", title: "De otro", status: "draft", created_by_user_id: V }
        ]
    };
    const db = createFakeDb(seed);
    const before = JSON.stringify(db.tables || null);
    const r = await loadPlayerAlerts(db, U, { today: TODAY });
    assert.equal(r.counts.players, 1);
    assert.deepEqual(r.alerts.map((x) => x.kind + ":" + x.playerId).sort(), ["attendance:p1", "goal_overdue:p1"]);
    assert.equal(r.counts.drafts, 1);
    assert.equal(r.counts.notEvaluated, 1);
    assert.equal(JSON.stringify(db.tables || null), before);

    // Sin las tablas de 013-015: no rompe, solo no avisa de eso.
    const partial = createFakeDb({ players: seed.players, player_members: seed.player_members, player_goals: [] });
    const r2 = await loadPlayerAlerts(partial, U, { today: TODAY });
    assert.equal(r2.counts.players, 1);
    assert.equal(r2.alerts.length, 0);

    // Sin jugadores
    const r3 = await loadPlayerAlerts(createFakeDb({}), V + "x", { today: TODAY });
    assert.equal(r3.counts.players, 0);
});
