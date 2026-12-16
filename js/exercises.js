/*
 * BasketIQ · Biblioteca de ejercicios y "Añadir al entrenamiento"
 *
 * window.BasketExercises
 * - Reúne los ejercicios de todos los contenidos de Basket Lab Academy.
 * - Filtros (fundamento, objetivo, categoría, nivel, jugadores, duración, cancha, aros, materiales).
 * - Revisa la compatibilidad de un ejercicio con las condiciones de un entrenamiento
 *   (jugadores, cancha, aros, materiales) y propone adaptaciones compatibles.
 * - Modelo canónico: clave estable "<artículo>:<ejercicio>", variantes, nivel de visualización e inventario.
 * - Arma el bloque del planificador (referencia + snapshot): el ejercicio original no cambia.
 *
 * Las funciones puras se prueban desde Node. La interfaz recibe un "host" con el acceso
 * a los datos (entrenamientos, jugadas, favoritos), que vive en main.js.
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketExercises = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    var COURT_LABEL = { half: "Media cancha", full: "Cancha completa" };
    var BLOCK_TYPES = [
        ["calentamiento", "Calentamiento"],
        ["fundamentos", "Fundamentos"],
        ["tiro", "Tiro"],
        ["ejercicio", "Ejercicio"],
        ["tactica", "Táctica"],
        ["juego", "Juego"],
        ["fisico", "Preparación física"],
        ["vuelta_calma", "Vuelta a la calma"]
    ];
    /** Ejercicio de la biblioteca de preparación física (js/physical-core.js). */
    function isPhysical(it) { return !!(it && it.article && it.article.domain === "fisica"); }
    function physicalApi() {
        if (root && root.BasketPhysical) return root.BasketPhysical;
        if (typeof module === "object" && module.exports && typeof require === "function") {
            try { return require("./physical-core.js"); } catch (e) { return null; }
        }
        return null;
    }
    /** Carga de trabajo limpia (tiempo, repeticiones, series, recuperación, intensidad); null si está vacía. */
    function cleanLoad(c) {
        if (!c) return null;
        var out = {};
        var any = false;
        ["t", "r", "s", "rec", "i"].forEach(function (k) {
            var v = String(c[k] == null ? "" : c[k]).trim().slice(0, 80);
            out[k] = v;
            if (v) any = true;
        });
        return any ? out : null;
    }
    var LEVELS = ["Inicial", "Intermedio", "Avanzado"];

    /** Etapa metodológica (meta.etapa): orienta la progresión, no impone un orden. */
    var STAGES = [
        ["iniciacion", "Iniciación"],
        ["desarrollo", "Desarrollo técnico"],
        ["aplicacion", "Aplicación dinámica"],
        ["oposicion", "Oposición"],
        ["transferencia", "Transferencia al juego"]
    ];
    /** Tipo de tarea (meta.tipo): la metodología con la que está planteado. */
    var TASK_TYPES = [
        ["analitico", "Analítico"],
        ["global", "Global"],
        ["juego-reducido", "Juego reducido"],
        ["descubrimiento", "Descubrimiento guiado"],
        ["problema", "Basado en un problema"],
        ["restricciones", "Con restricciones"],
        ["oposicion-progresiva", "Oposición progresiva"],
        ["situacion-real", "Situación real de juego"]
    ];
    function labelOf(list, id) { var f = list.filter(function (x) { return x[0] === id; })[0]; return f ? f[1] : ""; }
    /**
     * ¿El ejercicio tiene oposición? Usa meta.opposition si está cargado; si no, lo deduce de la
     * pizarra (hay defensores dibujados). Sin pizarra ni dato, se considera sin oposición.
     */
    function hasOpposition(it) {
        var m = it.ex.meta || {};
        if (typeof m.opposition === "boolean") return m.opposition;
        var b = it.ex.board && (it.article.boards || []).filter(function (x) { return x.id === it.ex.board; })[0];
        var players = (b && b.spec && b.spec.players) || {};
        return Object.keys(players).some(function (k) { return players[k].team === "defense"; });
    }
    /** Conceptos de Fundamentos que trabaja el ejercicio (meta.fundamentos más el de su ficha). */
    function conceptsOf(it) {
        var ids = ((it.ex.meta || {}).fundamentos || []).slice();
        if (it.article && it.article.conceptId && ids.indexOf(it.article.conceptId) < 0) ids.push(it.article.conceptId);
        return ids;
    }
    /** Áreas de Fundamentos de esos conceptos (necesita el catálogo cargado; sin él, ninguna). */
    function fundCatalog() {
        if (root && root.BasketFundCatalog) return root.BasketFundCatalog;
        // En Node (tests y auditoría) el catálogo se carga como módulo.
        if (typeof module === "object" && module.exports && typeof require === "function") {
            try { return require("./fundamentos-catalog.js"); } catch (e) { return null; }
        }
        return null;
    }
    function areasOf(it) {
        var Cat = fundCatalog();
        if (!Cat) return [];
        var out = [];
        conceptsOf(it).forEach(function (id) {
            var c = Cat.getConcept(id);
            if (c && out.indexOf(c.area) < 0) out.push(c.area);
        });
        if (it.article && it.article.libraryArea && out.indexOf(it.article.libraryArea) < 0) out.push(it.article.libraryArea);
        return out;
    }
    /** Subáreas del catálogo que trabaja el ejercicio, como "area/sub" (la principal de cada concepto y las secundarias). */
    function subareasOf(it) {
        var Cat = fundCatalog();
        if (!Cat) return [];
        var out = [];
        function add(a, sub) { var k = a + "/" + sub; if (a && sub && out.indexOf(k) < 0) out.push(k); }
        conceptsOf(it).forEach(function (id) {
            var c = Cat.getConcept(id);
            if (!c) return;
            add(c.area, c.sub);
            (c.also || []).forEach(function (x) { add(x[0], x[1]); });
        });
        return out;
    }
    function subareaOrder(key) {
        var Cat = fundCatalog();
        var p = String(key).split("/");
        var a = Cat && Cat.getArea(p[0]);
        var i = a ? a.subs.map(function (x) { return x[0]; }).indexOf(p[1]) : -1;
        return areaOrder(p[0]) * 100 + (i < 0 ? 99 : i);
    }
    function subareaLabel(key) {
        var Cat = fundCatalog();
        var p = String(key).split("/");
        return (Cat && Cat.subName(p[0], p[1])) || key;
    }
    /** Opciones agrupadas por área para un select de subárea. */
    function subareaOptionsHtml(keys, cur, emptyLabel) {
        var groups = [];
        keys.forEach(function (k) {
            var a = k.split("/")[0];
            var g = groups[groups.length - 1];
            if (!g || g.area !== a) groups.push(g = { area: a, keys: [] });
            g.keys.push(k);
        });
        return '<option value="">' + esc(emptyLabel || "Todas") + "</option>" + groups.map(function (g) {
            return '<optgroup label="' + esc(areaName(g.area)) + '" data-area="' + esc(g.area) + '">' + g.keys.map(function (k) {
                return '<option value="' + esc(k) + '"' + (cur === k ? " selected" : "") + ">" + esc(subareaLabel(k)) + "</option>";
            }).join("") + "</optgroup>";
        }).join("");
    }
    /** Con un área elegida, el select de subárea muestra solo las de esa área y se vacía si quedó otra. */
    function syncSubareaSelect(form) {
        var area = form.querySelector('select[name="area"]');
        var sub = form.querySelector('select[name="subarea"]');
        if (!sub) return;
        var a = area ? area.value : "";
        Array.prototype.forEach.call(sub.querySelectorAll("optgroup"), function (g) { g.hidden = !!a && g.getAttribute("data-area") !== a; });
        if (a && sub.value && sub.value.split("/")[0] !== a) sub.value = "";
    }
    function stageLabel(id) { return labelOf(STAGES, id); }
    function taskTypeLabel(id) { return labelOf(TASK_TYPES, id); }

    function esc(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    /** Texto sin marcas de formato ni citas, para copiar al planificador. */
    function plain(text) {
        return String(text == null ? "" : text).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s*\[(S\d+)\]/g, "");
    }

    function asList(v) {
        return Array.isArray(v) ? v : v == null || v === "" ? [] : [v];
    }

    // ------------------------------------------------------------------
    // Modelo canónico del ejercicio
    // ------------------------------------------------------------------
    /*
     * Cada ejercicio vive una sola vez, dentro del contenido educativo que lo explica
     * (article.exercises). Su identidad estable es "<artículo>:<ejercicio>": es la misma
     * clave que usan los favoritos ("ex:<clave>"), la biblioteca, la ficha individual
     * ("ejercicio__<artículo>__<ejercicio>") y los bloques del planificador (academy_ref).
     * Un ejercicio que trabaja varios fundamentos o conceptos no se copia: se encuentra
     * desde cada uno por meta.fundamentos / works.
     */
    function exerciseKey(articleId, exerciseId) {
        return String(articleId) + ":" + String(exerciseId);
    }

    function parseKey(key) {
        var s = String(key || "");
        var i = s.indexOf(":");
        if (i <= 0) return null;
        return { articleId: s.slice(0, i), exerciseId: s.slice(i + 1) };
    }

    function routeFor(key) {
        var k = parseKey(key);
        return k ? "ejercicio__" + k.articleId + "__" + k.exerciseId : "";
    }

    function keyFromRoute(sectionId) {
        var m = /^ejercicio__(.+?)__(.+)$/.exec(String(sectionId || ""));
        return m ? exerciseKey(m[1], m[2]) : null;
    }

    function collect(articles) {
        var out = [];
        (articles || []).forEach(function (a) {
            (a.exercises || []).forEach(function (ex) {
                if (!ex.meta) return;
                out.push({ key: exerciseKey(a.id, ex.id), ex: ex, article: a });
            });
        });
        return out;
    }

    function find(articles, key) {
        var k = parseKey(key);
        if (!k) return null;
        var a = (articles || []).filter(function (x) { return x.id === k.articleId; })[0];
        var ex = a && (a.exercises || []).filter(function (x) { return x.id === k.exerciseId; })[0];
        return ex && ex.meta ? { key: exerciseKey(a.id, ex.id), ex: ex, article: a } : null;
    }

    /*
     * Variantes elegibles de un ejercicio, con clave estable:
     *   ad:<id>  adaptación con requisitos propios (cambia la compatibilidad)
     *   v:<i>    variante · p:<i> progresión · r:<i> regresión
     * ex.variantBoards = { "<clave>": "<id de pizarra>" } indica las que tienen visualización propia.
     */
    function variantList(ex) {
        var out = [];
        var boards = ex.variantBoards || {};
        (ex.adaptations || []).forEach(function (a) {
            out.push({ key: "ad:" + a.id, group: "Adaptación", label: a.label, text: a.text, adaptationId: a.id, board: boards["ad:" + a.id] || null });
        });
        [["variants", "v", "Variante"], ["progressions", "p", "Progresión"], ["regressions", "r", "Regresión"]].forEach(function (g) {
            asList(ex[g[0]]).forEach(function (t, i) {
                var key = g[1] + ":" + i;
                out.push({ key: key, group: g[2], label: plain(t), text: plain(t), adaptationId: null, board: boards[key] || null });
            });
        });
        return out;
    }

    function variantByKey(ex, key) {
        if (!key) return null;
        return variantList(ex).filter(function (v) { return v.key === key; })[0] || null;
    }

    /** Fases de una pizarra del artículo (0 si no existe). */
    function boardPhases(article, boardId) {
        var b = boardId && (article.boards || []).filter(function (x) { return x.id === boardId; })[0];
        return b && b.spec && Array.isArray(b.spec.phases) ? b.spec.phases.length : 0;
    }

    /*
     * Nivel de visualización real (no se declara: se deduce de los datos).
     *   0 · sin pizarra todavía
     *   1 · organización estática (pizarra de una sola fase)
     *   2 · secuencia animada (dos o más fases, con explicación por paso)
     *   3 · escenario interactivo (el ejercicio enlaza un simulador del artículo)
     */
    var VISUAL_LEVELS = {
        0: { label: "Visualización pendiente", short: "Sin pizarra" },
        1: { label: "Nivel 1 · Organización", short: "Organización" },
        2: { label: "Nivel 2 · Secuencia animada", short: "Secuencia" },
        3: { label: "Nivel 3 · Escenario interactivo", short: "Interactivo" }
    };

    function visualLevel(item) {
        var ex = item.ex;
        if (ex.simulator && item.article.simulator) return 3;
        var n = boardPhases(item.article, ex.board);
        if (!n) return 0;
        return n >= 2 ? 2 : 1;
    }

    /** Procedencia del ejercicio para mostrarla sin inventar: original, adaptación o bibliografía. */
    function provenance(ex) {
        var basis = plain(ex.basis || "");
        var hasRefs = (ex.refs && ex.refs.length) || /\[S\d+\]/.test(String(ex.basis || ""));
        if (ex.kind === "official") return { id: "official", label: "Basado en bibliografía" };
        if (/^propuesta de basket ?lab|^propuesta metodol/i.test(basis)) {
            return hasRefs ? { id: "adapted", label: "Propuesta de Basket Lab con apoyo bibliográfico" } : { id: "original", label: "Original de Basket Lab" };
        }
        if (/adaptad|adaptaci/i.test(basis)) return { id: "adapted", label: "Adaptación" };
        return hasRefs ? { id: "adapted", label: "Basado en bibliografía" } : { id: "original", label: "Original de Basket Lab" };
    }

    /** Inventario de cobertura: qué tiene cada ejercicio y qué falta. Sin inventar nada. */
    function inventory(articles) {
        return collect(articles).map(function (it) {
            var ex = it.ex;
            var lvl = visualLevel(it);
            var vars = variantList(ex);
            var row = {
                key: it.key,
                name: ex.name,
                article: it.article.title,
                ficha: true,
                explanation: !!(ex.objective && ex.development && asList(ex.rules).length),
                organization: !!ex.organization,
                corrections: !!(asList(ex.cues).length && asList(ex.errors).length),
                evaluation: !!asList(ex.evaluation).length,
                variants: vars.length,
                variantVisuals: vars.filter(function (v) { return v.board; }).length,
                staticBoard: lvl >= 1,
                animated: lvl >= 2,
                interactive: lvl >= 3,
                level: lvl,
                planner: !!ex.meta,
                sources: !!((ex.refs && ex.refs.length) || /\[S\d+\]/.test(String(ex.basis || ""))),
                provenance: provenance(ex).id
            };
            row.complete = row.explanation && row.organization && row.corrections && row.evaluation && row.variants > 0 && row.staticBoard;
            row.pending = [];
            if (!row.staticBoard) row.pending.push("pizarra");
            else if (!row.animated) row.pending.push("secuencia animada");
            if (!row.explanation) row.pending.push("explicación");
            if (!row.corrections) row.pending.push("correcciones");
            if (!row.evaluation) row.pending.push("criterios de éxito");
            if (row.variants && !row.variantVisuals) row.pending.push("visualización de variantes");
            return row;
        });
    }

    /** Requisitos efectivos, con la adaptación elegida aplicada. */
    function requirements(ex, adaptationId) {
        var m = ex.meta || {};
        var req = {
            minPlayers: m.minPlayers || 1,
            maxPlayers: m.maxPlayers || null,
            court: m.court || "half",
            // 0 aros es un dato real (por ejemplo, un zigzag entre conos): no se reemplaza por 1.
            hoops: m.hoops != null ? Number(m.hoops) : 1,
            materials: (m.materials || []).slice()
        };
        var ad = (ex.adaptations || []).filter(function (x) { return x.id === adaptationId; })[0];
        if (ad && ad.req) Object.keys(ad.req).forEach(function (k) { req[k] = ad.req[k]; });
        return req;
    }

    function filterList(list, f) {
        f = f || {};
        var q = String(f.q || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
        return list.filter(function (it) {
            var ex = it.ex;
            var m = ex.meta;
            if (f.fundamento && m.fundamento !== f.fundamento) return false;
            if (f.objetivo && m.objetivo !== f.objetivo) return false;
            if (f.categoria && (m.categories || []).indexOf(f.categoria) < 0) return false;
            if (f.nivel && m.level !== f.nivel) return false;
            if (f.favoritos && !(f.favSet && f.favSet[it.key])) return false;
            if (f.visual && visualLevel(it) < Number(f.visual)) return false;
            if (f.etapa && m.etapa !== f.etapa) return false;
            if (f.tipo && m.tipo !== f.tipo) return false;
            if (f.area && areasOf(it).indexOf(f.area) < 0) return false;
            if (f.subarea && subareasOf(it).indexOf(f.subarea) < 0) return false;
            if (f.concepto && conceptsOf(it).indexOf(f.concepto) < 0) return false;
            if (f.oposicion === "con" && !hasOpposition(it)) return false;
            if (f.oposicion === "sin" && hasOpposition(it)) return false;
            if (f.jugadores) {
                // Entra si el ejercicio, o alguna de sus adaptaciones, funciona con esa cantidad.
                var n = Number(f.jugadores);
                var ok = [null].concat((ex.adaptations || []).map(function (a) { return a.id; })).some(function (adId) {
                    var r = requirements(ex, adId);
                    return n >= r.minPlayers;
                });
                if (!ok) return false;
            }
            if (f.duracion && (m.minutes || [0])[0] > Number(f.duracion)) return false;
            if (f.cancha) {
                var fits = [null].concat((ex.adaptations || []).map(function (a) { return a.id; })).some(function (adId) {
                    var c = requirements(ex, adId).court;
                    return f.cancha === "full" ? true : c === "half";
                });
                if (f.cancha === "full" && m.court !== "full") return false;
                if (f.cancha === "half" && !fits) return false;
            }
            if (f.aros && (m.hoops != null ? m.hoops : 1) > Number(f.aros)) return false;
            if (f.materiales && f.materiales.length) {
                var have = f.materiales;
                if ((m.materials || []).some(function (mat) { return have.indexOf(mat) < 0; })) return false;
            }
            if (q) {
                var hay = [ex.name, ex.objective, it.article.title, m.fundamento, m.objetivo, asList(ex.works).join(" ")].join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
                if (hay.indexOf(q) < 0) return false;
            }
            return true;
        });
    }

    function areaOrder(id) {
        var Cat = fundCatalog();
        var i = Cat ? Cat.AREAS.map(function (a) { return a.id; }).indexOf(id) : -1;
        return i < 0 ? 99 : i;
    }
    function areaName(id) {
        var Cat = fundCatalog();
        var a = Cat && Cat.getArea(id);
        return a ? a.name : id;
    }

    function facetValues(list) {
        var out = { fundamento: {}, objetivo: {}, categoria: {}, nivel: {}, materiales: {}, etapa: {}, tipo: {}, area: {}, subarea: {} };
        list.forEach(function (it) {
            var m = it.ex.meta;
            out.fundamento[m.fundamento] = true;
            out.objetivo[m.objetivo] = true;
            (m.categories || []).forEach(function (c) { out.categoria[c] = true; });
            out.nivel[m.level] = true;
            if (m.etapa) out.etapa[m.etapa] = true;
            if (m.tipo) out.tipo[m.tipo] = true;
            areasOf(it).forEach(function (a) { out.area[a] = true; });
            subareasOf(it).forEach(function (k) { out.subarea[k] = true; });
            (m.materials || []).concat(m.optionalMaterials || []).forEach(function (x) { out.materiales[x] = true; });
        });
        var res = {};
        Object.keys(out).forEach(function (k) {
            res[k] = Object.keys(out[k]).filter(Boolean).sort(function (a, b) {
                if (k === "nivel") return LEVELS.indexOf(a) - LEVELS.indexOf(b);
                if (k === "etapa") return STAGES.map(function (x) { return x[0]; }).indexOf(a) - STAGES.map(function (x) { return x[0]; }).indexOf(b);
                if (k === "tipo") return TASK_TYPES.map(function (x) { return x[0]; }).indexOf(a) - TASK_TYPES.map(function (x) { return x[0]; }).indexOf(b);
                if (k === "area") return areaOrder(a) - areaOrder(b);
                if (k === "subarea") return subareaOrder(a) - subareaOrder(b);
                return a.localeCompare(b, "es");
            });
        });
        return res;
    }

    /*
     * Compatibilidad con las condiciones del entrenamiento (determinista, sin IA).
     * cond = { players, court: "half"|"full", hoops, materials: [] }  (campos vacíos = no informado)
     * Devuelve { ok, issues: [{ code, text, soft }], unknown: [texto], alternatives: [adaptation] }
     */
    function checkCompatibility(ex, cond, adaptationId, noAlternatives) {
        cond = cond || {};
        var req = requirements(ex, adaptationId);
        var issues = [];
        var unknown = [];
        var players = cond.players === "" || cond.players == null ? null : Number(cond.players);
        if (players == null || isNaN(players)) unknown.push("cantidad de jugadores");
        else if (players < req.minPlayers) issues.push({ code: "players", text: "Necesita al menos " + req.minPlayers + " jugadores y hay " + players + "." });
        else if (req.maxPlayers && players > req.maxPlayers) issues.push({ code: "players_max", soft: true, text: "Está pensado para hasta " + req.maxPlayers + " jugadores y hay " + players + ": habrá más espera o hay que armar dos grupos." });
        if (!cond.court) unknown.push("espacio disponible");
        else if (req.court === "full" && cond.court === "half") issues.push({ code: "court", text: "Necesita cancha completa y el entrenamiento tiene solo media cancha." });
        var hoops = cond.hoops === "" || cond.hoops == null ? null : Number(cond.hoops);
        if (req.hoops > 0) {
            if (hoops == null || isNaN(hoops)) unknown.push("cantidad de aros");
            else if (hoops < req.hoops) issues.push({ code: "hoops", text: "Necesita " + req.hoops + " aro(s) y hay " + hoops + "." });
        }
        if (Array.isArray(cond.materials) && cond.materials.length) {
            var missing = req.materials.filter(function (m) { return cond.materials.indexOf(m) < 0; });
            if (missing.length) issues.push({ code: "materials", text: "Faltan materiales: " + missing.join(", ") + "." });
        } else if (req.materials.length) {
            unknown.push("materiales");
        }
        var hard = issues.filter(function (i) { return !i.soft; });
        var alternatives = [];
        // Las alternativas se buscan un solo nivel: antes, dos adaptaciones incompatibles entre sí
        // se llamaban una a la otra sin fin (desborde de pila al abrir el entrenamiento).
        if (hard.length && !noAlternatives) {
            (ex.adaptations || []).forEach(function (ad) {
                if (ad.id === adaptationId) return;
                var r = checkCompatibility(ex, cond, ad.id, true);
                if (!r.issues.filter(function (i) { return !i.soft; }).length) alternatives.push(ad);
            });
        }
        return { ok: !hard.length, issues: issues, unknown: unknown, alternatives: alternatives };
    }

    /** Condiciones guardadas en el entrenamiento → formato de checkCompatibility. */
    function conditionsOf(training) {
        var c = (training && training.condiciones) || {};
        return {
            players: c.jugadores != null ? c.jugadores : "",
            court: c.espacio || "",
            hoops: c.aros != null ? c.aros : "",
            materials: Array.isArray(c.materiales) ? c.materiales.slice() : []
        };
    }

    function hasConditions(training) {
        var c = (training && training.condiciones) || {};
        return c.jugadores != null || !!c.espacio || c.aros != null || (Array.isArray(c.materiales) && c.materiales.length > 0);
    }

    function describeConditions(training) {
        var c = (training && training.condiciones) || {};
        var parts = [];
        if (c.jugadores != null) parts.push(c.jugadores + " jugadores");
        if (c.espacio) parts.push(COURT_LABEL[c.espacio] || c.espacio);
        if (c.aros != null) parts.push(c.aros + (Number(c.aros) === 1 ? " aro" : " aros"));
        if (Array.isArray(c.materiales) && c.materiales.length) parts.push(c.materiales.join(", "));
        return parts.join(" · ");
    }

    function totalMinutes(bloques) {
        return (bloques || []).reduce(function (s, b) { return s + (Number(b && b.duracion_minutos) || 0); }, 0);
    }

    /*
     * Bloque del planificador: referencia estable al ejercicio original + una copia breve del
     * texto (snapshot) para que el entrenamiento se pueda leer e imprimir aunque el contenido
     * educativo cambie después. Los ajustes de la sesión (duración, variante, observaciones,
     * consignas propias) viven en el bloque; el ejercicio original no se toca nunca.
     */
    function buildBlock(item, opts) {
        opts = opts || {};
        var ex = item.ex;
        var article = item.article;
        var variant = opts.variantKey ? variantByKey(ex, opts.variantKey) : null;
        var adaptationId = variant ? variant.adaptationId : opts.adaptationId || null;
        var ad = (ex.adaptations || []).filter(function (x) { return x.id === adaptationId; })[0] || null;
        var variantText = variant && !variant.adaptationId ? variant.group + ": " + variant.label : opts.variantText || "";
        var lines = [];
        function section(title, value) {
            var list = asList(value).map(plain).filter(Boolean);
            if (!list.length) return;
            lines.push(title.toUpperCase());
            if (list.length === 1) lines.push(list[0]);
            else list.forEach(function (x) { lines.push("• " + x); });
            lines.push("");
        }
        section("Objetivo principal", ex.objective);
        section("Objetivos secundarios", ex.secondary);
        if (ad) section("Adaptación elegida", ad.label + ": " + ad.text);
        if (variantText) section("Variante elegida", variantText);
        section("Organización", ex.organization);
        section("Desarrollo", ex.development);
        section("Reglas", ex.rules);
        section("Consignas", ex.cues);
        section("Materiales", ex.materials);
        section("Variantes", ex.variants);
        if (opts.notes) section("Observaciones", opts.notes);
        lines.push("Fuente: Basket Lab · " + article.title + " › " + ex.name + ". " + plain(ex.basis));
        var minutes = Math.max(1, Math.round(Number(opts.minutes) || (ex.meta && ex.meta.minutes ? ex.meta.minutes[1] : 10)));
        var visual = (variant && variant.board) || ex.board || null;
        var physical = !!(ex.physical && article.domain === "fisica");
        var P = physical ? physicalApi() : null;
        var carga = physical ? cleanLoad(opts.carga !== undefined ? opts.carga : (P ? P.loadFor(ex, opts.age || "") : ex.physical.dose)) : null;
        var out = {
            tipo_bloque: opts.blockType || (ex.meta && ex.meta.blockType) || "ejercicio",
            titulo: ex.name + (ad ? " (" + ad.label + ")" : ""),
            descripcion: lines.join("\n").trim(),
            duracion_minutos: minutes,
            academy_ref: {
                article_id: article.id,
                exercise_id: ex.id,
                adaptation_id: ad ? ad.id : null,
                variant: variantText || null,
                section_id: article.sectionId || null,
                exercise_key: exerciseKey(article.id, ex.id),
                variant_key: variant ? variant.key : (ad ? "ad:" + ad.id : null),
                variant_label: variant ? variant.group + ": " + variant.label : (ad ? "Adaptación: " + ad.label : null),
                board_id: visual,
                content_version: article.updated || null
            },
            procedencia: "academy",
            objetivo: plain(ex.objective),
            materiales: plain(asList(ex.materials).join(" ")),
            conceptos: asList(ex.works).slice(),
            consignas_propias: null,
            observaciones: opts.notes || ""
        };
        if (physical) {
            // Preparación física: la carga (tiempo, repeticiones, series, recuperación, intensidad) es de
            // esta sesión y se edita en el bloque; el ejercicio original no cambia.
            out.academy_ref.domain = "fisica";
            out.academy_ref.phys_category = ex.physical.category;
            out.procedencia = "fisica";
            out.carga = carga;
            if (opts.age) out.carga_edad = opts.age;
        }
        return out;
    }

    /*
     * Agrega un bloque a un entrenamiento (función pura: recibe la lista y devuelve la nueva).
     * payload = { opId, trainingId | newTraining: { nombre, fecha, categoria }, block,
     *             conditions, updateConditions, incompatibilities }
     * - opId evita duplicados por doble clic o reintentos de la MISMA operación.
     *   Añadir el mismo ejercicio otra vez a propósito usa un opId nuevo.
     * - Las condiciones del entrenamiento solo se escriben si el entrenador lo pidió
     *   (updateConditions) o si el entrenamiento es nuevo.
     */
    function applyAddBlock(trainings, payload, ctx) {
        ctx = ctx || {};
        var now = ctx.now || new Date().toISOString();
        var list = Array.isArray(trainings) ? trainings : [];
        if (payload.opId) {
            for (var i = 0; i < list.length; i++) {
                var dup = (list[i].bloques || []).filter(function (b) { return b && b.op_id === payload.opId; })[0];
                if (dup) return { ok: true, duplicate: true, trainings: list, training: list[i], block: dup };
            }
        }
        var ent = null;
        if (payload.trainingId != null && payload.trainingId !== "") {
            ent = list.filter(function (e) { return String(e.id) === String(payload.trainingId); })[0] || null;
            if (!ent) return { ok: false, error: "No se encontró ese entrenamiento. Puede haberse borrado en otro dispositivo: elegí otro o creá uno nuevo." };
        } else if (payload.newTraining) {
            var id = ctx.newId || Date.now();
            while (list.some(function (e) { return String(e.id) === String(id); })) id++;
            ent = {
                id: id,
                nombre: payload.newTraining.nombre || "",
                fecha: payload.newTraining.fecha || "",
                categoria: payload.newTraining.categoria || "",
                ciclo_id: null,
                notas_generales: "",
                bloques: [],
                created_at: now
            };
            if (payload.conditions) ent.condiciones = payload.conditions;
            list.push(ent);
        } else {
            return { ok: false, error: "Elegí un entrenamiento." };
        }
        if (payload.updateConditions && payload.conditions) ent.condiciones = payload.conditions;
        if (!Array.isArray(ent.bloques)) ent.bloques = [];
        var blockId = ctx.blockId || Date.now() + Math.random();
        var maxOrden = ent.bloques.reduce(function (m, b) { return Math.max(m, Number(b.orden) || 0); }, -1);
        // Training Lab: si el entrenamiento tiene bloques propios (secciones), el ejercicio va al elegido.
        var sections = Array.isArray(ent.secciones) ? ent.secciones : [];
        var sectionId = null;
        if (sections.length) {
            var ref = payload.block && payload.block.academy_ref;
            var P = ref && ref.domain === "fisica" ? physicalApi() : null;
            var chosen = sections.filter(function (s) { return String(s.id) === String(payload.sectionId); })[0] ||
                (P ? P.sectionFor(sections, ref.phys_category) : null) ||
                sections.filter(function (s) { return s.tipo && s.tipo === (payload.block && payload.block.tipo_bloque); })[0] ||
                sections[sections.length - 1];
            sectionId = chosen.id;
            // Al final de su sección: el orden global se recalcula en Training Lab; acá se ubica después
            // de la última actividad de esa sección para que el PDF lo muestre en el lugar correcto.
            var inSec = ent.bloques.filter(function (b) { return String(b.seccion_id) === String(sectionId); });
            if (inSec.length) maxOrden = inSec.reduce(function (m, b) { return Math.max(m, Number(b.orden) || 0); }, -1);
        }
        var block = Object.assign({}, payload.block, {
            id: blockId,
            entrenamiento_id: ent.id,
            play_ids: [],
            op_id: payload.opId || null,
            added_at: now,
            orden: maxOrden + (sectionId != null ? 0.5 : 1)
        });
        if (sectionId != null) {
            block.seccion_id = sectionId;
            // Reenumera el orden global para que quede entero y consecutivo.
            var order = ent.bloques.concat([block]).sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); });
            order.forEach(function (b, i) { b.orden = i; });
        }
        if (payload.incompatibilities && payload.incompatibilities.length) block.incompatibilidades = payload.incompatibilities.slice();
        ent.bloques.push(block);
        var Core = root && root.BasketTrainingLabCore;
        if (sectionId != null && Core) {
            // Orden global de ejecución sección por sección (el mismo que muestra el editor y el PDF).
            var ord = {};
            Core.normalize(ent).bloques.forEach(function (b) { ord[String(b.id)] = b.orden; });
            ent.bloques.forEach(function (b) { if (ord[String(b.id)] != null) b.orden = ord[String(b.id)]; });
        }
        ent.updated_at = now;
        return { ok: true, duplicate: false, trainings: list, training: ent, block: block };
    }

    // ------------------------------------------------------------------
    // Interfaz
    // ------------------------------------------------------------------
    /*
     * host = {
     *   articles() -> [article],
     *   isFavorite(key), setFavorite(key, on),
     *   getTrainings() -> [entrenamiento], teams() -> [categoría],
     *   addBlock(payload) -> Promise<{ ok, trainingId, blockId, duplicate, sync: "remote"|"local"|"offline"|"error", error }>,
     *   retrySync() -> Promise<{ sync, error }>,
     *   openTraining(id), openExercise(key), renderBoardThumb(article, boardId) -> dataURL
     * }
     */
    var state = { filters: {}, scrollTop: 0, returning: false };

    function scrollParent(el) {
        var n = el && el.parentElement;
        while (n && n !== document.body) {
            var st = getComputedStyle(n);
            if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight) return n;
            n = n.parentElement;
        }
        return document.scrollingElement || document.documentElement;
    }

    function renderLibrary(container, host) {
        // La preparación física tiene su propia biblioteca (js/physical-library.js): acá solo técnica y táctica.
        var items = collect(host.articles()).filter(function (it) { return !isPhysical(it); });
        var facets = facetValues(items);

        function options(list, sel, empty) {
            return '<option value="">' + esc(empty) + "</option>" + list.map(function (v) {
                return '<option value="' + esc(v) + '"' + (sel === v ? " selected" : "") + ">" + esc(v) + "</option>";
            }).join("");
        }
        var f = state.filters;
        container.innerHTML =
            '<section class="ac exl">' +
            '<header class="ac-hero"><p class="ac-crumbs">Basket Lab · Planificación</p><h2>Biblioteca de ejercicios</h2>' +
            '<p class="ac-subtitle">Todos los ejercicios de Fundamentos y del laboratorio táctico, una sola vez cada uno. Tocá un ejercicio para ver su ficha: explicación, organización, pizarra, variantes y fuentes.</p>' +
            (host.openPhysical ? '<p class="exl-crosslink"><button type="button" class="tb-btn tb-btn--small" data-x="physical">Ir a la biblioteca de preparación física</button></p>' : "") + "</header>" +
            '<form class="exl-filters" aria-label="Filtros">' +
            '<label class="exl-f exl-f--q"><span>Buscar</span><input type="search" name="q" value="' + esc(f.q || "") + '" placeholder="Nombre, objetivo o contenido"></label>' +
            (facets.area.length ? '<label class="exl-f"><span>Área de Fundamentos</span><select name="area"><option value="">Todas</option>' + facets.area.map(function (a) {
                return '<option value="' + esc(a) + '"' + (f.area === a ? " selected" : "") + ">" + esc(areaName(a)) + "</option>";
            }).join("") + "</select></label>" : "") +
            (facets.subarea.length ? '<label class="exl-f"><span>Subárea</span><select name="subarea">' + subareaOptionsHtml(facets.subarea, f.subarea, "Todas") + "</select></label>" : "") +
            '<label class="exl-f"><span>Fundamento</span><select name="fundamento">' + options(facets.fundamento, f.fundamento, "Todos") + "</select></label>" +
            '<label class="exl-f"><span>Objetivo</span><select name="objetivo">' + options(facets.objetivo, f.objetivo, "Todos") + "</select></label>" +
            '<label class="exl-f"><span>Categoría</span><select name="categoria">' + options(facets.categoria, f.categoria, "Todas") + "</select></label>" +
            '<label class="exl-f"><span>Nivel</span><select name="nivel">' + options(facets.nivel, f.nivel, "Todos") + "</select></label>" +
            '<label class="exl-f"><span>Jugadores disponibles</span><input type="number" min="1" max="40" name="jugadores" value="' + esc(f.jugadores || "") + '" placeholder="Ej: 10"></label>' +
            '<label class="exl-f"><span>Duración máx. (min)</span><input type="number" min="1" max="120" name="duracion" value="' + esc(f.duracion || "") + '" placeholder="Ej: 10"></label>' +
            '<label class="exl-f"><span>Cancha</span><select name="cancha"><option value="">Cualquiera</option><option value="half"' + (f.cancha === "half" ? " selected" : "") + '>Tengo media cancha</option><option value="full"' + (f.cancha === "full" ? " selected" : "") + ">Solo de cancha completa</option></select></label>" +
            '<label class="exl-f"><span>Aros disponibles</span><input type="number" min="0" max="12" name="aros" value="' + esc(f.aros || "") + '" placeholder="Ej: 2"></label>' +
            '<label class="exl-f"><span>Visualización</span><select name="visual"><option value="">Cualquiera</option><option value="1"' + (f.visual === "1" ? " selected" : "") + '>Con pizarra</option><option value="2"' + (f.visual === "2" ? " selected" : "") + ">Con secuencia animada</option></select></label>" +
            (facets.etapa.length ? '<label class="exl-f"><span>Etapa metodológica</span><select name="etapa"><option value="">Todas</option>' + facets.etapa.map(function (e) {
                return '<option value="' + esc(e) + '"' + (f.etapa === e ? " selected" : "") + ">" + esc(stageLabel(e)) + "</option>";
            }).join("") + "</select></label>" : "") +
            (facets.tipo.length ? '<label class="exl-f"><span>Tipo de tarea</span><select name="tipo"><option value="">Todos</option>' + facets.tipo.map(function (t) {
                return '<option value="' + esc(t) + '"' + (f.tipo === t ? " selected" : "") + ">" + esc(taskTypeLabel(t)) + "</option>";
            }).join("") + "</select></label>" : "") +
            '<label class="exl-f"><span>Oposición</span><select name="oposicion"><option value="">Con y sin</option><option value="con"' + (f.oposicion === "con" ? " selected" : "") + '>Con oposición</option><option value="sin"' + (f.oposicion === "sin" ? " selected" : "") + ">Sin oposición</option></select></label>" +
            '<fieldset class="exl-f exl-f--mat"><legend>Materiales disponibles</legend>' + facets.materiales.map(function (m) {
                var on = (f.materiales || []).indexOf(m) >= 0;
                return '<label class="exl-check"><input type="checkbox" name="materiales" value="' + esc(m) + '"' + (on ? " checked" : "") + "> " + esc(m) + "</label>";
            }).join("") + "</fieldset>" +
            '<label class="exl-check exl-f--fav"><input type="checkbox" name="favoritos"' + (f.favoritos ? " checked" : "") + "> Solo guardados</label>" +
            '<button type="button" class="tb-btn tb-btn--small" data-x="clear">Limpiar filtros</button>' +
            "</form>" +
            '<div class="exl-active-slot"></div>' +
            '<p class="exl-count ac-muted" aria-live="polite"></p>' +
            '<div class="exl-grid"></div>' +
            "</section>";

        // Los eventos van en la sección recién creada (no en el contenedor) para no duplicarse al volver a dibujar.
        var section = container.querySelector(".exl");
        var grid = container.querySelector(".exl-grid");
        var form = container.querySelector(".exl-filters");

        function readFilters() {
            var fd = new FormData(form);
            state.filters = {
                q: fd.get("q") || "",
                fundamento: fd.get("fundamento") || "",
                objetivo: fd.get("objetivo") || "",
                categoria: fd.get("categoria") || "",
                nivel: fd.get("nivel") || "",
                jugadores: fd.get("jugadores") || "",
                duracion: fd.get("duracion") || "",
                cancha: fd.get("cancha") || "",
                aros: fd.get("aros") || "",
                visual: fd.get("visual") || "",
                etapa: fd.get("etapa") || "",
                tipo: fd.get("tipo") || "",
                area: fd.get("area") || "",
                subarea: fd.get("subarea") || "",
                oposicion: fd.get("oposicion") || "",
                materiales: fd.getAll("materiales"),
                favoritos: !!fd.get("favoritos")
            };
        }

        function draw() {
            var favSet = {};
            items.forEach(function (it) { if (host.isFavorite(it.key)) favSet[it.key] = true; });
            var shown = filterList(items, Object.assign({}, state.filters, { favSet: favSet }));
            container.querySelector(".exl-count").textContent = shown.length + " de " + items.length + " ejercicios";
            grid.innerHTML = shown.length ? shown.map(function (it) { return card(it, favSet[it.key], host); }).join("") :
                '<p class="ac-muted">Ningún ejercicio cumple esos filtros. Probá quitar alguno.</p>';
            lazyThumbs(grid, host);
        }
        mountActiveStrip(container.querySelector(".exl-active-slot"), host);

        form.addEventListener("input", function () { readFilters(); draw(); });
        syncSubareaSelect(form);
        form.addEventListener("change", function (e) { if (e.target.name === "area") syncSubareaSelect(form); readFilters(); draw(); });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        section.addEventListener("click", function (e) {
            var b = e.target.closest("[data-x]");
            if (!b) return;
            var act = b.getAttribute("data-x");
            var key = b.getAttribute("data-key");
            var it = items.filter(function (x) { return x.key === key; })[0];
            if (act === "physical" && host.openPhysical) {
                host.openPhysical();
            } else if (act === "clear") {
                state.filters = {};
                renderLibrary(container, host);
            } else if (act === "fav" && it) {
                var on = !host.isFavorite(key);
                host.setFavorite(key, on);
                b.classList.toggle("is-on", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
                b.textContent = on ? "★ Guardado" : "☆ Guardar";
                if (state.filters.favoritos) draw();
            } else if (act === "add" && it) {
                openAddModal(it, host, {});
            } else if (act === "variants" && it) {
                e.preventDefault();
                state.scrollTop = scrollParent(section).scrollTop;
                state.returning = true;
                host.openExercise(it.key, { tab: "variantes" });
            } else if (act === "open" && it) {
                e.preventDefault();
                state.scrollTop = scrollParent(section).scrollTop;
                state.returning = true;
                host.openExercise(it.key);
            }
        });
        draw();
        // Al volver desde una ficha se conservan los filtros (state.filters) y la posición.
        if (state.returning) {
            state.returning = false;
            var y = state.scrollTop;
            requestAnimationFrame(function () { scrollParent(section).scrollTop = y; });
        }
    }

    // ------------------------------------------------------------------
    // Miniaturas diferidas: la primera fase de la pizarra se dibuja recién cuando la tarjeta
    // entra en pantalla (renderPhaseImage es caro y la biblioteca tiene más de 200 ejercicios).
    // ------------------------------------------------------------------
    var BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    function thumbImg(articleId, boardId, cls) {
        return '<img class="' + esc(cls) + '" alt="" loading="lazy" decoding="async" src="' + BLANK + '" data-ex-thumb="' + esc(articleId) + "|" + esc(boardId) + '">';
    }
    function fillThumb(img, host) {
        var parts = String(img.getAttribute("data-ex-thumb") || "").split("|");
        img.removeAttribute("data-ex-thumb");
        var art = (host.articles ? host.articles() : []).filter(function (a) { return a.id === parts[0]; })[0];
        if (!art || !host.renderBoardThumb) return;
        try {
            var src = host.renderBoardThumb(art, parts[1]);
            if (src) img.src = src;
            else img.classList.add("is-empty");
        } catch (e) { img.classList.add("is-empty"); }
    }
    function lazyThumbs(scope, host) {
        if (!scope) return;
        var imgs = scope.querySelectorAll("img[data-ex-thumb]");
        if (!imgs.length) return;
        if (!root.IntersectionObserver) { Array.prototype.forEach.call(imgs, function (img) { fillThumb(img, host); }); return; }
        var obs = new root.IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                obs.unobserve(en.target);
                fillThumb(en.target, host);
            });
        }, { rootMargin: "300px" });
        Array.prototype.forEach.call(imgs, function (img) { obs.observe(img); });
    }

    // ------------------------------------------------------------------
    // Entrenamiento activo: el destino por defecto de «Añadir al entrenamiento». Se muestra
    // arriba de la biblioteca y de los ejercicios de Fundamentos, con lo acumulado hasta ahora.
    // host.activeTraining() -> { id, nombre, fecha, ejercicios, minutos } | null
    // ------------------------------------------------------------------
    var ACTIVE_EVENT = "basketlab:active-training";
    function activeStripHtml(host) {
        var t = host && host.activeTraining ? host.activeTraining() : null;
        if (!t) return "";
        return '<div class="exl-active" role="status">' +
            '<p><span class="exl-active-label">Entrenamiento activo</span> <strong>' + esc(t.nombre || "Sin nombre") + "</strong>" +
            (t.fecha ? " · " + esc(t.fecha) : "") + " · " + t.ejercicios + (t.ejercicios === 1 ? " ejercicio" : " ejercicios") + " · " + t.minutos + " min</p>" +
            (host.openTraining ? '<button type="button" class="tb-btn tb-btn--small" data-active-open="' + esc(t.id) + '">Abrir el entrenamiento</button>' : "") +
            "</div>";
    }
    /** Pinta la franja y la mantiene al día cuando se añade un ejercicio (desde cualquier pantalla). */
    function mountActiveStrip(slot, host) {
        if (!slot) return;
        function paint() {
            if (!slot.isConnected) { root.removeEventListener(ACTIVE_EVENT, paint); return; }
            slot.innerHTML = activeStripHtml(host);
        }
        slot.addEventListener("click", function (e) {
            var b = e.target.closest("[data-active-open]");
            if (b && host.openTraining) host.openTraining(b.getAttribute("data-active-open"));
        });
        paint();
        if (root.addEventListener) root.addEventListener(ACTIVE_EVENT, paint);
    }

    /*
     * Tarjeta: toda la superficie abre la ficha (un enlace estirado sobre la tarjeta), y los
     * botones secundarios quedan por encima. No hay elementos interactivos anidados.
     */
    function card(it, fav, host) {
        var ex = it.ex;
        var m = ex.meta;
        var lvl = visualLevel(it);
        var nVar = variantList(ex).length;
        return '<article class="exl-card bl-card">' +
            (ex.board && host.renderBoardThumb ? thumbImg(it.article.id, ex.board, "exl-thumb") : '<div class="exl-thumb exl-thumb--empty" aria-hidden="true"><span>Pizarra pendiente</span></div>') +
            '<div class="exl-body">' +
            '<p class="ac-muted exl-from">' + esc(it.article.title) + " · " + esc(m.fundamento) + "</p>" +
            '<h3><a class="bl-card-link" href="#" data-x="open" data-key="' + esc(it.key) + '">' + esc(ex.name) + "</a></h3>" +
            "<p>" + esc(plain(ex.objective)) + "</p>" +
            '<div class="ac-ex-chips"><span>' + esc(m.level) + "</span><span>" +
            esc(m.minPlayers + (m.maxPlayers ? "–" + m.maxPlayers : "+") + " jugadores") + "</span><span>" +
            esc(m.minutes[0] === m.minutes[1] ? m.minutes[0] + " min" : m.minutes[0] + "–" + m.minutes[1] + " min") + "</span><span>" +
            esc(COURT_LABEL[m.court]) + "</span>" +
            '<span class="exl-vis exl-vis--' + lvl + '">' + esc(VISUAL_LEVELS[lvl].short) + "</span></div>" +
            '<div class="exl-actions">' +
            '<button type="button" class="tb-btn tb-btn--small tb-btn--accent" data-x="add" data-key="' + esc(it.key) + '">Añadir al entrenamiento</button>' +
            '<button type="button" class="tb-btn tb-btn--small exl-fav' + (fav ? " is-on" : "") + '" data-x="fav" data-key="' + esc(it.key) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "★ Guardado" : "☆ Guardar") + "</button>" +
            (nVar ? '<button type="button" class="tb-btn tb-btn--small" data-x="variants" data-key="' + esc(it.key) + '">Variantes (' + nVar + ")</button>" : "") +
            "</div></div></article>";
    }

    // ------------------------------------------------------------------
    // Modal "Añadir al entrenamiento"
    // ------------------------------------------------------------------
    function today() {
        var d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function newOpId() {
        return "op_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
    }

    function trainingLabel(t) {
        return (t.nombre || "Sin nombre") + " · " + (t.categoria || "Sin categoría") + " · " + (t.fecha || "sin fecha");
    }

    // ------------------------------------------------------------------
    // Carga de trabajo de un ejercicio físico (en el modal y en Training Lab)
    // ------------------------------------------------------------------
    var LOAD_INPUTS = [["t", "Tiempo de trabajo", "Ej: 30 s"], ["r", "Repeticiones", "Ej: 8 por pierna"], ["s", "Series", "Ej: 3"], ["rec", "Recuperación", "Ej: 60 s"], ["i", "Intensidad", "Ej: Moderada"]];
    function loadFieldsetHtml(ex, P) {
        var ages = (ex.physical.ages || []);
        var base = P ? P.loadFor(ex, "") : ex.physical.dose || {};
        return '<fieldset class="exl-load"><legend>Carga de trabajo para esta sesión</legend>' +
            '<p class="ac-muted">Se guarda en el bloque del entrenamiento: podés ajustarla sin cambiar el ejercicio original.</p>' +
            (ages.length && P ? '<div class="tb-field"><span>Categoría (propone la carga adaptada)</span><select name="cargaEdad"><option value="">Carga general</option>' +
                ages.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + "</option>"; }).join("") + "</select></div>" : "") +
            '<div class="exl-load-grid">' + LOAD_INPUTS.map(function (f) {
                return '<label class="tb-field"><span>' + esc(f[1]) + '</span><input name="carga_' + f[0] + '" maxlength="80" value="' + esc(base[f[0]] || "") + '" placeholder="' + esc(f[2]) + '"' +
                    (f[0] === "i" ? ' list="exl-intensities"' : "") + "></label>";
            }).join("") + "</div>" +
            '<datalist id="exl-intensities"><option value="Baja"><option value="Moderada"><option value="Alta"><option value="Máxima"></datalist>' +
            '<p class="exl-load-note ac-muted"' + (base.n ? "" : " hidden") + ">" + esc(base.n || "") + "</p></fieldset>";
    }
    function readLoad(form) {
        var out = {};
        LOAD_INPUTS.forEach(function (f) { var el = form.elements["carga_" + f[0]]; out[f[0]] = el ? el.value : ""; });
        return cleanLoad(out);
    }
    function writeLoad(form, c) {
        if (!c) return;
        LOAD_INPUTS.forEach(function (f) { var el = form.elements["carga_" + f[0]]; if (el) el.value = c[f[0]] || ""; });
        var note = form.querySelector(".exl-load-note");
        if (note) { note.textContent = c.n || ""; note.hidden = !c.n; }
    }

    /*
     * opts = { variantKey, trainingId }
     * El modal solo pide lo del ejercicio (entrenamiento, bloque, duración, variante, observaciones).
     * Las condiciones (jugadores, espacio, aros, materiales) son del entrenamiento: se leen de él,
     * y solo se cambian si el entrenador abre «Editar condiciones del entrenamiento».
     */
    function openAddModal(it, host, opts) {
        opts = opts || {};
        var Modal = root && root.BasketModal;
        if (!Modal) return null;
        var ex = it.ex;
        var trainings = (host.getTrainings() || []).slice().sort(function (a, b) {
            return String(b.fecha || "").localeCompare(String(a.fecha || "")) || (Number(b.id) || 0) - (Number(a.id) || 0);
        });
        var teams = host.teams();
        var variants = variantList(ex);
        var mats = ["Balones", "Conos"].concat((ex.meta.materials || []).concat(ex.meta.optionalMaterials || []).filter(function (m) { return ["Balones", "Conos"].indexOf(m) < 0; }));
        var defMinutes = ex.meta.minutes ? ex.meta.minutes[1] : 10;
        var physical = isPhysical(it) && ex.physical;
        var P = physical ? physicalApi() : null;
        var opId = newOpId();
        var busy = false;

        var variantOptions = '<option value="">Original</option>' + ["Adaptación", "Variante", "Progresión", "Regresión"].map(function (g) {
            var list = variants.filter(function (v) { return v.group === g; });
            if (!list.length) return "";
            return '<optgroup label="' + esc(g === "Adaptación" ? "Adaptaciones" : g === "Variante" ? "Variantes" : g === "Progresión" ? "Progresiones" : "Regresiones") + '">' +
                list.map(function (v) { return '<option value="' + esc(v.key) + '">' + esc(v.label) + "</option>"; }).join("") + "</optgroup>";
        }).join("");

        var body =
            '<form class="exl-form" novalidate>' +
            '<div class="tb-field"><span>Entrenamiento de destino</span><select name="training">' +
            trainings.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(trainingLabel(t)) + "</option>"; }).join("") +
            '<option value="__new">+ Crear un entrenamiento nuevo</option></select></div>' +
            '<div class="exl-new" hidden>' +
            '<div class="tb-field"><span>Nombre del entrenamiento</span><input name="nombre" placeholder="Ej: Martes, manejo de balón"></div>' +
            '<div class="tb-field-row"><div class="tb-field"><span>Equipo o categoría</span><select name="categoria">' + teams.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("") + "</select></div>" +
            '<div class="tb-field"><span>Fecha</span><input type="date" name="fecha" value="' + today() + '"></div></div>' +
            "</div>" +
            '<div class="exl-cond-box">' +
            '<div class="exl-cond-summary"></div>' +
            '<fieldset class="exl-cond" hidden><legend>Condiciones del entrenamiento</legend>' +
            '<p class="exl-cond-note"></p>' +
            '<div class="tb-field-row"><div class="tb-field"><span>Jugadores</span><input type="number" min="1" max="40" name="players" placeholder="Ej: 10"></div>' +
            '<div class="tb-field"><span>Espacio</span><select name="court"><option value="">Sin indicar</option><option value="half">Media cancha</option><option value="full">Cancha completa</option></select></div>' +
            '<div class="tb-field"><span>Aros</span><input type="number" min="0" max="12" name="hoops" placeholder="Ej: 2"></div></div>' +
            '<div class="exl-mats">' + mats.map(function (m) {
                return '<label class="exl-check"><input type="checkbox" name="materials" value="' + esc(m) + '"> ' + esc(m) + "</label>";
            }).join("") + "</div>" +
            "</fieldset></div>" +
            '<div class="exl-check-result" aria-live="polite"></div>' +
            '<div class="tb-field-row"><div class="tb-field exl-blocktype"><span>Bloque de la sesión</span><select name="blockType">' + BLOCK_TYPES.map(function (b) {
                return '<option value="' + b[0] + '"' + ((ex.meta.blockType || "ejercicio") === b[0] ? " selected" : "") + ">" + esc(b[1]) + "</option>";
            }).join("") + "</select></div>" +
            '<div class="tb-field exl-section" hidden><span>Bloque de la sesión</span><select name="section"></select></div>' +
            '<div class="tb-field"><span>Duración (min)</span><input type="number" min="1" max="120" name="minutes" value="' + defMinutes + '" inputmode="numeric"></div></div>' +
            '<p class="exl-total ac-muted" aria-live="polite"></p>' +
            '<div class="tb-field"><span>Variante</span><select name="variant">' + variantOptions + "</select></div>" +
            '<p class="exl-variant-text ac-muted"></p>' +
            (physical ? loadFieldsetHtml(ex, P) : "") +
            '<div class="tb-field"><span>Observaciones (opcional)</span><textarea name="notes" rows="2" placeholder="Ej: hacerlo con la mano débil"></textarea></div>' +
            '<div class="exl-error" role="alert" hidden></div>' +
            "</form>";
        var footer =
            '<button type="button" class="tb-btn" data-modal-close>Cancelar</button>' +
            '<button type="button" class="tb-btn tb-btn--accent" data-submit>Añadir</button>';

        var modal = Modal.open({
            title: "Añadir al entrenamiento",
            subtitle: "<strong>" + esc(ex.name) + "</strong> · " + esc(it.article.title),
            body: body,
            footer: footer,
            className: "exl-modal",
            initialFocus: 'select[name="training"]'
        });
        var overlay = modal.el;
        var form = overlay.querySelector("form");
        var result = overlay.querySelector(".exl-check-result");
        var errBox = overlay.querySelector(".exl-error");
        var condBox = overlay.querySelector(".exl-cond");
        var submitBtn = overlay.querySelector("[data-submit]");
        var editingConditions = false;

        function selectedTraining() {
            var v = form.elements.training.value;
            if (v === "__new") return null;
            return trainings.filter(function (t) { return String(t.id) === v; })[0] || null;
        }
        function isNew() { return form.elements.training.value === "__new"; }

        function writeConditionInputs(t) {
            var c = (t && t.condiciones) || {};
            form.elements.players.value = c.jugadores != null ? c.jugadores : "";
            form.elements.court.value = c.espacio || "";
            form.elements.hoops.value = c.aros != null ? c.aros : "";
            form.querySelectorAll('input[name="materials"]').forEach(function (cb) {
                cb.checked = Array.isArray(c.materiales) && c.materiales.indexOf(cb.value) >= 0;
            });
        }

        /** Entrenamientos de Training Lab: se elige uno de sus bloques (secciones) en vez del tipo. */
        function renderSections() {
            var t = selectedTraining();
            var secs = t && Array.isArray(t.secciones) ? t.secciones : [];
            var wrap = overlay.querySelector(".exl-section");
            overlay.querySelector(".exl-blocktype").hidden = secs.length > 0;
            wrap.hidden = !secs.length;
            if (!secs.length) return;
            var pref = secs.filter(function (s) { return s.tipo && s.tipo === (ex.meta.blockType || "ejercicio"); })[0] || secs[0];
            form.elements.section.innerHTML = secs.map(function (s) {
                return '<option value="' + esc(s.id) + '"' + (s === pref ? " selected" : "") + ">" + esc(s.nombre) + "</option>";
            }).join("");
        }

        function renderConditions() {
            renderSections();
            var t = selectedTraining();
            overlay.querySelector(".exl-new").hidden = !isNew();
            var sum = overlay.querySelector(".exl-cond-summary");
            var note = overlay.querySelector(".exl-cond-note");
            if (isNew()) {
                sum.innerHTML = '<p class="ac-muted">Podés cargar las condiciones del entrenamiento nuevo (opcional). Sirven para revisar este y los próximos ejercicios.</p>' +
                    (editingConditions ? "" : '<button type="button" class="tb-btn tb-btn--small" data-edit-cond>Cargar condiciones</button>');
                note.textContent = "Se guardan en el entrenamiento nuevo, no en el ejercicio.";
            } else if (t && hasConditions(t)) {
                sum.innerHTML = '<p class="exl-cond-line"><span>Condiciones de «' + esc(t.nombre || "este entrenamiento") + "»:</span> <strong>" + esc(describeConditions(t)) + "</strong></p>" +
                    (editingConditions ? "" : '<button type="button" class="tb-btn tb-btn--small" data-edit-cond>Editar condiciones del entrenamiento</button>');
                note.textContent = "Estás cambiando las condiciones del entrenamiento «" + (t.nombre || "sin nombre") + "», no solo de este ejercicio.";
            } else {
                sum.innerHTML = '<p class="ac-muted">Este entrenamiento no tiene condiciones cargadas (jugadores, espacio, aros, materiales), así que no se puede comprobar la compatibilidad.</p>' +
                    (editingConditions ? "" : '<button type="button" class="tb-btn tb-btn--small" data-edit-cond>Completar condiciones del entrenamiento</button>');
                note.textContent = "Se guardan en el entrenamiento «" + ((t && t.nombre) || "sin nombre") + "», no solo en este ejercicio.";
            }
            condBox.hidden = !editingConditions;
        }

        function conditions() {
            if (!editingConditions) {
                var t = selectedTraining();
                return t ? conditionsOf(t) : { players: "", court: "", hoops: "", materials: [] };
            }
            return {
                players: form.elements.players.value,
                court: form.elements.court.value,
                hoops: form.elements.hoops.value,
                materials: Array.prototype.map.call(form.querySelectorAll('input[name="materials"]:checked'), function (c) { return c.value; })
            };
        }

        function variant() { return variantByKey(ex, form.elements.variant.value); }

        function evaluate() {
            var v = variant();
            var r = checkCompatibility(ex, conditions(), v ? v.adaptationId : null);
            var html = "";
            if (r.issues.length) {
                html += '<div class="exl-warn' + (r.ok ? " exl-warn--soft" : "") + '"><strong>' + (r.ok ? "Para tener en cuenta" : "Puede no encajar en este entrenamiento") + "</strong><ul>" +
                    r.issues.map(function (i) { return "<li>" + esc(i.text) + "</li>"; }).join("") + "</ul>" +
                    (r.alternatives.length ? "<p>Hay una adaptación que lo resuelve:</p>" + r.alternatives.map(function (a) {
                        return '<button type="button" class="tb-btn tb-btn--small" data-use="ad:' + esc(a.id) + '">Usar «' + esc(a.label) + "»</button>";
                    }).join(" ") : (!r.ok ? "<p>Podés añadirlo igual y adaptarlo vos: queda anotado en el bloque.</p>" : "")) +
                    "</div>";
            } else if (!r.unknown.length) {
                html += '<div class="exl-okmsg">Compatible con las condiciones del entrenamiento.</div>';
            }
            if (r.unknown.length && (editingConditions || hasConditions(selectedTraining()))) {
                html += '<p class="ac-muted">Sin datos de ' + esc(r.unknown.join(", ")) + ": esa parte no se pudo comprobar.</p>";
            }
            result.innerHTML = html;
            var vt = overlay.querySelector(".exl-variant-text");
            vt.textContent = v ? (v.text && v.text !== v.label ? v.text : "") : "";
            vt.hidden = !vt.textContent;
            // Duración total de la sesión con este ejercicio.
            var t = selectedTraining();
            var before = t ? totalMinutes(t.bloques) : 0;
            var add = Math.max(0, Math.round(Number(form.elements.minutes.value) || 0));
            overlay.querySelector(".exl-total").textContent = t
                ? "Duración total de la sesión: " + before + " → " + (before + add) + " min."
                : "El entrenamiento nuevo empieza con " + add + " min.";
            return r;
        }

        function showError(msg) {
            errBox.hidden = !msg;
            errBox.innerHTML = msg ? "<p>" + esc(msg) + "</p>" : "";
        }

        form.addEventListener("change", function (e) {
            if (e.target.name === "cargaEdad" && P) {
                writeLoad(form, P.loadFor(ex, e.target.value));
                return;
            }
            if (e.target.name === "training") {
                editingConditions = false;
                writeConditionInputs(selectedTraining());
                renderConditions();
            }
            showError("");
            evaluate();
        });
        form.addEventListener("input", function (e) {
            if (["players", "hoops", "minutes"].indexOf(e.target.name) >= 0) evaluate();
        });
        form.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
        overlay.addEventListener("click", function (e) {
            var ec = e.target.closest("[data-edit-cond]");
            if (ec) {
                editingConditions = true;
                writeConditionInputs(selectedTraining());
                renderConditions();
                evaluate();
                var first = condBox.querySelector("input,select");
                if (first) first.focus();
                return;
            }
            var u = e.target.closest("[data-use]");
            if (u) {
                form.elements.variant.value = u.getAttribute("data-use");
                evaluate();
            }
        });
        submitBtn.addEventListener("click", submit);

        function setBusy(on) {
            busy = on;
            modal.setBusy(on);
            submitBtn.disabled = on;
            submitBtn.textContent = on ? "Añadiendo…" : "Añadir";
            Array.prototype.forEach.call(form.elements, function (el) { el.disabled = on; });
        }

        function submit() {
            if (busy) return; // doble clic: la operación en curso ya está guardando
            var minutes = Math.round(Number(form.elements.minutes.value));
            if (!minutes || minutes < 1 || minutes > 240) {
                showError("Indicá una duración entre 1 y 240 minutos.");
                form.elements.minutes.focus();
                return;
            }
            showError("");
            var r = evaluate();
            var v = variant();
            var block = buildBlock(it, {
                variantKey: v ? v.key : null,
                minutes: minutes,
                notes: form.elements.notes.value.trim(),
                blockType: form.elements.blockType.value,
                carga: physical ? readLoad(form) : undefined,
                age: physical && form.elements.cargaEdad ? form.elements.cargaEdad.value : ""
            });
            var c = conditions();
            var payload = {
                opId: opId,
                block: block,
                exerciseKey: it.key,
                incompatibilities: r.issues.filter(function (i) { return !i.soft; }).map(function (i) { return i.text; })
            };
            var condPayload = {
                jugadores: c.players === "" ? null : Number(c.players),
                espacio: c.court || null,
                aros: c.hoops === "" ? null : Number(c.hoops),
                materiales: c.materials
            };
            var t = selectedTraining();
            if (t && form.elements.section && !overlay.querySelector(".exl-section").hidden) {
                payload.sectionId = form.elements.section.value;
                var secSel = (t.secciones || []).filter(function (s) { return String(s.id) === String(payload.sectionId); })[0];
                if (secSel && secSel.tipo) block.tipo_bloque = secSel.tipo;
            }
            if (t) {
                payload.trainingId = t.id;
                if (editingConditions) { payload.updateConditions = true; payload.conditions = condPayload; }
            } else {
                payload.newTraining = { nombre: form.elements.nombre.value.trim() || ex.name, fecha: form.elements.fecha.value || "", categoria: form.elements.categoria.value };
                if (editingConditions) payload.conditions = condPayload;
            }
            setBusy(true);
            Promise.resolve()
                .then(function () { return host.addBlock(payload); })
                .then(function (res) {
                    res = res || {};
                    setBusy(false);
                    if (!res.ok) {
                        // La configuración elegida se conserva para reintentar.
                        showError((res.error || "No se pudo añadir el ejercicio.") + " Tu selección sigue acá: podés reintentar.");
                        return;
                    }
                    showDone(res, payload, block);
                }, function (err) {
                    setBusy(false);
                    showError("No se pudo añadir el ejercicio (" + ((err && err.message) || "error inesperado") + "). Tu selección sigue acá: podés reintentar.");
                });
        }

        function syncNote(sync, error) {
            if (sync === "remote") return '<p class="exl-sync exl-sync--ok">Guardado en tu cuenta: lo vas a ver en tus otros dispositivos.</p>';
            if (sync === "local") return '<p class="exl-sync">Guardado en este dispositivo (sin sesión iniciada, no se sincroniza con una cuenta).</p>';
            if (sync === "offline") return '<p class="exl-sync exl-sync--warn">Guardado en este dispositivo. Estás sin conexión: se sincroniza con tu cuenta cuando vuelva la conexión.</p>';
            return '<div class="exl-sync exl-sync--warn" role="alert"><p>Quedó guardado en este dispositivo, pero <strong>no se pudo sincronizar con tu cuenta</strong>' + (error ? " (" + esc(error) + ")" : "") + ". Hasta que se sincronice no lo vas a ver en otros dispositivos.</p>" +
                '<button type="button" class="tb-btn tb-btn--small" data-retry-sync>Reintentar sincronización</button></div>';
        }

        function showDone(res, payload, block) {
            var t = (host.getTrainings() || []).filter(function (x) { return String(x.id) === String(res.trainingId); })[0];
            var title = res.sync === "error" ? "Añadido, falta sincronizar" : res.duplicate ? "Ya estaba añadido" : "Ejercicio añadido";
            overlay.querySelector(".tb-modal-title").textContent = title;
            // Mismo tamaño que el formulario: los botones no saltan de lugar debajo del cursor.
            modal.card.style.minHeight = modal.card.getBoundingClientRect().height + "px";
            modal.body.innerHTML =
                '<div class="exl-done">' +
                '<p class="exl-okmsg">«' + esc(block.titulo) + "» quedó en <strong>" + esc(t ? t.nombre || "el entrenamiento" : "el entrenamiento") + "</strong>" +
                (block.academy_ref.variant_label ? " · " + esc(block.academy_ref.variant_label) : "") + " · " + esc(block.duracion_minutos) + " min.</p>" +
                (t ? '<p class="ac-muted">Duración total de la sesión: ' + totalMinutes(t.bloques) + " min · " + (t.bloques || []).length + " bloques.</p>" : "") +
                '<div class="exl-sync-slot">' + syncNote(res.sync, res.error) + "</div>" +
                "</div>";
            modal.footer.innerHTML =
                '<button type="button" class="tb-btn" data-again>Añadir otra vez</button>' +
                '<button type="button" class="tb-btn" data-modal-close>Seguir acá</button>' +
                '<button type="button" class="tb-btn tb-btn--accent" data-go>Abrir el entrenamiento</button>';
            modal.footer.querySelector("[data-go]").addEventListener("click", function () {
                modal.close("done");
                host.openTraining(res.trainingId, res.blockId);
            });
            modal.footer.querySelector("[data-again]").addEventListener("click", function () {
                // Repetir a propósito: es una operación nueva (otro bloque).
                modal.close("again");
                openAddModal(it, host, { variantKey: payload.block.academy_ref.variant_key, trainingId: res.trainingId });
            });
            modal.body.addEventListener("click", function (e) {
                var rb = e.target.closest("[data-retry-sync]");
                if (!rb || !host.retrySync) return;
                rb.disabled = true;
                rb.textContent = "Sincronizando…";
                Promise.resolve(host.retrySync()).then(function (r) {
                    modal.body.querySelector(".exl-sync-slot").innerHTML = syncNote((r && r.sync) || "error", r && r.error);
                }, function (err) {
                    modal.body.querySelector(".exl-sync-slot").innerHTML = syncNote("error", err && err.message);
                });
            });
            // El segundo clic de un doble clic no debe caer en el botón nuevo que quedó en el mismo lugar.
            var fresh = modal.footer.querySelectorAll("button");
            Array.prototype.forEach.call(fresh, function (bt) { bt.disabled = true; });
            setTimeout(function () {
                Array.prototype.forEach.call(fresh, function (bt) { bt.disabled = false; });
                var go = modal.footer.querySelector("[data-go]");
                if (go && modal.isOpen()) go.focus();
            }, 450);
        }

        var active = opts.trainingId != null ? opts.trainingId : (host.activeTrainingId ? host.activeTrainingId() : null);
        if (active != null && trainings.some(function (t) { return String(t.id) === String(active); })) form.elements.training.value = String(active);
        else if (trainings.length) form.elements.training.value = String(trainings[0].id);
        else form.elements.training.value = "__new";
        if (opts.variantKey && variantByKey(ex, opts.variantKey)) form.elements.variant.value = opts.variantKey;
        writeConditionInputs(selectedTraining());
        renderConditions();
        evaluate();
        return modal;
    }

    return {
        COURT_LABEL: COURT_LABEL,
        BLOCK_TYPES: BLOCK_TYPES,
        STAGES: STAGES,
        TASK_TYPES: TASK_TYPES,
        stageLabel: stageLabel,
        taskTypeLabel: taskTypeLabel,
        hasOpposition: hasOpposition,
        VISUAL_LEVELS: VISUAL_LEVELS,
        exerciseKey: exerciseKey,
        parseKey: parseKey,
        routeFor: routeFor,
        keyFromRoute: keyFromRoute,
        collect: collect,
        find: find,
        variantList: variantList,
        variantByKey: variantByKey,
        visualLevel: visualLevel,
        provenance: provenance,
        inventory: inventory,
        requirements: requirements,
        filterList: filterList,
        facetValues: facetValues,
        checkCompatibility: checkCompatibility,
        conditionsOf: conditionsOf,
        hasConditions: hasConditions,
        describeConditions: describeConditions,
        totalMinutes: totalMinutes,
        buildBlock: buildBlock,
        applyAddBlock: applyAddBlock,
        renderLibrary: renderLibrary,
        isPhysical: isPhysical,
        cleanLoad: cleanLoad,
        LOAD_INPUTS: LOAD_INPUTS,
        /** Filtros iniciales de la biblioteca (por ejemplo, abrirla en «Solo guardados» desde Training Lab). */
        setLibraryFilters: function (f) { state.filters = Object.assign({}, f || {}); state.returning = false; },
        openAddModal: openAddModal,
        conceptsOf: conceptsOf,
        areasOf: areasOf,
        subareasOf: subareasOf,
        subareaLabel: subareaLabel,
        subareaOptionsHtml: subareaOptionsHtml,
        syncSubareaSelect: syncSubareaSelect,
        thumbImg: thumbImg,
        lazyThumbs: lazyThumbs,
        activeStripHtml: activeStripHtml,
        mountActiveStrip: mountActiveStrip,
        ACTIVE_EVENT: ACTIVE_EVENT,
        plain: plain
    };
});
