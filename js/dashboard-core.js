/*
 * Basket Lab · Panel principal — qué mostrar hoy (window.BasketDashboardCore)
 *
 * Funciones puras (sin DOM) que se prueban desde Node: tests/dashboard-core.test.mjs.
 * No guarda nada: lee los entrenamientos de Training Lab y las temporadas de Season Lab y
 * arma tres cosas para la portada:
 *
 *   next        el próximo entrenamiento (hoy, mañana o el que siga), sin cancelados ni realizados
 *   toClose     entrenamientos de los últimos días que quedaron sin cerrar (ni realizado ni cancelado)
 *   seasons     cómo va cada temporada activa: ciclo actual, lo practicado, ciclos sin evaluar
 *   week        la semana real (lunes a domingo): lo que está en el calendario, lo que falta armar
 *               y las sesiones que pide una temporada activa y todavía no tienen entrenamiento
 *
 * Recibe los motores por parámetro (TL = BasketTrainingLabCore, S = BasketSeasonLabCore) para no
 * depender del orden en que el navegador carga los scripts.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketDashboardCore = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var DOW_LONG = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    var DOW_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    var STATUS_LABEL = { borrador: "Borrador", preparado: "Preparado", en_curso: "En curso", realizado: "Realizado", cancelado: "Cancelado" };
    /** Días hacia atrás en los que un entrenamiento sin cerrar se sigue recordando. */
    var CLOSE_WINDOW_DAYS = 14;

    function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
    function parseKey(s) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
        if (!m) return null;
        var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return isNaN(d.getTime()) ? null : d;
    }
    function keyOf(d) {
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function addDays(key, n) {
        var d = parseKey(key);
        return d ? keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)) : null;
    }
    function weekOf(todayKey) {
        var d = parseKey(todayKey);
        var dow = (d.getDay() + 6) % 7;
        var start = keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow));
        return { start: start, end: addDays(start, 6) };
    }
    function isHour(h) { return /^\d{2}:\d{2}$/.test(String(h || "")); }
    function sortKey(t) { return (t.fecha || "9999-99-99") + " " + (isHour(t.hora) ? t.hora : "99:99"); }
    function byDate(a, b) { var x = sortKey(a), y = sortKey(b); return x < y ? -1 : x > y ? 1 : 0; }
    function norm(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }

    /** Entrenamientos que cuentan: con id, sin borrar ni archivar. */
    function visible(list) {
        return (Array.isArray(list) ? list : []).filter(function (t) {
            return t && t.id != null && !t.deleted && !t.deleted_at && !t.archivado_at;
        });
    }

    /** "Hoy", "Mañana", "Ayer" o "Jueves 10/12". */
    function dayLabel(fecha, todayKey) {
        if (fecha === todayKey) return "Hoy";
        if (fecha === addDays(todayKey, 1)) return "Mañana";
        if (fecha === addDays(todayKey, -1)) return "Ayer";
        var d = parseKey(fecha);
        if (!d) return "Sin fecha";
        return DOW_LONG[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1);
    }
    function shortDayLabel(fecha) {
        var d = parseKey(fecha);
        return d ? DOW_SHORT[d.getDay()] + " " + d.getDate() : "";
    }
    function rangeLabel(start, end) {
        var a = parseKey(start), b = parseKey(end);
        if (!a || !b) return "";
        var months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
        return a.getDate() + (a.getMonth() === b.getMonth() ? "" : " " + months[a.getMonth()]) + " al " + b.getDate() + " " + months[b.getMonth()];
    }

    function activities(t) {
        return (t && Array.isArray(t.bloques) ? t.bloques : []).filter(function (b) { return b && b.tipo_bloque !== "pausa" && b.procedencia !== "pausa"; }).length;
    }
    function minutesOf(t) {
        var sum = (t && Array.isArray(t.bloques) ? t.bloques : []).reduce(function (s, b) { return s + num(b && b.duracion_minutos); }, 0);
        return sum || (num(t && t.duracion_objetivo) > 0 ? Math.round(num(t.duracion_objetivo)) : 0);
    }
    function objectiveOf(t) {
        var o = t && t.objetivos && t.objetivos.principal;
        return String(o || (t && t.objetivo) || "").trim();
    }
    /**
     * Le falta trabajo: no tiene ninguna actividad cargada. El estado "borrador" solo no alcanza:
     * los entrenamientos nuevos nacen en borrador y el entrenador los arma y guarda sin tocar el
     * estado, así que con eso el panel los seguía mostrando como pendientes.
     */
    function needsWork(t) {
        if (!t || t.estado === "realizado" || t.estado === "cancelado") return false;
        return activities(t) === 0;
    }
    function isOpen(t) { return t && t.estado !== "realizado" && t.estado !== "cancelado"; }

    function describe(t, todayKey) {
        return {
            id: t.id,
            nombre: String(t.nombre || "").trim() || "Entrenamiento sin nombre",
            fecha: t.fecha || "",
            hora: isHour(t.hora) ? t.hora : "",
            dia: dayLabel(t.fecha, todayKey),
            categoria: String(t.categoria || "").trim(),
            minutos: minutesOf(t),
            actividades: activities(t),
            objetivo: objectiveOf(t),
            estado: t.estado || "",
            estadoLabel: STATUS_LABEL[t.estado] || "",
            faltaArmar: needsWork(t),
            enCurso: t.estado === "en_curso",
            evaluado: !!t.evaluacion
        };
    }

    /** El próximo entrenamiento desde hoy (incluye uno de hoy en curso). */
    function nextTraining(trainings, todayKey) {
        var list = visible(trainings).filter(function (t) { return parseKey(t.fecha) && t.fecha >= todayKey && isOpen(t); }).sort(byDate);
        if (!list.length) return null;
        var d = describe(list[0], todayKey);
        d.cuando = list[0].fecha === todayKey ? "hoy" : list[0].fecha === addDays(todayKey, 1) ? "manana" : "proximo";
        return d;
    }

    /**
     * Entrenamientos que ya pasaron y no se cerraron (ni realizado ni cancelado), de los últimos
     * CLOSE_WINDOW_DAYS días. Los más recientes primero.
     */
    function trainingsToClose(trainings, todayKey, windowDays) {
        var from = addDays(todayKey, -(windowDays || CLOSE_WINDOW_DAYS));
        return visible(trainings)
            .filter(function (t) { return parseKey(t.fecha) && t.fecha < todayKey && t.fecha >= from && isOpen(t); })
            .sort(function (a, b) { return byDate(b, a); })
            .map(function (t) { return describe(t, todayKey); });
    }

    /** Ciclo de la temporada que contiene la fecha (o null). */
    function cycleAt(plan, fecha) {
        return (plan.ciclos || []).filter(function (c) { return c && c.fecha_inicio && c.fecha_fin && fecha >= c.fecha_inicio && fecha <= c.fecha_fin; })[0] || null;
    }

    /** Temporadas que piden sesiones: en curso y que no son plantilla. */
    function activePlans(plans, S) {
        if (!S) return [];
        return (Array.isArray(plans) ? plans : []).filter(function (p) { return p && p.id != null && !p.deleted && !p.deleted_at; })
            .map(function (p) { return S.normalizePlan(p); })
            .filter(function (p) { return p.estado === "activa" && !S.isTemplate(p); });
    }

    /**
     * Sesiones de temporadas activas, entre `from` y `to`, que todavía no tienen entrenamiento.
     * No se marca como hueco un día en el que ya hay un entrenamiento sin vincular de la misma
     * categoría (o sin categoría): el entrenador lo armó por fuera y no hay que duplicarlo.
     */
    function seasonGaps(plans, trainings, from, to, S) {
        var out = [];
        var vis = visible(trainings);
        activePlans(plans, S).forEach(function (plan) {
            var avail = S.computeAvailability(plan);
            if (!avail || !avail.ok) return;
            var map = S.mapTrainingsToSlots(plan, avail, vis);
            var cat = norm(plan.categoria || plan.equipo);
            avail.slots.forEach(function (s) {
                if (s.excluido || s.fecha < from || s.fecha > to || map.bySlot[s.id]) return;
                var covered = vis.some(function (t) {
                    if (t.fecha !== s.fecha || t.estado === "cancelado" || S.isLinked(t, plan)) return false;
                    var tc = norm(t.categoria);
                    return !tc || !cat || tc === cat;
                });
                if (covered) return;
                var c = cycleAt(plan, s.fecha);
                out.push({
                    planId: plan.id,
                    plan: plan.nombre,
                    categoria: plan.categoria || plan.equipo || "",
                    slotId: s.id,
                    fecha: s.fecha,
                    hora: s.hora || "",
                    minutos: s.minutos || 0,
                    ciclo: c ? c.nombre : "",
                    foco: c ? S.cycleFocus(c) : ""
                });
            });
        });
        return out.sort(function (a, b) { return sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0; });
    }

    /** La semana de lunes a domingo, día por día. Las sesiones previstas solo se piden desde hoy. */
    function weekView(trainings, plans, todayKey, S) {
        var w = weekOf(todayKey);
        var inWeek = visible(trainings).filter(function (t) { return parseKey(t.fecha) && t.fecha >= w.start && t.fecha <= w.end; }).sort(byDate);
        var gapFrom = todayKey > w.start ? todayKey : w.start;
        var gaps = S ? seasonGaps(plans, trainings, gapFrom, w.end, S) : [];
        var days = [];
        for (var i = 0; i < 7; i++) {
            var f = addDays(w.start, i);
            days.push({
                fecha: f,
                label: shortDayLabel(f),
                hoy: f === todayKey,
                pasado: f < todayKey,
                trainings: inWeek.filter(function (t) { return t.fecha === f; }).map(function (t) { return describe(t, todayKey); }),
                gaps: gaps.filter(function (g) { return g.fecha === f; })
            });
        }
        var active = inWeek.filter(function (t) { return t.estado !== "cancelado"; });
        var pending = active.filter(function (t) { return t.fecha >= todayKey && needsWork(t); });
        return {
            start: w.start,
            end: w.end,
            label: rangeLabel(w.start, w.end),
            days: days,
            counts: {
                sesiones: active.length,
                realizadas: active.filter(function (t) { return t.estado === "realizado"; }).length,
                listas: active.filter(function (t) { return t.fecha >= todayKey && isOpen(t) && !needsWork(t); }).length,
                faltaArmar: pending.length,
                sinCrear: gaps.length,
                porArmar: pending.length + gaps.length
            }
        };
    }


    function diffDays(a, b) {
        var x = parseKey(a), y = parseKey(b);
        return x && y ? Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 86400000) : 0;
    }
    function shortDate(fecha) {
        var d = parseKey(fecha);
        return d ? d.getDate() + "/" + (d.getMonth() + 1) : "";
    }
    /** Semana n de m dentro de un tramo [a, b] (semanas calendario de lunes a domingo). */
    function weekIndex(a, b, todayKey) {
        var wa = weekOf(a).start;
        return { n: Math.floor(diffDays(wa, todayKey) / 7) + 1, de: Math.floor(diffDays(wa, weekOf(b).start) / 7) + 1 };
    }

    /**
     * Cómo va cada temporada activa: ciclo actual (semana n de m, foco, contenidos principales y cuánto se
     * practicó de lo que ya pasó), ciclos terminados sin evaluar y la próxima competencia.
     * Solo lee: lo practicado cuenta entrenamientos vinculados y marcados como realizados (igual que Season Lab).
     */
    function seasonStatus(plans, trainings, todayKey, S, opts) {
        if (!S) return [];
        opts = opts || {};
        var vis = visible(trainings);
        return activePlans(plans, S).map(function (plan) {
            var avail = S.computeAvailability(plan);
            if (!avail || !avail.ok) return null;
            var now = S.nowInfo(plan, avail, todayKey);
            var L = S.labels(plan);
            var out = {
                planId: plan.id,
                nombre: plan.nombre,
                categoria: plan.categoria || plan.equipo || "",
                estado: now.estado,
                labels: { ciclo: L.ciclo, semana: L.semana },
                semana: now.estado === "durante" ? weekIndex(plan.fecha_inicio, plan.fecha_fin, todayKey) : null,
                inicio: plan.fecha_inicio,
                inicioTxt: shortDate(plan.fecha_inicio),
                actual: null,
                siguiente: null,
                sinEvaluar: [],
                competencia: null
            };
            if (now.actual) {
                var c = now.actual;
                var rep = S.cycleReport(plan, c, avail, vis, { today: todayKey, deps: opts.deps, TL: opts.TL });
                out.actual = {
                    id: c.id,
                    nombre: c.nombre,
                    color: c.color || "",
                    foco: S.cycleFocus(c),
                    hasta: shortDate(c.fecha_fin),
                    semana: weekIndex(c.fecha_inicio, c.fecha_fin, todayKey),
                    contenidos: opts.deps ? S.contentLabels((c.contenidos || []).filter(function (x) { return x && x.prioridad === "principal"; }), opts.deps, 3) : [],
                    previstas: rep.previstas,
                    pasadas: rep.pasadas,
                    realizadas: rep.realizadas,
                    sinRegistro: rep.sinRegistro
                };
            } else if (now.siguiente) {
                out.siguiente = { id: now.siguiente.id, nombre: now.siguiente.nombre, desde: shortDate(now.siguiente.fecha_inicio), foco: S.cycleFocus(now.siguiente) };
            }
            out.sinEvaluar = (plan.ciclos || []).filter(function (c) {
                return c && c.fecha_fin && c.fecha_fin < todayKey && c.fecha_fin >= (plan.fecha_inicio || "") && !c.evaluacion && c.estado !== "cerrado";
            }).sort(function (a, b) { return a.fecha_fin < b.fecha_fin ? 1 : -1; }).map(function (c) {
                return { id: c.id, nombre: c.nombre, termino: shortDate(c.fecha_fin) };
            });
            var comp = now.competencias[0];
            if (comp) {
                var t = (S.EVENT_BY_ID || {})[comp.tipo] || {};
                out.competencia = { dia: dayLabel(comp.fecha, todayKey), hora: comp.hora || "", titulo: comp.titulo || t.label || "Partido", tipo: t.label || "", confirmado: comp.confirmado !== false };
            }
            return out;
        }).filter(Boolean);
    }


    // ------------------------------------------------------------------
    // Seguir donde dejaste y buscador
    // ------------------------------------------------------------------
    var RECENT_MAX = 8;

    /** Qué se recuerda de una ruta visitada: entrenamientos, temporadas y fichas de ejercicio. */
    function recentFromRoute(route) {
        var r = String(route || "");
        var m = /^trlab_(editor|cancha|analisis)__(.+)$/.exec(r);
        if (m) return { kind: "training", id: m[2], route: "trlab_editor__" + m[2] };
        m = /^season__([^_]+)(__.*)?$/.exec(r);
        if (m) return { kind: "season", id: m[1], route: r };
        m = /^ejercicio__(.+?)__(.+)$/.exec(r);
        if (m) return { kind: "exercise", id: m[1] + ":" + m[2], route: r };
        return null;
    }

    /** Agrega una visita al principio (sin repetir el mismo elemento). */
    function pushRecent(list, route, nowIso) {
        var item = recentFromRoute(route);
        var out = (Array.isArray(list) ? list : []).filter(function (x) { return x && x.kind && x.id != null; });
        if (!item) return out;
        item.at = nowIso || new Date().toISOString();
        out = out.filter(function (x) { return !(x.kind === item.kind && String(x.id) === String(item.id)); });
        out.unshift(item);
        return out.slice(0, RECENT_MAX);
    }

    /**
     * Visitas recientes con nombre actual. Lo que ya no existe (borrado, archivado) se descarta.
     * lookup = { training(id), season(id), exercise(key) } → nombre o null.
     */
    function resolveRecents(list, lookup, max) {
        var labels = { training: "Entrenamiento", season: "Temporada", exercise: "Ejercicio" };
        var out = [];
        (Array.isArray(list) ? list : []).forEach(function (x) {
            if (out.length >= (max || 3) || !x || !lookup[x.kind]) return;
            var name = lookup[x.kind](x.id);
            if (!name) return;
            out.push({ kind: x.kind, tipo: labels[x.kind], nombre: name, route: x.route });
        });
        return out;
    }

    /**
     * Búsqueda en el contenido propio: entrenamientos, temporadas, jugadas guardadas y ejercicios.
     * sources = { trainings, plans, plays, exercises: [{ key, title, route, area }] }. Todas las palabras
     * tienen que aparecer; primero lo propio y, dentro de cada grupo, lo que empieza con la búsqueda. Devuelve como máximo `max` resultados.
     */
    function searchContent(q, sources, max) {
        var words = norm(q).split(/\s+/).filter(function (w) { return w.length >= 2; });
        if (!words.length) return [];
        var rows = [];
        function add(tipo, nombre, extra, action) {
            var hay = norm(nombre + " " + (extra || ""));
            if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
            var starts = norm(nombre).indexOf(words[0]) === 0 ? 0 : 1;
            rows.push({ tipo: tipo, nombre: nombre, detalle: extra || "", action: action, rank: starts });
        }
        visible((sources || {}).trainings).forEach(function (t) {
            add("Entrenamiento", String(t.nombre || "Entrenamiento sin nombre"), [t.categoria, t.fecha ? shortDate(t.fecha) : ""].filter(Boolean).join(" · "), { route: "trlab_editor__" + t.id });
        });
        ((sources || {}).plans || []).forEach(function (p) {
            if (!p || p.id == null || p.deleted || p.deleted_at) return;
            add("Temporada", String(p.nombre || "Planificación " + (p.temporada || "")), p.categoria || "", { route: "season__" + p.id });
        });
        ((sources || {}).plays || []).forEach(function (p) {
            if (!p || p.id == null || p.deleted) return;
            add("Jugada", String(p.name || "Jugada"), [p.category, p.team].filter(Boolean).join(" · "), { play: p.id });
        });
        ((sources || {}).exercises || []).forEach(function (e) {
            add("Ejercicio", String(e.title || ""), e.area || "", { route: e.route });
        });
        var order = { Entrenamiento: 0, Temporada: 1, Jugada: 2, Ejercicio: 3 };
        // Lo propio (entrenamientos, temporadas, jugadas) va antes que la biblioteca de ejercicios.
        return rows.sort(function (a, b) { return (a.tipo === "Ejercicio") - (b.tipo === "Ejercicio") || a.rank - b.rank || order[a.tipo] - order[b.tipo] || a.nombre.localeCompare(b.nombre, "es"); }).slice(0, max || 8);
    }

    /** Todo lo que necesita la portada. `now` es un Date (por defecto, ahora). */
    function home(input) {
        input = input || {};
        var todayKey = keyOf(input.now || new Date());
        return {
            hoy: todayKey,
            next: nextTraining(input.trainings, todayKey),
            toClose: trainingsToClose(input.trainings, todayKey),
            week: weekView(input.trainings, input.plans, todayKey, input.S || null),
            seasons: seasonStatus(input.plans, input.trainings, todayKey, input.S || null, { deps: input.deps, TL: input.TL })
        };
    }

    /**
     * Entrenamiento nuevo (borrador) para una sesión prevista de una temporada: misma semilla que usa
     * Season Lab al crear desde un espacio (fecha, horario, duración, foco y contenidos del ciclo).
     * Devuelve null si la temporada o la sesión ya no existen.
     */
    function trainingForGap(plans, trainings, planId, slotId, deps, TL, S, newId) {
        var raw = (plans || []).filter(function (p) { return p && String(p.id) === String(planId); })[0];
        if (!raw) return null;
        var plan = S.normalizePlan(raw);
        var avail = S.computeAvailability(plan);
        if (!avail.ok) return null;
        var slot = avail.slots.filter(function (s) { return s.id === slotId && !s.excluido; })[0];
        if (!slot) return null;
        if (S.mapTrainingsToSlots(plan, avail, visible(trainings)).bySlot[slotId]) return null;
        var c = cycleAt(plan, slot.fecha);
        var seed = S.trainingSeed(plan, slot, c, deps || {});
        var t = TL.newTraining(seed.data, { newId: newId || Date.now() });
        t.ciclo_id = seed.extra.ciclo_id;
        t.season_ref = seed.extra.season_ref;
        t.objetivos.secundarios = seed.extra.secundarios;
        t.objetivos.contenidos = seed.extra.contenidos;
        return t;
    }

    /** Cierre rápido desde la portada: "se hizo" (realizado) o "no se hizo" (cancelado). No toca el plan. */
    function closeTraining(t, hecho, nowIso) {
        var c = JSON.parse(JSON.stringify(t));
        c.estado = hecho ? "realizado" : "cancelado";
        c.updated_at = nowIso || new Date().toISOString();
        return c;
    }

    return {
        CLOSE_WINDOW_DAYS: CLOSE_WINDOW_DAYS,
        keyOf: keyOf, addDays: addDays, weekOf: weekOf, dayLabel: dayLabel, rangeLabel: rangeLabel,
        needsWork: needsWork, describe: describe,
        nextTraining: nextTraining, trainingsToClose: trainingsToClose, seasonGaps: seasonGaps, weekView: weekView, seasonStatus: seasonStatus, home: home,
        trainingForGap: trainingForGap, closeTraining: closeTraining,
        recentFromRoute: recentFromRoute, pushRecent: pushRecent, resolveRecents: resolveRecents, searchContent: searchContent
    };
});
