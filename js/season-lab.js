/*
 * Basket Lab · Season Lab — pantallas de la planificación de temporada (window.BasketSeasonLab)
 *
 * Toda la lógica (fechas, disponibilidad, ciclos, matriz, vínculos) vive en js/season-lab-core.js.
 * Esta capa solo dibuja y guarda a través del host que arma main.js:
 *
 *   host = {
 *     plans(), getPlan(id), savePlan(stored) → Promise<{ sync, error }>, deletePlan(id) → Promise,
 *     trainings(), saveTraining(t) → { ok, training }, TL (BasketTrainingLabCore),
 *     articles(), renderBoardThumb(article, boardId), openExercise(key), addExercise(key),
 *     openTraining(id), printTraining(t), navigate(route), coach()
 *   }
 *
 * Rutas (main.js): "planificacion_anual" (inicio), "season__<id>[__<tab>]", "season__<id>__ciclo__<cid>[__<tab>]",
 * "season_asistente__<id>" (asistente de creación o configuración), "planificacion_anual_<id>" (enlaces anteriores).
 *
 * Usa las clases visuales de Training Lab (.trl-*) para mantener la misma identidad, y agrega .ssl-*.
 */
(function (root) {
    "use strict";

    function S() { return root.BasketSeasonLabCore; }
    function Ex() { return root.BasketExercises; }
    /** Foco escrito del ciclo o, si no hay, su contenido marcado como foco principal. */
    function focusOf(c) {
        if (!c) return "";
        var f = S().cycleFocus(c);
        if (f) return f;
        var m = (c.contenidos || []).filter(function (x) { return x && x.prioridad === "principal"; })[0];
        return m ? S().refLabel(m.ref, deps()) : "";
    }
    function deps() { return { fund: root.BasketFundCatalog, tactical: root.BasketTacticalCatalog }; }

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    }
    var ICONS = {
        plus: '<path d="M12 5v14M5 12h14"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
        layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
        target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
        grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
        edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
        x: '<path d="M6 6l12 12M18 6L6 18"/>',
        next: '<path d="M9 5l7 7-7 7"/>',
        prev: '<path d="M15 5l-7 7 7 7"/>',
        open: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
        link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
        unlink: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/><path d="M3 3l18 18"/>',
        copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
        download: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
        book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>',
        star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
        check: '<path d="M5 12l5 5 9-10"/>',
        warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
        users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.6 3.2-6 6.5-6s6 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2 .7 3.3 2.9 3.5 6"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.6a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 002 1.2L10 21h4l.5-2.6a7 7 0 002-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
        board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><circle cx="12" cy="12" r="3"/>'
    };
    function icon(n) { return '<svg class="trl-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[n] || "") + "</svg>"; }
    function n(v) { var x = Number(v); return isFinite(x) ? x : 0; }
    function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(sel) === String(v) ? " selected" : "") + ">" + esc(label) + "</option>"; }
    function plural(k, one, many) { return k + " " + (k === 1 ? one : many); }

    function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
    function fd(s, o) { var d = parse(s); if (!d) return "—"; return d.toLocaleDateString("es-AR", o || { day: "numeric", month: "short" }).replace(".", ""); }
    function fdy(s) { return fd(s, { day: "numeric", month: "short", year: "numeric" }); }
    function fdw(s) { var t = fd(s, { weekday: "short", day: "numeric", month: "short" }); return t.charAt(0).toUpperCase() + t.slice(1); }
    function hours(min) { var h = Math.round(n(min) / 6) / 10; return String(h).replace(".", ","); }

    // ------------------------------------------------------------------
    // Estado
    // ------------------------------------------------------------------
    var host = null, container = null;
    var view = { zoom: "temporada", matrixBy: "ciclos", calMonth: null, calMode: null, collapsed: {} };
    var cache = { key: null, avail: null };

    function loadPlan(id) {
        var raw = host.getPlan(id);
        return raw ? S().normalizePlan(raw) : null;
    }
    function availOf(plan) {
        var key = plan.id + "|" + (plan.updated_at || "") + "|" + JSON.stringify([plan.fecha_inicio, plan.fecha_fin, plan.disponibilidad, plan.eventos, (plan.periodos || []).map(function (p) { return [p.fecha_inicio, p.fecha_fin, p.dias]; }), (plan.ciclos || []).map(function (c) { return [c.id, c.fecha_inicio, c.fecha_fin, c.dias]; })]);
        if (cache.key !== key) { cache.key = key; cache.avail = S().computeAvailability(plan); }
        return cache.avail;
    }

    // ------------------------------------------------------------------
    // Guardado con estado real
    // ------------------------------------------------------------------
    var saveSeq = 0;
    function setSaveState(state, msg) {
        var el = root.document.querySelector("[data-ssl-save]");
        if (!el) return;
        el.className = "ssl-save ssl-save--" + state;
        el.textContent = msg;
    }
    /** Guarda el plan (copia local + cuenta). La interfaz solo dice "Guardado" cuando el servidor lo confirma. */
    function commit(plan) {
        var stored = S().toStored(plan);
        plan.updated_at = stored.updated_at;
        plan.version = 2;
        var my = ++saveSeq;
        setSaveState("saving", "Guardando…");
        return Promise.resolve(host.savePlan(stored)).then(function (r) {
            if (my !== saveSeq) return r;
            r = r || {};
            if (r.local === false) setSaveState("error", r.error || "No se pudo guardar en este dispositivo.");
            else if (r.sync === "remote") setSaveState("ok", "Guardado en tu cuenta");
            else if (r.sync === "local") setSaveState("local", "Guardado en este dispositivo");
            else if (r.sync === "offline") setSaveState("local", "Sin conexión: guardado en este dispositivo, se sube al volver internet");
            else if (r.sync === "conflict") setSaveState("error", "Esta temporada cambió en otro dispositivo. Recargá la página antes de seguir editando.");
            else setSaveState("error", "No se pudo guardar en tu cuenta" + (r.error ? " (" + r.error + ")" : "") + ". Quedó en este dispositivo.");
            return r;
        }).catch(function (e) {
            setSaveState("error", "No se pudo guardar: " + (e && e.message || "error"));
            return { sync: "error" };
        });
    }

    function toast(msg) {
        var el = root.document.getElementById("ssl-toast");
        if (!el) {
            el = root.document.createElement("div");
            el.id = "ssl-toast";
            el.className = "trl-toast";
            el.setAttribute("role", "status");
            el.setAttribute("aria-live", "polite");
            root.document.body.appendChild(el);
        }
        el.innerHTML = "<span>" + esc(msg) + "</span>";
        el.classList.add("is-on");
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { el.classList.remove("is-on"); }, 3800);
    }

    function modal(opts) { return root.BasketModal.open(opts); }
    function confirmBox(title, html, okLabel, danger) {
        return new Promise(function (resolve) {
            var m = modal({
                title: title, body: html,
                footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn ' + (danger ? "tb-btn--danger-solid" : "tb-btn--accent") + '" data-ok>' + esc(okLabel || "Aceptar") + "</button>",
                onClose: function () { resolve(false); }
            });
            m.footer.querySelector("[data-ok]").onclick = function () { resolve(true); m.close("force"); };
        });
    }

    // ------------------------------------------------------------------
    // Entrada
    // ------------------------------------------------------------------
    function render(target, route, h) {
        host = h;
        container = target;
        route = String(route || "inicio");
        if (route === "inicio") return renderHome();
        var p = route.split(":");
        if (p[0] === "asistente") return renderWizard(p[1], p[2] ? Number(p[2]) : null);
        if (p[0] === "plan") {
            var plan = loadPlan(p[1]);
            if (!plan) return renderMissing();
            if (p[2] === "ciclo") return renderCycle(plan, p[3], p[4] || "general");
            return renderPlan(plan, p[2] || "resumen");
        }
        return renderHome();
    }

    function renderMissing() {
        container.innerHTML = '<section class="trl ssl"><div class="trl-empty"><p><strong>No encontramos esta planificación.</strong></p><p>Puede haber sido eliminada en otro dispositivo.</p><button type="button" class="tb-btn tb-btn--accent" data-nav="planificacion_anual">Ir a Season Lab</button></div></section>';
        container.querySelector("[data-nav]").onclick = function () { host.navigate("planificacion_anual"); };
    }

    // ------------------------------------------------------------------
    // Pantalla principal (sección 38)
    // ------------------------------------------------------------------
    function heroArt() {
        // Portada gráfica temporal. Cuando exista public/images/season-lab/season-lab-hero.webp (con derechos
        // verificados), host.heroImage() devuelve su dirección y se usa la foto.
        var photo = host.heroImage ? host.heroImage() : null;
        if (photo) return '<img src="' + esc(photo) + '" alt="" class="trl-hero-photo">';
        var bars = [[20, 70, "#f5c542"], [95, 120, "#ff8b2b"], [220, 90, "#4f8cff"], [315, 110, "#34c38f"], [430, 60, "#a678ff"]];
        return '<svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" class="trl-hero-svg">' +
            '<defs><radialGradient id="sslg" cx="78%" cy="30%" r="70%"><stop offset="0" stop-color="#ff8b2b" stop-opacity=".36"/><stop offset=".55" stop-color="#ff8b2b" stop-opacity=".06"/><stop offset="1" stop-color="#0e1524" stop-opacity="0"/></radialGradient></defs>' +
            '<rect width="600" height="260" fill="url(#sslg)"/>' +
            '<g stroke="#ffb067" stroke-opacity=".16">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<path d="M' + (300 + i * 34) + ' 30v200"/>'; }).join("") + "</g>" +
            '<g transform="translate(300 0)">' + bars.map(function (b, i) { return '<rect x="' + (b[0] / 2) + '" y="' + (60 + i * 30) + '" width="' + (b[1] / 2 + 40) + '" height="16" rx="8" fill="' + b[2] + '" fill-opacity=".75"/>'; }).join("") + "</g>" +
            '<g fill="#e8eefb" fill-opacity=".9"><path d="M420 214l6 10 6-10z"/><path d="M500 214l6 10 6-10z"/><circle cx="560" cy="219" r="5"/></g>' +
            '<path d="M470 40v190" stroke="#ff8b2b" stroke-width="2" stroke-dasharray="5 6"/>' +
            "</svg>";
    }

    function planCard(raw, trainings, today) {
        var p = S().normalizePlan(raw);
        var a = S().computeAvailability(p);
        var ex = a.ok ? S().execution(p, a, trainings, today) : null;
        var model = S().MODEL_BY_ID[p.modelo];
        var now = S().nowInfo(p, a, today);
        var top = (p.objetivos || []).filter(function (o) { return o.prioridad === "alta"; }).concat(p.objetivos || []).filter(function (o, i, arr) { return arr.indexOf(o) === i; }).slice(0, 2);
        var pct = ex && ex.previstas ? Math.min(100, Math.round(ex.realizadas * 100 / ex.previstas)) : 0;
        var state = p.estado === "borrador" ? "borrador" : p.estado;
        return '<article class="ssl-card" data-open-plan="' + esc(p.id) + '">' +
            '<div class="ssl-card-top"><span class="ssl-pill ssl-pill--' + esc(state) + '">' + esc(stateLabel(p)) + "</span>" + (p.legacy ? '<span class="ssl-pill">Formato anterior</span>' : "") + "</div>" +
            '<h3><a href="#" data-open-plan="' + esc(p.id) + '">' + esc(p.nombre) + "</a></h3>" +
            '<p class="ssl-card-meta">' + esc([p.equipo, p.categoria].filter(Boolean).join(" · ") || "Sin categoría") + "</p>" +
            '<p class="ssl-card-meta">' + esc(fdy(p.fecha_inicio)) + " – " + esc(fdy(p.fecha_fin)) + " · " + esc(model ? model.label : "Sin modelo") + "</p>" +
            '<dl class="ssl-card-stats">' +
            "<div><dt>" + esc(S().labels(p).ciclos) + "</dt><dd>" + (p.ciclos || []).length + "</dd></div>" +
            "<div><dt>Sesiones previstas</dt><dd>" + (a.ok && !a.stats.sinPatron ? a.stats.disponibles : "—") + "</dd></div>" +
            "<div><dt>Realizadas</dt><dd>" + (ex ? ex.realizadas : "—") + "</dd></div>" +
            "</dl>" +
            (a.ok && !a.stats.sinPatron ? '<div class="ssl-progress" role="img" aria-label="Realizadas ' + (ex ? ex.realizadas : 0) + " de " + a.stats.disponibles + ' sesiones previstas"><span style="width:' + pct + '%"></span></div>' : '<p class="ssl-card-note">' + (p.legacy ? "Planificación anterior: completá los días de entrenamiento para calcular sesiones." : "Sin días de entrenamiento cargados.") + "</p>") +
            (now.actual ? '<p class="ssl-card-now"><strong>Ahora:</strong> ' + esc(now.actual.nombre) + (focusOf(now.actual) ? " · " + esc(focusOf(now.actual)) : "") + "</p>" : "") +
            (top.length ? '<ul class="ssl-card-goals">' + top.map(function (o) { return "<li>" + esc(o.nombre) + "</li>"; }).join("") + "</ul>" : "") +
            '<div class="ssl-card-actions">' + (p.estado === "borrador" ? '<button type="button" class="tb-btn tb-btn--accent tb-btn--small" data-wizard="' + esc(p.id) + '">Continuar asistente</button>' : '<button type="button" class="tb-btn tb-btn--small" data-open-plan="' + esc(p.id) + '">Abrir</button>') +
            '<button type="button" class="tb-btn tb-btn--small" data-del-plan="' + esc(p.id) + '" aria-label="Eliminar «' + esc(p.nombre) + '»">' + icon("trash") + "</button></div>" +
            "</article>";
    }
    function stateLabel(p) {
        var f = S().PLAN_STATES.filter(function (x) { return x[0] === p.estado; })[0];
        return f ? f[1] : "En curso";
    }

    function renderHome() {
        var all = host.plans();
        var templates = all.filter(S().isTemplate);
        var plans = all.filter(function (p) { return !S().isTemplate(p); });
        var trainings = host.trainings();
        var today = S().todayISO();
        var active = plans.map(S().normalizePlan).filter(function (p) { return p.estado !== "borrador" && p.estado !== "archivada" && p.estado !== "finalizada"; });
        var running = active.filter(function (p) { return S().isDate(p.fecha_inicio) && S().inRange(today, p.fecha_inicio, p.fecha_fin); });
        var tot = { prev: 0, done: 0, min: 0, eval: null, cycle: null };
        active.forEach(function (p) {
            var a = S().computeAvailability(p);
            if (!a.ok || a.stats.sinPatron) return;
            var ex = S().execution(p, a, trainings, today);
            tot.prev += a.stats.disponibles;
            tot.done += ex.realizadas;
            tot.min += a.stats.minutos;
            var now = S().nowInfo(p, a, today);
            if (now.evaluaciones[0] && (!tot.eval || now.evaluaciones[0].fecha < tot.eval.fecha)) tot.eval = Object.assign({ plan: p.nombre }, now.evaluaciones[0]);
            if (!tot.cycle && now.actual) tot.cycle = { nombre: now.actual.nombre, plan: p.nombre, foco: focusOf(now.actual) };
        });
        var kpis = [
            ["Temporadas activas", String(active.length), running.length ? plural(running.length, "en curso hoy", "en curso hoy") : "ninguna en curso hoy"],
            ["Ciclo actual", tot.cycle ? tot.cycle.nombre : "—", tot.cycle ? tot.cycle.plan : "sin ciclo en curso"],
            ["Sesiones previstas", String(tot.prev), "con fechas reales"],
            ["Sesiones realizadas", String(tot.done), "marcadas en Training Lab"],
            ["Horas disponibles", hours(tot.min), "en temporadas activas"],
            ["Próxima evaluación", tot.eval ? fdw(tot.eval.fecha) : "—", tot.eval ? (tot.eval.titulo || "Evaluación") + " · " + tot.eval.plan : "sin evaluaciones programadas"]
        ];
        var sorted = plans.slice().sort(function (a, b) { return String(b.updated_at || b.id).localeCompare(String(a.updated_at || a.id)); });
        container.innerHTML =
            '<section class="trl ssl ssl-home">' +
            '<header class="trl-hero ssl-hero"><div class="trl-hero-art" aria-hidden="true">' + heroArt() + "</div>" +
            '<div class="trl-hero-text"><p class="trl-kicker">Basket Lab · Planificación de temporada</p><h2>Season Lab</h2>' +
            '<p class="trl-lead">Diseñá tu temporada. Organizá tus ciclos. Construí el desarrollo de tu equipo.</p>' +
            '<div class="trl-hero-actions"><button type="button" class="tb-btn tb-btn--accent trl-btn-lg" data-new-plan>' + icon("plus") + "Nueva planificación</button>" +
            (sorted.length ? '<button type="button" class="tb-btn trl-btn-lg" data-open-last>' + icon("map") + "Abrir planificación</button>" : "") +
            (sorted.length ? '<button type="button" class="tb-btn trl-btn-lg" data-open-cal>' + icon("calendar") + "Ver calendario</button>" : "") +
            "</div></div></header>" +
            '<div class="ssl-kpis">' + kpis.map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value ssl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Mis temporadas</h3></div>' +
            (sorted.length ? '<div class="ssl-cards">' + sorted.map(function (p) { return planCard(p, trainings, today); }).join("") + "</div>"
                : '<div class="trl-empty"><p><strong>Todavía no tenés planificaciones.</strong></p><p>El asistente te guía paso a paso: equipo, días de entrenamiento, calendario, diagnóstico, objetivos y modelo. Podés guardarlo como borrador y seguir después.</p><button type="button" class="tb-btn tb-btn--accent" data-new-plan>' + icon("plus") + "Nueva planificación</button></div>") +
            "</section>" +
            (templates.length ? '<section class="trl-panel"><div class="trl-panel-head"><h3>Mis plantillas de temporada</h3></div><p class="ac-muted">Estructura, ciclos, contenidos, días y objetivos reutilizables, con fechas relativas. No incluyen calendario, evaluaciones ni entrenamientos.</p><div class="ssl-cards">' + templates.map(templateCard).join("") + "</div></section>" : "") +
            '<p class="ssl-foot ac-muted">Las planificaciones anuales anteriores (bimestrales y flexibles) siguen acá con sus ciclos, fechas y entrenamientos. Se completan sin perder nada.</p>' +
            "</section>";
        var sec = container.querySelector(".ssl-home");
        sec.addEventListener("click", function (e) {
            if (e.target.closest("a[data-open-plan]")) e.preventDefault();
            if (e.target.closest("[data-new-plan]")) { newPlan(templates); return; }
            var ut = e.target.closest("[data-use-tpl]");
            if (ut) { fromTemplateModal(templates.filter(function (x) { return String(x.id) === ut.getAttribute("data-use-tpl"); })[0]); return; }
            var dt = e.target.closest("[data-del-tpl]");
            if (dt) { deleteTemplate(dt.getAttribute("data-del-tpl")); return; }
            if (e.target.closest("[data-open-last]")) { host.navigate("season__" + sorted[0].id); return; }
            if (e.target.closest("[data-open-cal]")) { host.navigate("season__" + sorted[0].id + "__calendario"); return; }
            var w = e.target.closest("[data-wizard]");
            if (w) { host.navigate("season_asistente__" + w.getAttribute("data-wizard")); return; }
            var d = e.target.closest("[data-del-plan]");
            if (d) { deletePlan(d.getAttribute("data-del-plan")); return; }
            var o = e.target.closest("[data-open-plan]");
            if (o) {
                var raw = host.getPlan(o.getAttribute("data-open-plan"));
                host.navigate((raw && raw.estado === "borrador" ? "season_asistente__" : "season__") + o.getAttribute("data-open-plan"));
            }
        });
    }

    function newPlan(templates) {
        if (templates && templates.length) {
            var m = modal({
                title: "Nueva planificación", size: "lg",
                body: '<p>Podés empezar de cero con el asistente o partir de una de tus plantillas.</p><div class="ssl-choice"><button type="button" class="ssl-linkcard" data-scratch><strong>Desde cero</strong><span>El asistente te guía en 9 pasos.</span></button>' +
                    templates.map(function (t) { return '<button type="button" class="ssl-linkcard" data-tpl="' + esc(t.id) + '"><strong>' + esc(t.nombre) + "</strong><span>" + esc(plural((t.ciclos || []).length, "ciclo", "ciclos") + (t.duracion_dias ? " · " + Math.round(t.duracion_dias / 7) + " semanas" : "") + (t.categoria ? " · " + t.categoria : "")) + "</span></button>"; }).join("") + "</div>",
                footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button>'
            });
            m.body.addEventListener("click", function (e) {
                if (e.target.closest("[data-scratch]")) { m.close("force"); newPlan(); return; }
                var b = e.target.closest("[data-tpl]");
                if (b) { m.close("force"); fromTemplateModal(templates.filter(function (x) { return String(x.id) === b.getAttribute("data-tpl"); })[0]); }
            });
            return;
        }
        var p = S().newPlan({}, { id: Date.now() });
        commit(p);
        host.navigate("season_asistente__" + p.id);
    }

    function templateCard(t) {
        return '<article class="ssl-card ssl-card--tpl"><div class="ssl-card-top"><span class="ssl-pill">Plantilla</span></div><h3>' + esc(t.nombre) + "</h3>" +
            (t.descripcion ? '<p class="ssl-card-meta">' + esc(t.descripcion) + "</p>" : "") +
            '<p class="ssl-card-meta">' + esc([t.categoria, plural((t.ciclos || []).length, "ciclo", "ciclos"), plural((t.objetivos || []).length, "objetivo", "objetivos"), t.duracion_dias ? Math.round(t.duracion_dias / 7) + " semanas" : ""].filter(Boolean).join(" · ")) + "</p>" +
            (t.origen && t.origen.nombre ? '<p class="ssl-card-meta">Creada desde «' + esc(t.origen.nombre) + "»</p>" : "") +
            '<div class="ssl-card-actions"><button type="button" class="tb-btn tb-btn--accent tb-btn--small" data-use-tpl="' + esc(t.id) + '">Usar plantilla</button><button type="button" class="tb-btn tb-btn--small" data-del-tpl="' + esc(t.id) + '" aria-label="Eliminar plantilla «' + esc(t.nombre) + '»">' + icon("trash") + "</button></div></article>";
    }

    function fromTemplateModal(tpl) {
        if (!tpl) return;
        var body = '<form novalidate><div class="ssl-wgrid">' +
            field("Nombre de la nueva planificación *", '<input name="nombre" maxlength="140" value="' + esc(String(tpl.nombre || "").replace(/^Plantilla · /, "")) + '">', "", "ssl-span2") +
            field("Categoría", '<input name="categoria" maxlength="60" value="' + esc(tpl.categoria || "") + '">') +
            field("Fecha de inicio *", '<input type="date" name="fecha_inicio">') +
            field("Fecha de finalización *", '<input type="date" name="fecha_fin">', tpl.duracion_dias ? "La plantilla dura " + tpl.duracion_dias + " días." : "") +
            '</div><p class="ac-muted">Los ciclos se ubican a partir de la fecha de inicio. Lo que no entra en las fechas nuevas se recorta y te avisamos. Después revisás todo en el asistente.</p><p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: "Usar «" + tpl.nombre + "»", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Crear borrador</button>' });
        var f = m.body.querySelector("form");
        f.elements.fecha_inicio.addEventListener("change", function () {
            if (tpl.duracion_dias && S().isDate(f.elements.fecha_inicio.value) && !f.elements.fecha_fin.value) f.elements.fecha_fin.value = S().addDays(f.elements.fecha_inicio.value, tpl.duracion_dias - 1);
        });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var g = function (k) { return String(f.elements[k].value || "").trim(); };
            var er = f.querySelector(".ssl-werr");
            var msg = !g("nombre") ? "Poné un nombre." : !S().isDate(g("fecha_inicio")) || !S().isDate(g("fecha_fin")) ? "Completá las fechas." : g("fecha_fin") < g("fecha_inicio") ? "La fecha final es anterior a la inicial." : "";
            if (msg) { er.hidden = false; er.textContent = msg; return; }
            var r = S().planFromTemplate(tpl, { nombre: g("nombre"), categoria: g("categoria"), fecha_inicio: g("fecha_inicio"), fecha_fin: g("fecha_fin") }, { id: Date.now() });
            m.close("force");
            commit(r.plan).then(function () {
                host.navigate("season_asistente__" + r.plan.id);
                if (r.notas.length) toast(r.notas.join(" "));
            });
        };
    }

    function deleteTemplate(id) {
        var t = host.getPlan(id);
        if (!t) return;
        confirmBox("Eliminar plantilla", "<p>Se elimina la plantilla <strong>" + esc(t.nombre) + "</strong>. Las temporadas creadas con ella no cambian.</p>", "Eliminar", true).then(function (ok) {
            if (!ok) return;
            Promise.resolve(host.deletePlan(id)).then(function () { toast("Plantilla eliminada."); renderHome(); });
        });
    }

    function deletePlan(id) {
        var p = loadPlan(id);
        if (!p) return;
        var linked = S().linkedTrainings(p, host.trainings());
        confirmBox("Eliminar planificación", "<p>Se elimina <strong>" + esc(p.nombre) + "</strong> con sus ciclos, objetivos y calendario.</p>" +
            (linked.length ? "<p>Los " + linked.length + " entrenamientos vinculados <strong>no se borran</strong>: siguen en Training Lab.</p>" : "") +
            "<p>No se puede deshacer.</p>", "Eliminar", true).then(function (ok) {
            if (!ok) return;
            Promise.resolve(host.deletePlan(id)).then(function () { toast("Planificación eliminada."); renderHome(); });
        });
    }

    // ------------------------------------------------------------------
    // Asistente de creación (sección 7) — también sirve para "Configuración"
    // ------------------------------------------------------------------
    var STEPS = ["Identificación", "Contexto", "Disponibilidad", "Calendario", "Diagnóstico", "Objetivos", "Modelo", "Propuesta", "Revisión"];

    function renderWizard(id, stepArg) {
        var plan = loadPlan(id);
        if (!plan) return renderMissing();
        var editing = plan.estado !== "borrador";
        var step = stepArg || (editing ? 1 : n(plan.asistente_paso) || 1);
        var original = JSON.parse(JSON.stringify(plan));
        container.innerHTML = '<section class="trl ssl ssl-wizard"><header class="trl-pagehead"><div><p class="trl-kicker">Season Lab · ' + (editing ? "Configuración" : "Nueva planificación") + "</p><h2>" + esc(plan.nombre || "Nueva planificación") + '</h2></div><span class="ssl-save" data-ssl-save aria-live="polite"></span></header>' +
            '<ol class="ssl-steps" aria-label="Pasos">' + STEPS.map(function (s, i) {
                return '<li><button type="button" class="ssl-step' + (i + 1 === step ? " is-active" : "") + (i + 1 < step ? " is-done" : "") + '" data-step="' + (i + 1) + '"' + (i + 1 === step ? ' aria-current="step"' : "") + "><span>" + (i + 1) + "</span>" + esc(s) + "</button></li>";
            }).join("") + "</ol>" +
            '<form class="ssl-wbody" novalidate></form>' +
            '<footer class="ssl-wfoot"><button type="button" class="tb-btn" data-exit>' + (editing ? "Volver a la temporada" : "Guardar borrador y salir") + "</button><span></span>" +
            (step > 1 ? '<button type="button" class="tb-btn" data-prev>' + icon("prev") + "Anterior</button>" : "") +
            (step < 9 ? '<button type="button" class="tb-btn tb-btn--accent" data-next>Siguiente' + icon("next") + "</button>" : "") +
            "</footer></section>";
        var sec = container.querySelector(".ssl-wizard");
        var form = sec.querySelector(".ssl-wbody");
        var stepApi = STEP_RENDER[step - 1](form, plan, editing);

        function readAndValidate() {
            var err = stepApi && stepApi.read ? stepApi.read() : null;
            if (err) {
                var box = form.querySelector(".ssl-werr") || form.insertBefore(root.document.createElement("p"), form.firstChild);
                box.className = "ssl-werr";
                box.setAttribute("role", "alert");
                box.textContent = err;
                return false;
            }
            return true;
        }
        function go(to) {
            if (!readAndValidate()) return;
            if (!editing) plan.asistente_paso = Math.max(n(plan.asistente_paso), to);
            saveWithImpact(plan, original, editing).then(function (ok) {
                if (!ok) return;
                if (to === "exit") host.navigate(editing ? "season__" + plan.id : "planificacion_anual");
                else renderWizard(plan.id, to);
            });
        }
        sec.addEventListener("click", function (e) {
            var s = e.target.closest("[data-step]");
            if (s) { go(Number(s.getAttribute("data-step"))); return; }
            if (e.target.closest("[data-next]")) { go(step + 1); return; }
            if (e.target.closest("[data-prev]")) { go(step - 1); return; }
            if (e.target.closest("[data-exit]")) { go("exit"); return; }
            if (e.target.closest("[data-confirm-plan]")) {
                if (!readAndValidate()) return;
                var v = S().validatePlan(plan, { avail: S().computeAvailability(plan) });
                if (v.errores.length) { toast("Corregí los errores marcados antes de confirmar."); return; }
                plan.estado = "activa";
                delete plan.asistente_paso;
                commit(plan).then(function () { host.navigate("season__" + plan.id); });
            }
        });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
    }

    /**
     * En una temporada ya confirmada, los cambios de días, eventos o fechas muestran su impacto antes
     * de guardarse (sección 8). En un borrador se guarda directo.
     */
    function saveWithImpact(plan, original, editing) {
        if (!editing) return commit(plan).then(function () { return true; });
        var linked = S().linkedTrainings(original, host.trainings());
        var d = S().diffAvailability(original, plan, linked, S().todayISO());
        var changed = d.quitados.length || d.agregados.length || d.modificados.length;
        if (!changed) return commit(plan).then(function () { return true; });
        var html = "<p>Este cambio modifica los espacios de entrenamiento de la temporada:</p><ul>" +
            "<li>Sesiones disponibles: <strong>" + (d.antes ? d.antes.disponibles : 0) + " → " + (d.despues ? d.despues.disponibles : 0) + "</strong> (" + (d.sesiones >= 0 ? "+" : "") + d.sesiones + ")</li>" +
            "<li>Minutos disponibles: <strong>" + (d.antes ? d.antes.minutos : 0) + " → " + (d.despues ? d.despues.minutos : 0) + "</strong></li>" +
            (d.quitados.length ? "<li>Espacios que desaparecen: " + d.quitados.length + "</li>" : "") +
            (d.agregados.length ? "<li>Espacios nuevos: " + d.agregados.length + "</li>" : "") +
            (d.modificados.length ? "<li>Espacios con otro horario o duración: " + d.modificados.length + "</li>" : "") +
            (d.pasados ? "<li><strong>" + d.pasados + " de esos cambios son en fechas ya pasadas.</strong></li>" : "") +
            "</ul>" +
            (d.entrenamientosAfectados.length ? "<p>" + plural(d.entrenamientosAfectados.length, "entrenamiento vinculado queda", "entrenamientos vinculados quedan") + " sin su espacio original: <strong>no se borran</strong> y siguen vinculados a la temporada por su fecha.</p>" : "") +
            '<p class="ac-muted">Los entrenamientos ya realizados y sus observaciones no se modifican.</p>';
        return confirmBox("Revisar el impacto antes de guardar", html, "Aplicar cambio").then(function (ok) {
            if (!ok) return false;
            return commit(plan).then(function () { return true; });
        });
    }

    function field(label, inner, hint, cls) {
        return '<label class="tb-field' + (cls ? " " + cls : "") + '"><span>' + esc(label) + "</span>" + inner + (hint ? '<small class="ssl-hint">' + esc(hint) + "</small>" : "") + "</label>";
    }
    function val(form, name) { var el = form.querySelector('[name="' + name + '"]'); return el ? String(el.value || "").trim() : ""; }

    var LEVELS3 = [["", "Sin definir"], ["inicial", "Inicial"], ["intermedio", "Intermedio"], ["avanzado", "Avanzado"]];
    var MATERIALS = [["balones", "Balones"], ["conos", "Conos"], ["chalecos", "Chalecos"], ["aros_bajos", "Aros bajos o adaptados"], ["escalera", "Escalera de coordinación"], ["vallas", "Vallas"], ["bandas", "Bandas elásticas"], ["pizarra", "Pizarra"]];

    var STEP_RENDER = [
        // 1 · Identificación
        function (form, plan) {
            form.innerHTML = '<h3 class="ssl-wtitle">¿Qué temporada vas a planificar?</h3>' +
                '<div class="ssl-wgrid">' +
                field("Nombre de la planificación *", '<input name="nombre" maxlength="140" required value="' + esc(plan.nombre) + '" placeholder="Ej: U15 · Temporada 2027">') +
                field("Temporada", '<input name="temporada_label" maxlength="40" value="' + esc(plan.temporada_label || "") + '" placeholder="Ej: 2027 o 2026/27">') +
                field("Equipo", '<input name="equipo" maxlength="80" value="' + esc(plan.equipo || "") + '" placeholder="Ej: Club Atlético · U15 A">') +
                field("Categoría", '<input name="categoria" maxlength="60" list="ssl-cats" value="' + esc(plan.categoria || "") + '" placeholder="Ej: U15"><datalist id="ssl-cats">' + ["Mini", "U11", "U13", "U15", "U17", "U19", "Primera"].concat(host.categories ? host.categories() : []).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (c) { return '<option value="' + esc(c) + '">'; }).join("") + "</datalist>") +
                field("Fecha de inicio *", '<input type="date" name="fecha_inicio" value="' + esc(plan.fecha_inicio || "") + '">') +
                field("Fecha de finalización *", '<input type="date" name="fecha_fin" value="' + esc(plan.fecha_fin || "") + '">', "La temporada puede durar 6, 9, 12 meses o lo que necesites, y cruzar de año.") +
                field("Nivel competitivo", '<input name="nivel_competitivo" maxlength="80" value="' + esc(plan.nivel_competitivo || "") + '" placeholder="Ej: Liga local, federativo, recreativo">') +
                field("Edad mínima", '<input type="number" min="4" max="60" name="edad_min" value="' + esc(plan.edad_min || "") + '">') +
                field("Edad máxima", '<input type="number" min="4" max="60" name="edad_max" value="' + esc(plan.edad_max || "") + '">') +
                field("Jugadores (aprox.)", '<input type="number" min="1" max="60" name="jugadores" value="' + esc(plan.jugadores || "") + '">') +
                "</div>" + durationNote(plan);
            form.addEventListener("change", function () {
                var a = val(form, "fecha_inicio"), b = val(form, "fecha_fin");
                var box = form.querySelector(".ssl-wnote");
                if (box) box.outerHTML = durationNote({ fecha_inicio: a, fecha_fin: b });
            });
            return {
                read: function () {
                    var a = val(form, "fecha_inicio"), b = val(form, "fecha_fin");
                    plan.nombre = val(form, "nombre");
                    plan.temporada_label = val(form, "temporada_label");
                    plan.equipo = val(form, "equipo");
                    plan.categoria = val(form, "categoria");
                    plan.nivel_competitivo = val(form, "nivel_competitivo");
                    plan.edad_min = val(form, "edad_min") ? n(val(form, "edad_min")) : null;
                    plan.edad_max = val(form, "edad_max") ? n(val(form, "edad_max")) : null;
                    plan.jugadores = val(form, "jugadores") ? n(val(form, "jugadores")) : null;
                    if (!plan.nombre) return "Poné un nombre a la planificación.";
                    if (!S().isDate(a) || !S().isDate(b)) return "Completá las fechas de inicio y finalización.";
                    if (b < a) return "La fecha de finalización tiene que ser posterior a la de inicio.";
                    if (S().diffDays(a, b) > 800) return "La temporada no puede superar los dos años.";
                    if (plan.edad_min && plan.edad_max && plan.edad_max < plan.edad_min) return "La edad máxima es menor que la mínima.";
                    plan.fecha_inicio = a;
                    plan.fecha_fin = b;
                    plan.temporada = Number(a.slice(0, 4));
                    return null;
                }
            };
        },
        // 2 · Contexto
        function (form, plan) {
            var c = plan.contexto || {};
            var mats = Array.isArray(c.materiales) ? c.materiales : [];
            form.innerHTML = '<h3 class="ssl-wtitle">Contexto del grupo</h3><p class="ac-muted">Todo es opcional. Sirve para proponer ejercicios compatibles y para tu propio registro.</p>' +
                '<div class="ssl-wgrid">' +
                field("Experiencia del grupo", '<select name="experiencia">' + [["", "Sin definir"], ["primera", "Primer año jugando"], ["algunos", "1 a 3 años"], ["experimentado", "Más de 3 años"], ["mixto", "Grupo mixto"]].map(function (x) { return opt(x[0], x[1], c.experiencia || ""); }).join("") + "</select>") +
                field("Nivel técnico general", '<select name="nivel_tecnico">' + LEVELS3.map(function (x) { return opt(x[0], x[1], c.nivel_tecnico || ""); }).join("") + "</select>") +
                field("Nivel táctico general", '<select name="nivel_tactico">' + LEVELS3.map(function (x) { return opt(x[0], x[1], c.nivel_tactico || ""); }).join("") + "</select>") +
                field("Disponibilidad de cancha", '<select name="cancha">' + [["", "Sin definir"], ["media", "Media cancha"], ["completa", "Cancha completa"], ["variable", "Variable"]].map(function (x) { return opt(x[0], x[1], c.cancha || ""); }).join("") + "</select>") +
                field("Aros disponibles", '<input type="number" min="0" max="12" name="aros" value="' + esc(c.aros != null ? c.aros : "") + '">') +
                field("Entrenadores", '<input type="number" min="1" max="10" name="entrenadores" value="' + esc(c.entrenadores || "") + '">') +
                "</div>" +
                '<fieldset class="ssl-checks"><legend>Materiales habituales</legend>' + MATERIALS.map(function (m) { return '<label><input type="checkbox" name="mat" value="' + m[0] + '"' + (mats.indexOf(m[0]) >= 0 ? " checked" : "") + "> " + esc(m[1]) + "</label>"; }).join("") + "</fieldset>" +
                '<details class="ssl-details"' + (c.recursos || c.competencia || c.institucionales ? " open" : "") + "><summary>Más contexto (opcional)</summary><div class=\"ssl-wgrid\">" +
                field("Otros recursos", '<textarea name="recursos" rows="2" maxlength="600">' + esc(c.recursos || "") + "</textarea>", "Preparador físico, gimnasio, video…", "ssl-span2") +
                field("Características de la competencia", '<textarea name="competencia" rows="2" maxlength="600">' + esc(c.competencia || "") + "</textarea>", "", "ssl-span2") +
                field("Objetivos institucionales", '<textarea name="institucionales" rows="2" maxlength="600">' + esc(c.institucionales || "") + "</textarea>", "Lo que espera el club de esta categoría.", "ssl-span2") +
                "</div></details>";
            return {
                read: function () {
                    plan.contexto = {
                        experiencia: val(form, "experiencia"), nivel_tecnico: val(form, "nivel_tecnico"), nivel_tactico: val(form, "nivel_tactico"),
                        cancha: val(form, "cancha"), aros: val(form, "aros") === "" ? null : n(val(form, "aros")), entrenadores: val(form, "entrenadores") ? n(val(form, "entrenadores")) : null,
                        materiales: Array.prototype.map.call(form.querySelectorAll('[name="mat"]:checked'), function (x) { return x.value; }),
                        recursos: val(form, "recursos"), competencia: val(form, "competencia"), institucionales: val(form, "institucionales")
                    };
                    return null;
                }
            };
        },
        // 3 · Disponibilidad
        function (form, plan) {
            var dias = plan.disponibilidad.dias;
            function rowsHtml() {
                return [1, 2, 3, 4, 5, 6, 7].map(function (d) {
                    var list = dias.filter(function (x) { return n(x.dow) === d; });
                    var on = list.length > 0;
                    var x = list[0] || { hora: "", minutos: 90, tipo: "entrenamiento", lugar: "" };
                    return '<div class="ssl-dayrow' + (on ? " is-on" : "") + '" data-dow="' + d + '">' +
                        '<label class="ssl-daycheck"><input type="checkbox" data-day-on' + (on ? " checked" : "") + "> <strong>" + S().DOW_NAMES[d] + "</strong></label>" +
                        '<label class="tb-field"><span>Hora</span><input type="time" data-f="hora" value="' + esc(x.hora || "") + '"' + (on ? "" : " disabled") + "></label>" +
                        '<label class="tb-field"><span>Minutos</span><input type="number" min="10" max="300" step="5" data-f="minutos" value="' + esc(x.minutos || 90) + '"' + (on ? "" : " disabled") + "></label>" +
                        '<label class="tb-field"><span>Tipo</span><select data-f="tipo"' + (on ? "" : " disabled") + ">" + S().SESSION_TYPES.map(function (t) { return opt(t[0], t[1], x.tipo || "entrenamiento"); }).join("") + "</select></label>" +
                        '<label class="tb-field"><span>Lugar o cancha</span><input data-f="lugar" maxlength="80" value="' + esc(x.lugar || "") + '"' + (on ? "" : " disabled") + "></label>" +
                        "</div>";
                }).join("");
            }
            form.innerHTML = '<h3 class="ssl-wtitle">¿Qué días entrenan?</h3><p class="ac-muted">Cada día puede tener su propia duración. Después vas a poder cambiar la frecuencia por etapa (por ejemplo, 4 sesiones en pretemporada y 3 en competencia).</p>' +
                '<div class="ssl-days">' + rowsHtml() + "</div>" +
                '<div class="ssl-live" aria-live="polite"></div>';
            function readDays() {
                var out = [];
                Array.prototype.forEach.call(form.querySelectorAll(".ssl-dayrow"), function (r) {
                    var d = Number(r.getAttribute("data-dow"));
                    if (!r.querySelector("[data-day-on]").checked) return;
                    var prev = dias.filter(function (x) { return n(x.dow) === d; })[0];
                    out.push({ id: prev && prev.id ? prev.id : "d" + d, dow: d, hora: r.querySelector('[data-f="hora"]').value || "", minutos: n(r.querySelector('[data-f="minutos"]').value), tipo: r.querySelector('[data-f="tipo"]').value, lugar: r.querySelector('[data-f="lugar"]').value.trim() });
                });
                return out;
            }
            function live() {
                var tmp = JSON.parse(JSON.stringify(plan));
                tmp.disponibilidad = { dias: readDays() };
                form.querySelector(".ssl-live").innerHTML = availSummary(S().computeAvailability(tmp));
            }
            form.addEventListener("change", function (e) {
                var on = e.target.closest("[data-day-on]");
                if (on) {
                    var r = on.closest(".ssl-dayrow");
                    r.classList.toggle("is-on", on.checked);
                    Array.prototype.forEach.call(r.querySelectorAll("[data-f]"), function (x) { x.disabled = !on.checked; });
                }
                live();
            });
            form.addEventListener("input", live);
            live();
            return {
                read: function () {
                    var d = readDays();
                    var bad = d.filter(function (x) { return !(x.minutos > 0); })[0];
                    if (bad) return "Indicá la duración del " + S().DOW_NAMES[bad.dow].toLowerCase() + ".";
                    plan.disponibilidad = { dias: d };
                    return null;
                }
            };
        },
        // 4 · Calendario competitivo
        function (form, plan) {
            function draw() {
                var evs = plan.eventos.slice().sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
                form.querySelector(".ssl-evlist").innerHTML = evs.length ? eventListHtml(evs, true) : '<p class="ac-muted">Todavía no cargaste fechas. Podés hacerlo ahora o más adelante desde el calendario.</p>';
                form.querySelector(".ssl-live").innerHTML = availSummary(S().computeAvailability(plan));
            }
            form.innerHTML = '<h3 class="ssl-wtitle">Calendario competitivo y fechas importantes</h3><p class="ac-muted">Partidos, torneos, evaluaciones, vacaciones, feriados, recesos, suspensiones y sesiones extra. Las fechas pueden ser tentativas.</p>' +
                '<div class="ssl-wgrid">' +
                field("Inicio de la competencia", '<input type="date" name="competencia_inicio" value="' + esc(plan.competencia_inicio || "") + '">') +
                field("Final de la competencia", '<input type="date" name="competencia_fin" value="' + esc(plan.competencia_fin || "") + '">') +
                "</div>" +
                '<div class="ssl-row-actions"><button type="button" class="tb-btn tb-btn--accent" data-add-ev>' + icon("plus") + 'Agregar fecha</button><button type="button" class="tb-btn" data-add-weekly>' + icon("calendar") + "Partidos semanales</button></div>" +
                '<div class="ssl-evlist"></div><div class="ssl-live" aria-live="polite"></div>';
            form.addEventListener("click", function (e) {
                if (e.target.closest("[data-add-ev]")) { eventModal(plan, null, null, function () { draw(); }); return; }
                if (e.target.closest("[data-add-weekly]")) { weeklyMatchesModal(plan, draw); return; }
                var ed = e.target.closest("[data-edit-ev]");
                if (ed) { eventModal(plan, ed.getAttribute("data-edit-ev"), null, draw); return; }
                var del = e.target.closest("[data-del-ev]");
                if (del) { plan.eventos = plan.eventos.filter(function (x) { return String(x.id) !== del.getAttribute("data-del-ev"); }); draw(); }
            });
            draw();
            return {
                read: function () {
                    var a = val(form, "competencia_inicio"), b = val(form, "competencia_fin");
                    if (a && b && b < a) return "El final de la competencia es anterior a su inicio.";
                    plan.competencia_inicio = a;
                    plan.competencia_fin = b;
                    return null;
                }
            };
        },
        // 5 · Diagnóstico
        function (form, plan) {
            form.innerHTML = '<h3 class="ssl-wtitle">Diagnóstico inicial</h3><p class="ac-muted">¿Desde dónde parte el equipo? Las escalas son orientativas, no diagnósticos científicos. Lo que no evalúes queda como «No evaluado». No se cargan valoraciones individuales.</p>' +
                diagnosisForm(plan) +
                '<p class="ac-muted">También podés completarlo más tarde desde la configuración.</p>';
            return { read: function () { readDiagnosis(form, plan); return null; } };
        },
        // 6 · Objetivos
        function (form, plan) {
            function draw() {
                form.querySelector(".ssl-objlist").innerHTML = plan.objetivos.length ? plan.objetivos.map(function (o) { return objectiveCard(o, plan, true); }).join("") : '<p class="ac-muted">Sin objetivos todavía. Pueden ser técnicos, tácticos, físicos, educativos, competitivos, individuales, colectivos o del propio entrenador.</p>';
            }
            form.innerHTML = '<h3 class="ssl-wtitle">Objetivos de la temporada</h3><p class="ac-muted">Pueden evaluarse por observación: no hace falta convertirlos en porcentajes.</p>' +
                '<button type="button" class="tb-btn tb-btn--accent" data-add-obj>' + icon("plus") + "Agregar objetivo</button>" +
                '<div class="ssl-objlist"></div>';
            form.addEventListener("click", function (e) {
                if (e.target.closest("[data-add-obj]")) { objectiveModal(plan, null, draw, true); return; }
                var ed = e.target.closest("[data-edit-obj]");
                if (ed) { objectiveModal(plan, ed.getAttribute("data-edit-obj"), draw, true); return; }
                var del = e.target.closest("[data-del-obj]");
                if (del) { removeObjective(plan, del.getAttribute("data-del-obj")); draw(); }
            });
            draw();
            return { read: function () { return null; } };
        },
        // 7 · Modelo
        function (form, plan) {
            form.innerHTML = '<h3 class="ssl-wtitle">Modelo de planificación</h3><p class="ac-muted">No existe una planificación universal. Todos los modelos usan la misma estructura y los podés modificar.</p>' +
                '<div class="ssl-models" role="radiogroup" aria-label="Modelo">' + S().MODELS.map(function (m) {
                    return '<label class="ssl-model' + (plan.modelo === m.id ? " is-on" : "") + '"><input type="radio" name="modelo" value="' + m.id + '"' + (plan.modelo === m.id ? " checked" : "") + ">" +
                        '<span class="ssl-model-head"><strong>' + esc(m.label) + "</strong>" + (m.avanzado ? '<span class="ssl-pill">Avanzado</span>' : "") + "</span>" +
                        '<span class="ssl-model-sum">' + esc(m.resumen) + "</span>" +
                        '<span class="ssl-evid ssl-evid--' + m.evidencia + '">' + esc(S().EVIDENCE[m.evidencia]) + "</span></label>";
                }).join("") + "</div>" +
                '<div class="ssl-model-info" aria-live="polite"></div>' +
                '<div class="ssl-wgrid">' +
                field("Duración orientativa de cada ciclo (semanas)", '<input type="number" min="1" max="12" name="semanas_ciclo" value="' + esc(plan.semanas_ciclo || 4) + '">', "Se usa para la propuesta; después cada ciclo puede durar lo que quieras.") +
                field("Vocabulario", '<select name="modo">' + opt("simple", "Simple: etapa, ciclo, semana, entrenamiento", plan.modo) + opt("avanzado", "Avanzado: período, mesociclo, microciclo, sesión", plan.modo) + "</select>") +
                "</div>";
            function info() {
                var id = val(form, "modelo") || (form.querySelector('[name="modelo"]:checked') || {}).value;
                var m = S().MODEL_BY_ID[id];
                Array.prototype.forEach.call(form.querySelectorAll(".ssl-model"), function (l) { l.classList.toggle("is-on", l.querySelector("input").checked); });
                form.querySelector(".ssl-model-info").innerHTML = m ? modelInfoHtml(m) : "";
            }
            form.addEventListener("change", info);
            info();
            return {
                read: function () {
                    var r = form.querySelector('[name="modelo"]:checked');
                    if (!r) return "Elegí un modelo (podés usar «Planificación personalizada» si preferís armar todo vos).";
                    plan.modelo = r.value;
                    plan.metodo_planificacion = r.value;
                    plan.semanas_ciclo = Math.max(1, Math.min(12, n(val(form, "semanas_ciclo")) || 4));
                    plan.modo = val(form, "modo") === "avanzado" ? "avanzado" : "simple";
                    return null;
                }
            };
        },
        // 8 · Propuesta
        function (form, plan, editing) {
            var L = S().labels(plan);
            function draw() {
                var a = S().computeAvailability(plan);
                var res = form.querySelector(".ssl-prop");
                if (!plan.ciclos.length && !plan.periodos.length) { res.innerHTML = '<p class="ac-muted">Todavía no generaste la propuesta.</p>'; return; }
                res.innerHTML = '<div class="ssl-table-wrap"><table class="ssl-table"><thead><tr><th scope="col">' + esc(L.ciclo) + '</th><th scope="col">' + esc(L.periodo) + '</th><th scope="col">Inicio</th><th scope="col">Fin</th><th scope="col">Semanas</th><th scope="col">Sesiones</th><th scope="col">Horas</th><th scope="col"><span class="trl-sr">Quitar</span></th></tr></thead><tbody>' +
                    plan.ciclos.map(function (c) {
                        var st = a.ok && S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin) ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : null;
                        return '<tr data-cid="' + esc(c.id) + '"><td><input aria-label="Nombre" data-cf="nombre" value="' + esc(c.nombre) + '"></td>' +
                            '<td><select aria-label="' + esc(L.periodo) + '" data-cf="periodo_id">' + opt("", "—", c.periodo_id || "") + plan.periodos.map(function (p) { return opt(p.id, p.nombre, c.periodo_id || ""); }).join("") + "</select></td>" +
                            '<td><input type="date" aria-label="Inicio" data-cf="fecha_inicio" value="' + esc(c.fecha_inicio) + '"></td><td><input type="date" aria-label="Fin" data-cf="fecha_fin" value="' + esc(c.fecha_fin) + '"></td>' +
                            "<td>" + (st ? st.semanas : "—") + "</td><td>" + (st ? st.sesiones : "—") + "</td><td>" + (st ? hours(st.minutos) : "—") + "</td>" +
                            '<td><button type="button" class="trl-icon-btn" data-del-c="' + esc(c.id) + '" aria-label="Quitar «' + esc(c.nombre) + '»">' + icon("x") + "</button></td></tr>";
                    }).join("") + "</tbody></table></div>" +
                    '<button type="button" class="tb-btn" data-add-c>' + icon("plus") + "Agregar " + esc(L.ciclo.toLowerCase()) + "</button>" +
                    '<h4 class="ssl-sub">' + esc(L.periodos) + "</h4>" +
                    '<ul class="ssl-plist">' + plan.periodos.map(function (p) { return "<li><span class=\"ssl-dot\" style=\"background:" + esc(p.color) + '"></span><input aria-label="Nombre" data-pf="nombre" data-pid="' + esc(p.id) + '" value="' + esc(p.nombre) + '"> <span class="ac-muted">' + esc(fd(p.fecha_inicio)) + " – " + esc(fd(p.fecha_fin)) + "</span></li>"; }).join("") + "</ul>" +
                    validationHtml(S().validatePlan(plan, { avail: a }));
            }
            var hasLinked = editing && S().linkedTrainings(plan, host.trainings()).length;
            form.innerHTML = '<h3 class="ssl-wtitle">Propuesta de estructura</h3><p class="ac-muted">Se calcula con tus fechas y tu calendario (sin inteligencia artificial). Es un punto de partida: cambiá nombres, fechas y cantidad de ciclos.</p>' +
                (S().MODEL_BY_ID[plan.modelo] ? '<p>Modelo: <strong>' + esc(S().MODEL_BY_ID[plan.modelo].label) + "</strong></p>" : "") +
                '<div class="ssl-row-actions"><button type="button" class="tb-btn tb-btn--accent" data-gen>' + icon("layers") + (plan.ciclos.length ? "Volver a generar" : "Generar propuesta") + "</button></div>" +
                '<div class="ssl-notes" aria-live="polite"></div><div class="ssl-prop"></div>';
            form.addEventListener("click", function (e) {
                if (e.target.closest("[data-gen]")) {
                    var go = function () {
                        var r = S().proposeStructure(plan, { semanasPorCiclo: plan.semanas_ciclo || 4 });
                        // Los ciclos con entrenamientos vinculados se conservan siempre.
                        var keep = plan.ciclos.filter(function (c) { return host.trainings().some(function (t) { return t.season_ref && String(t.season_ref.ciclo_id) === String(c.id); }); });
                        plan.periodos = r.periodos;
                        plan.ciclos = keep.concat(r.ciclos);
                        form.querySelector(".ssl-notes").innerHTML = r.notas.map(function (x) { return '<p class="ssl-note">' + esc(x) + "</p>"; }).join("") + (keep.length ? '<p class="ssl-note">Se conservaron ' + keep.length + " ciclos con entrenamientos vinculados.</p>" : "");
                        draw();
                    };
                    if (plan.ciclos.length) confirmBox("Volver a generar", "<p>La propuesta reemplaza las etapas y ciclos actuales" + (hasLinked ? " (los ciclos que ya tienen entrenamientos vinculados se conservan)" : "") + ". Se guarda recién cuando avanzás.</p>", "Generar").then(function (ok) { if (ok) go(); });
                    else go();
                    return;
                }
                if (e.target.closest("[data-add-c]")) {
                    var last = plan.ciclos[plan.ciclos.length - 1];
                    var ini = last && S().isDate(last.fecha_fin) && last.fecha_fin < plan.fecha_fin ? S().addDays(last.fecha_fin, 1) : plan.fecha_inicio;
                    var fin = S().addDays(ini, 27) > plan.fecha_fin ? plan.fecha_fin : S().addDays(ini, 27);
                    plan.ciclos.push({ id: S().newId("c"), nombre: L.ciclo + " " + (plan.ciclos.length + 1), fecha_inicio: ini, fecha_fin: fin, periodo_id: (plan.periodos[0] || {}).id || null, contenidos: [], recursos: [], progresion: [], objetivo_ids: [], presupuesto: {}, estado: "planificado", color: S().COLORS[plan.ciclos.length % 8] });
                    draw();
                    return;
                }
                var del = e.target.closest("[data-del-c]");
                if (del) {
                    var cid = del.getAttribute("data-del-c");
                    var r2 = S().removeCycle(plan, cid, host.trainings());
                    if (r2.entrenamientos.length) { toast("Ese ciclo tiene entrenamientos vinculados: quitalo desde su ficha para revisar qué pasa con ellos."); return; }
                    plan.ciclos = r2.plan.ciclos;
                    plan.objetivos = r2.plan.objetivos;
                    draw();
                }
            });
            form.addEventListener("change", function (e) {
                var tr = e.target.closest("[data-cid]");
                if (tr && e.target.getAttribute("data-cf")) {
                    var c = plan.ciclos.filter(function (x) { return String(x.id) === tr.getAttribute("data-cid"); })[0];
                    if (c) c[e.target.getAttribute("data-cf")] = e.target.value || (e.target.getAttribute("data-cf") === "periodo_id" ? null : "");
                    draw();
                }
                var pf = e.target.getAttribute("data-pid");
                if (pf) { var p = plan.periodos.filter(function (x) { return String(x.id) === pf; })[0]; if (p) p.nombre = e.target.value.trim() || p.nombre; }
            });
            draw();
            return { read: function () { return null; } };
        },
        // 9 · Revisión
        function (form, plan, editing) {
            var a = S().computeAvailability(plan);
            var v = S().validatePlan(plan, { avail: a, trainings: host.trainings() });
            var m = S().MODEL_BY_ID[plan.modelo];
            var diagCount = Object.keys(plan.diagnostico || {}).filter(function (k) { return plan.diagnostico[k] && plan.diagnostico[k].estado; }).length;
            form.innerHTML = '<h3 class="ssl-wtitle">Revisión</h3>' +
                '<dl class="ssl-review">' +
                "<div><dt>Planificación</dt><dd>" + esc(plan.nombre) + "</dd></div>" +
                "<div><dt>Equipo y categoría</dt><dd>" + esc([plan.equipo, plan.categoria].filter(Boolean).join(" · ") || "—") + "</dd></div>" +
                "<div><dt>Fechas</dt><dd>" + esc(fdy(plan.fecha_inicio)) + " – " + esc(fdy(plan.fecha_fin)) + "</dd></div>" +
                "<div><dt>Días de entrenamiento</dt><dd>" + (plan.disponibilidad.dias.length ? plan.disponibilidad.dias.map(function (d) { return esc(S().DOW_SHORT[d.dow] + " " + d.minutos + "'"); }).join(" · ") : "Sin cargar") + "</dd></div>" +
                "<div><dt>Fechas del calendario</dt><dd>" + plan.eventos.length + "</dd></div>" +
                "<div><dt>Diagnóstico</dt><dd>" + (diagCount ? diagCount + " aspectos evaluados" : "Sin evaluar") + "</dd></div>" +
                "<div><dt>Objetivos</dt><dd>" + plan.objetivos.length + "</dd></div>" +
                "<div><dt>Modelo</dt><dd>" + esc(m ? m.label : "—") + "</dd></div>" +
                "<div><dt>" + esc(S().labels(plan).ciclos) + "</dt><dd>" + plan.ciclos.length + "</dd></div>" +
                "</dl>" + availSummary(a) + validationHtml(v) +
                (editing ? '<p class="ac-muted">Los cambios ya se guardaron al pasar de paso.</p>' : '<div class="ssl-row-actions"><button type="button" class="tb-btn tb-btn--accent trl-btn-lg" data-confirm-plan' + (v.errores.length ? " disabled" : "") + ">" + icon("check") + "Confirmar temporada</button></div>" + (v.errores.length ? '<p class="ssl-werr" role="alert">Hay errores que corregir antes de confirmar. Las advertencias no bloquean: son para que decidas.</p>' : ""));
            return { read: function () { return null; } };
        }
    ];

    function durationNote(p) {
        if (!S().isDate(p.fecha_inicio) || !S().isDate(p.fecha_fin) || p.fecha_fin < p.fecha_inicio) return '<p class="ssl-wnote ac-muted"></p>';
        var days = S().diffDays(p.fecha_inicio, p.fecha_fin) + 1;
        return '<p class="ssl-wnote ac-muted">Duración: ' + days + " días (unas " + Math.round(days / 7) + " semanas, " + (Math.round(days / 30.4 * 10) / 10).toString().replace(".", ",") + " meses).</p>";
    }

    function availSummary(a) {
        if (!a || !a.ok) return '<p class="ssl-werr">' + esc(a && a.error || "Faltan fechas válidas para calcular.") + "</p>";
        var s = a.stats;
        var items = [["Semanas calendario", s.semanasCalendario], ["Semanas activas", s.semanasActivas], ["Sesiones teóricas", s.teoricas], ["Sesiones excluidas", s.excluidas], ["Sesiones extra", s.extra], ["Sesiones disponibles", s.disponibles], ["Minutos", s.minutos], ["Horas", hours(s.minutos)], ["Partidos y torneos", s.partidos], ["Días sin entrenamiento ni partido", s.descanso]];
        return '<div class="ssl-avail"><h4>Disponibilidad real</h4><dl>' + items.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
            '<p class="ac-muted">Calculado fecha por fecha: descuenta vacaciones, recesos, feriados, suspensiones y partidos que reemplazan un entrenamiento. Los partidos no se cuentan como entrenamientos.</p></div>';
    }

    function validationHtml(v) {
        if (!v.errores.length && !v.avisos.length) return '<p class="ssl-ok">' + icon("check") + " Sin errores ni advertencias.</p>";
        return (v.errores.length ? '<div class="ssl-val ssl-val--err"><h4>Errores para corregir</h4><ul>' + v.errores.map(function (e) { return "<li>" + esc(e.msg) + "</li>"; }).join("") + "</ul></div>" : "") +
            (v.avisos.length ? '<div class="ssl-val"><h4>Advertencias (decidís vos)</h4><ul>' + v.avisos.slice(0, 12).map(function (e) { return "<li>" + esc(e.msg) + "</li>"; }).join("") + (v.avisos.length > 12 ? "<li>… y " + (v.avisos.length - 12) + " más</li>" : "") + "</ul></div>" : "");
    }

    function modelInfoHtml(m) {
        return '<div class="ssl-minfo"><h4>' + esc(m.label) + ' <span class="ssl-evid ssl-evid--' + m.evidencia + '">' + esc(S().EVIDENCE[m.evidencia]) + "</span></h4>" +
            "<p><strong>En qué consiste.</strong> " + esc(m.consiste) + "</p><p><strong>Cuándo puede servir.</strong> " + esc(m.util) + "</p>" +
            '<div class="ssl-minfo-grid"><div><strong>Ventajas</strong><ul>' + m.ventajas.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
            "<div><strong>Limitaciones</strong><ul>" + m.limitaciones.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></div>" +
            "<p><strong>Ejemplo.</strong> " + esc(m.ejemplo) + "</p>" +
            (m.fuentes.length ? '<p class="ssl-src">Bibliografía: ' + m.fuentes.map(function (f) { var s = S().SOURCES[f]; return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.cita) + "</a>"; }).join("; ") + "</p>" : '<p class="ssl-src">Sin bibliografía específica verificada: se presenta como práctica u organización propuesta, no como modelo validado.</p>') +
            "</div>";
    }

    function diagnosisForm(plan) {
        return S().diagnosisItems(deps()).map(function (g) {
            return '<fieldset class="ssl-diag"><legend>' + esc(g.label) + "</legend>" + g.items.map(function (it) {
                var cur = (plan.diagnostico || {})[it[0]] || {};
                return '<div class="ssl-diag-row" data-diag="' + esc(it[0]) + '"><span>' + esc(it[1]) + "</span>" +
                    '<select aria-label="' + esc(it[1]) + '">' + S().DIAG_STATES.map(function (s) { return opt(s[0], s[1], cur.estado || ""); }).join("") + "</select>" +
                    '<input aria-label="Observación sobre ' + esc(it[1]) + '" placeholder="Observación (opcional)" maxlength="300" value="' + esc(cur.nota || "") + '"></div>';
            }).join("") + "</fieldset>";
        }).join("");
    }
    function readDiagnosis(form, plan) {
        var out = {};
        Array.prototype.forEach.call(form.querySelectorAll("[data-diag]"), function (r) {
            var e = r.querySelector("select").value, note = r.querySelector("input").value.trim();
            if (e || note) out[r.getAttribute("data-diag")] = { estado: e, nota: note };
        });
        plan.diagnostico = out;
    }

    // ------------------------------------------------------------------
    // Eventos del calendario (secciones 4 y 25)
    // ------------------------------------------------------------------
    function eventListHtml(evs, editable) {
        return '<ul class="ssl-evs">' + evs.map(function (e) {
            var t = S().EVENT_BY_ID[e.tipo] || { label: e.tipo, color: "#8a97b1" };
            return '<li class="ssl-ev"><span class="ssl-ev-tag" style="--c:' + esc(t.color) + '">' + esc(t.label) + "</span>" +
                '<span class="ssl-ev-date">' + esc(fdw(e.fecha)) + (e.fecha_fin && e.fecha_fin !== e.fecha ? " – " + esc(fdw(e.fecha_fin)) : "") + (e.hora ? " · " + esc(e.hora) : "") + "</span>" +
                '<span class="ssl-ev-title">' + esc(e.titulo || "") + (e.rival ? " vs " + esc(e.rival) : "") + (e.reemplaza ? ' <em class="ac-muted">(reemplaza el entrenamiento)</em>' : "") + (e.tipo === "extra" && e.minutos ? " · " + e.minutos + " min" : "") + "</span>" +
                (e.confirmado ? "" : '<span class="ssl-pill">Tentativa</span>') +
                (editable ? '<span class="ssl-ev-act"><button type="button" class="trl-icon-btn" data-edit-ev="' + esc(e.id) + '" aria-label="Editar">' + icon("edit") + '</button><button type="button" class="trl-icon-btn" data-del-ev="' + esc(e.id) + '" aria-label="Quitar">' + icon("trash") + "</button></span>" : "") +
                "</li>";
        }).join("") + "</ul>";
    }

    /** Alta o edición de un evento. `save` decide si se guarda ya (fuera del asistente). */
    function eventModal(plan, evId, defaults, done, saveNow) {
        var e = evId ? plan.eventos.filter(function (x) { return String(x.id) === String(evId); })[0] : null;
        var d = e || Object.assign({ tipo: "partido", fecha: "", confirmado: true }, defaults || {});
        var body = '<form class="ssl-evform" novalidate><div class="ssl-wgrid">' +
            field("Tipo", '<select name="tipo">' + S().EVENT_TYPES.map(function (t) { return opt(t.id, t.label, d.tipo); }).join("") + "</select>") +
            field("Título", '<input name="titulo" maxlength="120" value="' + esc(d.titulo || "") + '" placeholder="Ej: Fecha 3, Vacaciones de invierno">') +
            field("Fecha", '<input type="date" name="fecha" value="' + esc(d.fecha || "") + '">') +
            field("Hasta (opcional)", '<input type="date" name="fecha_fin" value="' + esc(d.fecha_fin || "") + '">', "Para recesos, vacaciones o torneos de varios días.") +
            field("Horario", '<input type="time" name="hora" value="' + esc(d.hora || "") + '">') +
            field("Minutos", '<input type="number" min="0" max="300" step="5" name="minutos" value="' + esc(d.minutos || "") + '">', "Para sesiones extra o cambios de duración.") +
            field("Rival", '<input name="rival" maxlength="80" value="' + esc(d.rival || "") + '">') +
            field("Lugar", '<input name="lugar" maxlength="80" value="' + esc(d.lugar || "") + '">') +
            field("Competencia", '<input name="competencia" maxlength="80" value="' + esc(d.competencia || "") + '">') +
            field("Importancia (la definís vos)", '<select name="importancia">' + [["", "Sin definir"], ["baja", "Baja"], ["normal", "Normal"], ["alta", "Alta"]].map(function (x) { return opt(x[0], x[1], d.importancia || ""); }).join("") + "</select>") +
            field("Resultado (opcional)", '<input name="resultado" maxlength="40" value="' + esc(d.resultado || "") + '">') +
            field("Observaciones", '<textarea name="notas" rows="2" maxlength="500">' + esc(d.notas || "") + "</textarea>", "", "ssl-span2") +
            '</div><label class="ssl-checkline"><input type="checkbox" name="confirmado"' + (d.confirmado !== false ? " checked" : "") + "> Fecha confirmada</label>" +
            '<label class="ssl-checkline"><input type="checkbox" name="reemplaza"' + (d.reemplaza ? " checked" : "") + "> Reemplaza el entrenamiento de ese día (solo partidos y torneos)</label>" +
            '<p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: e ? "Editar fecha" : "Agregar fecha al calendario", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var g = function (k) { return String((f.elements[k] || {}).value || "").trim(); };
            var err = f.querySelector(".ssl-werr");
            var x = {
                id: e ? e.id : S().newId("e"), tipo: g("tipo"), titulo: g("titulo"), fecha: g("fecha"), fecha_fin: g("fecha_fin") || "", hora: g("hora"),
                minutos: g("minutos") ? n(g("minutos")) : null, rival: g("rival"), lugar: g("lugar"), competencia: g("competencia"), importancia: g("importancia"),
                resultado: g("resultado"), notas: g("notas"), confirmado: f.elements.confirmado.checked, reemplaza: f.elements.reemplaza.checked && S().isCompetition({ tipo: g("tipo") })
            };
            var msg = !S().isDate(x.fecha) ? "Elegí una fecha." : x.fecha_fin && x.fecha_fin < x.fecha ? "La fecha final es anterior a la inicial." : x.tipo === "extra" && !(x.minutos > 0) ? "Indicá la duración de la sesión extra." : "";
            if (msg) { err.hidden = false; err.textContent = msg; return; }
            if (e) plan.eventos = plan.eventos.map(function (y) { return y === e ? x : y; });
            else plan.eventos.push(x);
            m.close("force");
            done && done(x);
        };
    }

    function weeklyMatchesModal(plan, done) {
        var body = '<form novalidate><p class="ac-muted">Crea una fecha por semana, como tentativa, para que las confirmes después. No se importan calendarios externos.</p><div class="ssl-wgrid">' +
            field("Día", '<select name="dow">' + [6, 7, 5, 4, 3, 2, 1].map(function (d) { return opt(d, S().DOW_NAMES[d], 6); }).join("") + "</select>") +
            field("Horario", '<input type="time" name="hora">') +
            field("Desde", '<input type="date" name="desde" value="' + esc(plan.competencia_inicio || plan.fecha_inicio || "") + '">') +
            field("Hasta", '<input type="date" name="hasta" value="' + esc(plan.competencia_fin || plan.fecha_fin || "") + '">') +
            field("Competencia", '<input name="competencia" maxlength="80">') +
            '</div><label class="ssl-checkline"><input type="checkbox" name="saltear" checked> Saltear vacaciones, recesos y feriados</label><p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: "Partidos semanales", body: body, footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Crear fechas</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var a = f.elements.desde.value, b = f.elements.hasta.value, dw = Number(f.elements.dow.value);
            var err = f.querySelector(".ssl-werr");
            if (!S().isDate(a) || !S().isDate(b) || b < a) { err.hidden = false; err.textContent = "Revisá el rango de fechas."; return; }
            var blocks = plan.eventos.filter(function (e) { return (S().EVENT_BY_ID[e.tipo] || {}).bloquea; });
            var existing = {};
            plan.eventos.forEach(function (e) { if (S().isCompetition(e)) existing[e.fecha] = true; });
            var k = 0, d = S().addDays(a, (dw - S().dow(a) + 7) % 7);
            for (; d <= b; d = S().addDays(d, 7)) {
                if (existing[d]) continue;
                if (f.elements.saltear.checked && blocks.some(function (e) { return S().inRange(d, e.fecha, S().eventEnd(e)); })) continue;
                k++;
                plan.eventos.push({ id: S().newId("e"), tipo: "partido", fecha: d, hora: f.elements.hora.value, titulo: "Fecha " + k, competencia: f.elements.competencia.value.trim(), confirmado: false, importancia: "" });
            }
            m.close("force");
            toast(plural(k, "fecha creada", "fechas creadas") + " como tentativas.");
            done && done();
        };
    }

    // ------------------------------------------------------------------
    // Objetivos (sección 10)
    // ------------------------------------------------------------------
    function objectiveCard(o, plan, editable) {
        var dim = S().OBJECTIVE_DIMENSIONS.filter(function (x) { return x[0] === o.dimension; })[0];
        var st = S().OBJECTIVE_STATES.filter(function (x) { return x[0] === (o.estado || "no_evaluado"); })[0];
        var cs = (plan.ciclos || []).filter(function (c) { return (o.ciclos || []).indexOf(c.id) >= 0 || (c.objetivo_ids || []).indexOf(o.id) >= 0; });
        return '<article class="ssl-obj"><div class="ssl-obj-head"><h4>' + esc(o.nombre || "Sin nombre") + "</h4>" +
            '<span class="ssl-pill">' + esc(dim ? dim[1] : "Sin dimensión") + "</span>" + (o.alcance ? '<span class="ssl-pill">' + esc(o.alcance === "individual" ? "Individual" : "Colectivo") + "</span>" : "") +
            (o.prioridad ? '<span class="ssl-pill ssl-pill--' + esc(o.prioridad) + '">Prioridad ' + esc(o.prioridad) + "</span>" : "") +
            '<span class="ssl-pill">' + esc(st ? st[1] : "No evaluado") + "</span></div>" +
            (o.descripcion ? "<p>" + esc(o.descripcion) + "</p>" : "") +
            (o.inicial || o.esperado ? '<p class="ssl-obj-path"><span>Desde: ' + esc(o.inicial || "sin definir") + "</span><span>Hacia: " + esc(o.esperado || "sin definir") + "</span></p>" : "") +
            ((o.indicadores || []).length ? '<ul class="ssl-obj-ind">' + o.indicadores.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : "") +
            '<p class="ac-muted">' + (o.metodo ? "Evaluación: " + esc(o.metodo) + " · " : "") + (o.fecha ? "Fecha orientativa: " + esc(fdy(o.fecha)) + " · " : "") + (cs.length ? "Ciclos: " + cs.map(function (c) { return esc(c.nombre); }).join(", ") : "Sin ciclos asociados") + "</p>" +
            (editable ? '<div class="ssl-obj-act"><button type="button" class="tb-btn tb-btn--small" data-edit-obj="' + esc(o.id) + '">' + icon("edit") + 'Editar</button><button type="button" class="tb-btn tb-btn--small" data-del-obj="' + esc(o.id) + '">' + icon("trash") + "Quitar</button></div>" : "") +
            "</article>";
    }
    function removeObjective(plan, id) {
        plan.objetivos = plan.objetivos.filter(function (o) { return String(o.id) !== String(id); });
        plan.ciclos.forEach(function (c) { c.objetivo_ids = (c.objetivo_ids || []).filter(function (x) { return String(x) !== String(id); }); });
    }
    function objectiveModal(plan, id, done) {
        var o = id ? plan.objetivos.filter(function (x) { return String(x.id) === String(id); })[0] : null;
        var d = o || { dimension: "tecnico", alcance: "colectivo", prioridad: "media", estado: "no_evaluado", indicadores: [], ciclos: [] };
        var body = '<form novalidate><div class="ssl-wgrid">' +
            field("Nombre *", '<input name="nombre" maxlength="160" value="' + esc(d.nombre || "") + '" placeholder="Ej: Reconocer y aprovechar ventajas">', "", "ssl-span2") +
            field("Dimensión", '<select name="dimension">' + S().OBJECTIVE_DIMENSIONS.map(function (x) { return opt(x[0], x[1], d.dimension); }).join("") + "</select>") +
            field("Alcance", '<select name="alcance">' + opt("colectivo", "Colectivo", d.alcance) + opt("individual", "Individual", d.alcance) + "</select>") +
            field("Prioridad", '<select name="prioridad">' + [["alta", "Alta"], ["media", "Media"], ["baja", "Baja"]].map(function (x) { return opt(x[0], x[1], d.prioridad); }).join("") + "</select>") +
            field("Fecha orientativa", '<input type="date" name="fecha" value="' + esc(d.fecha || "") + '">') +
            field("Descripción", '<textarea name="descripcion" rows="2" maxlength="800">' + esc(d.descripcion || "") + "</textarea>", "", "ssl-span2") +
            field("Situación inicial", '<textarea name="inicial" rows="2" maxlength="500">' + esc(d.inicial || "") + "</textarea>") +
            field("Resultado esperado", '<textarea name="esperado" rows="2" maxlength="500">' + esc(d.esperado || "") + "</textarea>") +
            field("Indicadores (uno por línea)", '<textarea name="indicadores" rows="4" maxlength="1500">' + esc((d.indicadores || []).join("\n")) + "</textarea>", "Pueden ser cualitativos: «Ataca closeouts», «Mantiene el espaciado»…", "ssl-span2") +
            field("Método de evaluación", '<input name="metodo" maxlength="200" value="' + esc(d.metodo || "") + '" placeholder="Ej: Observación en 3c3 con planilla">') +
            field("Estado", '<select name="estado">' + S().OBJECTIVE_STATES.map(function (x) { return opt(x[0], x[1], d.estado || "no_evaluado"); }).join("") + "</select>") +
            field("Observaciones", '<textarea name="notas" rows="2" maxlength="800">' + esc(d.notas || "") + "</textarea>", "", "ssl-span2") +
            "</div>" +
            (plan.ciclos.length ? '<fieldset class="ssl-checks"><legend>Ciclos asociados</legend>' + plan.ciclos.map(function (c) { var on = (d.ciclos || []).indexOf(c.id) >= 0 || (o && (c.objetivo_ids || []).indexOf(o.id) >= 0); return '<label><input type="checkbox" name="ciclo" value="' + esc(c.id) + '"' + (on ? " checked" : "") + "> " + esc(c.nombre) + "</label>"; }).join("") + "</fieldset>" : "") +
            '<p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: o ? "Editar objetivo" : "Nuevo objetivo", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var g = function (k) { return String(f.elements[k].value || "").trim(); };
            if (!g("nombre")) { var er = f.querySelector(".ssl-werr"); er.hidden = false; er.textContent = "El objetivo necesita un nombre."; return; }
            var x = Object.assign(o || { id: S().newId("o") }, {
                nombre: g("nombre"), dimension: g("dimension"), alcance: g("alcance"), prioridad: g("prioridad"), fecha: g("fecha"), descripcion: g("descripcion"),
                inicial: g("inicial"), esperado: g("esperado"), indicadores: g("indicadores").split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
                metodo: g("metodo"), estado: g("estado"), notas: g("notas")
            });
            var sel = Array.prototype.map.call(f.querySelectorAll('[name="ciclo"]:checked'), function (c) { return c.value; });
            x.ciclos = plan.ciclos.filter(function (c) { return sel.indexOf(String(c.id)) >= 0; }).map(function (c) { return c.id; });
            plan.ciclos.forEach(function (c) {
                var ids = (c.objetivo_ids || []).filter(function (z) { return String(z) !== String(x.id); });
                if (x.ciclos.indexOf(c.id) >= 0) ids.push(x.id);
                c.objetivo_ids = ids;
            });
            if (!o) plan.objetivos.push(x);
            m.close("force");
            done && done();
        };
    }

    // ------------------------------------------------------------------
    // Temporada: encabezado y navegación interna (sección 39)
    // ------------------------------------------------------------------
    var TABS = [["resumen", "Resumen"], ["mapa", "Mapa de temporada"], ["ciclos", "Ciclos"], ["calendario", "Calendario"], ["contenidos", "Contenidos"], ["objetivos", "Objetivos"], ["carga", "Carga"], ["balance", "Balance"]];

    function planHead(plan, current) {
        var m = S().MODEL_BY_ID[plan.modelo];
        var L = S().labels(plan);
        return '<header class="trl-pagehead ssl-head"><div><p class="trl-kicker"><button type="button" class="ssl-crumb" data-nav="planificacion_anual">Season Lab</button></p><h2>' + esc(plan.nombre) + "</h2>" +
            '<p class="ssl-head-meta">' + esc([plan.equipo, plan.categoria].filter(Boolean).join(" · ") || "Sin categoría") + " · " + esc(fdy(plan.fecha_inicio)) + " – " + esc(fdy(plan.fecha_fin)) + " · " + esc(m ? m.label : "Sin modelo") + "</p></div>" +
            '<div class="ssl-head-side"><span class="ssl-save" data-ssl-save aria-live="polite"></span>' + (plan.estado === "finalizada" ? '<span class="ssl-pill ssl-pill--finalizada">Temporada cerrada</span>' : "") + '<button type="button" class="tb-btn" data-ai>' + icon("spark") + 'Asistente</button><button type="button" class="tb-btn" data-download="">' + icon("download") + 'Descargar</button><button type="button" class="tb-btn" data-versions>' + icon("clock") + 'Versiones</button><button type="button" class="tb-btn" data-nav="season_asistente__' + esc(plan.id) + '">' + icon("settings") + "Configuración</button></div></header>" +
            '<nav class="trl-subnav" aria-label="Temporada">' + TABS.map(function (t) {
                var label = t[0] === "ciclos" ? L.ciclos : t[1];
                return '<button type="button" class="trl-subnav-btn' + (t[0] === current ? " is-active" : "") + '"' + (t[0] === current ? ' aria-current="page"' : "") + ' data-nav="season__' + esc(plan.id) + "__" + t[0] + '">' + esc(label) + "</button>";
            }).join("") + "</nav>" +
            (plan.legacy ? '<div class="ssl-legacy">' + icon("warn") + "<p>Planificación creada con la versión anterior. Sus ciclos, fechas y entrenamientos se conservan tal cual. Para calcular sesiones y usar el mapa, completá los días de entrenamiento en <button type=\"button\" class=\"trl-link\" data-nav=\"season_asistente__" + esc(plan.id) + '__3">Configuración</button>. Nada se modifica hasta que guardes.</p></div>' : "");
    }

    function bindNav(sec, plan) {
        sec.addEventListener("click", function (e) {
            var nv = e.target.closest("[data-nav]");
            if (nv) { e.preventDefault(); host.navigate(nv.getAttribute("data-nav")); return; }
            if (plan && e.target.closest("[data-versions]")) versionsModal(loadPlan(plan.id) || plan);
            if (plan && e.target.closest("[data-ai]")) { assistantModal(loadPlan(plan.id) || plan); return; }
            var pl = e.target.closest("[data-player]");
            if (pl && host.openPlayer) { host.openPlayer(pl.getAttribute("data-player")); return; }
            if (e.target.closest("[data-players-all]") && host.openPlayers) { host.openPlayers(); return; }
            var dl = plan && e.target.closest("[data-download]");
            if (dl) downloadModal(loadPlan(plan.id) || plan, dl.getAttribute("data-download") || null);
        });
    }

    function renderPlan(plan, tab) {
        var fn = { resumen: viewSummary, mapa: viewMap, ciclos: viewCycles, calendario: viewCalendar, contenidos: viewMatrix, objetivos: viewObjectives, carga: viewLoad, balance: viewBalance }[tab] || viewSummary;
        container.innerHTML = '<section class="trl ssl ssl-plan">' + planHead(plan, tab) + '<div class="ssl-body"></div></section>';
        var sec = container.querySelector(".ssl-plan");
        bindNav(sec, plan);
        fn(plan, sec.querySelector(".ssl-body"));
    }
    function rerender(plan, tab) { renderPlan(loadPlan(plan.id) || plan, tab); }

    // ---------------------------------------------------------- Resumen
    function viewSummary(plan, body) {
        var a = availOf(plan);
        var trainings = host.trainings();
        var today = S().todayISO();
        var ex = a.ok ? S().execution(plan, a, trainings, today) : null;
        var now = S().nowInfo(plan, a, today);
        var v = S().validatePlan(plan, { avail: a, trainings: trainings });
        var L = S().labels(plan);
        var s = a.ok ? a.stats : null;
        var kpis = s ? [
            ["Sesiones disponibles", s.disponibles, plural(s.semanasActivas, "semana activa", "semanas activas") + " de " + s.semanasCalendario],
            ["Horas disponibles", hours(s.minutos), s.minutos + " minutos"],
            ["Partidos y torneos", s.partidos, "en el calendario"],
            [L.sesiones + " vinculados", ex.vinculadas, ex.realizadas + " realizados · " + ex.canceladas + " cancelados"],
            ["Quedan", ex.restantes, "sesiones (" + hours(ex.minutosRestantes) + " h)"]
        ] : [];
        var where = now.estado === "antes" ? "La temporada empieza el " + fdy(plan.fecha_inicio) + "." : now.estado === "despues" ? "La temporada terminó el " + fdy(plan.fecha_fin) + "." : now.estado === "durante" ? "Semana " + now.semana + " de " + (s ? s.semanasCalendario : "—") + "." : "Sin fechas.";
        body.innerHTML =
            (s ? '<div class="ssl-kpis ssl-kpis--5">' + kpis.map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" : '<p class="ssl-werr">' + esc(a.error) + "</p>") +
            (s && s.sinPatron ? '<div class="trl-empty"><p><strong>Faltan los días de entrenamiento.</strong></p><p>Con ellos Season Lab calcula las sesiones reales, fecha por fecha.</p><button type="button" class="tb-btn tb-btn--accent" data-nav="season_asistente__' + esc(plan.id) + '__3">Cargar días de entrenamiento</button></div>' : "") +
            '<div class="ssl-sum-grid">' +
            '<section class="trl-panel ssl-now"><div class="trl-panel-head"><h3>¿En qué momento estamos?</h3></div><p class="ssl-where">' + esc(where) + "</p>" +
            (now.actual ? '<div class="ssl-now-cycle" style="--c:' + esc(now.actual.color) + '"><span class="trl-kpi-label">' + esc(L.ciclo) + ' actual</span><button type="button" class="ssl-linkcard" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(now.actual.id) + '"><strong>' + esc(now.actual.nombre) + "</strong><span>" + esc(focusOf(now.actual) || "Sin foco definido") + " · hasta el " + esc(fd(now.actual.fecha_fin)) + "</span></button></div>" : "") +
            (now.siguiente ? '<div class="ssl-now-cycle" style="--c:' + esc(now.siguiente.color) + '"><span class="trl-kpi-label">Qué viene después</span><button type="button" class="ssl-linkcard" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(now.siguiente.id) + '"><strong>' + esc(now.siguiente.nombre) + "</strong><span>Desde el " + esc(fd(now.siguiente.fecha_inicio)) + (focusOf(now.siguiente) ? " · " + esc(focusOf(now.siguiente)) : "") + "</span></button></div>" : "") +
            '<h4 class="ssl-sub">Próximas competencias</h4>' + (now.competencias.length ? eventListHtml(now.competencias, false) : '<p class="ac-muted">Sin competencias próximas cargadas.</p>') +
            '<h4 class="ssl-sub">Próximas evaluaciones</h4>' + (now.evaluaciones.length ? eventListHtml(now.evaluaciones, false) : '<p class="ac-muted">Sin evaluaciones programadas.</p>') +
            "</section>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Objetivos prioritarios</h3><button type="button" class="trl-link" data-nav="season__' + esc(plan.id) + '__objetivos">Ver todos</button></div>' +
            (plan.objetivos.length ? plan.objetivos.slice().sort(function (x, y) { return ({ alta: 0, media: 1, baja: 2 }[x.prioridad] || 1) - ({ alta: 0, media: 1, baja: 2 }[y.prioridad] || 1); }).slice(0, 4).map(function (o) { return objectiveCard(o, plan, false); }).join("") : '<p class="ac-muted">Sin objetivos cargados.</p>') +
            '<h4 class="ssl-sub">Revisión de la planificación</h4>' + validationHtml(v) +
            (ex && ex.mapping.unplaced.length ? '<p class="ssl-note">' + plural(ex.mapping.unplaced.length, "entrenamiento vinculado está", "entrenamientos vinculados están") + " fuera de los espacios previstos (por ejemplo, porque cambió su fecha). Se ven en el calendario.</p>" : "") +
            "</section></div>" +
            '<p class="ac-muted ssl-foot">Las cifras salen de las fechas reales de la temporada y de los entrenamientos vinculados en Training Lab. «Realizado» es el estado que marcás en cada entrenamiento: no indica por sí solo que un objetivo se haya alcanzado.</p>';
    }

    // ---------------------------------------------------------- Mapa (sección 12)
    function viewMap(plan, body) {
        var a = availOf(plan);
        var L = S().labels(plan);
        if (!S().isDate(plan.fecha_inicio) || !S().isDate(plan.fecha_fin)) { body.innerHTML = '<p class="ssl-werr">La temporada no tiene fechas válidas.</p>'; return; }
        var A = plan.fecha_inicio, B = plan.fecha_fin;
        var total = S().diffDays(A, B) + 1;
        var pxDay = { temporada: 0, mes: 9, semana: 26 }[view.zoom] || 0;
        function pos(d1, d2) {
            var s = Math.max(0, S().diffDays(A, d1 < A ? A : d1)), e = Math.min(total, S().diffDays(A, d2 > B ? B : d2) + 1);
            return "left:" + (s * 100 / total) + "%;width:" + (Math.max(e - s, 0.6) * 100 / total) + "%";
        }
        var months = [];
        for (var m = A.slice(0, 7) + "-01"; m <= B; ) {
            var next = S().addDays(m, 32).slice(0, 7) + "-01";
            months.push([m < A ? A : m, S().addDays(next, -1) > B ? B : S().addDays(next, -1), S().cap(S().MONTHS[+m.slice(5, 7) - 1]) + (m.slice(5, 7) === "01" || months.length === 0 ? " " + m.slice(0, 4) : "")]);
            m = next;
        }
        var weeks = S().weeksOf(plan, a);
        var today = S().todayISO();
        var periodos = plan.periodos.filter(function (p) { return S().isDate(p.fecha_inicio) && S().isDate(p.fecha_fin); });
        var macros = periodos.filter(function (p) { return p.nivel === "macro"; });
        var pers = periodos.filter(function (p) { return p.nivel !== "macro"; });
        var cycles = plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var v = S().validatePlan(plan, { avail: a });
        var overl = {};
        v.avisos.forEach(function (w) { if (w.ref && w.ref.ciclo && /superponen/.test(w.msg)) overl[w.ref.ciclo] = true; });
        var evs = plan.eventos.filter(function (e) { return S().isDate(e.fecha); });
        function bar(cls, d1, d2, label, extra, attrs) {
            return '<button type="button" class="ssl-bar ' + cls + '" style="' + pos(d1, d2) + (extra || "") + '" ' + (attrs || "") + ' title="' + esc(label + " · " + fd(d1) + " – " + fd(d2)) + '"><span>' + esc(label) + "</span></button>";
        }
        function lane(title, inner, cls) { return '<div class="ssl-lane ' + (cls || "") + '"><div class="ssl-lane-label">' + esc(title) + '</div><div class="ssl-lane-track">' + inner + "</div></div>"; }
        var todayLine = S().inRange(today, A, B) ? '<div class="ssl-today" style="left:' + (S().diffDays(A, today) * 100 / total) + '%" aria-hidden="true"><span>Hoy</span></div>' : "";
        var rows = "";
        rows += lane("Meses", months.map(function (x) { return '<div class="ssl-month" style="' + pos(x[0], x[1]) + '">' + esc(x[2]) + "</div>"; }).join(""), "ssl-lane--head");
        rows += lane(L.semanas, weeks.map(function (w) { return '<div class="ssl-week' + (w.sesiones ? "" : " is-off") + '" style="' + pos(w.inicio, w.fin) + '" title="' + esc("Semana " + w.numero + ": " + w.sesiones + " sesiones, " + w.minutos + " min, " + w.partidos + " partidos") + '"><span>' + (pxDay >= 9 ? "S" + w.numero + " · " : "") + w.sesiones + "</span></div>"; }).join(""), "ssl-lane--weeks");
        if (macros.length) rows += lane(L.macro, macros.map(function (p) { return bar("ssl-bar--period", p.fecha_inicio, p.fecha_fin, p.nombre, ";--c:" + p.color, 'data-edit-period="' + esc(p.id) + '"'); }).join(""));
        rows += lane(L.periodos, pers.map(function (p) { return bar("ssl-bar--period", p.fecha_inicio, p.fecha_fin, p.nombre + (p.proposito ? " · " + p.proposito : ""), ";--c:" + p.color, 'data-edit-period="' + esc(p.id) + '"'); }).join("") || '<span class="ssl-lane-empty">Sin ' + esc(L.periodos.toLowerCase()) + "</span>");
        rows += lane(L.ciclos, cycles.map(function (c) { return bar("ssl-bar--cycle" + (overl[c.id] ? " is-overlap" : ""), c.fecha_inicio, c.fecha_fin, c.nombre + (focusOf(c) ? " · " + focusOf(c) : ""), ";--c:" + c.color, 'data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '"'); }).join("") || '<span class="ssl-lane-empty">Sin ciclos</span>', "ssl-lane--cycles");
        rows += lane("Focos", cycles.map(function (c) {
            var main = (c.contenidos || []).filter(function (x) { return x.prioridad === "principal"; }).map(function (x) { return S().refLabel(x.ref, deps()); });
            return main.length ? '<div class="ssl-focus" style="' + pos(c.fecha_inicio, c.fecha_fin) + '">' + esc(main.join(" · ")) + "</div>" : "";
        }).join(""), "ssl-lane--focus");
        rows += lane("Recesos", evs.filter(function (e) { return (S().EVENT_BY_ID[e.tipo] || {}).bloquea; }).map(function (e) { return '<div class="ssl-rest" style="' + pos(e.fecha, S().eventEnd(e)) + '" title="' + esc((S().EVENT_BY_ID[e.tipo] || {}).label + " " + (e.titulo || "") + " · " + fd(e.fecha) + (e.fecha_fin ? " – " + fd(e.fecha_fin) : "")) + '"></div>'; }).join(""), "ssl-lane--rest");
        rows += lane("Competencias", evs.filter(S().isCompetition).map(function (e) { return '<span class="ssl-mark ssl-mark--comp' + (e.confirmado ? "" : " is-tent") + '" style="left:' + (S().diffDays(A, e.fecha) * 100 / total) + '%" title="' + esc((S().EVENT_BY_ID[e.tipo] || {}).label + " · " + fdw(e.fecha) + (e.titulo ? " · " + e.titulo : "") + (e.confirmado ? "" : " (tentativa)")) + '"></span>'; }).join(""));
        rows += lane("Evaluaciones", evs.filter(function (e) { return e.tipo === "evaluacion"; }).map(function (e) { return '<span class="ssl-mark ssl-mark--eval" style="left:' + (S().diffDays(A, e.fecha) * 100 / total) + '%" title="' + esc("Evaluación · " + fdw(e.fecha) + (e.titulo ? " · " + e.titulo : "")) + '"></span>'; }).join(""));
        var now = S().nowInfo(plan, a, today);
        body.innerHTML =
            '<div class="ssl-maptools"><div class="ssl-seg ssl-seg--zoom" role="group" aria-label="Zoom">' + [["temporada", "Temporada"], ["mes", "Mensual"], ["semana", "Semanal"]].map(function (z) { return '<button type="button" class="' + (view.zoom === z[0] ? "is-on" : "") + '" aria-pressed="' + (view.zoom === z[0]) + '" data-zoom="' + z[0] + '">' + z[1] + "</button>"; }).join("") + "</div>" +
            '<button type="button" class="tb-btn" data-new-period>' + icon("plus") + "Nueva " + esc(L.periodo.toLowerCase()) + '</button><button type="button" class="tb-btn tb-btn--accent" data-new-cycle>' + icon("plus") + "Nuevo " + esc(L.ciclo.toLowerCase()) + "</button></div>" +
            '<p class="ssl-where">' + (now.actual ? "Hoy: <strong>" + esc(now.actual.nombre) + "</strong>" + (now.siguiente ? " · Después: " + esc(now.siguiente.nombre) : "") : esc(now.estado === "antes" ? "La temporada todavía no empezó." : now.estado === "despues" ? "La temporada terminó." : "Hoy no hay ciclo en curso.")) + (a.ok ? " · Quedan " + S().execution(plan, a, host.trainings(), today).restantes + " sesiones." : "") + "</p>" +
            '<div class="ssl-gantt-wrap" tabindex="0" role="region" aria-label="Mapa de temporada (se desplaza horizontalmente)"><div class="ssl-gantt" style="' + (pxDay ? "width:" + (total * pxDay + 140) + "px" : "") + '">' + rows + '<div class="ssl-today-layer">' + todayLine + "</div></div></div>" +
            '<ul class="ssl-legend"><li><span class="ssl-mark ssl-mark--comp"></span>Competencia</li><li><span class="ssl-mark ssl-mark--comp is-tent"></span>Tentativa</li><li><span class="ssl-mark ssl-mark--eval"></span>Evaluación</li><li><span class="ssl-rest ssl-rest--key"></span>Receso o feriado</li><li><span class="ssl-week ssl-week--key">3</span>Sesiones de la semana</li>' + (Object.keys(overl).length ? '<li><span class="ssl-bar--key is-overlap"></span>Ciclo superpuesto</li>' : "") + "</ul>" +
            // Vista alternativa para celular: cronología vertical.
            '<ol class="ssl-chrono" aria-label="Cronología">' + cycles.map(function (c) {
                var st = a.ok ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : null;
                var isNow = S().inRange(today, c.fecha_inicio, c.fecha_fin);
                return '<li class="' + (isNow ? "is-now" : "") + '" style="--c:' + esc(c.color) + '"><button type="button" class="ssl-linkcard" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '"><strong>' + esc(c.nombre) + (isNow ? " · ahora" : "") + "</strong><span>" + esc(fd(c.fecha_inicio)) + " – " + esc(fd(c.fecha_fin)) + (st ? " · " + st.sesiones + " sesiones · " + hours(st.minutos) + " h" : "") + "</span>" + (focusOf(c) ? "<span>" + esc(focusOf(c)) + "</span>" : "") + "</button></li>";
            }).join("") + "</ol>";
        body.addEventListener("click", function (e) {
            var z = e.target.closest("[data-zoom]");
            if (z) { view.zoom = z.getAttribute("data-zoom"); viewMap(plan, body); return; }
            if (e.target.closest("[data-new-cycle]")) { cycleModal(plan, null, function () { rerender(plan, "mapa"); }); return; }
            if (e.target.closest("[data-new-period]")) { periodModal(plan, null, function () { rerender(plan, "mapa"); }); return; }
            var p = e.target.closest("[data-edit-period]");
            if (p) periodModal(plan, p.getAttribute("data-edit-period"), function () { rerender(plan, "mapa"); });
        }, { once: true });
    }

    // ---------------------------------------------------------- Ciclos (secciones 13 y 14)
    function viewCycles(plan, body) {
        var a = availOf(plan);
        var L = S().labels(plan);
        var trainings = host.trainings();
        var map = a.ok ? S().mapTrainingsToSlots(plan, a, trainings) : { linked: [] };
        var today = S().todayISO();
        function cycleCard(c) {
            var st = a.ok && S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin) ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : null;
            var linked = map.linked.filter(function (t) { return (t.season_ref && String(t.season_ref.ciclo_id) === String(c.id)) || String(t.ciclo_id) === String(c.id) || (t.fecha && S().isDate(c.fecha_inicio) && S().inRange(t.fecha, c.fecha_inicio, c.fecha_fin) && t.season_ref && !t.season_ref.ciclo_id); });
            var done = linked.filter(function (t) { return t.estado === "realizado"; }).length;
            var mainC = (c.contenidos || []).filter(function (x) { return x.prioridad === "principal"; }).map(function (x) { return S().refLabel(x.ref, deps()); });
            var isNow = S().isDate(c.fecha_inicio) && S().inRange(today, c.fecha_inicio, c.fecha_fin || c.fecha_inicio);
            return '<article class="ssl-ccard' + (isNow ? " is-now" : "") + '" style="--c:' + esc(c.color) + '">' +
                '<button type="button" class="ssl-ccard-main" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '"><span class="ssl-ccard-dates">' + esc(fd(c.fecha_inicio)) + " – " + esc(fd(c.fecha_fin)) + (isNow ? " · ahora" : "") + "</span>" +
                "<strong>" + esc(c.nombre) + "</strong>" +
                '<span class="ssl-ccard-focus">' + esc(focusOf(c) || "Sin foco definido") + "</span>" +
                (mainC.length ? '<span class="ssl-ccard-cont">' + esc(mainC.slice(0, 3).join(" · ")) + "</span>" : "") +
                (c.fundamentos_trabajados ? '<span class="ssl-ccard-cont">Contenidos (anterior): ' + esc(c.fundamentos_trabajados) + "</span>" : "") +
                "</button>" +
                '<dl class="ssl-ccard-stats"><div><dt>Semanas</dt><dd>' + (st ? st.semanas : "—") + "</dd></div><div><dt>Sesiones</dt><dd>" + (st ? st.sesiones : "—") + "</dd></div><div><dt>Horas</dt><dd>" + (st ? hours(st.minutos) : "—") + "</dd></div><div><dt>Vinculados</dt><dd>" + linked.length + (done ? " (" + done + " ✓)" : "") + "</dd></div></dl>" +
                "</article>";
        }
        var groups = plan.periodos.slice().sort(function (x, y) { return String(x.fecha_inicio) < String(y.fecha_inicio) ? -1 : 1; }).map(function (p) {
            var cs = plan.ciclos.filter(function (c) { return String(c.periodo_id) === String(p.id); }).sort(function (x, y) { return String(x.fecha_inicio) < String(y.fecha_inicio) ? -1 : 1; });
            var st = a.ok && S().isDate(p.fecha_inicio) ? S().rangeStats(a, p.fecha_inicio, p.fecha_fin) : null;
            var pat = Array.isArray(p.dias) ? p.dias.map(function (d) { return S().DOW_SHORT[d.dow] + " " + d.minutos + "'"; }).join(" · ") : "";
            return '<section class="ssl-pgroup" style="--c:' + esc(p.color) + '"><header class="ssl-pgroup-head"><div><h3>' + esc(p.nombre) + (p.nivel === "macro" ? ' <span class="ssl-pill">' + esc(L.macro) + "</span>" : "") + "</h3>" +
                '<p class="ac-muted">' + esc(fd(p.fecha_inicio)) + " – " + esc(fd(p.fecha_fin)) + (p.proposito ? " · " + esc(p.proposito) : "") + (st ? " · " + st.sesiones + " sesiones · " + hours(st.minutos) + " h · " + st.partidos + " partidos" : "") + (pat ? " · Frecuencia propia: " + esc(pat) : "") + "</p></div>" +
                '<button type="button" class="tb-btn tb-btn--small" data-edit-period="' + esc(p.id) + '">' + icon("edit") + "Editar</button></header>" +
                '<div class="ssl-ccards">' + (cs.length ? cs.map(cycleCard).join("") : '<p class="ac-muted">Sin ' + esc(L.ciclos.toLowerCase()) + " en esta " + esc(L.periodo.toLowerCase()) + ".</p>") + "</div></section>";
        }).join("");
        var loose = plan.ciclos.filter(function (c) { return !c.periodo_id || !plan.periodos.some(function (p) { return String(p.id) === String(c.periodo_id); }); }).sort(function (x, y) { return String(x.fecha_inicio) < String(y.fecha_inicio) ? -1 : 1; });
        body.innerHTML = '<div class="ssl-maptools"><button type="button" class="tb-btn" data-new-period>' + icon("plus") + "Nueva " + esc(L.periodo.toLowerCase()) + '</button><button type="button" class="tb-btn tb-btn--accent" data-new-cycle>' + icon("plus") + "Nuevo " + esc(L.ciclo.toLowerCase()) + "</button></div>" +
            groups + (loose.length ? '<section class="ssl-pgroup"><header class="ssl-pgroup-head"><h3>' + esc(plan.periodos.length ? "Sin " + L.periodo.toLowerCase() : L.ciclos) + '</h3></header><div class="ssl-ccards">' + loose.map(cycleCard).join("") + "</div></section>" : "") +
            (!plan.ciclos.length && !plan.periodos.length ? '<div class="trl-empty"><p><strong>Todavía no hay ciclos.</strong></p><p>Generá una propuesta desde la configuración o creá el primero.</p></div>' : "");
        body.addEventListener("click", function (e) {
            if (e.target.closest("[data-new-cycle]")) { cycleModal(plan, null, function () { rerender(plan, "ciclos"); }); return; }
            if (e.target.closest("[data-new-period]")) { periodModal(plan, null, function () { rerender(plan, "ciclos"); }); return; }
            var p = e.target.closest("[data-edit-period]");
            if (p) periodModal(plan, p.getAttribute("data-edit-period"), function () { rerender(plan, "ciclos"); });
        });
    }

    function daysEditorHtml(dias) {
        return '<div class="ssl-minidays">' + [1, 2, 3, 4, 5, 6, 7].map(function (d) {
            var x = (dias || []).filter(function (y) { return n(y.dow) === d; })[0];
            return '<label class="ssl-miniday"><span><input type="checkbox" data-md="' + d + '"' + (x ? " checked" : "") + "> " + S().DOW_SHORT[d] + '</span><input type="number" min="10" max="300" step="5" data-mm="' + d + '" aria-label="Minutos del ' + S().DOW_NAMES[d] + '" value="' + esc(x ? x.minutos : 90) + '"><input type="time" data-mh="' + d + '" aria-label="Hora del ' + S().DOW_NAMES[d] + '" value="' + esc(x ? x.hora || "" : "") + '"></label>';
        }).join("") + "</div>";
    }
    function readDays(scope, prefix) {
        var out = [];
        Array.prototype.forEach.call(scope.querySelectorAll("[data-md]"), function (c) {
            if (!c.checked) return;
            var d = Number(c.getAttribute("data-md"));
            out.push({ id: prefix + d, dow: d, minutos: n(scope.querySelector('[data-mm="' + d + '"]').value), hora: scope.querySelector('[data-mh="' + d + '"]').value || "", tipo: "entrenamiento" });
        });
        return out;
    }

    function periodModal(plan, id, done) {
        var L = S().labels(plan);
        var p = id ? plan.periodos.filter(function (x) { return String(x.id) === String(id); })[0] : null;
        var d = p || { nombre: "", nivel: "periodo", fecha_inicio: plan.fecha_inicio, fecha_fin: plan.fecha_fin, color: S().COLORS[plan.periodos.length % 8] };
        var original = JSON.parse(JSON.stringify(plan));
        var body = '<form novalidate><div class="ssl-wgrid">' +
            field("Nombre *", '<input name="nombre" maxlength="100" value="' + esc(d.nombre) + '" placeholder="Ej: Pretemporada, Apertura, Receso">') +
            field("Nivel", '<select name="nivel">' + opt("periodo", L.periodo, d.nivel) + opt("macro", L.macro + " (agrupa etapas)", d.nivel) + "</select>") +
            field("Inicio", '<input type="date" name="fecha_inicio" value="' + esc(d.fecha_inicio || "") + '">') +
            field("Fin", '<input type="date" name="fecha_fin" value="' + esc(d.fecha_fin || "") + '">') +
            field("Propósito", '<input name="proposito" maxlength="120" list="ssl-purposes" value="' + esc(d.proposito || "") + '"><datalist id="ssl-purposes">' + ["Preparación general", "Desarrollo de fundamentos", "Construcción del juego colectivo", "Consolidación", "Preparación competitiva", "Evaluación", "Recuperación", "Transición"].map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>", "Elegí uno o escribí el tuyo.") +
            field("Color", '<select name="color">' + S().COLORS.map(function (c, i) { return opt(c, ["Naranja", "Azul", "Verde", "Violeta", "Amarillo", "Celeste", "Rojo", "Gris"][i], d.color); }).join("") + "</select>") +
            field("Observaciones", '<textarea name="notas" rows="2" maxlength="600">' + esc(d.notas || "") + "</textarea>", "", "ssl-span2") +
            "</div>" +
            '<details class="ssl-details"' + (Array.isArray(d.dias) ? " open" : "") + '><summary>Frecuencia propia de esta etapa (opcional)</summary><p class="ac-muted">Por ejemplo 4 sesiones en pretemporada o ninguna en un receso. Si no la activás, se usan los días de la temporada.</p><label class="ssl-checkline"><input type="checkbox" name="own"' + (Array.isArray(d.dias) ? " checked" : "") + "> Usar frecuencia propia</label>" + daysEditorHtml(d.dias || plan.disponibilidad.dias) + "</details>" +
            '<p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: p ? "Editar " + L.periodo.toLowerCase() : "Nueva " + L.periodo.toLowerCase(), body: body, size: "lg", footer: (p ? '<button type="button" class="tb-btn tb-btn--danger" data-del>Eliminar</button><span class="ssl-grow"></span>' : "") + '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar</button>' });
        var del = m.footer.querySelector("[data-del]");
        if (del) del.onclick = function () {
            var cs = plan.ciclos.filter(function (c) { return String(c.periodo_id) === String(p.id); });
            m.close("force");
            confirmBox("Eliminar " + L.periodo.toLowerCase(), "<p>Se elimina «" + esc(p.nombre) + "». " + (cs.length ? "Sus " + cs.length + " ciclos se conservan sin etapa asignada." : "") + " No se borra ningún entrenamiento.</p>", "Eliminar", true).then(function (ok) {
                if (!ok) return;
                plan.periodos = plan.periodos.filter(function (x) { return x !== p; });
                plan.periodos.forEach(function (x) { if (String(x.parent_id) === String(p.id)) x.parent_id = null; });
                cs.forEach(function (c) { c.periodo_id = null; });
                saveWithImpact(plan, original, true).then(function (ok2) { if (ok2) done(); });
            });
        };
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var g = function (k) { return String(f.elements[k].value || "").trim(); };
            var er = f.querySelector(".ssl-werr");
            var msg = !g("nombre") ? "Poné un nombre." : !S().isDate(g("fecha_inicio")) || !S().isDate(g("fecha_fin")) ? "Completá las fechas." : g("fecha_fin") < g("fecha_inicio") ? "La fecha final es anterior a la inicial." : g("fecha_inicio") < plan.fecha_inicio || g("fecha_fin") > plan.fecha_fin ? "Las fechas tienen que estar dentro de la temporada (" + fdy(plan.fecha_inicio) + " – " + fdy(plan.fecha_fin) + ")." : "";
            if (msg) { er.hidden = false; er.textContent = msg; return; }
            var x = p || { id: S().newId("p") };
            Object.assign(x, { nombre: g("nombre"), nivel: g("nivel"), fecha_inicio: g("fecha_inicio"), fecha_fin: g("fecha_fin"), proposito: g("proposito"), color: g("color"), notas: g("notas") });
            if (f.elements.own.checked) x.dias = readDays(f, "p" + String(x.id).slice(-4) + "-"); else delete x.dias;
            if (!p) plan.periodos.push(x);
            m.close("force");
            saveWithImpact(plan, original, true).then(function (ok) { if (ok) done(); else rerender(plan, "ciclos"); });
        };
    }

    function cycleModal(plan, id, done) {
        var L = S().labels(plan);
        var c = id ? plan.ciclos.filter(function (x) { return String(x.id) === String(id); })[0] : null;
        var last = plan.ciclos.slice().sort(function (x, y) { return String(x.fecha_fin) < String(y.fecha_fin) ? -1 : 1; }).pop();
        var ini = c ? c.fecha_inicio : last && last.fecha_fin && last.fecha_fin < plan.fecha_fin ? S().addDays(last.fecha_fin, 1) : plan.fecha_inicio;
        var d = c || { nombre: "", fecha_inicio: ini, fecha_fin: S().addDays(ini, 27) > plan.fecha_fin ? plan.fecha_fin : S().addDays(ini, 27), periodo_id: (plan.periodos.filter(function (p) { return S().inRange(ini, p.fecha_inicio, p.fecha_fin); })[0] || {}).id || "", color: S().COLORS[plan.ciclos.length % 8], estado: "planificado" };
        var original = JSON.parse(JSON.stringify(plan));
        var body = '<form novalidate><div class="ssl-wgrid">' +
            field("Nombre *", '<input name="nombre" maxlength="100" value="' + esc(d.nombre) + '" placeholder="Ej: Creación de ventajas">') +
            field(L.periodo, '<select name="periodo_id">' + opt("", "Sin " + L.periodo.toLowerCase(), d.periodo_id || "") + plan.periodos.map(function (p) { return opt(p.id, p.nombre, d.periodo_id || ""); }).join("") + "</select>") +
            field("Inicio", '<input type="date" name="fecha_inicio" value="' + esc(d.fecha_inicio || "") + '">') +
            field("Fin", '<input type="date" name="fecha_fin" value="' + esc(d.fecha_fin || "") + '">') +
            field("Foco principal", '<input name="foco" maxlength="200" value="' + esc(d.foco || d.foco_anterior || "") + '" placeholder="Ej: Reconocer, generar y aprovechar ventajas">', "", "ssl-span2") +
            field("Estado", '<select name="estado">' + S().CYCLE_STATES.map(function (x) { return opt(x[0], x[1], d.estado || "planificado"); }).join("") + "</select>") +
            field("Color", '<select name="color">' + S().COLORS.map(function (col, i) { return opt(col, ["Naranja", "Azul", "Verde", "Violeta", "Amarillo", "Celeste", "Rojo", "Gris"][i], d.color); }).join("") + "</select>") +
            "</div>" +
            '<details class="ssl-details"' + (Array.isArray(d.dias) ? " open" : "") + '><summary>Frecuencia propia de este ciclo (opcional)</summary><label class="ssl-checkline"><input type="checkbox" name="own"' + (Array.isArray(d.dias) ? " checked" : "") + "> Usar frecuencia propia</label>" + daysEditorHtml(d.dias || plan.disponibilidad.dias) + "</details>" +
            '<p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: c ? "Editar " + L.ciclo.toLowerCase() : "Nuevo " + L.ciclo.toLowerCase(), body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var g = function (k) { return String(f.elements[k].value || "").trim(); };
            var er = f.querySelector(".ssl-werr");
            var msg = !g("nombre") ? "Poné un nombre." : !S().isDate(g("fecha_inicio")) || !S().isDate(g("fecha_fin")) ? "Completá las fechas." : g("fecha_fin") < g("fecha_inicio") ? "La fecha final es anterior a la inicial." : g("fecha_inicio") < plan.fecha_inicio || g("fecha_fin") > plan.fecha_fin ? "El ciclo tiene que estar dentro de la temporada (" + fdy(plan.fecha_inicio) + " – " + fdy(plan.fecha_fin) + ")." : "";
            if (msg) { er.hidden = false; er.textContent = msg; return; }
            var x = c || { id: S().newId("c"), contenidos: [], recursos: [], progresion: [], objetivo_ids: [], presupuesto: {} };
            Object.assign(x, { nombre: g("nombre"), periodo_id: g("periodo_id") || null, fecha_inicio: g("fecha_inicio"), fecha_fin: g("fecha_fin"), foco: g("foco"), estado: g("estado"), color: g("color") });
            if (f.elements.own.checked) x.dias = readDays(f, "c" + String(x.id).slice(-4) + "-"); else delete x.dias;
            if (!c) plan.ciclos.push(x);
            m.close("force");
            saveWithImpact(plan, original, true).then(function (ok) { if (ok) done(x); });
        };
    }

    // ---------------------------------------------------------- Ficha de ciclo
    var CTABS = [["general", "General"], ["contenidos", "Focos y contenidos"], ["semanas", "Semanas y entrenamientos"], ["ejercicios", "Ejercicios y progresión"], ["tiempo", "Tiempo"], ["lanzamiento", "Lanzamiento"], ["evaluacion", "Evaluación"]];

    function renderCycle(plan, cid, tab) {
        var c = plan.ciclos.filter(function (x) { return String(x.id) === String(cid); })[0];
        if (!c) return renderPlan(plan, "ciclos");
        var a = availOf(plan);
        var L = S().labels(plan);
        var st = a.ok && S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin) ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : null;
        var per = plan.periodos.filter(function (p) { return String(p.id) === String(c.periodo_id); })[0];
        var stLabel = (S().CYCLE_STATES.filter(function (x) { return x[0] === (c.estado || "planificado"); })[0] || [0, "Planificado"])[1];
        container.innerHTML = '<section class="trl ssl ssl-plan ssl-cycle">' + planHead(plan, "ciclos") +
            '<header class="ssl-chead" style="--c:' + esc(c.color) + '"><div><p class="trl-kicker">' + esc(L.ciclo) + (per ? " · " + esc(per.nombre) : "") + "</p><h3>" + esc(c.nombre) + "</h3>" +
            '<p class="ssl-head-meta">' + esc(fdy(c.fecha_inicio)) + " – " + esc(fdy(c.fecha_fin)) + " · " + esc(stLabel) + (st ? " · " + plural(st.semanas, "semana", "semanas") + " · " + st.sesiones + " sesiones · " + hours(st.minutos) + " h · " + st.partidos + " partidos" : "") + "</p>" +
            '<p class="ssl-chead-focus">' + esc(focusOf(c) || "Sin foco principal definido") + "</p></div>" +
            '<div class="ssl-head-side"><button type="button" class="tb-btn" data-download="' + esc(c.id) + '">' + icon("download") + 'Descargar</button><button type="button" class="tb-btn" data-edit-cycle>' + icon("edit") + 'Editar</button><button type="button" class="tb-btn" data-del-cycle>' + icon("trash") + "Quitar</button></div></header>" +
            '<nav class="trl-subnav ssl-subnav2" aria-label="Ficha del ciclo">' + CTABS.map(function (t) { return '<button type="button" class="trl-subnav-btn' + (t[0] === tab ? " is-active" : "") + '"' + (t[0] === tab ? ' aria-current="page"' : "") + ' data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + "__" + t[0] + '">' + esc(t[0] === "semanas" ? L.semanas + " y " + L.sesiones.toLowerCase() : t[1]) + "</button>"; }).join("") + "</nav>" +
            '<div class="ssl-body"></div></section>';
        var sec = container.querySelector(".ssl-cycle");
        bindNav(sec, plan);
        sec.querySelector("[data-edit-cycle]").onclick = function () { cycleModal(plan, c.id, function () { renderCycle(loadPlan(plan.id), cid, tab); }); };
        sec.querySelector("[data-del-cycle]").onclick = function () { removeCycleFlow(plan, c); };
        var b = sec.querySelector(".ssl-body");
        ({ general: cycleGeneral, contenidos: cycleContents, semanas: cycleWeeks, ejercicios: cycleExercises, tiempo: cycleTime, lanzamiento: cycleShooting, evaluacion: cycleEvaluation }[tab] || cycleGeneral)(plan, c, b, a);
    }

    function removeCycleFlow(plan, c) {
        var r = S().removeCycle(plan, c.id, host.trainings());
        var html = "<p>Se quita «" + esc(c.nombre) + "» con su foco, contenidos y semanas.</p>" + (r.entrenamientos.length ? "<p>Tiene <strong>" + plural(r.entrenamientos.length, "entrenamiento vinculado", "entrenamientos vinculados") + "</strong>. No se borran: quedan en Training Lab, desvinculados de este ciclo.</p>" : "") + "<p>Los objetivos de la temporada se conservan.</p>";
        confirmBox("Quitar ciclo", html, "Quitar ciclo", true).then(function (ok) {
            if (!ok) return;
            r.entrenamientos.forEach(function (t) {
                var u = S().unlinkTraining(t);
                // Sigue vinculado a la temporada (por fecha), pero sin el ciclo eliminado.
                if (t.season_ref) u.season_ref = Object.assign({}, t.season_ref, { ciclo_id: null });
                host.saveTraining(u);
            });
            var p = Object.assign(plan, { ciclos: r.plan.ciclos, objetivos: r.plan.objetivos });
            commit(p).then(function () { host.navigate("season__" + plan.id + "__ciclos"); });
        });
    }

    function cycleGeneral(plan, c, body) {
        var objs = plan.objetivos;
        body.innerHTML = '<form class="ssl-cform" novalidate><div class="ssl-wgrid">' +
            field("Foco principal", '<input name="foco" maxlength="200" value="' + esc(c.foco != null ? c.foco : c.foco_anterior || "") + '">', "", "ssl-span2") +
            field("Focos secundarios", '<textarea name="focos_secundarios" rows="2" maxlength="600">' + esc(c.focos_secundarios || "") + "</textarea>", "", "ssl-span2") +
            field("Objetivos específicos del ciclo", '<textarea name="objetivos_ciclo" rows="3" maxlength="1200">' + esc(c.objetivos_ciclo || "") + "</textarea>") +
            field("Prerrequisitos", '<textarea name="prerrequisitos" rows="3" maxlength="800">' + esc(c.prerrequisitos || "") + "</textarea>") +
            field("Criterios de evaluación", '<textarea name="criterios" rows="3" maxlength="1200">' + esc(c.criterios || "") + "</textarea>", "Qué vas a observar para decidir si se avanza.") +
            field("Evidencias esperadas", '<textarea name="evidencias" rows="3" maxlength="1200">' + esc(c.evidencias || "") + "</textarea>") +
            field("Observaciones", '<textarea name="notas" rows="2" maxlength="1500">' + esc(c.notas || "") + "</textarea>", "", "ssl-span2") +
            "</div>" +
            (c.fundamentos_trabajados ? '<p class="ssl-note">Contenidos cargados con la versión anterior: <strong>' + esc(c.fundamentos_trabajados) + "</strong>. Se conservan; podés pasarlos a la lista de contenidos desde «Focos y contenidos».</p>" : "") +
            '<fieldset class="ssl-checks"><legend>Objetivos de la temporada que trabaja</legend>' + (objs.length ? objs.map(function (o) { return '<label><input type="checkbox" name="obj" value="' + esc(o.id) + '"' + ((c.objetivo_ids || []).indexOf(o.id) >= 0 ? " checked" : "") + "> " + esc(o.nombre) + "</label>"; }).join("") : '<span class="ac-muted">No hay objetivos cargados. <button type="button" class="trl-link" data-nav="season__' + esc(plan.id) + '__objetivos">Crear objetivos</button></span>') + "</fieldset>" +
            '<div class="ssl-row-actions"><button type="submit" class="tb-btn tb-btn--accent">' + icon("check") + "Guardar</button></div></form>";
        var f = body.querySelector("form");
        f.addEventListener("submit", function (e) {
            e.preventDefault();
            var g = function (k) { return String(f.elements[k].value || "").trim(); };
            ["foco", "focos_secundarios", "objetivos_ciclo", "prerrequisitos", "criterios", "evidencias", "notas"].forEach(function (k) { c[k] = g(k); });
            if (c.foco && c.objetivo_principal == null) c.objetivo_principal = c.foco;
            var sel = Array.prototype.map.call(f.querySelectorAll('[name="obj"]:checked'), function (x) { return x.value; });
            c.objetivo_ids = objs.filter(function (o) { return sel.indexOf(String(o.id)) >= 0; }).map(function (o) { return o.id; });
            objs.forEach(function (o) {
                var l = (o.ciclos || []).filter(function (z) { return String(z) !== String(c.id); });
                if (c.objetivo_ids.indexOf(o.id) >= 0) l.push(c.id);
                o.ciclos = l;
            });
            commit(plan).then(function () { toast("Ciclo guardado."); });
        });
    }

    /** Selector de contenidos: filas de la matriz (catálogos existentes) y conceptos de Fundamentos. */
    function contentPickerHtml() {
        var rows = S().contentRows(deps());
        var groups = [], cur = null;
        rows.forEach(function (r) {
            if (r.header) { cur = { label: r.label, opts: [] }; groups.push(cur); return; }
            cur.opts.push(opt(r.ref, (r.level === 2 ? "· " : "") + r.label, ""));
        });
        var F = root.BasketFundCatalog;
        var concepts = F ? F.AREAS.map(function (a) {
            return '<optgroup label="' + esc(a.name) + '">' + F.conceptsInArea(a.id).filter(function (c) { return c.area === a.id; }).map(function (c) { return opt("concept:" + c.id, c.name, ""); }).join("") + "</optgroup>";
        }).join("") : "";
        return '<div class="ssl-picker"><label class="tb-field"><span>Área, subárea o concepto táctico</span><select data-pick><option value="">Elegí…</option>' + groups.map(function (g) { return '<optgroup label="' + esc(g.label) + '">' + g.opts.join("") + "</optgroup>"; }).join("") + "</select></label>" +
            (concepts ? '<label class="tb-field"><span>O un fundamento específico</span><select data-pick-concept><option value="">Elegí…</option>' + concepts + "</select></label>" : "") + "</div>";
    }

    function cycleContents(plan, c, body) {
        function draw() {
            var list = c.contenidos || [];
            body.innerHTML = '<p class="ac-muted">Cada contenido tiene una prioridad (foco principal, secundario, mantenimiento, introducción o evaluación) y un momento del aprendizaje. Así podés trabajar varios contenidos a la vez sin perder claridad. Los contenidos salen del catálogo de la Academia y de Tactical Lab.</p>' +
                contentPickerHtml() +
                (list.length ? '<div class="ssl-table-wrap"><table class="ssl-table ssl-table--cont"><thead><tr><th scope="col">Contenido</th><th scope="col">Prioridad</th><th scope="col">Momento</th><th scope="col">Progresión o nota</th><th scope="col"><span class="trl-sr">Quitar</span></th></tr></thead><tbody>' +
                    list.map(function (x, i) {
                        return '<tr data-i="' + i + '"><th scope="row">' + esc(S().refLabel(x.ref, deps())) + "</th>" +
                            '<td><select data-k="prioridad" aria-label="Prioridad">' + S().PRIORITIES.map(function (p) { return opt(p[0], p[1], x.prioridad || "principal"); }).join("") + "</select></td>" +
                            '<td><select data-k="fase" aria-label="Momento">' + opt("", "Sin definir", x.fase || "") + S().PHASES.map(function (p) { return opt(p[0], p[1], x.fase || ""); }).join("") + "</select></td>" +
                            '<td><input data-k="nota" maxlength="200" aria-label="Nota" value="' + esc(x.nota || "") + '" placeholder="Ej: cambio de ritmo ante oposición"></td>' +
                            '<td><button type="button" class="trl-icon-btn" data-rm="' + i + '" aria-label="Quitar">' + icon("x") + "</button></td></tr>";
                    }).join("") + "</tbody></table></div>" : '<p class="ac-muted">Sin contenidos todavía.</p>') +
                spiralHtml(plan, c);
        }
        function add(ref) {
            if (!ref) return;
            c.contenidos = c.contenidos || [];
            if (c.contenidos.some(function (x) { return x.ref === ref; })) { toast("Ese contenido ya está en el ciclo."); return; }
            c.contenidos.push({ ref: ref, prioridad: c.contenidos.some(function (x) { return x.prioridad === "principal"; }) ? "secundario" : "principal", fase: "", nota: "" });
            commit(plan); draw();
        }
        body.addEventListener("change", function (e) {
            if (e.target.matches("[data-pick]") || e.target.matches("[data-pick-concept]")) { add(e.target.value); return; }
            var tr = e.target.closest("tr[data-i]");
            if (tr && e.target.getAttribute("data-k")) { c.contenidos[Number(tr.getAttribute("data-i"))][e.target.getAttribute("data-k")] = e.target.value; commit(plan); if (e.target.getAttribute("data-k") !== "nota") draw(); }
        });
        body.addEventListener("click", function (e) {
            var rm = e.target.closest("[data-rm]");
            if (rm) { c.contenidos.splice(Number(rm.getAttribute("data-rm")), 1); commit(plan); draw(); }
        });
        draw();
    }

    function spiralHtml(plan, c) {
        var main = (c.contenidos || []).slice(0, 6);
        if (!main.length) return "";
        return '<h4 class="ssl-sub">Continuidad en la temporada</h4><p class="ac-muted">Cómo reaparece cada contenido en otros ciclos (planificación en espiral). Que un contenido se haya entrenado no significa que esté aprendido.</p><ul class="ssl-spiral">' +
            main.map(function (x) {
                var sp = S().spiral(plan, x.ref, deps());
                return "<li><strong>" + esc(S().refLabel(x.ref, deps())) + "</strong><ol>" + sp.map(function (s) {
                    var ph = S().PHASE_BY_ID[s.fase];
                    return '<li class="' + (String(s.ciclo) === String(c.id) ? "is-cur" : "") + '"><span class="ssl-phase" style="--c:' + esc(ph ? ph[3] : "#8a97b1") + '">' + esc(ph ? ph[2] : "·") + "</span>" + esc(s.nombre) + (s.nota ? ": " + esc(s.nota) : "") + "</li>";
                }).join("") + "</ol></li>";
            }).join("") + "</ul>";
    }

    // ---------------------------------------------------------- Semanas y entrenamientos (secciones 15, 21 y 22)
    function cycleWeeks(plan, c, body, a) {
        if (!a.ok) { body.innerHTML = '<p class="ssl-werr">' + esc(a.error) + "</p>"; return; }
        var L = S().labels(plan);
        function draw() {
            var trainings = host.trainings();
            var map = S().mapTrainingsToSlots(plan, a, trainings);
            var ms = S().microcycles(plan, c, a);
            var evs = plan.eventos.filter(function (e) { return S().isDate(e.fecha); });
            var unplaced = map.unplaced.filter(function (t) { return t.fecha && S().inRange(t.fecha, c.fecha_inicio, c.fecha_fin); });
            body.innerHTML = (a.stats.sinPatron ? '<div class="trl-empty"><p>Faltan los días de entrenamiento para calcular los espacios.</p><button type="button" class="tb-btn tb-btn--accent" data-nav="season_asistente__' + esc(plan.id) + '__3">Cargar días</button></div>' : "") +
                '<div class="ssl-maptools"><p class="ac-muted">Cada espacio es una fecha disponible. Se convierte en entrenamiento de Training Lab cuando lo desarrollás: no se crean sesiones vacías de antemano.</p><button type="button" class="tb-btn" data-bulk="ciclo">' + icon("layers") + "Crear borradores del ciclo</button></div>" +
                (unplaced.length ? '<p class="ssl-note">Entrenamientos vinculados fuera de los espacios previstos: ' + unplaced.map(function (t) { return '<button type="button" class="trl-link" data-open-t="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento") + " (" + esc(fd(t.fecha)) + ")</button>"; }).join(", ") + "</p>" : "") +
                ms.map(function (w) {
                    var data = (plan.semanas || {})[w.id] || {};
                    return '<section class="ssl-wk" data-week="' + esc(w.id) + '"><header class="ssl-wk-head"><h4>' + esc(L.semana) + " " + w.numero + ' <span class="ac-muted">' + esc(fd(w.inicio)) + " – " + esc(fd(w.fin)) + "</span></h4>" +
                        '<p class="ssl-wk-stats">' + plural(w.sesiones, "sesión", "sesiones") + " · " + w.minutos + " min" + (w.partidos ? " · " + plural(w.partidos, "partido", "partidos") : "") + (w.excluidas ? " · " + plural(w.excluidas, "excluida", "excluidas") : "") + "</p>" +
                        '<button type="button" class="tb-btn tb-btn--small" data-bulk="' + esc(w.id) + '">Crear borradores de la semana</button></header>' +
                        '<div class="ssl-wk-fields"><label class="tb-field"><span>Foco semanal</span><input data-wf="foco" maxlength="200" value="' + esc(data.foco || "") + '"></label>' +
                        '<label class="tb-field"><span>Objetivos de la semana</span><input data-wf="objetivos" maxlength="300" value="' + esc(data.objetivos || "") + '"></label>' +
                        '<label class="tb-field"><span>Carga prevista (opcional)</span><select data-wf="carga">' + [["", "Sin definir"], ["baja", "Baja"], ["media", "Media"], ["alta", "Alta"]].map(function (x) { return opt(x[0], x[1], data.carga || ""); }).join("") + "</select></label>" +
                        '<label class="tb-field"><span>Observaciones</span><input data-wf="notas" maxlength="400" value="' + esc(data.notas || "") + '"></label></div>' +
                        weekContentsHtml(data) +
                        '<div class="ssl-days7">' + w.dias.map(function (d) { return dayCard(plan, c, w, d, data, map, evs); }).join("") + "</div></section>";
                }).join("");
        }
        body.addEventListener("change", function (e) {
            var wk = e.target.closest("[data-week]");
            if (!wk) return;
            var wid = wk.getAttribute("data-week");
            plan.semanas = plan.semanas || {};
            var w = plan.semanas[wid] = plan.semanas[wid] || {};
            if (e.target.getAttribute("data-wf")) w[e.target.getAttribute("data-wf")] = e.target.value.trim();
            if (e.target.getAttribute("data-dayfocus")) { w.dias = w.dias || {}; w.dias[e.target.getAttribute("data-dayfocus")] = e.target.value.trim(); }
            if (e.target.matches("[data-wk-pick]") && e.target.value) {
                w.contenidos = Array.isArray(w.contenidos) ? w.contenidos : [];
                if (!w.contenidos.some(function (x) { return x.ref === e.target.value; })) w.contenidos.push({ ref: e.target.value, prioridad: w.contenidos.length ? "secundario" : "principal" });
                commit(plan);
                draw();
                return;
            }
            commit(plan);
        });
        body.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-wk-rm]"))) {
                var ww = (plan.semanas || {})[b.closest("[data-week]").getAttribute("data-week")];
                if (ww && Array.isArray(ww.contenidos)) { ww.contenidos = ww.contenidos.filter(function (x) { return x.ref !== b.getAttribute("data-wk-rm"); }); commit(plan); draw(); }
                return;
            }
            if ((b = e.target.closest("[data-create]"))) { createFromSlot(plan, c, a, b.getAttribute("data-create")); return; }
            if ((b = e.target.closest("[data-linkex]"))) { linkExistingModal(plan, c, a, b.getAttribute("data-linkex"), draw); return; }
            if ((b = e.target.closest("[data-dup]"))) { duplicateIntoSlot(plan, c, a, b.getAttribute("data-dup"), draw); return; }
            if ((b = e.target.closest("[data-open-t]"))) { host.openTraining(b.getAttribute("data-open-t")); return; }
            if ((b = e.target.closest("[data-print-t]"))) { var t = host.trainings().filter(function (x) { return String(x.id) === b.getAttribute("data-print-t"); })[0]; if (t) host.printTraining(t); return; }
            if ((b = e.target.closest("[data-unlink-t]"))) { unlinkFlow(b.getAttribute("data-unlink-t"), draw); return; }
            if ((b = e.target.closest("[data-bulk]"))) {
                var which = b.getAttribute("data-bulk");
                var slots = a.slots.filter(function (s) { return S().inRange(s.fecha, c.fecha_inicio, c.fecha_fin) && (which === "ciclo" || s.semana === which); });
                bulkFlow(plan, c, a, slots, draw);
            }
        });
        draw();
    }

    function dayCard(plan, c, w, d, data, map, evs) {
        var slots = w.slots.filter(function (s) { return s.fecha === d; });
        var dayEvs = evs.filter(function (e) { return S().inRange(d, e.fecha, S().eventEnd(e)) && e.tipo !== "cambio_horario" && e.tipo !== "extra"; });
        var dows = S().dow(d);
        var hasAvail = slots.some(function (s) { return !s.excluido; });
        var inner = slots.map(function (s) {
            var t = map.bySlot[s.id];
            var head = '<p class="ssl-slot-h">' + (s.hora ? esc(s.hora) + " · " : "") + s.minutos + " min" + (s.origen === "extra" ? " · sesión extra" : "") + (s.cambio ? " · horario cambiado" : "") + "</p>";
            if (s.excluido) return '<div class="ssl-slot is-off">' + head + '<p class="ac-muted">' + esc(s.excluido.motivo) + "</p></div>";
            if (t) return '<div class="ssl-slot is-linked">' + head + '<p class="ssl-slot-t"><button type="button" class="trl-link" data-open-t="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento") + "</button></p>" +
                (t.estado ? '<span class="trl-status trl-status--' + esc(t.estado) + '">' + esc(host.TL.statusLabel(t.estado)) + "</span>" : "") +
                '<p class="ssl-slot-act"><button type="button" class="trl-icon-btn" data-open-t="' + esc(t.id) + '" aria-label="Abrir en Training Lab">' + icon("open") + '</button><button type="button" class="trl-icon-btn" data-print-t="' + esc(t.id) + '" aria-label="Descargar">' + icon("download") + '</button><button type="button" class="trl-icon-btn" data-unlink-t="' + esc(t.id) + '" aria-label="Desvincular">' + icon("unlink") + "</button></p></div>";
            return '<div class="ssl-slot">' + head + '<p class="ssl-slot-act"><button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-create="' + esc(s.id) + '">' + icon("plus") + 'Crear</button><button type="button" class="trl-icon-btn" data-linkex="' + esc(s.id) + '" aria-label="Vincular un entrenamiento existente">' + icon("link") + '</button><button type="button" class="trl-icon-btn" data-dup="' + esc(s.id) + '" aria-label="Duplicar una sesión anterior">' + icon("copy") + "</button></p></div>";
        }).join("");
        var focus = data.dias && data.dias[d] ? data.dias[d] : "";
        var rest = !slots.length && !dayEvs.length;
        return '<div class="ssl-day' + (rest ? " is-rest" : "") + '"><p class="ssl-day-h"><strong>' + S().DOW_SHORT[dows] + " " + (+d.slice(8, 10)) + "</strong></p>" +
            dayEvs.map(function (e) { var t = S().EVENT_BY_ID[e.tipo] || {}; return '<p class="ssl-day-ev" style="--c:' + esc(t.color || "#8a97b1") + '">' + esc(t.label) + (e.titulo ? ": " + esc(e.titulo) : "") + (e.confirmado ? "" : " (tentativa)") + "</p>"; }).join("") +
            (hasAvail ? '<label class="ssl-day-focus"><span class="trl-sr">Foco del día</span><input data-dayfocus="' + esc(d) + '" maxlength="140" placeholder="Foco del día" value="' + esc(focus) + '"></label>' : "") +
            inner + (rest ? '<p class="ac-muted">Descanso</p>' : "") + "</div>";
    }

    /** Ciclo que corresponde a un espacio (el de la ficha si lo contiene; si no, el primero que lo contenga). */
    function cycleForSlot(plan, slot, fallback) {
        if (fallback && S().inRange(slot.fecha, fallback.fecha_inicio, fallback.fecha_fin)) return fallback;
        return plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().inRange(slot.fecha, c.fecha_inicio, c.fecha_fin); })[0] || null;
    }

    function buildTraining(plan, slot, c, newId) {
        var seed = S().trainingSeed(plan, slot, c, deps());
        var t = host.TL.newTraining(seed.data, { newId: newId || Date.now() });
        t.ciclo_id = seed.extra.ciclo_id;
        t.season_ref = seed.extra.season_ref;
        t.objetivos.secundarios = seed.extra.secundarios;
        t.objetivos.contenidos = seed.extra.contenidos;
        return t;
    }

    function createFromSlot(plan, c, a, slotId) {
        var slot = a.slots.filter(function (s) { return s.id === slotId; })[0];
        if (!slot) return;
        var map = S().mapTrainingsToSlots(plan, a, host.trainings());
        if (map.bySlot[slotId]) { toast("Ese espacio ya tiene un entrenamiento."); return; }
        var t = buildTraining(plan, slot, cycleForSlot(plan, slot, c));
        var r = host.saveTraining(t);
        if (r && r.ok === false) { toast(r.error || "No se pudo crear el entrenamiento."); return; }
        host.openTraining(t.id);
    }

    function bulkFlow(plan, c, a, slots, done) {
        var map = S().mapTrainingsToSlots(plan, a, host.trainings());
        var pv = S().bulkPreview(slots, map);
        if (!pv.crear.length) { toast("No hay espacios libres: todos tienen entrenamiento o están excluidos."); return; }
        var html = "<p>Se van a crear <strong>" + plural(pv.crear.length, "borrador", "borradores") + "</strong> en Training Lab, con fecha, horario, duración, categoría, condiciones del equipo, foco y contenidos del ciclo. Todo queda editable.</p>" +
            '<ul class="ssl-prev">' + pv.crear.map(function (s) { return "<li>" + esc(fdw(s.fecha)) + (s.hora ? " · " + esc(s.hora) : "") + " · " + s.minutos + " min</li>"; }).join("") + "</ul>" +
            (pv.saltear.length ? '<p class="ac-muted">Se saltean ' + pv.saltear.length + " (ya tienen entrenamiento o están excluidos). Volver a generar nunca duplica.</p>" : "");
        confirmBox("Crear borradores", html, "Crear " + pv.crear.length).then(function (ok) {
            if (!ok) return;
            var base = Date.now();
            var fresh = S().mapTrainingsToSlots(plan, a, host.trainings());
            var made = 0;
            pv.crear.forEach(function (s, i) {
                if (fresh.bySlot[s.id]) return;
                host.saveTraining(buildTraining(plan, s, cycleForSlot(plan, s, c), base + i));
                made++;
            });
            toast(plural(made, "borrador creado", "borradores creados") + " en Training Lab.");
            done();
        });
    }

    function linkExistingModal(plan, c, a, slotId, done) {
        var slot = a.slots.filter(function (s) { return s.id === slotId; })[0];
        var all = host.trainings().filter(function (t) { return !S().isLinked(t, plan); });
        var near = all.filter(function (t) { return t.fecha === slot.fecha; });
        var others = all.filter(function (t) { return t.fecha !== slot.fecha; }).sort(function (x, y) { return String(y.fecha || "").localeCompare(String(x.fecha || "")); }).slice(0, 60);
        var item = function (t) { return '<label class="ssl-pick-t"><input type="radio" name="t" value="' + esc(t.id) + '"><span><strong>' + esc(t.nombre || "Entrenamiento") + "</strong><small>" + esc(t.fecha ? fdw(t.fecha) : "Sin fecha") + " · " + esc(t.categoria || "Sin categoría") + "</small></span></label>"; };
        var body = (near.length ? "<h4>Del mismo día</h4>" + near.map(item).join("") : "") + (others.length ? "<h4>Otros entrenamientos sin vincular</h4>" + others.map(item).join("") : "") +
            (!all.length ? '<p class="ac-muted">No hay entrenamientos sin vincular.</p>' : '<p class="ac-muted">Si la fecha es distinta, se cambia al ' + esc(fdw(slot.fecha)) + ". El resto del entrenamiento no se toca.</p>");
        var m = modal({ title: "Vincular un entrenamiento existente", subtitle: esc(fdw(slot.fecha)), body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Vincular</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var sel = m.body.querySelector('input[name="t"]:checked');
            if (!sel) return;
            var t = all.filter(function (x) { return String(x.id) === sel.value; })[0];
            var u = S().linkTraining(t, plan, slot, cycleForSlot(plan, slot, c));
            u.fecha = slot.fecha;
            host.saveTraining(u);
            m.close("force");
            toast("Entrenamiento vinculado.");
            done();
        };
    }

    function duplicateIntoSlot(plan, c, a, slotId, done) {
        var slot = a.slots.filter(function (s) { return s.id === slotId; })[0];
        var src = S().linkedTrainings(plan, host.trainings()).concat(host.trainings().filter(function (t) { return !S().isLinked(t, plan); })).filter(function (t) { return (t.bloques || []).length; }).sort(function (x, y) { return String(y.fecha || "").localeCompare(String(x.fecha || "")); }).slice(0, 60);
        var body = src.length ? src.map(function (t) { return '<label class="ssl-pick-t"><input type="radio" name="t" value="' + esc(t.id) + '"><span><strong>' + esc(t.nombre || "Entrenamiento") + "</strong><small>" + esc(t.fecha ? fdw(t.fecha) : "Sin fecha") + " · " + plural((t.bloques || []).length, "actividad", "actividades") + "</small></span></label>"; }).join("") + '<p class="ac-muted">Se crea una copia como borrador en este espacio. El original no cambia.</p>' : '<p class="ac-muted">No hay entrenamientos con actividades para duplicar.</p>';
        var m = modal({ title: "Duplicar una sesión", subtitle: esc(fdw(slot.fecha)), body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Duplicar</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var sel = m.body.querySelector('input[name="t"]:checked');
            if (!sel) return;
            var t = src.filter(function (x) { return String(x.id) === sel.value; })[0];
            var copy = host.TL.duplicateTraining(t, { newId: Date.now(), fecha: slot.fecha });
            copy.hora = slot.hora || copy.hora;
            copy = S().linkTraining(copy, plan, slot, cycleForSlot(plan, slot, c));
            host.saveTraining(copy);
            m.close("force");
            toast("Sesión duplicada como borrador.");
            done();
        };
    }

    function unlinkFlow(tid, done) {
        var t = host.trainings().filter(function (x) { return String(x.id) === String(tid); })[0];
        if (!t) return;
        confirmBox("Desvincular entrenamiento", "<p>«" + esc(t.nombre || "Entrenamiento") + "» deja de estar asociado a esta temporada. <strong>No se borra</strong>: sigue en Training Lab.</p>", "Desvincular").then(function (ok) {
            if (!ok) return;
            host.saveTraining(S().unlinkTraining(t));
            done();
        });
    }

    // ---------------------------------------------------------- Ejercicios y progresión (secciones 23 y 24)
    function cycleExercises(plan, c, body) {
        var E = Ex();
        var items = E ? E.collect(host.articles()) : [];
        var byKey = {};
        items.forEach(function (it) { byKey[it.key] = it; });
        var onlyFit = !!view.onlyFit;
        function thumb(it) {
            var b = it.ex.board;
            return b ? '<img class="trl-thumb" alt="" width="84" height="45" data-thumb="' + esc(it.article.id) + "|" + esc(b) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">' : '<span class="trl-thumb trl-thumb--empty" aria-hidden="true">' + icon("board") + "</span>";
        }
        function exCard(it, saved, motivo) {
            return '<article class="ssl-ex">' + thumb(it) + '<div class="ssl-ex-main"><h5>' + esc(it.ex.name) + "</h5><p class=\"ac-muted\">" + esc(it.article.title) + (motivo ? " · " + esc(motivo) : "") + "</p>" + (it.ex.objective ? '<p class="ssl-ex-obj">' + esc(it.ex.objective) + "</p>" : "") + "</div>" +
                '<div class="ssl-ex-act"><button type="button" class="tb-btn tb-btn--small" data-ficha="' + esc(it.key) + '">' + icon("book") + "Ficha y pizarra</button>" +
                (saved ? '<button type="button" class="tb-btn tb-btn--small" data-unsave="' + esc(it.key) + '">Quitar del ciclo</button>' : '<button type="button" class="tb-btn tb-btn--small" data-save="' + esc(it.key) + '">' + icon("star") + "Guardar en el ciclo</button>") +
                '<button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-add="' + esc(it.key) + '">' + icon("plus") + "A un entrenamiento</button></div></article>";
        }
        function draw() {
            var cond = plan.contexto || {};
            var rec = S().recommendExercises(c, items, E, deps(), onlyFit ? { jugadores: plan.jugadores || null, cancha: cond.cancha === "media" ? "half" : null, aros: cond.aros || null } : {});
            var saved = (c.recursos || []).map(function (k) { return byKey[k] ? { item: byKey[k] } : { missing: k }; });
            body.innerHTML =
                '<section class="trl-panel"><div class="trl-panel-head"><h3>Recursos del ciclo</h3></div><p class="ac-muted">Ejercicios guardados como biblioteca de este período. Guardarlos no significa que ya se entrenaron.</p>' +
                (saved.length ? saved.map(function (x) { return x.item ? exCard(x.item, true) : '<p class="ssl-werr">Un ejercicio guardado ya no está en la biblioteca (' + esc(x.missing) + ').</p>'; }).join("") : '<p class="ac-muted">Todavía no guardaste ejercicios.</p>') + "</section>" +
                '<section class="trl-panel"><div class="trl-panel-head"><h3>Progresión metodológica</h3><button type="button" class="tb-btn tb-btn--small" data-add-stage>' + icon("plus") + "Agregar etapa</button></div>" +
                '<p class="ac-muted">Etapas con criterios para avanzar. No se avanza sola por completar ejercicios: decidís vos según lo que observás. Puede ir de lo analítico a lo global o al revés, con juegos modificados o descubrimiento guiado.</p>' +
                ((c.progresion || []).length ? '<ol class="ssl-prog">' + c.progresion.map(function (st, i) {
                    return '<li data-stage="' + i + '"><div class="ssl-wgrid"><label class="tb-field"><span>Etapa ' + (i + 1) + '</span><input data-sf="nombre" maxlength="120" value="' + esc(st.nombre || "") + '" placeholder="Ej: Defensor condicionado"></label>' +
                        '<label class="tb-field"><span>Criterio para avanzar</span><input data-sf="criterio" maxlength="240" value="' + esc(st.criterio || "") + '" placeholder="Ej: finaliza con ambas manos sin perder el ritmo"></label></div>' +
                        '<label class="tb-field"><span>Ejercicios de esta etapa (de los recursos del ciclo)</span><select data-sf="ejercicios" multiple size="' + Math.min(4, Math.max(2, (c.recursos || []).length)) + '">' + (c.recursos || []).filter(function (k) { return byKey[k]; }).map(function (k) { return '<option value="' + esc(k) + '"' + ((st.ejercicios || []).indexOf(k) >= 0 ? " selected" : "") + ">" + esc(byKey[k].ex.name) + "</option>"; }).join("") + "</select></label>" +
                        '<button type="button" class="tb-btn tb-btn--small" data-rm-stage="' + i + '">' + icon("trash") + "Quitar etapa</button></li>";
                }).join("") + "</ol>" : '<p class="ac-muted">Sin etapas.</p>') + "</section>" +
                '<section class="trl-panel"><div class="trl-panel-head"><h3>Ejercicios relacionados</h3><label class="ssl-checkline"><input type="checkbox" data-fit' + (onlyFit ? " checked" : "") + "> Solo compatibles con mi equipo</label></div>" +
                ((c.contenidos || []).length ? (rec.length ? '<p class="ac-muted">' + plural(rec.length, "ejercicio real", "ejercicios reales") + " de la biblioteca, según los contenidos del ciclo (primero los del foco principal).</p>" + rec.slice(0, 40).map(function (r) { return exCard(r.item, (c.recursos || []).indexOf(r.item.key) >= 0, r.motivo); }).join("") + (rec.length > 40 ? '<p class="ac-muted">Se muestran 40. Refiná los contenidos o buscá en la biblioteca.</p>' : "") : '<p class="ac-muted">No hay ejercicios en la biblioteca para estos contenidos (con estas condiciones).</p>')
                    : '<p class="ac-muted">Agregá contenidos al ciclo para ver ejercicios relacionados. <button type="button" class="trl-link" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '__contenidos">Ir a Focos y contenidos</button></p>') +
                "</section>";
            lazyThumbs(body, byKey);
        }
        body.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-ficha]"))) { host.openExercise(b.getAttribute("data-ficha")); return; }
            if ((b = e.target.closest("[data-add]"))) { host.addExercise(b.getAttribute("data-add")); return; }
            if ((b = e.target.closest("[data-save]"))) { c.recursos = (c.recursos || []).concat([b.getAttribute("data-save")]); commit(plan); draw(); return; }
            if ((b = e.target.closest("[data-unsave]"))) { var k = b.getAttribute("data-unsave"); c.recursos = (c.recursos || []).filter(function (x) { return x !== k; }); (c.progresion || []).forEach(function (s) { s.ejercicios = (s.ejercicios || []).filter(function (x) { return x !== k; }); }); commit(plan); draw(); return; }
            if (e.target.closest("[data-add-stage]")) { c.progresion = (c.progresion || []).concat([{ id: S().newId("g"), nombre: "", criterio: "", ejercicios: [] }]); commit(plan); draw(); return; }
            if ((b = e.target.closest("[data-rm-stage]"))) { c.progresion.splice(Number(b.getAttribute("data-rm-stage")), 1); commit(plan); draw(); }
        });
        body.addEventListener("change", function (e) {
            if (e.target.matches("[data-fit]")) { onlyFit = view.onlyFit = e.target.checked; draw(); return; }
            var li = e.target.closest("[data-stage]");
            if (li && e.target.getAttribute("data-sf")) {
                var st = c.progresion[Number(li.getAttribute("data-stage"))];
                var k = e.target.getAttribute("data-sf");
                st[k] = k === "ejercicios" ? Array.prototype.map.call(e.target.selectedOptions, function (o) { return o.value; }) : e.target.value.trim();
                commit(plan);
            }
        });
        draw();
    }

    function lazyThumbs(scope, byKey) {
        var imgs = scope.querySelectorAll("img[data-thumb]");
        function fill(img) {
            var p = String(img.getAttribute("data-thumb")).split("|");
            img.removeAttribute("data-thumb");
            var art = (host.articles() || []).filter(function (x) { return x.id === p[0]; })[0];
            try { var src = art && host.renderBoardThumb(art, p[1]); if (src) img.src = src; } catch (e) { /* sin miniatura */ }
        }
        if (!root.IntersectionObserver) { Array.prototype.forEach.call(imgs, fill); return; }
        var io = new root.IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); fill(en.target); } }); }, { rootMargin: "200px" });
        Array.prototype.forEach.call(imgs, function (i) { io.observe(i); });
    }

    // ---------------------------------------------------------- Presupuesto de tiempo (sección 19)
    function cycleTime(plan, c, body, a) {
        var st = a.ok ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : { minutos: 0, sesiones: 0 };
        var avgSession = st.sesiones ? st.minutos / st.sesiones : 0;
        function draw() {
            var b = S().budgetSummary(c, st.minutos);
            body.innerHTML = '<p class="ac-muted">Cuánto tiempo querés dedicar a cada área en este ciclo. No hay porcentajes correctos: es tu decisión. Una actividad que trabaja varios contenidos se cuenta una sola vez, en el área principal; los contenidos secundarios se registran en «Focos y contenidos» sin sumar minutos.</p>' +
                '<div class="ssl-budget-head"><div class="trl-kpi"><span class="trl-kpi-label">Disponible en el ciclo</span><strong class="trl-kpi-value">' + st.minutos + ' min</strong><span class="trl-kpi-sub">' + hours(st.minutos) + " h · " + st.sesiones + ' sesiones</span></div>' +
                '<div class="trl-kpi"><span class="trl-kpi-label">Asignado</span><strong class="trl-kpi-value">' + b.asignado + ' min</strong><span class="trl-kpi-sub">' + (st.minutos ? Math.round(b.asignado * 100 / st.minutos) : 0) + " %</span></div>" +
                '<div class="trl-kpi' + (b.excedido ? " ssl-kpi--warn" : "") + '"><span class="trl-kpi-label">' + (b.excedido ? "Excedido" : "Sin asignar") + '</span><strong class="trl-kpi-value">' + Math.abs(b.restante) + ' min</strong><span class="trl-kpi-sub">' + (b.excedido ? "más de lo disponible" : "libre para decidir") + "</span></div></div>" +
                '<div class="ssl-bbar" role="img" aria-label="Distribución del tiempo">' + b.rows.filter(function (r) { return r.minutos; }).map(function (r, i) { return '<span style="flex:' + r.minutos + ";background:" + S().COLORS[i % 8] + '" title="' + esc(r.label + ": " + r.minutos + " min") + '"></span>'; }).join("") + (b.restante > 0 ? '<span class="ssl-bbar-rest" style="flex:' + b.restante + '"></span>' : "") + "</div>" +
                '<div class="ssl-table-wrap"><table class="ssl-table"><thead><tr><th scope="col">Área</th><th scope="col">Minutos</th><th scope="col">Horas</th><th scope="col">%</th><th scope="col">Sesiones estimadas</th></tr></thead><tbody>' +
                b.rows.map(function (r) {
                    return '<tr data-cat="' + r.id + '"><th scope="row">' + esc(r.label) + '</th><td><input type="number" min="0" step="5" data-bm value="' + (r.minutos || "") + '" aria-label="Minutos de ' + esc(r.label) + '"></td><td>' + hours(r.minutos) + '</td><td><input type="number" min="0" max="100" step="1" data-bp value="' + (r.minutos && st.minutos ? Math.round(r.pct) : "") + '" aria-label="Porcentaje de ' + esc(r.label) + '"></td><td>' + (avgSession ? (Math.round(r.minutos / avgSession * 10) / 10).toString().replace(".", ",") : "—") + "</td></tr>";
                }).join("") + "</tbody></table></div>" +
                '<details class="ssl-details"><summary>Ejemplo explicado (modificable)</summary><p>En un ciclo de desarrollo de 1200 minutos, un entrenador podría elegir: técnica individual 360, juego reducido 360, táctica colectiva 240, preparación física 120 y evaluación 60, dejando 60 sin asignar para imprevistos. Es solo una ilustración: no hay una distribución universal.</p></details>';
        }
        body.addEventListener("change", function (e) {
            var tr = e.target.closest("[data-cat]");
            if (!tr) return;
            c.presupuesto = c.presupuesto || {};
            var k = tr.getAttribute("data-cat");
            if (e.target.matches("[data-bm]")) c.presupuesto[k] = Math.max(0, Math.round(n(e.target.value)));
            if (e.target.matches("[data-bp]")) c.presupuesto[k] = S().pctToMinutes(e.target.value, st.minutos);
            if (!c.presupuesto[k]) delete c.presupuesto[k];
            commit(plan);
            draw();
        });
        draw();
    }

    // ---------------------------------------------------------- Calendario (secciones 22 y 25)
    function viewCalendar(plan, body) {
        var a = availOf(plan);
        if (!a.ok) { body.innerHTML = '<p class="ssl-werr">' + esc(a.error) + "</p>"; return; }
        var today = S().todayISO();
        if (!view.calMonth || view.calPlan !== plan.id) { view.calPlan = plan.id; view.calMonth = (S().inRange(today, plan.fecha_inicio, plan.fecha_fin) ? today : plan.fecha_inicio).slice(0, 7); }
        if (!view.calMode) view.calMode = root.matchMedia && root.matchMedia("(max-width: 760px)").matches ? "agenda" : "mes";
        function draw() {
            var trainings = host.trainings();
            var map = S().mapTrainingsToSlots(plan, a, trainings);
            var tByDate = {};
            map.linked.forEach(function (t) { if (t.fecha) (tByDate[t.fecha] = tByDate[t.fecha] || []).push(t); });
            var evs = plan.eventos.filter(function (e) { return S().isDate(e.fecha); });
            var ym = view.calMonth;
            var first = ym + "-01";
            var monthName = S().cap(S().MONTHS[+ym.slice(5, 7) - 1]) + " " + ym.slice(0, 4);
            var start = S().weekStart(first);
            var nextMonth = S().addDays(first, 32).slice(0, 7) + "-01";
            var prevMonth = S().addDays(first, -1).slice(0, 7);
            function cell(d) {
                var inMonth = d.slice(0, 7) === ym, inSeason = S().inRange(d, plan.fecha_inicio, plan.fecha_fin);
                var slots = a.slots.filter(function (s) { return s.fecha === d; });
                var dayEvs = evs.filter(function (e) { return S().inRange(d, e.fecha, S().eventEnd(e)) && e.tipo !== "extra"; });
                var ts = tByDate[d] || [];
                return '<div class="ssl-cal-day' + (inMonth ? "" : " is-out") + (inSeason ? "" : " is-off") + (d === today ? " is-today" : "") + '" data-day="' + d + '"><button type="button" class="ssl-cal-num" data-day-open="' + d + '" aria-label="' + esc(fdw(d)) + '">' + (+d.slice(8, 10)) + "</button>" +
                    dayEvs.map(function (e) { var t = S().EVENT_BY_ID[e.tipo] || {}; return '<span class="ssl-cal-ev' + (e.confirmado ? "" : " is-tent") + '" style="--c:' + esc(t.color || "#8a97b1") + '">' + esc(e.titulo || t.label) + "</span>"; }).join("") +
                    slots.map(function (s) {
                        var t = map.bySlot[s.id];
                        if (s.excluido) return '<span class="ssl-cal-slot is-off" title="' + esc(s.excluido.motivo) + '">' + esc(s.hora || "") + " sin entrenamiento</span>";
                        return t ? '<button type="button" class="ssl-cal-slot is-linked" data-open-t="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento") + "</button>" : '<span class="ssl-cal-slot">' + esc(s.hora || "") + " " + s.minutos + "'</span>";
                    }).join("") +
                    ts.filter(function (t) { return !map.placed[t.id]; }).map(function (t) { return '<button type="button" class="ssl-cal-slot is-linked is-moved" data-open-t="' + esc(t.id) + '" title="Fuera de los espacios previstos">' + esc(t.nombre || "Entrenamiento") + "</button>"; }).join("") +
                    "</div>";
            }
            var grid = "";
            for (var d = start; d < nextMonth || S().dow(d) !== 1; d = S().addDays(d, 1)) grid += cell(d);
            var agenda = a.slots.filter(function (s) { return s.fecha.slice(0, 7) === ym; }).map(function (s) { return { fecha: s.fecha, html: agendaSlot(s, map) }; })
                .concat(evs.filter(function (e) { return e.fecha.slice(0, 7) === ym && e.tipo !== "extra" && e.tipo !== "cambio_horario"; }).map(function (e) { var t = S().EVENT_BY_ID[e.tipo] || {}; return { fecha: e.fecha, html: '<span class="ssl-ev-tag" style="--c:' + esc(t.color) + '">' + esc(t.label) + "</span> " + esc(e.titulo || "") + (e.fecha_fin && e.fecha_fin !== e.fecha ? " (hasta " + esc(fd(e.fecha_fin)) + ")" : "") + (e.confirmado ? "" : " · tentativa") }; }))
                .sort(function (x, y) { return x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : 0; });
            body.innerHTML = '<div class="ssl-maptools"><div class="ssl-seg" role="group" aria-label="Vista"><button type="button" data-cmode="mes" class="' + (view.calMode === "mes" ? "is-on" : "") + '" aria-pressed="' + (view.calMode === "mes") + '">Mes</button><button type="button" data-cmode="agenda" class="' + (view.calMode === "agenda" ? "is-on" : "") + '" aria-pressed="' + (view.calMode === "agenda") + '">Agenda</button><button type="button" data-cmode="lista" class="' + (view.calMode === "lista" ? "is-on" : "") + '" aria-pressed="' + (view.calMode === "lista") + '">Todas las fechas</button></div>' +
                '<div class="ssl-calnav"><button type="button" class="trl-icon-btn" data-cm="' + prevMonth + '" aria-label="Mes anterior">' + icon("prev") + "</button><strong>" + esc(monthName) + '</strong><button type="button" class="trl-icon-btn" data-cm="' + nextMonth.slice(0, 7) + '" aria-label="Mes siguiente">' + icon("next") + "</button></div>" +
                '<button type="button" class="tb-btn" data-add-weekly>' + icon("calendar") + 'Partidos semanales</button><button type="button" class="tb-btn tb-btn--accent" data-add-ev>' + icon("plus") + "Agregar fecha</button></div>" +
                (view.calMode === "mes" ? '<div class="ssl-cal" role="grid" aria-label="' + esc(monthName) + '">' + [1, 2, 3, 4, 5, 6, 7].map(function (x) { return '<div class="ssl-cal-h" role="columnheader">' + S().DOW_SHORT[x] + "</div>"; }).join("") + grid + "</div>"
                    : view.calMode === "agenda" ? (agenda.length ? '<ol class="ssl-agenda">' + agenda.map(function (x) { return '<li><span class="ssl-agenda-d">' + esc(fdw(x.fecha)) + "</span><span>" + x.html + "</span></li>"; }).join("") + "</ol>" : '<p class="ac-muted">Nada en este mes.</p>')
                        : (plan.eventos.length ? eventListHtml(plan.eventos.slice().sort(function (x, y) { return x.fecha < y.fecha ? -1 : 1; }), true) : '<p class="ac-muted">Sin fechas cargadas.</p>')) +
                '<ul class="ssl-legend"><li><span class="ssl-cal-slot ssl-key">18:30 90\'</span>Espacio disponible</li><li><span class="ssl-cal-slot is-linked ssl-key">Entrenamiento</span>Vinculado a Training Lab</li><li><span class="ssl-cal-slot is-off ssl-key">Sin entrenamiento</span>Excluido</li></ul>';
        }
        function agendaSlot(s, map) {
            var t = map.bySlot[s.id];
            if (s.excluido) return '<span class="ac-muted">' + esc((s.hora ? s.hora + " · " : "") + "Sin entrenamiento: " + s.excluido.motivo) + "</span>";
            if (t) return '<button type="button" class="trl-link" data-open-t="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento") + "</button>";
            return esc((s.hora ? s.hora + " · " : "") + s.minutos + " min · espacio libre") + ' <button type="button" class="trl-link" data-create-cal="' + esc(s.id) + '">Crear entrenamiento</button>';
        }
        body.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-cm]"))) { view.calMonth = b.getAttribute("data-cm"); draw(); return; }
            if ((b = e.target.closest("[data-cmode]"))) { view.calMode = b.getAttribute("data-cmode"); draw(); return; }
            if ((b = e.target.closest("[data-open-t]"))) { host.openTraining(b.getAttribute("data-open-t")); return; }
            if ((b = e.target.closest("[data-create-cal]"))) { createFromSlot(plan, null, a, b.getAttribute("data-create-cal")); return; }
            var save = function () { saveWithImpact(plan, orig, true).then(function (ok) { rerender(plan, "calendario"); if (!ok) toast("No se aplicó el cambio."); }); };
            var orig = JSON.parse(JSON.stringify(plan));
            if (e.target.closest("[data-add-ev]")) { eventModal(plan, null, null, save); return; }
            if (e.target.closest("[data-add-weekly]")) { weeklyMatchesModal(plan, save); return; }
            if ((b = e.target.closest("[data-edit-ev]"))) { eventModal(plan, b.getAttribute("data-edit-ev"), null, save); return; }
            if ((b = e.target.closest("[data-del-ev]"))) { var id = b.getAttribute("data-del-ev"); plan.eventos = plan.eventos.filter(function (x) { return String(x.id) !== id; }); save(); return; }
            if ((b = e.target.closest("[data-day-open]"))) { dayPanel(plan, a, b.getAttribute("data-day-open"), function () { rerender(plan, "calendario"); }); }
        });
        draw();
    }

    function dayPanel(plan, a, d, done) {
        var map = S().mapTrainingsToSlots(plan, a, host.trainings());
        var slots = a.slots.filter(function (s) { return s.fecha === d; });
        var evs = plan.eventos.filter(function (e) { return S().isDate(e.fecha) && S().inRange(d, e.fecha, S().eventEnd(e)); });
        var cs = plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().inRange(d, c.fecha_inicio, c.fecha_fin); });
        var body = (cs.length ? "<p>" + esc(S().labels(plan).ciclo) + ": " + cs.map(function (c) { return '<button type="button" class="trl-link" data-go-c="' + esc(c.id) + '">' + esc(c.nombre) + "</button>"; }).join(", ") + "</p>" : "") +
            (slots.length ? "<h4>Espacios de entrenamiento</h4><ul>" + slots.map(function (s) { var t = map.bySlot[s.id]; return "<li>" + esc((s.hora ? s.hora + " · " : "") + s.minutos + " min") + " · " + (s.excluido ? esc(s.excluido.motivo) : t ? '<button type="button" class="trl-link" data-open-t="' + esc(t.id) + '">' + esc(t.nombre) + "</button>" : '<button type="button" class="trl-link" data-create-d="' + esc(s.id) + '">Crear entrenamiento</button>') + "</li>"; }).join("") + "</ul>" : '<p class="ac-muted">Sin espacios de entrenamiento este día.</p>') +
            (evs.length ? "<h4>Fechas del calendario</h4>" + eventListHtml(evs, false) : "");
        var m = modal({ title: fdw(d), body: body, footer: '<button type="button" class="tb-btn" data-add-here>' + icon("plus") + 'Agregar fecha este día</button><button type="button" class="tb-btn tb-btn--accent" data-modal-close>Listo</button>' });
        m.el.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-open-t]"))) { m.close("force"); host.openTraining(b.getAttribute("data-open-t")); return; }
            if ((b = e.target.closest("[data-create-d]"))) { m.close("force"); createFromSlot(plan, null, a, b.getAttribute("data-create-d")); return; }
            if ((b = e.target.closest("[data-go-c]"))) { m.close("force"); host.navigate("season__" + plan.id + "__ciclo__" + b.getAttribute("data-go-c") + "__semanas"); return; }
            if (e.target.closest("[data-add-here]")) {
                m.close("force");
                var orig = JSON.parse(JSON.stringify(plan));
                eventModal(plan, null, { fecha: d }, function () { saveWithImpact(plan, orig, true).then(done); });
            }
        });
    }

    // ---------------------------------------------------------- Matriz de contenidos (secciones 17 y 18)
    function viewMatrix(plan, body) {
        var D = deps();
        function draw() {
            var mx = S().buildMatrix(plan, D, { by: view.matrixBy });
            var layer = view.matrixLayer || "planificado";
            var lay = layer === "planificado" ? null : S().matrixLayers(plan, mx, availOf(plan), host.trainings(), { deps: D, Ex: Ex(), items: Ex() ? Ex().collect(host.articles()) : null });
            var rows = mx.rows;
            var hasAny = Object.keys(mx.cells).length;
            var html = '<div class="ssl-maptools"><div class="ssl-seg" role="group" aria-label="Columnas">' + [["ciclos", "Por ciclo"], ["meses", "Por mes"], ["semanas", "Por semana"]].map(function (z) { return '<button type="button" class="' + (view.matrixBy === z[0] ? "is-on" : "") + '" aria-pressed="' + (view.matrixBy === z[0]) + '" data-mby="' + z[0] + '">' + z[1] + "</button>"; }).join("") + "</div>" +
                '<div class="ssl-seg" role="group" aria-label="Capa">' + [["planificado", "Planificado"], ["practicado", "Practicado"], ["observado", "Observado"]].map(function (z) { return '<button type="button" class="' + (layer === z[0] ? "is-on" : "") + '" aria-pressed="' + (layer === z[0]) + '" data-mlayer="' + z[0] + '">' + z[1] + "</button>"; }).join("") + "</div>" +
                '<label class="ssl-checkline"><input type="checkbox" data-only' + (view.onlyUsed ? " checked" : "") + "> Solo filas con contenido</label></div>" +
                (layer === "practicado" ? '<p class="ac-muted">Cantidad de entrenamientos <strong>realizados</strong> y vinculados que trabajaron cada contenido (por sus contenidos o por ejercicios de la biblioteca). Practicar no es lo mismo que aprender.</p>' : layer === "observado" ? '<p class="ac-muted">Lo que marcaste en la evaluación de cada ciclo. Si un ciclo no está evaluado, queda vacío: no se deduce nada.</p>' : "") +
                (layer !== "planificado" ? "" : '<ul class="ssl-legend">' + S().PHASES.map(function (p) { return '<li><span class="ssl-phase" style="--c:' + p[3] + '">' + p[2] + "</span>" + esc(p[1]) + "</li>"; }).join("") + '<li><span class="ssl-phase ssl-phase--inh">·</span>Incluido en una subárea</li><li><span class="ssl-prio-key">★</span>Foco principal</li></ul>') +
                (layer === "observado" ? '<ul class="ssl-legend">' + S().DIAG_STATES.filter(function (d) { return d[0]; }).map(function (d) { return '<li><span class="ssl-obs ssl-obs--' + d[0] + '">' + OBS_SHORT[d[0]] + "</span>" + esc(d[1]) + "</li>"; }).join("") + "</ul>" : "") +
                (!mx.cols.length ? '<div class="trl-empty"><p>Creá ciclos para ver la distribución de contenidos.</p></div>' : "") +
                (mx.cols.length && !hasAny ? '<p class="ssl-note">Todavía no asignaste contenidos a los ciclos. Hacelo desde la ficha de cada ciclo («Focos y contenidos»).</p>' : "") +
                (mx.cols.length ? '<div class="ssl-matrix-wrap" tabindex="0" role="region" aria-label="Matriz anual de contenidos (se desplaza horizontalmente)"><table class="ssl-matrix"><thead><tr><th scope="col" class="ssl-mx-rowh">Contenido</th>' + mx.cols.map(function (c) { return '<th scope="col" title="' + esc(fd(c.ini) + " – " + fd(c.fin)) + '">' + esc(c.label) + "</th>"; }).join("") + "</tr></thead><tbody>" +
                    rows.map(function (r) {
                        if (r.header) return '<tr class="ssl-mx-group"><th scope="rowgroup" colspan="' + (mx.cols.length + 1) + '"><button type="button" data-grp="' + esc(r.group) + '" aria-expanded="' + !view.collapsed[r.group] + '">' + (view.collapsed[r.group] ? "▸ " : "▾ ") + esc(r.label) + "</button></th></tr>";
                        if (view.collapsed[r.group]) return "";
                        if (r.level === 2 && view.collapsed[r.parent]) return "";
                        var used = mx.cols.some(function (c) { return mx.cells[r.ref + "|" + c.id] || (lay && lay.cells[r.ref + "|" + c.id]); });
                        if (view.onlyUsed && !used) return "";
                        return '<tr class="ssl-mx-l' + r.level + '"><th scope="row" class="ssl-mx-rowh">' + (r.level === 1 && rows.some(function (x) { return x.parent === r.ref; }) ? '<button type="button" class="ssl-mx-tg" data-sub="' + esc(r.ref) + '" aria-expanded="' + !view.collapsed[r.ref] + '" aria-label="Mostrar u ocultar subáreas de ' + esc(r.label) + '">' + (view.collapsed[r.ref] ? "▸" : "▾") + "</button>" : "") + esc(r.label) + "</th>" +
                            mx.cols.map(function (c) {
                                if (lay) {
                                    var lc = lay.cells[r.ref + "|" + c.id];
                                    var planned = !!mx.cells[r.ref + "|" + c.id];
                                    var v = lc ? (layer === "practicado" ? lc.practicado : lc.observado) : null;
                                    var lbl = r.label + ", " + c.label + ": " + (layer === "practicado" ? (v ? plural(v, "sesión realizada", "sesiones realizadas") : "sin sesiones registradas") : (v ? diagLabel(v) : "sin observación")) + (planned ? " (planificado)" : "");
                                    if (!v) return '<td><button type="button" class="ssl-mx-cell is-empty' + (planned ? " is-planned" : "") + '" data-cell="' + esc(r.ref) + "|" + esc(c.id) + '" aria-label="' + esc(lbl) + '" title="' + esc(lbl) + '"></button></td>';
                                    return '<td><button type="button" class="ssl-mx-cell ' + (layer === "practicado" ? "ssl-mx-prac" : "ssl-obs ssl-obs--" + esc(v)) + (planned ? " is-planned" : "") + '" style="--n:' + (layer === "practicado" ? Math.min(1, v / 6) : 1) + '" data-cell="' + esc(r.ref) + "|" + esc(c.id) + '" aria-label="' + esc(lbl) + '" title="' + esc(lbl) + '">' + (layer === "practicado" ? v : OBS_SHORT[v] || "·") + "</button></td>";
                                }
                                var cell = mx.cells[r.ref + "|" + c.id];
                                if (!cell) return '<td><button type="button" class="ssl-mx-cell is-empty" data-cell="' + esc(r.ref) + "|" + esc(c.id) + '" aria-label="' + esc(r.label + ", " + c.label + ": sin prioridad definida") + '"></button></td>';
                                var ph = S().PHASE_BY_ID[cell.fase];
                                var pr = S().PRIORITY_BY_ID[cell.prioridad];
                                var lab = r.label + ", " + c.label + ": " + (ph ? ph[1] : "sin momento definido") + (pr ? ", " + pr[1].toLowerCase() : "");
                                return '<td><button type="button" class="ssl-mx-cell' + (cell.inherited ? " is-inh" : "") + '" style="--c:' + esc(ph ? ph[3] : "#8a97b1") + '" data-cell="' + esc(r.ref) + "|" + esc(c.id) + '" aria-label="' + esc(lab) + '" title="' + esc(lab) + '">' + (cell.inherited ? "·" : esc(ph ? ph[2] : "•")) + (cell.prioridad === "principal" && !cell.inherited ? "<sup>★</sup>" : "") + "</button></td>";
                            }).join("") + "</tr>";
                    }).join("") + "</tbody></table></div>" : "") +
                '<p class="ac-muted ssl-foot">Tres capas distintas: lo planificado (exposición prevista), lo practicado (sesiones realizadas) y lo observado (evaluación del ciclo). Que un contenido se entrene no lo marca como aprendido.</p>';
            body.innerHTML = html;
            body._mx = mx;
        }
        body.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-mby]"))) { view.matrixBy = b.getAttribute("data-mby"); draw(); return; }
            if ((b = e.target.closest("[data-mlayer]"))) { view.matrixLayer = b.getAttribute("data-mlayer"); draw(); return; }
            if ((b = e.target.closest("[data-grp]"))) { var g = b.getAttribute("data-grp"); view.collapsed[g] = !view.collapsed[g]; draw(); return; }
            if ((b = e.target.closest("[data-sub]"))) { var s = b.getAttribute("data-sub"); view.collapsed[s] = !view.collapsed[s]; draw(); return; }
            if ((b = e.target.closest("[data-cell]"))) cellPanel(plan, body._mx, b.getAttribute("data-cell"));
        });
        body.addEventListener("change", function (e) { if (e.target.matches("[data-only]")) { view.onlyUsed = e.target.checked; draw(); } });
        draw();
    }

    function cellPanel(plan, mx, key) {
        var p = key.split("|");
        var ref = p[0], colId = p.slice(1).join("|");
        var row = mx.rows.filter(function (r) { return r.ref === ref; })[0];
        var col = mx.cols.filter(function (c) { return String(c.id) === colId; })[0];
        var cell = mx.cells[key];
        var cycleId = mx.by === "ciclos" ? col.id : col.ciclo;
        var c = plan.ciclos.filter(function (x) { return String(x.id) === String(cycleId); })[0];
        var E = Ex();
        var items = E ? E.collect(host.articles()) : [];
        var rec = c ? S().recommendExercises({ contenidos: [{ ref: ref, prioridad: "principal" }] }, items, E, deps(), {}).slice(0, 8) : [];
        var objs = c ? plan.objetivos.filter(function (o) { return (c.objetivo_ids || []).indexOf(o.id) >= 0; }) : [];
        var sp = S().spiral(plan, ref, deps());
        var body = "<p><strong>" + esc(row.label) + "</strong> · " + esc(col.label) + " (" + esc(fd(col.ini)) + " – " + esc(fd(col.fin)) + ")</p>" +
            (cell ? "<p>" + cell.items.map(function (x) { var ph = S().PHASE_BY_ID[x.fase], pr = S().PRIORITY_BY_ID[x.prioridad]; return esc(S().refLabel(x.ref, deps())) + ": " + esc(pr ? pr[1] : "sin prioridad") + " · " + esc(ph ? ph[1] : "momento sin definir") + (x.nota ? " · " + esc(x.nota) : ""); }).join("<br>") + "</p>" : '<p class="ac-muted">Sin prioridad definida en este momento.</p>') +
            (c ? "<p>" + esc(S().labels(plan).ciclo) + ': <button type="button" class="trl-link" data-go="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '__contenidos">' + esc(c.nombre) + "</button></p>" : "") +
            (objs.length ? "<h4>Objetivos del ciclo</h4><ul>" + objs.map(function (o) { return "<li>" + esc(o.nombre) + "</li>"; }).join("") + "</ul>" : "") +
            (sp.length ? "<h4>En la temporada</h4><ol>" + sp.map(function (s) { var ph = S().PHASE_BY_ID[s.fase]; return "<li>" + esc(s.nombre) + ": " + esc(ph ? ph[1] : "sin definir") + (s.nota ? " · " + esc(s.nota) : "") + "</li>"; }).join("") + "</ol>" : "") +
            (rec.length ? "<h4>Ejercicios relacionados</h4><ul>" + rec.map(function (r) { return '<li><button type="button" class="trl-link" data-ficha="' + esc(r.item.key) + '">' + esc(r.item.ex.name) + "</button></li>"; }).join("") + "</ul>" : "");
        var m = modal({ title: "Contenido", body: body, footer: '<button type="button" class="tb-btn tb-btn--accent" data-modal-close>Cerrar</button>' });
        m.el.addEventListener("click", function (e) {
            var b;
            if ((b = e.target.closest("[data-go]"))) { m.close("force"); host.navigate(b.getAttribute("data-go")); return; }
            if ((b = e.target.closest("[data-ficha]"))) { m.close("force"); host.openExercise(b.getAttribute("data-ficha")); }
        });
    }

    // ---------------------------------------------------------- Objetivos
    function viewObjectives(plan, body) {
        function draw() {
            var groups = S().OBJECTIVE_DIMENSIONS.map(function (d) { return [d, plan.objetivos.filter(function (o) { return o.dimension === d[0]; })]; }).filter(function (g) { return g[1].length; });
            var other = plan.objetivos.filter(function (o) { return !S().OBJECTIVE_DIMENSIONS.some(function (d) { return d[0] === o.dimension; }); });
            body.innerHTML = '<div class="ssl-maptools"><p class="ac-muted">El estado de un objetivo lo definís vos a partir de lo que observás. Completar sesiones no lo marca como alcanzado.</p><button type="button" class="tb-btn tb-btn--accent" data-add-obj>' + icon("plus") + "Nuevo objetivo</button></div>" +
                (plan.objetivos.length ? groups.map(function (g) { return '<h3 class="ssl-sub">' + esc(g[0][1]) + "</h3>" + g[1].map(function (o) { return objectiveCard(o, plan, true); }).join(""); }).join("") + (other.length ? other.map(function (o) { return objectiveCard(o, plan, true); }).join("") : "")
                    : '<div class="trl-empty"><p><strong>Sin objetivos.</strong></p><p>Ejemplo: «Mejorar la capacidad colectiva de reconocer y aprovechar ventajas», con indicadores observables como «Ataca closeouts» o «Mantiene el espaciado».</p></div>');
        }
        body.addEventListener("click", function (e) {
            var b;
            if (e.target.closest("[data-add-obj]")) { objectiveModal(plan, null, function () { commit(plan).then(draw); draw(); }); return; }
            if ((b = e.target.closest("[data-edit-obj]"))) { objectiveModal(plan, b.getAttribute("data-edit-obj"), function () { commit(plan); draw(); }); return; }
            if ((b = e.target.closest("[data-del-obj]"))) {
                var id = b.getAttribute("data-del-obj");
                confirmBox("Quitar objetivo", "<p>Se quita el objetivo y su asociación con los ciclos. No afecta entrenamientos.</p>", "Quitar", true).then(function (ok) { if (ok) { removeObjective(plan, id); commit(plan); draw(); } });
            }
        });
        draw();
    }


    // ------------------------------------------------------------------
    // Fase 3 · Contenidos propios de la semana
    // ------------------------------------------------------------------
    var OBS_SHORT = { iniciacion: "Ini", desarrollo: "Des", consolidacion: "Con", consistente: "Apl" };
    function diagLabel(v) { var d = S().DIAG_STATES.filter(function (x) { return x[0] === v; })[0]; return d ? d[1] : "No evaluado"; }

    function weekContentsHtml(data) {
        var list = Array.isArray(data.contenidos) ? data.contenidos : [];
        var rows = S().contentRows(deps());
        var groups = [], cur = null;
        rows.forEach(function (r) {
            if (r.header) { cur = { label: r.label, opts: [] }; groups.push(cur); return; }
            if (!list.some(function (x) { return x.ref === r.ref; })) cur.opts.push(opt(r.ref, (r.level === 2 ? "· " : "") + r.label, ""));
        });
        return '<div class="ssl-wk-conts"><span class="ssl-wk-conts-l">Contenidos de la semana</span>' +
            (list.length ? list.map(function (x) { return '<span class="ssl-chip">' + esc(S().refLabel(x.ref, deps())) + '<button type="button" data-wk-rm="' + esc(x.ref) + '" aria-label="Quitar ' + esc(S().refLabel(x.ref, deps())) + '">' + icon("x") + "</button></span>"; }).join("") : '<span class="ac-muted">Los del ciclo</span>') +
            '<label class="ssl-wk-pick"><span class="trl-sr">Agregar contenido a la semana</span><select data-wk-pick><option value="">+ Contenido propio de la semana…</option>' + groups.map(function (g) { return '<optgroup label="' + esc(g.label) + '">' + g.opts.join("") + "</optgroup>"; }).join("") + "</select></label></div>";
    }

    // ------------------------------------------------------------------
    // Fase 4 · Evaluación del ciclo
    // ------------------------------------------------------------------
    function reportOpts() {
        var E = Ex();
        return { deps: deps(), TL: host.TL, Ex: E, items: E ? E.collect(host.articles()) : null, today: S().todayISO() };
    }

    // ---------------------------------------------------------- Lanzamiento (Shooting Lab)
    // El ciclo guarda solo referencias (rutinas, objetivos y fechas de evaluación). Lo realizado se lee de
    // Shooting Lab. No se generan sesiones ni se marca ningún objetivo como cumplido desde acá.
    function shootPct(made, att) { return att ? (Math.round((made / att) * 1000) / 10).toLocaleString("es-AR") + "%" : "—"; }

    function cycleShooting(plan, c, body) {
        var link = S().normalizeShooting(c.lanzamiento || {});
        body.innerHTML = '<p class="ssl-note">Vinculá rutinas, objetivos y evaluaciones de lanzamiento de Shooting Lab con este ciclo para comparar lo previsto con lo realizado. Nada se crea solo: las sesiones se registran en Shooting Lab cuando decidas hacerlas.</p><div class="ssl-shoot-data"><p class="ac-muted">Cargando lo registrado en Shooting Lab…</p></div>';
        if (!host.api) { body.querySelector(".ssl-shoot-data").innerHTML = '<p class="ssl-dl-warn">Shooting Lab no está disponible en esta versión.</p>'; return; }
        if (!S().isDate(c.fecha_inicio) || !S().isDate(c.fecha_fin)) { body.querySelector(".ssl-shoot-data").innerHTML = '<p class="ssl-dl-warn">El ciclo necesita fechas de inicio y fin.</p>'; return; }
        var q = new URLSearchParams({ from: c.fecha_inicio, to: c.fecha_fin, routines: link.rutina_ids.join(","), goals: link.goal_ids.join(","), category: plan.categoria || "", team: plan.equipo || "" });
        host.api("/api/shooting-lab/season?" + q.toString()).then(function (r) {
            var box = body.querySelector(".ssl-shoot-data");
            if (!box) return;
            if (!r.ok) { box.innerHTML = '<p class="ssl-dl-warn">' + esc((r.data && r.data.error) || "No se pudo leer Shooting Lab.") + "</p>"; return; }
            shootingView(plan, c, link, r.data, box);
        }).catch(function () {
            var box = body.querySelector(".ssl-shoot-data");
            if (box) box.innerHTML = '<p class="ssl-dl-warn">No se pudo conectar con Shooting Lab.</p>';
        });
    }

    function shootingView(plan, c, link, d, box) {
        var t = d.totals || {};
        var evalTypes = S().SHOOTING_EVAL_TYPES;
        var evalLabel = function (id) { return (evalTypes.filter(function (x) { return x[0] === id; })[0] || [0, id])[1]; };
        var done = '<section class="trl-panel"><div class="trl-panel-head"><h3>' + icon("check") + "Realizado en el ciclo</h3></div>" +
            '<p class="ac-muted">' + esc(fdy(d.range.from)) + " – " + esc(fdy(d.range.to)) + " · " + plural(d.players || 0, "jugador del plan", "jugadores del plan") + (plan.categoria || plan.equipo ? "" : " (el plan no tiene categoría ni equipo: se cuentan todos tus jugadores)") + "</p>" +
            '<div class="ssl-kpis ssl-shoot-kpis">' + [["Sesiones", String(t.sessions || 0), "sin archivadas ni canceladas"], ["Tiros de campo", String(t.attempts || 0), (t.made || 0) + " convertidos"], ["Efectividad", shootPct(t.made || 0, t.attempts || 0), "de campo"], ["Tiros libres", String(t.ftAttempts || 0), (t.ftMade || 0) + " convertidos"]].map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value ssl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" +
            (t.unattributed ? '<p class="ac-muted">' + plural(t.unattributed, "sesión grupal histórica no se reparte", "sesiones grupales históricas no se reparten") + " entre jugadores.</p>" : "") +
            "<h4>Rutinas previstas</h4>" +
            (d.linkedRoutines.length ? '<div class="ssl-table-wrap"><table class="ssl-table"><thead><tr><th scope="col">Rutina</th><th scope="col">Sesiones realizadas</th><th scope="col">Última</th><th scope="col">Campo</th></tr></thead><tbody>' +
                d.linkedRoutines.map(function (x) { return "<tr><td>" + esc(x.name) + "</td><td>" + (x.sessions ? x.sessions : "Ninguna todavía") + "</td><td>" + (x.last ? esc(fdy(x.last)) : "—") + "</td><td>" + (x.attempts ? shootPct(x.made, x.attempts) + " (" + x.made + "/" + x.attempts + ")" : "—") + "</td></tr>"; }).join("") +
                "</tbody></table></div>" : '<p class="ac-muted">No hay rutinas vinculadas a este ciclo.</p>') +
            (d.otherRoutineSessions ? '<p class="ac-muted">Además, ' + plural(d.otherRoutineSessions, "sesión usó", "sesiones usaron") + " otras rutinas.</p>" : "") +
            "<h4>Evaluaciones</h4>" +
            (link.evaluaciones.length ? "<ul>" + link.evaluaciones.map(function (e) { return "<li>" + esc(evalLabel(e.tipo)) + " · prevista " + esc(fdy(e.fecha)) + "</li>"; }).join("") + "</ul>" : '<p class="ac-muted">Sin evaluaciones previstas.</p>') +
            (d.evaluations.length ? "<p>Realizadas en el ciclo:</p><ul>" + d.evaluations.map(function (e) { return "<li>" + esc(fdy(e.date)) + " · " + esc(e.name) + (e.fg && e.fg.attempts ? " · " + shootPct(e.fg.made, e.fg.attempts) + " (" + e.fg.made + "/" + e.fg.attempts + ")" : "") + "</li>"; }).join("") + "</ul>" : '<p class="ac-muted">Todavía no se registró ninguna evaluación de lanzamiento en estas fechas.</p>') +
            "<h4>Objetivos vinculados</h4>" +
            (d.goals.length ? "<ul>" + d.goals.map(function (g) {
                var val = g.value == null ? "sin datos" : (Math.round(g.value * 10) / 10).toLocaleString("es-AR") + (g.unit === "%" ? "%" : " " + g.unit);
                var st = g.status === "completed" ? "cumplido (confirmado)" : !g.enough ? "muestra insuficiente (" + g.sample + " " + g.sampleUnit + ")" : g.reached ? "la medición alcanza la meta; confirmalo en el perfil" : "en progreso";
                return "<li><strong>" + esc(g.player_name) + "</strong> · " + esc(g.title) + " · medido " + esc(val) + (g.target != null ? " / meta " + esc(String(g.target)) : "") + " · " + esc(st) + "</li>";
            }).join("") + "</ul>" : '<p class="ac-muted">No hay objetivos de lanzamiento vinculados.</p>') +
            '<p class="ac-muted">Completar una rutina no marca un objetivo como cumplido: lo confirma el entrenador en el perfil del jugador.</p>' +
            '<div class="ssl-row-actions"><a class="tb-btn" href="/shooting">' + icon("open") + "Abrir Shooting Lab</a></div></section>";

        var routines = d.available.routines || [];
        var goals = d.available.goals || [];
        var form = '<section class="trl-panel"><div class="trl-panel-head"><h3>' + icon("edit") + "Previsto para el ciclo</h3></div>" +
            '<form class="ssl-shoot-form" novalidate>' +
            '<fieldset class="ssl-checks"><legend>Rutinas de lanzamiento</legend>' + (routines.length ? routines.map(function (x) { return '<label><input type="checkbox" name="rut" value="' + esc(x.id) + '"' + (link.rutina_ids.indexOf(x.id) >= 0 ? " checked" : "") + "> " + esc(x.name) + (x.shooting ? "" : ' <span class="ac-muted">(Jugadores Lab)</span>') + "</label>"; }).join("") : '<span class="ac-muted">No tenés rutinas guardadas. Se crean en Shooting Lab › Rutinas.</span>') + "</fieldset>" +
            '<fieldset class="ssl-checks"><legend>Objetivos de lanzamiento de los jugadores</legend>' + (goals.length ? goals.map(function (g) { return '<label><input type="checkbox" name="goal" value="' + esc(g.id) + '"' + (link.goal_ids.indexOf(g.id) >= 0 ? " checked" : "") + "> " + esc(g.player_name) + " · " + esc(g.title) + "</label>"; }).join("") : '<span class="ac-muted">Los jugadores del plan no tienen objetivos con métricas de lanzamiento.</span>') + "</fieldset>" +
            '<fieldset class="ssl-checks"><legend>Evaluaciones previstas</legend><div class="ssl-shoot-evals">' + link.evaluaciones.map(function (e, i) { return evalRow(e, i); }).join("") + "</div>" +
            '<button type="button" class="tb-btn" data-add-eval>' + icon("plus") + "Agregar evaluación</button></fieldset>" +
            '<p class="ssl-werr" hidden></p><div class="ssl-row-actions"><button type="submit" class="tb-btn tb-btn--accent">' + icon("check") + "Guardar vínculos</button></div></form></section>";

        function evalRow(e, i) {
            return '<div class="ssl-shoot-eval"><select name="etipo" aria-label="Tipo de evaluación">' + evalTypes.map(function (x) { return opt(x[0], x[1], e.tipo); }).join("") + '</select><input type="date" name="efecha" aria-label="Fecha de la evaluación" min="' + esc(c.fecha_inicio) + '" max="' + esc(c.fecha_fin) + '" value="' + esc(e.fecha || "") + '"><button type="button" class="tb-btn" data-del-eval="' + i + '" aria-label="Quitar evaluación">' + icon("trash") + "</button></div>";
        }

        box.innerHTML = '<div class="ssl-shoot">' + done + form + "</div>";
        var f = box.querySelector(".ssl-shoot-form");
        var evalsBox = f.querySelector(".ssl-shoot-evals");
        f.querySelector("[data-add-eval]").onclick = function () {
            var tipo = evalsBox.children.length ? "seguimiento" : "inicial";
            evalsBox.insertAdjacentHTML("beforeend", evalRow({ tipo: tipo, fecha: "" }, evalsBox.children.length));
        };
        evalsBox.addEventListener("click", function (ev) {
            var b = ev.target.closest("[data-del-eval]");
            if (b) b.closest(".ssl-shoot-eval").remove();
        });
        f.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var er = f.querySelector(".ssl-werr");
            var checked = function (n) { return Array.prototype.map.call(f.querySelectorAll('[name="' + n + '"]:checked'), function (x) { return x.value; }); };
            var evals = Array.prototype.map.call(evalsBox.querySelectorAll(".ssl-shoot-eval"), function (row) { return { tipo: row.querySelector('[name="etipo"]').value, fecha: row.querySelector('[name="efecha"]').value }; });
            var bad = evals.filter(function (e) { return !S().isDate(e.fecha) || e.fecha < c.fecha_inicio || e.fecha > c.fecha_fin; });
            if (bad.length) { er.hidden = false; er.textContent = "Cada evaluación necesita una fecha dentro del ciclo (" + fdy(c.fecha_inicio) + " – " + fdy(c.fecha_fin) + ")."; return; }
            er.hidden = true;
            var np = S().setCycleShooting(plan, c.id, { rutina_ids: checked("rut"), goal_ids: checked("goal"), evaluaciones: evals });
            Object.assign(plan, np);
            commit(plan).then(function () { toast("Vínculos de lanzamiento guardados."); renderCycle(plan, c.id, "lanzamiento"); });
        });
    }

    function cycleEvaluation(plan, c, body, a) {
        var r = S().cycleReport(plan, c, a, host.trainings(), reportOpts());
        var ev = c.evaluacion || {};
        var objs = plan.objetivos.filter(function (o) { return (c.objetivo_ids || []).indexOf(o.id) >= 0 || (o.ciclos || []).indexOf(c.id) >= 0; });
        var res = r.objetivosSesion;
        var kp = [
            ["Sesiones previstas", r.previstas, hours(r.minutosPrevistos) + " h disponibles"],
            ["Realizadas", r.realizadas, r.vinculadas + " vinculadas · " + r.canceladas + " canceladas"],
            ["Sin registro", r.sinRegistro, "espacios ya pasados sin entrenamiento realizado"],
            ["Minutos reales", r.sesionesConDuracionReal ? r.minutosReales : "—", r.sesionesConDuracionReal ? "de " + plural(r.sesionesConDuracionReal, "sesión con duración real", "sesiones con duración real") : "sin duraciones reales cargadas"]
        ];
        body.innerHTML = '<div class="ssl-kpis ssl-kpis--4">' + kp.map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" +
            (res && (res.logrado + res.parcial + res.no_logrado + res.no_observado) ? '<p class="ac-muted">En las evaluaciones de Training Lab de este ciclo: ' + res.logrado + " objetivos de sesión logrados, " + res.parcial + " parciales, " + res.no_logrado + " no logrados y " + res.no_observado + " sin observar (" + plural(res.evaluated, "sesión evaluada", "sesiones evaluadas") + ").</p>" : "") +
            '<form class="ssl-cform ssl-eval" novalidate>' +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Contenidos: planificado, practicado y observado</h3></div>' +
            '<p class="ac-muted">«Practicado» cuenta entrenamientos realizados que lo trabajaron. «Observado» lo definís vos según lo que viste: no se completa solo.</p>' +
            ((c.contenidos || []).length ? '<div class="ssl-table-wrap"><table class="ssl-table"><thead><tr><th scope="col">Contenido</th><th scope="col">Planificado</th><th scope="col">Practicado</th><th scope="col">Observado</th></tr></thead><tbody>' +
                r.contenidos.map(function (x) {
                    var pr = S().PRIORITY_BY_ID[x.prioridad], ph = S().PHASE_BY_ID[x.fase];
                    return "<tr><th scope=\"row\">" + esc(x.label) + "</th><td>" + esc((pr ? pr[1] : "—") + (ph ? " · " + ph[1] : "")) + "</td><td>" + (x.practicado ? plural(x.practicado, "sesión", "sesiones") : '<span class="ac-muted">Sin registro</span>') + "</td>" +
                        '<td><select data-obs="' + esc(x.ref) + '" aria-label="Observado en ' + esc(x.label) + '">' + S().DIAG_STATES.map(function (d) { return opt(d[0], d[1], x.observado || ""); }).join("") + "</select></td></tr>";
                }).join("") + "</tbody></table></div>" : '<p class="ac-muted">El ciclo no tiene contenidos cargados.</p>') + "</section>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Objetivos de la temporada</h3></div>' +
            (objs.length ? objs.map(function (o) {
                var cur = ev.objetivos && ev.objetivos[o.id] != null ? ev.objetivos[o.id] : o.estado || "no_evaluado";
                return '<div class="ssl-eval-obj"><div><strong>' + esc(o.nombre) + "</strong>" + ((o.indicadores || []).length ? '<ul class="ssl-obj-ind">' + o.indicadores.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : "") + "</div>" +
                    '<label class="tb-field"><span>Estado al cerrar este ciclo</span><select data-eobj="' + esc(o.id) + '">' + S().OBJECTIVE_STATES.map(function (x) { return opt(x[0], x[1], cur); }).join("") + "</select></label></div>";
            }).join("") : '<p class="ac-muted">Este ciclo no tiene objetivos asociados. Se asocian desde «General».</p>') + "</section>" +
            playersPanel(plan) +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Conclusiones</h3></div><div class="ssl-wgrid">' +
            field("Fecha de la evaluación", '<input type="date" name="fecha" value="' + esc(ev.fecha || S().todayISO()) + '">') +
            field("Decisión", '<select name="decision">' + opt("", "Sin decidir", ev.decision || "") + S().CYCLE_DECISIONS.map(function (d) { return opt(d[0], d[1], ev.decision || ""); }).join("") + "</select>") +
            field("Logros", '<textarea name="logros" rows="3" maxlength="2000">' + esc(ev.logros || "") + "</textarea>") +
            field("Dificultades", '<textarea name="dificultades" rows="3" maxlength="2000">' + esc(ev.dificultades || "") + "</textarea>") +
            field("Ajustes para lo que viene", '<textarea name="ajustes" rows="3" maxlength="2000">' + esc(ev.ajustes || "") + "</textarea>") +
            field("Observaciones", '<textarea name="notas" rows="3" maxlength="2000">' + esc(ev.notas || "") + "</textarea>") +
            '</div><label class="ssl-checkline"><input type="checkbox" name="cerrar"' + (c.estado === "cerrado" ? " checked" : "") + "> Marcar el ciclo como cerrado</label></section>" +
            '<div class="ssl-row-actions"><button type="submit" class="tb-btn tb-btn--accent">' + icon("check") + "Guardar evaluación</button>" + (ev.actualizado ? '<span class="ac-muted">Última evaluación: ' + esc(fdy(ev.fecha)) + "</span>" : "") + "</div></form>";
        var f = body.querySelector("form");
        f.addEventListener("submit", function (e) {
            e.preventDefault();
            var conts = {}, objsSt = {};
            Array.prototype.forEach.call(f.querySelectorAll("[data-obs]"), function (x) { conts[x.getAttribute("data-obs")] = x.value; });
            Array.prototype.forEach.call(f.querySelectorAll("[data-eobj]"), function (x) {
                var o = plan.objetivos.filter(function (y) { return String(y.id) === x.getAttribute("data-eobj"); })[0];
                if (o) objsSt[o.id] = x.value;
            });
            var g = function (k) { return f.elements[k].value; };
            var np = S().applyCycleEvaluation(plan, c.id, { fecha: g("fecha"), decision: g("decision"), contenidos: conts, objetivos: objsSt, logros: g("logros"), dificultades: g("dificultades"), ajustes: g("ajustes"), notas: g("notas"), cerrar: f.elements.cerrar.checked });
            if (!f.elements.cerrar.checked && c.estado === "cerrado") np.ciclos.forEach(function (x) { if (String(x.id) === String(c.id)) x.estado = "en_curso"; });
            Object.assign(plan, np);
            commit(plan).then(function () { toast("Evaluación del ciclo guardada."); });
        });
    }

    // ------------------------------------------------------------------
    // Fase 6 · Seguimiento de jugadores (solo lectura, nunca se envía al asistente)
    // ------------------------------------------------------------------
    function normTxt(v) { return String(v || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
    function playersOf(plan) {
        var all = host.players ? host.players() : null;
        if (all == null) return null;
        var cat = normTxt(plan.categoria), team = normTxt(plan.equipo);
        var mine = all.filter(function (p) { return (cat && normTxt(p.category) === cat) || (team && normTxt(p.team) === team); });
        return { all: all, mine: mine };
    }
    function playersPanel(plan) {
        var r = playersOf(plan);
        var head = '<section class="trl-panel ssl-players"><div class="trl-panel-head"><h3>' + icon("users") + "Seguimiento de jugadores</h3></div>" +
            '<p class="ac-muted">Season Lab no genera valoraciones individuales. Las metas y observaciones de cada jugador se cargan en Seguimiento de jugadores; acá solo se muestran para tenerlas a mano al evaluar.</p>';
        if (r == null) return head + '<div class="ssl-row-actions"><button type="button" class="tb-btn" data-players-all>' + icon("open") + "Abrir Seguimiento de jugadores</button></div></section>";
        if (!r.all.length) return head + '<p>Todavía no cargaste jugadores en Seguimiento.</p><div class="ssl-row-actions"><button type="button" class="tb-btn" data-players-all>' + icon("open") + "Ir a Seguimiento de jugadores</button></div></section>";
        if (!r.mine.length) return head + "<p>No hay jugadores con la categoría «" + esc(plan.categoria || "—") + "»" + (plan.equipo ? " ni del equipo «" + esc(plan.equipo) + "»" : "") + ' en Seguimiento.</p><div class="ssl-row-actions"><button type="button" class="tb-btn" data-players-all>' + icon("open") + "Ver todos los jugadores</button></div></section>";
        return head + '<ul class="ssl-players-list">' + r.mine.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "es"); }).map(function (p) {
            return '<li><button type="button" class="trl-link" data-player="' + esc(p.id) + '">' + esc(p.name || "Sin nombre") + '</button><span class="ac-muted">' +
                (p.metasActivas || p.metasCompletadas ? esc(plural(p.metasActivas, "meta activa", "metas activas") + (p.metasCompletadas ? " · " + plural(p.metasCompletadas, "completada", "completadas") : "")) : "Sin metas cargadas") + "</span></li>";
        }).join("") + "</ul></section>";
    }

    // ------------------------------------------------------------------
    // Fase 6 · Volumen y carga (secciones 27 y 28)
    // ------------------------------------------------------------------
    var LOAD_COLORS = { a: "#e8781c", b: "#4f8cff" };
    var loadState = { escala: "semanal" };

    /** Barras agrupadas (dos series, un solo eje). Cada barra lleva su valor en el título (al pasar el mouse). */
    function groupedBars(rows, keyA, keyB, labelA, labelB, unit, title) {
        var vals = [];
        rows.forEach(function (r) { if (r[keyA] != null) vals.push(r[keyA]); if (r[keyB] != null) vals.push(r[keyB]); });
        var max = Math.max.apply(null, vals.concat([1]));
        var W = Math.max(320, rows.length * 22 + 50), H = 170, top = 12, bottom = 26, left = 44;
        var plotH = H - top - bottom, step = (W - left - 6) / Math.max(1, rows.length), bw = Math.max(3, Math.min(10, step / 2 - 2));
        var nice = Math.pow(10, Math.floor(Math.log10(max))); var tick = Math.ceil(max / nice / 4) * nice; var tickMax = tick * 4;
        var y = function (v) { return top + plotH - (v / tickMax) * plotH; };
        var grid = [0, 1, 2, 3, 4].map(function (i) { var v = tick * i; return '<line x1="' + left + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="ssl-ch-grid"/><text x="' + (left - 6) + '" y="' + (y(v) + 4) + '" class="ssl-ch-ax" text-anchor="end">' + v + "</text>"; }).join("");
        var bar = function (x, v, color, label, r) {
            if (v == null) return "";
            var h = Math.max(v > 0 ? 2 : 0, (v / tickMax) * plotH);
            var yy = top + plotH - h, rr = Math.min(4, bw / 2, h);
            var d = "M" + x + "," + (top + plotH) + "V" + (yy + rr) + "Q" + x + "," + yy + " " + (x + rr) + "," + yy + "H" + (x + bw - rr) + "Q" + (x + bw) + "," + yy + " " + (x + bw) + "," + (yy + rr) + "V" + (top + plotH) + "Z";
            return '<path d="' + d + '" fill="' + color + '"><title>' + esc(r.etiqueta + " · " + label + ": " + v + " " + unit) + "</title></path>";
        };
        var bars = rows.map(function (r, i) {
            var x0 = left + i * step + step / 2 - bw - 1;
            var lab = rows.length <= 14 || i % Math.ceil(rows.length / 12) === 0 ? '<text x="' + (left + i * step + step / 2) + '" y="' + (H - 8) + '" class="ssl-ch-ax" text-anchor="middle">' + esc(r.corta) + "</text>" : "";
            return bar(x0, r[keyA], LOAD_COLORS.a, labelA, r) + bar(x0 + bw + 2, r[keyB], LOAD_COLORS.b, labelB, r) + lab;
        }).join("");
        return '<figure class="ssl-chart"><figcaption><strong>' + esc(title) + '</strong><span class="ssl-legend"><span><i style="background:' + LOAD_COLORS.a + '"></i>' + esc(labelA) + '</span><span><i style="background:' + LOAD_COLORS.b + '"></i>' + esc(labelB) + "</span></span></figcaption>" +
            '<div class="ssl-chart-scroll"><svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(title + ": " + labelA + " y " + labelB + " por " + (loadState.escala === "mensual" ? "mes" : "semana") + ". El detalle está en la tabla.") + '">' + grid + '<line x1="' + left + '" x2="' + W + '" y1="' + (top + plotH) + '" y2="' + (top + plotH) + '" class="ssl-ch-base"/>' + bars + "</svg></div></figure>";
    }

    function viewLoad(plan, body) {
        var a = availOf(plan);
        var L = S().labels(plan);
        if (!a.ok) { body.innerHTML = '<p class="ssl-dl-warn">' + esc(a.error || "Completá las fechas y los días de entrenamiento para calcular el volumen.") + "</p>"; return; }
        var rep = S().loadReport(plan, a, host.trainings(), { TL: host.TL });
        var t = rep.totales;
        var monthly = loadState.escala === "mensual";
        var rows = monthly ? rep.meses.map(function (m) {
            var name = S().cap(S().MONTHS[+m.id.slice(5, 7) - 1]);
            return Object.assign({}, m, { etiqueta: name + " " + m.id.slice(0, 4), corta: name.slice(0, 3), cargaPrevista: m.cargaPrevistaParcial && !m.cargaPrevista ? null : m.cargaPrevista, minutosReales: m.sesionesConDuracionReal ? m.minutosReales : null, cargaJugadores: m.sesionesRpeJugadores ? m.cargaJugadores : null, cargaEntrenador: m.sesionesRpeEntrenador ? m.cargaEntrenador : null });
        }) : rep.semanas.map(function (w) { return Object.assign({}, w, { etiqueta: L.semana + " " + w.numero + " (" + fd(w.inicio) + ")", corta: String(w.numero) }); });
        var anyReal = rows.some(function (r) { return r.minutosReales != null; });
        var anyPlannedLoad = rows.some(function (r) { return r.cargaPrevista != null; });
        var anyRpe = t.sesionesRpeJugadores + t.sesionesRpeEntrenador > 0;
        var kp = [
            ["Sesiones previstas", t.sesiones, hours(t.minutosPrevistos) + " h disponibles"],
            ["Realizadas", t.realizadas, t.sesionesConDuracionReal ? hours(t.minutosReales) + " h reales en " + plural(t.sesionesConDuracionReal, "sesión", "sesiones") : "sin duraciones reales"],
            ["Con RPE registrado", t.sesionesRpeJugadores + t.sesionesRpeEntrenador, t.sesionesRpeJugadores + " de jugadores · " + t.sesionesRpeEntrenador + " estimadas"],
            [L.semanas + " con intensidad prevista", t.semanasConIntensidad + " de " + rep.semanas.length, "la cargás vos, abajo"]
        ];
        // Intensidad: por ciclo y por semana
        var cyc = plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin); });
        var intOpts = function (cur, emptyLabel) { var o = opt("", emptyLabel, cur == null ? "" : cur); for (var i = 0; i <= 10; i++) o += opt(String(i), String(i), cur == null ? "" : cur); return o; };
        var cell = function (v, sub) { return v == null ? '<span class="ac-muted">—</span>' : esc(v) + (sub ? '<small class="ac-muted"> ' + esc(sub) + "</small>" : ""); };
        var weekRows = rep.semanas.map(function (w) {
            var own = (plan.semanas || {})[w.id];
            var ownV = own ? S().intensityValue(own.intensidad) : null;
            var c = plan.ciclos.filter(function (x) { return String(x.id) === String((w.ciclos || [])[0]); })[0];
            return "<tr><th scope=\"row\">" + esc(L.semana + " " + w.numero) + '<small class="ac-muted">' + esc(fd(w.inicio) + " – " + fd(w.fin)) + (c ? " · " + esc(c.nombre) : "") + "</small></th>" +
                "<td>" + w.sesiones + "</td><td>" + w.minutosPrevistos + "</td><td>" + w.partidos + "</td><td>" + w.descanso + (w.dias < 7 ? '<small class="ac-muted"> de ' + w.dias + "</small>" : "") + "</td>" +
                '<td><select data-wint="' + esc(w.id) + '" aria-label="Intensidad prevista de la ' + esc(L.semana.toLowerCase() + " " + w.numero) + '">' + intOpts(ownV, w.intensidadOrigen === "ciclo" ? "Del ciclo (" + String(w.intensidad).replace(".", ",") + ")" : "Sin definir") + "</select></td>" +
                "<td>" + cell(w.cargaPrevista) + "</td><td>" + w.realizadas + "</td><td>" + cell(w.minutosReales) + "</td><td>" + cell(w.cargaJugadores, w.sesionesRpeJugadores ? "(" + w.sesionesRpeJugadores + ")" : "") + "</td><td>" + cell(w.cargaEntrenador, w.sesionesRpeEntrenador ? "(" + w.sesionesRpeEntrenador + ")" : "") + "</td>" +
                "<td>" + (w.cambioMinutos == null ? '<span class="ac-muted">—</span>' : (w.cambioMinutos > 0 ? "+" : "") + w.cambioMinutos + " %") + "</td></tr>";
        }).join("");
        var monthRows = rep.meses.map(function (m) {
            return "<tr><th scope=\"row\">" + esc(S().cap(S().MONTHS[+m.id.slice(5, 7) - 1]) + " " + m.id.slice(0, 4)) + "</th><td>" + m.sesiones + "</td><td>" + m.minutosPrevistos + "</td><td>" + m.partidos + "</td><td>" + (m.cargaPrevista ? m.cargaPrevista + (m.cargaPrevistaParcial ? '<small class="ac-muted"> (parcial)</small>' : "") : '<span class="ac-muted">—</span>') + "</td><td>" + m.realizadas + "</td><td>" + cell(m.sesionesConDuracionReal ? m.minutosReales : null) + "</td><td>" + cell(m.sesionesRpeJugadores ? m.cargaJugadores : null) + "</td><td>" + cell(m.sesionesRpeEntrenador ? m.cargaEntrenador : null) + "</td></tr>";
        }).join("");
        body.innerHTML = '<div class="ssl-kpis ssl-kpis--4">' + kp.map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" +
            '<details class="trl-panel ssl-load-help"><summary>Cómo se calcula y qué no hace</summary>' +
            "<p><strong>Volumen</strong>: sesiones y minutos previstos salen de tus días de entrenamiento y del calendario real. <strong>Carga prevista</strong>: minutos previstos × la intensidad que definís para cada " + esc(L.semana.toLowerCase()) + " o " + esc(L.ciclo.toLowerCase()) + " (0 a 10). Es una estimación tuya, no un dato medido.</p>" +
            "<p><strong>Carga registrada (session-RPE)</strong>: duración real × esfuerzo percibido de la sesión (0 a 10), en unidades arbitrarias (UA). Por ejemplo, 90 minutos con RPE 6 son 540 UA. Se carga al evaluar el entrenamiento en Training Lab y se separa lo que informaron los jugadores de la estimación del entrenador. Si falta la duración real o el RPE, la sesión no suma: nada se completa solo.</p>" +
            "<p>Es una herramienta descriptiva para organizar la temporada. No mide carga externa, no establece umbrales de riesgo, no predice lesiones y no reemplaza la evaluación de un profesional de la salud. Los avisos son organizativos.</p>" +
            '<p class="ac-muted">Fuente del método: Haddad M. y otros (2017). <em>Session-RPE Method for Training Load Monitoring: Validity, Ecological Usefulness, and Influencing Factors</em>. Frontiers in Neuroscience 11:612. doi:10.3389/fnins.2017.00612. El método original (Foster y otros, 2001) se cita a través de esa revisión.</p></details>' +
            (rep.avisos.length ? '<section class="trl-panel ssl-load-warn"><div class="trl-panel-head"><h3>' + icon("warn") + "Avisos organizativos</h3></div><ul>" + rep.avisos.slice(0, 12).map(function (x) { return "<li>" + esc(String(x.texto).replace(/\d{4}-\d{2}-\d{2}/g, function (d) { return fdy(d); })) + "</li>"; }).join("") + (rep.avisos.length > 12 ? '<li class="ac-muted">Y ' + (rep.avisos.length - 12) + " más.</li>" : "") + '</ul><p class="ac-muted">El cambio de minutos se señala desde ' + S().LOAD_CHANGE_NOTICE + " % entre " + esc(L.semanas.toLowerCase()) + " completas. Son datos para revisar la organización, no indicadores de riesgo.</p></section>" : "") +
            '<div class="ssl-load-bar"><div class="ssl-seg" role="group" aria-label="Escala">' + [["semanal", "Por " + L.semana.toLowerCase()], ["mensual", "Por mes"]].map(function (x) { return '<button type="button" class="ssl-seg-btn' + (loadState.escala === x[0] ? " is-on" : "") + '" aria-pressed="' + (loadState.escala === x[0]) + '" data-lscale="' + x[0] + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></div>" +
            '<div class="ssl-charts">' + groupedBars(rows, "minutosPrevistos", "minutosReales", "Previstos", "Reales", "min", "Minutos previstos y reales") +
            (anyPlannedLoad || anyRpe ? groupedBars(rows, "cargaPrevista", "cargaJugadores", "Prevista (estimación)", "Registrada por jugadores", "UA", "Carga prevista y registrada (UA)") : '<p class="ac-muted ssl-chart-empty">Para ver la carga, definí la intensidad prevista en la tabla de abajo y cargá el RPE al evaluar los entrenamientos.</p>') +
            (!anyReal ? '<p class="ac-muted ssl-chart-empty">Los minutos reales aparecen cuando evaluás entrenamientos con su duración real.</p>' : "") + "</div>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Intensidad prevista por ' + esc(L.ciclo.toLowerCase()) + "</h3></div>" +
            (cyc.length ? '<div class="ssl-int-cyc">' + cyc.map(function (c) { var v = S().intensityValue(c.intensidad); return '<label class="tb-field"><span>' + esc(c.nombre) + '</span><select data-cint="' + esc(c.id) + '">' + intOpts(v, "Sin definir") + "</select></label>"; }).join("") + '</div><p class="ac-muted">Vale para todas sus ' + esc(L.semanas.toLowerCase()) + "; una " + esc(L.semana.toLowerCase()) + " puede tener la suya en la tabla.</p>" : '<p class="ac-muted">Sin ciclos.</p>') + "</section>" +
            (monthly ? '<section class="trl-panel"><div class="trl-panel-head"><h3>Por mes</h3></div><div class="ssl-table-wrap"><table class="ssl-table ssl-load-table"><thead><tr><th scope="col">Mes</th><th scope="col">Sesiones</th><th scope="col">Min. previstos</th><th scope="col">Partidos</th><th scope="col">Carga prevista (UA)</th><th scope="col">Realizadas</th><th scope="col">Min. reales</th><th scope="col">Carga jugadores (UA)</th><th scope="col">Carga estimada (UA)</th></tr></thead><tbody>' + monthRows + "</tbody></table></div></section>"
                : '<section class="trl-panel"><div class="trl-panel-head"><h3>Por ' + esc(L.semana.toLowerCase()) + '</h3></div><div class="ssl-table-wrap"><table class="ssl-table ssl-load-table"><thead><tr><th scope="col">' + esc(L.semana) + '</th><th scope="col">Sesiones</th><th scope="col">Min. previstos</th><th scope="col">Partidos</th><th scope="col">Días sin actividad</th><th scope="col">Intensidad prevista</th><th scope="col">Carga prevista (UA)</th><th scope="col">Realizadas</th><th scope="col">Min. reales</th><th scope="col">Carga jugadores (UA)</th><th scope="col">Carga estimada (UA)</th><th scope="col">Cambio de minutos</th></tr></thead><tbody>' + weekRows + "</tbody></table></div></section>");
        body.addEventListener("click", function (e) {
            var b = e.target.closest("[data-lscale]");
            if (b) { loadState.escala = b.getAttribute("data-lscale"); viewLoad(loadPlan(plan.id) || plan, body); }
        });
        body.addEventListener("change", function (e) {
            var w = e.target.closest("[data-wint]"), c = e.target.closest("[data-cint]");
            if (!w && !c) return;
            var np = w ? S().setIntensity(plan, "semana", w.getAttribute("data-wint"), e.target.value) : S().setIntensity(plan, "ciclo", c.getAttribute("data-cint"), e.target.value);
            Object.assign(plan, np);
            commit(plan).then(function () { var nb = body.cloneNode(false); body.parentNode.replaceChild(nb, body); viewLoad(loadPlan(plan.id) || plan, nb); });
        });
    }

    // ------------------------------------------------------------------
    // Fase 6 · Asistente (Gemini): revisión y propuesta de focos. Nunca cambia nada sin aceptar.
    // ------------------------------------------------------------------
    /** Resumen de la temporada para el asistente: números calculados acá y ningún dato de jugadores. */
    function assistantPayload(plan, mode, extra) {
        var a = availOf(plan);
        var model = S().MODEL_BY_ID[plan.modelo];
        var objById = {};
        plan.objetivos.forEach(function (o) { objById[String(o.id)] = o; });
        var cs = plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var dim = function (id) { var x = S().OBJECTIVE_DIMENSIONS.filter(function (d) { return d[0] === id; })[0]; return x ? x[1] : ""; };
        var ost = function (id) { var x = S().OBJECTIVE_STATES.filter(function (d) { return d[0] === id; })[0]; return x ? x[1] : ""; };
        var ctx = plan.contexto || {};
        return Object.assign({
            mode: mode,
            temporada: {
                nombre: plan.nombre, categoria: plan.categoria, nivel: plan.nivel_competitivo || "", modelo: model ? model.label : "",
                inicio: plan.fecha_inicio, fin: plan.fecha_fin, jugadores: plan.jugadores || null,
                dias: S().patternFor(plan, plan.fecha_inicio).dias.map(function (d) { return S().DOW_NAMES[d.dow] + (d.hora ? " " + d.hora : "") + " (" + d.minutos + " min)"; }),
                sesiones: a.ok ? a.stats.disponibles : null, horas: a.ok ? a.stats.horas : null, competencias: a.ok ? a.stats.partidos : null,
                contexto: [ctx.cancha && "Cancha: " + ctx.cancha, ctx.aros && "Aros: " + ctx.aros, ctx.nivel_tecnico && "Nivel técnico: " + ctx.nivel_tecnico, ctx.nivel_tactico && "Nivel táctico: " + ctx.nivel_tactico].filter(Boolean)
            },
            objetivos: plan.objetivos.map(function (o) { return { nombre: o.nombre, dimension: dim(o.dimension), estado: ost(o.estado || "no_evaluado"), indicadores: o.indicadores || [] }; }),
            ciclos: cs.map(function (c) {
                var st = a.ok ? S().rangeStats(a, c.fecha_inicio, c.fecha_fin) : null;
                var rep = a.ok ? S().cycleReport(plan, c, a, host.trainings(), { deps: deps(), TL: host.TL }) : null;
                var ev = c.evaluacion;
                return {
                    id: String(c.id), nombre: c.nombre, inicio: c.fecha_inicio, fin: c.fecha_fin,
                    sesiones: st ? st.sesiones : null, minutos: st ? st.minutos : null, partidos: st ? st.partidos : null,
                    foco: S().cycleFocus(c), contenidos: (c.contenidos || []).map(function (x) { var pr = S().PRIORITY_BY_ID[x.prioridad]; return S().refLabel(x.ref, deps()) + (pr ? " (" + pr[1].toLowerCase() + ")" : ""); }),
                    realizadas: rep ? rep.realizadas : null,
                    decision: ev ? ((S().CYCLE_DECISIONS.filter(function (d) { return d[0] === ev.decision; })[0] || [0, "evaluado"])[1]) : "",
                    logros: ev ? ev.logros : "", dificultades: ev ? ev.dificultades : ""
                };
            })
        }, extra || {});
    }
    function candidateContents() {
        var groups = { fund: "Fundamentos", tl: "Tactical Lab", fis: "Capacidades físicas", edu: "Objetivos educativos" };
        return S().contentRows(deps()).filter(function (r) { return !r.header && r.ref; }).map(function (r) { return { ref: r.ref, label: r.label, grupo: groups[r.group] || "" }; });
    }
    /** Markdown breve y seguro: títulos, listas y negritas. Todo se escapa antes. */
    function miniMarkdown(text) {
        var out = [], inList = false;
        String(text || "").split(/\r?\n/).forEach(function (line) {
            var l = esc(line).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
            var li = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(l);
            if (li) { if (!inList) { out.push("<ul>"); inList = true; } out.push("<li>" + li[1] + "</li>"); return; }
            if (inList) { out.push("</ul>"); inList = false; }
            var h = /^#{1,4}\s+(.*)$/.exec(l);
            if (h) out.push("<h4>" + h[1] + "</h4>");
            else if (l.trim()) out.push("<p>" + l + "</p>");
        });
        if (inList) out.push("</ul>");
        return out.join("");
    }

    function assistantModal(plan) {
        if (!host.api) { toast("El asistente no está disponible en esta versión."); return; }
        var cs = plan.ciclos.filter(function (c) { return S().isDate(c.fecha_inicio) && S().isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var L = S().labels(plan);
        var empty = cs.filter(function (c) { return !(c.contenidos || []).length || !S().cycleFocus(c); });
        var body = '<form class="trl-newform ssl-ai" novalidate>' +
            '<fieldset class="trl-paths"><legend>¿Qué necesitás?</legend>' +
            '<label class="trl-path"><input type="radio" name="mode" value="revision" checked><span><strong>Revisar mi planificación</strong><small>Una lectura de la coherencia entre objetivos, ' + esc(L.ciclos.toLowerCase()) + ", contenidos y evaluaciones. No cambia nada.</small></span></label>" +
            '<label class="trl-path"><input type="radio" name="mode" value="focos"><span><strong>Proponer focos y contenidos</strong><small>Para los ' + esc(L.ciclos.toLowerCase()) + " que elijas, con contenidos de la app. Ves la propuesta y aplicás solo lo que aceptes.</small></span></label></fieldset>" +
            '<div class="ssl-ai-cycles" hidden><p class="ssl-sub">' + esc(L.ciclos) + "</p>" + (cs.length ? cs.map(function (c) { return '<label class="trl-check"><input type="checkbox" name="ciclo" value="' + esc(c.id) + '"' + (empty.indexOf(c) >= 0 ? " checked" : "") + "><span><strong>" + esc(c.nombre) + "</strong><small>" + esc(fd(c.fecha_inicio) + " – " + fd(c.fecha_fin)) + (empty.indexOf(c) >= 0 ? " · sin foco o contenidos" : "") + "</small></span></label>"; }).join("") : '<p class="ac-muted">La temporada todavía no tiene ciclos con fechas.</p>') + "</div>" +
            field("Pregunta o pedido (opcional)", '<textarea name="pedido" rows="2" maxlength="1200" placeholder="Ej: quiero priorizar la responsabilidad defensiva y la comprensión del juego"></textarea>') +
            '<p class="ac-muted">Se envía un resumen de la temporada (fechas, sesiones y minutos calculados por la app, objetivos, ' + esc(L.ciclos.toLowerCase()) + " y evaluaciones). <strong>No se envían nombres ni datos de jugadores.</strong> Cada consulta cuenta para el límite diario del asistente.</p>" +
            '<div class="ssl-ai-out" aria-live="polite"></div></form>';
        var m = modal({ title: "Asistente de planificación", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>' + icon("spark") + "Consultar</button>" });
        var f = m.body.querySelector("form"), out = f.querySelector(".ssl-ai-out"), okBtn = m.footer.querySelector("[data-ok]");
        var mode = function () { return f.querySelector('input[name="mode"]:checked').value; };
        f.addEventListener("change", function (e) { if (e.target.name === "mode") f.querySelector(".ssl-ai-cycles").hidden = mode() !== "focos"; });
        okBtn.onclick = function () {
            var md = mode();
            var picked = Array.prototype.map.call(f.querySelectorAll('input[name="ciclo"]:checked'), function (x) { return x.value; });
            if (md === "focos" && !picked.length) { out.innerHTML = '<p class="ssl-dl-warn">Elegí al menos un ' + esc(L.ciclo.toLowerCase()) + ".</p>"; return; }
            var payload = assistantPayload(plan, md, md === "focos" ? { candidatos: candidateContents(), ciclosPedidos: picked, pedido: f.elements.pedido.value } : { pedido: f.elements.pedido.value });
            okBtn.disabled = true;
            out.innerHTML = '<p class="ac-muted">Consultando al asistente…</p>';
            host.api("/api/assistant/season-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then(function (r) {
                okBtn.disabled = false;
                if (!r.ok) { out.innerHTML = '<p class="ssl-dl-warn">' + esc((r.data && r.data.error) || "No se pudo consultar al asistente. Probá de nuevo más tarde.") + "</p>"; return; }
                if (md === "revision") { out.innerHTML = '<div class="ssl-ai-reply">' + miniMarkdown(r.data.reply) + '</div><p class="ac-muted">Es una sugerencia: revisala con tu criterio. No se cambió nada.</p>'; return; }
                showProposal(plan, r.data.proposal, out, m);
            }).catch(function () { okBtn.disabled = false; out.innerHTML = '<p class="ssl-dl-warn">No se pudo conectar con el asistente.</p>'; });
        };
    }

    function showProposal(plan, prop, out, m) {
        var L = S().labels(plan);
        var byId = {};
        plan.ciclos.forEach(function (c) { byId[String(c.id)] = c; });
        var list = (prop && prop.ciclos || []).filter(function (x) { return byId[x.id]; });
        if (!list.length) { out.innerHTML = '<p class="ssl-dl-warn">La propuesta no trajo nada aplicable.</p>'; return; }
        out.innerHTML = '<div class="ssl-ai-prop">' + list.map(function (x) {
            var c = byId[x.id];
            var has = {};
            (c.contenidos || []).forEach(function (y) { has[y.ref] = true; });
            return '<div class="ssl-ai-card"><label class="trl-check"><input type="checkbox" data-accept="' + esc(x.id) + '" checked><span><strong>' + esc(c.nombre) + "</strong></span></label>" +
                (x.foco ? "<p><strong>Foco:</strong> " + esc(x.foco) + (S().cycleFocus(c) ? ' <span class="ac-muted">(hoy: ' + esc(S().cycleFocus(c)) + "; se conserva el tuyo)</span>" : "") + "</p>" : "") +
                "<ul>" + x.contenidos.map(function (y) { var pr = S().PRIORITY_BY_ID[y.prioridad]; return "<li>" + esc(S().refLabel(y.ref, deps())) + ' <span class="ac-muted">· ' + esc(pr ? pr[1] : y.prioridad) + (has[y.ref] ? " · ya está en el ciclo" : "") + "</span></li>"; }).join("") + "</ul>" +
                (x.motivo ? '<p class="ac-muted">' + esc(x.motivo) + "</p>" : "") + "</div>";
        }).join("") + "</div>" +
            (prop.notas ? '<div class="ssl-ai-reply"><h4>Notas del asistente</h4>' + miniMarkdown(prop.notas) + "</div>" : "") +
            (prop.descartados && prop.descartados.length ? '<p class="ac-muted">Se descartaron ' + plural(prop.descartados.length, "contenido que no existe", "contenidos que no existen") + " en la app.</p>" : "") +
            '<p class="ac-muted">Aplicar agrega los contenidos que falten y completa el foco solo en los ' + esc(L.ciclos.toLowerCase()) + " que no tienen uno. No se borra ni reemplaza nada, y se guarda una versión antes.</p>" +
            '<div class="ssl-row-actions"><button type="button" class="tb-btn tb-btn--accent" data-apply>' + icon("check") + "Aplicar lo marcado</button></div>";
        out.querySelector("[data-apply]").onclick = function () {
            var ids = Array.prototype.map.call(out.querySelectorAll("[data-accept]:checked"), function (x) { return x.getAttribute("data-accept"); });
            if (!ids.length) { toast("No marcaste ningún " + L.ciclo.toLowerCase() + "."); return; }
            var np = S().snapshot(plan, "Antes de aplicar la propuesta del asistente");
            var added = 0;
            list.filter(function (x) { return ids.indexOf(x.id) >= 0; }).forEach(function (x) {
                var c = np.ciclos.filter(function (y) { return String(y.id) === x.id; })[0];
                if (!c) return;
                c.contenidos = c.contenidos || [];
                var hasPrincipal = c.contenidos.some(function (y) { return y.prioridad === "principal"; });
                x.contenidos.forEach(function (y) {
                    if (c.contenidos.some(function (z) { return z.ref === y.ref; })) return;
                    c.contenidos.push({ ref: y.ref, prioridad: y.prioridad === "principal" && hasPrincipal ? "secundario" : y.prioridad, fase: "", nota: "Propuesto por el asistente" });
                    if (y.prioridad === "principal") hasPrincipal = true;
                    added++;
                });
                if (x.foco && !S().cycleFocus(c)) c.foco = x.foco;
            });
            Object.assign(plan, np);
            m.close("force");
            commit(plan).then(function () { toast("Propuesta aplicada: " + plural(added, "contenido agregado", "contenidos agregados") + ". Podés volver atrás desde Versiones."); rerender(plan, "ciclos"); });
        };
    }

    // ------------------------------------------------------------------
    // Fase 4 · Balance y cierre de temporada
    // ------------------------------------------------------------------
    function viewBalance(plan, body) {
        var a = availOf(plan);
        var rep = S().seasonReport(plan, a, host.trainings(), reportOpts());
        var t = rep.totales;
        var L = S().labels(plan);
        var kp = [
            ["Sesiones previstas", t.previstas, hours(t.minutosPrevistos) + " h disponibles"],
            ["Realizadas", t.realizadas, t.vinculadas + " vinculadas · " + t.canceladas + " canceladas"],
            ["Sin registro", t.sinRegistro, "espacios pasados sin entrenamiento realizado"],
            ["Minutos reales", t.sesionesConDuracionReal ? t.minutosReales : "—", t.sesionesConDuracionReal ? "de " + plural(t.sesionesConDuracionReal, "sesión", "sesiones") + " con duración real" : "sin duraciones reales"],
            [L.ciclos + " evaluados", t.ciclosEvaluados + " de " + rep.ciclos.length, "evaluación de cada ciclo"]
        ];
        var cierre = plan.cierre;
        body.innerHTML = '<div class="ssl-kpis ssl-kpis--5">' + kp.map(function (k) { return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>"; }).join("") + "</div>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Planificado vs realizado por ' + esc(L.ciclo.toLowerCase()) + "</h3></div>" +
            (rep.ciclos.length ? '<div class="ssl-table-wrap"><table class="ssl-table"><thead><tr><th scope="col">' + esc(L.ciclo) + '</th><th scope="col">Fechas</th><th scope="col">Previstas</th><th scope="col">Realizadas</th><th scope="col">Canceladas</th><th scope="col">Sin registro</th><th scope="col">Min. previstos</th><th scope="col">Min. reales</th><th scope="col">Contenidos practicados</th><th scope="col">Evaluación</th></tr></thead><tbody>' +
                rep.ciclos.map(function (x) {
                    var r = x.rep, c = x.ciclo;
                    var pc = r.contenidos.filter(function (y) { return y.practicado; }).length;
                    var dec = c.evaluacion ? (S().CYCLE_DECISIONS.filter(function (d) { return d[0] === c.evaluacion.decision; })[0] || [0, "Evaluado"])[1] : "";
                    return '<tr><th scope="row"><button type="button" class="trl-link" data-nav="season__' + esc(plan.id) + "__ciclo__" + esc(c.id) + '__evaluacion">' + esc(c.nombre) + "</button></th><td>" + esc(fd(c.fecha_inicio) + " – " + fd(c.fecha_fin)) + "</td><td>" + r.previstas + "</td><td>" + r.realizadas + "</td><td>" + r.canceladas + "</td><td>" + r.sinRegistro + "</td><td>" + r.minutosPrevistos + "</td><td>" + (r.sesionesConDuracionReal ? r.minutosReales : "—") + "</td><td>" + (r.contenidos.length ? pc + " de " + r.contenidos.length : "—") + "</td><td>" + (dec ? esc(dec) : '<span class="ac-muted">Sin evaluar</span>') + "</td></tr>";
                }).join("") + "</tbody></table></div>" : '<p class="ac-muted">Sin ciclos.</p>') + "</section>" +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Objetivos de la temporada</h3></div>' +
            (rep.objetivos.length ? '<ul class="ssl-obj-sum">' + rep.objetivos.map(function (x) {
                var st = S().OBJECTIVE_STATES.filter(function (y) { return y[0] === x.estado; })[0];
                return "<li><strong>" + esc(x.objetivo.nombre) + '</strong> <span class="ssl-pill">' + esc(st ? st[1] : "No evaluado") + "</span>" +
                    (x.historial.length ? '<ol class="ssl-hist">' + x.historial.map(function (h) { var c = plan.ciclos.filter(function (z) { return String(z.id) === String(h.ciclo); })[0]; var hs = S().OBJECTIVE_STATES.filter(function (y) { return y[0] === h.estado; })[0]; return "<li>" + esc(fd(h.fecha)) + (c ? " · " + esc(c.nombre) : "") + ": " + esc(hs ? hs[1] : h.estado) + "</li>"; }).join("") + "</ol>" : '<span class="ac-muted"> · sin evaluaciones de ciclo</span>') + "</li>";
            }).join("") + "</ul>" : '<p class="ac-muted">Sin objetivos cargados.</p>') + "</section>" +
            '<p class="ac-muted">Competencias en el calendario: ' + rep.competencias + (rep.competencias ? " (" + rep.competenciasConResultado + " con resultado cargado)" : "") + " · Evaluaciones programadas: " + rep.evaluacionesProgramadas + ".</p>" +
            playersPanel(plan) +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Cierre de temporada</h3></div>' +
            (cierre ? '<dl class="ssl-review"><div><dt>Fecha de cierre</dt><dd>' + esc(fdy(cierre.fecha)) + "</dd></div></dl>" +
                [["Logros", cierre.logros], ["Pendientes", cierre.pendientes], ["Recomendaciones para la próxima temporada", cierre.recomendaciones], ["Observaciones", cierre.notas]].filter(function (x) { return x[1]; }).map(function (x) { return "<h4 class=\"ssl-sub\">" + esc(x[0]) + '</h4><p class="ssl-pre">' + esc(x[1]) + "</p>"; }).join("") : '<p class="ac-muted">Al cerrar, la temporada queda como «Finalizada» con tus conclusiones y se guarda una versión. Se puede reabrir.</p>') +
            '<div class="ssl-row-actions">' + (plan.estado === "finalizada" ? '<button type="button" class="tb-btn" data-reopen>Reabrir temporada</button>' : '<button type="button" class="tb-btn tb-btn--accent" data-close-season>' + icon("check") + "Cerrar temporada</button>") +
            '<button type="button" class="tb-btn" data-save-tpl>' + icon("copy") + "Guardar como plantilla</button></div></section>";
        body.addEventListener("click", function (e) {
            if (e.target.closest("[data-close-season]")) { closeSeasonModal(plan); return; }
            if (e.target.closest("[data-save-tpl]")) { saveTemplateModal(plan); return; }
            if (e.target.closest("[data-reopen]")) {
                confirmBox("Reabrir temporada", "<p>La temporada vuelve a estar «En curso». Las conclusiones del cierre se conservan.</p>", "Reabrir").then(function (ok) {
                    if (!ok) return;
                    plan.estado = "activa";
                    commit(plan).then(function () { rerender(plan, "balance"); });
                });
            }
        });
    }

    function closeSeasonModal(plan) {
        var c = plan.cierre || {};
        var body = '<form novalidate><p class="ac-muted">Tus conclusiones, con tus palabras. Las cifras del balance se calculan solas; esto no.</p><div class="ssl-wgrid">' +
            field("Logros", '<textarea name="logros" rows="3" maxlength="3000">' + esc(c.logros || "") + "</textarea>", "", "ssl-span2") +
            field("Pendientes", '<textarea name="pendientes" rows="3" maxlength="3000">' + esc(c.pendientes || "") + "</textarea>", "", "ssl-span2") +
            field("Recomendaciones para la próxima temporada", '<textarea name="recomendaciones" rows="3" maxlength="3000">' + esc(c.recomendaciones || "") + "</textarea>", "", "ssl-span2") +
            field("Observaciones", '<textarea name="notas" rows="2" maxlength="3000">' + esc(c.notas || "") + "</textarea>", "", "ssl-span2") + "</div></form>";
        var m = modal({ title: "Cerrar temporada", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Cerrar temporada</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            var np = S().closeSeason(plan, { logros: f.elements.logros.value, pendientes: f.elements.pendientes.value, recomendaciones: f.elements.recomendaciones.value, notas: f.elements.notas.value });
            Object.assign(plan, np);
            m.close("force");
            commit(plan).then(function () { toast("Temporada cerrada. Se guardó una versión."); rerender(plan, "balance"); });
        };
    }

    function saveTemplateModal(plan) {
        var body = '<form novalidate><div class="ssl-wgrid">' +
            field("Nombre de la plantilla *", '<input name="nombre" maxlength="140" value="' + esc("Plantilla · " + plan.nombre) + '">', "", "ssl-span2") +
            field("Descripción", '<textarea name="descripcion" rows="2" maxlength="600"></textarea>', "Para qué tipo de grupo o temporada sirve.", "ssl-span2") +
            '</div><p class="ac-muted">Incluye etapas, ciclos (con foco, contenidos, recursos, progresión y presupuesto), días de entrenamiento y objetivos. No incluye calendario, diagnóstico, evaluaciones, versiones ni entrenamientos.</p><p class="ssl-werr" hidden role="alert"></p></form>';
        var m = modal({ title: "Guardar como plantilla", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar plantilla</button>' });
        m.footer.querySelector("[data-ok]").onclick = function () {
            var f = m.body.querySelector("form");
            if (!f.elements.nombre.value.trim()) { var er = f.querySelector(".ssl-werr"); er.hidden = false; er.textContent = "Poné un nombre."; return; }
            var now = new Date().toISOString();
            var tpl = S().templateFromPlan(plan, { id: Date.now(), nombre: f.elements.nombre.value.trim(), descripcion: f.elements.descripcion.value.trim(), now: now });
            m.close("force");
            setSaveState("saving", "Guardando plantilla…");
            Promise.resolve(host.savePlan(tpl)).then(function (r) {
                r = r || {};
                if (r.local === false || r.sync === "error" || r.sync === "conflict") setSaveState("error", "La plantilla quedó en este dispositivo pero no se pudo guardar en tu cuenta" + (r.error ? " (" + r.error + ")" : "") + ".");
                else setSaveState(r.sync === "remote" ? "ok" : "local", r.sync === "remote" ? "Plantilla guardada en tu cuenta" : "Plantilla guardada en este dispositivo");
                toast("Plantilla guardada. La vas a ver en el inicio de Season Lab.");
            });
        };
    }

    // ------------------------------------------------------------------
    // Fase 4 · Versiones
    // ------------------------------------------------------------------
    function versionsModal(plan) {
        var vs = (plan.versiones || []).slice().reverse();
        var body = '<form class="ssl-vform" novalidate><div class="ssl-wgrid">' + field("Guardar el estado actual como versión", '<input name="nombre" maxlength="120" placeholder="Ej: Antes de reorganizar el segundo semestre">') + '</div><button type="submit" class="tb-btn tb-btn--accent">' + icon("plus") + "Guardar versión</button></form>" +
            '<p class="ac-muted">Se conservan las últimas ' + S().MAX_VERSIONS + '. Restaurar no toca los entrenamientos y antes guarda el estado actual, así que se puede deshacer.</p>' +
            (vs.length ? '<ul class="ssl-versions">' + vs.map(function (v) {
                var d = S().versionDiff(v.datos, plan);
                var bits = [];
                if (d.ciclosAgregados) bits.push(plural(d.ciclosAgregados, "ciclo agregado", "ciclos agregados") + " después");
                if (d.ciclosQuitados) bits.push(plural(d.ciclosQuitados, "ciclo quitado", "ciclos quitados") + " después");
                if (d.ciclosConOtrasFechas) bits.push(plural(d.ciclosConOtrasFechas, "ciclo con otras fechas", "ciclos con otras fechas"));
                if (d.fechas) bits.push("fechas de la temporada distintas");
                return '<li><div><strong>' + esc(v.nombre) + '</strong><span class="ac-muted">' + esc(new Date(v.fecha).toLocaleString("es-AR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (bits.length ? " · " + esc(bits.join(", ")) : " · sin cambios de estructura") + '</span></div><button type="button" class="tb-btn tb-btn--small" data-restore="' + esc(v.id) + '">Restaurar</button></li>';
            }).join("") + "</ul>" : '<p class="ac-muted">Todavía no hay versiones guardadas.</p>');
        var m = modal({ title: "Versiones de la planificación", body: body, size: "lg", footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button>' });
        m.body.querySelector("form").addEventListener("submit", function (e) {
            e.preventDefault();
            var name = e.target.elements.nombre.value.trim() || "Versión del " + fdy(S().todayISO());
            var np = S().snapshot(plan, name);
            Object.assign(plan, np);
            m.close("force");
            commit(plan).then(function () { toast("Versión guardada."); });
        });
        m.body.addEventListener("click", function (e) {
            var b = e.target.closest("[data-restore]");
            if (!b) return;
            var v = (plan.versiones || []).filter(function (x) { return x.id === b.getAttribute("data-restore"); })[0];
            m.close("force");
            confirmBox("Restaurar versión", "<p>La planificación vuelve a «" + esc(v.nombre) + "». El estado actual se guarda antes como versión. Los entrenamientos de Training Lab no cambian; si un ciclo ya no existe, sus entrenamientos siguen vinculados a la temporada por su fecha.</p>", "Restaurar").then(function (ok) {
                if (!ok) return;
                var np = S().restoreVersion(plan, v.id);
                Object.keys(plan).forEach(function (k) { delete plan[k]; });
                Object.assign(plan, S().normalizePlan(np));
                commit(plan).then(function () { toast("Versión restaurada."); rerender(plan, "resumen"); });
            });
        });
    }

    // ------------------------------------------------------------------
    // Descargas (fase 5): documento, planillas CSV y calendario ICS
    // ------------------------------------------------------------------
    function X() { return root.BasketSeasonExport; }
    var DL_PREFS_KEY = "basketLab_seasonExportPrefs";
    function dlPrefs() { try { return JSON.parse(root.localStorage.getItem(DL_PREFS_KEY) || "null") || {}; } catch (e) { return {}; } }
    function saveDlPrefs(p) { try { root.localStorage.setItem(DL_PREFS_KEY, JSON.stringify(p)); } catch (e) { /* solo comodidad */ } }

    /** Descarga un archivo generado en el navegador. Devuelve true si el navegador lo aceptó. */
    function saveFile(name, mime, content) {
        try {
            var blob = new root.Blob([content], { type: mime });
            var url = root.URL.createObjectURL(blob);
            var a = root.document.createElement("a");
            a.href = url;
            a.download = name;
            a.rel = "noopener";
            root.document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { root.URL.revokeObjectURL(url); }, 4000);
            return true;
        } catch (e) {
            return false;
        }
    }
    function openDocument(html) {
        var w = root.open("", "_blank");
        if (!w) { toast("Tu navegador bloqueó la ventana del documento. Permití las ventanas emergentes para este sitio y volvé a intentar."); return false; }
        w.document.open();
        w.document.write(html);
        w.document.close();
        return true;
    }

    function downloadModal(plan, cicloId) {
        if (!X()) { toast("Las descargas no se pudieron cargar. Recargá la página."); return; }
        var c = cicloId ? plan.ciclos.filter(function (x) { return String(x.id) === String(cicloId); })[0] : null;
        var L = S().labels(plan);
        var a = availOf(plan);
        var prefs = dlPrefs();
        var FORMATS = [
            ["documento", c ? "Documento del " + L.ciclo.toLowerCase() : "Documento de la temporada", "Para imprimir o guardar como PDF: estructura, contenidos, fechas y balance."],
            ["calendario", "Calendario (ICS)", "Para Google Calendar, Apple Calendar u Outlook: sesiones con su horario, partidos y otras fechas."],
            ["sesiones", "Planilla de sesiones (CSV)", "Una fila por " + L.sesion.toLowerCase() + ": fecha, hora, " + L.ciclo.toLowerCase() + ", foco y estado. Se abre con Excel o Google Sheets."]
        ];
        if (!c) FORMATS.push(["ciclos", "Planilla de " + L.ciclos.toLowerCase() + " (CSV)", "Una fila por " + L.ciclo.toLowerCase() + ": fechas, sesiones, foco, contenidos y planificado vs realizado."]);
        var state = { formato: FORMATS.some(function (f) { return f[0] === prefs.formato; }) ? prefs.formato : "documento" };
        var m = modal({
            title: c ? "Descargar «" + c.nombre + "»" : "Descargar temporada",
            body: '<form class="trl-newform trl-dl ssl-dl" novalidate><fieldset class="trl-paths"><legend>Formato</legend>' +
                FORMATS.map(function (f) { return '<label class="trl-path"><input type="radio" name="formato" value="' + f[0] + '"' + (state.formato === f[0] ? " checked" : "") + "><span><strong>" + esc(f[1]) + "</strong><small>" + esc(f[2]) + "</small></span></label>"; }).join("") +
                '</fieldset><div class="ssl-dl-opts"></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn" data-dl-preview>' + icon("eye") + 'Vista previa</button><button type="button" class="tb-btn tb-btn--accent" data-ok>' + icon("download") + "Descargar</button>",
            className: "trl-modal",
            initialFocus: 'input[name="formato"]:checked'
        });
        var form = m.el.querySelector("form");
        var optsEl = form.querySelector(".ssl-dl-opts");
        var prevBtn = m.footer.querySelector("[data-dl-preview]");
        function checks(list) {
            return '<fieldset class="trl-dl-opts"><legend>Incluir</legend><div class="trl-dl-list">' + list.map(function (x) {
                return '<label class="trl-check"><input type="checkbox" name="' + x[0] + '"' + (x[2] ? " checked" : "") + "><span><strong>" + esc(x[1]) + "</strong>" + (x[3] ? "<small>" + esc(x[3]) + "</small>" : "") + "</span></label>";
            }).join("") + "</div></fieldset>";
        }
        function readChecks() { var o = {}; optsEl.querySelectorAll("input[type=checkbox]").forEach(function (i) { o[i.name] = i.checked; }); return o; }
        function icsOpts() {
            var o = readChecks();
            return { sesiones: !!o.ics_sesiones, competencias: !!o.ics_competencias, otros: !!o.ics_otros, desde: o.ics_desde ? S().todayISO() : null, ciclo: c ? c.id : null, deps: deps(), nombre: c ? plan.nombre + " · " + c.nombre : plan.nombre };
        }
        function icsCount() {
            var el = optsEl.querySelector("[data-ics-count]");
            if (!el) return;
            var r = X().toIcs(plan, a, host.trainings(), icsOpts());
            el.textContent = r.sesiones + r.eventos ? "Se van a exportar " + plural(r.sesiones, "sesión", "sesiones") + " y " + plural(r.eventos, "fecha más", "fechas más") + " (partidos, evaluaciones u otras)." : "Con estas opciones no hay nada para exportar.";
        }
        function draw() {
            prevBtn.hidden = state.formato !== "documento";
            if (!a.ok && state.formato !== "documento") { optsEl.innerHTML = '<p class="ssl-dl-warn">' + esc(a.error || "Completá las fechas y los días de entrenamiento para calcular las sesiones.") + "</p>"; return; }
            if (state.formato === "documento") {
                var saved = X().docOptions(prefs.doc);
                var keys = c ? ["detalle", "fechas", "sesiones", "balance"] : Object.keys(X().DOC_OPTIONS);
                optsEl.innerHTML = checks(keys.map(function (k) { return [k, k === "detalle" && c ? "Foco, contenidos, progresión y semanas" : X().DOC_OPTIONS[k], saved[k]]; })) +
                    '<p class="ac-muted trl-dl-note">Se abre el documento y el diálogo de impresión: en «Destino» elegí <strong>Guardar como PDF</strong>. No incluye datos de jugadores ni el diagnóstico del equipo.</p>';
            } else if (state.formato === "calendario") {
                var ip = prefs.ics || {};
                optsEl.innerHTML = checks([
                    ["ics_sesiones", L.sesiones, ip.sesiones !== false, "Cada espacio disponible con su horario. Los cancelados no se exportan."],
                    ["ics_competencias", "Partidos, torneos y evaluaciones", ip.competencias !== false],
                    ["ics_otros", "Recesos, feriados, viajes y otras fechas", ip.otros !== false],
                    ["ics_desde", "Solo desde hoy", !!ip.desde]
                ]) + '<p class="ac-muted" data-ics-count aria-live="polite"></p><p class="ac-muted trl-dl-note">Si volvés a importar el archivo después de cambiar la planificación, los calendarios que lo admiten actualizan las mismas sesiones en lugar de duplicarlas.</p>';
                icsCount();
            } else {
                var n = state.formato === "sesiones" ? X().sessionRows(plan, a, [], { ciclo: c ? c.id : null }).length : plan.ciclos.length;
                optsEl.innerHTML = '<p class="ac-muted">' + esc(plural(n, "fila", "filas")) + ". Separada por punto y coma, como la abre Excel en español; en Google Sheets se importa sola.</p>";
            }
        }
        draw();
        form.addEventListener("change", function (e) {
            if (e.target.name === "formato") { state.formato = e.target.value; draw(); return; }
            if (state.formato === "calendario") icsCount();
        });
        function run(preview) {
            var name = c ? plan.nombre + " " + c.nombre : plan.nombre;
            var trainings = host.trainings();
            var common = { deps: deps(), TL: host.TL, ciclo: c ? c.id : null };
            var ok = false;
            prefs.formato = state.formato;
            if (state.formato === "documento") {
                prefs.doc = Object.assign({}, prefs.doc || {}, readChecks());
                saveDlPrefs(prefs);
                var html = X().documentHtml(plan, a, trainings, Object.assign({ incluir: prefs.doc, preview: !!preview, coach: host.coach ? host.coach() : "" }, common));
                if (!preview) m.close("ok");
                openDocument(html);
                return;
            }
            if (state.formato === "calendario") {
                var io = icsOpts();
                prefs.ics = { sesiones: io.sesiones, competencias: io.competencias, otros: io.otros, desde: !!io.desde };
                saveDlPrefs(prefs);
                var r = X().toIcs(plan, a, trainings, io);
                if (!r.sesiones && !r.eventos) { toast("Con estas opciones no hay nada para exportar."); return; }
                ok = saveFile(X().fileName(name, "ics"), "text/calendar;charset=utf-8", r.ics);
            } else if (state.formato === "sesiones") {
                saveDlPrefs(prefs);
                ok = saveFile(X().fileName(name + " sesiones", "csv"), "text/csv;charset=utf-8", X().sessionsCsv(plan, a, trainings, common));
            } else {
                saveDlPrefs(prefs);
                ok = saveFile(X().fileName(name + " ciclos", "csv"), "text/csv;charset=utf-8", X().cyclesCsv(plan, a, trainings, common));
            }
            m.close("ok");
            toast(ok ? "Archivo descargado." : "Este navegador no permitió la descarga. Probá con otro navegador.");
        }
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { run(false); });
        prevBtn.addEventListener("click", function () { run(true); });
        form.addEventListener("submit", function (e) { e.preventDefault(); run(false); });
    }

    root.BasketSeasonLab = { render: render };
})(typeof window !== "undefined" ? window : this);
