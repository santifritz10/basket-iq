/*
 * Basket Lab · Ficha individual de ejercicio (window.BasketExerciseFicha)
 *
 * Una pantalla propia para cada ejercicio, la misma desde la biblioteca, Fundamentos, el
 * laboratorio táctico y el planificador. Lee el ejercicio canónico (BasketExercises.find) y
 * reutiliza el visor de pizarras de la Academia (BasketAcademy.mountViewer): no hay otra pizarra.
 *
 * - Pestañas según el contenido disponible (no se muestran pestañas vacías).
 * - Si el ejercicio no tiene pizarra, lo dice: no se muestra una simulación inexistente.
 * - Las variantes con pizarra propia cambian la visualización; las que no, lo avisan.
 * - En modo consulta (abierta desde un bloque del entrenamiento) muestra los ajustes de esa sesión.
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketExerciseFicha = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    function Ex() { return root.BasketExercises; }
    function Acad() { return root.BasketAcademy; }

    function esc(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
    function fmt(t) { return Acad() ? Acad().fmt(t) : esc(t); }
    function asList(v) { return Array.isArray(v) ? v : v == null || v === "" ? [] : [v]; }

    var TABS = [
        ["ejecucion", "Ejecución"],
        ["organizacion", "Organización"],
        ["variantes", "Variantes"],
        ["correcciones", "Correcciones"],
        ["evaluacion", "Evaluación"],
        ["fuentes", "Fuentes"]
    ];

    function listHtml(v) {
        var l = asList(v);
        if (!l.length) return "";
        if (l.length === 1) return "<p>" + fmt(l[0]) + "</p>";
        return '<ul class="ac-list">' + l.map(function (x) { return "<li>" + fmt(x) + "</li>"; }).join("") + "</ul>";
    }

    function block(title, v) {
        var h = listHtml(v);
        return h ? '<section class="xf-block"><h4>' + esc(title) + "</h4>" + h + "</section>" : "";
    }

    function stepsHtml(text) {
        // El desarrollo viene como párrafo: se separa por oraciones para leerlo paso a paso.
        var parts = String(text || "").split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿«])/).filter(Boolean);
        if (parts.length < 2) return listHtml(text);
        return '<ol class="xf-steps">' + parts.map(function (p) { return "<li>" + fmt(p) + "</li>"; }).join("") + "</ol>";
    }

    /** Contenido de cada pestaña; las vacías no se muestran. */
    function tabContent(item, ctx) {
        var ex = item.ex;
        var E = Ex();
        var out = {};
        out.ejecucion =
            block("Objetivo", ex.objective) +
            block("Objetivos secundarios", ex.secondary) +
            (ex.development ? '<section class="xf-block"><h4>Desarrollo paso a paso</h4>' + stepsHtml(ex.development) + "</section>" : "") +
            block("Reglas", ex.rules);
        out.organizacion =
            block("Organización", ex.organization) +
            '<dl class="xf-facts">' +
            [["Jugadores", ex.players], ["Espacio", ex.space], ["Aros", ex.hoops], ["Materiales", ex.materials], ["Categorías", ex.category], ["Duración sugerida", ex.duration]]
                .filter(function (r) { return r[1] != null && r[1] !== ""; })
                .map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + fmt(r[1]) + "</dd></div>"; }).join("") +
            "</dl>";
        var vars = E.variantList(ex);
        if (vars.length) {
            var groups = ["Adaptación", "Variante", "Progresión", "Regresión"];
            out.variantes = '<p class="ac-muted">Elegí una variante para verla en la pizarra (cuando tiene una propia) o para añadirla al entrenamiento.</p>' +
                groups.map(function (g) {
                    var l = vars.filter(function (v) { return v.group === g; });
                    if (!l.length) return "";
                    return '<section class="xf-block"><h4>' + esc(g === "Adaptación" ? "Adaptaciones (cambian los requisitos)" : g === "Variante" ? "Variantes" : g === "Progresión" ? "Progresiones (más difícil)" : "Regresiones (más fácil)") + "</h4><ul class=\"xf-vars\">" +
                        l.map(function (v) {
                            return '<li class="xf-var' + (ctx.variantKey === v.key ? " is-current" : "") + '"><div><strong>' + esc(v.label) + "</strong>" +
                                (v.text && v.text !== v.label ? "<p>" + esc(v.text) + "</p>" : "") +
                                '<span class="xf-var-vis">' + (v.board ? "Con pizarra propia" : "Sin pizarra propia: se ve la organización original") + "</span></div>" +
                                '<div class="xf-var-actions">' +
                                '<button type="button" class="tb-btn tb-btn--small" data-show-variant="' + esc(v.key) + '">' + (v.board ? "Ver en la pizarra" : "Elegir") + "</button>" +
                                (ctx.canAdd ? '<button type="button" class="tb-btn tb-btn--small" data-add-variant="' + esc(v.key) + '">Añadir esta variante</button>' : "") +
                                "</div></li>";
                        }).join("") + "</ul></section>";
                }).join("");
        }
        var errs = asList(ex.errors);
        var cors = asList(ex.corrections);
        var table = "";
        if (errs.length && errs.length === cors.length) {
            table = '<section class="xf-block"><h4>Errores frecuentes y cómo intervenir</h4><table class="xf-table"><thead><tr><th>Error</th><th>Intervención</th></tr></thead><tbody>' +
                errs.map(function (e, i) { return "<tr><td>" + fmt(e) + "</td><td>" + fmt(cors[i]) + "</td></tr>"; }).join("") + "</tbody></table></section>";
        } else {
            table = block("Errores frecuentes", errs) + block("Correcciones", cors);
        }
        out.correcciones = (ctx.block && ctx.block.consignas_propias ? block("Tus consignas para esta sesión", ctx.block.consignas_propias) : "") +
            block("Consignas para el entrenador", ex.cues) + table;
        out.evaluacion = block("Criterios de éxito (qué observar)", ex.evaluation);
        out.fuentes = fuentesHtml(item);
        Object.keys(out).forEach(function (k) { if (!String(out[k]).replace(/<dl class="xf-facts"><\/dl>/, "").trim()) delete out[k]; });
        return out;
    }

    function fuentesHtml(item) {
        var ex = item.ex;
        var a = item.article;
        var prov = Ex().provenance(ex);
        var cited = {};
        asList(ex.refs).forEach(function (r) { cited[r] = true; });
        String(ex.basis || "").replace(/\[(S\d+)\]/g, function (_m, id) { cited[id] = true; return _m; });
        var used = (a.sources || []).filter(function (s) { return cited[s.id]; });
        return '<section class="xf-block"><h4>Procedencia</h4><p><span class="xf-prov xf-prov--' + esc(prov.id) + '">' + esc(prov.label) + "</span></p>" +
            (ex.basis ? "<p>" + esc(String(ex.basis).replace(/\*\*(.+?)\*\*/g, "$1")) + "</p>" : "") + "</section>" +
            (used.length ? '<section class="xf-block"><h4>Referencias citadas</h4><ol class="ac-sources">' + used.map(function (s) {
                return '<li class="ac-source"><span class="ac-source-id">' + esc(s.id) + "</span><div><strong>" + esc(s.title) + "</strong>" +
                    '<p class="ac-muted">' + esc([s.publisher, s.year].filter(Boolean).join(" · ")) + (s.locator ? " · " + esc(s.locator) : "") + "</p>" +
                    (s.url ? '<p><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.url) + "</a></p>" : "") +
                    (s.used ? "<p>" + esc(s.used) + "</p>" : "") + "</div></li>";
            }).join("") + "</ol></section>" : '<p class="ac-muted">Este ejercicio no cita bibliografía propia: es una propuesta de Basket Lab.</p>') +
            '<p><button type="button" class="tb-btn tb-btn--small" data-open-article>Ver el contenido educativo: ' + esc(a.title) + "</button></p>";
    }

    function chips(list, cls) {
        return list.filter(Boolean).map(function (c) { return '<span class="' + (cls || "") + '">' + esc(c) + "</span>"; }).join("");
    }

    /*
     * host = {
     *   isFavorite(key), setFavorite(key, on), addExercise(item, { variantKey }),
     *   openInBoard(doc, boardDef, item), openArticle(item), openLibrary(), openTraining(id, blockId),
     *   conceptName(id) -> string|null, openConcept(id)
     * }
     * opts = { tab, variantKey, consult: { trainingId, trainingName, block } }
     */
    function render(container, item, host, opts) {
        opts = opts || {};
        var E = Ex();
        var A = Acad();
        var ex = item.ex;
        var m = ex.meta || {};
        var consult = opts.consult || null;
        var ctx = {
            variantKey: opts.variantKey || (consult && consult.block && consult.block.academy_ref && consult.block.academy_ref.variant_key) || "",
            canAdd: !!host.addExercise,
            block: consult ? consult.block : null
        };
        var content = tabContent(item, ctx);
        var tabs = TABS.filter(function (t) { return content[t[0]]; });
        var current = opts.tab && content[opts.tab] ? opts.tab : tabs[0][0];
        var lvl = E.visualLevel(item);
        var fav = host.isFavorite ? host.isFavorite(item.key) : false;
        var concepts = (m.fundamentos || []).map(function (id) { var n = host.conceptName ? host.conceptName(id) : null; return n ? { id: id, name: n } : null; }).filter(Boolean);
        var conceptIds = concepts.map(function (c) { return c.name.toLowerCase(); });
        var tactical = asList(ex.works).filter(function (w) { return conceptIds.indexOf(String(w).toLowerCase()) < 0; });
        var b = consult && consult.block;

        container.innerHTML =
            '<article class="ac xf" data-key="' + esc(item.key) + '">' +
            '<nav class="xf-crumbs" aria-label="Ruta"><button type="button" class="ac-crumb" data-lib>Biblioteca de ejercicios</button><span aria-hidden="true">›</span>' +
            '<button type="button" class="ac-crumb" data-open-article>' + esc(item.article.title) + '</button><span aria-hidden="true">›</span><span aria-current="page">' + esc(ex.name) + "</span></nav>" +
            (b ? '<aside class="xf-consult" aria-label="Ajustes de tu entrenamiento"><div><p class="xf-consult-kicker">Consulta durante el entrenamiento</p>' +
                "<p><strong>" + esc(consult.trainingName || "Entrenamiento") + "</strong> · " + esc(b.duracion_minutos) + " min" +
                (b.academy_ref && b.academy_ref.variant_label ? " · " + esc(b.academy_ref.variant_label) : " · Versión original") + "</p>" +
                (b.observaciones ? '<p class="xf-consult-notes">Tus observaciones: ' + esc(b.observaciones) + "</p>" : "") +
                (consult.next ? '<p class="ac-muted">Después sigue: ' + esc(consult.next) + "</p>" : "") +
                '</div><button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-back-training>Volver al entrenamiento</button></aside>' : "") +
            '<header class="xf-head">' +
            '<p class="xf-kicker">Ejercicio · ' + esc(m.fundamento || "") + '<span class="xf-prov xf-prov--' + esc(E.provenance(ex).id) + '">' + esc(E.provenance(ex).label) + "</span></p>" +
            "<h2>" + esc(ex.name) + "</h2>" +
            '<p class="xf-lead">' + fmt(ex.objective) + "</p>" +
            '<div class="ac-ex-chips xf-chips">' + chips([ex.level, ex.playersShort || ex.players, ex.duration, ex.space, (m.hoops === 0 ? "Sin aro" : null), E.stageLabel ? E.stageLabel(m.etapa) : null, E.taskTypeLabel ? E.taskTypeLabel(m.tipo) : null, E.hasOpposition ? (E.hasOpposition(item) ? "Con oposición" : "Sin oposición") : null]) + "</div>" +
            '<dl class="xf-meta">' +
            (concepts.length ? '<div><dt>Fundamentos</dt><dd>' + concepts.map(function (c) { return '<button type="button" class="xf-tag" data-concept="' + esc(c.id) + '">' + esc(c.name) + "</button>"; }).join("") + "</dd></div>" : "") +
            (tactical.length ? '<div><dt>Trabaja también</dt><dd>' + chips(tactical, "xf-tag xf-tag--plain") + "</dd></div>" : "") +
            (ex.materials ? "<div><dt>Materiales</dt><dd>" + fmt(ex.materials) + "</dd></div>" : "") +
            "</dl>" +
            '<div class="xf-actions">' +
            (host.addExercise ? '<button type="button" class="tb-btn tb-btn--accent" data-add>Añadir al entrenamiento</button>' : "") +
            '<button type="button" class="tb-btn xf-fav' + (fav ? " is-on" : "") + '" data-fav aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "★ Guardado" : "☆ Guardar ejercicio") + "</button>" +
            "</div></header>" +
            '<div class="xf-layout">' +
            '<section class="xf-visual" aria-label="Visualización">' +
            '<div class="xf-visual-head"><span class="xf-level xf-level--' + lvl + '">' + esc(E.VISUAL_LEVELS[lvl].label) + "</span>" +
            '<div class="xf-variant-pick"></div></div>' +
            '<p class="xf-variant-note" hidden></p>' +
            '<div class="xf-board-slot"></div>' +
            "</section>" +
            '<section class="xf-explain">' +
            '<div class="xf-tabs" role="tablist" aria-label="Secciones de la ficha">' + tabs.map(function (t) {
                var on = t[0] === current;
                return '<button type="button" role="tab" id="xf-tab-' + t[0] + '" aria-controls="xf-panel-' + t[0] + '" aria-selected="' + (on ? "true" : "false") + '" tabindex="' + (on ? "0" : "-1") + '" class="xf-tab' + (on ? " is-active" : "") + '" data-tab="' + t[0] + '">' + esc(t[1]) + "</button>";
            }).join("") + "</div>" +
            tabs.map(function (t) {
                return '<div class="xf-panel" role="tabpanel" id="xf-panel-' + t[0] + '" aria-labelledby="xf-tab-' + t[0] + '"' + (t[0] === current ? "" : " hidden") + ">" + content[t[0]] + "</div>";
            }).join("") +
            "</section></div></article>";

        var root$ = container.querySelector(".xf");
        var slot = root$.querySelector(".xf-board-slot");
        var note = root$.querySelector(".xf-variant-note");
        var pick = root$.querySelector(".xf-variant-pick");
        var vars = E.variantList(ex);
        var visualVars = vars.filter(function (v) { return v.board; });
        var shownBoard = null;

        function boardDef(id) { return (item.article.boards || []).filter(function (x) { return x.id === id; })[0] || null; }

        function showVariant(key) {
            ctx.variantKey = key || "";
            var v = key ? E.variantByKey(ex, key) : null;
            var target = (v && v.board) || ex.board || null;
            if (v && !v.board) {
                note.hidden = false;
                note.textContent = ex.board
                    ? "«" + v.label + "» todavía no tiene una pizarra propia: se muestra la organización del ejercicio original."
                    : "«" + v.label + "» todavía no tiene pizarra.";
            } else {
                note.hidden = true;
            }
            pick.querySelectorAll("[data-pick]").forEach(function (bt) {
                var on = bt.getAttribute("data-pick") === (v && v.board ? key : "");
                bt.classList.toggle("is-active", on);
                bt.setAttribute("aria-pressed", on ? "true" : "false");
            });
            root$.querySelectorAll(".xf-var").forEach(function (li) {
                var btn = li.querySelector("[data-show-variant]");
                li.classList.toggle("is-current", !!btn && btn.getAttribute("data-show-variant") === key);
            });
            if (target === shownBoard && slot.childNodes.length) return;
            shownBoard = target;
            var def = target ? boardDef(target) : null;
            if (!def || !A) {
                slot.innerHTML = '<div class="xf-novisual"><strong>Este ejercicio todavía no tiene pizarra.</strong>' +
                    "<p>La organización está explicada en la pestaña Organización. La pizarra se va a sumar cuando esté revisada: preferimos no mostrar una simulación que no corresponda al ejercicio.</p></div>";
                return;
            }
            // Carga diferida: el visor se monta solo para la pizarra que se está mirando.
            slot.innerHTML = "";
            var inner = document.createElement("div");
            slot.appendChild(inner);
            A.mountViewer(inner, def, {
                onOpenInBoard: host.openInBoard ? function (doc, d) { host.openInBoard(doc, d, item); } : null
            });
        }

        if (visualVars.length) {
            pick.innerHTML = '<span class="ac-muted">Ver:</span><button type="button" class="xf-pill" data-pick="">Original</button>' +
                visualVars.map(function (v) { return '<button type="button" class="xf-pill" data-pick="' + esc(v.key) + '" title="' + esc(v.group + ": " + v.label) + '">' + esc(v.label) + "</button>"; }).join("");
        }

        function selectTab(id, focus) {
            root$.querySelectorAll(".xf-tab").forEach(function (t) {
                var on = t.getAttribute("data-tab") === id;
                t.classList.toggle("is-active", on);
                t.setAttribute("aria-selected", on ? "true" : "false");
                t.setAttribute("tabindex", on ? "0" : "-1");
                if (on && focus) t.focus();
            });
            root$.querySelectorAll(".xf-panel").forEach(function (p) { p.hidden = p.id !== "xf-panel-" + id; });
        }

        root$.querySelector(".xf-tabs").addEventListener("keydown", function (e) {
            if (["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(e.key) < 0) return;
            var ids = tabs.map(function (t) { return t[0]; });
            var cur = ids.indexOf((root$.querySelector(".xf-tab.is-active") || {}).getAttribute ? root$.querySelector(".xf-tab.is-active").getAttribute("data-tab") : ids[0]);
            var n = e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : (cur + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length;
            e.preventDefault();
            selectTab(ids[n], true);
        });

        root$.addEventListener("click", function (e) {
            var t = e.target.closest("[data-tab]");
            if (t) { selectTab(t.getAttribute("data-tab")); return; }
            var p = e.target.closest("[data-pick]");
            if (p) { showVariant(p.getAttribute("data-pick")); return; }
            var sv = e.target.closest("[data-show-variant]");
            if (sv) {
                showVariant(sv.getAttribute("data-show-variant"));
                if (root.matchMedia && root.matchMedia("(max-width: 900px)").matches) slot.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }
            var av = e.target.closest("[data-add-variant]");
            if (av && host.addExercise) { host.addExercise(item, { variantKey: av.getAttribute("data-add-variant") }); return; }
            if (e.target.closest("[data-add]") && host.addExercise) { host.addExercise(item, { variantKey: ctx.variantKey || null }); return; }
            var f = e.target.closest("[data-fav]");
            if (f && host.setFavorite) {
                var on = f.getAttribute("aria-pressed") !== "true";
                host.setFavorite(item.key, on);
                f.setAttribute("aria-pressed", on ? "true" : "false");
                f.classList.toggle("is-on", on);
                f.textContent = on ? "★ Guardado" : "☆ Guardar ejercicio";
                return;
            }
            if (e.target.closest("[data-lib]") && host.openLibrary) { host.openLibrary(); return; }
            if (e.target.closest("[data-open-article]") && host.openArticle) { host.openArticle(item); return; }
            var c = e.target.closest("[data-concept]");
            if (c && host.openConcept) { host.openConcept(c.getAttribute("data-concept")); return; }
            if (e.target.closest("[data-back-training]") && host.openTraining && consult) host.openTraining(consult.trainingId, consult.block && consult.block.id);
        });

        showVariant(ctx.variantKey && E.variantByKey(ex, ctx.variantKey) ? ctx.variantKey : "");
        return root$;
    }

    return { render: render, TABS: TABS };
});
