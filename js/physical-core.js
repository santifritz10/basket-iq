/*
 * Basket Lab · Preparación física · núcleo (window.BasketPhysical, también requerible desde Node)
 *
 * Mismo modelo que la biblioteca técnica: cada ejercicio vive una sola vez dentro de un "artículo"
 * de biblioteca (uno por categoría) y se identifica con la clave estable "<artículo>:<ejercicio>".
 * Así sirven sin cambios la ficha individual, «Añadir al entrenamiento», Training Lab, la descarga
 * y el modo cancha (BasketExercises.find / buildBlock / applyAddBlock).
 *
 * Diferencias con la biblioteca técnica (todas aditivas):
 * - Los artículos tienen `domain: "fisica"` y `physCategory`. Viven en su propio registro (no en
 *   BasketAcademy) para no mezclarse con Fundamentos ni con el laboratorio táctico.
 * - El ejercicio suma `ex.physical`: capacidades, modalidad, materiales, edades, dosificación general,
 *   cargas por categoría de edad, seguridad y video de referencia.
 * - meta.phys guarda lo mismo en formato filtrable (ids).
 *
 * Materiales: solo los que tiene el club (conos comunes, conos tortuga, pelotas de tenis, dos
 * escaleritas y dos vallas). Un ejercicio sin materiales tiene la lista vacía.
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketPhysical = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    var CATEGORIES = [
        { id: "activacion", name: "Activación", short: "Activación", color: "#f5c542", blockType: "calentamiento", section: ["activacion", "activación"],
            desc: "Activar el organismo y la atención: coordinación, movilidad dinámica, glúteos, core y juegos que encienden la práctica." },
        { id: "entrada-calor", name: "Entrada en calor", short: "Entrada en calor", color: "#ff8b2b", blockType: "calentamiento", section: ["entrada en calor", "calentamiento", "calor"],
            desc: "Preparar músculos, articulaciones y los movimientos propios del básquet: movilidad, carrera progresiva y desplazamientos." },
        { id: "propiocepcion", name: "Propiocepción y estabilidad", short: "Propiocepción", color: "#34c38f", blockType: "fisico", section: ["propiocep", "estabilidad", "equilibrio"],
            desc: "Equilibrio, control corporal, estabilidad de tobillo y rodilla y aterrizajes seguros." },
        { id: "fuerza", name: "Fuerza", short: "Fuerza", color: "#ff5d6c", blockType: "fisico", section: ["fuerza"],
            desc: "Fuerza general y específica con el propio peso y el compañero: tren inferior, superior, core, unilateral, isométrica y potencia." },
        { id: "velocidad", name: "Velocidad y agilidad", short: "Velocidad", color: "#4f8cff", blockType: "fisico", section: ["velocidad", "agilidad", "reaccion", "reacción"],
            desc: "Aceleración, reacción a estímulos, cambios de dirección, frenadas y desplazamientos defensivos." },
        { id: "evaluacion", name: "Evaluaciones y tests", short: "Tests", color: "#a78bfa", blockType: "fisico", section: ["evaluaci", "test"],
            desc: "Tests de campo para medir y seguir la evolución: Yo-Yo test, velocidad, agilidad, fuerza y equilibrio, con registro de resultados." }
    ];

    /** Subcategorías de fuerza (un ejercicio puede estar en varias). */
    var STRENGTH_SUBS = [
        ["tren-inferior", "Tren inferior"],
        ["tren-superior", "Tren superior"],
        ["core", "Zona media (core)"],
        ["general", "Fuerza general"],
        ["unilateral", "Fuerza unilateral"],
        ["isometrica", "Fuerza isométrica"],
        ["dinamica", "Fuerza dinámica"],
        ["explosiva", "Fuerza explosiva y potencia"]
    ];

    var CAPACITIES = [
        ["fuerza", "Fuerza"],
        ["resistencia", "Resistencia"],
        ["velocidad", "Velocidad"],
        ["potencia", "Potencia"],
        ["agilidad", "Agilidad"],
        ["coordinacion", "Coordinación"],
        ["equilibrio", "Equilibrio"],
        ["movilidad", "Movilidad"],
        ["estabilidad", "Estabilidad"],
        ["reaccion", "Reacción"]
    ];

    var MODALITIES = [["individual", "Individual"], ["parejas", "Parejas"], ["grupal", "Grupal"]];

    /** Materiales del club. `filter` agrupa conos comunes y tortuga en «Conos». */
    var MATERIALS = [
        ["conos", "Conos", "conos"],
        ["tortugas", "Conos tortuga", "conos"],
        ["pelotas", "Pelotas de tenis", "pelotas"],
        ["escaleritas", "Escaleritas", "escaleritas"],
        ["vallas", "Vallas", "vallas"]
    ];
    var MATERIAL_FILTERS = [["sin", "Sin materiales"], ["conos", "Conos"], ["pelotas", "Pelotas de tenis"], ["escaleritas", "Escaleritas"], ["vallas", "Vallas"]];

    var AGES = ["U9", "U11", "U13", "U15", "U17", "Mayores"];
    var LEVELS = ["Inicial", "Intermedio", "Avanzado"];
    var INTENSITIES = ["Baja", "Moderada", "Alta", "Máxima"];

    function labelOf(list, id) { var f = list.filter(function (x) { return x[0] === id; })[0]; return f ? f[1] : id; }
    function category(id) { return CATEGORIES.filter(function (c) { return c.id === id; })[0] || null; }
    function categoryName(id) { var c = category(id); return c ? c.name : id; }
    function capacityLabel(id) { return labelOf(CAPACITIES, id); }
    function modalityLabel(id) { return labelOf(MODALITIES, id); }
    function materialLabel(id) { return labelOf(MATERIALS, id); }
    function subLabel(id) { return labelOf(STRENGTH_SUBS, id); }
    function asList(v) { return Array.isArray(v) ? v : v == null || v === "" ? [] : [v]; }

    function ageRange(ages) {
        var a = AGES.filter(function (x) { return ages.indexOf(x) >= 0; });
        if (!a.length) return "";
        if (a.length === 1) return a[0];
        // Contiguas: "U11 a Mayores"; si hay huecos, la lista.
        var i0 = AGES.indexOf(a[0]);
        var contiguous = a.every(function (x, i) { return AGES.indexOf(x) === i0 + i; });
        return contiguous ? a[0] + " a " + a[a.length - 1] : a.join(", ");
    }

    function parseAges(v) {
        var list = Array.isArray(v) ? v : String(v || "").split(/[\s,]+/);
        return list.filter(function (x) { return AGES.indexOf(x) >= 0; });
    }

    /*
     * Definición compacta → ejercicio con la forma que entiende BasketExercises.
     * c = { id, name, short, cat, subs, caps, mode, equip, ages, level, min, max, minutes, court,
     *       players, organization, development, objective, secondary,
     *       dose: { t, r, s, rec, i }, loads: [{ a: "U9 U11", t, r, s, rec, i, n }],
     *       technique, errors, corrections, variants, progressions, regressions, safety,
     *       board: { id, title, intro, spec } | null, noBoard: "por qué alcanza con la ficha", video: id }
     */
    function exercise(c, cat) {
        var catDef = category(cat) || { name: cat, blockType: "fisico" };
        var equip = (c.equip || []).slice();
        var ages = parseAges(c.ages);
        var court = c.court || "half";
        var dose = c.dose || {};
        var loads = (c.loads || []).map(function (l) {
            return { ages: parseAges(l.a), t: l.t || "", r: l.r || "", s: l.s || "", rec: l.rec || "", i: l.i || "", n: l.n || "" };
        });
        var matLabels = equip.map(materialLabel);
        var ex = {
            id: c.id,
            name: c.name,
            works: (c.caps || []).map(capacityLabel),
            meta: {
                fundamento: catDef.name,
                fundamentos: [],
                objetivo: c.short,
                categories: ages,
                level: c.level,
                minPlayers: c.min,
                maxPlayers: c.max || null,
                minutes: c.minutes,
                court: court,
                hoops: 0,
                materials: matLabels,
                optionalMaterials: [],
                blockType: catDef.blockType || "fisico",
                opposition: false,
                phys: {
                    category: cat,
                    subs: (c.subs || []).slice(),
                    caps: (c.caps || []).slice(),
                    mode: c.mode,
                    equip: equip,
                    ages: ages,
                    video: !!c.video
                }
            },
            kind: "method",
            board: c.board ? c.board.id : null,
            objective: c.objective,
            secondary: c.secondary || [],
            category: ageRange(ages),
            level: c.level,
            players: c.players,
            playersShort: c.min === c.max ? c.min + (c.min === 1 ? " jugador" : " jugadores") : c.max ? c.min + " a " + c.max + " jugadores" : "Desde " + c.min + (c.min === 1 ? " jugador" : " jugadores"),
            duration: c.minutes[0] + (c.minutes[1] && c.minutes[1] !== c.minutes[0] ? " a " + c.minutes[1] : "") + " minutos",
            space: c.space || (court === "full" ? "Cancha completa" : "Media cancha o un sector de la cancha"),
            hoops: "No necesita aro",
            materials: equip.length ? c.materialsText || matLabels.join(", ") : "Sin materiales: peso corporal" + (c.mode === "parejas" ? " y un compañero" : "") + ".",
            organization: c.organization,
            development: c.development,
            rules: c.rules || [],
            cues: c.technique,
            errors: c.errors,
            corrections: c.corrections || [],
            variants: c.variants,
            progressions: c.progressions,
            regressions: c.regressions,
            evaluation: c.evaluation || [],
            basis: c.basis || "Propuesta de Basket Lab.",
            refs: (c.refs || []).slice(),
            physical: {
                category: cat,
                subs: (c.subs || []).slice(),
                capacities: (c.caps || []).slice(),
                mode: c.mode,
                equip: equip,
                ages: ages,
                dose: { t: dose.t || "", r: dose.r || "", s: dose.s || "", rec: dose.rec || "", i: dose.i || "" },
                loads: loads,
                safety: c.safety || "",
                noBoard: c.noBoard || "",
                video: c.video || null,
                test: c.test || null
            }
        };
        if (c.variantBoards) ex.variantBoards = c.variantBoards;
        return ex;
    }

    /** Artículo de biblioteca de una categoría. */
    function library(o) {
        var defs = o.defs;
        var boards = defs.filter(function (c) { return c.board; }).map(function (c) {
            return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec };
        });
        (o.extraBoards || []).forEach(function (b) { boards.push(b); });
        var exercises = defs.map(function (c) { return exercise(c, o.category); });
        var cat = category(o.category);
        return {
            id: o.id,
            domain: "fisica",
            physCategory: o.category,
            title: "Preparación física · " + (cat ? cat.name : o.category),
            subtitle: o.subtitle || (cat ? cat.desc : ""),
            crumbs: "Basket Lab · Preparación física · " + (cat ? cat.name : o.category),
            sectionLabel: "Preparación física",
            playCategory: "Preparación física",
            meta: [cat ? cat.name : o.category, exercises.length + " ejercicios", boards.length + " pizarras"],
            updated: o.updated,
            tabs: {},
            boards: boards,
            exercises: exercises,
            sources: (o.sources || []).slice()
        };
    }

    // ------------------------------------------------------------------
    // Registro propio (no se mezcla con BasketAcademy)
    // ------------------------------------------------------------------
    var registry = {};
    var order = [];
    /** Recibe el artículo o una función que lo arma (los archivos de contenido cargados antes que este). */
    function register(article) {
        if (typeof article === "function") article = article(api);
        if (!article || !article.id) return;
        if (!registry[article.id]) order.push(article.id);
        registry[article.id] = article;
        listCache = null;
    }
    var listCache = null;
    /** Artículos en el orden de las categorías (la misma referencia mientras no cambie, para las cachés). */
    function list() {
        if (listCache) return listCache;
        var catOrder = CATEGORIES.map(function (c) { return c.id; });
        listCache = order.map(function (id) { return registry[id]; }).sort(function (a, b) {
            return catOrder.indexOf(a.physCategory) - catOrder.indexOf(b.physCategory);
        });
        return listCache;
    }
    function get(id) { return registry[id] || null; }

    function isPhysical(it) { return !!(it && it.article && it.article.domain === "fisica"); }
    function isPhysicalArticle(a) { return !!(a && a.domain === "fisica"); }

    function collect(articles) {
        var out = [];
        (articles || list()).forEach(function (a) {
            if (!isPhysicalArticle(a)) return;
            (a.exercises || []).forEach(function (ex) {
                if (ex.meta) out.push({ key: a.id + ":" + ex.id, ex: ex, article: a });
            });
        });
        return out;
    }

    // ------------------------------------------------------------------
    // Filtros (funciones puras, combinables)
    // ------------------------------------------------------------------
    function norm(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    }

    /** ¿El ejercicio usa ese material (o, con "sin", no usa ninguno)? */
    function usesMaterial(ph, id) {
        if (!id) return true;
        if (id === "sin") return !ph.equip.length;
        return ph.equip.some(function (e) {
            var m = MATERIALS.filter(function (x) { return x[0] === e; })[0];
            return m && m[2] === id;
        });
    }

    function haystack(it) {
        var ex = it.ex;
        var ph = ex.physical || {};
        return norm([ex.name, ex.objective, ex.meta.objetivo, categoryName(ph.category), (ph.subs || []).map(subLabel).join(" "),
            (ph.capacities || []).map(capacityLabel).join(" "), modalityLabel(ph.mode), (ph.equip || []).map(materialLabel).join(" "),
            asList(ex.cues).join(" ")].join(" "));
    }

    /*
     * f = { q, categoria, sub, capacidad, modalidad, material, nivel, edad, jugadores, duracion,
     *       pizarra (bool), video (bool), favoritos (bool), favSet }
     */
    function filter(items, f) {
        f = f || {};
        var q = norm(f.q);
        var words = q ? q.split(/\s+/) : [];
        return items.filter(function (it) {
            var ex = it.ex;
            var ph = ex.physical || {};
            var m = ex.meta;
            if (f.categoria && ph.category !== f.categoria) return false;
            if (f.sub && (ph.subs || []).indexOf(f.sub) < 0) return false;
            if (f.capacidad && (ph.capacities || []).indexOf(f.capacidad) < 0) return false;
            if (f.modalidad && ph.mode !== f.modalidad) return false;
            if (f.material && !usesMaterial(ph, f.material)) return false;
            if (f.nivel && m.level !== f.nivel) return false;
            if (f.edad && (ph.ages || []).indexOf(f.edad) < 0) return false;
            if (f.jugadores && Number(f.jugadores) < (m.minPlayers || 1)) return false;
            if (f.duracion && (m.minutes || [0])[0] > Number(f.duracion)) return false;
            if (f.pizarra && !ex.board) return false;
            if (f.video && !ph.video) return false;
            if (f.favoritos && !(f.favSet && f.favSet[it.key])) return false;
            if (words.length) {
                var hay = haystack(it);
                if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return false;
            }
            return true;
        });
    }

    function counts(items) {
        var out = { categoria: {}, total: items.length, sinMateriales: 0, conPizarra: 0, conVideo: 0, modalidad: {} };
        items.forEach(function (it) {
            var ph = it.ex.physical || {};
            out.categoria[ph.category] = (out.categoria[ph.category] || 0) + 1;
            out.modalidad[ph.mode] = (out.modalidad[ph.mode] || 0) + 1;
            if (!(ph.equip || []).length) out.sinMateriales++;
            if (it.ex.board) out.conPizarra++;
            if (ph.video) out.conVideo++;
        });
        return out;
    }

    // ------------------------------------------------------------------
    // Carga de trabajo (dosificación) del bloque del entrenamiento
    // ------------------------------------------------------------------
    var LOAD_FIELDS = [["t", "Tiempo de trabajo"], ["r", "Repeticiones"], ["s", "Series"], ["rec", "Recuperación"], ["i", "Intensidad"]];

    /** Carga sugerida para una categoría de edad (la de su grupo de edad, o la general). */
    function loadFor(ex, age) {
        var ph = ex && ex.physical;
        if (!ph) return null;
        var row = age ? (ph.loads || []).filter(function (l) { return l.ages.indexOf(age) >= 0; })[0] : null;
        var base = ph.dose || {};
        var src = row || base;
        return { t: src.t || "", r: src.r || "", s: src.s || "", rec: src.rec || "", i: src.i || "", n: row ? row.n || "" : "", age: row ? age : "" };
    }

    /** Texto breve de una carga: "3 × 10 · rec. 60 s · Moderada". */
    function loadSummary(c) {
        if (!c) return "";
        var parts = [];
        // Series numéricas ("3", "2 a 3") se combinan con las repeticiones: "3 × 10". Si no, van tal cual.
        var num = /^\d+( a \d+)?$/.test(String(c.s || "").trim());
        if (num && c.r) parts.push(c.s + " × " + c.r);
        else {
            if (c.s) parts.push(num ? c.s + " series" : c.s);
            if (c.r) parts.push(c.r);
        }
        if (c.t) parts.push(c.t);
        if (c.rec) parts.push("rec. " + c.rec);
        if (c.i) parts.push(c.i);
        return parts.join(" · ");
    }

    function loadLines(c) {
        if (!c) return [];
        return LOAD_FIELDS.filter(function (f) { return String(c[f[0]] || "").trim(); }).map(function (f) { return f[1] + ": " + String(c[f[0]]).trim(); });
    }

    /** Bloque de Training Lab al que va un ejercicio físico por defecto (por nombre del bloque). */
    function sectionFor(sections, catId) {
        var cat = category(catId);
        if (!cat || !Array.isArray(sections)) return null;
        var hit = sections.filter(function (s) {
            var n = norm(s.nombre);
            return cat.section.some(function (k) { return n.indexOf(norm(k)) >= 0; });
        })[0];
        if (hit) return hit;
        if (cat.blockType === "fisico") hit = sections.filter(function (s) { return s.tipo === "fisico" || /fisic/.test(norm(s.nombre)); })[0];
        return hit || null;
    }

    // ------------------------------------------------------------------
    // Material para las pizarras (metros sobre media cancha girada, como BasketDrillTemplates)
    // ------------------------------------------------------------------
    var COLORS = { naranja: "#f97316", verde: "#22c55e", azul: "#3b82f6", amarillo: "#eab308", rojo: "#ef4444", blanco: "#f8fafc" };
    var gear = {
        COLORS: COLORS,
        ladder: function (x, y, len, axis) { return { kind: "ladder", x: x, y: y, len: len || 4, axis: axis === "y" ? "y" : "x" }; },
        hurdle: function (x, y, axis) { return { kind: "hurdle", x: x, y: y, axis: axis === "x" ? "x" : "y" }; },
        marker: function (x, y, color) { return { kind: "marker", x: x, y: y, color: COLORS[color] || color || COLORS.naranja }; },
        tball: function (x, y) { return { kind: "tball", x: x, y: y }; }
    };

    var api = {
        gear: gear,
        CATEGORIES: CATEGORIES,
        STRENGTH_SUBS: STRENGTH_SUBS,
        CAPACITIES: CAPACITIES,
        MODALITIES: MODALITIES,
        MATERIALS: MATERIALS,
        MATERIAL_FILTERS: MATERIAL_FILTERS,
        AGES: AGES,
        LEVELS: LEVELS,
        INTENSITIES: INTENSITIES,
        LOAD_FIELDS: LOAD_FIELDS,
        category: category,
        categoryName: categoryName,
        capacityLabel: capacityLabel,
        modalityLabel: modalityLabel,
        materialLabel: materialLabel,
        subLabel: subLabel,
        ageRange: ageRange,
        exercise: exercise,
        library: library,
        register: register,
        list: list,
        get: get,
        collect: collect,
        isPhysical: isPhysical,
        isPhysicalArticle: isPhysicalArticle,
        usesMaterial: usesMaterial,
        filter: filter,
        counts: counts,
        loadFor: loadFor,
        loadSummary: loadSummary,
        loadLines: loadLines,
        sectionFor: sectionFor
    };
    if (root && Array.isArray(root.BasketPhysicalQueue)) {
        root.BasketPhysicalQueue.forEach(register);
        root.BasketPhysicalQueue = [];
    }
    return api;
});
