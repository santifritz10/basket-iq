/*
 * Basket Lab · Training Lab — interfaz del planificador (window.BasketTrainingLab)
 *
 * Es el planificador de siempre, renovado: mismos entrenamientos, mismo blob de datos, misma
 * incorporación desde la Academia y el mismo documento para descargar. Las reglas viven en js/training-lab-core.js.
 *
 * Pantallas (navegación interna, sin sumar entradas al menú global):
 *   inicio            centro de organización (indicadores reales, próximos, accesos)
 *   lista             Mis entrenamientos (buscar, filtrar, ordenar, duplicar, archivar, borrar)
 *   editor:<id>       constructor por bloques: biblioteca · sesión · inspector
 *
 * Reutiliza: BasketExercises (catálogo canónico, compatibilidad, buildBlock), BasketExerciseFicha
 * (la ficha de siempre dentro del inspector), BasketAcademy.mountViewer (pizarra y simulación),
 * BasketModal (diálogos). No hay otra biblioteca, otra pizarra ni otro modelo de datos.
 *
 * host (main.js) = {
 *   list(), get(id), saveLocal(t) -> { ok, training }, syncRemote(t, baseUpdatedAt) -> Promise<{ sync, error, remote, training }>,
 *   saveCopy(t), deleteTraining(id) -> Promise, flushNow(),
 *   articles(), isFavorite(key), setFavorite(key, on), renderBoardThumb(article, boardId),
 *   categories(), ciclos(), plays(), print(training, { preview }), openExercisePage(key), openLibraryPage(opts),
 *   openAssistant(), navigate(route), online()
 * }
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketTrainingLab = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    function C() { return root.BasketTrainingLabCore; }
    function Ex() { return root.BasketExercises; }
    function Modal() { return root.BasketModal; }

    function esc(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function asList(v) { return Array.isArray(v) ? v : v == null || v === "" ? [] : [v]; }
    function lines(v) { return String(v || "").split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); }
    function today() { return C().localKey(new Date()); }

    var ICON_PATHS = {
        plus: '<path d="M12 5v14M5 12h14"/>',
        grip: '<circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>',
        dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
        chevron: '<path d="M6 9l6 6 6-6"/>',
        back: '<path d="M15 18l-6-6 6-6"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 010 6M21 20c0-2.6-1.6-4.8-4-5.6"/>',
        board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h4M17 12h4"/><circle cx="12" cy="12" r="2.5"/>',
        warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
        check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
        x: '<path d="M6 6l12 12M18 6L6 18"/>',
        copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
        up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
        down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
        file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
        eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
        note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8 9h8M8 13h5"/>',
        drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>',
        spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
        list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
        grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
        archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
        panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
        save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
        layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
        prev: '<path d="M15 5l-7 7 7 7"/>',
        next: '<path d="M9 5l7 7-7 7"/>',
        history: '<path d="M3 12a9 9 0 103-6.7"/><path d="M3 4v5h5M12 8v4l3 2"/>',
        download: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
        play: '<path d="M7 4.5v15l13-7.5z"/>',
        chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
        offline: '<path d="M12 4v10"/><path d="M8 10l4 4 4-4"/><path d="M4 18h16"/><path d="M3 3l18 18"/>',
        pause: '<path d="M8 5v14M16 5v14"/>'
    };
    function icon(name, cls) {
        return '<svg class="trl-ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICON_PATHS[name] || "") + "</svg>";
    }

    function statusPill(estado) {
        var label = C().statusLabel(estado);
        return '<span class="trl-status trl-status--' + esc(estado || "none") + '">' + esc(label) + "</span>";
    }

    function fmtDate(t, long) {
        var d = C().parseLocalDate(t && t.fecha);
        if (!d) return "Sin fecha";
        var opts = long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" };
        var s = d.toLocaleDateString("es-AR", opts);
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // ------------------------------------------------------------------
    // Estado del módulo
    // ------------------------------------------------------------------
    var host = null;
    var container = null;
    var ed = null; // editor abierto
    var catalogCache = null;
    var listState = { filters: { periodo: "" }, view: "cards", shown: 24 };
    var ACTIVE_KEY = "basketLab_trainingLab_active";

    function catalog() {
        if (catalogCache && catalogCache.articles === host.articles()) return catalogCache;
        var arts = host.articles();
        var items = Ex() ? Ex().collect(arts) : [];
        var deps = { fund: root.BasketFundCatalog, tactical: root.BasketTacticalCatalog, physical: root.BasketPhysical };
        var index = C().buildIndex(items, deps);
        var byKey = {};
        items.forEach(function (it, i) { byKey[it.key] = { item: it, row: index[i] }; });
        catalogCache = { articles: arts, items: items, index: index, byKey: byKey, areas: C().libraryAreas(index, deps), facets: Ex() ? Ex().facetValues(items) : { materiales: [] } };
        return catalogCache;
    }

    function itemForBlock(b) {
        var r = b && b.academy_ref;
        if (!r) return null;
        var key = r.exercise_key || (r.article_id + ":" + r.exercise_id);
        var hit = catalog().byKey[key];
        return hit ? hit.item : null;
    }
    function topicOfBlock(b) {
        var r = b && b.academy_ref;
        if (!r) return null;
        var key = r.exercise_key || (r.article_id + ":" + r.exercise_id);
        var hit = catalog().byKey[key];
        return hit ? hit.row.topic : null;
    }

    function setActive(id) {
        try { if (id == null) root.sessionStorage.removeItem(ACTIVE_KEY); else root.sessionStorage.setItem(ACTIVE_KEY, String(id)); } catch (e) { /* sin almacenamiento de sesión */ }
    }
    function activeTrainingId() {
        try { return root.sessionStorage.getItem(ACTIVE_KEY); } catch (e) { return null; }
    }

    // ------------------------------------------------------------------
    // Miniaturas livianas: se dibujan solo cuando entran en pantalla
    // ------------------------------------------------------------------
    var thumbObserver = null;
    function thumbHtml(articleId, boardId, cls) {
        if (!articleId || !boardId) return '<span class="trl-thumb trl-thumb--empty ' + (cls || "") + '" aria-hidden="true">' + icon("board") + "</span>";
        return '<img class="trl-thumb ' + (cls || "") + '" alt="" width="84" height="45" data-thumb="' + esc(articleId) + "|" + esc(boardId) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">';
    }
    function fillThumb(img) {
        var parts = String(img.getAttribute("data-thumb") || "").split("|");
        img.removeAttribute("data-thumb");
        var art = (host.articles() || []).filter(function (a) { return a.id === parts[0]; })[0];
        if (!art) return;
        try {
            var src = host.renderBoardThumb(art, parts[1]);
            if (src) img.src = src;
        } catch (e) { /* sin miniatura */ }
    }
    function observeThumbs(scope) {
        var imgs = (scope || container).querySelectorAll("img[data-thumb]");
        if (!imgs.length) return;
        if (!root.IntersectionObserver) { Array.prototype.forEach.call(imgs, fillThumb); return; }
        if (!thumbObserver) {
            thumbObserver = new root.IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (!en.isIntersecting) return;
                    thumbObserver.unobserve(en.target);
                    fillThumb(en.target);
                });
            }, { rootMargin: "200px" });
        }
        Array.prototype.forEach.call(imgs, function (img) { thumbObserver.observe(img); });
    }

    // ------------------------------------------------------------------
    // Avisos breves (con deshacer)
    // ------------------------------------------------------------------
    var toastTimer = null;
    function toast(msg, action) {
        var el = root.document.getElementById("trl-toast");
        if (!el) {
            el = root.document.createElement("div");
            el.id = "trl-toast";
            el.className = "trl-toast";
            el.setAttribute("role", "status");
            el.setAttribute("aria-live", "polite");
            root.document.body.appendChild(el);
        }
        el.innerHTML = "<span>" + esc(msg) + "</span>" + (action ? '<button type="button" class="trl-toast-btn">' + esc(action.label) + "</button>" : "") +
            '<button type="button" class="trl-toast-x" aria-label="Cerrar aviso">' + icon("x") + "</button>";
        el.classList.add("is-on");
        if (action) el.querySelector(".trl-toast-btn").onclick = function () { el.classList.remove("is-on"); action.run(); };
        el.querySelector(".trl-toast-x").onclick = function () { el.classList.remove("is-on"); };
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove("is-on"); }, action ? 7000 : 3500);
    }

    // ------------------------------------------------------------------
    // Navegación interna
    // ------------------------------------------------------------------
    function subnav(current) {
        var tabs = [["inicio", "Inicio", "planificacion"], ["calendario", "Calendario", "trlab_calendario"], ["lista", "Mis entrenamientos", "trlab_lista"], ["plantillas", "Plantillas", "trlab_plantillas"], ["historial", "Historial", "trlab_historial"]];
        return '<nav class="trl-subnav" aria-label="Training Lab">' + tabs.map(function (t) {
            return '<button type="button" class="trl-subnav-btn' + (t[0] === current ? " is-active" : "") + '"' + (t[0] === current ? ' aria-current="page"' : "") + ' data-nav="' + t[2] + '">' + esc(t[1]) + "</button>";
        }).join("") +
            '<button type="button" class="trl-subnav-btn" data-lib-page>Biblioteca</button>' +
            "</nav>";
    }

    function render(target, route, h) {
        route = String(route || "inicio");
        // Se cierra (y guarda) el editor anterior con su propio almacenamiento antes de cambiar de host.
        if (ed && (route.indexOf("editor:") !== 0 || (h.mode || "training") !== ed.mode || route.slice(7) !== String(ed.t.id))) closeEditor();
        stopCourt();
        host = h;
        container = target;
        if (route.indexOf("editor:") === 0) return renderEditor(route.slice(7));
        if (route.indexOf("cancha:") === 0) return renderCourt(route.slice(7));
        if (route.indexOf("analisis:") === 0) return renderAnalysis(route.slice(9));
        if (route === "lista") return renderList();
        if (route === "calendario") return renderCalendar();
        if (route === "plantillas") return renderTemplates();
        if (route === "historial") return renderHistory();
        return renderHome();
    }

    function isTplMode() { return !!host && host.mode === "template"; }

    function bindCommon(scope) {
        scope.addEventListener("click", function (e) {
            var n = e.target.closest("[data-nav]");
            if (n) { host.navigate(n.getAttribute("data-nav")); return; }
            if (e.target.closest("[data-lib-page]")) { host.openLibraryPage({}); return; }
            if (e.target.closest("[data-new]")) { openNewModal({}); return; }
            if (e.target.closest("[data-ai-new]")) { openAssistantModal(null); return; }
            var o = e.target.closest("[data-open]");
            if (o && !e.target.closest("[data-act]")) { host.navigate("trlab_editor__" + o.getAttribute("data-open")); }
        });
    }

    // ------------------------------------------------------------------
    // Inicio
    // ------------------------------------------------------------------
    function trainingCard(t, compact) {
        var o = t.objetivos || {};
        var n = C().exerciseCount(t);
        var min = C().totalMinutes(t);
        var target = Number(t.duracion_objetivo) || 0;
        return '<article class="trl-tcard' + (compact ? " trl-tcard--row" : "") + '" data-open="' + esc(t.id) + '">' +
            '<div class="trl-tcard-date"><span>' + esc(fmtDate(t)) + "</span>" + (t.hora ? "<strong>" + esc(t.hora) + "</strong>" : "") + "</div>" +
            '<div class="trl-tcard-main">' +
            '<h3><a href="#" class="trl-card-link" data-open="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento sin nombre") + "</a></h3>" +
            '<p class="trl-tcard-meta">' + esc(t.categoria || "Sin categoría") + " · " + min + (target ? " / " + target : "") + " min · " + n + (n === 1 ? " ejercicio" : " ejercicios") + "</p>" +
            (o.principal ? '<p class="trl-tcard-obj">' + esc(o.principal) + "</p>" : "") +
            "</div>" +
            '<div class="trl-tcard-side">' + statusPill(t.estado) + "</div>" +
            "</article>";
    }

    /** Tarjeta de "Mis entrenamientos": toda la tarjeta abre el editor; las acciones van en un menú. */
    function listCard(t, rows) {
        var o = t.objetivos || {};
        var n = C().exerciseCount(t);
        var min = C().totalMinutes(t);
        var target = Number(t.duracion_objetivo) || 0;
        var d = C().parseLocalDate(t.fecha);
        var name = t.nombre || "Entrenamiento sin nombre";
        var cal = d
            ? '<div class="trl-lc-cal"><span>' + esc(d.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "")) + "</span><strong>" + d.getDate() + "</strong><span>" + esc(d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "")) + "</span></div>"
            : '<div class="trl-lc-cal trl-lc-cal--none"><span>Sin</span><strong>–</strong><span>fecha</span></div>';
        var bar = "";
        if (min > 0) {
            var tl = C().timeline(t);
            bar = '<div class="trl-lc-bar" aria-hidden="true">' + tl.sections.filter(function (x) { return x.minutes > 0; }).map(function (x) {
                return '<span style="flex:' + x.minutes + ";background:" + C().colorHex(x.section.color) + '"></span>';
            }).join("") + (target > min ? '<span class="trl-lc-bar-rest" style="flex:' + (target - min) + '"></span>' : "") + "</div>";
        }
        var meta = [t.categoria ? '<span class="trl-lc-cat">' + esc(t.categoria) + "</span>" : ""];
        if (n || min) {
            meta.push("<span>" + min + (target ? " / " + target : "") + " min</span>", "<span>" + n + (n === 1 ? " ejercicio" : " ejercicios") + "</span>");
        } else {
            meta.push('<span class="trl-lc-empty">Sin actividades todavía</span>');
        }
        return '<article class="trl-lcard' + (rows ? " trl-lcard--row" : "") + (C().isArchived(t) ? " is-archived" : "") + '" data-open="' + esc(t.id) + '">' +
            '<div class="trl-lc-when">' + cal + (t.hora ? '<span class="trl-lc-time">' + esc(t.hora) + "</span>" : "") + "</div>" +
            '<div class="trl-lc-body">' +
            '<h3><a href="#" class="trl-card-link" data-open="' + esc(t.id) + '">' + esc(name) + "</a></h3>" +
            '<p class="trl-lc-meta">' + meta.filter(Boolean).join("") + "</p>" +
            (o.principal ? '<p class="trl-lc-obj">' + esc(o.principal) + "</p>" : "") +
            '<div class="trl-lc-foot">' + (bar || '<span class="trl-lc-bar-gap"></span>') +
            '<div class="trl-lc-side">' + (t.estado ? statusPill(t.estado) : "") + (C().isArchived(t) ? '<span class="trl-status">Archivado</span>' : "") + "</div>" +
            "</div></div>" +
            '<button type="button" class="trl-icon-btn trl-lc-menu" data-act="menu" data-id="' + esc(t.id) + '" aria-haspopup="menu" aria-label="Acciones para «' + esc(name) + '»">' + icon("dots") + "</button>" +
            "</article>";
    }

    function renderHome() {
        var list = host.list();
        var st = C().homeStats(list, new Date());
        var upcoming = C().upcomingList(list, new Date(), 6);
        var recent = C().recentList(list, 4);
        var next = st.next;
        var kpis = [
            ["Esta semana", st.week ? String(st.week) : "0", st.week === 1 ? "entrenamiento" : "entrenamientos"],
            ["Minutos planificados", String(st.weekMinutes), "esta semana"],
            ["Equipos activos", String(st.teams.length), st.teams.length ? st.teams.slice(0, 3).join(" · ") + (st.teams.length > 3 ? "…" : "") : "en los últimos 30 días"],
            ["Borradores", String(st.drafts), "por completar"]
        ];
        container.innerHTML =
            '<section class="trl trl-home">' +
            '<header class="trl-hero">' +
            '<div class="trl-hero-art" aria-hidden="true">' + heroArt() + "</div>" +
            '<div class="trl-hero-text">' +
            '<p class="trl-kicker">Basket Lab · Planificación de entrenamientos</p>' +
            "<h2>Training Lab</h2>" +
            '<p class="trl-lead">Planificá, organizá y desarrollá tus sesiones de entrenamiento.</p>' +
            '<p class="trl-quote">Cada entrenamiento tiene un propósito.</p>' +
            '<div class="trl-hero-actions"><button type="button" class="tb-btn tb-btn--accent trl-btn-lg" data-new>' + icon("plus") + "Nuevo entrenamiento</button>" +
            (host.api ? '<button type="button" class="tb-btn trl-btn-lg" data-ai-new>' + icon("spark") + "Pedir propuesta al asistente</button>" : "") +
            '<button type="button" class="tb-btn trl-btn-lg" data-nav="trlab_calendario">' + icon("calendar") + "Ver calendario</button></div>" +
            "</div></header>" +
            subnav("inicio") +
            '<div class="trl-kpis">' + kpis.map(function (k) {
                return '<div class="trl-kpi"><span class="trl-kpi-label">' + esc(k[0]) + '</span><strong class="trl-kpi-value">' + esc(k[1]) + '</strong><span class="trl-kpi-sub">' + esc(k[2]) + "</span></div>";
            }).join("") +
            '<div class="trl-kpi trl-kpi--next">' + (next
                ? '<span class="trl-kpi-label">Próximo entrenamiento</span><button type="button" class="trl-kpi-next" data-open="' + esc(next.id) + '"><strong>' + esc(next.nombre || "Sin nombre") + "</strong><span>" + esc(fmtDate(next, true)) + (next.hora ? " · " + esc(next.hora) : "") + (next.categoria ? " · " + esc(next.categoria) : "") + "</span></button>"
                : '<span class="trl-kpi-label">Próximo entrenamiento</span><span class="trl-kpi-sub">No hay entrenamientos con fecha próxima.</span>') +
            "</div></div>" +
            '<div class="trl-home-grid">' +
            '<section class="trl-panel"><div class="trl-panel-head"><h3>Próximos entrenamientos</h3><button type="button" class="trl-link" data-nav="trlab_lista">Ver todos</button></div>' +
            (upcoming.length ? '<div class="trl-tlist">' + upcoming.map(function (t) { return trainingCard(t); }).join("") + "</div>"
                : '<div class="trl-empty"><p><strong>No tenés entrenamientos con fecha próxima.</strong></p><p>Creá una sesión con fecha para verla acá. Los entrenamientos sin fecha están en «Mis entrenamientos».</p><button type="button" class="tb-btn tb-btn--accent" data-new>' + icon("plus") + "Nuevo entrenamiento</button></div>") +
            "</section>" +
            '<aside class="trl-panel trl-quick"><h3>Accesos rápidos</h3>' +
            '<button type="button" class="trl-quick-btn" data-lib-page>' + icon("book") + "<span><strong>Biblioteca de ejercicios</strong><small>" + catalog().items.length + " ejercicios de Fundamentos y Tactical Lab</small></span></button>" +
            '<button type="button" class="trl-quick-btn" data-fav-page>' + icon("star") + "<span><strong>Ejercicios favoritos</strong><small>Los que guardaste con ☆</small></span></button>" +
            '<button type="button" class="trl-quick-btn" data-nav="trlab_lista">' + icon("list") + "<span><strong>Mis entrenamientos</strong><small>" + st.total + " guardados</small></span></button>" +
            '<button type="button" class="trl-quick-btn" data-nav="trlab_plantillas">' + icon("layers") + "<span><strong>Mis plantillas</strong><small>" + (host.templates ? host.templates().length : 0) + " guardadas</small></span></button>" +
            '<button type="button" class="trl-quick-btn" data-assistant>' + icon("spark") + "<span><strong>Asistente de Basket Lab</strong><small>Consultas sobre la planificación (no modifica tus sesiones)</small></span></button>" +
            (recent.length ? '<h4 class="trl-quick-sub">Editados recientemente</h4>' + recent.map(function (t) {
                return '<button type="button" class="trl-recent" data-open="' + esc(t.id) + '"><strong>' + esc(t.nombre || "Sin nombre") + "</strong><span>" + esc(t.categoria || "Sin categoría") + " · " + esc(fmtDate(t)) + "</span></button>";
            }).join("") : "") +
            "</aside></div></section>";
        var sec = container.querySelector(".trl-home");
        bindCommon(sec);
        sec.addEventListener("click", function (e) {
            if (e.target.closest("[data-fav-page]")) host.openLibraryPage({ favoritos: true });
            if (e.target.closest("[data-assistant]")) host.openAssistant();
            if (e.target.closest(".trl-card-link")) e.preventDefault();
        });
    }

    /** Composición gráfica de portada (cancha, bloques y cronología). Se reemplaza por la foto cuando exista. */
    function heroArt() {
        var photo = host && host.heroImage ? host.heroImage() : null;
        if (photo) return '<img src="' + esc(photo) + '" alt="" class="trl-hero-photo">';
        return '<svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" class="trl-hero-svg">' +
            '<defs><radialGradient id="trlg" cx="78%" cy="30%" r="70%"><stop offset="0" stop-color="#ff8b2b" stop-opacity=".38"/><stop offset=".55" stop-color="#ff8b2b" stop-opacity=".06"/><stop offset="1" stop-color="#0e1524" stop-opacity="0"/></radialGradient></defs>' +
            '<rect width="600" height="260" fill="url(#trlg)"/>' +
            '<g fill="none" stroke="#ffb067" stroke-opacity=".22" stroke-width="2"><rect x="330" y="20" width="250" height="220" rx="6"/><path d="M455 20v220"/><circle cx="455" cy="130" r="34"/><path d="M330 75h58a55 55 0 010 110h-58"/><path d="M580 75h-58a55 55 0 000 110h58"/></g>' +
            '<g opacity=".9"><rect x="350" y="200" width="44" height="10" rx="5" fill="#f5c542" fill-opacity=".7"/><rect x="398" y="200" width="70" height="10" rx="5" fill="#ff8b2b" fill-opacity=".8"/><rect x="472" y="200" width="56" height="10" rx="5" fill="#4f8cff" fill-opacity=".7"/><rect x="532" y="200" width="30" height="10" rx="5" fill="#34c38f" fill-opacity=".7"/></g>' +
            '<g fill="#e8eefb" fill-opacity=".85"><circle cx="410" cy="110" r="7"/><circle cx="470" cy="80" r="7"/><circle cx="500" cy="150" r="7"/></g>' +
            '<g fill="none" stroke="#ff8b2b" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 7"><path d="M410 110C430 90 450 84 470 80"/><path d="M470 80c22 18 30 44 30 70"/></g>' +
            "</svg>";
    }

    // ------------------------------------------------------------------
    // Mis entrenamientos
    // ------------------------------------------------------------------
    function renderList() {
        var list = host.list();
        var f = listState.filters;
        var cats = C().categoriesOf(list, []);
        var topics = {};
        list.forEach(function (t) { C().trainingTopics(t, topicOfBlock).forEach(function (x) { topics[x] = true; }); });
        var opt = function (v, label, sel) { return '<option value="' + esc(v) + '"' + (sel === v ? " selected" : "") + ">" + esc(label) + "</option>"; };
        container.innerHTML =
            '<section class="trl trl-listv">' +
            '<header class="trl-pagehead"><div><p class="trl-kicker">Training Lab</p><h2>Mis entrenamientos</h2></div>' +
            '<button type="button" class="tb-btn tb-btn--accent" data-new>' + icon("plus") + "Nuevo entrenamiento</button></header>" +
            subnav("lista") +
            '<form class="trl-filters" role="search" aria-label="Buscar y filtrar entrenamientos">' +
            '<label class="trl-f trl-f--q"><span class="trl-sr">Buscar</span>' + icon("search") + '<input type="search" name="q" placeholder="Buscar por nombre, objetivo o ejercicio" value="' + esc(f.q || "") + '"></label>' +
            '<label class="trl-f"><span>Período</span><select name="periodo">' + opt("", "Todos", f.periodo) + opt("proximos", "Próximos", f.periodo) + opt("pasados", "Anteriores", f.periodo) + opt("sin_fecha", "Sin fecha", f.periodo) + opt("archivados", "Archivados", f.periodo) + "</select></label>" +
            '<label class="trl-f"><span>Equipo o categoría</span><select name="categoria">' + opt("", "Todas", f.categoria) + cats.map(function (c) { return opt(c, c, f.categoria); }).join("") + "</select></label>" +
            '<label class="trl-f"><span>Estado</span><select name="estado">' + opt("", "Todos", f.estado) + C().STATUSES.map(function (s) { return opt(s[0], s[1], f.estado); }).join("") + opt("sin", "Sin estado (anteriores)", f.estado) + "</select></label>" +
            (Object.keys(topics).length ? '<label class="trl-f"><span>Contenido trabajado</span><select name="tema">' + opt("", "Todos", f.tema) + Object.keys(topics).sort().map(function (x) { return opt(x, x, f.tema); }).join("") + "</select></label>" : "") +
            '<label class="trl-f"><span>Ordenar</span><select name="sort">' + opt("fecha_desc", "Fecha (recientes primero)", f.sort) + opt("fecha_asc", "Fecha (antiguos primero)", f.sort) + opt("actualizado", "Última edición", f.sort) + opt("nombre", "Nombre", f.sort) + "</select></label>" +
            '<div class="trl-viewtoggle" role="group" aria-label="Vista"><button type="button" class="trl-icon-btn' + (listState.view === "cards" ? " is-on" : "") + '" data-view="cards" aria-pressed="' + (listState.view === "cards") + '" aria-label="Tarjetas">' + icon("grid") + '</button><button type="button" class="trl-icon-btn' + (listState.view === "rows" ? " is-on" : "") + '" data-view="rows" aria-pressed="' + (listState.view === "rows") + '" aria-label="Lista compacta">' + icon("list") + "</button></div>" +
            "</form>" +
            '<p class="trl-count" aria-live="polite"></p>' +
            '<div class="trl-results"></div>' +
            "</section>";
        var sec = container.querySelector(".trl-listv");
        var form = sec.querySelector(".trl-filters");
        bindCommon(sec);
        function read() {
            var fd = new FormData(form);
            listState.filters = { q: fd.get("q") || "", periodo: fd.get("periodo") || "", categoria: fd.get("categoria") || "", estado: fd.get("estado") || "", tema: fd.get("tema") || "", sort: fd.get("sort") || "fecha_desc" };
            listState.shown = 24;
        }
        function draw() {
            var all = host.list();
            var shown = C().filterTrainings(all, listState.filters, { today: new Date(), topicOf: topicOfBlock });
            sec.querySelector(".trl-count").textContent = shown.length + (shown.length === 1 ? " entrenamiento" : " entrenamientos");
            var page = shown.slice(0, listState.shown);
            var res = sec.querySelector(".trl-results");
            if (!all.length) {
                res.innerHTML = '<div class="trl-empty"><p><strong>Todavía no creaste entrenamientos.</strong></p><p>Empezá desde cero o desde la biblioteca de ejercicios de la Academia.</p><button type="button" class="tb-btn tb-btn--accent" data-new>' + icon("plus") + "Nuevo entrenamiento</button></div>";
                return;
            }
            if (!shown.length) {
                res.innerHTML = '<div class="trl-empty"><p>Ningún entrenamiento coincide con esos filtros.</p><button type="button" class="tb-btn" data-clear>Quitar filtros</button></div>';
                return;
            }
            res.innerHTML = '<div class="trl-tgrid' + (listState.view === "rows" ? " trl-tgrid--rows" : "") + '">' + page.map(function (t) {
                return listCard(t, listState.view === "rows");
            }).join("") + "</div>" +
                (shown.length > page.length ? '<div class="trl-more"><button type="button" class="tb-btn" data-more>Mostrar más (' + (shown.length - page.length) + ")</button></div>" : "");
        }
        form.addEventListener("input", function () { read(); draw(); });
        // El buscador ya se aplica con "input"; su "change" llega al perder el foco y
        // redibujar ahí haría que se pierda el clic que lo provocó.
        form.addEventListener("change", function (e) { if (e.target.name === "q") return; read(); draw(); });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        sec.addEventListener("click", function (e) {
            if (e.target.closest(".trl-card-link")) e.preventDefault();
            var v = e.target.closest("[data-view]");
            if (v) { listState.view = v.getAttribute("data-view"); renderList(); return; }
            if (e.target.closest("[data-more]")) { listState.shown += 24; draw(); return; }
            if (e.target.closest("[data-clear]")) { listState.filters = { periodo: "" }; renderList(); return; }
            var a = e.target.closest("[data-act]");
            if (!a) return;
            var t = host.get(a.getAttribute("data-id"));
            if (!t) return;
            var act = a.getAttribute("data-act");
            if (act === "menu") {
                var arch = C().isArchived(t);
                popMenu(a, [["open", "Abrir", "note"], ["court", "Modo cancha", "play"], ["analysis", "Análisis", "chart"], ["offline", "Copia sin conexión", "offline"], ["eval", t.evaluacion ? "Editar evaluación" : "Evaluar sesión", "check"], ["preview", "Vista previa", "eye"], ["pdf", "Descargar", "download"], ["dup", "Duplicar", "copy"], ["dupdate", "Duplicar en otra fecha", "calendar"], ["tpl", "Guardar como plantilla", "layers"], ["archive", arch ? "Desarchivar" : "Archivar", "archive"], ["delete", "Eliminar", "trash", true]], function (m) {
                    if (m === "open") host.navigate("trlab_editor__" + t.id);
                    else if (m === "court") host.navigate("trlab_cancha__" + t.id);
                    else if (m === "analysis") host.navigate("trlab_analisis__" + t.id);
                    else if (m === "offline") downloadOffline(t);
                    else if (m === "eval") openEvaluationModal(t, function () { draw(); });
                    else if (m === "preview") previewTraining(t);
                    else if (m === "dupdate") duplicateToDate(t);
                    else if (m === "tpl") saveAsTemplate(t);
                    else runAct(m, t);
                });
                return;
            }
            runAct(act, t);
        });
        function runAct(act, t) {
            if (act === "pdf") openDownloadModal(t);
            else if (act === "dup") duplicate(t);
            else if (act === "archive") {
                var copy = C().clone(t);
                if (C().isArchived(copy)) delete copy.archivado_at; else copy.archivado_at = new Date().toISOString();
                host.saveLocal(copy);
                host.syncRemote(copy, t.updated_at || null);
                toast(C().isArchived(copy) ? "Entrenamiento archivado. Lo encontrás en Período › Archivados." : "Entrenamiento desarchivado.");
                draw();
            } else if (act === "delete") confirmDelete(t, draw);
        }
        draw();
    }

    // ------------------------------------------------------------------
    // Calendario (semana, mes y agenda)
    // ------------------------------------------------------------------
    var calState = { view: "mes", cursor: null, categoria: "", estado: "" };
    var WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

    function monthLabel(key) {
        var d = C().parseLocalDate(key);
        var s = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function dayLabel(key, long) {
        var d = C().parseLocalDate(key);
        var s = d.toLocaleDateString("es-AR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric" });
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // "30 nov – 6 dic 2026": sin ambigüedad cuando el rango cruza de mes o de año.
    function rangeLabel(a, b) {
        var da = C().parseLocalDate(a), db = C().parseLocalDate(b);
        var M = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
        var f = function (d, y) { return d.getDate() + " " + M[d.getMonth()] + (y ? " " + d.getFullYear() : ""); };
        return f(da, da.getFullYear() !== db.getFullYear()) + " – " + f(db, true);
    }

    function eventHtml(t, big) {
        var min = C().totalMinutes(t);
        var status = t.estado ? C().statusLabel(t.estado) : "";
        var label = [t.hora, t.nombre || "Sin nombre"].filter(Boolean).join(" · ");
        var meta = [t.categoria || "Sin categoría", min ? min + " min" : null, status || null].filter(Boolean).join(" · ");
        return '<button type="button" class="trl-ev' + (big ? " trl-ev--big" : "") + (t.estado === "cancelado" ? " is-cancelled" : "") + '" data-open="' + esc(t.id) + '" draggable="true" data-drag-ev="' + esc(t.id) + '" style="--ev:' + C().categoryColor(t.categoria) + '" aria-label="' + esc(label + ". " + meta) + '">' +
            (big && t.hora ? '<span class="trl-ev-time">' + esc(t.hora) + "</span>" : "") +
            '<span class="trl-ev-title">' + esc(big ? t.nombre || "Sin nombre" : label) + "</span>" +
            '<span class="trl-ev-meta">' + esc(meta) + "</span>" +
            "</button>";
    }

    function renderCalendar() {
        var list = host.list();
        if (!calState.cursor) calState.cursor = today();
        var cats = C().categoriesOf(list, []);
        var opt = function (v, label, sel) { return '<option value="' + esc(v) + '"' + (sel === v ? " selected" : "") + ">" + esc(label) + "</option>"; };
        container.innerHTML =
            '<section class="trl trl-cal">' +
            '<header class="trl-pagehead"><div><p class="trl-kicker">Training Lab</p><h2>Calendario</h2></div>' +
            '<button type="button" class="tb-btn tb-btn--accent" data-new-date="' + esc(today()) + '">' + icon("plus") + "Nuevo entrenamiento</button></header>" +
            subnav("calendario") +
            '<div class="trl-cal-bar">' +
            '<div class="trl-cal-nav"><button type="button" class="trl-icon-btn" data-cal-step="-1" aria-label="Anterior">' + icon("prev") + '</button><button type="button" class="tb-btn tb-btn--small" data-cal-today>Hoy</button><button type="button" class="trl-icon-btn" data-cal-step="1" aria-label="Siguiente">' + icon("next") + '</button><h3 class="trl-cal-title" aria-live="polite"></h3></div>' +
            '<div class="trl-seg" role="group" aria-label="Vista del calendario">' + [["semana", "Semana"], ["mes", "Mes"], ["agenda", "Agenda"]].map(function (v) {
                return '<button type="button" data-cal-view="' + v[0] + '" aria-pressed="' + (calState.view === v[0]) + '"' + (calState.view === v[0] ? ' class="is-on"' : "") + ">" + v[1] + "</button>";
            }).join("") + "</div>" +
            '<form class="trl-cal-filters"><label class="trl-f"><span>Equipo o categoría</span><select name="categoria">' + opt("", "Todos", calState.categoria) + cats.map(function (c) { return opt(c, c, calState.categoria); }).join("") + "</select></label>" +
            '<label class="trl-f"><span>Estado</span><select name="estado">' + opt("", "Todos", calState.estado) + C().STATUSES.map(function (s) { return opt(s[0], s[1], calState.estado); }).join("") + opt("sin", "Sin estado", calState.estado) + "</select></label></form>" +
            "</div>" +
            '<div class="trl-cal-body"></div>' +
            '<p class="trl-cal-hint ac-muted">Tocá un día para crear un entrenamiento en esa fecha. Para reprogramar, arrastrá un entrenamiento a otro día o usá «Cambiar fecha» en la vista Semana o Agenda.</p>' +
            "</section>";
        var sec = container.querySelector(".trl-cal");
        bindCommon(sec);
        var body = sec.querySelector(".trl-cal-body");
        function filters() { return { categoria: calState.categoria, estado: calState.estado }; }
        function draw() {
            var all = host.list();
            var title = sec.querySelector(".trl-cal-title");
            var todayKey = today();
            if (calState.view === "mes") {
                var g = C().monthGrid(calState.cursor);
                var ev = C().eventsByDay(all, g.weeks[0][0], g.weeks[5][6], filters());
                title.textContent = monthLabel(g.weeks[1][0].slice(0, 8) + "01");
                body.innerHTML = '<div class="trl-month" role="grid" aria-label="' + esc(title.textContent) + '">' +
                    '<div class="trl-month-head" role="row">' + WEEKDAYS.map(function (w) { return '<span role="columnheader">' + w + "</span>"; }).join("") + "</div>" +
                    g.weeks.map(function (row) {
                        return '<div class="trl-month-row" role="row">' + row.map(function (k) {
                            var items = ev[k] || [];
                            var out = k.slice(0, 7) !== g.monthKey;
                            var dn = Number(k.slice(8));
                            return '<div class="trl-day' + (out ? " is-out" : "") + (k === todayKey ? " is-today" : "") + '" role="gridcell" data-day="' + k + '">' +
                                '<div class="trl-day-head"><span class="trl-day-num">' + dn + '</span><button type="button" class="trl-day-add" data-new-date="' + k + '" aria-label="Nuevo entrenamiento el ' + esc(dayLabel(k, true)) + '">' + icon("plus") + "</button></div>" +
                                items.slice(0, 3).map(function (t) { return eventHtml(t); }).join("") +
                                (items.length > 3 ? '<button type="button" class="trl-day-more" data-goto-week="' + k + '">+' + (items.length - 3) + " más</button>" : "") +
                                "</div>";
                        }).join("") + "</div>";
                    }).join("") + "</div>";
            } else if (calState.view === "semana") {
                var days = C().weekDays(calState.cursor);
                var evw = C().eventsByDay(all, days[0], days[6], filters());
                title.textContent = rangeLabel(days[0], days[6]);
                body.innerHTML = '<div class="trl-week">' + days.map(function (k) {
                    var items = evw[k] || [];
                    return '<div class="trl-wday' + (k === todayKey ? " is-today" : "") + '" data-day="' + k + '">' +
                        '<div class="trl-wday-head"><strong>' + esc(dayLabel(k)) + '</strong><button type="button" class="trl-day-add" data-new-date="' + k + '" aria-label="Nuevo entrenamiento el ' + esc(dayLabel(k, true)) + '">' + icon("plus") + "</button></div>" +
                        (items.length ? items.map(function (t) {
                            return '<div class="trl-wev">' + eventHtml(t, true) + '<button type="button" class="trl-icon-btn trl-wev-menu" data-ev-menu="' + esc(t.id) + '" aria-haspopup="menu" aria-label="Acciones para «' + esc(t.nombre || "entrenamiento") + '»">' + icon("dots") + "</button></div>";
                        }).join("") : '<p class="trl-wday-empty">Sin entrenamientos</p>') +
                        "</div>";
                }).join("") + "</div>";
            } else {
                var start = C().weekRange(C().parseLocalDate(calState.cursor)).start;
                var end = C().addDays(start, 27);
                var eva = C().eventsByDay(all, start, end, filters());
                title.textContent = rangeLabel(start, end);
                var keys = Object.keys(eva).sort();
                body.innerHTML = keys.length ? '<div class="trl-agenda">' + keys.map(function (k) {
                    return '<section class="trl-agenda-day' + (k === todayKey ? " is-today" : "") + '" data-day="' + k + '"><h4>' + esc(dayLabel(k, true)) + (k === todayKey ? ' <span class="trl-today-tag">Hoy</span>' : "") + "</h4>" +
                        eva[k].map(function (t) {
                            return '<div class="trl-wev">' + eventHtml(t, true) + '<button type="button" class="trl-icon-btn trl-wev-menu" data-ev-menu="' + esc(t.id) + '" aria-haspopup="menu" aria-label="Acciones para «' + esc(t.nombre || "entrenamiento") + '»">' + icon("dots") + "</button></div>";
                        }).join("") + "</section>";
                }).join("") + "</div>"
                    : '<div class="trl-empty"><p><strong>No hay entrenamientos en estas cuatro semanas' + (calState.categoria || calState.estado ? " con esos filtros" : "") + ".</strong></p><button type=\"button\" class=\"tb-btn tb-btn--accent\" data-new-date=\"" + esc(todayKey) + "\">" + icon("plus") + "Nuevo entrenamiento</button></div>";
            }
        }
        sec.querySelector(".trl-cal-filters").addEventListener("change", function (e) {
            calState[e.target.name] = e.target.value;
            draw();
        });
        sec.addEventListener("click", function (e) {
            var el;
            if ((el = e.target.closest("[data-new-date]"))) { e.stopPropagation(); openNewModal({ fecha: el.getAttribute("data-new-date") }); return; }
            if ((el = e.target.closest("[data-cal-step]"))) {
                var d = Number(el.getAttribute("data-cal-step"));
                calState.cursor = calState.view === "agenda" ? C().addDays(calState.cursor, 28 * d) : C().shiftCursor(calState.cursor, calState.view, d);
                draw();
                return;
            }
            if (e.target.closest("[data-cal-today]")) { calState.cursor = today(); draw(); return; }
            if ((el = e.target.closest("[data-cal-view]"))) {
                calState.view = el.getAttribute("data-cal-view");
                sec.querySelectorAll("[data-cal-view]").forEach(function (b) { var on = b === el; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
                draw();
                return;
            }
            if ((el = e.target.closest("[data-goto-week]"))) {
                calState.cursor = el.getAttribute("data-goto-week");
                calState.view = "semana";
                renderCalendar();
                return;
            }
            if ((el = e.target.closest("[data-ev-menu]"))) {
                var t = host.get(el.getAttribute("data-ev-menu"));
                if (!t) return;
                popMenu(el, [["open", "Abrir", "note"], ["court", "Modo cancha", "play"], ["date", "Cambiar fecha", "calendar"], ["dupdate", "Duplicar en otra fecha", "copy"], ["preview", "Vista previa", "eye"]], function (m) {
                    if (m === "open") host.navigate("trlab_editor__" + t.id);
                    else if (m === "court") host.navigate("trlab_cancha__" + t.id);
                    else if (m === "date") askReschedule(t, draw);
                    else if (m === "dupdate") duplicateToDate(t);
                    else if (m === "preview") previewTraining(t);
                });
            }
        });
        // Reprogramar arrastrando (mouse). Alternativa accesible: «Cambiar fecha» en el menú del evento.
        var dragId = null;
        sec.addEventListener("dragstart", function (e) {
            var ev = e.target.closest && e.target.closest("[data-drag-ev]");
            if (!ev) return;
            dragId = ev.getAttribute("data-drag-ev");
            try { e.dataTransfer.setData("text/plain", dragId); e.dataTransfer.effectAllowed = "move"; } catch (err) { /* navegador sin dataTransfer */ }
            ev.classList.add("is-dragging");
        });
        sec.addEventListener("dragend", function (e) {
            var ev = e.target.closest && e.target.closest("[data-drag-ev]");
            if (ev) ev.classList.remove("is-dragging");
            sec.querySelectorAll(".is-drop").forEach(function (n) { n.classList.remove("is-drop"); });
            dragId = null;
        });
        sec.addEventListener("dragover", function (e) {
            if (!dragId) return;
            var day = e.target.closest && e.target.closest("[data-day]");
            if (!day) return;
            e.preventDefault();
            sec.querySelectorAll(".is-drop").forEach(function (n) { if (n !== day) n.classList.remove("is-drop"); });
            day.classList.add("is-drop");
        });
        sec.addEventListener("drop", function (e) {
            var day = e.target.closest && e.target.closest("[data-day]");
            if (!dragId || !day) return;
            e.preventDefault();
            var t = host.get(dragId);
            dragId = null;
            day.classList.remove("is-drop");
            if (t) rescheduleTraining(t, day.getAttribute("data-day"), draw);
        });
        draw();
    }

    // ------------------------------------------------------------------
    // Plantillas
    // ------------------------------------------------------------------
    var tplState = { q: "", tipo: "", categoria: "" };

    function templateKindLabel(k) {
        var hit = C().TEMPLATE_KINDS.filter(function (x) { return x[0] === (k || "completa"); })[0];
        return hit ? hit[1] : "Sesión completa";
    }

    function templateCard(t) {
        var n = C().exerciseCount(t);
        var min = C().totalMinutes(t);
        var tl = C().timeline(t);
        var bar = min > 0 ? '<div class="trl-lc-bar" aria-hidden="true">' + tl.sections.filter(function (x) { return x.minutes > 0; }).map(function (x) {
            return '<span style="flex:' + x.minutes + ";background:" + C().colorHex(x.section.color) + '"></span>';
        }).join("") + "</div>" : '<div class="trl-tpl-secs">' + (t.secciones || []).map(function (sx) { return '<span style="--c:' + C().colorHex(sx.color) + '">' + esc(sx.nombre) + "</span>"; }).join("") + "</div>";
        var meta = [t.categoria ? '<span class="trl-lc-cat">' + esc(t.categoria) + "</span>" : "", "<span>" + esc(templateKindLabel(t.tipo_plantilla)) + "</span>"];
        if (n || min) meta.push("<span>" + min + (t.duracion_objetivo ? " / " + t.duracion_objetivo : "") + " min</span>", "<span>" + n + (n === 1 ? " ejercicio" : " ejercicios") + "</span>");
        else meta.push("<span>" + (t.secciones || []).length + " bloques</span>");
        return '<article class="trl-lcard trl-tplcard" data-tpl-edit="' + esc(t.id) + '">' +
            '<div class="trl-lc-when"><div class="trl-lc-cal trl-tpl-icon">' + icon("layers") + "</div></div>" +
            '<div class="trl-lc-body">' +
            '<h3><a href="#" class="trl-card-link" data-tpl-edit="' + esc(t.id) + '">' + esc(t.nombre || "Plantilla sin nombre") + "</a></h3>" +
            '<p class="trl-lc-meta">' + meta.filter(Boolean).join("") + "</p>" +
            (t.descripcion ? '<p class="trl-lc-obj">' + esc(t.descripcion) + "</p>" : (t.objetivos && t.objetivos.principal ? '<p class="trl-lc-obj">' + esc(t.objetivos.principal) + "</p>" : "")) +
            '<div class="trl-lc-foot">' + bar + '<button type="button" class="tb-btn tb-btn--small tb-btn--accent trl-tpl-use" data-tpl-use="' + esc(t.id) + '">' + icon("plus") + "Usar</button></div>" +
            "</div>" +
            '<button type="button" class="trl-icon-btn trl-lc-menu" data-tpl-menu="' + esc(t.id) + '" aria-haspopup="menu" aria-label="Acciones para la plantilla «' + esc(t.nombre || "") + '»">' + icon("dots") + "</button>" +
            "</article>";
    }

    function renderTemplates() {
        var all = host.templates();
        var cats = C().categoriesOf(all, []);
        var opt = function (v, label, sel) { return '<option value="' + esc(v) + '"' + (sel === v ? " selected" : "") + ">" + esc(label) + "</option>"; };
        container.innerHTML =
            '<section class="trl trl-tplv">' +
            '<header class="trl-pagehead"><div><p class="trl-kicker">Training Lab</p><h2>Plantillas</h2></div>' +
            '<button type="button" class="tb-btn tb-btn--accent" data-tpl-new>' + icon("plus") + "Nueva plantilla</button></header>" +
            subnav("plantillas") +
            '<p class="trl-intro ac-muted">Estructuras y sesiones que reutilizás. Usar una plantilla crea un entrenamiento nuevo: la plantilla no cambia. Ninguna plantilla sirve igual para todos los grupos: ajustala a tu equipo.</p>' +
            (host.templatesSyncUnsupported && host.templatesSyncUnsupported() ? '<p class="trl-warnline">' + icon("warn") + "Las plantillas se guardan en este dispositivo. Para sincronizarlas con tu cuenta falta activar el tipo de dato <code>training_templates</code> (docs/sql/017-training-templates.sql).</p>" : "") +
            '<form class="trl-filters" role="search" aria-label="Buscar plantillas">' +
            '<label class="trl-f trl-f--q"><span class="trl-sr">Buscar</span>' + icon("search") + '<input type="search" name="q" placeholder="Buscar por nombre, objetivo o ejercicio" value="' + esc(tplState.q) + '"></label>' +
            '<label class="trl-f"><span>Tipo</span><select name="tipo">' + opt("", "Todos", tplState.tipo) + C().TEMPLATE_KINDS.map(function (k) { return opt(k[0], k[1], tplState.tipo); }).join("") + "</select></label>" +
            (cats.length ? '<label class="trl-f"><span>Equipo o categoría</span><select name="categoria">' + opt("", "Todas", tplState.categoria) + cats.map(function (c) { return opt(c, c, tplState.categoria); }).join("") + "</select></label>" : "") +
            "</form>" +
            '<div class="trl-results"></div></section>';
        var sec = container.querySelector(".trl-tplv");
        bindCommon(sec);
        var form = sec.querySelector(".trl-filters");
        function draw() {
            var items = C().filterTemplates(host.templates(), tplState);
            var res = sec.querySelector(".trl-results");
            if (!host.templates().length) {
                res.innerHTML = '<div class="trl-empty"><p><strong>Todavía no tenés plantillas.</strong></p><p>Guardá un entrenamiento como plantilla desde su menú ⋯ en «Mis entrenamientos» o desde el editor, o creá una desde cero.</p><button type="button" class="tb-btn tb-btn--accent" data-tpl-new>' + icon("plus") + "Nueva plantilla</button></div>";
                return;
            }
            res.innerHTML = items.length ? '<div class="trl-tgrid">' + items.map(templateCard).join("") + "</div>" : '<div class="trl-empty"><p>Ninguna plantilla coincide con esa búsqueda.</p></div>';
        }
        form.addEventListener("input", function (e) { tplState[e.target.name] = e.target.value; draw(); });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        sec.addEventListener("click", function (e) {
            var el;
            if (e.target.closest(".trl-card-link")) e.preventDefault();
            if (e.target.closest("[data-tpl-new]")) { newTemplateModal(); return; }
            if ((el = e.target.closest("[data-tpl-use]"))) { openNewModal({ path: "plantilla", templateId: el.getAttribute("data-tpl-use") }); return; }
            if ((el = e.target.closest("[data-tpl-menu]"))) {
                var t = C().filterTemplates(host.templates(), {}).filter(function (x) { return String(x.id) === el.getAttribute("data-tpl-menu"); })[0];
                if (!t) return;
                popMenu(el, [["use", "Crear entrenamiento", "plus"], ["edit", "Editar", "note"], ["dup", "Duplicar", "copy"], ["preview", "Vista previa", "eye"], ["del", "Eliminar", "trash", true]], function (m) {
                    if (m === "use") openNewModal({ path: "plantilla", templateId: t.id });
                    else if (m === "edit") host.navigate("trlab_plantilla__" + t.id);
                    else if (m === "dup") { host.saveTemplate(C().duplicateTemplate(t, { now: new Date().toISOString() })); toast("Plantilla duplicada."); draw(); }
                    else if (m === "preview") previewTraining(t);
                    else if (m === "del") confirmDeleteTemplate(t, draw);
                });
                return;
            }
            if ((el = e.target.closest("[data-tpl-edit]"))) host.navigate("trlab_plantilla__" + el.getAttribute("data-tpl-edit"));
        });
        draw();
    }

    function newTemplateModal() {
        var M = Modal();
        if (!M) return;
        var cats = host.categories();
        var m = M.open({
            title: "Nueva plantilla",
            body: '<form class="trl-newform" novalidate>' +
                '<div class="tb-field"><span>Nombre</span><input name="nombre" maxlength="140" placeholder="Ej: Finalizaciones y lanzamiento · 90 min"></div>' +
                '<div class="tb-field-row"><div class="tb-field"><span>Equipo o categoría (opcional)</span><input name="categoria" list="trl-cats-tpl"><datalist id="trl-cats-tpl">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("") + "</datalist></div>" +
                '<div class="tb-field"><span>Duración objetivo (min)</span><input type="number" name="duracion" min="10" max="300" step="5" value="90" inputmode="numeric"></div></div>' +
                '<div class="tb-field"><span>Estructura inicial</span><select name="estructura">' + C().STRUCTURES.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + "</option>"; }).join("") + "</select></div>" +
                '<div class="tb-field"><span>Descripción (opcional)</span><textarea name="descripcion" rows="2" maxlength="500"></textarea></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Crear y editar</button>',
            className: "trl-modal",
            initialFocus: 'input[name="nombre"]'
        });
        var form = m.el.querySelector("form");
        function go() {
            var tpl = C().newTemplate({ nombre: form.elements.nombre.value.trim() || "Plantilla nueva", categoria: form.elements.categoria.value.trim(), duracion_objetivo: form.elements.duracion.value, estructura: form.elements.estructura.value, descripcion: form.elements.descripcion.value.trim() }, { now: new Date().toISOString() });
            m.close("ok");
            host.saveTemplate(tpl);
            host.navigate("trlab_plantilla__" + tpl.id);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", go);
    }

    function confirmDeleteTemplate(t, after) {
        var M = Modal();
        var run = function () {
            Promise.resolve(host.deleteTemplate(t.id)).then(function () { toast("Plantilla eliminada. Los entrenamientos creados con ella no cambian."); if (after) after(); });
        };
        if (!M) { if (root.confirm("¿Eliminar la plantilla «" + (t.nombre || "") + "»?")) run(); return; }
        var m = M.open({
            title: "Eliminar plantilla",
            body: "<p>¿Eliminar «" + esc(t.nombre || "esta plantilla") + "»? Los entrenamientos que creaste con ella no cambian.</p>",
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--danger" data-ok>Eliminar</button>',
            className: "trl-modal"
        });
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { m.close("ok"); run(); });
    }

    // ------------------------------------------------------------------
    // Historial básico
    // ------------------------------------------------------------------
    var histState = { categoria: "", periodo: "90", tema: "", objetivo: "" };

    function renderHistory() {
        var list = host.list();
        var cats = C().categoriesOf(list, []);
        var topics = {};
        list.forEach(function (t) { C().trainingTopics(t, topicOfBlock).forEach(function (x) { topics[x] = true; }); });
        var opt = function (v, label, sel) { return '<option value="' + esc(v) + '"' + (sel === v ? " selected" : "") + ">" + esc(label) + "</option>"; };
        container.innerHTML =
            '<section class="trl trl-hist">' +
            '<header class="trl-pagehead"><div><p class="trl-kicker">Training Lab</p><h2>Historial</h2></div>' + (host.api ? '<div class="trl-pagehead-actions"><button type="button" class="tb-btn" data-reflect>' + icon("spark") + "Reflexionar con el asistente</button></div>" : "") + "</header>" +
            subnav("historial") +
            '<p class="trl-intro ac-muted">Sesiones con fecha anterior a hoy o marcadas como realizadas. Si usaste el modo cancha o evaluaste la sesión, se muestra la duración real; si no, la planificada.</p>' +
            '<form class="trl-filters" aria-label="Filtrar historial">' +
            '<label class="trl-f"><span>Período</span><select name="periodo">' + opt("30", "Últimos 30 días", histState.periodo) + opt("90", "Últimos 3 meses", histState.periodo) + opt("365", "Último año", histState.periodo) + opt("", "Todo", histState.periodo) + "</select></label>" +
            '<label class="trl-f"><span>Equipo o categoría</span><select name="categoria">' + opt("", "Todas", histState.categoria) + cats.map(function (c) { return opt(c, c, histState.categoria); }).join("") + "</select></label>" +
            (Object.keys(topics).length ? '<label class="trl-f"><span>Contenido trabajado</span><select name="tema">' + opt("", "Todos", histState.tema) + Object.keys(topics).sort().map(function (x) { return opt(x, x, histState.tema); }).join("") + "</select></label>" : "") +
            '<label class="trl-f"><span>Objetivo</span><input type="search" name="objetivo" value="' + esc(histState.objetivo) + '" placeholder="Ej.: pase, defensa…" autocomplete="off"></label>' +
            "</form>" +
            '<div class="trl-hist-body"></div></section>';
        var sec = container.querySelector(".trl-hist");
        bindCommon(sec);
        function draw() {
            var f = { categoria: histState.categoria, tema: histState.tema, objetivo: histState.objetivo };
            if (histState.periodo) f.desde = C().addDays(today(), -Number(histState.periodo));
            var items = C().historyList(host.list(), new Date(), f, topicOfBlock);
            var s = C().historySummary(items, topicOfBlock);
            var body = sec.querySelector(".trl-hist-body");
            if (!items.length) {
                body.innerHTML = '<div class="trl-empty"><p><strong>No hay sesiones anteriores con estos filtros.</strong></p><p>Probá con un período más amplio, otra categoría u otro objetivo.</p></div>';
                return;
            }
            var maxT = s.topics.length ? s.topics[0].minutes : 0;
            body.innerHTML =
                '<div class="trl-kpis trl-kpis--hist">' +
                '<div class="trl-kpi"><span class="trl-kpi-label">Sesiones</span><strong class="trl-kpi-value">' + s.sessions + '</strong><span class="trl-kpi-sub">' + (s.done ? s.done + " marcadas como realizadas" : "ninguna marcada como realizada") + (s.cancelled ? " · " + s.cancelled + (s.cancelled === 1 ? " cancelada, no se cuenta" : " canceladas, no se cuentan") : "") + "</span></div>" +
                '<div class="trl-kpi"><span class="trl-kpi-label">Minutos planificados</span><strong class="trl-kpi-value">' + s.minutes + '</strong><span class="trl-kpi-sub">' + (s.realKnown ? "real: " + s.realMinutes + " min en " + s.realKnown + (s.realKnown === 1 ? " sesión registrada" : " sesiones registradas") : "duración real: sin registrar") + "</span></div>" +
                '<div class="trl-kpi"><span class="trl-kpi-label">Evaluadas</span><strong class="trl-kpi-value">' + s.evaluated + '</strong><span class="trl-kpi-sub">de ' + s.sessions + (s.sessions === 1 ? " sesión" : " sesiones") + "</span></div>" +
                '<div class="trl-kpi"><span class="trl-kpi-label">Frecuencia</span><strong class="trl-kpi-value">' + (s.perWeek != null ? String(s.perWeek).replace(".", ",") : "–") + '</strong><span class="trl-kpi-sub">sesiones por semana</span></div>' +
                "</div>" +
                '<div class="trl-hist-grid">' +
                '<section class="trl-panel"><div class="trl-panel-head"><h3>Sesiones</h3></div><div class="trl-hist-list">' + items.map(function (t) {
                    var tp = C().trainingTopics(t, topicOfBlock);
                    var o = t.objetivos || {};
                    return '<article class="trl-hrow" data-open="' + esc(t.id) + '">' +
                        '<div class="trl-hrow-date">' + esc(fmtDate(t)) + "</div>" +
                        '<div class="trl-hrow-main"><h4><a href="#" class="trl-card-link" data-open="' + esc(t.id) + '">' + esc(t.nombre || "Entrenamiento sin nombre") + "</a></h4>" +
                        '<p class="trl-lc-meta">' + (t.categoria ? '<span class="trl-lc-cat">' + esc(t.categoria) + "</span>" : "") + "<span>" + C().totalMinutes(t) + " min planificados</span>" + (C().realMinutesOf(t) != null ? '<span class="trl-real">' + C().realMinutesOf(t) + " min reales</span>" : "") + (tp.length ? "<span>" + esc(tp.slice(0, 3).join(", ")) + (tp.length > 3 ? "…" : "") + "</span>" : "") + "</p>" +
                        (o.principal ? '<p class="trl-hrow-obj">' + esc(o.principal) + "</p>" : "") +
                        (t.evaluacion && String(t.evaluacion.retomar || "").trim() ? '<p class="trl-hrow-note"><strong>A retomar:</strong> ' + esc(String(t.evaluacion.retomar).trim()) + "</p>" : "") +
                        (t.evaluacion && String(t.evaluacion.observaciones || "").trim() ? '<p class="trl-hrow-note"><strong>Observaciones:</strong> ' + esc(String(t.evaluacion.observaciones).trim()) + "</p>" : "") + "</div>" +
                        '<div class="trl-hrow-side">' + (t.estado ? statusPill(t.estado) : "") +
                        (t.evaluacion ? '<button type="button" class="trl-evalchip" data-eval="' + esc(t.id) + '" title="Editar evaluación">' + icon("check") + "Evaluado" + (t.evaluacion.valoracion ? " · " + esc(C().ratingLabel(t.evaluacion.valoracion)) : "") + "</button>"
                            : '<span class="trl-noeval">No evaluado</span><button type="button" class="tb-btn tb-btn--small" data-eval="' + esc(t.id) + '">Evaluar</button>') + "</div>" +
                        "</article>";
                }).join("") + "</div></section>" +
                '<aside class="trl-panel"><h3>Contenidos trabajados</h3><p class="ac-muted trl-note">Minutos planificados por área de la Academia. Cada actividad cuenta una sola vez, por su área principal.</p>' +
                (s.topics.length ? '<ul class="trl-topics">' + s.topics.slice(0, 10).map(function (x) {
                    return '<li><span class="trl-topic-name">' + esc(x.topic) + '</span><span class="trl-topic-bar"><span style="width:' + Math.max(4, Math.round(x.minutes / maxT * 100)) + '%"></span></span><span class="trl-topic-min">' + x.minutes + " min</span></li>";
                }).join("") + "</ul>" : '<p class="ac-muted">Ninguna actividad de estas sesiones viene de la Academia.</p>') +
                (s.unclassified ? '<p class="ac-muted trl-note">' + s.unclassified + " min en actividades propias o sin clasificar.</p>" : "") +
                "</aside></div>" +
                '<section class="trl-panel trl-hist-trend"><h3>Minutos por semana</h3>' + trendHtml(C().weeklyTrend(items, 12)) + "</section>" +
                historyExtrasHtml(items) +
                '<details class="trl-panel trl-hist-method"><summary><h3>Análisis metodológico del período</h3><span class="ac-muted">Distribución del tiempo, oposición, tipo de tarea y contenidos de todas estas sesiones (planificado)</span></summary>' +
                analysisHtml(C().methodologyMany(items, methodInfo), "historial") + "</details>";
        }
        var hf = sec.querySelector(".trl-filters");
        hf.addEventListener("change", function (e) { histState[e.target.name] = e.target.value; draw(); });
        hf.addEventListener("submit", function (e) { e.preventDefault(); });
        var objTimer = null;
        hf.elements.objetivo.addEventListener("input", function (e) { histState.objetivo = e.target.value; root.clearTimeout(objTimer); objTimer = root.setTimeout(draw, 250); });
        sec.addEventListener("click", function (e) {
            if (e.target.closest(".trl-card-link")) e.preventDefault();
            if (e.target.closest("[data-reflect]")) {
                var hf2 = { categoria: histState.categoria, tema: histState.tema, objetivo: histState.objetivo };
                if (histState.periodo) hf2.desde = C().addDays(today(), -Number(histState.periodo));
                var its = C().historyList(host.list(), new Date(), hf2, topicOfBlock);
                if (!its.length) { toast("No hay sesiones con estos filtros."); return; }
                openReflectionModal(its);
                return;
            }
            var ev = e.target.closest("[data-eval]");
            if (ev) { e.stopPropagation(); var tr = host.get(ev.getAttribute("data-eval")); if (tr) openEvaluationModal(tr, draw); }
        }, true);
        draw();
    }

    function duplicate(t) {
        var copy = C().duplicateTraining(t, { now: new Date().toISOString() });
        host.saveLocal(copy);
        host.syncRemote(copy, null);
        toast("Copia creada como borrador.");
        host.navigate("trlab_editor__" + copy.id);
    }

    function confirmDelete(t, after) {
        var M = Modal();
        var run = function () {
            Promise.resolve(host.deleteTraining(t.id)).then(function () {
                toast("Entrenamiento eliminado.");
                if (after) after();
            });
        };
        if (!M) { if (root.confirm("¿Eliminar «" + (t.nombre || "este entrenamiento") + "»?")) run(); return; }
        var m = M.open({
            title: "Eliminar entrenamiento",
            subtitle: "<strong>" + esc(t.nombre || "Sin nombre") + "</strong> · " + esc(fmtDate(t)),
            body: "<p>Se elimina en todos tus dispositivos. Los ejercicios de la Academia no se tocan.</p><p class=\"ac-muted\">Si solo querés sacarlo de la lista, usá <strong>Archivar</strong>: se puede recuperar.</p>",
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--danger" data-ok>Eliminar</button>',
            className: "trl-modal"
        });
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { m.close("ok"); run(); });
    }

    // ------------------------------------------------------------------
    // Nuevo entrenamiento (cuatro caminos que terminan en el mismo editor)
    // ------------------------------------------------------------------
    function openNewModal(opts) {
        opts = opts || {};
        var M = Modal();
        // Desde el editor de una plantilla el host es el de plantillas: los caminos crean entrenamientos igual.
        var list = host.trainings ? host.trainings() : host.list();
        var cats = host.categories();
        var prev = C().recentList(list, 20);
        var tpls = host.templates ? C().filterTemplates(host.templates(), {}) : [];
        if (!M) return createAndOpen({ nombre: "", fecha: today(), estructura: "clasica" }, "cero");
        var body =
            '<form class="trl-newform" novalidate>' +
            '<fieldset class="trl-paths"><legend>¿Cómo querés empezar?</legend>' +
            [["cero", "Desde cero", "Una sesión con la estructura que elijas."], ["academia", "Desde la Academia", "Se abre el editor con la biblioteca para elegir ejercicios."], ["plantilla", "Desde una plantilla", tpls.length ? "Usa una de tus plantillas; la plantilla no cambia." : "Todavía no guardaste plantillas."], ["copia", "Desde un entrenamiento anterior", "Una copia editable como borrador."]].map(function (p, i) {
                return '<label class="trl-path"><input type="radio" name="path" value="' + p[0] + '"' + ((opts.path || "cero") === p[0] ? " checked" : "") + ((p[0] === "copia" && !prev.length) || (p[0] === "plantilla" && !tpls.length) ? " disabled" : "") + "><span><strong>" + esc(p[1]) + "</strong><small>" + esc(p[2]) + "</small></span></label>";
            }).join("") +
            '<p class="trl-paths-note ac-muted">La propuesta con el asistente llega en una próxima etapa de Training Lab.</p></fieldset>' +
            '<div class="trl-copy-pick" hidden><div class="tb-field"><span>Entrenamiento a copiar</span><select name="from">' + prev.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc((t.nombre || "Sin nombre") + " · " + (t.categoria || "Sin categoría") + " · " + fmtDate(t)) + "</option>"; }).join("") + "</select></div></div>" +
            '<div class="trl-tpl-pick" hidden><div class="tb-field"><span>Plantilla</span><select name="tpl">' + tpls.map(function (t) { return '<option value="' + esc(t.id) + '"' + (String(opts.templateId) === String(t.id) ? " selected" : "") + ">" + esc((t.nombre || "Plantilla") + (t.categoria ? " · " + t.categoria : "") + " · " + C().totalMinutes(t) + " min") + "</option>"; }).join("") + "</select></div></div>" +
            '<div class="tb-field"><span>Nombre (opcional)</span><input name="nombre" maxlength="140" placeholder="Ej: Martes · ventajas y finalizaciones"></div>' +
            '<div class="tb-field-row">' +
            '<div class="tb-field"><span>Fecha</span><input type="date" name="fecha" value="' + esc(opts.fecha || today()) + '"></div>' +
            '<div class="tb-field"><span>Horario</span><input type="time" name="hora"></div></div>' +
            '<div class="tb-field-row">' +
            '<div class="tb-field"><span>Equipo o categoría</span><input name="categoria" list="trl-cats" placeholder="Ej: U15"><datalist id="trl-cats">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("") + "</datalist></div>" +
            '<div class="tb-field"><span>Duración objetivo (min)</span><input type="number" name="duracion" min="10" max="300" step="5" value="90" inputmode="numeric"></div></div>' +
            '<div class="trl-structure"><div class="tb-field"><span>Estructura inicial (la podés cambiar)</span><select name="estructura">' + C().STRUCTURES.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + "</option>"; }).join("") + "</select></div></div>" +
            '<p class="ac-muted">Solo se guarda un borrador: el resto lo completás en el editor cuando quieras.</p>' +
            "</form>";
        var m = M.open({
            title: "Nuevo entrenamiento",
            body: body,
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Crear y abrir</button>',
            className: "trl-modal",
            initialFocus: 'input[name="nombre"]'
        });
        var form = m.el.querySelector("form");
        function sync() {
            var p = form.elements.path.value;
            m.el.querySelector(".trl-copy-pick").hidden = p !== "copia";
            m.el.querySelector(".trl-tpl-pick").hidden = p !== "plantilla";
            m.el.querySelector(".trl-structure").hidden = p === "copia" || p === "plantilla";
        }
        form.addEventListener("change", sync);
        sync();
        var busy = false;
        function submit() {
            if (busy) return;
            busy = true;
            var p = form.elements.path.value;
            if (p === "plantilla") {
                var tpl = tpls.filter(function (x) { return String(x.id) === String(form.elements.tpl.value); })[0];
                m.close("ok");
                if (tpl) openFromTemplate(tpl, {
                    nombre: form.elements.nombre.value.trim(),
                    fecha: form.elements.fecha.value,
                    hora: form.elements.hora.value,
                    categoria: form.elements.categoria.value.trim(),
                    duracion_objetivo: form.elements.duracion.value
                });
                return;
            }
            if (p === "copia") {
                var src = host.get(form.elements.from.value);
                m.close("ok");
                if (src) {
                    var copy = C().duplicateTraining(src, { now: new Date().toISOString(), fecha: form.elements.fecha.value || "" });
                    if (form.elements.nombre.value.trim()) copy.nombre = form.elements.nombre.value.trim();
                    if (form.elements.hora.value) copy.hora = form.elements.hora.value;
                    host.saveTraining(copy);
                    host.navigate("trlab_editor__" + copy.id);
                }
                return;
            }
            m.close("ok");
            createAndOpen({
                nombre: form.elements.nombre.value.trim(),
                fecha: form.elements.fecha.value,
                hora: form.elements.hora.value,
                categoria: form.elements.categoria.value.trim(),
                duracion_objetivo: form.elements.duracion.value,
                estructura: form.elements.estructura.value
            }, p);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", submit);
    }

    function createAndOpen(data, path) {
        var t = C().newTraining(data, { now: new Date().toISOString() });
        var prevCond = C().lastConditionsFor(host.trainings ? host.trainings() : host.list(), t.categoria, t.id);
        host.saveTraining(t);
        pendingOpen = { libraryFirst: path === "academia", suggestCond: prevCond };
        host.navigate("trlab_editor__" + t.id);
    }
    var pendingOpen = null;

    function openFromTemplate(tpl, data) {
        var t = C().trainingFromTemplate(tpl, data, { now: new Date().toISOString() });
        host.saveTraining(t);
        toast("Entrenamiento creado desde «" + (tpl.nombre || "la plantilla") + "». La plantilla no cambió.");
        host.navigate("trlab_editor__" + t.id);
    }

    // ------------------------------------------------------------------
    // Modales de organización: duplicar en otra fecha, guardar como plantilla, reprogramar
    // ------------------------------------------------------------------
    function duplicateToDate(t, fecha) {
        var M = Modal();
        if (!M) return duplicate(t);
        var m = M.open({
            title: "Duplicar en otra fecha",
            body: '<form class="trl-newform" novalidate><p class="ac-muted">Se crea una copia como borrador con todos los bloques y actividades de «' + esc(t.nombre || "este entrenamiento") + '». El original no cambia.</p>' +
                '<div class="tb-field-row"><div class="tb-field"><span>Fecha</span><input type="date" name="fecha" value="' + esc(fecha || today()) + '"></div>' +
                '<div class="tb-field"><span>Horario</span><input type="time" name="hora" value="' + esc(t.hora || "") + '"></div></div>' +
                '<div class="tb-field"><span>Nombre</span><input name="nombre" maxlength="140" value="' + esc(t.nombre || "") + '"></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Duplicar y abrir</button>',
            className: "trl-modal",
            initialFocus: 'input[name="fecha"]'
        });
        var form = m.el.querySelector("form");
        function go() {
            var copy = C().duplicateTraining(t, { now: new Date().toISOString(), fecha: form.elements.fecha.value || "" });
            copy.nombre = (form.elements.nombre.value.trim() || copy.nombre).slice(0, 140);
            copy.hora = form.elements.hora.value || "";
            m.close("ok");
            host.saveTraining(copy);
            toast("Copia creada para el " + fmtDate(copy, true) + ".");
            host.navigate("trlab_editor__" + copy.id);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", go);
    }

    function saveAsTemplate(t) {
        var M = Modal();
        if (!M) return;
        var hasItems = (t.bloques || []).some(function (b) { return !C().isPause(b); });
        var m = M.open({
            title: "Guardar como plantilla",
            body: '<form class="trl-newform" novalidate>' +
                '<div class="tb-field"><span>Nombre de la plantilla</span><input name="nombre" maxlength="140" value="' + esc(t.nombre || "") + '"></div>' +
                '<div class="tb-field"><span>Descripción (opcional)</span><textarea name="descripcion" rows="2" maxlength="500" placeholder="Para qué grupo o momento la pensaste"></textarea></div>' +
                '<fieldset class="trl-paths"><legend>¿Qué guardar?</legend>' +
                [["completa", "Sesión completa", "Bloques, actividades, minutos, objetivos y condiciones."], ["estructura", "Solo la estructura", "Los bloques con sus nombres y colores, sin actividades."], ["ejercicios", "Solo los ejercicios", "Las actividades en un único bloque."]].map(function (k, i) {
                    return '<label class="trl-path"><input type="radio" name="kind" value="' + k[0] + '"' + (i === 0 ? " checked" : "") + (!hasItems && k[0] === "ejercicios" ? " disabled" : "") + "><span><strong>" + esc(k[1]) + "</strong><small>" + esc(k[2]) + "</small></span></label>";
                }).join("") + "</fieldset>" +
                '<p class="ac-muted">No se guardan la fecha, el horario ni el estado. Los ejercicios de la Academia quedan con su referencia y los textos de esta sesión.</p></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar plantilla</button>',
            className: "trl-modal",
            initialFocus: 'input[name="nombre"]'
        });
        var form = m.el.querySelector("form");
        function go() {
            var tpl = C().templateFromTraining(t, { now: new Date().toISOString(), kind: form.elements.kind.value, nombre: form.elements.nombre.value.trim() || t.nombre || "Plantilla", descripcion: form.elements.descripcion.value.trim() });
            m.close("ok");
            host.saveTemplate(tpl);
            toast("Plantilla «" + tpl.nombre + "» guardada.", { label: "Ver plantillas", run: function () { host.navigate("trlab_plantillas"); } });
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", go);
    }

    // ------------------------------------------------------------------
    // Descargar: formato (completo, resumen, informe) y qué incluir
    // ------------------------------------------------------------------
    // Clave nueva al cambiar el formato principal: la anterior recordaba «completo» para todos.
    var EXPORT_PREFS_KEY = "basketLab_trainingExportPrefs2";
    function Pdf() { return root.BasketTrainingPdf; }
    function exportPrefs() {
        var p = null;
        try { p = JSON.parse(root.localStorage.getItem(EXPORT_PREFS_KEY) || "null"); } catch (e) { p = null; }
        var formato = p && Pdf() && Pdf().FORMATS[p.formato] ? p.formato : "practica";
        return { formato: formato, incluir: Pdf() ? Pdf().resolveOptions(formato, p && p.incluir && p.incluir[formato]) : {}, all: (p && p.incluir) || {} };
    }
    function saveExportPrefs(formato, incluir) {
        var cur = exportPrefs();
        cur.all[formato] = incluir;
        try { root.localStorage.setItem(EXPORT_PREFS_KEY, JSON.stringify({ formato: formato, incluir: cur.all })); } catch (e) { /* solo comodidad */ }
    }
    function printTraining(t, formato, incluir, preview) {
        host.print(t, { formato: formato, incluir: incluir, preview: !!preview, exerciseFor: itemForBlock, topicOf: topicOfBlock, methodInfo: methodInfo });
    }
    /** Vista previa directa con el último formato elegido; el documento trae su propio botón Descargar. */
    function previewTraining(t) {
        var p = exportPrefs();
        printTraining(t, p.formato, p.incluir, true);
    }

    function openDownloadModal(t) {
        var M = Modal(), P = Pdf();
        if (!M || !P) { host.print(t, {}); return; }
        var prefs = exportPrefs();
        var state = { formato: prefs.formato };
        var hasBoards = (t.bloques || []).some(function (b) { return (b.academy_ref && b.academy_ref.board_id) || (Array.isArray(b.play_ids) && b.play_ids.length); });
        var optionHelp = {
            pizarras: hasBoards ? "Pizarras de los ejercicios y jugadas adjuntas" : "Este entrenamiento no tiene pizarras",
            correcciones: "Errores frecuentes, cómo intervenir y qué observar",
            variantes: "Otras variantes y progresiones (la elegida sale siempre)",
            observaciones: "Tus observaciones y notas generales",
            analisis: "Minutos por bloque y por área de la Academia",
            evaluacion: "Duración real, objetivos logrados y lo que hay que retomar"
        };
        var m = M.open({
            title: "Descargar entrenamiento",
            body: '<form class="trl-newform trl-dl" novalidate>' +
                '<fieldset class="trl-paths"><legend>Formato</legend>' +
                ["practica", "completo", "resumen", "informe"].map(function (k) {
                    return '<label class="trl-path"><input type="radio" name="formato" value="' + k + '"' + (state.formato === k ? " checked" : "") + "><span><strong>" + esc(P.FORMATS[k].label) + (k === "practica" ? ' <em class="trl-dl-main">Principal</em>' : "") + "</strong><small>" + esc(P.FORMATS[k].hint) + "</small></span></label>";
                }).join("") + "</fieldset>" +
                '<fieldset class="trl-dl-opts"><legend>Incluir</legend><div class="trl-dl-list"></div></fieldset>' +
                '<p class="ac-muted trl-dl-note">Se abre el documento y el diálogo de impresión: en «Destino» elegí <strong>Guardar como PDF</strong>.</p></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn" data-dl-preview>' + icon("eye") + 'Vista previa</button><button type="button" class="tb-btn tb-btn--accent" data-ok>' + icon("download") + "Descargar</button>",
            className: "trl-modal",
            initialFocus: 'input[name="formato"]:checked'
        });
        var form = m.el.querySelector("form");
        var listEl = form.querySelector(".trl-dl-list");
        function current() {
            var inc = {};
            listEl.querySelectorAll("input[type=checkbox]").forEach(function (c) { inc[c.name] = c.checked; });
            return inc;
        }
        function drawOptions() {
            var saved = prefs.all[state.formato];
            var inc = P.resolveOptions(state.formato, saved);
            // La opción de evaluación solo aparece cuando la sesión ya fue evaluada.
            var keys = Object.keys(P.FORMAT_OPTIONS[state.formato]).filter(function (k) { return k !== "evaluacion" || !!t.evaluacion; });
            listEl.innerHTML = keys.map(function (k) {
                var disabled = k === "pizarras" && !hasBoards;
                return '<label class="trl-check"><input type="checkbox" name="' + k + '"' + (inc[k] && !disabled ? " checked" : "") + (disabled ? " disabled" : "") + "><span><strong>" + esc(P.OPTIONS[k]) + "</strong><small>" + esc(optionHelp[k]) + "</small></span></label>";
            }).join("") + (state.formato === "informe" ? '<p class="ac-muted">El informe siempre incluye el análisis' + (t.evaluacion ? " y la evaluación posterior." : ". La duración real y la evaluación posterior figuran como pendientes hasta que se registren.") + "</p>" : "");
        }
        drawOptions();
        form.addEventListener("change", function (e) {
            if (e.target.name === "formato") {
                prefs.all[state.formato] = current();
                state.formato = e.target.value;
                drawOptions();
            }
        });
        function run(preview) {
            var inc = current();
            saveExportPrefs(state.formato, inc);
            prefs = exportPrefs();
            if (!preview) m.close("ok");
            printTraining(t, state.formato, inc, preview);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); run(false); });
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { run(false); });
        m.footer.querySelector("[data-dl-preview]").addEventListener("click", function () { run(true); });
    }

    function rescheduleTraining(t, fecha, after) {
        var prevFecha = t.fecha || "";
        if (prevFecha === fecha) return;
        var moved = C().reschedule(t, fecha);
        host.saveTraining(moved);
        if (after) after();
        toast("«" + (t.nombre || "Entrenamiento") + "» pasó al " + fmtDate(moved, true) + ".", {
            label: "Deshacer",
            run: function () {
                var cur = host.get(t.id);
                if (!cur) return;
                host.saveTraining(C().reschedule(cur, prevFecha));
                if (after) after();
            }
        });
    }

    function askReschedule(t, after) {
        var M = Modal();
        if (!M) return;
        var m = M.open({
            title: "Cambiar fecha",
            body: '<form class="trl-newform" novalidate><p class="ac-muted">«' + esc(t.nombre || "Entrenamiento sin nombre") + '». El estado y el contenido no cambian.</p>' +
                '<div class="tb-field"><span>Nueva fecha</span><input type="date" name="fecha" value="' + esc(t.fecha || today()) + '"></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Cambiar fecha</button>',
            className: "trl-modal",
            initialFocus: 'input[name="fecha"]'
        });
        var form = m.el.querySelector("form");
        function go() {
            var f = form.elements.fecha.value;
            m.close("ok");
            if (f) rescheduleTraining(t, f, after);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", go);
    }

    // ------------------------------------------------------------------
    // Editor
    // ------------------------------------------------------------------
    function closeEditor() {
        if (!ed) return;
        flush();
        clearTimeout(ed.timer);
        if (ed.onKey) root.document.removeEventListener("keydown", ed.onKey);
        if (ed.resizeObs) ed.resizeObs.disconnect();
        if (ed.onResize) root.removeEventListener("resize", ed.onResize);
        if (ed.onOnline) { root.removeEventListener("online", ed.onOnline); root.removeEventListener("offline", ed.onOnline); }
        ed = null;
        setActive(null);
    }

    function renderEditor(id) {
        var raw = host.get(id);
        if (!raw) {
            container.innerHTML = isTplMode()
                ? '<section class="trl"><div class="trl-empty"><p><strong>No encontramos esa plantilla.</strong></p><p>Puede haberse eliminado en otro dispositivo.</p><button type="button" class="tb-btn" data-nav="trlab_plantillas">Ir a Plantillas</button></div></section>'
                : '<section class="trl"><div class="trl-empty"><p><strong>No encontramos ese entrenamiento.</strong></p><p>Puede haberse eliminado en otro dispositivo.</p><button type="button" class="tb-btn" data-nav="trlab_lista">Ir a Mis entrenamientos</button></div></section>';
            bindCommon(container.querySelector(".trl"));
            return;
        }
        if (ed && String(ed.t.id) !== String(raw.id)) closeEditor();
        var opening = pendingOpen || {};
        pendingOpen = null;
        var keepUi = ed && String(ed.t.id) === String(raw.id) ? ed : null;
        ed = {
            t: C().normalize(raw),
            baseUpdatedAt: keepUi ? keepUi.baseUpdatedAt : (raw.updated_at || null),
            status: keepUi ? keepUi.status : "idle",
            timer: null,
            selected: keepUi ? keepUi.selected : null,
            lib: keepUi ? keepUi.lib : { q: "", area: "", shown: 40, more: false },
            targetSection: keepUi ? keepUi.targetSection : null,
            panel: opening.libraryFirst ? "lib" : (keepUi ? keepUi.panel : "plan"),
            inspectorOpen: keepUi ? keepUi.inspectorOpen : true,
            setupOpen: keepUi ? keepUi.setupOpen : !raw.bloques || !raw.bloques.length,
            suggestCond: opening.suggestCond || null,
            addLocks: {},
            pendingRemote: false,
            mode: isTplMode() ? "template" : "training",
            host: host
        };
        if (!ed.targetSection || !C().findSection(ed.t, ed.targetSection)) ed.targetSection = ed.t.secciones[0] ? ed.t.secciones[0].id : null;
        // Una plantilla nunca es destino del «Añadir al entrenamiento» de la Academia.
        if (ed.mode === "training") setActive(ed.t.id);
        container.innerHTML =
            '<section class="trl trl-editor' + (ed.mode === "template" ? " trl-editor--tpl" : "") + '" data-panel="' + ed.panel + '" data-inspector="' + (ed.inspectorOpen ? "open" : "closed") + '">' +
            '<header class="trl-topbar"></header>' +
            '<div class="trl-mobtabs" role="tablist" aria-label="Paneles del editor">' +
            '<button type="button" role="tab" data-panel-btn="lib">' + icon("book") + "Biblioteca</button>" +
            '<button type="button" role="tab" data-panel-btn="plan">' + icon("list") + "Sesión</button>" +
            '<button type="button" role="tab" data-panel-btn="insp">' + icon("eye") + "Detalle</button></div>" +
            '<div class="trl-workspace">' +
            '<aside class="trl-lib" aria-label="Biblioteca de ejercicios"></aside>' +
            '<main class="trl-plan" aria-label="Sesión"></main>' +
            '<aside class="trl-insp" aria-label="Detalle del elemento seleccionado"></aside>' +
            "</div></section>";
        ed.root = container.querySelector(".trl-editor");
        applyLayout();
        if (root.ResizeObserver) {
            ed.resizeObs = new root.ResizeObserver(applyLayout);
            ed.resizeObs.observe(ed.root);
        }
        if (!keepUi && !opening.libraryFirst) ed.inspectorOpen = !isDrawer() && !isNarrow();
        ed.root.setAttribute("data-inspector", ed.inspectorOpen ? "open" : "closed");
        var focusBlock = host.takeFocusBlock ? host.takeFocusBlock() : null;
        if (focusBlock != null && C().findItem(ed.t, focusBlock)) ed.selected = { type: "item", id: focusBlock };
        renderTopbar();
        renderPlan();
        renderLibrary();
        renderInspector();
        syncPanels();
        bindEditor();
        if (focusBlock != null && ed.selected) {
            var card = ed.root.querySelector('.trl-item[data-item="' + cssEsc(String(focusBlock)) + '"]');
            if (card) setTimeout(function () { card.scrollIntoView({ block: "center" }); card.classList.add("is-flash"); }, 40);
        }
        if (opening.libraryFirst) {
            var q = ed.root.querySelector('.trl-lib input[name="q"]');
            if (q) setTimeout(function () { q.focus(); }, 60);
        }
        consumeRoutineImport();
    }

    function editorTitle() { return ed.t.nombre || (ed.mode === "template" ? "Plantilla sin nombre" : "Entrenamiento sin nombre"); }
    function editorRoute(id) { return (isTplMode() ? "trlab_plantilla__" : "trlab_editor__") + id; }

    var SAVE_LABEL = {
        idle: ["", "Sin cambios"],
        pending: ["pending", "Cambios pendientes"],
        saving: ["saving", "Guardando…"],
        saved: ["ok", "Guardado"],
        local: ["ok", "Guardado en este dispositivo"],
        offline: ["warn", "Sin conexión · guardado en el dispositivo"],
        error: ["error", "Error al guardar"],
        conflict: ["error", "Cambió en otro dispositivo"]
    };

    function saveStatusHtml() {
        var s = SAVE_LABEL[ed.status] || SAVE_LABEL.idle;
        var extra = ed.status === "error" || ed.status === "conflict" ? '<button type="button" class="trl-link" data-retry>' + (ed.status === "conflict" ? "Resolver" : "Reintentar") + "</button>" : "";
        var when = ed.status === "saved" && ed.savedAt ? " · " + ed.savedAt : "";
        return '<span class="trl-save trl-save--' + s[0] + '" role="status" aria-live="polite"><span class="trl-save-dot" aria-hidden="true"></span>' + esc(s[1] + when) + "</span>" + extra;
    }

    /** Volver: si el editor se abrió desde Season Lab, regresa ahí (y a la misma posición). */
    function backBtnHtml() {
        var back = host.backTarget ? host.backTarget() : null;
        if (back) return '<button type="button" class="trl-icon-btn" data-goback aria-label="' + esc(back.label) + '" title="' + esc(back.label) + '">' + icon("back") + "</button>";
        return '<button type="button" class="trl-icon-btn" data-nav="trlab_lista" aria-label="Volver a Mis entrenamientos">' + icon("back") + "</button>";
    }

    function renderTopbar() {
        var t = ed.t;
        var tl = C().timeline(t);
        var target = tl.target;
        var pct = target ? Math.min(100, Math.round(tl.total / target * 100)) : 0;
        var bar = ed.root.querySelector(".trl-topbar");
        var tpl = ed.mode === "template";
        bar.innerHTML =
            '<div class="trl-topbar-row">' +
            (tpl ? '<button type="button" class="trl-icon-btn" data-nav="trlab_plantillas" aria-label="Volver a Plantillas">' + icon("back") + "</button>"
                : backBtnHtml()) +
            '<div class="trl-title"><label class="trl-sr" for="trl-name">' + (tpl ? "Nombre de la plantilla" : "Nombre del entrenamiento") + "</label>" +
            '<input id="trl-name" class="trl-name" name="nombre" value="' + esc(t.nombre || "") + '" placeholder="' + (tpl ? "Plantilla sin nombre" : "Entrenamiento sin nombre") + '" maxlength="140" data-field="nombre">' +
            '<div class="trl-title-meta">' + (tpl ? '<span class="trl-tpl-badge">' + icon("layers") + "Plantilla · " + esc(templateKindLabel(t.tipo_plantilla)) + "</span>"
                : '<select class="trl-status-select" data-field="estado" aria-label="Estado del entrenamiento">' +
            (!t.estado ? '<option value="" selected>Sin estado</option>' : "") +
            C().STATUSES.map(function (s) { return '<option value="' + s[0] + '"' + (t.estado === s[0] ? " selected" : "") + ">" + esc(s[1]) + "</option>"; }).join("") + "</select>") +
            '<span class="trl-save-slot">' + saveStatusHtml() + "</span></div></div>" +
            '<div class="trl-dur" title="Duración planificada / objetivo">' +
            '<span class="trl-dur-num"><strong>' + tl.total + "</strong>" + (target ? " / " + target : "") + " min</span>" +
            (target ? '<span class="trl-dur-bar' + (tl.over ? " is-over" : "") + '" role="progressbar" aria-label="Duración planificada" aria-valuemin="0" aria-valuemax="' + target + '" aria-valuenow="' + tl.total + '"><span style="width:' + pct + '%"></span></span>' +
                '<span class="trl-dur-sub' + (tl.over ? " is-over" : "") + '">' + (tl.over ? "+" + tl.over + " min sobre el objetivo" : tl.remaining + " min disponibles") + "</span>"
                : '<span class="trl-dur-sub">Sin duración objetivo</span>') +
            "</div>" +
            '<div class="trl-topbar-actions">' +
            '<button type="button" class="tb-btn tb-btn--small" data-save>' + icon("save") + '<span class="trl-hide-sm">Guardar</span></button>' +
            '<button type="button" class="tb-btn tb-btn--small" data-preview>' + icon("eye") + '<span class="trl-hide-sm">Vista previa</span></button>' +
            (tpl ? '<button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-tpl-use-ed>' + icon("plus") + '<span class="trl-hide-sm">Usar plantilla</span></button>'
                : '<button type="button" class="tb-btn tb-btn--small" data-court-open title="Usar este entrenamiento en la cancha">' + icon("play") + '<span class="trl-hide-sm">Modo cancha</span></button>' +
                  '<button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-pdf>' + icon("download") + '<span class="trl-hide-sm">Descargar</span></button>') +
            '<button type="button" class="trl-icon-btn" data-ed-menu aria-haspopup="menu" aria-label="Más acciones">' + icon("dots") + "</button>" +
            '<button type="button" class="trl-icon-btn trl-insp-toggle" data-toggle-insp aria-pressed="' + (ed.inspectorOpen ? "true" : "false") + '" aria-label="Mostrar u ocultar el panel de detalle">' + icon("panel") + "</button>" +
            "</div></div>";
    }

    function updateSaveSlot() {
        var slot = ed && ed.root.querySelector(".trl-save-slot");
        if (slot) slot.innerHTML = saveStatusHtml();
    }

    function refreshDuration() {
        // Barra superior y cronología sin redibujar todo el editor.
        var nameFocused = root.document.activeElement && root.document.activeElement.id === "trl-name";
        if (!nameFocused) renderTopbar(); else updateSaveSlot();
    }

    // ---------------- Sesión (panel central) ----------------
    function condSummary(t) {
        var s = Ex() ? Ex().describeConditions(t) : "";
        var c = t.condiciones || {};
        var extra = [];
        if (c.balones != null && c.balones !== "") extra.push(c.balones + " balones");
        if (c.conos != null && c.conos !== "") extra.push(c.conos + " conos");
        return [s].concat(extra).filter(Boolean).join(" · ");
    }

    function setupHtml() {
        var t = ed.t;
        var o = t.objetivos || {};
        var c = t.condiciones || {};
        var ctx = t.contexto || {};
        var mats = ["Balones", "Conos"].concat((catalog().facets.materiales || []).filter(function (m) { return ["Balones", "Conos"].indexOf(m) < 0; }));
        var cats = host.categories();
        var ciclos = host.ciclos ? host.ciclos() : [];
        var sum = (ed.mode === "template" ? [t.categoria || "Cualquier categoría", t.duracion_objetivo ? t.duracion_objetivo + " min objetivo" : null]
            : [t.fecha ? fmtDate(t) : "Sin fecha", t.hora, t.categoria || "Sin categoría", t.duracion_objetivo ? t.duracion_objetivo + " min objetivo" : null]).filter(Boolean).join(" · ");
        var cond = condSummary(t);
        var sug = ed.suggestCond && !cond ? '<div class="trl-suggest"><span>¿Usar las condiciones de «' + esc(ed.suggestCond.from.nombre || "tu último entrenamiento") + "» (" + esc(Ex() ? Ex().describeConditions(ed.suggestCond.from) : "") + ")?</span>" +
            '<button type="button" class="tb-btn tb-btn--small" data-use-cond>Usar</button><button type="button" class="trl-link" data-dismiss-cond>No</button></div>' : "";
        return '<details class="trl-setup"' + (ed.setupOpen ? " open" : "") + ">" +
            '<summary><span class="trl-setup-title">Datos de la sesión</span><span class="trl-setup-sum">' + esc(sum) + (o.principal ? " · " + esc(o.principal) : "") + "</span>" + icon("chevron", "trl-chev") + "</summary>" +
            '<div class="trl-setup-body">' + sug +
            '<div class="trl-grid">' +
            (ed.mode === "template" ? "" :
            '<label class="tb-field"><span>Fecha</span><input type="date" data-field="fecha" value="' + esc(t.fecha || "") + '"></label>' +
            '<label class="tb-field"><span>Horario</span><input type="time" data-field="hora" value="' + esc(t.hora || "") + '"></label>') +
            '<label class="tb-field"><span>Equipo o categoría</span><input data-field="categoria" list="trl-cats-ed" value="' + esc(t.categoria || "") + '" placeholder="Ej: U15"><datalist id="trl-cats-ed">' + cats.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist></label>" +
            '<label class="tb-field"><span>Duración objetivo (min)</span><input type="number" min="0" max="300" step="5" data-field="duracion_objetivo" value="' + esc(t.duracion_objetivo || "") + '" inputmode="numeric"></label>' +
            '<label class="tb-field"><span>Lugar</span><input data-field="lugar" value="' + esc(t.lugar || "") + '" placeholder="Opcional"></label>' +
            "</div>" +
            (ed.mode === "template" ? '<label class="tb-field"><span>Descripción de la plantilla</span><textarea rows="2" maxlength="500" data-field="descripcion" placeholder="Para qué grupo o momento la pensaste">' + esc(t.descripcion || "") + "</textarea></label>" : "") +
            '<label class="tb-field"><span>Objetivo principal</span><input data-field="objetivos.principal" value="' + esc(o.principal || "") + '" placeholder="Ej: Crear ventajas y finalizar con la mano menos hábil"></label>' +
            '<details class="trl-sub"><summary>Más objetivos' + (asList(o.secundarios).length + asList(o.contenidos).length + asList(o.reforzar).length ? " (" + (asList(o.secundarios).length + asList(o.contenidos).length + asList(o.reforzar).length) + ")" : "") + "</summary>" +
            '<div class="trl-grid trl-grid--2">' +
            '<label class="tb-field"><span>Objetivos secundarios (uno por línea)</span><textarea rows="3" data-field="objetivos.secundarios" data-lines>' + esc(asList(o.secundarios).join("\n")) + "</textarea></label>" +
            '<label class="tb-field"><span>Contenidos prioritarios</span><textarea rows="3" data-field="objetivos.contenidos" data-lines>' + esc(asList(o.contenidos).join("\n")) + "</textarea></label>" +
            '<label class="tb-field"><span>Aspectos a reforzar</span><textarea rows="3" data-field="objetivos.reforzar" data-lines>' + esc(asList(o.reforzar).join("\n")) + "</textarea></label>" +
            "</div></details>" +
            '<details class="trl-sub"' + (cond ? "" : " open") + "><summary>Condiciones reales" + (cond ? ": <strong>" + esc(cond) + "</strong>" : "") + "</summary>" +
            '<p class="ac-muted trl-note">Sirven para revisar la compatibilidad de los ejercicios. Son de esta sesión: no cambian los datos del equipo.</p>' +
            '<div class="trl-grid">' +
            '<label class="tb-field"><span>Jugadores</span><input type="number" min="1" max="40" data-field="condiciones.jugadores" data-num value="' + esc(c.jugadores != null ? c.jugadores : "") + '" inputmode="numeric"></label>' +
            '<label class="tb-field"><span>Espacio</span><select data-field="condiciones.espacio"><option value="">Sin indicar</option><option value="half"' + (c.espacio === "half" ? " selected" : "") + '>Media cancha</option><option value="full"' + (c.espacio === "full" ? " selected" : "") + ">Cancha completa</option></select></label>" +
            '<label class="tb-field"><span>Aros</span><input type="number" min="0" max="12" data-field="condiciones.aros" data-num value="' + esc(c.aros != null ? c.aros : "") + '" inputmode="numeric"></label>' +
            '<label class="tb-field"><span>Balones</span><input type="number" min="0" max="60" data-field="condiciones.balones" data-num value="' + esc(c.balones != null ? c.balones : "") + '" inputmode="numeric"></label>' +
            '<label class="tb-field"><span>Conos</span><input type="number" min="0" max="100" data-field="condiciones.conos" data-num value="' + esc(c.conos != null ? c.conos : "") + '" inputmode="numeric"></label>' +
            "</div>" +
            '<fieldset class="trl-mats"><legend>Materiales disponibles</legend>' + mats.map(function (m) {
                var on = Array.isArray(c.materiales) && c.materiales.indexOf(m) >= 0;
                return '<label class="trl-check"><input type="checkbox" data-mat value="' + esc(m) + '"' + (on ? " checked" : "") + "> " + esc(m) + "</label>";
            }).join("") + "</fieldset>" +
            '<div class="trl-grid trl-grid--2"><label class="tb-field"><span>Otros materiales</span><input data-field="condiciones.otros" value="' + esc(c.otros || "") + '"></label>' +
            '<label class="tb-field"><span>Restricciones particulares</span><input data-field="condiciones.restricciones" value="' + esc(c.restricciones || "") + '" placeholder="Ej: compartimos cancha la primera media hora"></label></div>' +
            "</details>" +
            '<details class="trl-sub"><summary>Contexto y notas</summary><div class="trl-grid trl-grid--2">' +
            '<label class="tb-field"><span>Nivel del grupo</span><input data-field="contexto.nivel" value="' + esc(ctx.nivel || "") + '"></label>' +
            '<label class="tb-field"><span>Momento de la temporada</span><input data-field="contexto.momento" value="' + esc(ctx.momento || "") + '" placeholder="Ej: pretemporada"></label>' +
            '<label class="tb-field"><span>Trabajado anteriormente</span><textarea rows="2" data-field="contexto.trabajado">' + esc(ctx.trabajado || "") + "</textarea></label>" +
            '<label class="tb-field"><span>Necesidades particulares</span><textarea rows="2" data-field="contexto.necesidades">' + esc(ctx.necesidades || "") + "</textarea></label>" +
            '<label class="tb-field trl-span2"><span>Notas generales</span><textarea rows="2" data-field="notas_generales">' + esc(t.notas_generales || "") + "</textarea></label>" +
            (ciclos.length ? '<label class="tb-field"><span>Ciclo (planificación anual)</span><select data-field="ciclo_id" data-idval><option value="">Sin ciclo</option>' + ciclos.map(function (x) {
                return '<option value="' + esc(x.ciclo.id) + '"' + (t.ciclo_id != null && String(t.ciclo_id) === String(x.ciclo.id) ? " selected" : "") + ">" + esc(x.planificacionNombre + " · " + x.ciclo.nombre) + "</option>";
            }).join("") + "</select></label>" : "") +
            "</div></details>" +
            "</div></details>";
    }

    function timelineHtml() {
        var tl = C().timeline(ed.t);
        var total = Math.max(tl.total, tl.target || 0) || 1;
        var segs = tl.sections.filter(function (s) { return s.minutes > 0; });
        return '<section class="trl-timeline" aria-label="Cronología de la sesión">' +
            '<div class="trl-tl-bar">' + (segs.length ? segs.map(function (s) {
                return '<span class="trl-tl-seg" style="width:' + (s.minutes / total * 100) + "%;--c:" + C().colorHex(s.section.color) + '" title="' + esc(s.section.nombre + " · " + s.minutes + " min") + '"><span>' + esc(s.section.nombre) + "</span></span>";
            }).join("") : '<span class="trl-tl-empty">La cronología aparece cuando sumás actividades.</span>') +
            (tl.target && tl.total < tl.target ? '<span class="trl-tl-free" style="width:' + ((tl.target - tl.total) / total * 100) + '%"><span>' + (tl.target - tl.total) + " min libres</span></span>" : "") +
            (tl.target && tl.over ? '<span class="trl-tl-target" style="left:' + (tl.target / total * 100) + '%" aria-hidden="true"></span>' : "") +
            "</div>" +
            (segs.length ? '<ol class="trl-tl-list">' + segs.map(function (s) {
                return '<li><span class="trl-dot" style="--c:' + C().colorHex(s.section.color) + '" aria-hidden="true"></span><span class="trl-tl-clock">' + C().fmtClock(s.start) + "–" + C().fmtClock(s.end) + "</span> " + esc(s.section.nombre) + ' <span class="ac-muted">· ' + s.minutes + " min</span></li>";
            }).join("") + "</ol>" : "") +
            (tl.over ? '<p class="trl-over" role="alert">' + icon("warn") + "La sesión supera la duración objetivo por " + tl.over + " min. Podés guardarla igual.</p>" : "") +
            "</section>";
    }

    function itemCard(b, slot, tl) {
        var it = itemForBlock(b);
        var r = b.academy_ref;
        var m = it ? it.ex.meta : null;
        var pause = C().isPause(b);
        var sel = ed.selected && ed.selected.type === "item" && String(ed.selected.id) === String(b.id);
        var chips = [];
        if (m) {
            chips.push(esc(catalog().byKey[it.key].row.topic || m.fundamento));
            chips.push(esc(m.level));
            chips.push(icon("users") + esc(m.minPlayers + (m.maxPlayers ? "–" + m.maxPlayers : "+")));
        } else if (r) {
            chips.push('<span class="trl-chip-warn">Ya no está en la biblioteca</span>');
        } else if (!pause) {
            chips.push(b.procedencia === "propia" || !r ? "Actividad propia" : "");
        }
        if (r && r.variant_label) chips.push('<span class="trl-chip-var">' + esc(r.variant_label) + "</span>");
        if (b.carga && root.BasketPhysical) chips.push('<span class="trl-chip-load" title="Carga de trabajo">' + esc(root.BasketPhysical.loadSummary(b.carga)) + "</span>");
        if (b.observaciones) chips.push('<span class="trl-chip-note" title="Tiene observaciones">' + icon("note") + "Notas</span>");
        if (Array.isArray(b.play_ids) && b.play_ids.length) chips.push(icon("board") + b.play_ids.length + " jugada(s)");
        var warn = Array.isArray(b.incompatibilidades) && b.incompatibilidades.length;
        var clock = tl ? C().fmtClock(tl.start) + "–" + C().fmtClock(tl.end) : "";
        return '<li class="trl-item' + (pause ? " trl-item--pause" : "") + (sel ? " is-selected" : "") + '" data-item="' + esc(b.id) + '">' +
            '<button type="button" class="trl-grip" data-drag="item" aria-label="Mover «' + esc(b.titulo || "actividad") + '». Arrastrá o usá las flechas arriba y abajo.">' + icon("grip") + "</button>" +
            (pause ? '<span class="trl-thumb trl-thumb--pause" aria-hidden="true">' + icon("drop") + "</span>" : thumbHtml(r && r.article_id, r && r.board_id)) +
            '<button type="button" class="trl-item-main" data-select="' + esc(b.id) + '">' +
            '<span class="trl-item-title">' + esc(b.titulo || "Sin título") + (warn ? ' <span class="trl-warn-ic" title="Añadido con incompatibilidades">' + icon("warn") + "</span>" : "") + "</span>" +
            '<span class="trl-item-chips">' + chips.filter(Boolean).map(function (c) { return "<span>" + c + "</span>"; }).join("") + "</span>" +
            "</button>" +
            '<span class="trl-item-clock" aria-label="Horario dentro de la sesión">' + clock + "</span>" +
            '<span class="trl-minutes" role="group" aria-label="Duración de «' + esc(b.titulo || "actividad") + '»">' +
            '<button type="button" class="trl-step" data-min="-1" data-id="' + esc(b.id) + '" aria-label="Restar un minuto">−</button>' +
            '<input type="number" min="1" max="240" class="trl-min-input" data-min-input="' + esc(b.id) + '" value="' + esc(Number(b.duracion_minutos) || 0) + '" aria-label="Minutos" inputmode="numeric"><span class="trl-min-unit">min</span>' +
            '<button type="button" class="trl-step" data-min="1" data-id="' + esc(b.id) + '" aria-label="Sumar un minuto">+</button></span>' +
            '<button type="button" class="trl-icon-btn trl-menu-btn" data-menu="item" data-id="' + esc(b.id) + '" aria-haspopup="menu" aria-label="Más acciones para «' + esc(b.titulo || "actividad") + '»">' + icon("dots") + "</button>" +
            "</li>";
    }

    function sectionHtml(s, tlSec, idx, n) {
        var collapsed = !!s.colapsada;
        var items = tlSec.items;
        var target = ed.targetSection === s.id;
        return '<section class="trl-sec' + (collapsed ? " is-collapsed" : "") + (target ? " is-target" : "") + '" data-sec="' + esc(s.id) + '" style="--c:' + C().colorHex(s.section ? s.section.color : s.color) + '">' +
            '<header class="trl-sec-head">' +
            '<button type="button" class="trl-grip" data-drag="section" aria-label="Mover el bloque «' + esc(s.nombre) + '». Arrastrá o usá las flechas.">' + icon("grip") + "</button>" +
            '<button type="button" class="trl-icon-btn trl-collapse" data-collapse="' + esc(s.id) + '" aria-expanded="' + (!collapsed) + '" aria-label="' + (collapsed ? "Expandir" : "Colapsar") + " el bloque «" + esc(s.nombre) + '»">' + icon("chevron") + "</button>" +
            '<span class="trl-dot" aria-hidden="true"></span>' +
            '<input class="trl-sec-name" value="' + esc(s.nombre) + '" data-sec-name="' + esc(s.id) + '" aria-label="Nombre del bloque" maxlength="80">' +
            '<span class="trl-sec-meta"><span class="trl-tl-clock">' + C().fmtClock(tlSec.start) + "–" + C().fmtClock(tlSec.end) + "</span> · " + tlSec.minutes + " min · " + tlSec.count + (tlSec.count === 1 ? " ejercicio" : " ejercicios") + "</span>" +
            '<button type="button" class="trl-icon-btn trl-menu-btn" data-menu="section" data-id="' + esc(s.id) + '" aria-haspopup="menu" aria-label="Más acciones del bloque «' + esc(s.nombre) + '»">' + icon("dots") + "</button>" +
            "</header>" +
            '<div class="trl-sec-body"' + (collapsed ? " hidden" : "") + ">" +
            '<ol class="trl-items" data-sec-list="' + esc(s.id) + '">' + (items.length ? items.map(function (x) { return itemCard(x.item, null, x); }).join("") : '<li class="trl-sec-empty">Sin actividades. Sumá ejercicios desde la biblioteca o arrastralos acá.</li>') + "</ol>" +
            '<div class="trl-sec-add">' +
            '<button type="button" class="tb-btn tb-btn--small' + (target ? " tb-btn--accent" : "") + '" data-target="' + esc(s.id) + '">' + icon("plus") + (target ? "Destino de la biblioteca" : "Añadir ejercicios acá") + "</button>" +
            '<button type="button" class="tb-btn tb-btn--small" data-custom="' + esc(s.id) + '">' + icon("note") + "Actividad propia</button>" +
            '<button type="button" class="tb-btn tb-btn--small" data-pause="' + esc(s.id) + '">' + icon("drop") + "Pausa</button>" +
            "</div></div></section>";
    }

    function renderPlan(opts) {
        opts = opts || {};
        var plan = ed.root.querySelector(".trl-plan");
        var scrollTop = plan.scrollTop;
        var tl = C().timeline(ed.t);
        var keepSetup = plan.querySelector(".trl-setup");
        if (keepSetup) ed.setupOpen = keepSetup.open;
        plan.innerHTML =
            (opts.keepSetup && keepSetup ? "" : setupHtml()) +
            continuityHtml() +
            timelineHtml() +
            '<div class="trl-secs">' + (ed.t.secciones.length ? ed.t.secciones.map(function (s, i) { return sectionHtml(s, tl.sections[i], i, ed.t.secciones.length); }).join("")
                : '<div class="trl-empty trl-empty--plan"><p><strong>La sesión no tiene bloques todavía.</strong></p><p>Creá tu propia estructura: los bloques son tuyos, ninguno es obligatorio.</p></div>') + "</div>" +
            '<div class="trl-addsec">' +
            '<label class="trl-sr" for="trl-preset">Tipo de bloque</label><select id="trl-preset" class="trl-preset"><option value="">Bloque en blanco</option>' + C().SECTION_PRESETS.map(function (p) { return '<option value="' + esc(p.nombre) + '">' + esc(p.nombre) + "</option>"; }).join("") + "</select>" +
            '<button type="button" class="tb-btn" data-add-sec>' + icon("plus") + "Añadir bloque</button></div>";
        if (opts.keepSetup && keepSetup) plan.insertBefore(keepSetup, plan.firstChild);
        plan.scrollTop = scrollTop;
        observeThumbs(plan);
        if (opts.focus) {
            var f = plan.querySelector(opts.focus);
            if (f) f.focus();
        }
    }

    /** Sesión anterior y siguiente de la misma categoría, para planificar con continuidad. */
    function continuityHtml() {
        if (ed.mode !== "training" || !ed.t.categoria || !ed.t.fecha) return "";
        var n = C().neighbors(host.list(), ed.t);
        var pend = C().previousPending(host.list(), ed.t);
        var pendHtml = pend ? '<button type="button" class="trl-cont-item trl-cont-pend" data-nav="trlab_editor__' + esc(pend.id) + '"><span class="trl-cont-label">Para retomar · evaluación del ' + esc(fmtDate({ fecha: pend.fecha })) + "</span><strong>" + esc(pend.texto) + '</strong><span class="trl-cont-meta">' + esc(pend.nombre || "Sesión anterior") + "</span></button>" : "";
        if (!n.prev && !n.next) return pendHtml ? '<div class="trl-cont">' + pendHtml + "</div>" : "";
        function one(t, label) {
            if (!t) return "";
            var o = t.objetivos || {};
            var tp = C().trainingTopics(t, topicOfBlock);
            return '<button type="button" class="trl-cont-item" data-nav="trlab_editor__' + esc(t.id) + '">' +
                '<span class="trl-cont-label">' + esc(label) + " · " + esc(fmtDate(t)) + "</span>" +
                "<strong>" + esc(t.nombre || "Sin nombre") + "</strong>" +
                '<span class="trl-cont-meta">' + esc([o.principal, tp.slice(0, 3).join(", ")].filter(Boolean).join(" · ") || C().exerciseCount(t) + " ejercicios · " + C().totalMinutes(t) + " min") + "</span></button>";
        }
        return '<div class="trl-cont" aria-label="Continuidad con otras sesiones de ' + esc(ed.t.categoria) + '">' + pendHtml + one(n.prev, "Sesión anterior") + one(n.next, "Próxima sesión") + "</div>";
    }

    function openEditorMenu(btn) {
        var t = ed.t;
        if (ed.mode === "template") {
            popMenu(btn, [["use", "Crear entrenamiento con esta plantilla", "plus"], ["dup", "Duplicar plantilla", "copy"], ["preview", "Vista previa", "eye"], ["del", "Eliminar plantilla", "trash", true]], function (m) {
                if (m === "use") useTemplateFromEditor();
                else if (m === "dup") { flush(); var c = C().duplicateTemplate(t, { now: new Date().toISOString() }); host.saveTemplate(c); toast("Plantilla duplicada."); host.navigate("trlab_plantilla__" + c.id); }
                else if (m === "preview") { flush(); previewTraining(t); }
                else if (m === "del") confirmDeleteTemplate(t, function () { host.navigate("trlab_plantillas"); });
            });
            return;
        }
        popMenu(btn, [["court", "Modo cancha", "play"], ["ai", "Pedir propuesta al asistente", "spark"], ["routine", "Agregar una rutina", "plus"], ["analysis", "Análisis de la sesión", "chart"], ["offline", "Descargar copia sin conexión", "offline"], ["eval", ed.t.evaluacion ? "Editar evaluación" : "Evaluar sesión", "check"], ["tpl", "Guardar como plantilla", "layers"], ["dupdate", "Duplicar en otra fecha", "calendar"], ["cal", "Ver en el calendario", "calendar"]], function (m) {
            flush();
            if (m === "court") host.navigate("trlab_cancha__" + ed.t.id);
            else if (m === "analysis") host.navigate("trlab_analisis__" + ed.t.id);
            else if (m === "ai") openAssistantModal(ed.t);
            else if (m === "routine") openRoutinesModal();
            else if (m === "offline") downloadOffline(ed.t);
            else if (m === "eval") openEvaluationModal(host.get(ed.t.id) || ed.t, function (nt) { if (ed) ed.baseUpdatedAt = nt && nt.updated_at || ed.baseUpdatedAt; host.navigate("trlab_editor__" + nt.id); });
            else if (m === "tpl") saveAsTemplate(ed.t);
            else if (m === "dupdate") duplicateToDate(ed.t);
            else if (m === "cal") { calState.cursor = t.fecha || today(); calState.view = "semana"; host.navigate("trlab_calendario"); }
        });
    }

    function useTemplateFromEditor() {
        openNewModal({ path: "plantilla", templateId: ed.t.id });
    }

    // ---------------- Biblioteca integrada (panel izquierdo) ----------------
    function trainingConditions() {
        var cond = Ex() ? Ex().conditionsOf(ed.t) : {};
        var c = ed.t.condiciones || {};
        cond.materials = (cond.materials || []).slice();
        if (Number(c.balones) > 0 && cond.materials.indexOf("Balones") < 0) cond.materials.push("Balones");
        if (Number(c.conos) > 0 && cond.materials.indexOf("Conos") < 0) cond.materials.push("Conos");
        return cond;
    }

    function compatFor(item, adaptationId) {
        if (!Ex() || !Ex().hasConditions(ed.t)) return C().compatState(null);
        return C().compatState(Ex().checkCompatibility(item.ex, trainingConditions(), adaptationId || null));
    }

    function compatBadge(st) {
        var ic = st.id === "compatible" ? "check" : st.id === "adaptar" ? "warn" : "clock";
        var label = st.id === "adaptar" && st.alternatives && st.alternatives.length ? "Hay adaptación compatible" : st.label;
        return '<span class="trl-compat trl-compat--' + st.id + '">' + icon(ic) + esc(label) + "</span>";
    }

    function libFilters() { return ed.lib; }

    function renderLibrary() {
        var lib = ed.root.querySelector(".trl-lib");
        var f = libFilters();
        var cat = catalog();
        var physCount = cat.index.filter(function (r) { return r.source === "fisica"; }).length;
        var areaOpts = '<option value="">Todas las áreas (' + cat.items.length + ")</option>" +
            (physCount ? '<option value="basquet"' + (f.area === "basquet" ? " selected" : "") + ">Todo básquet: técnica y táctica (" + (cat.items.length - physCount) + ")</option>" +
                '<option value="fisica"' + (f.area === "fisica" ? " selected" : "") + ">Toda la preparación física (" + physCount + ")</option>" : "") +
            ["Fundamentos", "Tactical Lab", "Preparación física", "Otros"].map(function (g) {
            var list = cat.areas.filter(function (a) { return a.group === g; });
            if (!list.length) return "";
            return '<optgroup label="' + esc(g) + '">' + list.map(function (a) {
                return '<option value="' + esc(a.id) + '"' + (f.area === a.id ? " selected" : "") + (a.count ? "" : " disabled") + ">" + esc(a.label) + " (" + a.count + ")</option>";
            }).join("") + "</optgroup>";
        }).join("");
        var E = Ex();
        var sel = function (name, list, labelFn, empty) {
            return '<select name="' + name + '"><option value="">' + esc(empty) + "</option>" + list.map(function (v) {
                var id = Array.isArray(v) ? v[0] : v;
                return '<option value="' + esc(id) + '"' + (f[name] === id ? " selected" : "") + ">" + esc(labelFn ? labelFn(v) : v) + "</option>";
            }).join("") + "</select>";
        };
        lib.innerHTML =
            '<div class="trl-lib-head"><h3>Biblioteca</h3><button type="button" class="trl-icon-btn trl-only-mob" data-panel-btn="plan" aria-label="Cerrar biblioteca">' + icon("x") + "</button></div>" +
            '<form class="trl-lib-form" role="search" aria-label="Buscar ejercicios">' +
            '<label class="trl-f trl-f--q"><span class="trl-sr">Buscar ejercicios</span>' + icon("search") + '<input type="search" name="q" value="' + esc(f.q || "") + '" placeholder="Nombre, fundamento, concepto…" autocomplete="off"></label>' +
            '<label class="trl-f"><span class="trl-sr">Área</span><select name="area">' + areaOpts + "</select></label>" +
            '<div class="trl-toggles">' +
            [["favoritos", "Favoritos"], ["recientes", "Recientes"], ["pizarra", "Con pizarra"], ["compatibles", "Compatibles"]].map(function (x) {
                return '<label class="trl-toggle"><input type="checkbox" name="' + x[0] + '"' + (f[x[0]] ? " checked" : "") + "><span>" + esc(x[1]) + "</span></label>";
            }).join("") + "</div>" +
            '<details class="trl-lib-more"' + (f.more ? " open" : "") + "><summary>Más filtros</summary><div class=\"trl-lib-grid\">" +
            '<label class="trl-f"><span>Nivel</span>' + sel("nivel", cat.facets.nivel || [], null, "Todos") + "</label>" +
            '<label class="trl-f"><span>Duración máx.</span><input type="number" name="duracion" min="1" max="120" value="' + esc(f.duracion || "") + '" placeholder="min"></label>' +
            '<label class="trl-f"><span>Jugadores</span><input type="number" name="jugadores" min="1" max="40" value="' + esc(f.jugadores || "") + '" placeholder="Ej: 12"></label>' +
            '<label class="trl-f"><span>Oposición</span><select name="oposicion"><option value="">Con y sin</option><option value="con"' + (f.oposicion === "con" ? " selected" : "") + '>Con oposición</option><option value="sin"' + (f.oposicion === "sin" ? " selected" : "") + ">Sin oposición</option></select></label>" +
            '<label class="trl-f"><span>Tipo de tarea</span>' + sel("tipo", E ? E.TASK_TYPES : [], function (v) { return v[1]; }, "Todos") + "</label>" +
            '<label class="trl-f"><span>Etapa</span>' + sel("etapa", E ? E.STAGES : [], function (v) { return v[1]; }, "Todas") + "</label>" +
            (root.BasketPhysical && physCount ? '<p class="trl-lib-sub">Preparación física</p>' +
                '<label class="trl-f"><span>Capacidad física</span>' + sel("capacidad", root.BasketPhysical.CAPACITIES, function (v) { return v[1]; }, "Todas") + "</label>" +
                '<label class="trl-f"><span>Modalidad</span>' + sel("modalidad", root.BasketPhysical.MODALITIES, function (v) { return v[1]; }, "Todas") + "</label>" +
                '<label class="trl-f"><span>Edad</span>' + sel("edad", root.BasketPhysical.AGES, null, "Todas") + "</label>" +
                '<label class="trl-f"><span>Materiales</span>' + sel("material", root.BasketPhysical.MATERIAL_FILTERS, function (v) { return v[1]; }, "Cualquiera") + "</label>" : "") +
            "</div></details>" +
            "</form>" +
            '<div class="trl-lib-needs"></div>' +
            '<div class="trl-lib-target"></div>' +
            '<p class="trl-lib-count ac-muted" aria-live="polite"></p>' +
            '<ul class="trl-lib-list"></ul>';
        var form = lib.querySelector(".trl-lib-form");
        var timer = null;
        function read() {
            var fd = new FormData(form);
            ed.lib = {
                q: fd.get("q") || "", area: fd.get("area") || "", nivel: fd.get("nivel") || "", duracion: fd.get("duracion") || "", jugadores: fd.get("jugadores") || "",
                oposicion: fd.get("oposicion") || "", tipo: fd.get("tipo") || "", etapa: fd.get("etapa") || "",
                capacidad: fd.get("capacidad") || "", modalidad: fd.get("modalidad") || "", edad: fd.get("edad") || "", material: fd.get("material") || "",
                favoritos: !!fd.get("favoritos"), recientes: !!fd.get("recientes"), pizarra: !!fd.get("pizarra"), compatibles: !!fd.get("compatibles"),
                more: lib.querySelector(".trl-lib-more").open, shown: 40
            };
        }
        form.addEventListener("input", function (e) {
            clearTimeout(timer);
            timer = setTimeout(function () { read(); drawLibList(); }, e.target.name === "q" ? 120 : 0);
        });
        form.addEventListener("change", function (e) { if (e.target.name === "q") return; read(); drawLibList(); });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        lib.querySelector(".trl-lib-needs").addEventListener("click", function (e) {
            var b = e.target.closest("[data-need-q]");
            if (!b) return;
            form.elements.q.value = b.getAttribute("data-need-q");
            read();
            drawLibList();
        });
        drawLibTarget();
        drawLibList();
        drawLibNeeds();
    }

    function drawLibTarget() {
        var box = ed.root.querySelector(".trl-lib-target");
        if (!box) return;
        if (!ed.t.secciones.length) { box.innerHTML = '<p class="ac-muted">Se crea un bloque «Parte principal» con el primer ejercicio.</p>'; return; }
        box.innerHTML = '<label class="trl-f"><span>Añadir a</span><select data-lib-target>' + ed.t.secciones.map(function (s) {
            return '<option value="' + esc(s.id) + '"' + (s.id === ed.targetSection ? " selected" : "") + ">" + esc(s.nombre) + "</option>";
        }).join("") + "</select></label>";
    }

    function drawLibList() {
        var lib = ed.root.querySelector(".trl-lib");
        if (!lib) return;
        var cat = catalog();
        var favSet = {};
        cat.items.forEach(function (it) { if (host.isFavorite(it.key)) favSet[it.key] = true; });
        var rec = C().recentExercises(host.list(), 30);
        var hasCond = Ex() && Ex().hasConditions(ed.t);
        var idx = C().searchLibrary(cat.items, cat.index, ed.lib, { Ex: Ex(), Ph: root.BasketPhysical || null, favSet: favSet, recentSet: rec.set, recentOrder: rec.order, conditions: hasCond ? trainingConditions() : null });
        var count = lib.querySelector(".trl-lib-count");
        count.textContent = idx.length + " de " + cat.items.length + " ejercicios" + (ed.lib.compatibles && !hasCond ? " · cargá las condiciones de la sesión para filtrar por compatibilidad" : "");
        var page = idx.slice(0, ed.lib.shown || 40);
        var ul = lib.querySelector(".trl-lib-list");
        if (!idx.length) {
            ul.innerHTML = '<li class="trl-empty trl-empty--lib"><p>' + (ed.lib.favoritos ? "No tenés ejercicios favoritos con estos filtros. Marcalos con ☆ desde su ficha." : ed.lib.recientes ? "Todavía no usaste ejercicios de la Academia en tus entrenamientos." : "Ningún ejercicio coincide. Probá con otra palabra o quitá filtros.") + "</p></li>";
            return;
        }
        ul.innerHTML = page.map(function (i) {
            var it = cat.items[i];
            var row = cat.index[i];
            var m = it.ex.meta;
            var selected = ed.selected && ed.selected.type === "lib" && ed.selected.key === it.key;
            return '<li class="trl-lib-item' + (selected ? " is-selected" : "") + '" data-key="' + esc(it.key) + '">' +
                thumbHtml(it.article.id, it.ex.board, "trl-thumb--lib") +
                '<button type="button" class="trl-lib-main" data-preview-key="' + esc(it.key) + '">' +
                '<span class="trl-lib-name">' + esc(it.ex.name) + (favSet[it.key] ? ' <span class="trl-fav-ic" title="Favorito">★</span>' : "") + "</span>" +
                '<span class="trl-lib-meta">' + esc(row.areaLabel) + " · " + esc(m.level) + " · " + esc(m.minutes[0] === m.minutes[1] ? m.minutes[0] : m.minutes[0] + "–" + m.minutes[1]) + " min · " + esc(m.minPlayers + (m.maxPlayers ? "–" + m.maxPlayers : "+")) + " jug.</span>" +
                (hasCond ? compatBadge(compatFor(it)) : "") +
                "</button>" +
                '<button type="button" class="tb-btn tb-btn--small trl-add-btn" data-quick-add="' + esc(it.key) + '" aria-label="Añadir «' + esc(it.ex.name) + '» al bloque elegido">' + icon("plus") + '<span>Añadir</span></button>' +
                "</li>";
        }).join("") + (idx.length > page.length ? '<li class="trl-lib-more-row"><button type="button" class="tb-btn tb-btn--small" data-lib-more>Mostrar más (' + (idx.length - page.length) + ")</button></li>" : "");
        observeThumbs(ul);
    }

    // ---------------- Inspector (panel derecho) ----------------
    function sectionOptions(selected) {
        return ed.t.secciones.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === selected ? " selected" : "") + ">" + esc(s.nombre) + "</option>"; }).join("");
    }

    function variantOptions(ex, current) {
        var E = Ex();
        var vars = E.variantList(ex);
        return '<option value="">Original</option>' + ["Adaptación", "Variante", "Progresión", "Regresión"].map(function (g) {
            var l = vars.filter(function (v) { return v.group === g; });
            if (!l.length) return "";
            return '<optgroup label="' + esc(g === "Adaptación" ? "Adaptaciones" : g === "Variante" ? "Variantes" : g === "Progresión" ? "Progresiones" : "Regresiones") + '">' +
                l.map(function (v) { return '<option value="' + esc(v.key) + '"' + (v.key === current ? " selected" : "") + ">" + esc(v.label) + (v.board ? " · con pizarra" : "") + "</option>"; }).join("") + "</optgroup>";
        }).join("");
    }

    function compatHtml(st) {
        if (!Ex() || !Ex().hasConditions(ed.t)) return '<div class="trl-compat-box trl-compat-box--insuficiente"><p>' + compatBadge(st) + '</p><p class="ac-muted">Cargá las condiciones de la sesión (jugadores, espacio, aros, materiales) para revisar la compatibilidad.</p></div>';
        var body = "";
        if (st.issues && st.issues.length) body += "<ul>" + st.issues.map(function (i) { return "<li>" + esc(i.text) + "</li>"; }).join("") + "</ul>";
        if (st.alternatives && st.alternatives.length) body += '<p>Adaptaciones que lo resuelven:</p><div class="trl-alts">' + st.alternatives.map(function (a) { return '<button type="button" class="tb-btn tb-btn--small" data-use-variant="ad:' + esc(a.id) + '">Usar «' + esc(a.label) + "»</button>"; }).join("") + "</div>";
        else if (st.id === "adaptar" && st.hard) body += '<p class="ac-muted">Podés incorporarlo igual: vos conocés tu cancha. Queda anotado en la actividad.</p>';
        if (st.unknown && st.unknown.length) body += '<p class="ac-muted">Sin datos de ' + esc(st.unknown.join(", ")) + ": esa parte no se pudo comprobar.</p>";
        return '<div class="trl-compat-box trl-compat-box--' + st.id + '"><p>' + compatBadge(st) + "</p>" + body + "</div>";
    }

    function mountFicha(slot, item, variantKey) {
        var F = root.BasketExerciseFicha;
        if (!F) { slot.innerHTML = '<p class="ac-muted">No se pudo cargar la ficha.</p>'; return; }
        var cat = root.BasketFundCatalog;
        F.render(slot, item, {
            isFavorite: host.isFavorite,
            setFavorite: function (k, on) { host.setFavorite(k, on); drawLibList(); },
            openInBoard: host.openInBoard || null,
            openArticle: function () { host.openExercisePage(item.key); },
            openLibrary: function () { host.openLibraryPage({}); },
            conceptName: function (id) { var c = cat && cat.getConcept(id); return c ? c.name : null; },
            openConcept: host.openConcept || null
        }, { variantKey: variantKey || "" });
        // Dentro del editor la ficha es de consulta: la ruta superior lleva a la página completa.
        var crumbs = slot.querySelector(".xf-crumbs");
        if (crumbs) crumbs.remove();
    }

    function renderInspector() {
        var box = ed.root.querySelector(".trl-insp");
        var sel = ed.selected;
        var head = '<div class="trl-insp-head"><h3>Detalle</h3><button type="button" class="trl-icon-btn" data-close-insp aria-label="Cerrar el panel de detalle">' + icon("x") + "</button></div>";
        if (!sel) {
            box.innerHTML = head + '<div class="trl-insp-empty"><p><strong>Elegí un ejercicio</strong> de la sesión o de la biblioteca para ver su ficha, su pizarra y la simulación.</p><p class="ac-muted">Acá también ajustás la duración, la variante y tus observaciones para esta sesión.</p></div>';
            return;
        }
        if (sel.type === "lib") return renderInspectorLib(box, head, sel.key);
        var b = C().findItem(ed.t, sel.id);
        if (!b) { ed.selected = null; return renderInspector(); }
        var it = itemForBlock(b);
        var tl = C().timeline(ed.t);
        var slot = null;
        tl.sections.forEach(function (s) { s.items.forEach(function (x) { if (x.item === b || String(x.item.id) === String(b.id)) slot = x; }); });
        var sec = C().findSection(ed.t, b.seccion_id);
        var common =
            '<p class="trl-insp-kicker"><span class="trl-dot" style="--c:' + C().colorHex(sec && sec.color) + '" aria-hidden="true"></span>' + esc(sec ? sec.nombre : "") + (slot ? " · " + C().fmtClock(slot.start) + "–" + C().fmtClock(slot.end) : "") + "</p>" +
            "<h4 class=\"trl-insp-title\">" + esc(b.titulo || "Sin título") + "</h4>";
        if (C().isPause(b)) {
            box.innerHTML = head + '<div class="trl-insp-body">' + common +
                '<div class="trl-grid trl-grid--2"><label class="tb-field"><span>Nombre</span><input data-ifield="titulo" value="' + esc(b.titulo || "") + '"></label>' +
                '<label class="tb-field"><span>Minutos</span><input type="number" min="1" max="60" data-ifield="duracion_minutos" value="' + esc(b.duracion_minutos) + '"></label></div>' +
                '<label class="tb-field"><span>Bloque</span><select data-ifield="seccion_id">' + sectionOptions(b.seccion_id) + "</select></label>" + "</div>";
            return;
        }
        if (!b.academy_ref) {
            var plays = host.plays ? host.plays() : [];
            var chosen = (b.play_ids || []).map(String);
            box.innerHTML = head + '<div class="trl-insp-body">' + common +
                '<p class="trl-origin trl-origin--own">Actividad propia de esta sesión</p>' +
                '<label class="tb-field"><span>Nombre</span><input data-ifield="titulo" value="' + esc(b.titulo || "") + '" maxlength="140"></label>' +
                '<div class="trl-grid trl-grid--2"><label class="tb-field"><span>Minutos</span><input type="number" min="1" max="240" data-ifield="duracion_minutos" value="' + esc(b.duracion_minutos) + '"></label>' +
                '<label class="tb-field"><span>Bloque</span><select data-ifield="seccion_id">' + sectionOptions(b.seccion_id) + "</select></label></div>" +
                '<label class="tb-field"><span>Organización, desarrollo y consignas</span><textarea rows="7" data-ifield="descripcion">' + esc(b.descripcion || "") + "</textarea></label>" +
                '<label class="tb-field"><span>Observaciones</span><textarea rows="2" data-ifield="observaciones">' + esc(b.observaciones || "") + "</textarea></label>" +
                '<fieldset class="trl-plays"><legend>Pizarras de tus jugadas guardadas</legend>' +
                (plays.length ? plays.map(function (p) {
                    var thumb = p.steps && p.steps[0] ? p.steps[0] : "";
                    return '<label class="trl-play"><input type="checkbox" data-play value="' + esc(p.id) + '"' + (chosen.indexOf(String(p.id)) >= 0 ? " checked" : "") + ">" +
                        (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy">' : '<span class="trl-thumb trl-thumb--empty">' + icon("board") + "</span>") + "<span>" + esc(p.name || "Jugada") + "</span></label>";
                }).join("") : '<p class="ac-muted">No tenés jugadas guardadas. Las que guardes en la pizarra táctica se pueden adjuntar acá y salen en la descarga.</p>') +
                "</fieldset></div>";
            return;
        }
        var r = b.academy_ref;
        var cues = Array.isArray(b.consignas_propias) ? b.consignas_propias.join("\n") : (b.consignas_propias || "");
        var html = head + '<div class="trl-insp-body">' + common;
        if (!it) {
            html += '<p class="trl-origin trl-origin--warn">' + icon("warn") + "Este ejercicio ya no está en la biblioteca. Se conserva lo que se guardó en la sesión.</p>" +
                '<pre class="trl-snapshot">' + esc(b.descripcion || "") + "</pre>";
        }
        html += '<section class="trl-insp-config" aria-label="Ajustes de esta sesión"><h5>Ajustes de esta sesión</h5>' +
            '<p class="ac-muted trl-note">Cambian solo este entrenamiento. El ejercicio original de la Academia no se modifica.</p>' +
            '<div class="trl-grid trl-grid--2"><label class="tb-field"><span>Minutos</span><input type="number" min="1" max="240" data-ifield="duracion_minutos" value="' + esc(b.duracion_minutos) + '"></label>' +
            '<label class="tb-field"><span>Bloque</span><select data-ifield="seccion_id">' + sectionOptions(b.seccion_id) + "</select></label></div>" +
            (it ? '<label class="tb-field"><span>Variante</span><select data-variant>' + variantOptions(it.ex, r.variant_key || "") + "</select></label>" : "") +
            (r.domain === "fisica" || (it && it.ex.physical) ? loadEditorHtml(b, it) : "") +
            '<label class="tb-field"><span>Observaciones</span><textarea rows="2" data-ifield="observaciones">' + esc(b.observaciones || "") + "</textarea></label>" +
            '<label class="tb-field"><span>Consignas para esta sesión (una por línea)</span><textarea rows="3" data-ifield="consignas_propias" data-lines placeholder="Si lo dejás vacío se usan las del ejercicio">' + esc(cues) + "</textarea></label>" +
            "</section>";
        if (it) {
            html += compatHtml(compatFor(it, variantAdaptation(it, r.variant_key))) +
                '<div class="trl-insp-links"><button type="button" class="trl-link" data-open-page="' + esc(it.key) + '">Abrir la ficha completa</button></div>' +
                '<p class="trl-origin">Contenido original de la Academia · ' + esc(it.article.title) + "</p>" +
                '<div class="trl-ficha-slot"></div>';
        }
        html += "</div>";
        box.innerHTML = html;
        if (it) mountFicha(box.querySelector(".trl-ficha-slot"), it, r.variant_key || "");
    }

    /** Carga de trabajo de un ejercicio físico en esta sesión (tiempo, repeticiones, series, recuperación, intensidad). */
    function loadEditorHtml(b, it) {
        var E = Ex();
        var P = root.BasketPhysical;
        var c = b.carga || {};
        var ages = it && it.ex.physical ? it.ex.physical.ages || [] : [];
        return '<fieldset class="trl-load"><legend>Carga de trabajo</legend>' +
            (ages.length && P ? '<label class="tb-field"><span>Proponer la carga de la categoría</span><select data-load-age><option value="">Elegí una categoría…</option>' +
                ages.map(function (a) { return '<option value="' + esc(a) + '"' + (b.carga_edad === a ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select></label>" : "") +
            '<div class="trl-grid trl-grid--2">' + (E && E.LOAD_INPUTS ? E.LOAD_INPUTS : []).map(function (f) {
                return '<label class="tb-field"><span>' + esc(f[1]) + '</span><input data-cfield="' + f[0] + '" maxlength="80" value="' + esc(c[f[0]] || "") + '" placeholder="' + esc(f[2]) + '"' + (f[0] === "i" ? ' list="trl-intensities"' : "") + "></label>";
            }).join("") + "</div>" +
            '<datalist id="trl-intensities"><option value="Baja"><option value="Moderada"><option value="Alta"><option value="Máxima"></datalist>' +
            "</fieldset>";
    }

    function onLoadField(el) {
        if (!ed.selected || ed.selected.type !== "item") return;
        var b = C().findItem(ed.t, ed.selected.id);
        if (!b) return;
        var c = Object.assign({ t: "", r: "", s: "", rec: "", i: "" }, b.carga || {});
        c[el.getAttribute("data-cfield")] = el.value;
        var clean = Ex().cleanLoad ? Ex().cleanLoad(c) : c;
        commit(C().updateItem(ed.t, b.id, { carga: clean }), { plan: true, insp: false });
    }

    function applyAgeLoad(age) {
        var b = ed.selected && C().findItem(ed.t, ed.selected.id);
        var it = b && itemForBlock(b);
        var P = root.BasketPhysical;
        if (!b || !it || !P || !age) return;
        var l = P.loadFor(it.ex, age);
        var clean = Ex().cleanLoad({ t: l.t, r: l.r, s: l.s, rec: l.rec, i: l.i });
        commit(C().updateItem(ed.t, b.id, { carga: clean, carga_edad: age }), { plan: true, insp: true });
        toast("Carga de " + age + " aplicada a esta sesión." + (l.n ? " " + l.n : ""));
    }

    function variantAdaptation(it, key) {
        var v = key ? Ex().variantByKey(it.ex, key) : null;
        return v ? v.adaptationId : null;
    }

    function renderInspectorLib(box, head, key) {
        var hit = catalog().byKey[key];
        if (!hit) { ed.selected = null; return renderInspector(); }
        var it = hit.item;
        var m = it.ex.meta;
        var sid = ed.targetSection;
        box.innerHTML = head + '<div class="trl-insp-body">' +
            '<p class="trl-insp-kicker">Biblioteca · ' + esc(hit.row.areaLabel) + "</p>" +
            '<h4 class="trl-insp-title">' + esc(it.ex.name) + "</h4>" +
            compatHtml(compatFor(it)) +
            '<form class="trl-insp-add" novalidate><h5>Añadir a la sesión</h5>' +
            '<div class="trl-grid trl-grid--2"><label class="tb-field"><span>Bloque</span><select name="sec">' + (ed.t.secciones.length ? sectionOptions(sid) : '<option value="">Parte principal (nuevo)</option>') + "</select></label>" +
            '<label class="tb-field"><span>Minutos</span><input type="number" name="min" min="1" max="240" value="' + esc(m.minutes ? m.minutes[1] : 10) + '"></label></div>' +
            '<label class="tb-field"><span>Variante</span><select name="variant">' + variantOptions(it.ex, "") + "</select></label>" +
            '<label class="tb-field"><span>Observaciones (opcional)</span><textarea name="notes" rows="2"></textarea></label>' +
            '<div class="trl-insp-actions"><button type="submit" class="tb-btn tb-btn--accent" data-custom-add="' + esc(key) + '">' + icon("plus") + "Añadir</button>" +
            '<button type="button" class="trl-link" data-open-page="' + esc(key) + '">Abrir la ficha completa</button></div>' +
            "</form>" +
            '<p class="trl-origin">Contenido original de la Academia · ' + esc(it.article.title) + "</p>" +
            '<div class="trl-ficha-slot"></div></div>';
        mountFicha(box.querySelector(".trl-ficha-slot"), it, "");
        var form = box.querySelector(".trl-insp-add");
        form.addEventListener("change", function (e) {
            if (e.target.name === "variant") {
                var ad = variantAdaptation(it, e.target.value);
                var old = box.querySelector(".trl-compat-box");
                if (old) old.outerHTML = compatHtml(compatFor(it, ad));
            }
        });
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            addFromLibrary(key, {
                sectionId: form.elements.sec.value || null,
                minutes: form.elements.min.value,
                variantKey: form.elements.variant.value || null,
                notes: form.elements.notes.value.trim(),
                source: form.querySelector("[data-custom-add]")
            });
        });
    }

    // ---------------- Cambios y guardado ----------------
    function setPath(obj, path, value) {
        var parts = path.split(".");
        var o = obj;
        for (var i = 0; i < parts.length - 1; i++) {
            if (!o[parts[i]] || typeof o[parts[i]] !== "object") o[parts[i]] = {};
            o = o[parts[i]];
        }
        o[parts[parts.length - 1]] = value;
    }

    /*
     * Cada cambio se escribe enseguida en el dispositivo (no se pierde al recargar ni al cambiar de
     * pantalla) y se sube a la cuenta con una espera corta (sin una solicitud por tecla).
     */
    function commit(next, opts) {
        opts = opts || {};
        ed.t = next;
        var res = ed.host.saveLocal(ed.t);
        if (res && res.training) ed.t.updated_at = res.training.updated_at;
        if (res && res.ok === false) { ed.status = "error"; ed.lastError = res.error; updateSaveSlot(); }
        else { ed.status = "pending"; updateSaveSlot(); }
        ed.pendingRemote = true;
        clearTimeout(ed.timer);
        ed.timer = setTimeout(syncNow, opts.delay != null ? opts.delay : 1200);
        if (opts.plan !== false) renderPlan({ keepSetup: true, focus: opts.focus });
        if (opts.top !== false) refreshDuration();
        if (opts.lib) { drawLibTarget(); drawLibList(); }
        if (opts.insp) renderInspector();
    }

    function syncNow() {
        if (!ed || !ed.pendingRemote) return Promise.resolve();
        if (ed.saving) { ed.again = true; return ed.saving; }
        clearTimeout(ed.timer);
        var current = ed;
        current.pendingRemote = false;
        current.status = "saving";
        updateSaveSlot();
        current.saving = Promise.resolve(current.host.syncRemote(current.t, current.baseUpdatedAt)).then(function (r) {
            r = r || {};
            current.saving = null;
            if (r.sync === "remote") {
                current.baseUpdatedAt = r.training ? r.training.updated_at : current.t.updated_at;
                current.status = "saved";
                current.savedAt = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
            } else if (r.sync === "local") current.status = "local";
            else if (r.sync === "offline") { current.status = "offline"; current.pendingRemote = true; }
            else if (r.sync === "conflict") { current.status = "conflict"; current.conflict = r.remote; }
            else { current.status = "error"; current.lastError = r.error; current.pendingRemote = true; }
            if (ed === current) {
                updateSaveSlot();
                if (current.status === "conflict") openConflict();
                if (current.again) { current.again = false; if (current.pendingRemote) syncNow(); }
            }
        }, function (err) {
            current.saving = null;
            current.status = "error";
            current.lastError = err && err.message;
            current.pendingRemote = true;
            if (ed === current) updateSaveSlot();
        });
        return current.saving;
    }

    /** Guardar al salir: lo local ya está escrito; se intenta subir lo pendiente. */
    function flush() {
        if (!ed) return;
        var focused = root.document.activeElement;
        if (focused && ed.root && ed.root.contains(focused) && focused.matches && focused.matches("input,textarea,select")) focused.blur();
        if (ed.pendingRemote && ed.status !== "conflict") {
            syncNow();
            if (ed.host.flushNow) ed.host.flushNow();
        }
    }

    function openConflict() {
        var M = Modal();
        if (!M || !ed || !ed.conflict) return;
        var remote = ed.conflict;
        var deleted = C().isDeleted(remote);
        var m = M.open({
            title: deleted ? "Este entrenamiento se eliminó en otro dispositivo" : "Este entrenamiento cambió en otro dispositivo",
            body: deleted
                ? "<p>Mientras lo editabas, se eliminó desde otro dispositivo. Tus cambios siguen guardados en este dispositivo.</p>"
                : "<p>Mientras lo editabas, se guardó otra versión desde otro dispositivo" + (remote.updated_at ? " (" + esc(new Date(remote.updated_at).toLocaleString("es-AR")) + ")" : "") + ". Para no perder nada, no se sobrescribió.</p>" +
                '<p class="ac-muted">La otra versión: «' + esc(remote.nombre || "Sin nombre") + "» · " + C().totalMinutes(remote) + " min · " + (remote.bloques || []).length + " actividades.</p>",
            footer: (deleted ? "" : '<button type="button" class="tb-btn" data-c="theirs">Usar la otra versión</button>') +
                '<button type="button" class="tb-btn" data-c="copy">Guardar la mía como copia</button>' +
                '<button type="button" class="tb-btn tb-btn--accent" data-c="mine">' + (deleted ? "Restaurar con mis cambios" : "Quedarme con la mía") + "</button>",
            className: "trl-modal"
        });
        m.footer.addEventListener("click", function (e) {
            var b = e.target.closest("[data-c]");
            if (!b) return;
            var c = b.getAttribute("data-c");
            m.close(c);
            if (!ed) return;
            ed.conflict = null;
            if (c === "theirs") {
                host.saveLocal(remote, { keepStamp: true });
                ed.baseUpdatedAt = remote.updated_at;
                ed.status = "saved";
                renderEditor(remote.id);
            } else if (c === "copy") {
                var copy = ed.mode === "template" ? C().duplicateTemplate(ed.t, { now: new Date().toISOString() }) : C().duplicateTraining(ed.t, { now: new Date().toISOString(), fecha: ed.t.fecha });
                copy.nombre = (ed.t.nombre || "Entrenamiento") + " (mi versión)";
                if (ed.mode !== "template") copy.estado = ed.t.estado || "borrador";
                host.saveLocal(remote, { keepStamp: true });
                host.saveLocal(copy);
                host.syncRemote(copy, null);
                ed.baseUpdatedAt = remote.updated_at;
                ed.pendingRemote = false;
                toast("Tu versión quedó guardada como copia.");
                host.navigate(editorRoute(copy.id));
            } else {
                ed.baseUpdatedAt = remote.updated_at;
                ed.pendingRemote = true;
                syncNow();
            }
        });
    }

    // ---------------- Acciones del editor ----------------
    function addFromLibrary(key, opts) {
        opts = opts || {};
        var hit = catalog().byKey[key];
        if (!hit || !Ex()) return;
        var lockKey = key + "|" + (opts.source ? "custom" : "quick");
        if (ed.addLocks[lockKey]) return; // segundo clic de un doble clic: no duplica
        ed.addLocks[lockKey] = true;
        setTimeout(function () { if (ed) delete ed.addLocks[lockKey]; }, 700);
        var it = hit.item;
        var sid = opts.sectionId || ed.targetSection;
        var sec = C().findSection(ed.t, sid);
        var block = Ex().buildBlock(it, {
            variantKey: opts.variantKey || null,
            minutes: opts.minutes || (it.ex.meta.minutes ? it.ex.meta.minutes[1] : 10),
            notes: opts.notes || "",
            blockType: (sec && sec.tipo) || it.ex.meta.blockType || "ejercicio"
        });
        var adId = block.academy_ref.adaptation_id;
        var r = Ex().hasConditions(ed.t) ? Ex().checkCompatibility(it.ex, trainingConditions(), adId) : null;
        var hard = r ? r.issues.filter(function (i) { return !i.soft; }).map(function (i) { return i.text; }) : [];
        if (hard.length) block.incompatibilidades = hard;
        block.added_at = new Date().toISOString();
        block.play_ids = [];
        var res = C().addItem(ed.t, block, sec ? sec.id : null);
        if (!ed.targetSection) ed.targetSection = res.item.seccion_id;
        var addedId = res.item.id;
        commit(res.training, { lib: false, delay: 600 });
        drawLibTarget();
        var secName = (C().findSection(ed.t, res.item.seccion_id) || {}).nombre || "la sesión";
        if (opts.source) {
            var btn = opts.source;
            btn.disabled = true;
            setTimeout(function () { btn.disabled = false; }, 700);
        } else {
            var qb = ed.root.querySelector('[data-quick-add="' + cssEsc(key) + '"]');
            if (qb) {
                qb.classList.add("is-done");
                qb.querySelector("span").textContent = "Añadido";
                setTimeout(function () { if (qb.isConnected) { qb.classList.remove("is-done"); qb.querySelector("span").textContent = "Añadir"; } }, 1400);
            }
        }
        toast("«" + it.ex.name + "» añadido a " + secName + (hard.length ? " (revisá las condiciones)" : "") + ".", {
            label: "Deshacer",
            run: function () {
                if (!ed) return;
                commit(C().removeItem(ed.t, addedId).training, { insp: ed.selected && String(ed.selected.id) === String(addedId) });
            }
        });
    }

    function cssEsc(s) { return root.CSS && root.CSS.escape ? root.CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"); }

    function removeWithUndo(itemId) {
        var r = C().removeItem(ed.t, itemId);
        if (!r.removed) return;
        if (ed.selected && ed.selected.type === "item" && String(ed.selected.id) === String(itemId)) ed.selected = null;
        commit(r.training, { insp: true });
        toast("«" + (r.removed.item.titulo || "Actividad") + "» eliminado.", {
            label: "Deshacer",
            run: function () { if (ed) commit(C().restoreItem(ed.t, r.removed)); }
        });
    }

    function removeSectionFlow(id) {
        var s = C().findSection(ed.t, id);
        if (!s) return;
        var items = C().itemsOf(ed.t, id);
        var run = function () {
            var r = C().removeSection(ed.t, id);
            if (ed.targetSection === id) ed.targetSection = r.training.secciones[0] ? r.training.secciones[0].id : null;
            if (ed.selected && ed.selected.type === "item" && !C().findItem(r.training, ed.selected.id)) ed.selected = null;
            commit(r.training, { lib: true, insp: true });
            toast("Bloque «" + s.nombre + "» eliminado.", { label: "Deshacer", run: function () { if (ed) commit(C().restoreSection(ed.t, r.removed), { lib: true }); } });
        };
        if (!items.length || !Modal()) return run();
        var m = Modal().open({
            title: "Eliminar el bloque «" + esc(s.nombre) + "»",
            body: "<p>Tiene " + items.length + (items.length === 1 ? " actividad" : " actividades") + ". Se eliminan de esta sesión (los ejercicios de la Academia no cambian).</p><p class=\"ac-muted\">Si querés conservarlas, movelas antes a otro bloque.</p>",
            footer: '<button type="button" class="tb-btn" data-modal-close>Cancelar</button><button type="button" class="tb-btn tb-btn--danger" data-ok>Eliminar bloque</button>',
            className: "trl-modal"
        });
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { m.close("ok"); run(); });
    }

    function select(sel) {
        ed.selected = sel;
        ed.inspectorOpen = true;
        ed.root.setAttribute("data-inspector", "open");
        ed.root.querySelectorAll(".trl-item.is-selected,.trl-lib-item.is-selected").forEach(function (n) { n.classList.remove("is-selected"); });
        var node = sel.type === "item" ? ed.root.querySelector('.trl-item[data-item="' + cssEsc(sel.id) + '"]') : ed.root.querySelector('.trl-lib-item[data-key="' + cssEsc(sel.key) + '"]');
        if (node) node.classList.add("is-selected");
        renderInspector();
        if (isNarrow()) setPanel("insp");
        var insp = ed.root.querySelector(".trl-insp");
        insp.scrollTop = 0;
        if (isDrawer()) {
            var closeBtn = insp.querySelector("[data-close-insp]");
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        }
    }

    /*
     * La distribución depende del ancho real del editor (no de la ventana: el menú lateral ocupa lugar):
     *   wide   ≥ 1300 px  biblioteca · sesión · detalle
     *   mid    ≥ 880 px   biblioteca · sesión, y el detalle como panel lateral superpuesto
     *   narrow < 880 px   un panel a la vez, con pestañas (tablet vertical y celular)
     */
    function layoutFor(w) { return w >= 1300 ? "wide" : w >= 880 ? "mid" : "narrow"; }
    function applyLayout() {
        if (!ed || !ed.root) return;
        var l = layoutFor(ed.root.clientWidth || (root.innerWidth || 1200));
        if (ed.root.getAttribute("data-layout") !== l) ed.root.setAttribute("data-layout", l);
    }
    function isNarrow() { return !!ed && ed.root.getAttribute("data-layout") === "narrow"; }
    function isDrawer() { return !!ed && ed.root.getAttribute("data-layout") === "mid"; }
    function isMobile() { return root.matchMedia && root.matchMedia("(max-width: 760px)").matches; }

    function setPanel(p) {
        ed.panel = p;
        ed.root.setAttribute("data-panel", p);
        syncPanels();
        var target = ed.root.querySelector(p === "lib" ? ".trl-lib" : p === "insp" ? ".trl-insp" : ".trl-plan");
        if (target && isMobile()) {
            var sc = target.closest(".content") || root.document.scrollingElement;
            var top = ed.root.querySelector(".trl-mobtabs");
            if (top && sc) sc.scrollTop = Math.max(0, top.offsetTop - 4);
        }
    }
    function syncPanels() {
        ed.root.querySelectorAll("[data-panel-btn]").forEach(function (b) {
            if (!b.closest(".trl-mobtabs")) return;
            var on = b.getAttribute("data-panel-btn") === ed.panel;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
        });
    }

    // ---------------- Menús contextuales ----------------
    function closeMenu() {
        var old = root.document.querySelector(".trl-menu");
        if (old) old.remove();
    }
    function openMenu(btn, kind, id) {
        closeMenu();
        var entries = [];
        if (kind === "item") {
            var b = C().findItem(ed.t, id);
            if (!b) return;
            entries.push(["open", "Ver detalle", "eye"], ["dup", "Duplicar", "copy"], ["up", "Subir", "up"], ["down", "Bajar", "down"]);
            ed.t.secciones.filter(function (s) { return s.id !== b.seccion_id; }).forEach(function (s) { entries.push(["moveto:" + s.id, "Mover a «" + s.nombre + "»", "list"]); });
            if (b.academy_ref && itemForBlock(b)) entries.push(["page", "Abrir la ficha completa", "book"]);
            entries.push(["del", "Eliminar", "trash", true]);
        } else {
            var s = C().findSection(ed.t, id);
            if (!s) return;
            entries.push(["rename", "Renombrar", "note"], ["sup", "Subir bloque", "up"], ["sdown", "Bajar bloque", "down"], ["sdup", "Duplicar bloque", "copy"]);
            C().COLORS.forEach(function (c) { entries.push(["color:" + c[0], "Color " + c[0] + (s.color === c[0] ? " ✓" : ""), "dot:" + c[1]]); });
            entries.push(["sdel", "Eliminar bloque", "trash", true]);
        }
        popMenu(btn, entries, function (act) { menuAction(kind, id, act, btn); });
    }

    /** Menú contextual genérico: entries = [[acción, texto, ícono, peligroso?]]. */
    function popMenu(btn, entries, onPick) {
        closeMenu();
        var menu = root.document.createElement("div");
        menu.className = "trl-menu";
        menu.setAttribute("role", "menu");
        menu.innerHTML = entries.map(function (e) {
            var ic = e[2].indexOf("dot:") === 0 ? '<span class="trl-dot" style="--c:' + e[2].slice(4) + '" aria-hidden="true"></span>' : icon(e[2]);
            return '<button type="button" role="menuitem" class="trl-menu-item' + (e[3] ? " trl-danger" : "") + '" data-m="' + esc(e[0]) + '">' + ic + "<span>" + esc(e[1]) + "</span></button>";
        }).join("");
        root.document.body.appendChild(menu);
        var r = btn.getBoundingClientRect();
        var mh = menu.offsetHeight;
        var mw = menu.offsetWidth;
        var top = r.bottom + 4;
        if (top + mh > root.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
        menu.style.top = top + "px";
        menu.style.left = Math.max(8, Math.min(root.innerWidth - mw - 8, r.right - mw)) + "px";
        var first = menu.querySelector("button");
        if (first) first.focus();
        menu.addEventListener("keydown", function (e) {
            var items = Array.prototype.slice.call(menu.querySelectorAll("button"));
            var i = items.indexOf(root.document.activeElement);
            if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
            else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
            else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); closeMenu(); btn.focus(); }
        });
        menu.addEventListener("click", function (e) {
            var x = e.target.closest("[data-m]");
            if (!x) return;
            var act = x.getAttribute("data-m");
            closeMenu();
            onPick(act);
        });
        setTimeout(function () {
            root.document.addEventListener("pointerdown", function outside(ev) {
                if (!menu.contains(ev.target)) { closeMenu(); root.document.removeEventListener("pointerdown", outside, true); }
            }, true);
        }, 0);
    }

    function menuAction(kind, id, act, btn) {
        if (kind === "item") {
            if (act === "open") return select({ type: "item", id: id });
            if (act === "dup") { var d = C().duplicateItem(ed.t, id); commit(d.training); return toast("Actividad duplicada."); }
            if (act === "up" || act === "down") return commit(C().moveItemBy(ed.t, id, act === "up" ? -1 : 1), { focus: '[data-menu="item"][data-id="' + cssEsc(String(id)) + '"]' });
            if (act.indexOf("moveto:") === 0) { var sid = act.slice(7); commit(C().moveItem(ed.t, id, sid, C().itemsOf(ed.t, sid).length), { insp: true }); return toast("Movido a «" + C().findSection(ed.t, sid).nombre + "»."); }
            if (act === "page") { var b = C().findItem(ed.t, id); var it = itemForBlock(b); if (it) host.openExercisePage(it.key); return; }
            if (act === "del") return removeWithUndo(id);
        } else {
            if (act === "rename") { var inp = ed.root.querySelector('[data-sec-name="' + cssEsc(id) + '"]'); if (inp) { inp.focus(); inp.select(); } return; }
            if (act === "sup" || act === "sdown") return commit(C().moveSectionBy(ed.t, id, act === "sup" ? -1 : 1), { lib: true, focus: '[data-menu="section"][data-id="' + cssEsc(id) + '"]' });
            if (act === "sdup") { var r = C().duplicateSection(ed.t, id); commit(r.training, { lib: true }); return toast("Bloque duplicado con sus actividades."); }
            if (act.indexOf("color:") === 0) return commit(C().updateSection(ed.t, id, { color: act.slice(6) }), { insp: true });
            if (act === "sdel") return removeSectionFlow(id);
        }
    }

    // ---------------- Arrastrar y soltar (mouse y pantallas táctiles) ----------------
    var drag = null;
    function startDrag(e, handle) {
        if (e.button != null && e.button !== 0) return;
        var kind = handle.getAttribute("data-drag");
        var node = kind === "item" ? handle.closest(".trl-item") : handle.closest(".trl-sec");
        if (!node) return;
        e.preventDefault();
        var rect = node.getBoundingClientRect();
        var ghost = node.cloneNode(true);
        ghost.classList.add("trl-ghost");
        ghost.style.width = rect.width + "px";
        ghost.style.left = rect.left + "px";
        ghost.style.top = rect.top + "px";
        root.document.body.appendChild(ghost);
        node.classList.add("is-dragging");
        var ind = root.document.createElement(kind === "item" ? "li" : "div");
        ind.className = "trl-drop-ind";
        ind.setAttribute("aria-hidden", "true");
        drag = { kind: kind, id: kind === "item" ? node.getAttribute("data-item") : node.getAttribute("data-sec"), node: node, ghost: ghost, ind: ind, dy: e.clientY - rect.top, dx: e.clientX - rect.left, moved: false, pointerId: e.pointerId, scroller: ed.root.querySelector(".trl-plan") };
        try { handle.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        handle.addEventListener("pointermove", moveDrag);
        handle.addEventListener("pointerup", endDrag);
        handle.addEventListener("pointercancel", cancelDrag);
        drag.handle = handle;
    }
    function scrollerOf() {
        var plan = ed.root.querySelector(".trl-plan");
        if (plan && plan.scrollHeight > plan.clientHeight + 4 && getComputedStyle(plan).overflowY !== "visible") return plan;
        return ed.root.closest(".content") || root.document.scrollingElement;
    }
    function moveDrag(e) {
        if (!drag) return;
        drag.moved = true;
        drag.ghost.style.top = (e.clientY - drag.dy) + "px";
        drag.ghost.style.left = (e.clientX - drag.dx) + "px";
        var sc = scrollerOf();
        var sr = sc === root.document.scrollingElement ? { top: 0, bottom: root.innerHeight } : sc.getBoundingClientRect();
        if (e.clientY < sr.top + 60) sc.scrollTop -= 14; else if (e.clientY > sr.bottom - 60) sc.scrollTop += 14;
        drag.ghost.style.display = "none";
        var el = root.document.elementFromPoint(e.clientX, e.clientY);
        drag.ghost.style.display = "";
        if (!el) return;
        if (drag.kind === "item") {
            var over = el.closest(".trl-item");
            var list = el.closest(".trl-items") || (el.closest(".trl-sec") && el.closest(".trl-sec").querySelector(".trl-items"));
            if (over && over !== drag.node) {
                var r = over.getBoundingClientRect();
                over.parentNode.insertBefore(drag.ind, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
            } else if (list && !over) {
                var empty = list.querySelector(".trl-sec-empty");
                if (empty) list.insertBefore(drag.ind, empty); else if (!list.contains(drag.ind)) list.appendChild(drag.ind);
            }
        } else {
            var sec = el.closest(".trl-sec");
            if (sec && sec !== drag.node) {
                var rs = sec.getBoundingClientRect();
                sec.parentNode.insertBefore(drag.ind, e.clientY < rs.top + rs.height / 2 ? sec : sec.nextSibling);
            }
        }
    }
    function finishDrag() {
        if (!drag) return;
        drag.handle.removeEventListener("pointermove", moveDrag);
        drag.handle.removeEventListener("pointerup", endDrag);
        drag.handle.removeEventListener("pointercancel", cancelDrag);
        drag.ghost.remove();
        drag.node.classList.remove("is-dragging");
    }
    function endDrag() {
        if (!drag) return;
        var d = drag;
        finishDrag();
        drag = null;
        if (!d.ind.parentNode) return;
        if (d.kind === "item") {
            var list = d.ind.closest(".trl-items");
            var sid = list && list.getAttribute("data-sec-list");
            var index = 0;
            var n = d.ind.previousElementSibling;
            while (n) { if (n.classList.contains("trl-item") && n !== d.node) index++; n = n.previousElementSibling; }
            d.ind.remove();
            if (sid) commit(C().moveItem(ed.t, d.id, sid, index), { focus: '.trl-item[data-item="' + cssEsc(d.id) + '"] .trl-grip' });
        } else {
            var idx = 0;
            var p = d.ind.previousElementSibling;
            while (p) { if (p.classList.contains("trl-sec") && p !== d.node) idx++; p = p.previousElementSibling; }
            d.ind.remove();
            commit(C().moveSection(ed.t, d.id, idx), { lib: true });
        }
    }
    function cancelDrag() {
        if (!drag) return;
        var d = drag;
        finishDrag();
        drag = null;
        if (d.ind.parentNode) d.ind.remove();
    }

    // ---------------- Eventos del editor ----------------
    function readField(el) {
        var v = el.type === "checkbox" ? el.checked : el.value;
        if (el.hasAttribute("data-lines")) return lines(v);
        // Identificadores de ciclo: numéricos (planificaciones anteriores) o de texto (Season Lab).
        if (el.hasAttribute("data-idval")) return v === "" ? null : /^\d+$/.test(v) ? Number(v) : v;
        if (el.hasAttribute("data-num") || el.type === "number") return v === "" ? null : Number(v);
        return v;
    }

    function onFieldInput(el, isChange) {
        var field = el.getAttribute("data-field");
        var t = C().clone(ed.t);
        var v = readField(el);
        if (field === "duracion_objetivo") v = v ? Math.max(0, Math.round(v)) : null;
        if (field === "estado" && !v) return;
        setPath(t, field, v);
        if (field === "ciclo_id" && t.season_ref) {
            // Vínculo con Season Lab: si el ciclo elegido es de la misma temporada se actualiza;
            // si es de otra planificación, el entrenamiento deja de ocupar el espacio de la anterior.
            var own = v == null || (host.ciclos ? host.ciclos() : []).some(function (x) { return String(x.ciclo.id) === String(v) && String(x.planificacionId) === String(t.season_ref.plan_id); });
            if (own) t.season_ref = Object.assign({}, t.season_ref, { ciclo_id: v });
            else delete t.season_ref;
        }
        var structural = field === "duracion_objetivo" || field.indexOf("condiciones.") === 0;
        commit(t, { plan: false, top: field !== "nombre", lib: isChange && field.indexOf("condiciones.") === 0, insp: isChange && field.indexOf("condiciones.") === 0 && !!ed.selected });
        if (structural && isChange) {
            var tlBox = ed.root.querySelector(".trl-timeline");
            if (tlBox) tlBox.outerHTML = timelineHtml();
        }
        if (field === "estado") refreshDuration();
    }

    function bindEditor() {
        var r = ed.root;
        r.addEventListener("input", function (e) {
            var el = e.target;
            if (el.hasAttribute("data-field") && el.tagName !== "SELECT" && el.type !== "date" && el.type !== "time") onFieldInput(el, false);
            else if (el.hasAttribute("data-ifield") && el.tagName === "TEXTAREA") onItemField(el, false);
        });
        r.addEventListener("change", function (e) {
            var el = e.target;
            if (el.hasAttribute("data-field")) { onFieldInput(el, true); if (el.tagName === "SELECT" || el.type === "date" || el.type === "time") renderTopbarSafe(); return; }
            if (el.hasAttribute("data-mat")) {
                var t = C().clone(ed.t);
                t.condiciones = t.condiciones || {};
                t.condiciones.materiales = Array.prototype.map.call(r.querySelectorAll("[data-mat]:checked"), function (x) { return x.value; });
                commit(t, { plan: false, lib: true, insp: !!ed.selected });
                return;
            }
            if (el.hasAttribute("data-min-input")) {
                commit(C().updateItem(ed.t, el.getAttribute("data-min-input"), { duracion_minutos: el.value }), { insp: isSelected(el.getAttribute("data-min-input")) });
                return;
            }
            if (el.hasAttribute("data-sec-name")) {
                commit(C().updateSection(ed.t, el.getAttribute("data-sec-name"), { nombre: el.value }), { lib: true, insp: !!ed.selected });
                return;
            }
            if (el.hasAttribute("data-lib-target")) { ed.targetSection = el.value; renderPlan({ keepSetup: true }); return; }
            if (el.hasAttribute("data-ifield")) { onItemField(el, true); return; }
            if (el.hasAttribute("data-cfield")) { onLoadField(el); return; }
            if (el.hasAttribute("data-load-age")) { applyAgeLoad(el.value); return; }
            if (el.hasAttribute("data-variant")) { changeVariant(el.value); return; }
            if (el.hasAttribute("data-play")) {
                var ids = Array.prototype.map.call(r.querySelectorAll("[data-play]:checked"), function (x) { var n = Number(x.value); return isNaN(n) ? x.value : n; });
                commit(C().updateItem(ed.t, ed.selected.id, { play_ids: ids }));
            }
        });
        r.addEventListener("keydown", function (e) {
            var grip = e.target.closest && e.target.closest("[data-drag]");
            if (grip && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                e.preventDefault();
                var delta = e.key === "ArrowUp" ? -1 : 1;
                if (grip.getAttribute("data-drag") === "item") {
                    var id = grip.closest(".trl-item").getAttribute("data-item");
                    commit(C().moveItemBy(ed.t, id, delta), { focus: '.trl-item[data-item="' + cssEsc(id) + '"] .trl-grip' });
                } else {
                    var sid = grip.closest(".trl-sec").getAttribute("data-sec");
                    commit(C().moveSectionBy(ed.t, sid, delta), { lib: true, focus: '.trl-sec[data-sec="' + cssEsc(sid) + '"] > .trl-sec-head .trl-grip' });
                }
                return;
            }
            if (e.key === "Enter" && e.target.matches && e.target.matches(".trl-sec-name,.trl-min-input,.trl-name")) { e.preventDefault(); e.target.blur(); }
            if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); explicitSave(); }
        });
        r.addEventListener("pointerdown", function (e) {
            var h = e.target.closest("[data-drag]");
            if (h) startDrag(e, h);
        });
        r.addEventListener("click", function (e) {
            var el;
            if (e.target.closest("[data-goback]") && host.goBack) { host.goBack(); return; }
            if ((el = e.target.closest("[data-nav]"))) { host.navigate(el.getAttribute("data-nav")); return; }
            if (e.target.closest("[data-save]")) { explicitSave(); return; }
            if (e.target.closest("[data-preview]")) { flush(); previewTraining(ed.t); return; }
            if (e.target.closest("[data-pdf]")) { flush(); openDownloadModal(ed.t); return; }
            if (e.target.closest("[data-court-open]")) { flush(); host.navigate("trlab_cancha__" + ed.t.id); return; }
            if (e.target.closest("[data-tpl-use-ed]")) { flush(); useTemplateFromEditor(); return; }
            if ((el = e.target.closest("[data-ed-menu]"))) { openEditorMenu(el); return; }
            if (e.target.closest("[data-retry]")) { if (ed.status === "conflict") openConflict(); else { ed.pendingRemote = true; syncNow(); } return; }
            if (e.target.closest("[data-toggle-insp]")) {
                ed.inspectorOpen = !ed.inspectorOpen;
                r.setAttribute("data-inspector", ed.inspectorOpen ? "open" : "closed");
                e.target.closest("[data-toggle-insp]").setAttribute("aria-pressed", ed.inspectorOpen ? "true" : "false");
                if (isNarrow()) setPanel(ed.inspectorOpen ? "insp" : "plan");
                return;
            }
            if (e.target.closest("[data-close-insp]")) {
                ed.inspectorOpen = false;
                r.setAttribute("data-inspector", "closed");
                if (isNarrow()) setPanel("plan");
                return;
            }
            if ((el = e.target.closest("[data-panel-btn]"))) { setPanel(el.getAttribute("data-panel-btn")); return; }
            if ((el = e.target.closest("[data-step-min], [data-min]"))) {
                var id = el.getAttribute("data-id");
                var b = C().findItem(ed.t, id);
                if (b) commit(C().updateItem(ed.t, id, { duracion_minutos: (Number(b.duracion_minutos) || 0) + Number(el.getAttribute("data-min")) }), { focus: '[data-min="' + el.getAttribute("data-min") + '"][data-id="' + cssEsc(id) + '"]', insp: isSelected(id) });
                return;
            }
            if ((el = e.target.closest("[data-select]"))) { select({ type: "item", id: el.getAttribute("data-select") }); return; }
            if ((el = e.target.closest("[data-menu]"))) { openMenu(el, el.getAttribute("data-menu"), el.getAttribute("data-id")); return; }
            if ((el = e.target.closest("[data-collapse]"))) {
                var s = C().findSection(ed.t, el.getAttribute("data-collapse"));
                commit(C().updateSection(ed.t, s.id, { colapsada: !s.colapsada }), { focus: '[data-collapse="' + cssEsc(s.id) + '"]' });
                return;
            }
            if ((el = e.target.closest("[data-target]"))) {
                ed.targetSection = el.getAttribute("data-target");
                renderPlan({ keepSetup: true });
                drawLibTarget();
                if (isNarrow()) setPanel("lib");
                var q = r.querySelector('.trl-lib input[name="q"]');
                if (q && !isMobile()) q.focus();
                return;
            }
            if ((el = e.target.closest("[data-custom]"))) {
                var res = C().addItem(ed.t, C().customItem({ titulo: "Actividad propia", duracion_minutos: 10, tipo_bloque: (C().findSection(ed.t, el.getAttribute("data-custom")) || {}).tipo || "ejercicio" }), el.getAttribute("data-custom"));
                commit(res.training);
                select({ type: "item", id: res.item.id });
                var inp = r.querySelector('.trl-insp [data-ifield="titulo"]');
                if (inp) { inp.focus(); inp.select(); }
                return;
            }
            if ((el = e.target.closest("[data-pause]"))) {
                commit(C().addItem(ed.t, C().pauseItem(2, "Hidratación"), el.getAttribute("data-pause")).training);
                toast("Pausa de hidratación añadida (2 min).");
                return;
            }
            if (e.target.closest("[data-add-sec]")) {
                var preset = r.querySelector(".trl-preset").value;
                var added = C().addSection(ed.t, preset ? { preset: preset } : { nombre: "Bloque nuevo" });
                ed.targetSection = added.section.id;
                commit(added.training, { lib: true, focus: '[data-sec-name="' + cssEsc(added.section.id) + '"]' });
                return;
            }
            if ((el = e.target.closest("[data-quick-add]"))) { addFromLibrary(el.getAttribute("data-quick-add"), {}); return; }
            if ((el = e.target.closest("[data-preview-key]"))) { select({ type: "lib", key: el.getAttribute("data-preview-key") }); return; }
            if (e.target.closest("[data-lib-more]")) { ed.lib.shown = (ed.lib.shown || 40) + 40; drawLibList(); return; }
            if ((el = e.target.closest("[data-open-page]"))) { host.openExercisePage(el.getAttribute("data-open-page")); return; }
            if ((el = e.target.closest("[data-use-variant]"))) {
                if (ed.selected && ed.selected.type === "item") changeVariant(el.getAttribute("data-use-variant"));
                else { var sv = r.querySelector('.trl-insp-add select[name="variant"]'); if (sv) { sv.value = el.getAttribute("data-use-variant"); sv.dispatchEvent(new root.Event("change", { bubbles: true })); } }
                return;
            }
            if (e.target.closest("[data-use-cond]")) {
                var t = C().clone(ed.t);
                t.condiciones = C().clone(ed.suggestCond.condiciones);
                ed.suggestCond = null;
                commit(t, { plan: true, lib: true });
                var setup = r.querySelector(".trl-setup");
                if (setup) { setup.outerHTML = setupHtml(); }
                toast("Condiciones copiadas a esta sesión.");
                return;
            }
            if (e.target.closest("[data-dismiss-cond]")) { ed.suggestCond = null; var su = r.querySelector(".trl-suggest"); if (su) su.remove(); }
        });
        r.querySelector(".trl-plan").addEventListener("toggle", function (e) {
            if (e.target.classList && e.target.classList.contains("trl-setup")) ed.setupOpen = e.target.open;
        }, true);
        ed.onKey = function (e) {
            if (e.key !== "Escape") return;
            if (drag) { cancelDrag(); return; }
            if (isDrawer() && ed.inspectorOpen && !root.document.querySelector(".tb-modal, .trl-menu")) {
                ed.inspectorOpen = false;
                ed.root.setAttribute("data-inspector", "closed");
            }
        };
        root.document.addEventListener("keydown", ed.onKey);
        ed.onOnline = function () {
            if (!ed) return;
            if (root.navigator.onLine && ed.pendingRemote) syncNow();
            else if (!root.navigator.onLine && ed.status !== "local") { ed.status = "offline"; updateSaveSlot(); }
        };
        root.addEventListener("online", ed.onOnline);
        root.addEventListener("offline", ed.onOnline);
    }

    function renderTopbarSafe() { if (ed) refreshDuration(); }
    function isSelected(id) { return !!(ed.selected && ed.selected.type === "item" && String(ed.selected.id) === String(id)); }

    function onItemField(el, isChange) {
        if (!ed.selected || ed.selected.type !== "item") return;
        var f = el.getAttribute("data-ifield");
        var v = readField(el);
        var patch = {};
        patch[f] = f === "consignas_propias" ? (v.length ? v : null) : v;
        if (f === "seccion_id") {
            var b = C().findItem(ed.t, ed.selected.id);
            commit(C().moveItem(ed.t, ed.selected.id, v, C().itemsOf(ed.t, v).length), { insp: true });
            return b;
        }
        var next = C().updateItem(ed.t, ed.selected.id, patch);
        commit(next, { plan: isChange || f === "titulo", insp: false, top: f === "duracion_minutos" });
        if (isChange && (f === "titulo" || f === "duracion_minutos")) {
            var title = ed.root.querySelector(".trl-insp-title");
            if (title && f === "titulo") title.textContent = v || "Sin título";
        }
    }

    function changeVariant(key) {
        var b = C().findItem(ed.t, ed.selected.id);
        var it = itemForBlock(b);
        if (!b || !it) return;
        var fresh = Ex().buildBlock(it, { variantKey: key || null, minutes: b.duracion_minutos, notes: b.observaciones, blockType: b.tipo_bloque, carga: b.carga || null });
        var r = Ex().hasConditions(ed.t) ? Ex().checkCompatibility(it.ex, trainingConditions(), fresh.academy_ref.adaptation_id) : null;
        var hard = r ? r.issues.filter(function (i) { return !i.soft; }).map(function (i) { return i.text; }) : [];
        commit(C().updateItem(ed.t, b.id, { academy_ref: fresh.academy_ref, titulo: fresh.titulo, descripcion: fresh.descripcion, incompatibilidades: hard.length ? hard : undefined }), { insp: true });
        toast(key ? "Variante cambiada: la pizarra y la descarga usan la nueva." : "Volviste a la versión original.");
    }

    function explicitSave() {
        if (!ed) return;
        var focused = root.document.activeElement;
        if (focused && ed.root.contains(focused) && focused.matches("input,textarea")) focused.blur();
        // Guardar a propósito un borrador que ya tiene actividades lo deja "Preparado": es lo que
        // espera el entrenador, y así deja de figurar como pendiente en la lista y el calendario.
        if (ed.mode !== "template" && ed.t.estado === "borrador" && C().readyOnSave(ed.t)) {
            var t = C().clone(ed.t);
            t.estado = "preparado";
            commit(t, { plan: false, delay: 0 });
            toast("Guardado. El entrenamiento quedó como «Preparado».");
            return;
        }
        ed.pendingRemote = true;
        syncNow();
    }

    // ------------------------------------------------------------------
    // Modo cancha: un ejercicio por vez, cronómetro y registro de lo realizado
    // ------------------------------------------------------------------
    var court = null;

    function stopCourt() {
        if (!court) return;
        if (court.tick) root.clearInterval(court.tick);
        if (court.onVis) root.document.removeEventListener("visibilitychange", court.onVis);
        releaseWakeLock();
        court = null;
    }

    function requestWakeLock() {
        // Mantener la pantalla encendida mientras corre el cronómetro (si el navegador lo permite).
        try {
            if (!court || court.lock || !root.navigator || !root.navigator.wakeLock) return;
            root.navigator.wakeLock.request("screen").then(function (l) { if (court) court.lock = l; else l.release(); }).catch(function () { /* no disponible */ });
        } catch (e) { /* no disponible */ }
    }
    function releaseWakeLock() {
        try { if (court && court.lock) { court.lock.release(); court.lock = null; } } catch (e) { /* nada */ }
    }

    function courtContent(b) {
        var P = root.BasketTrainingPdf;
        var snap = P ? P.parseSnapshot(b.descripcion) : { estructurado: false, texto: b.descripcion ? [b.descripcion] : [] };
        var own = Array.isArray(b.consignas_propias) ? b.consignas_propias.filter(Boolean) : [];
        var cues = own.length ? own : (snap.consignas || []);
        var it = itemForBlock(b);
        var ex = it && it.ex;
        var errs = ex && Array.isArray(ex.errors) ? ex.errors : [];
        var cors = ex && Array.isArray(ex.corrections) ? ex.corrections : [];
        var plain = function (x) { return Ex() && Ex().plain ? Ex().plain(x) : String(x || ""); };
        var fixes = errs.length && errs.length === cors.length ? errs.map(function (e, i) { return plain(e) + " → " + plain(cors[i]); }) : cors.map(plain);
        return {
            objetivo: (snap.objetivo || [])[0] || b.objetivo || "",
            organizacion: (snap.organizacion || []).join(" "),
            consignas: cues.slice(0, 3),
            corregir: fixes.slice(0, 3),
            materiales: (snap.materiales || []).join(" ") || b.materiales || "",
            texto: !snap.estructurado && snap.texto.length ? snap.texto[0] : "",
            item: it
        };
    }

    function renderCourt(id) {
        stopCourt();
        var t = host.get(id);
        if (!t) {
            container.innerHTML = '<section class="trl trl-court"><div class="trl-empty"><p><strong>No encontramos ese entrenamiento.</strong></p><p>Puede haberse borrado en otro dispositivo.</p><button type="button" class="tb-btn" data-nav="trlab_lista">Ir a Mis entrenamientos</button></div></section>';
            bindCommon(container.querySelector(".trl-court"));
            return;
        }
        if (!C().courtItems(t).length) {
            container.innerHTML = '<section class="trl trl-court"><div class="trl-empty"><p><strong>Este entrenamiento no tiene actividades.</strong></p><p>Agregá ejercicios en el editor para usarlo en la cancha.</p><button type="button" class="tb-btn tb-btn--accent" data-nav="trlab_editor__' + esc(t.id) + '">Abrir el editor</button></div></section>';
            bindCommon(container.querySelector(".trl-court"));
            return;
        }
        // Abrir el modo cancha retoma la ejecución si ya estaba en curso (no la reinicia).
        if (!t.ejecucion || t.ejecucion.estado !== "finalizada") t = C().startExecution(t, Date.now());
        // Abrir y mirar no guarda nada: la ejecución se registra con la primera acción (Iniciar, Hecho, etc.).
        court = { t: t, showList: false, showFrames: false, lastBeep: null };
        container.innerHTML = '<section class="trl trl-court" aria-label="Modo cancha"></section>';
        var sec = container.querySelector(".trl-court");
        drawCourt();
        // En el celular el menú de la app queda arriba: llevar la pantalla directo al ejercicio.
        try { sec.scrollIntoView({ block: "start" }); } catch (e) { /* nada */ }
        sec.addEventListener("click", onCourtClick);
        court.tick = root.setInterval(tickCourt, 500);
        court.onVis = function () { if (!root.document.hidden) { drawCourt(); if (court && court.t.ejecucion.corriendo) requestWakeLock(); } };
        root.document.addEventListener("visibilitychange", court.onVis);
        if (t.ejecucion.corriendo) requestWakeLock();
    }

    function persistCourt() {
        var r = host.saveTraining(court.t);
        if (r && r.training) court.t = r.training;
    }

    function courtDo(action, arg) {
        if (!court) return;
        court.t = C().courtAction(court.t, action, Date.now(), arg);
        persistCourt();
        if (court.t.ejecucion.corriendo) requestWakeLock(); else releaseWakeLock();
        drawCourt();
    }

    function tickCourt() {
        if (!court) return;
        if (!container || !container.querySelector(".trl-court")) { stopCourt(); return; }
        var ex = court.t.ejecucion;
        var s = C().executionSummary(court.t, Date.now());
        var row = s.rows[s.current];
        var timer = container.querySelector("[data-court-timer]");
        if (timer && row) {
            timer.textContent = C().fmtElapsed(row.ms);
            var left = row.target * 60000 - row.ms;
            var rem = container.querySelector("[data-court-rem]");
            if (rem) rem.textContent = row.target ? (left >= 0 ? "Quedan " + C().fmtElapsed(left) : "+" + C().fmtElapsed(-left) + " sobre lo previsto") : "";
            var card = container.querySelector(".trl-court-timer");
            if (card) card.classList.toggle("is-over", row.target > 0 && left < 0);
            // Aviso único al cumplirse el tiempo de la actividad (vibración si el teléfono la permite).
            if (ex.corriendo && row.target > 0 && left < 0 && court.lastBeep !== row.id) {
                court.lastBeep = row.id;
                try { if (root.navigator && root.navigator.vibrate) root.navigator.vibrate([200, 100, 200]); } catch (e) { /* nada */ }
            }
        }
        var total = container.querySelector("[data-court-total]");
        if (total) total.textContent = C().fmtElapsed(s.realMs);
    }

    function onCourtClick(e) {
        var el;
        if ((el = e.target.closest("[data-court]"))) {
            var a = el.getAttribute("data-court");
            if (a === "exit") { host.navigate("trlab_editor__" + court.t.id); return; }
            if (a === "list") { court.showList = !court.showList; drawCourt(); return; }
            if (a === "frames") { court.showFrames = !court.showFrames; drawCourt(); return; }
            if (a === "ficha") { openCourtFicha(); return; }
            if (a === "finish") { confirmFinish(); return; }
            if (a === "evaluate") { openEvaluationModal(court.t, function (nt) { court.t = nt; drawCourt(); }); return; }
            if (a === "reopen") { court.t = C().startExecution(Object.assign(C().clone(court.t), { ejecucion: Object.assign({}, court.t.ejecucion, { estado: "en_curso" }) }), Date.now()); persistCourt(); drawCourt(); return; }
            courtDo(a, el.hasAttribute("data-arg") ? el.getAttribute("data-arg") : undefined);
            if (a === "goto") { court.showList = false; drawCourt(); }
        }
        if (e.target.closest("[data-nav]")) host.navigate(e.target.closest("[data-nav]").getAttribute("data-nav"));
    }

    function openCourtFicha() {
        var s = C().executionSummary(court.t, Date.now());
        var row = s.rows[s.current];
        var it = row && itemForBlock(row.item);
        var M = Modal();
        if (!it || !M) return;
        var m = M.open({ title: row.item.titulo || "Ejercicio", body: '<div class="trl-court-ficha"></div>', footer: '<button type="button" class="tb-btn" data-modal-close>Volver a la cancha</button>', className: "trl-modal trl-modal--wide" });
        mountFicha(m.el.querySelector(".trl-court-ficha"), it, row.item.academy_ref && row.item.academy_ref.variant_key);
    }

    function courtBoard(b) {
        if (!host.boardFrames || !b.academy_ref || !b.academy_ref.board_id) return "";
        var key = String(b.id) + (court.showFrames ? ":all" : ":1");
        court.boardCache = court.boardCache || {};
        var bf = court.boardCache[key];
        if (bf === undefined) { bf = host.boardFrames(b, court.showFrames ? 8 : 1, 720); court.boardCache[key] = bf; }
        if (!bf || !bf.frames || !bf.frames.length) return "";
        return '<section class="trl-court-board"><h3>Pizarra' + (b.academy_ref.variant_label ? ' <span class="ac-muted">· ' + esc(b.academy_ref.variant_label) + "</span>" : "") + "</h3>" +
            '<div class="trl-court-frames' + (court.showFrames ? " is-all" : "") + '">' + bf.frames.map(function (f) {
                return '<figure><img src="' + f.src + '" alt="Pizarra, paso ' + f.n + '"><figcaption>Paso ' + f.n + (f.name ? " · " + esc(f.name) : "") + "</figcaption>" + (court.showFrames && f.note ? "<p>" + esc(f.note) + "</p>" : "") + "</figure>";
            }).join("") + "</div>" +
            (bf.total > 1 ? '<button type="button" class="tb-btn tb-btn--small" data-court="frames">' + (court.showFrames ? "Ver solo el inicio" : "Ver los " + bf.total + " pasos") + "</button>" : "") +
            "</section>";
    }

    function drawCourt() {
        if (!court) return;
        var sec = container.querySelector(".trl-court");
        if (!sec) return;
        var t = court.t;
        var now = Date.now();
        var s = C().executionSummary(t, now);
        var ex = t.ejecucion;
        var finished = s.finished;
        var row = s.rows[s.current] || s.rows[0];
        var b = row.item;
        var doneCount = s.done.length + s.skipped.length;
        var pct = s.total ? Math.round(doneCount / s.total * 100) : 0;
        var next = s.rows.slice(s.current + 1).filter(function (r) { return r.estado === "pendiente"; })[0] || null;
        var stateChip = row.estado === "realizado" ? '<span class="trl-court-chip is-done">' + icon("check") + "Hecho</span>" : row.estado === "omitido" ? '<span class="trl-court-chip is-skip">Omitido</span>' : "";
        var head =
            '<header class="trl-court-head">' +
            '<button type="button" class="trl-icon-btn" data-court="exit" aria-label="Salir del modo cancha">' + icon("back") + "</button>" +
            '<div class="trl-court-title"><h2>' + esc(t.nombre || "Entrenamiento") + "</h2><p>" + esc(t.categoria || "Sin categoría") + " · " + doneCount + " de " + s.total + " ejercicios" + "</p></div>" +
            '<div class="trl-court-session"><span>Sesión</span><strong data-court-total>' + C().fmtElapsed(s.realMs) + "</strong><small>de " + s.planned + " min</small></div>" +
            '<div class="trl-court-progress" role="progressbar" aria-label="Ejercicios terminados" aria-valuemin="0" aria-valuemax="' + s.total + '" aria-valuenow="' + doneCount + '"><span style="width:' + pct + '%"></span></div>' +
            "</header>";
        if (finished) {
            var ev = t.evaluacion;
            sec.innerHTML = head +
                '<div class="trl-court-end"><h3>' + icon("check") + "Sesión terminada</h3>" +
                '<dl class="trl-court-sum"><div><dt>Planificado</dt><dd>' + s.planned + " min</dd></div><div><dt>Real (cronómetro)</dt><dd>" + (s.realMin != null ? s.realMin + " min" : "Sin registrar") + "</dd></div>" +
                "<div><dt>Realizados</dt><dd>" + s.done.length + " de " + s.total + "</dd></div><div><dt>Omitidos</dt><dd>" + s.skipped.length + "</dd></div></dl>" +
                (ev ? '<p class="trl-court-ev">' + icon("check") + "Evaluada" + (ev.valoracion ? ": " + esc(C().ratingLabel(ev.valoracion)) : "") + "</p>" : '<p class="ac-muted">Todavía no la evaluaste. Es opcional y podés hacerlo después desde el historial.</p>') +
                '<div class="trl-court-endbtns"><button type="button" class="tb-btn tb-btn--accent trl-court-big" data-court="evaluate">' + (ev ? "Editar evaluación" : "Evaluar ahora") + "</button>" +
                '<button type="button" class="tb-btn" data-court="reopen">Volver a la sesión</button>' +
                '<button type="button" class="tb-btn" data-nav="trlab_historial">Ir al historial</button></div></div>';
            return;
        }
        var info = courtContent(b);
        var left = row.target * 60000 - row.ms;
        var main = row.pause
            ? '<div class="trl-court-pause">' + icon("drop") + "<p>" + esc(b.titulo || "Pausa") + "</p></div>"
            : (info.objetivo ? '<section><h3>Objetivo</h3><p>' + esc(info.objetivo) + "</p></section>" : "") +
              (info.consignas.length ? '<section class="trl-court-cues"><h3>Consignas</h3><ul>' + info.consignas.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></section>" : "") +
              (b.carga && root.BasketPhysical ? '<section class="trl-court-load"><h3>Carga</h3><ul>' + root.BasketPhysical.loadLines(b.carga).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" : "") +
              (info.organizacion ? '<section><h3>Organización</h3><p>' + esc(info.organizacion) + "</p></section>" : "") +
              (info.corregir.length ? '<section><h3>A corregir</h3><ul>' + info.corregir.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></section>" : "") +
              (info.texto ? '<section><p class="trl-court-text">' + esc(info.texto) + "</p></section>" : "") +
              (b.observaciones ? '<section class="trl-court-obs"><h3>Tus observaciones</h3><p>' + esc(b.observaciones) + "</p></section>" : "") +
              courtBoard(b) +
              (info.item ? '<button type="button" class="tb-btn trl-court-wide" data-court="ficha">' + icon("book") + "Ver ficha completa y simulación</button>" : "");
        var list = court.showList ? '<ol class="trl-court-list">' + s.rows.map(function (r) {
            var st = r.estado === "realizado" ? "Hecho" : r.estado === "omitido" ? "Omitido" : r.index === s.current ? "En pantalla" : "";
            return '<li><button type="button" class="trl-court-li' + (r.index === s.current ? " is-current" : "") + (r.estado !== "pendiente" ? " is-" + r.estado : "") + '" data-court="goto" data-arg="' + esc(r.id) + '"><span>' + (r.index + 1) + ". " + esc(r.item.titulo || "Sin título") + "</span><small>" + r.target + " min" + (st ? " · " + st : "") + "</small></button></li>";
        }).join("") + "</ol>" : "";
        sec.innerHTML = head +
            '<div class="trl-court-body">' +
            '<article class="trl-court-card">' +
            '<p class="trl-court-sec"><span class="trl-dot" style="background:' + C().colorHex(row.section.color) + '"></span>' + esc(row.section.nombre) + " · " + (s.current + 1) + " de " + s.rows.length + stateChip + "</p>" +
            "<h2>" + esc(b.titulo || "Sin título") + "</h2>" +
            '<div class="trl-court-timer' + (row.target > 0 && left < 0 ? " is-over" : "") + '">' +
            '<strong data-court-timer aria-live="off">' + C().fmtElapsed(row.ms) + "</strong>" +
            '<span>de ' + row.target + " min" + (row.extra ? " (" + (row.extra > 0 ? "+" : "") + row.extra + " sobre lo planificado)" : "") + "</span>" +
            '<span data-court-rem>' + (row.target ? (left >= 0 ? "Quedan " + C().fmtElapsed(left) : "+" + C().fmtElapsed(-left) + " sobre lo previsto") : "") + "</span>" +
            "</div>" +
            '<div class="trl-court-ctrl">' +
            (ex.corriendo
                ? '<button type="button" class="trl-court-play is-on" data-court="pause">' + icon("pause") + "Pausar</button>"
                : '<button type="button" class="trl-court-play" data-court="' + (row.ms > 0 ? "resume" : "start") + '">' + icon("play") + (row.ms > 0 ? "Reanudar" : "Iniciar") + "</button>") +
            '<button type="button" class="trl-court-btn" data-court="time" data-arg="-1" aria-label="Restar un minuto">−1 min</button>' +
            '<button type="button" class="trl-court-btn" data-court="time" data-arg="1" aria-label="Sumar un minuto">+1 min</button>' +
            '<button type="button" class="trl-court-btn" data-court="reset" aria-label="Reiniciar el cronómetro de este ejercicio">' + icon("history") + "Reiniciar</button>" +
            "</div>" +
            '<div class="trl-court-nav">' +
            '<button type="button" class="trl-court-btn" data-court="prev"' + (s.current <= 0 ? " disabled" : "") + ">" + icon("prev") + "Anterior</button>" +
            (row.estado === "pendiente"
                ? '<button type="button" class="trl-court-btn trl-court-done" data-court="done">' + icon("check") + "Hecho</button>" +
                  '<button type="button" class="trl-court-btn" data-court="skip">Omitir</button>'
                : '<button type="button" class="trl-court-btn" data-court="undo">Deshacer «' + (row.estado === "realizado" ? "Hecho" : "Omitido") + "»</button>") +
            '<button type="button" class="trl-court-btn" data-court="next"' + (s.current >= s.rows.length - 1 ? " disabled" : "") + ">Siguiente" + icon("next") + "</button>" +
            "</div>" +
            '<div class="trl-court-info">' + main + "</div>" +
            "</article>" +
            (next ? '<aside class="trl-court-next"><span>Después</span><strong>' + esc(next.item.titulo || "Sin título") + "</strong><small>" + next.target + " min" + (courtContent(next.item).materiales ? " · Materiales: " + esc(courtContent(next.item).materiales) : "") + "</small></aside>" : '<aside class="trl-court-next"><span>Después</span><strong>No quedan ejercicios pendientes</strong></aside>') +
            '<div class="trl-court-foot"><button type="button" class="tb-btn" data-court="list" aria-expanded="' + (court.showList ? "true" : "false") + '">' + icon("list") + (court.showList ? "Ocultar ejercicios" : "Todos los ejercicios") + "</button>" +
            '<button type="button" class="tb-btn tb-btn--accent" data-court="finish">Terminar sesión</button></div>' +
            list +
            '<p class="trl-court-note ac-muted">El cronómetro se guarda con marcas de tiempo: si la pantalla se apaga o cambiás de app, al volver muestra el tiempo correcto. Lo que hagas acá no cambia lo planificado.</p>' +
            "</div>";
    }

    function confirmFinish() {
        var M = Modal();
        var s = C().executionSummary(court.t, Date.now());
        var go = function (evaluate) {
            court.t = C().courtAction(court.t, "finish", Date.now());
            persistCourt();
            releaseWakeLock();
            drawCourt();
            try { container.querySelector(".trl-court").scrollIntoView({ block: "start" }); } catch (e) { /* nada */ }
            if (evaluate) openEvaluationModal(court.t, function (nt) { court.t = nt; drawCourt(); });
        };
        if (!M) { go(false); return; }
        var m = M.open({
            title: "Terminar sesión",
            body: '<p>Realizados: <strong>' + s.done.length + " de " + s.total + "</strong>" + (s.skipped.length ? " · Omitidos: <strong>" + s.skipped.length + "</strong>" : "") + (s.pending.length ? " · Sin marcar: <strong>" + s.pending.length + "</strong>" : "") + "</p>" +
                "<p>Tiempo con el cronómetro: <strong>" + (s.realMin != null ? s.realMin + " min" : "sin registrar") + "</strong> (planificado: " + s.planned + " min).</p>" +
                '<p class="ac-muted">El entrenamiento pasa a «Realizado». Lo planificado no cambia.</p>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Seguir en la cancha</button><button type="button" class="tb-btn" data-end-only>Terminar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Terminar y evaluar</button>',
            className: "trl-modal"
        });
        m.footer.querySelector("[data-ok]").addEventListener("click", function () { m.close("ok"); go(true); });
        m.footer.querySelector("[data-end-only]").addEventListener("click", function () { m.close("ok"); go(false); });
    }

    // ------------------------------------------------------------------
    // Evaluación posterior (rápida o detallada, siempre opcional)
    // ------------------------------------------------------------------
    function openEvaluationModal(t, after) {
        var M = Modal();
        if (!M) return;
        var cur = t.evaluacion || null;
        var objs = C().trainingObjectives(t);
        var s = C().executionSummary(t, Date.now());
        var timerMin = s.realMin;
        var curRes = function (i) { return cur && cur.objetivos && cur.objetivos[i] && cur.objetivos[i].texto === objs[i] ? cur.objetivos[i].resultado : ""; };
        var detailed = !!(cur && (cur.dificultades || cur.positivos || cur.retomar || cur.observaciones));
        var m = M.open({
            title: cur ? "Editar evaluación" : "Evaluar la sesión",
            body: '<form class="trl-newform trl-eval" novalidate>' +
                '<p class="ac-muted">Es opcional. Marcá solo lo que observaste: lo que no marques queda como «no observado», no como «no logrado».</p>' +
                '<fieldset class="trl-eval-rate"><legend>¿Cómo salió en general?</legend><div class="trl-eval-seg">' +
                C().RATINGS.map(function (r) { return '<label><input type="radio" name="valoracion" value="' + r[0] + '"' + (cur && cur.valoracion === r[0] ? " checked" : "") + "><span>" + esc(r[1]) + "</span></label>"; }).join("") + "</div></fieldset>" +
                (objs.length ? '<fieldset class="trl-eval-objs"><legend>Objetivos</legend>' + objs.map(function (o, i) {
                    return '<div class="trl-eval-obj"><p>' + esc(o) + '</p><div class="trl-eval-seg trl-eval-seg--sm">' +
                        C().OBJECTIVE_RESULTS.map(function (r) { return '<label><input type="radio" name="obj' + i + '" value="' + r[0] + '"' + (curRes(i) === r[0] ? " checked" : "") + "><span>" + esc(r[1]) + "</span></label>"; }).join("") + "</div></div>";
                }).join("") + "</fieldset>" : '<p class="ac-muted">Este entrenamiento no tenía objetivos cargados.</p>') +
                '<div class="tb-field"><span>Duración real (min)</span>' +
                (timerMin != null && !(cur && cur.duracion_real_origen === "manual")
                    ? '<input type="number" name="duracion" min="1" max="600" inputmode="numeric" placeholder="' + timerMin + '"><small class="ac-muted">Medida con el cronómetro: ' + timerMin + " min. Escribí otra solo si no fue así.</small>"
                    : '<input type="number" name="duracion" min="1" max="600" inputmode="numeric" value="' + (cur && cur.duracion_real_origen === "manual" ? esc(cur.duracion_real_min) : "") + '" placeholder="Sin registrar"><small class="ac-muted">Planificado: ' + C().totalMinutes(t) + " min. Dejalo vacío si no lo sabés.</small>") + "</div>" +
                '<fieldset class="trl-eval-rpe"><legend>Esfuerzo percibido de la sesión (opcional)</legend>' +
                '<div class="tb-field"><span>RPE de 0 (reposo) a 10 (máximo)</span><input type="number" name="rpe" min="0" max="10" step="0.5" inputmode="decimal" value="' + (cur && cur.rpe_sesion != null ? esc(cur.rpe_sesion) : "") + '" placeholder="Sin registrar"></div>' +
                '<div class="trl-eval-seg trl-eval-seg--sm">' + [["jugadores", "Promedio de lo que informaron los jugadores"], ["entrenador", "Estimación del entrenador"]].map(function (o) {
                    return '<label><input type="radio" name="rpe_fuente" value="' + o[0] + '"' + ((cur && cur.rpe_fuente ? cur.rpe_fuente : "jugadores") === o[0] ? " checked" : "") + "><span>" + esc(o[1]) + "</span></label>";
                }).join("") + '</div><small class="ac-muted">Con la duración real se calcula la carga de la sesión (minutos × RPE, en unidades arbitrarias). Es una herramienta descriptiva: no predice lesiones ni reemplaza la opinión de un profesional.</small></fieldset>' +
                '<details class="trl-eval-more"' + (detailed ? " open" : "") + "><summary>Agregar más detalle</summary>" +
                [["dificultades", "Dificultades observadas"], ["positivos", "Aspectos positivos"], ["retomar", "Contenidos a retomar"], ["observaciones", "Observaciones personales"]].map(function (f) {
                    return '<div class="tb-field"><span>' + esc(f[1]) + '</span><textarea name="' + f[0] + '" rows="2" maxlength="2000">' + esc(cur && cur[f[0]] || "") + "</textarea></div>";
                }).join("") + "</details></form>",
            footer: '<button type="button" class="tb-btn" data-modal-close>Ahora no</button><button type="button" class="tb-btn tb-btn--accent" data-ok>Guardar evaluación</button>',
            className: "trl-modal"
        });
        var form = m.el.querySelector("form");
        function save() {
            var f = form.elements;
            var data = { objetivos: {}, valoracion: (form.querySelector('input[name="valoracion"]:checked') || {}).value, duracion_real_min: f.duracion.value, rpe_sesion: f.rpe.value, rpe_fuente: (form.querySelector('input[name="rpe_fuente"]:checked') || {}).value };
            objs.forEach(function (_o, i) { var x = form.querySelector('input[name="obj' + i + '"]:checked'); if (x) data.objetivos[i] = x.value; });
            ["dificultades", "positivos", "retomar", "observaciones"].forEach(function (k) { data[k] = f[k].value; });
            data.modo = ["dificultades", "positivos", "retomar", "observaciones"].some(function (k) { return String(data[k] || "").trim(); }) ? "detallada" : "rapida";
            var latest = host.get(t.id) || t;
            var nt = C().applyEvaluation(latest, C().buildEvaluation(latest, data, Date.now()));
            var r = host.saveTraining(nt);
            m.close("ok");
            toast("Evaluación guardada. Lo planificado no cambió.");
            if (after) after(r && r.training || nt);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); save(); });
        m.footer.querySelector("[data-ok]").addEventListener("click", save);
    }

    // ------------------------------------------------------------------
    // Fase 7 · Análisis metodológico (sesión e historial)
    // ------------------------------------------------------------------
    /** Datos metodológicos reales de la ficha de una actividad; null si no tiene ficha. */
    function methodInfo(b) {
        var r = b && b.academy_ref;
        if (!r) return null;
        var hit = catalog().byKey[r.exercise_key || (r.article_id + ":" + r.exercise_id)];
        if (!hit) return null;
        var ex = hit.item.ex || {}, m = ex.meta || {};
        var plain = function (x) { return Ex() && Ex().plain ? Ex().plain(x) : String(x || ""); };
        var works = (Array.isArray(ex.works) ? ex.works : []).map(plain).filter(Boolean);
        return {
            source: hit.row.source,
            topic: hit.row.topic,
            tipo: m.tipo || null,
            // Oposición: el dato de la ficha; si no está, lo que muestra su pizarra (defensores dibujados),
            // igual que el filtro de la biblioteca. Sin dato ni pizarra queda sin clasificar.
            opposition: typeof m.opposition === "boolean" ? m.opposition : ex.board && Ex() && Ex().hasOpposition ? Ex().hasOpposition(hit.item) : undefined,
            // Toma de decisiones: solo si la ficha lo declara (contenido "Toma de decisiones" o "Lectura …").
            decision: works.some(function (w) { return /^(toma de decisiones|lectura\b)/i.test(w); }),
            works: works
        };
    }

    function pctOf(v, total) { return total > 0 ? Math.round(v / total * 100) : 0; }

    function barList(rows, total, opts) {
        opts = opts || {};
        var max = rows.reduce(function (s, r) { return Math.max(s, r.minutes); }, 0);
        if (!rows.length) return '<p class="ac-muted">' + esc(opts.empty || "Sin datos.") + "</p>";
        return '<ul class="trl-topics trl-an-bars">' + rows.map(function (r) {
            var w = max ? Math.max(3, Math.round(r.minutes / (opts.relative ? max : total) * 100)) : 0;
            var tip = r.label + ": " + r.minutes + " min" + (opts.noPct ? "" : " (" + pctOf(r.minutes, total) + "%)") + (r.note ? " · " + r.note : "");
            return '<li title="' + esc(tip) + '"><span class="trl-topic-name">' + (r.color ? '<span class="trl-dot" style="background:' + C().colorHex(r.color) + '"></span>' : "") + esc(r.label) + (r.note ? ' <small class="ac-muted">' + esc(r.note) + "</small>" : "") + "</span>" +
                '<span class="trl-topic-min">' + r.minutes + " min" + (opts.noPct ? "" : " · " + pctOf(r.minutes, total) + "%") + "</span>" +
                '<span class="trl-topic-bar' + (r.none ? " is-none" : "") + '"><span style="width:' + w + '%"></span></span></li>';
        }).join("") + "</ul>";
    }

    /** Barra partida en 2 categorías + «sin clasificar», con leyenda que da los valores en texto. */
    function splitBar(title, parts, total, help) {
        parts = parts.filter(function (p) { return p.kind !== "none" || p.minutes > 0; });
        var segs = parts.filter(function (p) { return p.minutes > 0; });
        return '<div class="trl-split"><div class="trl-split-head"><h4>' + esc(title) + "</h4>" + (help ? '<small class="ac-muted">' + esc(help) + "</small>" : "") + "</div>" +
            '<div class="trl-split-bar" role="img" aria-label="' + esc(title + ": " + parts.map(function (p) { return p.label + " " + p.minutes + " min"; }).join(", ")) + '">' +
            segs.map(function (p) { return '<span class="trl-seg trl-seg--' + p.kind + '" style="flex-grow:' + p.minutes + '" title="' + esc(p.label + ": " + p.minutes + " min (" + pctOf(p.minutes, total) + "%)") + '"></span>'; }).join("") + "</div>" +
            '<ul class="trl-split-legend">' + parts.map(function (p) {
                return '<li><span class="trl-key trl-seg--' + p.kind + '"></span>' + esc(p.label) + " <strong>" + p.minutes + " min</strong> <span class=\"ac-muted\">" + pctOf(p.minutes, total) + "%</span></li>";
            }).join("") + "</ul></div>";
    }

    function analysisHtml(m, scope) {
        if (!m.active) return '<p class="ac-muted">' + (scope === "historial" ? "No hay actividades en estas sesiones." : "Todavía no hay actividades para analizar.") + "</p>";
        var label = function (id) { return Ex() && Ex().taskTypeLabel ? Ex().taskTypeLabel(id) || id : id; };
        var areas = m.areas.map(function (a) { return { label: a.label, minutes: a.minutes }; });
        if (m.areaNone) areas.push({ label: "Sin clasificar", minutes: m.areaNone, none: true, note: "actividades propias o sin ficha" });
        var tipos = m.tipos.map(function (x) { return { label: label(x.id), minutes: x.minutes }; });
        if (m.tipoNone) tipos.push({ label: "Sin clasificar", minutes: m.tipoNone, none: true, note: "la ficha no indica el tipo" });
        return '<div class="trl-an">' +
            '<p class="trl-an-sum">' + (scope === "historial" ? m.sessions + (m.sessions === 1 ? " sesión · " : " sesiones · ") : "") + "<strong>" + m.active + " min</strong> de actividades" + (m.pauses ? " · " + m.pauses + " min de pausas (fuera del análisis)" : "") + " · " + pctOf(m.classified, m.active) + "% con ficha de la Academia</p>" +
            '<section class="trl-an-sec"><h3>Distribución del tiempo</h3><p class="ac-muted trl-note">Cada minuto cuenta una sola vez.</p>' +
            '<div class="trl-an-grid">' +
            (scope === "historial" ? "" : '<div><h4>Por bloque</h4>' + barList(m.blocks.map(function (b) { return { label: b.label, minutes: b.minutes, color: b.color }; }), m.active) + "</div>") +
            '<div><h4>Por fundamento o área</h4>' + barList(areas, m.active) + "</div></div></section>" +
            '<section class="trl-an-sec"><h3>Características metodológicas</h3><p class="ac-muted trl-note">Salen de los datos cargados en cada ficha. Lo que la ficha no indica queda «sin clasificar».</p>' +
            splitBar("Trabajo individual y colectivo", [{ label: "Individual (Fundamentos)", minutes: m.work.individual, kind: "a" }, { label: "Colectivo (Tactical Lab)", minutes: m.work.colectivo, kind: "b" }, { label: "Sin clasificar", minutes: m.work.none, kind: "none" }], m.active, "Según el área de la Academia de la que viene el ejercicio") +
            splitBar("Oposición", [{ label: "Con oposición", minutes: m.opposition.con, kind: "a" }, { label: "Sin oposición", minutes: m.opposition.sin, kind: "b" }, { label: "Sin clasificar", minutes: m.opposition.none, kind: "none" }], m.active, "Dato de la ficha o, si falta, defensores dibujados en su pizarra") +
            splitBar("Toma de decisiones", [{ label: "La ficha trabaja lectura o decisión", minutes: m.decision.si, kind: "a" }, { label: "No figura en la ficha", minutes: m.decision.no, kind: "b" }, { label: "Sin clasificar", minutes: m.decision.none, kind: "none" }], m.active) +
            '<div class="trl-an-types"><h4>Tipo de tarea</h4><p class="ac-muted trl-note">Analítico, juego reducido, global y las demás formas con que está planteado cada ejercicio.</p>' + barList(tipos, m.active) + "</div></section>" +
            '<section class="trl-an-sec"><h3>Contenidos presentes</h3><p class="ac-muted trl-note">Todo lo que trabaja cada ejercicio, además de su área principal. Un ejercicio suma en varios contenidos, así que estos minutos se superponen y no suman el total.</p>' +
            barList(m.presence.slice(0, 12).map(function (p) { return { label: p.label, minutes: p.minutes, note: "en " + p.count + (p.count === 1 ? " ejercicio" : " ejercicios") }; }), m.active, { relative: true, noPct: true, empty: "Ningún ejercicio indica contenidos secundarios." }) +
            (m.presence.length > 12 ? '<p class="ac-muted trl-note">Y ' + (m.presence.length - 12) + " contenidos más.</p>" : "") + "</section>" +
            '<p class="trl-an-foot ac-muted">No hay porcentajes ideales: una sesión puede dedicar casi todo el tiempo a un solo objetivo y estar bien planteada. Esto es para mirar la sesión, no para calificarla.</p>' +
            "</div>";
    }

    function renderAnalysis(id) {
        var t = host.get(id);
        if (!t) {
            container.innerHTML = '<section class="trl"><div class="trl-empty"><p><strong>No encontramos ese entrenamiento.</strong></p><button type="button" class="tb-btn" data-nav="trlab_lista">Ir a Mis entrenamientos</button></div></section>';
            bindCommon(container.querySelector(".trl"));
            return;
        }
        var m = C().methodology(t, methodInfo);
        container.innerHTML = '<section class="trl trl-analysis">' +
            '<header class="trl-pagehead"><div><p class="trl-kicker">Análisis de la sesión</p><h2>' + esc(t.nombre || "Entrenamiento") + "</h2>" +
            '<p class="ac-muted">' + esc([t.categoria, t.fecha ? fmtDate(t) : "", C().totalMinutes(t) + " min planificados"].filter(Boolean).join(" · ")) + "</p></div>" +
            '<div class="trl-pagehead-actions"><button type="button" class="tb-btn" data-nav="trlab_editor__' + esc(t.id) + '">' + icon("back") + "Volver al editor</button></div></header>" +
            '<div class="trl-panel">' + analysisHtml(m, "sesion") + "</div></section>";
        bindCommon(container.querySelector(".trl-analysis"));
    }

    /** Tendencia semanal: minutos planificados y reales (misma escala, un solo eje). */
    function trendHtml(weeks) {
        if (weeks.length < 2) return '<p class="ac-muted">Hace falta al menos dos semanas con sesiones para ver una tendencia.</p>';
        var max = weeks.reduce(function (s, w) { return Math.max(s, w.planned, w.real); }, 0) || 1;
        var anyReal = weeks.some(function (w) { return w.realKnown; });
        var dm = function (k) { var p = String(k).split("-"); return p[2] + "/" + p[1]; };
        return '<div class="trl-trend" role="img" aria-label="Minutos por semana">' + weeks.map(function (w) {
            var tip = "Semana del " + dm(w.week) + ": " + w.sessions + (w.sessions === 1 ? " sesión, " : " sesiones, ") + w.planned + " min planificados" + (w.realKnown ? ", " + w.real + " min reales en " + w.realKnown : ", sin minutos reales");
            return '<div class="trl-trend-col" title="' + esc(tip) + '"><div class="trl-trend-bars">' +
                '<span class="trl-seg--a" style="height:' + Math.max(2, Math.round(w.planned / max * 100)) + '%"></span>' +
                (anyReal ? '<span class="trl-seg--b" style="height:' + (w.realKnown ? Math.max(2, Math.round(w.real / max * 100)) : 0) + '%"></span>' : "") +
                '</div><span class="trl-trend-x">' + dm(w.week) + "</span></div>";
        }).join("") + "</div>" +
            '<ul class="trl-split-legend"><li><span class="trl-key trl-seg--a"></span>Planificados</li>' + (anyReal ? '<li><span class="trl-key trl-seg--b"></span>Reales (solo sesiones registradas)</li>' : '<li class="ac-muted">Todavía no hay minutos reales registrados.</li>') + "</ul>" +
            '<details class="trl-trend-table"><summary>Ver como tabla</summary><table><thead><tr><th>Semana</th><th>Sesiones</th><th>Planificados</th><th>Reales</th></tr></thead><tbody>' +
            weeks.map(function (w) { return "<tr><td>" + dm(w.week) + "</td><td>" + w.sessions + "</td><td>" + w.planned + "</td><td>" + (w.realKnown ? w.real + (w.realKnown < w.sessions ? " (" + w.realKnown + " de " + w.sessions + ")" : "") : "–") + "</td></tr>"; }).join("") +
            "</tbody></table></details>";
    }

    var RESULT_TXT = { logrado: "Logrado", parcial: "Parcial", no_logrado: "No logrado", no_observado: "No observado" };

    function historyExtrasHtml(items) {
        var cont = C().objectiveContinuity(items);
        var res = C().objectiveResults(items);
        var pend = C().pendingContents(items);
        var linkTo = function (id, txt) { return '<a href="#" class="trl-card-link trl-inline-link" data-open="' + esc(id) + '">' + esc(txt) + "</a>"; };
        var dateTxt = function (f) { return f ? fmtDate({ fecha: f }) : "Sin fecha"; };
        var totalObj = res.logrado + res.parcial + res.no_logrado + res.no_observado;
        return '<div class="trl-hist-grid trl-hist-grid--extra">' +
            '<section class="trl-panel"><h3>Evaluaciones</h3>' +
            (res.evaluated
                ? '<p class="ac-muted trl-note">' + res.evaluated + (res.evaluated === 1 ? " sesión evaluada" : " sesiones evaluadas") + (res.notEvaluated ? " · " + res.notEvaluated + " sin evaluar (no cuentan)" : "") + ".</p>" +
                  (totalObj ? '<ul class="trl-results">' + ["logrado", "parcial", "no_logrado", "no_observado"].map(function (k) { return "<li><strong>" + res[k] + "</strong><span>" + RESULT_TXT[k] + "</span></li>"; }).join("") + "</ul>" : '<p class="ac-muted">Las sesiones evaluadas no tenían objetivos cargados.</p>')
                : '<p class="ac-muted">Ninguna sesión de este período fue evaluada. Se muestran como «No evaluado», sin resultado.</p>') +
            "<h3 class=\"trl-mt\">Contenidos a retomar</h3>" +
            (pend.length ? '<ul class="trl-pend">' + pend.slice(0, 8).map(function (p) { return "<li><span class=\"ac-muted\">" + esc(dateTxt(p.fecha)) + " · " + linkTo(p.id, p.nombre || "Sesión") + "</span><p>" + esc(p.texto) + "</p></li>"; }).join("") + "</ul>"
                : '<p class="ac-muted">No hay contenidos a retomar anotados en las evaluaciones.</p>') +
            "</section>" +
            '<section class="trl-panel"><h3>Continuidad de objetivos</h3><p class="ac-muted trl-note">Objetivos que se repiten en más de una sesión (mismo texto), con el resultado de cada una cuando se evaluó.</p>' +
            (cont.length ? '<ul class="trl-contobj">' + cont.slice(0, 8).map(function (o) {
                return "<li><strong>" + esc(o.texto) + '</strong> <span class="ac-muted">' + o.sesiones.length + " sesiones</span><div class=\"trl-contobj-ses\">" + o.sesiones.slice(0, 8).map(function (s) {
                    return '<a href="#" class="trl-card-link trl-chip-s' + (s.resultado ? " is-" + s.resultado : "") + '" data-open="' + esc(s.id) + '">' + esc(s.fecha ? fmtDate({ fecha: s.fecha }) : "Sin fecha") + " · " + esc(s.resultado ? RESULT_TXT[s.resultado] : "No evaluado") + "</a>";
                }).join("") + "</div></li>";
            }).join("") + "</ul>" : '<p class="ac-muted">Ningún objetivo se repite en este período.</p>') +
            "</section></div>";
    }

    // ------------------------------------------------------------------
    // Fase 8 · Integraciones: asistente (Gemini), Seguimiento, Shooting Lab, sin conexión
    // ------------------------------------------------------------------
    var STOP = { para: 1, con: 1, una: 1, unos: 1, unas: 1, los: 1, las: 1, del: 1, que: 1, quiero: 1, trabajar: 1, tengo: 1, minutos: 1, jugadores: 1, media: 1, cancha: 1, aro: 1, aros: 1, sesion: 1, entrenamiento: 1, mas: 1, menos: 1, sobre: 1, como: 1, este: 1, esta: 1, entre: 1, desde: 1, hasta: 1, muy: 1, todo: 1, todos: 1 };
    function words(s) {
        return C().normText ? C().normText(s).split(/[^a-z0-9ñ]+/).filter(function (w) { return w.length >= 4 && !STOP[w]; }).map(function (w) { return w.replace(/(es|s)$/, ""); }) : [];
    }

    /**
     * Candidatos deterministas para el asistente: compatibles con las condiciones (sin IA) y
     * ordenados por coincidencia con el pedido. Solo datos de ficha, sin nada de jugadores.
     */
    function assistantCandidates(pedido, cond) {
        var cat = catalog();
        var E = Ex();
        var w = words(pedido);
        var pseudo = { condiciones: { jugadores: cond.jugadores || null, espacio: cond.espacio || "", aros: cond.aros != null && cond.aros !== "" ? cond.aros : null, materiales: cond.materiales || [] } };
        var hasCond = E && E.hasConditions && E.hasConditions(pseudo);
        var cobj = hasCond ? E.conditionsOf(pseudo) : null;
        var rows = [];
        cat.items.forEach(function (it, i) {
            var row = cat.index[i];
            var st = hasCond ? C().compatState(E.checkCompatibility(it.ex, cobj, null)) : null;
            if (st && st.id === "adaptar" && st.hard && !(st.alternatives || []).length) return;
            var score = 0;
            w.forEach(function (x) { if (row.head.indexOf(x) >= 0) score += 3; else if (row.hay.indexOf(x) >= 0) score += 1; });
            rows.push({ i: i, score: score, ok: !st || st.id === "compatible" || st.id === "insuficiente" });
        });
        rows.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
        var top = rows.filter(function (r) { return r.score > 0; }).slice(0, 45);
        if (top.length < 15) {
            // Pocos resultados: se suman ejercicios de áreas distintas para que haya con qué armar la sesión.
            var areas = {};
            top.forEach(function (r) { areas[cat.index[r.i].area] = true; });
            rows.forEach(function (r) { if (top.length < 30 && r.score === 0 && !areas[cat.index[r.i].area]) { areas[cat.index[r.i].area] = true; top.push(r); } });
        }
        return top.map(function (r) {
            var it = cat.items[r.i], m = it.ex.meta || {}, row = cat.index[r.i];
            return {
                key: it.key, nombre: it.ex.name, area: row.topic || "", objetivo: m.objetivo || "",
                minutos: Array.isArray(m.minutes) ? m.minutes : [], tipo: m.tipo || "", oposicion: typeof m.opposition === "boolean" ? m.opposition : null,
                jugadores: [m.minPlayers || 1, m.maxPlayers || m.minPlayers || 1], nivel: m.level || "", compatible: r.ok
            };
        });
    }

    var needsCache = {};
    /** Resumen agregado de objetivos de los jugadores (Seguimiento). null si no está disponible. */
    function loadNeeds(categoria, cb) {
        var k = String(categoria || "");
        var hit = needsCache[k];
        if (hit && Date.now() - hit.at < 300000) { cb(hit.v); return; }
        if (!host.api) { cb(null); return; }
        host.api("/api/player-dev/training-needs?categoria=" + encodeURIComponent(k)).then(function (r) {
            var v = r.ok && r.data && r.data.installed !== false && r.data.focuses && r.data.focuses.length ? r.data : null;
            // Solo se guarda una respuesta válida del servidor (5 minutos); un error no queda guardado.
            if (r.ok && r.data && r.data.ok === true) needsCache[k] = { at: Date.now(), v: v };
            cb(v);
        }).catch(function () { cb(null); });
    }

    function needsChipsHtml(n, attr) {
        if (!n) return "";
        return '<div class="trl-needs"><p class="trl-needs-head"><strong>Según los objetivos de tus jugadores</strong> <span class="ac-muted">' +
            esc(n.scope === "categoria" ? n.categoria : "todas las categorías") + " · " + n.players + (n.players === 1 ? " jugador" : " jugadores") + "</span></p>" +
            '<div class="trl-needs-chips">' + n.focuses.slice(0, 8).map(function (f) {
                return '<button type="button" class="trl-chip" ' + attr + '="' + esc(f.q) + '" title="Buscar ejercicios de ' + esc(f.label) + '">' + esc(f.label) + " <small>" + f.players + "</small></button>";
            }).join("") + "</div>" +
            '<p class="ac-muted trl-note">Cuántos jugadores tienen un objetivo activo de cada tema (de Seguimiento y Shooting Lab). Solo orienta la búsqueda: no es un diagnóstico y planificar no cambia sus objetivos.</p></div>';
    }

    function drawLibNeeds() {
        if (!ed || ed.mode !== "training") return;
        var box = ed.root.querySelector(".trl-lib-needs");
        if (!box) return;
        loadNeeds(ed.t.categoria, function (n) {
            if (!ed || !box.isConnected) return;
            box.innerHTML = needsChipsHtml(n, "data-need-q");
        });
    }

    var SPACE_TXT = { half: "Media cancha", full: "Cancha completa" };

    function openAssistantModal(t) {
        var M = Modal();
        if (!M || !host.api) { toast("El asistente no está disponible en este momento."); return; }
        var inEditor = !!(t && ed && String(ed.t.id) === String(t.id));
        var c = (t && t.condiciones) || {};
        var m = M.open({
            title: "Pedir una propuesta al asistente",
            body: '<form class="trl-newform trl-ai" novalidate>' +
                '<p class="ac-muted">El asistente elige entre ejercicios reales de la Academia que encajan con tus condiciones. Vas a ver la propuesta antes de aplicarla y nada se cambia solo.</p>' +
                '<div class="tb-field"><span>¿Qué querés trabajar?</span><textarea name="pedido" rows="3" maxlength="1500" placeholder="Ej.: finalizaciones con la mano menos hábil y defensa individual. Quiero terminar con un juego reducido.">' + esc(t && t.objetivos && t.objetivos.principal || "") + "</textarea></div>" +
                '<div class="trl-ai-needs"></div>' +
                '<div class="trl-ai-grid">' +
                '<label class="tb-field"><span>Categoría</span><input name="categoria" maxlength="60" value="' + esc(t && t.categoria || "") + '" placeholder="Ej.: U15"></label>' +
                '<label class="tb-field"><span>Jugadores</span><input name="jugadores" type="number" min="1" max="60" inputmode="numeric" value="' + esc(c.jugadores || "") + '"></label>' +
                '<label class="tb-field"><span>Espacio</span><select name="espacio"><option value="">Sin indicar</option><option value="half"' + (c.espacio === "half" ? " selected" : "") + '>Media cancha</option><option value="full"' + (c.espacio === "full" ? " selected" : "") + ">Cancha completa</option></select></label>" +
                '<label class="tb-field"><span>Aros</span><input name="aros" type="number" min="0" max="12" inputmode="numeric" value="' + esc(c.aros != null ? c.aros : "") + '"></label>' +
                '<label class="tb-field"><span>Minutos</span><input name="duracion" type="number" min="10" max="300" inputmode="numeric" value="' + esc(t && t.duracion_objetivo || "") + '"></label>' +
                "</div>" +
                '<p class="ac-muted trl-note">Se envía tu pedido, estas condiciones y la lista de ejercicios candidatos. No se envían datos de jugadores.</p>' +
                '<div class="trl-ai-out" aria-live="polite"></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>' + icon("spark") + "Pedir propuesta</button>",
            className: "trl-modal trl-modal--ai"
        });
        var form = m.el.querySelector("form");
        var out = form.querySelector(".trl-ai-out");
        var okBtn = m.footer.querySelector("[data-ok]");
        loadNeeds(t && t.categoria, function (n) {
            var box = form.querySelector(".trl-ai-needs");
            if (box && n) box.innerHTML = needsChipsHtml(n, "data-ai-need");
        });
        form.addEventListener("click", function (e) {
            var b = e.target.closest("[data-ai-need]");
            if (b) {
                var ta = form.elements.pedido;
                ta.value = (ta.value.trim() ? ta.value.trim() + ". " : "") + b.textContent.replace(/\s*\d+$/, "").trim().toLowerCase();
                ta.focus();
            }
        });
        var current = null;
        function cond() {
            var f = form.elements;
            return { categoria: f.categoria.value.trim(), jugadores: Number(f.jugadores.value) || null, espacio: f.espacio.value, aros: f.aros.value === "" ? null : Number(f.aros.value), duracion: Number(f.duracion.value) || null, materiales: (c.materiales || []).slice() };
        }
        function ask() {
            var pedido = form.elements.pedido.value.trim();
            if (pedido.length < 8) { out.innerHTML = '<p class="trl-ai-err">Contá qué querés trabajar (contenidos, edad, tiempo).</p>'; form.elements.pedido.focus(); return; }
            var k = cond();
            var cands = assistantCandidates(pedido + " " + k.categoria, k);
            if (!cands.length) { out.innerHTML = '<p class="trl-ai-err">No hay ejercicios de la Academia que encajen con esas condiciones.</p>'; return; }
            var body = { mode: "propuesta", pedido: pedido, condiciones: k, candidatos: cands };
            if (inEditor) body.actual = { nombre: ed.t.nombre, objetivo: (ed.t.objetivos || {}).principal || "", bloques: C().courtItems(ed.t).map(function (x) { return { titulo: x.item.titulo, minutos: x.item.duracion_minutos, seccion: x.section.nombre }; }) };
            okBtn.disabled = true;
            out.innerHTML = '<p class="ac-muted">Pensando la propuesta con ' + cands.length + " ejercicios candidatos…</p>";
            host.api("/api/assistant/training-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) {
                okBtn.disabled = false;
                if (!r.ok) { out.innerHTML = '<p class="trl-ai-err">' + esc(r.data && r.data.error || "No se pudo obtener la propuesta. Probá de nuevo.") + "</p>"; return; }
                current = proposalFromServer(r.data.proposal, k);
                drawProposal();
                if (out.scrollIntoView) out.scrollIntoView({ block: "start", behavior: "smooth" });
            }).catch(function () {
                okBtn.disabled = false;
                out.innerHTML = '<p class="trl-ai-err">Sin conexión con el asistente. Revisá internet y probá de nuevo.</p>';
            });
        }
        function drawProposal() {
            var p = current;
            var diff = p.objetivo_min ? p.total - p.objetivo_min : 0;
            out.innerHTML = '<section class="trl-ai-prop"><h3>Propuesta</h3>' +
                (p.objetivo_principal ? '<p><strong>Objetivo:</strong> ' + esc(p.objetivo_principal) + "</p>" : "") +
                (p.objetivos_secundarios.length ? '<p class="ac-muted">También: ' + esc(p.objetivos_secundarios.join(" · ")) + "</p>" : "") +
                p.bloques.map(function (b) {
                    return '<div class="trl-ai-block"><h4>' + esc(b.nombre) + ' <span class="ac-muted">' + b.ejercicios.reduce(function (s, e) { return s + e.minutos; }, 0) + " min</span></h4><ul>" + b.ejercicios.map(function (e) {
                        return '<li><strong>' + esc(e.item.ex.name) + '</strong> <span class="ac-muted">· ' + e.minutos + " min · " + esc(e.topic || "") + "</span>" + (e.motivo ? "<br><small>" + esc(e.motivo) + "</small>" : "") + "</li>";
                    }).join("") + "</ul></div>";
                }).join("") +
                '<p class="trl-ai-total"><strong>' + p.total + " min</strong> sumados por la app" + (p.objetivo_min ? (diff < 0 ? " · faltan " + (-diff) + " min para llegar a " + p.objetivo_min : diff > 0 ? " · se pasa " + diff + " min de " + p.objetivo_min : " · justo " + p.objetivo_min) : "") + "</p>" +
                (p.descartados ? '<p class="ac-muted trl-note">Se descartaron ' + p.descartados + (p.descartados === 1 ? " ejercicio que no estaba" : " ejercicios que no estaban") + " en la biblioteca.</p>" : "") +
                (p.notas ? '<div class="trl-ai-notes"><strong>Notas del asistente</strong><p>' + esc(p.notas) + "</p></div>" : "") +
                '<div class="trl-ai-actions">' + (inEditor
                    ? '<button type="button" class="tb-btn tb-btn--accent" data-ai-apply>Agregar al entrenamiento</button><span class="ac-muted">Se suma al final, en bloques nuevos. No se borra nada.</span>'
                    : '<button type="button" class="tb-btn tb-btn--accent" data-ai-create>Crear entrenamiento con esta propuesta</button><span class="ac-muted">Se crea como borrador nuevo para que lo revises.</span>') +
                "</div></section>";
        }
        out.addEventListener("click", function (e) {
            if (e.target.closest("[data-ai-apply]")) { m.close("ok"); applyProposal(current); }
            if (e.target.closest("[data-ai-create]")) { m.close("ok"); createFromProposal(current, cond()); }
        });
        okBtn.addEventListener("click", ask);
        form.addEventListener("submit", function (e) { e.preventDefault(); ask(); });
    }

    /** Segunda validación en el navegador: cada clave tiene que existir en el catálogo real. */
    function proposalFromServer(p, cond) {
        var cat = catalog();
        var dropped = (p.descartados || []).length;
        var bloques = (p.bloques || []).map(function (b) {
            var ej = (b.ejercicios || []).map(function (e) {
                var hit = cat.byKey[e.key];
                if (!hit) { dropped++; return null; }
                return { key: e.key, minutos: e.minutos, motivo: e.motivo || "", item: hit.item, topic: hit.row.topic };
            }).filter(Boolean);
            return { nombre: b.nombre, tipo: b.tipo, ejercicios: ej };
        }).filter(function (b) { return b.ejercicios.length; });
        var total = bloques.reduce(function (s, b) { return s + b.ejercicios.reduce(function (t, e) { return t + e.minutos; }, 0); }, 0);
        return { objetivo_principal: p.objetivo_principal || "", objetivos_secundarios: p.objetivos_secundarios || [], bloques: bloques, notas: p.notas || "", descartados: dropped, total: total, objetivo_min: cond.duracion || null };
    }

    var TYPE_COLOR = { calentamiento: "amarillo", fundamentos: "naranja", ejercicio: "celeste", tiro: "naranja", tactica: "azul", juego: "verde", vuelta_calma: "gris" };

    function proposalInto(t, p) {
        p.bloques.forEach(function (b) {
            var r = C().addSection(t, { nombre: b.nombre, tipo: b.tipo, color: TYPE_COLOR[b.tipo] || null });
            t = r.training;
            b.ejercicios.forEach(function (e) {
                var block = Ex().buildBlock(e.item, { minutes: e.minutos, notes: "", blockType: b.tipo });
                block.added_at = new Date().toISOString();
                block.play_ids = [];
                block.origen_asistente = true;
                t = C().addItem(t, block, r.section.id).training;
            });
        });
        return t;
    }

    function applyProposal(p) {
        if (!ed || !p) return;
        var before = C().clone(ed.t);
        var next = proposalInto(C().clone(ed.t), p);
        var o = next.objetivos || (next.objetivos = {});
        if (!String(o.principal || "").trim() && p.objetivo_principal) o.principal = p.objetivo_principal;
        commit(next, { lib: true });
        toast("Propuesta agregada: " + p.bloques.length + (p.bloques.length === 1 ? " bloque nuevo" : " bloques nuevos") + ".", { label: "Deshacer", run: function () { if (ed) commit(before, { lib: true }); } });
    }

    function createFromProposal(p, cond) {
        if (!p) return;
        var t = C().newTraining({
            nombre: "Propuesta del asistente" + (cond.categoria ? " · " + cond.categoria : ""),
            categoria: cond.categoria, duracion_objetivo: cond.duracion, objetivo: p.objetivo_principal,
            condiciones: { jugadores: cond.jugadores, espacio: cond.espacio, aros: cond.aros, materiales: cond.materiales || [] }
        }, { now: new Date().toISOString() });
        t.objetivos.secundarios = p.objetivos_secundarios.slice(0, 3);
        if (p.notas) t.notas_generales = "Notas del asistente: " + p.notas;
        t = proposalInto(t, p);
        host.saveLocal(t);
        host.syncRemote(t, null);
        toast("Borrador creado con la propuesta. Revisalo antes de usarlo.");
        host.navigate("trlab_editor__" + t.id);
    }

    /** Reflexión sobre las sesiones del historial filtrado (datos de sesiones, sin jugadores). */
    function openReflectionModal(items) {
        var M = Modal();
        if (!M || !host.api) return;
        var R = { logrado: "logrado", parcial: "parcial", no_logrado: "no logrado", no_observado: "no observado" };
        var hist = items.slice(0, 20).map(function (t) {
            var ev = t.evaluacion;
            return {
                fecha: t.fecha || "", nombre: t.nombre || "", objetivo: (t.objetivos || {}).principal || "", minutos: C().totalMinutes(t), real: C().realMinutesOf(t),
                valoracion: ev && ev.valoracion ? C().ratingLabel(ev.valoracion) : "",
                resultados: ev ? (ev.objetivos || []).map(function (o) { return o.texto + ": " + (R[o.resultado] || "no observado"); }) : [],
                retomar: ev && ev.retomar || "", temas: C().trainingTopics(t, topicOfBlock)
            };
        });
        var m = M.open({
            title: "Reflexionar con el asistente",
            body: '<form class="trl-newform trl-ai" novalidate><p class="ac-muted">Se envía un resumen de las ' + hist.length + (hist.length === 1 ? " sesión" : " sesiones") + " filtradas (objetivos, minutos, evaluaciones y contenidos). No se envían datos de jugadores.</p>" +
                '<div class="tb-field"><span>¿Algo en particular? (opcional)</span><textarea name="pedido" rows="2" maxlength="1500" placeholder="Ej.: ¿qué conviene priorizar el próximo mes?"></textarea></div>' +
                '<div class="trl-ai-out" aria-live="polite"></div></form>',
            footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button><button type="button" class="tb-btn tb-btn--accent" data-ok>' + icon("spark") + "Pedir reflexión</button>",
            className: "trl-modal trl-modal--ai"
        });
        var out = m.el.querySelector(".trl-ai-out");
        var ok = m.footer.querySelector("[data-ok]");
        function go() {
            ok.disabled = true;
            out.innerHTML = '<p class="ac-muted">Leyendo las sesiones…</p>';
            host.api("/api/assistant/training-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "reflexion", pedido: m.el.querySelector("textarea").value, categoria: histState.categoria, historial: hist }) }).then(function (r) {
                ok.disabled = false;
                if (!r.ok) { out.innerHTML = '<p class="trl-ai-err">' + esc(r.data && r.data.error || "No se pudo obtener la respuesta.") + "</p>"; return; }
                var B = root.BasketAssistantBridge;
                out.innerHTML = '<div class="trl-ai-md">' + (B && B.renderMarkdown ? B.renderMarkdown(r.data.reply) : "<p>" + esc(r.data.reply) + "</p>") + "</div>";
            }).catch(function () { ok.disabled = false; out.innerHTML = '<p class="trl-ai-err">Sin conexión con el asistente.</p>'; });
        }
        ok.addEventListener("click", go);
        m.el.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); go(); });
    }

    // ---------------- Rutinas (Seguimiento · Shooting Lab) ----------------
    function openRoutinesModal() {
        var M = Modal();
        if (!M || !host.api || !ed) return;
        var m = M.open({ title: "Agregar una rutina", body: '<div class="trl-routines"><p class="ac-muted">Cargando tus rutinas…</p></div>', footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button>', className: "trl-modal" });
        var box = m.el.querySelector(".trl-routines");
        host.api("/api/player-dev/planning").then(function (r) {
            var list = r.ok && r.data && Array.isArray(r.data.routines) ? r.data.routines.filter(function (x) { return !x.archived_at; }) : null;
            if (!list) { box.innerHTML = '<p class="ac-muted">No se pudieron leer las rutinas. Se crean en Jugadores Lab › Entrenamiento (necesita el modo de jugadores activo).</p>'; return; }
            if (!list.length) { box.innerHTML = '<p class="ac-muted">Todavía no tenés rutinas. Se crean en Shooting Lab › Rutinas (con ejercicios de la Academia) o en Jugadores Lab › Entrenamiento.</p>'; return; }
            box.innerHTML = '<p class="ac-muted">Se agrega una copia al bloque elegido. La rutina original y Shooting Lab no cambian, y los tiros que registres allá no se mezclan con la evaluación de esta sesión.</p><ul class="trl-routine-list">' + list.map(function (x, i) {
                var items = Array.isArray(x.items) ? x.items : [];
                var mins = items.reduce(function (s, it) { return s + (Number(it.minutes) || 0); }, 0);
                return '<li><div><strong>' + esc(x.name) + "</strong>" + (x.focus ? ' <span class="ac-muted">· ' + esc(x.focus) + "</span>" : "") + '<br><small class="ac-muted">' + items.length + (items.length === 1 ? " ejercicio" : " ejercicios") + (mins ? " · " + mins + " min" : "") + "</small></div>" +
                    '<button type="button" class="tb-btn tb-btn--small" data-routine="' + i + '">' + icon("plus") + "Agregar</button></li>";
            }).join("") + "</ul>";
            box.addEventListener("click", function (e) {
                var b = e.target.closest("[data-routine]");
                if (!b) return;
                m.close("ok");
                addRoutine(list[Number(b.getAttribute("data-routine"))]);
            });
        }).catch(function () { box.innerHTML = '<p class="ac-muted">Sin conexión: las rutinas se leen del servidor.</p>'; });
    }

    // Texto de trabajo de un ítem de rutina (series, descanso, zonas, meta): va a las observaciones de la copia.
    function routineItemText(it) {
        var zones = (Array.isArray(it.zone_ids) && it.zone_ids.length ? it.zone_ids : it.zone_id ? [it.zone_id] : []).map(function (z) { return C().shotZoneLabel(z) || z; });
        var dose = it.sets && it.reps ? "Series: " + it.sets + " × " + it.reps + (it.rest_seconds ? " · Descanso " + it.rest_seconds + " s" : "") : it.attempts ? it.attempts + " lanzamientos" : "";
        return [dose, zones.length ? "Zonas: " + zones.join(", ") : "", it.station ? "Estación: " + it.station : "", it.goal ? "Meta: " + it.goal : "", it.notes || ""].filter(Boolean).join("\n");
    }

    /**
     * Agrega una copia de la rutina al entrenamiento abierto. opts.sectionId elige el bloque y
     * opts.op identifica el pedido (desde Shooting Lab): el mismo op nunca se agrega dos veces.
     */
    function addRoutine(rt, opts) {
        opts = opts || {};
        if (!ed || !rt) return 0;
        if (opts.op && (ed.t.bloques || []).some(function (b) { return b.rutina_ref && b.rutina_ref.op === opts.op; })) return 0;
        var before = C().clone(ed.t);
        var secs = ed.t.secciones || [];
        // Desde Shooting Lab sin bloque elegido: «al final del entrenamiento» (el último bloque).
        var sec = (opts.sectionId && C().findSection(ed.t, opts.sectionId)) || (opts.op ? secs[secs.length - 1] : C().findSection(ed.t, ed.targetSection) || secs[0]) || null;
        var t = ed.t;
        var n = 0;
        (Array.isArray(rt.items) ? rt.items : []).forEach(function (it) {
            var hit = it.exercise_key ? catalog().byKey[it.exercise_key] : null;
            var text = routineItemText(it);
            var block;
            if (hit) {
                block = Ex().buildBlock(hit.item, { minutes: it.minutes || (hit.item.ex.meta.minutes ? hit.item.ex.meta.minutes[1] : 10), notes: text, variantKey: it.variant_key || null, blockType: (sec && sec.tipo) || "ejercicio" });
                block.play_ids = [];
            } else {
                block = C().customItem({ titulo: it.title || "Ejercicio de la rutina", duracion_minutos: it.minutes || 10, tipo_bloque: (sec && sec.tipo) || "tiro", descripcion: text });
            }
            block.rutina_ref = { id: rt.id || null, nombre: String(rt.name || "").slice(0, 120) };
            if (opts.op) block.rutina_ref.op = opts.op;
            if (it.exercise_key) block.rutina_ref.ejercicio = it.exercise_key;
            block.added_at = new Date().toISOString();
            t = C().addItem(t, block, sec ? sec.id : null).training;
            n++;
        });
        if (!n) { toast("Esa rutina no tiene ejercicios."); return 0; }
        commit(t, { lib: true });
        toast("Rutina «" + rt.name + "» agregada" + (sec ? " en «" + (sec.nombre || "el bloque") + "»" : "") + " (" + n + (n === 1 ? " ejercicio" : " ejercicios") + ").", { label: "Deshacer", run: function () { if (ed) commit(before, { lib: true }); } });
        return n;
    }

    /**
     * Shooting Lab › Rutina › «Añadir al entrenamiento» abre este editor con
     * ?rutina=<id>&op=<uuid>[&parte=<bloque>]. Se lee una sola vez, se limpia la dirección y se agrega
     * la copia (Training Lab es el único que escribe los entrenamientos).
     */
    function consumeRoutineImport() {
        if (!ed || ed.mode !== "training" || !host.api) return;
        var params;
        try { params = new root.URLSearchParams(root.location.search); } catch (e) { return; }
        var rid = params.get("rutina");
        var op = params.get("op");
        if (!rid || !op) return;
        var part = params.get("parte");
        try {
            ["rutina", "op", "parte"].forEach(function (k) { params.delete(k); });
            var qs = params.toString();
            root.history.replaceState(root.history.state, "", root.location.pathname + (qs ? "?" + qs : "") + root.location.hash);
        } catch (e) { /* sin historial: el op evita duplicar igual */ }
        if (!/^[0-9a-f-]{36}$/i.test(rid) || !/^[0-9a-f-]{36}$/i.test(op)) return;
        var trainingId = ed.t.id;
        host.api("/api/player-dev/planning").then(function (r) {
            if (!ed || String(ed.t.id) !== String(trainingId)) return;
            var list = r.ok && r.data && Array.isArray(r.data.routines) ? r.data.routines : [];
            var rt = list.filter(function (x) { return x.id === rid && !x.archived_at; })[0];
            if (!rt) { toast("No encontramos esa rutina: puede haberse archivado."); return; }
            if (!addRoutine(rt, { sectionId: part, op: op }) && (ed.t.bloques || []).some(function (b) { return b.rutina_ref && b.rutina_ref.op === op; })) {
                toast("Esa rutina ya estaba agregada a este entrenamiento.");
            }
        }).catch(function () { toast("Sin conexión: no se pudo leer la rutina."); });
    }

    // ---------------- Copia para usar sin conexión ----------------
    function downloadOffline(t) {
        if (!host.buildHtml) return;
        var html = host.buildHtml(t, { formato: "completo", incluir: { pizarras: true, correcciones: true, variantes: true, observaciones: true, analisis: false, evaluacion: true }, offline: true, exerciseFor: itemForBlock, topicOf: topicOfBlock, methodInfo: methodInfo });
        try {
            var blob = new root.Blob([html], { type: "text/html;charset=utf-8" });
            var url = root.URL.createObjectURL(blob);
            var a = root.document.createElement("a");
            var name = String(t.nombre || "entrenamiento").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60) || "entrenamiento";
            a.href = url;
            a.download = name + (t.fecha ? "-" + t.fecha : "") + "-sin-conexion.html";
            root.document.body.appendChild(a);
            a.click();
            a.remove();
            root.setTimeout(function () { root.URL.revokeObjectURL(url); }, 4000);
            toast("Copia descargada. Abrila desde el teléfono aunque no haya internet: tiene explicaciones, consignas, pizarras y la cronología.");
        } catch (e) {
            toast("No se pudo descargar la copia en este navegador. Usá Descargar › PDF como alternativa.");
        }
    }

    return {
        render: render,
        flush: flush,
        activeTrainingId: activeTrainingId,
        isEditing: function (id) { return !!ed && (id == null || String(ed.t.id) === String(id)); },
        openNewModal: function (opts) {
            if (!host && typeof window.getTrainingLabHost === "function") host = window.getTrainingLabHost();
            return host ? openNewModal(opts) : null;
        },
        /** Evaluación de una sesión desde afuera de Training Lab (por ejemplo, el panel principal). */
        openEvaluation: function (id, after) {
            if ((!host || host.mode !== "training") && typeof window.getTrainingLabHost === "function") host = window.getTrainingLabHost();
            var t = host && host.get(id);
            if (t) openEvaluationModal(t, after);
            return !!t;
        },
        toast: function (msg, action) { toast(msg, action); },
        _state: function () { return ed; }
    };
});
