/*
 * Basket Lab · Biblioteca de preparación física (window.BasketPhysicalLibrary)
 *
 * La misma experiencia que la biblioteca técnica (BasketExercises.renderLibrary): tarjetas con
 * miniatura de la pizarra, ficha individual, favoritos, «Añadir al entrenamiento» y la franja del
 * entrenamiento activo. Cambian los filtros: categoría, tipo de fuerza, capacidad física, modalidad,
 * materiales, dificultad y edad, combinables entre sí (BasketPhysical.filter).
 *
 * host = el mismo de la biblioteca técnica (main.js · getExercisesHost) más openExercise(key).
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketPhysicalLibrary = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    function P() { return root.BasketPhysical; }
    function Ex() { return root.BasketExercises; }
    function esc(str) {
        return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    var state = { filters: {}, scrollTop: 0, returning: false };

    function scrollParent(el) {
        var n = el && el.parentElement;
        while (n && n !== root.document.body) {
            var st = root.getComputedStyle(n);
            if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight) return n;
            n = n.parentElement;
        }
        return root.document.scrollingElement || root.document.documentElement;
    }

    function options(list, cur, empty, labelFn) {
        return '<option value="">' + esc(empty) + "</option>" + list.map(function (v) {
            var id = Array.isArray(v) ? v[0] : v;
            var label = labelFn ? labelFn(v) : Array.isArray(v) ? v[1] : v;
            return '<option value="' + esc(id) + '"' + (cur === id ? " selected" : "") + ">" + esc(label) + "</option>";
        }).join("");
    }

    function card(it, fav, host) {
        var Ph = P();
        var ex = it.ex;
        var ph = ex.physical;
        var m = ex.meta;
        var cat = Ph.category(ph.category) || { color: "#8a97b1", short: "" };
        var nVar = Ex().variantList(ex).length;
        var thumb = ex.board && host.renderBoardThumb
            ? Ex().thumbImg(it.article.id, ex.board, "exl-thumb")
            : '<div class="exl-thumb pf-thumb" style="--pf-c:' + esc(cat.color) + '" aria-hidden="true"><span class="pf-thumb-cat">' + esc(cat.short) + "</span><span>" +
                esc((ph.capacities || []).slice(0, 2).map(Ph.capacityLabel).join(" · ")) + "</span></div>";
        var mats = ph.equip.length ? ph.equip.map(Ph.materialLabel).join(", ") : "Sin materiales";
        return '<article class="exl-card bl-card pf-card" style="--pf-c:' + esc(cat.color) + '">' + thumb +
            '<div class="exl-body">' +
            '<p class="ac-muted exl-from"><span class="pf-dot" aria-hidden="true"></span>' + esc(Ph.categoryName(ph.category)) + " · " + esc(Ph.modalityLabel(ph.mode)) + "</p>" +
            '<h3><a class="bl-card-link" href="#" data-x="open" data-key="' + esc(it.key) + '">' + esc(ex.name) + "</a></h3>" +
            "<p>" + esc(ex.meta.objetivo || ex.objective) + "</p>" +
            '<div class="ac-ex-chips"><span>' + esc(m.level) + "</span><span>" + esc(Ph.ageRange(ph.ages)) + "</span><span>" +
            esc(m.minutes[0] === m.minutes[1] ? m.minutes[0] + " min" : m.minutes[0] + "–" + m.minutes[1] + " min") + "</span>" +
            '<span class="' + (ph.equip.length ? "" : "pf-chip-free") + '">' + esc(mats) + "</span>" +
            (ex.board ? '<span class="exl-vis exl-vis--' + Ex().visualLevel(it) + '">Pizarra</span>' : "") +
            (ph.video ? '<span class="pf-chip-video">Video</span>' : "") + "</div>" +
            '<p class="pf-caps">' + (ph.capacities || []).map(function (c) { return "<span>" + esc(Ph.capacityLabel(c)) + "</span>"; }).join("") + "</p>" +
            '<div class="exl-actions">' +
            '<button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-x="add" data-key="' + esc(it.key) + '">Añadir al entrenamiento</button>' +
            '<button type="button" class="tb-btn tb-btn--small exl-fav' + (fav ? " is-on" : "") + '" data-x="fav" data-key="' + esc(it.key) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "★ Guardado" : "☆ Guardar") + "</button>" +
            (nVar ? '<button type="button" class="tb-btn tb-btn--small" data-x="variants" data-key="' + esc(it.key) + '">Variantes (' + nVar + ")</button>" : "") +
            "</div></div></article>";
    }

    /*
     * opts = { categoria } para abrir directo en una categoría (ruta preparacion_fisica__<categoría>).
     */
    function render(container, host, opts) {
        opts = opts || {};
        var Ph = P();
        var E = Ex();
        if (!Ph || !E) {
            container.innerHTML = '<section class="manual-section"><p>No se pudo cargar la biblioteca de preparación física. Recargá la página.</p></section>';
            return;
        }
        var items = Ph.collect(Ph.list());
        if (opts.categoria && Ph.category(opts.categoria) && !state.returning) state.filters = { categoria: opts.categoria };
        var f = state.filters;
        var c = Ph.counts(items);
        container.innerHTML =
            '<section class="ac exl pf">' +
            '<header class="ac-hero pf-hero"><p class="ac-crumbs">Basket Lab · Planificación</p><h2>Preparación física</h2>' +
            '<p class="ac-subtitle">Ejercicios para preparar físicamente a jugadores de básquet, de U9 a mayores. Cada uno tiene su ficha con la carga adaptada a cada categoría, y se añade al entrenamiento igual que un ejercicio técnico.</p>' +
            '<p class="pf-stats"><span><strong>' + c.total + "</strong> ejercicios</span><span><strong>" + c.sinMateriales + "</strong> sin materiales</span><span><strong>" + c.conPizarra + "</strong> con pizarra</span>" +
            (c.conVideo ? "<span><strong>" + c.conVideo + "</strong> con video</span>" : "") + "</p>" +
            '<p class="exl-crosslink">' +
            (host.openTechnical ? '<button type="button" class="tb-btn tb-btn--small" data-x="technical">Ir a la biblioteca de ejercicios técnicos</button>' : "") +
            (host.openResults ? '<button type="button" class="tb-btn tb-btn--small" data-x="results">Resultados de los tests</button>' : "") + "</p>" +
            "</header>" +
            '<nav class="pf-cats" aria-label="Categorías"><button type="button" class="pf-cat' + (!f.categoria ? " is-on" : "") + '" data-cat="" aria-pressed="' + (!f.categoria ? "true" : "false") + '" style="--pf-c:#8a97b1">' +
            '<strong>Todas</strong><span>' + c.total + " ejercicios</span></button>" +
            Ph.CATEGORIES.map(function (k) {
                var on = f.categoria === k.id;
                return '<button type="button" class="pf-cat' + (on ? " is-on" : "") + '" data-cat="' + esc(k.id) + '" aria-pressed="' + (on ? "true" : "false") + '" style="--pf-c:' + esc(k.color) + '">' +
                    "<strong>" + esc(k.name) + "</strong><span>" + (c.categoria[k.id] || 0) + " ejercicios</span><small>" + esc(k.desc) + "</small></button>";
            }).join("") + "</nav>" +
            '<form class="exl-filters pf-filters" aria-label="Filtros">' +
            '<label class="exl-f exl-f--q"><span>Buscar</span><input type="search" name="q" value="' + esc(f.q || "") + '" placeholder="Nombre, objetivo, capacidad o material"></label>' +
            '<label class="exl-f"><span>Categoría</span><select name="categoria">' + options(Ph.CATEGORIES.map(function (k) { return [k.id, k.name]; }), f.categoria, "Todas") + "</select></label>" +
            '<label class="exl-f pf-f-sub"' + (f.categoria && f.categoria !== "fuerza" ? " hidden" : "") + '><span>Tipo de fuerza</span><select name="sub">' + options(Ph.STRENGTH_SUBS, f.sub, "Todos") + "</select></label>" +
            '<label class="exl-f"><span>Capacidad física</span><select name="capacidad">' + options(Ph.CAPACITIES, f.capacidad, "Todas") + "</select></label>" +
            '<label class="exl-f"><span>Modalidad</span><select name="modalidad">' + options(Ph.MODALITIES, f.modalidad, "Todas") + "</select></label>" +
            '<label class="exl-f"><span>Materiales</span><select name="material">' + options(Ph.MATERIAL_FILTERS, f.material, "Cualquiera") + "</select></label>" +
            '<label class="exl-f"><span>Dificultad</span><select name="nivel">' + options(Ph.LEVELS, f.nivel, "Todas") + "</select></label>" +
            '<label class="exl-f"><span>Edad</span><select name="edad">' + options(Ph.AGES, f.edad, "Todas") + "</select></label>" +
            '<label class="exl-f"><span>Jugadores disponibles</span><input type="number" min="1" max="40" name="jugadores" value="' + esc(f.jugadores || "") + '" placeholder="Ej: 12"></label>' +
            '<label class="exl-f"><span>Duración máx. (min)</span><input type="number" min="1" max="60" name="duracion" value="' + esc(f.duracion || "") + '" placeholder="Ej: 8"></label>' +
            '<div class="pf-checks">' +
            '<label class="exl-check"><input type="checkbox" name="pizarra"' + (f.pizarra ? " checked" : "") + "> Con pizarra</label>" +
            '<label class="exl-check"><input type="checkbox" name="video"' + (f.video ? " checked" : "") + "> Con video</label>" +
            '<label class="exl-check exl-f--fav"><input type="checkbox" name="favoritos"' + (f.favoritos ? " checked" : "") + "> Solo guardados</label></div>" +
            '<button type="button" class="tb-btn tb-btn--small" data-x="clear">Limpiar filtros</button>' +
            "</form>" +
            '<div class="exl-active-slot"></div>' +
            '<p class="exl-count ac-muted" aria-live="polite"></p>' +
            '<div class="exl-grid"></div>' +
            "</section>";

        var section = container.querySelector(".pf");
        var grid = section.querySelector(".exl-grid");
        var form = section.querySelector(".pf-filters");

        function readFilters() {
            var fd = new FormData(form);
            state.filters = {
                q: fd.get("q") || "", categoria: fd.get("categoria") || "", sub: fd.get("sub") || "", capacidad: fd.get("capacidad") || "",
                modalidad: fd.get("modalidad") || "", material: fd.get("material") || "", nivel: fd.get("nivel") || "", edad: fd.get("edad") || "",
                jugadores: fd.get("jugadores") || "", duracion: fd.get("duracion") || "",
                pizarra: !!fd.get("pizarra"), video: !!fd.get("video"), favoritos: !!fd.get("favoritos")
            };
            if (state.filters.categoria && state.filters.categoria !== "fuerza") state.filters.sub = "";
        }
        function syncCats() {
            var cur = state.filters.categoria || "";
            section.querySelectorAll("[data-cat]").forEach(function (b) {
                var on = b.getAttribute("data-cat") === cur;
                b.classList.toggle("is-on", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
            });
            var sub = form.querySelector(".pf-f-sub");
            sub.hidden = !!cur && cur !== "fuerza";
            if (sub.hidden) form.elements.sub.value = "";
        }
        function draw() {
            var favSet = {};
            items.forEach(function (it) { if (host.isFavorite(it.key)) favSet[it.key] = true; });
            var shown = Ph.filter(items, Object.assign({}, state.filters, { favSet: favSet }));
            section.querySelector(".exl-count").textContent = shown.length + " de " + items.length + " ejercicios";
            grid.innerHTML = shown.length ? shown.map(function (it) { return card(it, favSet[it.key], host); }).join("") :
                '<p class="ac-muted">Ningún ejercicio cumple todos esos filtros. Probá quitar alguno.</p>';
            E.lazyThumbs(grid, host);
        }
        E.mountActiveStrip(section.querySelector(".exl-active-slot"), host);

        form.addEventListener("input", function () { readFilters(); draw(); });
        form.addEventListener("change", function () { readFilters(); syncCats(); draw(); });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        section.addEventListener("click", function (e) {
            var cb = e.target.closest("[data-cat]");
            if (cb) {
                form.elements.categoria.value = cb.getAttribute("data-cat");
                readFilters();
                syncCats();
                draw();
                return;
            }
            var b = e.target.closest("[data-x]");
            if (!b) return;
            var act = b.getAttribute("data-x");
            var key = b.getAttribute("data-key");
            var it = items.filter(function (x) { return x.key === key; })[0];
            if (act === "clear") {
                state.filters = {};
                render(container, host, {});
            } else if (act === "results" && host.openResults) {
                host.openResults();
            } else if (act === "technical" && host.openTechnical) {
                host.openTechnical();
            } else if (act === "fav" && it) {
                var on = !host.isFavorite(key);
                host.setFavorite(key, on);
                b.classList.toggle("is-on", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
                b.textContent = on ? "★ Guardado" : "☆ Guardar";
                if (state.filters.favoritos) draw();
            } else if (act === "add" && it) {
                E.openAddModal(it, host, {});
            } else if ((act === "open" || act === "variants") && it) {
                e.preventDefault();
                state.scrollTop = scrollParent(section).scrollTop;
                state.returning = true;
                host.openExercise(it.key, act === "variants" ? { tab: "variantes" } : null);
            }
        });
        draw();
        if (state.returning) {
            state.returning = false;
            var y = state.scrollTop;
            root.requestAnimationFrame(function () { scrollParent(section).scrollTop = y; });
        }
    }

    return {
        render: render,
        setFilters: function (f) { state.filters = Object.assign({}, f || {}); state.returning = false; }
    };
});
