import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const D = require("../js/dashboard-core.js");
const S = require("../js/season-lab-core.js");
const T = require("../js/training-lab-core.js");
const Fund = require("../js/fundamentos-catalog.js");
const Tac = require("../js/tactical-catalog.js");
const U15 = require("./fixtures/season-u15.cjs");

const deps = { fund: Fund, tactical: Tac };
// Miércoles 17/3/2027: semana del lunes 15 al domingo 21. La temporada U15 entrena lun, mié y vie
// a las 18:30 y tiene una sesión extra el sábado 20.
const NOW = new Date(2027, 2, 17, 10, 0);
const TODAY = "2027-03-17";

function seasonPlan() {
    const p = S.normalizePlan(U15.plan());
    const r = S.proposeStructure(p, { semanasPorCiclo: 4 });
    p.periodos = r.periodos;
    p.ciclos = r.ciclos;
    return S.toStored(p, "2027-01-01T00:00:00Z");
}

function training(id, fecha, extra) {
    let t = T.newTraining({ nombre: "Sesión " + id, fecha, hora: "18:30", categoria: "U15", estructura: "clasica" }, { newId: id, now: "2027-01-01T00:00:00Z" });
    t.estado = "preparado";
    t = T.addItem(t, T.customItem({ titulo: "Actividad", duracion_minutos: 20 }), t.secciones[0].id).training;
    return Object.assign(t, extra || {});
}

test("etiquetas de día en castellano y relativas a hoy", () => {
    assert.equal(D.dayLabel(TODAY, TODAY), "Hoy");
    assert.equal(D.dayLabel("2027-03-18", TODAY), "Mañana");
    assert.equal(D.dayLabel("2027-03-16", TODAY), "Ayer");
    assert.equal(D.dayLabel("2027-03-19", TODAY), "Viernes 19/3");
    assert.deepEqual(D.weekOf(TODAY), { start: "2027-03-15", end: "2027-03-21" });
    assert.equal(D.rangeLabel("2027-03-29", "2027-04-04"), "29 mar al 4 abr");
});

test("próximo entrenamiento: el primero desde hoy, sin cancelados, realizados, borrados ni archivados", () => {
    const list = [
        training(1, "2027-03-16"),
        training(2, TODAY, { estado: "cancelado" }),
        training(3, "2027-03-18", { hora: "20:00" }),
        training(4, "2027-03-18", { hora: "09:00", deleted: true }),
        training(5, "2027-03-18", { hora: "08:00", archivado_at: "2027-01-02" }),
        training(6, "2027-03-18", { hora: "19:00" })
    ];
    const n = D.nextTraining(list, TODAY);
    assert.equal(n.id, 6);
    assert.equal(n.cuando, "manana");
    assert.equal(n.dia, "Mañana");
    assert.equal(n.minutos, 20);
    assert.equal(n.faltaArmar, false);
    assert.equal(D.nextTraining([], TODAY), null);
});

test("un entrenamiento de hoy en curso sigue siendo el próximo", () => {
    const n = D.nextTraining([training(1, TODAY, { estado: "en_curso" })], TODAY);
    assert.equal(n.cuando, "hoy");
    assert.equal(n.enCurso, true);
});

test("falta armar: solo sin actividades (un borrador ya armado no queda pendiente); la duración cae en la duración objetivo", () => {
    const vacio = T.newTraining({ nombre: "Vacío", fecha: "2027-03-19", duracion_objetivo: 90 }, { newId: 9 });
    vacio.estado = "preparado";
    const d = D.describe(vacio, TODAY);
    assert.equal(d.faltaArmar, true);
    assert.equal(d.minutos, 90);
    assert.equal(D.needsWork(training(1, TODAY, { estado: "borrador" })), false);
    const borradorVacio = T.newTraining({ nombre: "Nuevo", fecha: "2027-03-19" }, { newId: 8 });
    assert.equal(borradorVacio.estado, "borrador");
    assert.equal(D.needsWork(borradorVacio), true);
    assert.equal(D.needsWork(training(1, TODAY, { estado: "realizado" })), false);
});

test("para cerrar: pasados sin realizado ni cancelado, de los últimos 14 días, el más reciente primero", () => {
    const list = [
        training(1, "2027-03-15"),
        training(2, "2027-03-16", { estado: "realizado" }),
        training(3, "2027-03-12"),
        training(4, "2027-03-01"),
        training(5, "2027-03-14", { estado: "cancelado" }),
        training(6, TODAY)
    ];
    assert.deepEqual(D.trainingsToClose(list, TODAY).map((x) => x.id), [1, 3]);
});

test("semana: huecos de la temporada desde hoy, sin duplicar lo que ya tiene entrenamiento", () => {
    const plan = seasonPlan();
    const linked = training(10, "2027-03-19", { season_ref: { plan_id: plan.id, slot: "2027-03-19#vie" } });
    const borrador = training(11, "2027-03-15", { estado: "borrador" });
    const w = D.weekView([linked, borrador], [plan], TODAY, S);
    assert.equal(w.start, "2027-03-15");
    assert.equal(w.days.length, 7);
    // El lunes ya pasó: no se pide su sesión. Miércoles (hoy) y sábado (extra) quedan sin crear.
    const gaps = w.days.flatMap((d) => d.gaps.map((g) => g.fecha));
    assert.deepEqual(gaps, ["2027-03-17", "2027-03-20"]);
    assert.equal(w.days[2].hoy, true);
    assert.equal(w.days[0].pasado, true);
    assert.equal(w.days[4].trainings[0].id, 10);
    assert.equal(w.counts.sesiones, 2);
    assert.equal(w.counts.listas, 1);
    // El borrador del lunes ya pasó: no cuenta como "falta armar" (va a "para cerrar").
    assert.equal(w.counts.faltaArmar, 0);
    assert.equal(w.counts.sinCrear, 2);
    assert.equal(w.counts.porArmar, 2);
    const g = w.days[2].gaps[0];
    assert.equal(g.hora, "18:30");
    assert.equal(g.minutos, 75);
    assert.ok(g.ciclo);
});

test("un entrenamiento suelto del mismo día y categoría cubre la sesión prevista", () => {
    const plan = seasonPlan();
    const suelto = training(12, TODAY);
    const otraCat = training(13, "2027-03-20", { categoria: "U17" });
    const gaps = D.seasonGaps([plan], [suelto, otraCat], TODAY, "2027-03-21", S).map((g) => g.fecha);
    // Miércoles lo cubre el suelto; el viernes sigue libre; el sábado tiene uno de otra categoría.
    assert.deepEqual(gaps, ["2027-03-19", "2027-03-20"]);
});

test("temporadas en borrador, plantillas o borradas no piden sesiones", () => {
    const base = seasonPlan();
    const plans = [
        Object.assign({}, base, { estado: "borrador" }),
        Object.assign({}, base, { id: 2, es_plantilla: true }),
        Object.assign({}, base, { id: 3, deleted: true })
    ];
    assert.equal(D.seasonGaps(plans, [], TODAY, "2027-03-21", S).length, 0);
    assert.equal(D.weekView([], plans, TODAY, null).counts.sinCrear, 0);
});

test("crear desde un hueco: borrador vinculado a la temporada, y nunca dos veces", () => {
    const plan = seasonPlan();
    const t = D.trainingForGap([plan], [], plan.id, "2027-03-17#mie", deps, T, S, 777);
    assert.equal(t.id, 777);
    assert.equal(t.fecha, TODAY);
    assert.equal(t.hora, "18:30");
    assert.equal(t.estado, "borrador");
    assert.equal(t.duracion_objetivo, 75);
    assert.equal(t.season_ref.plan_id, plan.id);
    assert.equal(t.season_ref.slot, "2027-03-17#mie");
    assert.ok(t.ciclo_id);
    assert.equal(D.trainingForGap([plan], [t], plan.id, "2027-03-17#mie", deps, T, S, 778), null);
    assert.equal(D.trainingForGap([plan], [], plan.id, "no-existe", deps, T, S), null);
    assert.equal(D.trainingForGap([], [], plan.id, "2027-03-17#mie", deps, T, S), null);
});

test("cerrar rápido: realizado o cancelado sin tocar el resto", () => {
    const t = training(1, "2027-03-16");
    const done = D.closeTraining(t, true, "2027-03-17T10:00:00Z");
    assert.equal(done.estado, "realizado");
    assert.equal(done.updated_at, "2027-03-17T10:00:00Z");
    assert.deepEqual(done.bloques, t.bloques);
    assert.equal(D.closeTraining(t, false).estado, "cancelado");
    assert.equal(t.estado, "preparado");
});

test("home junta todo con la fecha recibida", () => {
    const plan = seasonPlan();
    const h = D.home({ trainings: [training(1, "2027-03-16"), training(2, "2027-03-19")], plans: [plan], now: NOW, S });
    assert.equal(h.hoy, TODAY);
    assert.equal(h.next.id, 2);
    assert.equal(h.toClose[0].id, 1);
    assert.equal(h.week.counts.sinCrear, 2);
});

test("temporada: ciclo actual con semana n de m, practicado y próxima competencia", () => {
    const plan = seasonPlan();
    const S0 = S.normalizePlan(plan);
    const cur = S0.ciclos.find((c) => c.fecha_inicio <= TODAY && c.fecha_fin >= TODAY);
    const done = training(20, "2027-03-15", { estado: "realizado", season_ref: { plan_id: plan.id, slot: "2027-03-15#lun" } });
    const st = D.seasonStatus([plan], [done], TODAY, S, { deps, TL: T });
    assert.equal(st.length, 1);
    const s = st[0];
    assert.equal(s.estado, "durante");
    assert.deepEqual(s.semana, { n: 3, de: 40 });
    assert.equal(s.actual.id, cur.id);
    assert.deepEqual(s.actual.semana, { n: 3, de: 4 });
    assert.equal(s.actual.hasta, "28/3");
    assert.equal(s.actual.previstas, 12);
    // Sesiones del ciclo con fecha anterior a hoy: 7. Una sola marcada como realizada.
    assert.equal(s.actual.pasadas, 7);
    assert.equal(s.actual.realizadas, 1);
    assert.equal(s.actual.sinRegistro, 6);
    assert.deepEqual(s.competencia, { dia: "Sábado 10/4", hora: "10:00", titulo: "Fecha 1", tipo: "Partido oficial", confirmado: true });
});

test("temporada: ciclos terminados sin evaluar, el más reciente primero; evaluados o cerrados no", () => {
    const plan = seasonPlan();
    const p = JSON.parse(JSON.stringify(plan));
    // Mitad de mayo: los primeros ciclos ya terminaron.
    const today = "2027-05-20";
    const ended = p.ciclos.filter((c) => c.fecha_fin < today);
    assert.ok(ended.length >= 2);
    ended[0].evaluacion = { fecha: ended[0].fecha_fin, decision: "avanzar" };
    const st = D.seasonStatus([p], [], today, S, { deps, TL: T })[0];
    const ids = st.sinEvaluar.map((x) => x.id);
    assert.ok(!ids.includes(ended[0].id));
    assert.equal(ids[0], ended[ended.length - 1].id);
    assert.equal(ids.length, ended.length - 1);
});

test("temporada antes de empezar: sin ciclo actual, muestra el siguiente", () => {
    const plan = seasonPlan();
    const st = D.seasonStatus([plan], [], "2027-02-10", S, { deps, TL: T })[0];
    assert.equal(st.estado, "antes");
    assert.equal(st.actual, null);
    assert.ok(st.siguiente && st.siguiente.desde === "1/3");
    assert.equal(st.semana, null);
});

test("recientes: reconoce rutas de entrenamiento, temporada y ejercicio", () => {
    assert.deepEqual(D.recentFromRoute("trlab_cancha__42"), { kind: "training", id: "42", route: "trlab_editor__42" });
    assert.equal(D.recentFromRoute("season__p1__ciclo__c2").id, "p1");
    assert.equal(D.recentFromRoute("ejercicio__pase__ex-3").id, "pase:ex-3");
    assert.equal(D.recentFromRoute("dashboard"), null);
    assert.equal(D.recentFromRoute("planificacion_anual"), null);
});

test("recientes: sin repetir, lo último primero y como máximo 8", () => {
    let list = [];
    for (let i = 0; i < 10; i++) list = D.pushRecent(list, "trlab_editor__" + i, "2027-03-17T10:0" + i + ":00Z");
    assert.equal(list.length, 8);
    assert.equal(list[0].id, "9");
    list = D.pushRecent(list, "trlab_analisis__5");
    assert.equal(list[0].id, "5");
    assert.equal(list.filter((x) => x.id === "5").length, 1);
    assert.equal(D.pushRecent(list, "dashboard").length, 8);
});

test("recientes: descarta lo que ya no existe y usa el nombre actual", () => {
    const list = [
        { kind: "training", id: "1", route: "trlab_editor__1" },
        { kind: "training", id: "borrado", route: "trlab_editor__borrado" },
        { kind: "season", id: "p1", route: "season__p1" },
        { kind: "exercise", id: "a:b", route: "ejercicio__a__b" }
    ];
    const out = D.resolveRecents(list, {
        training: (id) => (id === "1" ? "Martes técnico" : null),
        season: () => "U15 2027",
        exercise: () => "Rueda de pases"
    }, 3);
    assert.deepEqual(out.map((r) => r.tipo + ":" + r.nombre), ["Entrenamiento:Martes técnico", "Temporada:U15 2027", "Ejercicio:Rueda de pases"]);
});

test("buscador: encuentra contenido propio sin acentos ni mayúsculas", () => {
    const sources = {
        trainings: [
            { id: 1, nombre: "Defensa en zona", fecha: "2027-03-10", categoria: "U15" },
            { id: 2, deleted: true, nombre: "Defensa borrada" },
            { id: 3, nombre: "Tiro y pase" }
        ],
        plans: [{ id: "p1", nombre: "Temporada U15", categoria: "U15" }, { id: "p2", deleted: true, nombre: "Vieja" }],
        plays: [{ id: 9, name: "Zona 2-3 press", category: "Defensa" }],
        exercises: [{ title: "Defensa del pick", route: "ejercicio__def__pick", area: "Defensa" }]
    };
    const r = D.searchContent("DEFENSA", sources);
    assert.deepEqual(r.map((x) => x.tipo), ["Entrenamiento", "Jugada", "Ejercicio"]);
    assert.deepEqual(r[0].action, { route: "trlab_editor__1" });
    assert.deepEqual(r[1].action, { play: 9 });
    assert.equal(D.searchContent("u15 temporada", sources)[0].action.route, "season__p1");
    assert.deepEqual(D.searchContent("x", sources), []);
    assert.deepEqual(D.searchContent("nada que ver", sources), []);
});
