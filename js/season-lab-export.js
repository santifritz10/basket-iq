/*
 * Basket Lab · Season Lab — descargas de la temporada (window.BasketSeasonExport)
 *
 * Funciones puras (sin DOM) sobre una planificación ya normalizada por BasketSeasonLabCore:
 *   sessionsCsv   planilla de sesiones (una fila por espacio de entrenamiento, con su estado real)
 *   cyclesCsv     planilla de ciclos (fechas, sesiones, foco, contenidos, planificado vs realizado)
 *   toIcs         calendario .ics (sesiones, competencias y otras fechas) para Google, Apple u Outlook
 *   documentHtml  documento imprimible de la temporada o de un ciclo («Guardar como PDF»)
 *   fileName      nombre de archivo seguro
 *
 * Todo es determinista: fechas, sumas y estados salen del motor, nunca de IA. No incluye datos
 * personales de jugadores (el plan solo guarda la cantidad) ni el diagnóstico del equipo.
 * Se prueba desde Node: tests/season-lab-export.test.mjs.
 */
(function (root, factory) {
    // El motor se busca al usarlo: en la app los scripts pueden terminar de cargar en otro orden.
    var nodeCore = null;
    if (!(root && root.BasketSeasonLabCore) && typeof module === "object" && module.exports && typeof require === "function") nodeCore = require("./season-lab-core.js");
    var api = factory(function () { return (root && root.BasketSeasonLabCore) || nodeCore; });
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketSeasonExport = api;
})(typeof window !== "undefined" ? window : null, function (S) {
    "use strict";

    var TRAINING_STATES = { borrador: "Borrador", planificado: "Planificado", listo: "Listo", realizado: "Realizado", cancelado: "Cancelado" };
    function sessionTypeLabel(id) { var x = S().SESSION_TYPES.filter(function (t) { return t[0] === id; })[0]; return x ? x[1] : "Entrenamiento"; }

    function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
    function sortByDate(list, key) { return list.slice().sort(function (a, b) { return a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0; }); }
    function cyclesOf(plan) { return sortByDate((plan.ciclos || []).filter(function (c) { return S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin); }), "fecha_inicio"); }
    function cycleById(plan, id) { return (plan.ciclos || []).filter(function (c) { return String(c.id) === String(id); })[0] || null; }
    function periodById(plan, id) { return (plan.periodos || []).filter(function (p) { return String(p.id) === String(id); })[0] || null; }
    function focusOf(c, deps) {
        var f = S().cycleFocus(c);
        if (f) return f;
        var m = (c.contenidos || []).filter(function (x) { return x && x.prioridad === "principal"; })[0];
        return m ? S().refLabel(m.ref, deps) : "";
    }
    function stateLabel(list, id, fallback) { var x = list.filter(function (s) { return s[0] === id; })[0]; return x ? x[1] : fallback || ""; }
    function fd(s) { if (!S().isDate(s)) return ""; return (+s.slice(8, 10)) + " " + S().MONTHS[+s.slice(5, 7) - 1].slice(0, 3) + " " + s.slice(0, 4); }
    function fdLong(s) { if (!S().isDate(s)) return ""; return S().DOW_NAMES[S().dow(s)] + " " + (+s.slice(8, 10)) + " de " + S().MONTHS[+s.slice(5, 7) - 1]; }
    function hours(min) { return String(Math.round(num(min) / 6) / 10).replace(".", ","); }

    /** Nombre de archivo sin acentos ni símbolos: "U15 · Temporada 2027" → "u15-temporada-2027". */
    function fileName(text, ext) {
        var base = String(text || "temporada").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "temporada";
        return base + (ext ? "." + ext : "");
    }

    // ------------------------------------------------------------------
    // Filas de sesiones (base de la planilla y del calendario)
    // ------------------------------------------------------------------
    /**
     * Una fila por espacio de entrenamiento de la temporada (o del ciclo opts.ciclo), con el entrenamiento
     * vinculado si lo hay. opts = { ciclo, desde, incluirExcluidos (true), TL }.
     */
    function sessionRows(plan, avail, trainings, opts) {
        opts = opts || {};
        if (!avail || !avail.ok) return [];
        var map = S().mapTrainingsToSlots(plan, avail, trainings || []);
        var weekNo = {};
        S().weeksOf(plan, avail).forEach(function (w) { weekNo[w.id] = w.numero; });
        var only = opts.ciclo ? cycleById(plan, opts.ciclo) : null;
        var incl = opts.incluirExcluidos !== false;
        return avail.slots.filter(function (s) {
            if (only && !S().inRange(s.fecha, only.fecha_inicio, only.fecha_fin)) return false;
            if (opts.desde && s.fecha < opts.desde) return false;
            return incl || !s.excluido;
        }).map(function (s) {
            var c = only || (s.ciclo_ids && s.ciclo_ids.length ? cycleById(plan, s.ciclo_ids[0]) : null);
            var per = c && c.periodo_id ? periodById(plan, c.periodo_id) : null;
            if (!per) per = sortByDate((plan.periodos || []).filter(function (p) { return S().isDate(p.fecha_inicio) && S().isDate(p.fecha_fin) && S().inRange(s.fecha, p.fecha_inicio, p.fecha_fin); }), "fecha_inicio").filter(function (p) { return p.nivel !== "macro"; })[0] || null;
            var t = map.bySlot[s.id] || null;
            var real = t && t.estado === "realizado" && opts.TL && opts.TL.realMinutesOf ? opts.TL.realMinutesOf(t) : null;
            var wk = plan.semanas && plan.semanas[s.semana];
            return {
                slot: s, fecha: s.fecha, dia: S().DOW_NAMES[s.dow], hora: s.hora || "", minutos: s.minutos,
                tipo: sessionTypeLabel(s.tipo), lugar: s.lugar || "",
                etapa: per ? per.nombre : "", ciclo: c ? c.nombre : "", ciclo_id: c ? c.id : null,
                semana: weekNo[s.semana] || "", foco: (wk && wk.foco) || (c ? focusOf(c, opts.deps) : ""),
                disponible: !s.excluido, motivo: s.excluido ? s.excluido.motivo || "" : "", extra: s.origen === "extra", titulo: s.titulo || "",
                entrenamiento: t ? t.nombre || "Entrenamiento sin nombre" : "", estado: t ? TRAINING_STATES[t.estado] || S().cap(t.estado || "") : "",
                minutosReales: real == null ? "" : real, training: t
            };
        });
    }

    // ------------------------------------------------------------------
    // CSV (punto y coma, UTF-8 con BOM: se abre bien en Excel en español y en Google Sheets)
    // ------------------------------------------------------------------
    function csvCell(v) {
        var s = v == null ? "" : String(v);
        // Evita que una celda de texto se interprete como fórmula al abrir la planilla.
        if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = "'" + s;
        if (/[";\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
        return s;
    }
    function toCsv(header, rows) {
        return "\uFEFF" + [header].concat(rows).map(function (r) { return r.map(csvCell).join(";"); }).join("\r\n") + "\r\n";
    }

    function sessionsCsv(plan, avail, trainings, opts) {
        var L = S().labels(plan);
        var rows = sessionRows(plan, avail, trainings, opts);
        return toCsv(
            ["Fecha", "Día", "Hora", "Minutos", "Tipo", "Lugar", L.periodo, L.ciclo, L.semana, "Foco", "Disponible", "Motivo", L.sesion + " vinculado", "Estado", "Minutos reales"],
            rows.map(function (r) {
                return [r.fecha, r.dia, r.hora, r.minutos, r.tipo + (r.extra ? " (extraordinaria)" : ""), r.lugar, r.etapa, r.ciclo, r.semana, r.foco, r.disponible ? "Sí" : "No", r.motivo, r.entrenamiento, r.estado, r.minutosReales];
            })
        );
    }

    function cyclesCsv(plan, avail, trainings, opts) {
        opts = opts || {};
        var L = S().labels(plan);
        var objById = {};
        (plan.objetivos || []).forEach(function (o) { objById[String(o.id)] = o; });
        var list = cyclesOf(plan).filter(function (c) { return !opts.ciclo || String(c.id) === String(opts.ciclo); });
        return toCsv(
            [L.ciclo, L.periodo, "Inicio", "Fin", "Semanas", "Sesiones previstas", "Minutos previstos", "Partidos", "Foco", "Contenidos principales", "Otros contenidos", "Objetivos", "Estado", "Vinculadas", "Realizadas", "Canceladas", "Minutos reales", "Decisión de la evaluación"],
            list.map(function (c) {
                var rep = S().cycleReport(plan, c, avail, trainings, { deps: opts.deps, TL: opts.TL, today: opts.today });
                var per = periodById(plan, c.periodo_id);
                var main = (c.contenidos || []).filter(function (x) { return x.prioridad === "principal"; }).map(function (x) { return S().refLabel(x.ref, opts.deps); });
                var rest = (c.contenidos || []).filter(function (x) { return x.prioridad !== "principal"; }).map(function (x) { return S().refLabel(x.ref, opts.deps); });
                var objs = (c.objetivo_ids || []).map(function (id) { var o = objById[String(id)]; return o ? o.nombre : ""; }).filter(Boolean);
                return [c.nombre, per ? per.nombre : "", c.fecha_inicio, c.fecha_fin, rep.semanas, rep.previstas, rep.minutosPrevistos, rep.partidos, focusOf(c, opts.deps),
                    main.join(", "), rest.join(", "), objs.join(", "), stateLabel(S().CYCLE_STATES, c.estado || "planificado"),
                    rep.vinculadas, rep.realizadas, rep.canceladas, rep.sesionesConDuracionReal ? rep.minutosReales : "",
                    c.evaluacion ? stateLabel(S().CYCLE_DECISIONS, c.evaluacion.decision, "Evaluado") : ""];
            })
        );
    }

    // ------------------------------------------------------------------
    // Calendario ICS (RFC 5545). Horas "flotantes": se ven a la misma hora local en cualquier calendario.
    // ------------------------------------------------------------------
    function icsText(v) { return String(v == null ? "" : v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
    function utf8Len(ch) { var c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; }
    /** Corta las líneas en 75 bytes como pide el estándar (sin partir caracteres). */
    function fold(line) {
        var out = [], cur = "", len = 0;
        Array.from(line).forEach(function (ch) {
            var l = utf8Len(ch);
            if (len + l > (out.length ? 74 : 75)) { out.push(cur); cur = ""; len = 0; }
            cur += ch; len += l;
        });
        out.push(cur);
        return out.join("\r\n ");
    }
    function icsDate(d) { return d.replace(/-/g, ""); }
    function icsDateTime(d, hhmm) { return icsDate(d) + "T" + hhmm.replace(":", "") + "00"; }
    function addMinutes(d, hhmm, min) {
        var t = (+hhmm.slice(0, 2)) * 60 + (+hhmm.slice(3, 5)) + Math.max(0, Math.round(min));
        var days = Math.floor(t / 1440); t -= days * 1440;
        var h = Math.floor(t / 60), m = t % 60;
        return { fecha: S().addDays(d, days), hora: (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m };
    }
    function stamp(now) {
        var d = now ? new Date(now) : new Date();
        return d.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    }
    function uidPart(v) { return String(v).replace(/[^A-Za-z0-9-]/g, "-"); }

    /**
     * opts = { sesiones (true), competencias (true), otros (true), desde, ciclo, now, deps, nombre }.
     * Devuelve { ics, sesiones, eventos } con los totales para mostrarlos antes de descargar.
     */
    function toIcs(plan, avail, trainings, opts) {
        opts = opts || {};
        var L = S().labels(plan);
        var dtstamp = stamp(opts.now);
        var host = "basketlab";
        var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Basket Lab//Season Lab//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsText(opts.nombre || plan.nombre || "Temporada")];
        var nSes = 0, nEv = 0;
        var only = opts.ciclo ? cycleById(plan, opts.ciclo) : null;
        var lo = only ? only.fecha_inicio : plan.fecha_inicio, hi = only ? only.fecha_fin : plan.fecha_fin;
        if (opts.desde && opts.desde > lo) lo = opts.desde;
        function timed(ev, fecha, hora, min) {
            if (/^\d{2}:\d{2}$/.test(hora || "")) {
                var end = addMinutes(fecha, hora, min > 0 ? min : 60);
                ev.push("DTSTART:" + icsDateTime(fecha, hora), "DTEND:" + icsDateTime(end.fecha, end.hora));
            } else {
                ev.push("DTSTART;VALUE=DATE:" + icsDate(fecha), "DTEND;VALUE=DATE:" + icsDate(S().addDays(fecha, 1)));
            }
        }
        if (opts.sesiones !== false) {
            sessionRows(plan, avail, trainings, { ciclo: opts.ciclo, desde: opts.desde, incluirExcluidos: false, deps: opts.deps }).forEach(function (r) {
                if (r.estado === "Cancelado") return;
                var ev = ["BEGIN:VEVENT", "UID:" + uidPart("ses-" + plan.id + "-" + r.slot.id) + "@" + host, "DTSTAMP:" + dtstamp];
                timed(ev, r.fecha, r.hora, r.minutos);
                var title = (r.extra && r.titulo ? r.titulo : r.tipo) + (r.ciclo ? " · " + r.ciclo : "");
                ev.push("SUMMARY:" + icsText(title));
                var desc = [];
                if (r.foco) desc.push("Foco: " + r.foco);
                if (r.entrenamiento) desc.push(L.sesion + ": " + r.entrenamiento + (r.estado ? " (" + r.estado.toLowerCase() + ")" : ""));
                if (r.semana) desc.push(L.semana + " " + r.semana + " de la temporada");
                if (desc.length) ev.push("DESCRIPTION:" + icsText(desc.join("\n")));
                if (r.lugar) ev.push("LOCATION:" + icsText(r.lugar));
                ev.push("CATEGORIES:" + icsText(L.sesiones), "END:VEVENT");
                lines.push.apply(lines, ev);
                nSes++;
            });
        }
        sortByDate((plan.eventos || []).filter(function (e) { return e && S().isDate(e.fecha); }), "fecha").forEach(function (e) {
            var t = S().EVENT_BY_ID[e.tipo];
            if (!t || t.grupo === "sesion") return; // las sesiones extra y los cambios de horario ya están en las sesiones
            var comp = S().isCompetition(e) || e.tipo === "evaluacion";
            if (comp ? opts.competencias === false : opts.otros === false) return;
            var end = S().eventEnd(e);
            if (end < lo || e.fecha > hi) return;
            var ev = ["BEGIN:VEVENT", "UID:" + uidPart("ev-" + plan.id + "-" + e.id) + "@" + host, "DTSTAMP:" + dtstamp];
            if (end > e.fecha) ev.push("DTSTART;VALUE=DATE:" + icsDate(e.fecha), "DTEND;VALUE=DATE:" + icsDate(S().addDays(end, 1)));
            else timed(ev, e.fecha, e.hora, num(e.minutos) || (comp ? 90 : 60));
            var title = t.label + (e.titulo ? ": " + e.titulo : "") + (e.rival && String(e.titulo || "").indexOf(e.rival) < 0 ? " vs " + e.rival : "");
            ev.push("SUMMARY:" + icsText(title + (e.confirmado === false ? " (a confirmar)" : "")));
            var desc = [];
            if (e.competencia) desc.push("Competencia: " + e.competencia);
            if (e.notas) desc.push(e.notas);
            if (desc.length) ev.push("DESCRIPTION:" + icsText(desc.join("\n")));
            if (e.lugar) ev.push("LOCATION:" + icsText(e.lugar));
            if (e.confirmado === false) ev.push("STATUS:TENTATIVE");
            ev.push("TRANSP:" + (t.bloquea ? "TRANSPARENT" : "OPAQUE"), "CATEGORIES:" + icsText(t.label), "END:VEVENT");
            lines.push.apply(lines, ev);
            nEv++;
        });
        lines.push("END:VCALENDAR");
        return { ics: lines.map(fold).join("\r\n") + "\r\n", sesiones: nSes, eventos: nEv };
    }

    // ------------------------------------------------------------------
    // Documento imprimible
    // ------------------------------------------------------------------
    var DOC_OPTIONS = {
        objetivos: "Objetivos de la temporada",
        estructura: "Etapas y ciclos",
        detalle: "Detalle de cada ciclo (foco, contenidos, semanas)",
        fechas: "Competencias, evaluaciones y recesos",
        sesiones: "Calendario de sesiones",
        balance: "Planificado vs realizado y evaluaciones"
    };
    var DOC_DEFAULTS = { objetivos: true, estructura: true, detalle: true, fechas: true, sesiones: false, balance: true };
    function docOptions(given) {
        var o = {};
        Object.keys(DOC_DEFAULTS).forEach(function (k) { o[k] = given && typeof given[k] === "boolean" ? given[k] : DOC_DEFAULTS[k]; });
        return o;
    }

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    }
    function para(text) { return String(text || "").trim() ? "<p>" + esc(String(text).trim()).replace(/\n/g, "<br>") + "</p>" : ""; }
    function table(head, rows, cls) {
        if (!rows.length) return "";
        return '<table class="' + (cls || "t") + '"><thead><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
            rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + (c && c.html != null ? c.html : esc(c)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
    }

    function cycleDetail(plan, c, avail, opts) {
        var L = S().labels(plan);
        var st = avail.ok ? S().rangeStats(avail, c.fecha_inicio, c.fecha_fin) : null;
        var per = periodById(plan, c.periodo_id);
        var objById = {};
        (plan.objetivos || []).forEach(function (o) { objById[String(o.id)] = o; });
        var conts = (c.contenidos || []).map(function (x) {
            var pr = S().PRIORITY_BY_ID[x.prioridad], ph = S().PHASE_BY_ID[x.fase];
            return [S().refLabel(x.ref, opts.deps), pr ? pr[1] : "", ph ? ph[1] : "", x.nota || ""];
        });
        var objs = (c.objetivo_ids || []).map(function (id) { return objById[String(id)]; }).filter(Boolean);
        var weeks = avail.ok ? S().microcycles(plan, c, avail) : [];
        var wkRows = weeks.filter(function (w) { return w.data && (w.data.foco || w.data.notas || (w.data.contenidos || []).length); }).map(function (w) {
            return [L.semana + " " + w.numero + " · " + fd(w.inicio), w.data.foco || "", (w.data.contenidos || []).map(function (x) { return S().refLabel(x.ref || x, opts.deps); }).join(", "), w.data.notas || ""];
        });
        var prog = (c.progresion || []).filter(function (p) { return p && (p.nombre || p.criterio); });
        return '<section class="cyc" style="--c:' + esc(c.color || "#ff8b2b") + '"><h3>' + esc(c.nombre) + "</h3>" +
            '<p class="meta">' + esc([per ? per.nombre : "", fd(c.fecha_inicio) + " – " + fd(c.fecha_fin), st ? st.semanas + " semanas · " + st.sesiones + " sesiones · " + hours(st.minutos) + " h · " + st.partidos + " partidos" : ""].filter(Boolean).join(" · ")) + "</p>" +
            (focusOf(c, opts.deps) ? '<p class="focus"><strong>Foco:</strong> ' + esc(focusOf(c, opts.deps)) + "</p>" : "") +
            (conts.length ? "<h4>Contenidos</h4>" + table(["Contenido", "Prioridad", "Momento", "Nota"], conts) : '<p class="muted">Sin contenidos cargados.</p>') +
            (objs.length ? "<h4>Objetivos que trabaja</h4><ul>" + objs.map(function (o) { return "<li>" + esc(o.nombre) + "</li>"; }).join("") + "</ul>" : "") +
            (prog.length ? "<h4>Progresión</h4><ol>" + prog.map(function (p) { return "<li><strong>" + esc(p.nombre || "Etapa") + "</strong>" + (p.criterio ? ". Para avanzar: " + esc(p.criterio) : "") + "</li>"; }).join("") + "</ol>" : "") +
            (wkRows.length ? "<h4>" + esc(L.semanas) + " con indicaciones propias</h4>" + table([L.semana, "Foco", "Contenidos", "Notas"], wkRows) : "") +
            (c.notas ? "<h4>Notas</h4>" + para(c.notas) : "") + "</section>";
    }

    function cycleEvaluationHtml(plan, c, rep) {
        var ev = c.evaluacion;
        if (!ev) return "";
        var objById = {};
        (plan.objetivos || []).forEach(function (o) { objById[String(o.id)] = o; });
        var obs = rep.contenidos.filter(function (x) { return x.observado; }).map(function (x) { return [x.label, x.practicado, stateLabel(S().DIAG_STATES, x.observado)]; });
        var objs = Object.keys(ev.objetivos || {}).map(function (k) { var o = objById[k]; return o ? [o.nombre, stateLabel(S().OBJECTIVE_STATES, ev.objetivos[k])] : null; }).filter(Boolean);
        return '<div class="eval"><h4>Evaluación de «' + esc(c.nombre) + "» (" + esc(fd(ev.fecha)) + ")</h4>" +
            (ev.decision ? "<p><strong>Decisión:</strong> " + esc(stateLabel(S().CYCLE_DECISIONS, ev.decision)) + "</p>" : "") +
            (obs.length ? table(["Contenido", "Sesiones realizadas que lo trabajaron", "Aprendizaje observado"], obs) : "") +
            (objs.length ? table(["Objetivo", "Estado"], objs) : "") +
            (ev.logros ? "<p><strong>Logros:</strong> " + esc(ev.logros) + "</p>" : "") +
            (ev.dificultades ? "<p><strong>Dificultades:</strong> " + esc(ev.dificultades) + "</p>" : "") +
            (ev.ajustes ? "<p><strong>Ajustes:</strong> " + esc(ev.ajustes) + "</p>" : "") + "</div>";
    }

    /**
     * Documento HTML completo. opts = { incluir, ciclo, deps, TL, today, coach, preview, now }.
     * Sin opts.preview el documento abre el diálogo de impresión al cargar.
     */
    function documentHtml(plan, avail, trainings, opts) {
        opts = opts || {};
        var inc = docOptions(opts.incluir);
        var L = S().labels(plan);
        var only = opts.ciclo ? cycleById(plan, opts.ciclo) : null;
        var model = S().MODEL_BY_ID[plan.modelo];
        var cs = cyclesOf(plan).filter(function (c) { return !only || String(c.id) === String(only.id); });
        var stats = avail && avail.ok ? (only ? S().rangeStats(avail, only.fecha_inicio, only.fecha_fin) : null) : null;
        var gs = avail && avail.ok ? avail.stats : null;
        var title = only ? only.nombre : plan.nombre;
        var parts = [];

        // Encabezado y datos generales
        var facts = [];
        if (only) {
            var per = periodById(plan, only.periodo_id);
            facts.push(["Temporada", plan.nombre], [L.periodo, per ? per.nombre : "—"], ["Fechas", fd(only.fecha_inicio) + " – " + fd(only.fecha_fin)]);
            if (stats) facts.push(["Sesiones previstas", String(stats.sesiones)], ["Horas", hours(stats.minutos) + " h"], ["Partidos", String(stats.partidos)]);
            facts.push(["Estado", stateLabel(S().CYCLE_STATES, only.estado || "planificado")]);
        } else {
            facts.push(["Categoría", [plan.equipo, plan.categoria].filter(Boolean).join(" · ") || "—"], ["Fechas", fd(plan.fecha_inicio) + " – " + fd(plan.fecha_fin)], ["Modelo", model ? model.label : "—"]);
            if (gs) facts.push(["Sesiones disponibles", String(gs.disponibles)], ["Horas de entrenamiento", hours(gs.minutos) + " h"], ["Semanas con actividad", gs.semanasActivas + " de " + gs.semanasCalendario], ["Competencias", String(gs.partidos)]);
            facts.push(["Estado", stateLabel(S().PLAN_STATES, plan.estado || "borrador", "Borrador")]);
        }
        var dias = S().patternFor(plan, only ? only.fecha_inicio : plan.fecha_inicio).dias || [];
        parts.push('<header class="doc-head"><p class="kicker">Basket Lab · Season Lab</p><h1>' + esc(title) + "</h1>" +
            (only ? "" : '<p class="sub">' + esc(plan.temporada ? "Temporada " + plan.temporada : "Planificación de temporada") + "</p>") + "</header>" +
            '<dl class="facts">' + facts.map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("") + "</dl>" +
            (dias.length ? '<p class="days"><strong>Días de entrenamiento:</strong> ' + esc(dias.slice().sort(function (a, b) { return num(a.dow) - num(b.dow); }).map(function (d) { return S().DOW_NAMES[d.dow] + (d.hora ? " " + d.hora : "") + " (" + num(d.minutos) + " min)"; }).join(", ")) + "</p>" : ""));
        if (only && focusOf(only, opts.deps)) parts.push('<p class="focus big"><strong>Foco:</strong> ' + esc(focusOf(only, opts.deps)) + "</p>");

        if (!only && inc.objetivos && (plan.objetivos || []).length) {
            parts.push("<h2>Objetivos de la temporada</h2>" + table(["Objetivo", "Dimensión", "Indicadores", "Estado"], plan.objetivos.map(function (o) {
                return [{ html: "<strong>" + esc(o.nombre) + "</strong>" + (o.descripcion ? '<br><span class="muted">' + esc(o.descripcion) + "</span>" : "") }, stateLabel(S().OBJECTIVE_DIMENSIONS, o.dimension), (o.indicadores || []).join("; "), stateLabel(S().OBJECTIVE_STATES, o.estado || "no_evaluado")];
            })));
        }

        if (!only && inc.estructura && (cs.length || (plan.periodos || []).length)) {
            var pers = sortByDate((plan.periodos || []).filter(function (p) { return S().isDate(p.fecha_inicio); }), "fecha_inicio");
            parts.push("<h2>" + esc(L.periodos) + " y " + esc(L.ciclos.toLowerCase()) + "</h2>" +
                (pers.length ? table([L.periodo, "Fechas", "Propósito"], pers.map(function (p) { return [(p.nivel === "macro" ? L.macro + ": " : "") + p.nombre, fd(p.fecha_inicio) + " – " + fd(p.fecha_fin), p.proposito || ""]; })) : "") +
                table([L.ciclo, "Fechas", "Semanas", "Sesiones", "Horas", "Foco"], cs.map(function (c) {
                    var st = avail.ok ? S().rangeStats(avail, c.fecha_inicio, c.fecha_fin) : { semanas: "", sesiones: "", minutos: 0 };
                    return [{ html: '<span class="dot" style="background:' + esc(c.color || "#ff8b2b") + '"></span>' + esc(c.nombre) }, fd(c.fecha_inicio) + " – " + fd(c.fecha_fin), st.semanas, st.sesiones, hours(st.minutos), focusOf(c, opts.deps)];
                })));
        }

        if (inc.detalle && cs.length) {
            parts.push((only ? "" : "<h2>Detalle de cada " + esc(L.ciclo.toLowerCase()) + "</h2>") + cs.map(function (c) { return cycleDetail(plan, c, avail || {}, opts); }).join(""));
        }

        if (inc.fechas) {
            var lo = only ? only.fecha_inicio : plan.fecha_inicio, hi = only ? only.fecha_fin : plan.fecha_fin;
            var evs = sortByDate((plan.eventos || []).filter(function (e) { var t = S().EVENT_BY_ID[e && e.tipo]; return t && t.grupo !== "sesion" && S().isDate(e.fecha) && S().overlap(e.fecha, S().eventEnd(e), lo, hi); }), "fecha");
            if (evs.length) parts.push("<h2>Competencias, evaluaciones y recesos</h2>" + table(["Fecha", "Tipo", "Detalle", "Resultado"], evs.map(function (e) {
                var end = S().eventEnd(e);
                return [fd(e.fecha) + (end > e.fecha ? " – " + fd(end) : "") + (e.hora ? " " + e.hora : ""), S().EVENT_BY_ID[e.tipo].label + (e.confirmado === false ? " (a confirmar)" : ""), [e.titulo, e.rival ? "vs " + e.rival : "", e.lugar].filter(Boolean).join(" · "), e.resultado || ""];
            })));
        }

        if (inc.sesiones && avail && avail.ok) {
            var rows = sessionRows(plan, avail, trainings, { ciclo: only ? only.id : null, deps: opts.deps, TL: opts.TL });
            var byMonth = {};
            rows.forEach(function (r) { (byMonth[S().monthKey(r.fecha)] = byMonth[S().monthKey(r.fecha)] || []).push(r); });
            var months = Object.keys(byMonth).sort();
            if (months.length) parts.push('<h2>Calendario de sesiones</h2>' + months.map(function (mk) {
                return '<h4 class="month">' + esc(S().cap(S().MONTHS[+mk.slice(5, 7) - 1]) + " " + mk.slice(0, 4)) + "</h4>" + table(["Fecha", "Hora", "Min", L.ciclo, L.sesion], byMonth[mk].map(function (r) {
                    return [fdLong(r.fecha), r.hora, r.disponible ? r.minutos : "", only ? r.foco : r.ciclo, r.disponible ? (r.entrenamiento ? r.entrenamiento + (r.estado ? " (" + r.estado.toLowerCase() + ")" : "") : "") : { html: '<span class="muted">Sin entrenamiento: ' + esc(r.motivo) + "</span>" }];
                }), "t compact");
            }).join(""));
        }

        if (inc.balance) {
            var repOpts = { deps: opts.deps, TL: opts.TL, today: opts.today };
            var reps = cs.map(function (c) { return { c: c, rep: S().cycleReport(plan, c, avail || {}, trainings || [], repOpts) }; });
            var anyData = reps.some(function (x) { return x.rep.vinculadas || x.c.evaluacion; });
            if (anyData) {
                parts.push("<h2>Planificado vs realizado</h2>" + table([L.ciclo, "Previstas", "Realizadas", "Canceladas", "Sin registro", "Min. previstos", "Min. reales", "Evaluación"], reps.map(function (x) {
                    var r = x.rep;
                    return [x.c.nombre, r.previstas, r.realizadas, r.canceladas, r.sinRegistro, r.minutosPrevistos, r.sesionesConDuracionReal ? r.minutosReales : "—", x.c.evaluacion ? stateLabel(S().CYCLE_DECISIONS, x.c.evaluacion.decision, "Evaluado") : "Sin evaluar"];
                })) + '<p class="muted">«Sin registro»: espacios ya pasados sin un entrenamiento marcado como realizado o cancelado. Los minutos reales salen solo de las sesiones con duración real cargada.</p>' +
                    reps.map(function (x) { return cycleEvaluationHtml(plan, x.c, x.rep); }).join(""));
            }
            if (!only && plan.cierre) {
                var ci = plan.cierre;
                parts.push("<h2>Cierre de temporada</h2>" + (ci.fecha ? '<p class="muted">Cerrada el ' + esc(fd(ci.fecha)) + "</p>" : "") +
                    [["Logros", ci.logros], ["Pendientes", ci.pendientes], ["Recomendaciones para la próxima temporada", ci.recomendaciones], ["Notas", ci.notas]].filter(function (x) { return x[1]; }).map(function (x) { return "<h4>" + esc(x[0]) + "</h4>" + para(x[1]); }).join(""));
            }
        }

        var gen = opts.now ? new Date(opts.now) : new Date();
        var genTxt = fd(gen.toISOString().slice(0, 10));
        var footer = "Basket Lab · " + (opts.coach ? opts.coach + " · " : "") + "Generado el " + genTxt;
        return "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + esc(title) + "</title><style>" + css(footer) + "</style></head><body><div class=\"page\">" +
            '<div class="preview-bar"><span>Vista previa. Para guardarlo, tocá Descargar y elegí «Guardar como PDF».</span><button type="button" onclick="window.print()">Descargar</button></div>' +
            parts.join("") +
            '<footer class="doc-foot"><span>' + esc(footer) + "</span><span>Fechas y totales calculados por Basket Lab a partir de la planificación.</span></footer>" +
            "</div>" + (opts.preview ? "" : "<script>window.addEventListener('load',function(){window.focus();window.print();});<\/script>") + "</body></html>";
    }

    function css(footer) {
        var f = JSON.stringify(footer);
        return [
            ":root{--ink:#111827;--muted:#6b7280;--line:#e5e7eb;--accent:#ff8b2b}",
            "*{box-sizing:border-box}",
            "body{margin:0;padding:28px;font:13px/1.5 'Segoe UI',system-ui,-apple-system,sans-serif;color:var(--ink);background:#fff}",
            ".page{max-width:900px;margin:0 auto}",
            ".doc-head{border-bottom:3px solid var(--accent);padding-bottom:10px;margin-bottom:14px}",
            ".kicker{margin:0;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#c2410c}",
            "h1{margin:4px 0 2px;font-size:24px}",
            ".sub{margin:0;color:var(--muted)}",
            "h2{margin:24px 0 8px;font-size:17px;border-bottom:1px solid var(--line);padding-bottom:4px;break-after:avoid;page-break-after:avoid}",
            "h3{margin:0 0 2px;font-size:15px}",
            "h4{margin:12px 0 6px;font-size:13px;break-after:avoid;page-break-after:avoid}",
            ".facts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 10px}",
            ".facts div{border:1px solid var(--line);border-radius:8px;padding:6px 10px}",
            ".facts dt{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}",
            ".facts dd{margin:0;font-weight:700}",
            ".days{margin:0 0 6px}",
            ".focus{margin:6px 0}.focus.big{font-size:14px}",
            ".muted{color:var(--muted)}",
            ".t{width:100%;border-collapse:collapse;margin:4px 0 10px;font-size:12px}",
            ".t th{text-align:left;padding:5px 7px;border-bottom:2px solid var(--accent);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}",
            ".t td{padding:5px 7px;border-bottom:1px solid var(--line);vertical-align:top}",
            ".t tr{break-inside:avoid;page-break-inside:avoid}",
            ".compact td{padding:3px 7px}",
            ".dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:middle}",
            ".cyc{margin:12px 0 16px;padding:10px 14px;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:8px;break-inside:avoid-page}",
            ".meta{margin:0 0 6px;color:var(--muted);font-size:12px}",
            ".eval{margin:10px 0;padding:8px 12px;border:1px dashed #cbd5e1;border-radius:8px;break-inside:avoid}",
            ".month{margin-top:14px;color:#7c2d12}",
            "ul,ol{margin:4px 0 8px;padding-left:20px}",
            ".doc-foot{margin-top:24px;padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;color:var(--muted);font-size:11px}",
            ".preview-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:10px;margin:-28px -28px 18px;padding:10px 28px;background:#1f2937;color:#fff;font-size:13px}",
            ".preview-bar button{font:inherit;font-weight:700;padding:8px 16px;border:0;border-radius:8px;background:#ff9800;color:#1a1206;cursor:pointer}",
            "@page{size:A4;margin:14mm 13mm 16mm;@bottom-left{content:" + f + ";font:9pt 'Segoe UI',system-ui,sans-serif;color:#6b7280}@bottom-right{content:\"Página \" counter(page) \" de \" counter(pages);font:9pt 'Segoe UI',system-ui,sans-serif;color:#6b7280}}",
            "@media print{body{padding:0}.page{max-width:none}.preview-bar{display:none}}",
            "@media (max-width:640px){body{padding:16px}.preview-bar{margin:-16px -16px 14px;padding:10px 16px;flex-wrap:wrap}.facts{grid-template-columns:1fr 1fr}.t{display:block;overflow-x:auto}}"
        ].join("\n");
    }

    return {
        TRAINING_STATES: TRAINING_STATES, DOC_OPTIONS: DOC_OPTIONS, DOC_DEFAULTS: DOC_DEFAULTS, docOptions: docOptions,
        fileName: fileName, sessionRows: sessionRows, toCsv: toCsv, sessionsCsv: sessionsCsv, cyclesCsv: cyclesCsv,
        toIcs: toIcs, fold: fold, documentHtml: documentHtml
    };
});
