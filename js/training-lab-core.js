/*
 * Basket Lab · Training Lab — modelo y reglas del planificador (window.BasketTrainingLabCore)
 *
 * Funciones puras (sin DOM) que se prueban desde Node: tests/training-lab.test.mjs.
 *
 * El entrenamiento sigue siendo el mismo registro de siempre, guardado en el blob
 * user_app_data "trainings" (un array por usuario). Training Lab solo AGREGA campos:
 *
 *   entrenamiento = {
 *     id, nombre, fecha, categoria, ciclo_id, notas_generales, condiciones, bloques[],   ← existentes
 *     created_at, updated_at,                                                             ← existentes
 *     estado?        "borrador" | "preparado" | "en_curso" | "realizado" | "cancelado"   (sin estado = registro anterior)
 *     hora?, lugar?, duracion_objetivo?,
 *     objetivos?     { principal, secundarios[], contenidos[], reforzar[] },
 *     contexto?      { nivel, momento, trabajado, necesidades },
 *     condiciones    + balones?, conos?, otros?, restricciones?   (jugadores/espacio/aros/materiales ya existían)
 *     secciones?     [{ id, nombre, color, tipo, colapsada }]     ← los "bloques" metodológicos del entrenador
 *     archivado_at?, deleted?/deleted_at?                          ← archivo y borrado sincronizable
 *   }
 *
 * Los elementos de `bloques[]` siguen siendo las actividades (ejercicio de la Academia, actividad
 * propia o pausa). Cada uno suma `seccion_id`. `orden` se mantiene como orden GLOBAL de ejecución
 * (sección por sección), así el PDF, el dashboard y Jugadores Lab, que ordenan por `orden`,
 * ven exactamente lo mismo que el editor.
 *
 * Un entrenamiento anterior sin `secciones` se adapta al vuelo (normalize): cada tramo seguido de
 * actividades del mismo tipo se muestra como una sección. No se escribe nada hasta que el
 * entrenador guarda un cambio.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketTrainingLabCore = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var STATUSES = [
        ["borrador", "Borrador"],
        ["preparado", "Preparado"],
        ["en_curso", "En curso"],
        ["realizado", "Realizado"],
        ["cancelado", "Cancelado"]
    ];

    /** Paleta de secciones: cada color tiene nombre (el color nunca es la única señal). */
    var COLORS = [
        ["naranja", "#ff8b2b"],
        ["azul", "#4f8cff"],
        ["verde", "#34c38f"],
        ["violeta", "#a678ff"],
        ["amarillo", "#f5c542"],
        ["rojo", "#ff5d6c"],
        ["celeste", "#38c6e8"],
        ["gris", "#8a97b1"]
    ];

    /** Bloques orientativos. `tipo` enlaza con los tipos anteriores (tipo_bloque) para el PDF y los filtros. */
    var SECTION_PRESETS = [
        { nombre: "Activación", tipo: "calentamiento", color: "amarillo" },
        { nombre: "Desarrollo técnico", tipo: "fundamentos", color: "naranja" },
        { nombre: "Aplicación técnica", tipo: "ejercicio", color: "celeste" },
        { nombre: "Desarrollo táctico", tipo: "tactica", color: "azul" },
        { nombre: "Juego reducido", tipo: "juego", color: "verde" },
        { nombre: "Juego global", tipo: "juego", color: "violeta" },
        { nombre: "Preparación física", tipo: "fisico", color: "rojo" },
        { nombre: "Entrada en calor", tipo: "calentamiento", color: "naranja" },
        { nombre: "Propiocepción y estabilidad", tipo: "fisico", color: "verde" },
        { nombre: "Fuerza", tipo: "fisico", color: "rojo" },
        { nombre: "Velocidad y agilidad", tipo: "fisico", color: "azul" },
        { nombre: "Evaluación física", tipo: "fisico", color: "violeta" },
        { nombre: "Vuelta a la calma", tipo: "vuelta_calma", color: "gris" }
    ];

    /** Estructuras iniciales: ninguna se impone, el entrenador elige o empieza vacío. */
    var STRUCTURES = [
        { id: "clasica", label: "Activación · Parte principal · Vuelta a la calma", sections: [["Activación", "calentamiento", "amarillo"], ["Parte principal", "ejercicio", "naranja"], ["Vuelta a la calma", "vuelta_calma", "gris"]] },
        { id: "tecnico-tactica", label: "Activación · Técnica · Táctica · Juego · Cierre", sections: [["Activación", "calentamiento", "amarillo"], ["Desarrollo técnico", "fundamentos", "naranja"], ["Desarrollo táctico", "tactica", "azul"], ["Juego", "juego", "verde"], ["Vuelta a la calma", "vuelta_calma", "gris"]] },
        { id: "juego", label: "Activación · Juego reducido · Juego global · Cierre", sections: [["Activación", "calentamiento", "amarillo"], ["Juego reducido", "juego", "verde"], ["Juego global", "juego", "violeta"], ["Cierre", "vuelta_calma", "gris"]] },
        { id: "completa-fisica", label: "Sesión completa: preparación física + técnica + juego", sections: [["Activación", "calentamiento", "amarillo"], ["Entrada en calor", "calentamiento", "naranja"], ["Propiocepción y estabilidad", "fisico", "verde"], ["Fuerza", "fisico", "rojo"], ["Técnica individual", "fundamentos", "celeste"], ["Velocidad y agilidad", "fisico", "azul"], ["Juego reducido", "juego", "violeta"], ["Vuelta a la calma", "vuelta_calma", "gris"]] },
        { id: "vacia", label: "Empezar sin bloques", sections: [] }
    ];

    var LEGACY_TYPE_LABEL = {
        calentamiento: "Calentamiento",
        fundamentos: "Fundamentos",
        tiro: "Tiro",
        ejercicio: "Ejercicio",
        tactica: "Táctica",
        juego: "Juego",
        vuelta_calma: "Vuelta a la calma",
        notas: "Notas",
        tecnica: "Técnica",
        pausa: "Pausa",
        fisico: "Preparación física"
    };
    var LEGACY_TYPE_COLOR = { calentamiento: "amarillo", fundamentos: "naranja", tiro: "naranja", tecnica: "naranja", ejercicio: "celeste", tactica: "azul", juego: "verde", vuelta_calma: "gris", notas: "gris", pausa: "gris", fisico: "rojo" };

    function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
    function asList(v) { return Array.isArray(v) ? v : v == null || v === "" ? [] : [v]; }
    function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

    var uidSeq = 0;
    function uid(prefix) {
        uidSeq = (uidSeq + 1) % 1e6;
        return (prefix || "id") + "_" + Date.now().toString(36) + uidSeq.toString(36) + Math.random().toString(36).slice(2, 6);
    }

    /** Ids de las actividades: los anteriores son números (Date.now() + Math.random()); se siguen usando números. */
    function newItemId(existing) {
        var id = Date.now() + Math.random();
        var used = {};
        (existing || []).forEach(function (b) { used[String(b.id)] = true; });
        while (used[String(id)]) id += Math.random();
        return id;
    }

    function colorHex(name) {
        var c = COLORS.filter(function (x) { return x[0] === name; })[0];
        return c ? c[1] : (/^#[0-9a-f]{6}$/i.test(String(name || "")) ? name : COLORS[0][1]);
    }
    function colorName(name) {
        var c = COLORS.filter(function (x) { return x[0] === name; })[0];
        return c ? c[0] : "naranja";
    }

    function statusLabel(id) {
        var s = STATUSES.filter(function (x) { return x[0] === id; })[0];
        return s ? s[1] : "Sin estado";
    }

    function isPause(item) { return !!item && (item.tipo_bloque === "pausa" || item.procedencia === "pausa"); }
    function isDeleted(t) { return !!(t && (t.deleted || t.deleted_at)); }
    function isArchived(t) { return !!(t && t.archivado_at); }

    // ------------------------------------------------------------------
    // Adaptador: registro anterior o nuevo → vista con secciones
    // ------------------------------------------------------------------
    function sortedItems(list) {
        return (Array.isArray(list) ? list : []).filter(Boolean).map(function (b, i) { return { b: b, i: i }; })
            .sort(function (a, c) { return (num(a.b.orden) - num(c.b.orden)) || (a.i - c.i); })
            .map(function (x) { return x.b; });
    }

    /** Secciones derivadas de un registro anterior: un tramo seguido del mismo tipo = una sección. */
    function deriveSections(items) {
        var out = [];
        var last = null;
        items.forEach(function (b) {
            var tipo = b.tipo_bloque || "ejercicio";
            if (!last || last.tipo !== tipo) {
                last = { id: "sec_legacy_" + out.length, nombre: LEGACY_TYPE_LABEL[tipo] || tipo, tipo: tipo, color: LEGACY_TYPE_COLOR[tipo] || "naranja", colapsada: false, origen: "anterior" };
                out.push(last);
            }
            b.seccion_id = last.id;
        });
        return out;
    }

    /*
     * normalize(training) → copia con `secciones` y cada actividad con `seccion_id`.
     * - No muta el original.
     * - Actividades con una sección que ya no existe (o sin sección, por ejemplo añadidas desde la
     *   Academia por un dispositivo con la versión anterior) van a la sección del mismo tipo o a la última.
     */
    function normalize(training) {
        var t = clone(training) || {};
        var items = sortedItems(t.bloques);
        var sections = Array.isArray(t.secciones) ? t.secciones.filter(function (s) { return s && s.id != null; }) : null;
        if (!sections || !sections.length) {
            if (sections && !sections.length && !items.length) {
                t.secciones = [];
            } else {
                t.secciones = deriveSections(items);
            }
        } else {
            var ids = {};
            sections.forEach(function (s) {
                s.id = String(s.id);
                s.nombre = String(s.nombre || "Bloque");
                s.color = colorName(s.color);
                ids[s.id] = s;
            });
            items.forEach(function (b) {
                if (b.seccion_id != null && ids[String(b.seccion_id)]) { b.seccion_id = String(b.seccion_id); return; }
                var byType = sections.filter(function (s) { return s.tipo && s.tipo === b.tipo_bloque; })[0];
                b.seccion_id = (byType || sections[sections.length - 1]).id;
            });
            t.secciones = sections;
        }
        t.bloques = items;
        return flatten(t);
    }

    /** Reordena `bloques` sección por sección y reescribe `orden` (orden global de ejecución). */
    function flatten(t) {
        var bySec = {};
        (t.secciones || []).forEach(function (s) { bySec[s.id] = []; });
        var orphans = [];
        sortedItems(t.bloques).forEach(function (b) {
            if (bySec[b.seccion_id]) bySec[b.seccion_id].push(b);
            else orphans.push(b);
        });
        var out = [];
        (t.secciones || []).forEach(function (s) { out = out.concat(bySec[s.id]); });
        out = out.concat(orphans);
        out.forEach(function (b, i) { b.orden = i; });
        t.bloques = out;
        return t;
    }

    function itemsOf(t, sectionId) {
        return (t.bloques || []).filter(function (b) { return b.seccion_id === sectionId; });
    }

    function findItem(t, id) {
        return (t.bloques || []).filter(function (b) { return String(b.id) === String(id); })[0] || null;
    }
    function findSection(t, id) {
        return (t.secciones || []).filter(function (s) { return s.id === String(id); })[0] || null;
    }

    // ------------------------------------------------------------------
    // Operaciones del editor (puras: reciben y devuelven un entrenamiento normalizado)
    // ------------------------------------------------------------------
    function addSection(training, opts) {
        opts = opts || {};
        var t = clone(training);
        var preset = SECTION_PRESETS.filter(function (p) { return p.nombre === opts.preset; })[0];
        var s = {
            id: opts.id || uid("sec"),
            nombre: String(opts.nombre || (preset && preset.nombre) || "Bloque nuevo").slice(0, 80),
            tipo: opts.tipo || (preset && preset.tipo) || null,
            color: colorName(opts.color || (preset && preset.color) || COLORS[(t.secciones || []).length % COLORS.length][0]),
            colapsada: false
        };
        t.secciones = (t.secciones || []).slice();
        var at = opts.afterId != null ? t.secciones.findIndex(function (x) { return x.id === String(opts.afterId); }) : -1;
        if (at >= 0) t.secciones.splice(at + 1, 0, s); else t.secciones.push(s);
        return { training: flatten(t), section: s };
    }

    function updateSection(training, id, patch) {
        var t = clone(training);
        var s = findSection(t, id);
        if (!s) return t;
        if (patch.nombre != null) s.nombre = String(patch.nombre).trim().slice(0, 80) || s.nombre;
        if (patch.color != null) s.color = colorName(patch.color);
        if (patch.colapsada != null) s.colapsada = !!patch.colapsada;
        return t;
    }

    function moveSection(training, id, toIndex) {
        var t = clone(training);
        var list = t.secciones || [];
        var from = list.findIndex(function (s) { return s.id === String(id); });
        if (from < 0) return t;
        var to = Math.max(0, Math.min(list.length - 1, toIndex));
        var s = list.splice(from, 1)[0];
        list.splice(to, 0, s);
        return flatten(t);
    }

    function moveSectionBy(training, id, delta) {
        var i = (training.secciones || []).findIndex(function (s) { return s.id === String(id); });
        return i < 0 ? clone(training) : moveSection(training, id, i + delta);
    }

    function copyItem(b, existing) {
        var c = clone(b);
        c.id = newItemId(existing);
        c.op_id = null;
        c.added_at = null;
        return c;
    }

    function duplicateSection(training, id) {
        var t = clone(training);
        var i = (t.secciones || []).findIndex(function (s) { return s.id === String(id); });
        if (i < 0) return { training: t, section: null };
        var src = t.secciones[i];
        var s = { id: uid("sec"), nombre: (src.nombre + " (copia)").slice(0, 80), tipo: src.tipo || null, color: src.color, colapsada: false };
        t.secciones.splice(i + 1, 0, s);
        var all = t.bloques || [];
        itemsOf(t, src.id).forEach(function (b) {
            var c = copyItem(b, all);
            c.seccion_id = s.id;
            c.orden = num(b.orden) + 0.5;
            all.push(c);
        });
        t.bloques = all;
        return { training: flatten(t), section: s };
    }

    /** Borra una sección y sus actividades. Devuelve lo borrado para poder deshacer. */
    function removeSection(training, id) {
        var t = clone(training);
        var idx = (t.secciones || []).findIndex(function (s) { return s.id === String(id); });
        if (idx < 0) return { training: t, removed: null };
        var section = t.secciones.splice(idx, 1)[0];
        var items = itemsOf(t, section.id);
        t.bloques = (t.bloques || []).filter(function (b) { return b.seccion_id !== section.id; });
        return { training: flatten(t), removed: { section: section, index: idx, items: items } };
    }

    function restoreSection(training, removed) {
        var t = clone(training);
        if (!removed || !removed.section) return t;
        t.secciones = (t.secciones || []).slice();
        t.secciones.splice(Math.min(removed.index, t.secciones.length), 0, removed.section);
        t.bloques = (t.bloques || []).concat(clone(removed.items));
        return flatten(t);
    }

    /** Inserta una actividad en una sección, en `index` (por defecto al final). */
    function addItem(training, item, sectionId, index) {
        var t = clone(training);
        if (!(t.secciones || []).length) {
            var r = addSection(t, { nombre: "Parte principal", tipo: item.tipo_bloque || "ejercicio" });
            t = r.training;
            sectionId = r.section.id;
        }
        var sec = findSection(t, sectionId) || t.secciones[t.secciones.length - 1];
        var b = clone(item);
        if (b.id == null || findItem(t, b.id)) b.id = newItemId(t.bloques);
        b.seccion_id = sec.id;
        b.entrenamiento_id = t.id;
        var inSec = itemsOf(t, sec.id);
        var pos = index == null ? inSec.length : Math.max(0, Math.min(inSec.length, index));
        // Se inserta entre los órdenes vecinos y flatten reescribe la numeración.
        var before = inSec[pos - 1];
        var after = inSec[pos];
        if (before && after) b.orden = (num(before.orden) + num(after.orden)) / 2;
        else if (before) b.orden = num(before.orden) + 0.5;
        else if (after) b.orden = num(after.orden) - 0.5;
        else {
            // Sección vacía: después de la última actividad de las secciones anteriores.
            var secIdx = t.secciones.indexOf(sec);
            var prev = (t.bloques || []).filter(function (x) {
                var si = t.secciones.findIndex(function (s) { return s.id === x.seccion_id; });
                return si >= 0 && si < secIdx;
            });
            b.orden = prev.length ? Math.max.apply(null, prev.map(function (x) { return num(x.orden); })) + 0.5 : -0.5;
        }
        t.bloques = (t.bloques || []).concat([b]);
        return { training: flatten(t), item: b };
    }

    /** Mueve una actividad a otra sección (o la misma) en la posición `index`. */
    function moveItem(training, itemId, sectionId, index) {
        var t = clone(training);
        var b = findItem(t, itemId);
        if (!b || !findSection(t, sectionId)) return t;
        t.bloques = t.bloques.filter(function (x) { return x !== b; });
        flatten(t);
        return addItem(t, b, sectionId, index).training;
    }

    /** Sube o baja una posición; en el borde de una sección pasa a la sección vecina. */
    function moveItemBy(training, itemId, delta) {
        var t = clone(training);
        var b = findItem(t, itemId);
        if (!b) return t;
        var secs = t.secciones || [];
        var si = secs.findIndex(function (s) { return s.id === b.seccion_id; });
        var inSec = itemsOf(t, b.seccion_id);
        var pos = inSec.indexOf(b);
        var target = pos + delta;
        if (target >= 0 && target < inSec.length) return moveItem(t, itemId, b.seccion_id, target);
        var nsi = si + (delta < 0 ? -1 : 1);
        if (nsi < 0 || nsi >= secs.length) return t;
        var dest = secs[nsi];
        return moveItem(t, itemId, dest.id, delta < 0 ? itemsOf(t, dest.id).length : 0);
    }

    function duplicateItem(training, itemId) {
        var t = clone(training);
        var b = findItem(t, itemId);
        if (!b) return { training: t, item: null };
        var c = copyItem(b, t.bloques);
        var pos = itemsOf(t, b.seccion_id).indexOf(b) + 1;
        delete c.orden;
        return addItem(t, c, b.seccion_id, pos);
    }

    function removeItem(training, itemId) {
        var t = clone(training);
        var b = findItem(t, itemId);
        if (!b) return { training: t, removed: null };
        var pos = itemsOf(t, b.seccion_id).indexOf(b);
        t.bloques = t.bloques.filter(function (x) { return x !== b; });
        return { training: flatten(t), removed: { item: b, sectionId: b.seccion_id, index: pos } };
    }

    function restoreItem(training, removed) {
        if (!removed || !removed.item) return clone(training);
        var t = clone(training);
        var sec = findSection(t, removed.sectionId) ? removed.sectionId : (t.secciones[0] && t.secciones[0].id);
        return addItem(t, removed.item, sec, removed.index).training;
    }

    function updateItem(training, itemId, patch) {
        var t = clone(training);
        var b = findItem(t, itemId);
        if (!b) return t;
        Object.keys(patch || {}).forEach(function (k) { b[k] = patch[k]; });
        if (patch && patch.duracion_minutos != null) b.duracion_minutos = clampMinutes(patch.duracion_minutos);
        return t;
    }

    function clampMinutes(v) {
        var n = Math.round(Number(v));
        if (!isFinite(n) || n < 1) return 1;
        return Math.min(240, n);
    }

    /** Pausa / hidratación / transición: una actividad más, con su propio tipo. */
    function pauseItem(minutes, label) {
        return {
            tipo_bloque: "pausa",
            procedencia: "pausa",
            titulo: label || "Hidratación",
            descripcion: "",
            duracion_minutos: clampMinutes(minutes || 2),
            play_ids: []
        };
    }

    function customItem(data) {
        data = data || {};
        return {
            tipo_bloque: data.tipo_bloque || "ejercicio",
            procedencia: "propia",
            titulo: String(data.titulo || "Actividad propia").slice(0, 140),
            descripcion: String(data.descripcion || ""),
            duracion_minutos: clampMinutes(data.duracion_minutos || 10),
            play_ids: Array.isArray(data.play_ids) ? data.play_ids.slice() : [],
            observaciones: String(data.observaciones || "")
        };
    }

    // ------------------------------------------------------------------
    // Cronología y duración
    // ------------------------------------------------------------------
    function totalMinutes(t) {
        return (t && t.bloques || []).reduce(function (s, b) { return s + num(b && b.duracion_minutos); }, 0);
    }

    function exerciseCount(t) {
        return (t && t.bloques || []).filter(function (b) { return b && !isPause(b); }).length;
    }

    function fmtClock(min) {
        var m = Math.max(0, Math.round(num(min)));
        var h = Math.floor(m / 60);
        var r = m % 60;
        return (h < 10 ? "0" : "") + h + ":" + (r < 10 ? "0" : "") + r;
    }

    /*
     * timeline(t) → { total, target, remaining, over, sections: [{ section, start, end, minutes, count, items: [{ item, start, end }] }] }
     * El tiempo corre en el orden de ejecución (secciones y actividades), incluidas pausas.
     */
    function timeline(training) {
        var t = training && training.secciones ? training : normalize(training);
        var clock = 0;
        var sections = (t.secciones || []).map(function (s) {
            var start = clock;
            var items = itemsOf(t, s.id).map(function (b) {
                var st = clock;
                clock += num(b.duracion_minutos);
                return { item: b, start: st, end: clock };
            });
            return { section: s, start: start, end: clock, minutes: clock - start, count: items.filter(function (x) { return !isPause(x.item); }).length, items: items };
        });
        var target = num(t.duracion_objetivo) > 0 ? Math.round(num(t.duracion_objetivo)) : null;
        return {
            total: clock,
            target: target,
            remaining: target != null ? Math.max(0, target - clock) : null,
            over: target != null ? Math.max(0, clock - target) : 0,
            sections: sections
        };
    }

    // ------------------------------------------------------------------
    // Fechas locales (sin conversiones UTC que corran el día)
    // ------------------------------------------------------------------
    function parseLocalDate(s) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
        if (!m) return null;
        var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return isNaN(d.getTime()) ? null : d;
    }
    function localKey(d) {
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function startOfDay(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
    /** Semana local de lunes a domingo. */
    function weekRange(today) {
        var d = startOfDay(today || new Date());
        var dow = (d.getDay() + 6) % 7;
        var start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
        var end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
        return { start: localKey(start), end: localKey(end) };
    }
    function addDays(key, n) {
        var d = parseLocalDate(key);
        if (!d) return null;
        return localKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
    }

    function sortKey(t) {
        return (parseLocalDate(t.fecha) ? t.fecha : "9999-99-99") + " " + (/^\d{2}:\d{2}$/.test(String(t.hora || "")) ? t.hora : "99:99");
    }

    function visible(list) {
        return (Array.isArray(list) ? list : []).filter(function (t) { return t && t.id != null && !isDeleted(t); });
    }

    /*
     * Indicadores de la portada, calculados solo con datos reales.
     *   week:     entrenamientos con fecha en la semana local (lunes a domingo), sin cancelados
     *   minutes:  minutos planificados de esos entrenamientos
     *   teams:    categorías con algún entrenamiento en los últimos 30 días o con fecha futura
     *   drafts:   en estado Borrador (no se deduce de la fecha)
     *   next:     el próximo con fecha de hoy en adelante, sin cancelados ni realizados
     */
    function homeStats(list, today) {
        var todayKey = localKey(startOfDay(today || new Date()));
        var w = weekRange(today);
        var from30 = addDays(todayKey, -30);
        var items = visible(list).filter(function (t) { return !isArchived(t); });
        var week = items.filter(function (t) { return parseLocalDate(t.fecha) && t.fecha >= w.start && t.fecha <= w.end && t.estado !== "cancelado"; });
        var teams = {};
        items.forEach(function (t) {
            var c = String(t.categoria || "").trim();
            if (!c || !parseLocalDate(t.fecha)) return;
            if (t.fecha >= from30) teams[c] = true;
        });
        var upcoming = upcomingList(items, today, 1);
        return {
            week: week.length,
            weekMinutes: week.reduce(function (s, t) { return s + totalMinutes(t); }, 0),
            teams: Object.keys(teams).sort(),
            drafts: items.filter(function (t) { return t.estado === "borrador"; }).length,
            next: upcoming[0] || null,
            total: items.length
        };
    }

    function upcomingList(list, today, n) {
        var todayKey = localKey(startOfDay(today || new Date()));
        return visible(list)
            .filter(function (t) { return !isArchived(t) && parseLocalDate(t.fecha) && t.fecha >= todayKey && t.estado !== "cancelado" && t.estado !== "realizado"; })
            .sort(function (a, b) { return sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0; })
            .slice(0, n || 6);
    }

    function recentList(list, n) {
        return visible(list).filter(function (t) { return !isArchived(t); })
            .sort(function (a, b) { return String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || "")) || num(b.id) - num(a.id); })
            .slice(0, n || 4);
    }

    function normText(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    }

    /** Fundamentos o áreas trabajadas en un entrenamiento (de los ejercicios de la Academia). */
    function trainingTopics(t, topicOf) {
        var out = {};
        (t.bloques || []).forEach(function (b) {
            var topic = topicOf ? topicOf(b) : null;
            if (topic) out[topic] = true;
        });
        return Object.keys(out);
    }

    /*
     * Mis entrenamientos: búsqueda, filtros y orden.
     * f = { q, categoria, estado ("" | "sin" | id), periodo ("" | "proximos" | "pasados" | "sin_fecha" | "archivados"), tema, sort }
     */
    function filterTrainings(list, f, ctx) {
        f = f || {};
        ctx = ctx || {};
        var todayKey = localKey(startOfDay(ctx.today || new Date()));
        var q = normText(f.q);
        var out = visible(list).filter(function (t) {
            if (f.periodo === "archivados") { if (!isArchived(t)) return false; }
            else if (isArchived(t)) return false;
            if (f.categoria && String(t.categoria || "") !== f.categoria) return false;
            if (f.estado === "sin" && t.estado) return false;
            if (f.estado && f.estado !== "sin" && t.estado !== f.estado) return false;
            var hasDate = !!parseLocalDate(t.fecha);
            if (f.periodo === "proximos" && !(hasDate && t.fecha >= todayKey)) return false;
            if (f.periodo === "pasados" && !(hasDate && t.fecha < todayKey)) return false;
            if (f.periodo === "sin_fecha" && hasDate) return false;
            if (f.tema && trainingTopics(t, ctx.topicOf).indexOf(f.tema) < 0) return false;
            if (q) {
                var o = t.objetivos || {};
                var hay = normText([t.nombre, t.categoria, t.notas_generales, o.principal, asList(o.secundarios).join(" "), (t.bloques || []).map(function (b) { return b.titulo; }).join(" ")].join(" "));
                if (q.split(/\s+/).some(function (tok) { return hay.indexOf(tok) < 0; })) return false;
            }
            return true;
        });
        var sort = f.sort || "fecha_desc";
        out.sort(function (a, b) {
            if (sort === "nombre") return String(a.nombre || "").localeCompare(String(b.nombre || ""), "es");
            if (sort === "actualizado") return String(b.updated_at || "").localeCompare(String(a.updated_at || ""));
            var ka = sortKey(a), kb = sortKey(b);
            if (sort === "fecha_asc") return ka < kb ? -1 : ka > kb ? 1 : 0;
            // Más recientes primero; los sin fecha al final.
            var na = parseLocalDate(a.fecha) ? 0 : 1, nb = parseLocalDate(b.fecha) ? 0 : 1;
            if (na !== nb) return na - nb;
            return ka < kb ? 1 : ka > kb ? -1 : num(b.id) - num(a.id);
        });
        return out;
    }

    // ------------------------------------------------------------------
    // Creación, duplicado, archivo y borrado
    // ------------------------------------------------------------------
    function newTraining(data, ctx) {
        data = data || {};
        ctx = ctx || {};
        var now = ctx.now || new Date().toISOString();
        var structure = STRUCTURES.filter(function (s) { return s.id === data.estructura; })[0] || null;
        var t = {
            id: ctx.newId || Date.now(),
            nombre: String(data.nombre || "").slice(0, 140),
            fecha: parseLocalDate(data.fecha) ? data.fecha : "",
            hora: /^\d{2}:\d{2}$/.test(String(data.hora || "")) ? data.hora : "",
            categoria: String(data.categoria || "").slice(0, 60),
            duracion_objetivo: num(data.duracion_objetivo) > 0 ? Math.round(num(data.duracion_objetivo)) : null,
            estado: "borrador",
            ciclo_id: null,
            notas_generales: "",
            objetivos: { principal: String(data.objetivo || "").slice(0, 300), secundarios: [], contenidos: [], reforzar: [] },
            bloques: [],
            secciones: [],
            created_at: now,
            updated_at: now
        };
        if (data.condiciones) t.condiciones = clone(data.condiciones);
        if (structure) {
            structure.sections.forEach(function (s) {
                t = addSection(t, { nombre: s[0], tipo: s[1], color: s[2] }).training;
            });
        }
        return t;
    }

    /** Copia de un entrenamiento como borrador nuevo (sin fecha, sin estado de ejecución). */
    function duplicateTraining(src, ctx) {
        ctx = ctx || {};
        var now = ctx.now || new Date().toISOString();
        var t = normalize(src);
        var idMap = {};
        var copy = clone(t);
        copy.id = ctx.newId || Date.now();
        copy.nombre = ((src.nombre || "Entrenamiento") + " (copia)").slice(0, 140);
        copy.fecha = ctx.fecha || "";
        copy.estado = "borrador";
        copy.created_at = now;
        copy.updated_at = now;
        delete copy.archivado_at;
        delete copy.season_ref; // la copia no ocupa el espacio de la temporada del original
        delete copy.ejecucion;
        delete copy.evaluacion;
        copy.secciones = copy.secciones.map(function (s) { var n = uid("sec"); idMap[s.id] = n; return Object.assign({}, s, { id: n }); });
        var used = [];
        copy.bloques = copy.bloques.map(function (b) {
            var c = Object.assign({}, b, { id: newItemId(used), entrenamiento_id: copy.id, seccion_id: idMap[b.seccion_id] || b.seccion_id, op_id: null });
            used.push(c);
            return c;
        });
        return flatten(copy);
    }

    function tombstone(id, now) {
        var ts = now || new Date().toISOString();
        return { id: id, deleted: true, deleted_at: ts, updated_at: ts };
    }

    // ------------------------------------------------------------------
    // Guardado: fusión con la copia de la cuenta y detección de conflictos
    // ------------------------------------------------------------------
    function ts(x) { var v = Date.parse(x && (x.updated_at || x.created_at) || 0); return isNaN(v) ? 0 : v; }

    /*
     * Antes de subir un entrenamiento editado se fusiona con la copia de la cuenta:
     * - Los demás entrenamientos: gana la versión más nueva (no se pisan cambios de otro dispositivo).
     * - El entrenamiento editado: si en la cuenta hay una versión posterior a la que se abrió
     *   (baseUpdatedAt) y distinta, es un conflicto: no se sobrescribe y se le pregunta al entrenador.
     * Devuelve { conflict, remote, list }.
     */
    function mergeForSave(localList, remoteList, training, baseUpdatedAt) {
        var map = {};
        var order = [];
        function put(x) {
            if (!x || x.id == null) return;
            var k = String(x.id);
            if (!map[k]) { order.push(k); map[k] = x; return; }
            if (ts(x) >= ts(map[k])) map[k] = x;
        }
        (Array.isArray(remoteList) ? remoteList : []).forEach(put);
        (Array.isArray(localList) ? localList : []).forEach(put);
        var key = String(training.id);
        var remote = (Array.isArray(remoteList) ? remoteList : []).filter(function (x) { return x && String(x.id) === key; })[0] || null;
        var base = Date.parse(baseUpdatedAt || "") || 0;
        var conflict = !!(remote && remote.updated_at && remote.updated_at !== baseUpdatedAt && ts(remote) > base);
        if (!map[key]) order.push(key);
        map[key] = conflict ? map[key] : training;
        return { conflict: conflict, remote: conflict ? remote : null, list: order.map(function (k) { return map[k]; }) };
    }

    // ------------------------------------------------------------------
    // Biblioteca integrada: búsqueda con alias y sinónimos (determinista, sin IA)
    // ------------------------------------------------------------------
    /** Grupos de términos equivalentes (español / inglés) que usa el catálogo. */
    var SYNONYMS = [
        ["bloqueo directo", "pick and roll", "pick & roll", "pnr", "ball screen", "bloqueo y continuacion"],
        ["bloqueo indirecto", "off ball screen", "off-ball screen"],
        ["bandeja", "lay up", "layup", "entrada"],
        ["lanzamiento", "tiro", "shooting", "shot"],
        ["finalizacion", "finalizaciones", "finishing", "finalizar"],
        ["rebote", "rebound", "rebounding"],
        ["pase", "passing", "pass"],
        ["drible", "dribbling", "dribble", "bote"],
        ["dominio del balon", "ball handling", "manejo de balon"],
        ["mano debil", "mano menos habil", "mano no habil", "weak hand", "mano no dominante"],
        ["closeout", "close out", "cierre", "salida al tirador"],
        ["juego de pies", "footwork"],
        ["poste", "post", "juego interior"],
        ["espaciado", "spacing"],
        ["contraataque", "transicion", "fast break", "transition"],
        ["defensa individual", "defensa personal", "on ball defense", "man to man"],
        ["ayuda", "help", "ayuda defensiva"],
        ["zona", "zone"],
        ["1c1", "1 contra 1", "1v1", "uno contra uno"],
        ["2c1", "2 contra 1", "2v1"],
        ["2c2", "2 contra 2", "2v2"],
        ["3c3", "3 contra 3", "3v3"],
        ["4c4", "4 contra 4", "4v4"],
        ["5c5", "5 contra 5", "5v5"],
        ["tiro libre", "free throw"],
        ["calentamiento", "activacion", "warm up"],
        ["juego reducido", "juegos reducidos", "small sided", "2 contra 2", "3 contra 3", "4 contra 4"]
    ].map(function (g) { return g.map(normText); });

    function expandQuery(q) {
        var n = normText(q);
        if (!n) return [];
        var out = [n];
        SYNONYMS.forEach(function (g) {
            g.forEach(function (term) {
                if (n.indexOf(term) < 0) return;
                g.forEach(function (alt) { if (alt !== term) out.push(n.replace(term, alt)); });
            });
        });
        return out.filter(function (v, i, a) { return a.indexOf(v) === i; });
    }

    function textMatches(hay, q) {
        var variants = expandQuery(q);
        if (!variants.length) return true;
        return variants.some(function (v) {
            if (hay.indexOf(v) >= 0) return true;
            var toks = v.split(/\s+/).filter(function (x) { return x.length > 1; });
            return toks.length > 1 && toks.every(function (tok) { return hay.indexOf(tok) >= 0; });
        });
    }

    /**
     * Relevancia determinista de una fila para una búsqueda: pesa más el nombre del ejercicio,
     * después el fundamento o concepto, y mejor si la palabra coincide completa ("pase" no es "pasadores").
     */
    function relevance(row, q) {
        var best = 0;
        expandQuery(q).forEach(function (v) {
            // El fundamento o concepto del ejercicio es exactamente lo buscado ("rebote" → Rebote).
            (row.labels || []).forEach(function (l) {
                if (l === v) best = Math.max(best, 14);
                else if (l.indexOf(v + " ") === 0) best = Math.max(best, 13);
            });
            var whole = new RegExp("(^|[^a-z0-9])" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])");
            [[row.name || "", 6], [row.head || "", 4], [row.hay || "", 1]].forEach(function (pair) {
                var text = pair[0];
                if (text.indexOf(v) < 0) return;
                var sc = pair[1] + (whole.test(text) ? pair[1] : 0);
                if (sc > best) best = sc;
            });
        });
        return best;
    }

    /*
     * Índice de búsqueda de la biblioteca a partir del catálogo canónico (BasketExercises.collect).
     * deps = { fund: BasketFundCatalog, tactical: BasketTacticalCatalog }
     * Cada fila: { key, area, areaLabel, source: "fundamentos"|"tactical"|"otros", hay, topic }
     */
    function buildIndex(items, deps) {
        deps = deps || {};
        var F = deps.fund;
        var T = deps.tactical;
        var P = deps.physical;
        var fundAreas = {};
        var tacAreas = {};
        (F && F.AREAS || []).forEach(function (a) { fundAreas[a.id] = a.name; });
        (T && T.AREAS || []).forEach(function (a) { tacAreas[a.id] = a.name; });
        return (items || []).map(function (it) {
            var a = it.article;
            var ex = it.ex;
            var m = ex.meta || {};
            var area = null;
            var source = "otros";
            var words = [ex.name, ex.objective, a.title, m.fundamento, m.objetivo, asList(ex.works).join(" "), asList(ex.secondary).join(" ")];
            var concepts = asList(m.fundamentos).map(function (id) { return F && F.getConcept ? F.getConcept(id) : null; }).filter(Boolean);
            if (a.conceptId && F && F.getConcept && F.getConcept(a.conceptId)) concepts.unshift(F.getConcept(a.conceptId));
            concepts.forEach(function (c) { words.push(c.name, c.en || "", asList(c.aliases).join(" ")); });
            if (a.domain === "fisica") {
                // Preparación física: área = categoría (Activación, Fuerza...). Se busca también por capacidades,
                // modalidad, materiales y subcategoría de fuerza.
                var ph = ex.physical || {};
                var catName = P && P.categoryName ? P.categoryName(a.physCategory) : a.physCategory;
                if (P) words.push(catName, "preparacion fisica", (ph.capacities || []).map(P.capacityLabel).join(" "), P.modalityLabel(ph.mode), (ph.equip || []).map(P.materialLabel).join(" "), (ph.subs || []).map(P.subLabel).join(" "));
                return {
                    key: it.key,
                    area: "fisica:" + a.physCategory,
                    areaLabel: catName || "Preparación física",
                    source: "fisica",
                    topic: catName || "Preparación física",
                    name: normText(ex.name),
                    labels: [catName, m.fundamento].filter(Boolean).map(normText),
                    head: normText([catName, "preparacion fisica", a.title].join(" ")),
                    hay: normText(words.join(" "))
                };
            }
            if (a.libraryArea && fundAreas[a.libraryArea]) { area = a.libraryArea; source = "fundamentos"; }
            else if (a.conceptId && concepts[0]) { area = concepts[0].area; source = "fundamentos"; }
            var entry = T && T.entryForArticle ? T.entryForArticle(a.id) : null;
            if (entry) {
                words.push(entry.name, entry.en || "", asList(entry.aliases).join(" "));
                if (!area) { area = entry.area; source = "tactical"; }
            }
            if (!area && concepts[0]) { area = concepts[0].area; source = "fundamentos"; }
            var areaLabel = source === "tactical" ? tacAreas[area] : fundAreas[area];
            return {
                key: it.key,
                area: area ? source + ":" + area : "otros",
                areaLabel: areaLabel || m.fundamento || "Otros",
                source: source,
                topic: areaLabel || m.fundamento || null,
                name: normText(ex.name),
                labels: [areaLabel, m.fundamento].concat(concepts.map(function (c) { return c.name; })).filter(Boolean).map(normText),
                head: normText([areaLabel, m.fundamento, a.title].concat(concepts.map(function (c) { return c.name + " " + (c.en || ""); })).join(" ")),
                hay: normText(words.join(" "))
            };
        });
    }

    /** Áreas de la biblioteca con su cantidad de ejercicios, en el orden de los catálogos. */
    function libraryAreas(index, deps) {
        deps = deps || {};
        var counts = {};
        index.forEach(function (r) { counts[r.area] = (counts[r.area] || 0) + 1; });
        var out = [];
        (deps.fund && deps.fund.AREAS || []).forEach(function (a) { out.push({ id: "fundamentos:" + a.id, label: a.name, group: "Fundamentos", count: counts["fundamentos:" + a.id] || 0 }); });
        (deps.tactical && deps.tactical.AREAS || []).forEach(function (a) { out.push({ id: "tactical:" + a.id, label: a.name, group: "Tactical Lab", count: counts["tactical:" + a.id] || 0 }); });
        (deps.physical && deps.physical.CATEGORIES || []).forEach(function (a) { out.push({ id: "fisica:" + a.id, label: a.name, group: "Preparación física", count: counts["fisica:" + a.id] || 0 }); });
        if (counts.otros) out.push({ id: "otros", label: "Otros", group: "Otros", count: counts.otros });
        return out;
    }

    /*
     * Estado orientativo de compatibilidad a partir de BasketExercises.checkCompatibility:
     *   compatible     sin problemas y con todos los datos
     *   adaptar        algún requisito no se cumple (o hay que ajustar grupos); se indica si una adaptación lo resuelve
     *   insuficiente   no hay problemas detectados, pero faltan datos del entrenamiento para comprobar
     * Nunca bloquea: el entrenador decide.
     */
    function compatState(r) {
        if (!r) return { id: "insuficiente", label: "Información insuficiente" };
        if (r.issues && r.issues.length) {
            var hard = r.issues.filter(function (i) { return !i.soft; });
            return { id: "adaptar", label: "Requiere adaptación", hard: hard.length > 0, alternatives: r.alternatives || [], issues: r.issues, unknown: r.unknown || [] };
        }
        if (r.unknown && r.unknown.length) return { id: "insuficiente", label: "Información insuficiente", unknown: r.unknown, issues: [] };
        return { id: "compatible", label: "Compatible", issues: [], unknown: [] };
    }

    /*
     * Filtro de la biblioteca integrada. Recibe items (collect) e índice (buildIndex) en el mismo orden.
     * f = { q, area, nivel, duracion, jugadores, oposicion ("con"|"sin"), tipo, etapa, pizarra (bool), favoritos (bool), recientes (bool), compatibles (bool) }
     * ctx = { Ex, favSet, recentSet, conditions }
     */
    function searchLibrary(items, index, f, ctx) {
        f = f || {};
        ctx = ctx || {};
        var Ex = ctx.Ex;
        var out = [];
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var row = index[i];
            var m = it.ex.meta || {};
            if (f.area === "fisica") { if (row.source !== "fisica") continue; }
            else if (f.area === "basquet") { if (row.source === "fisica") continue; }
            else if (f.area && row.area !== f.area) continue;
            // Filtros de preparación física (solo aplican a esos ejercicios).
            var ph = it.ex.physical;
            if ((f.capacidad || f.modalidad || f.edad || f.material) && !ph) continue;
            if (f.capacidad && (ph.capacities || []).indexOf(f.capacidad) < 0) continue;
            if (f.modalidad && ph.mode !== f.modalidad) continue;
            if (f.edad && (ph.ages || []).indexOf(f.edad) < 0) continue;
            if (f.material && ctx.Ph && !ctx.Ph.usesMaterial(ph, f.material)) continue;
            if (f.nivel && m.level !== f.nivel) continue;
            if (f.duracion && (m.minutes || [0])[0] > Number(f.duracion)) continue;
            if (f.jugadores && Number(f.jugadores) < (m.minPlayers || 1)) {
                var adOk = (it.ex.adaptations || []).some(function (ad) { return Ex && Number(f.jugadores) >= Ex.requirements(it.ex, ad.id).minPlayers; });
                if (!adOk) continue;
            }
            if (f.oposicion && Ex) {
                var op = Ex.hasOpposition(it);
                if (f.oposicion === "con" && !op) continue;
                if (f.oposicion === "sin" && op) continue;
            }
            if (f.tipo && m.tipo !== f.tipo) continue;
            if (f.etapa && m.etapa !== f.etapa) continue;
            if (f.pizarra && !it.ex.board) continue;
            if (f.favoritos && !(ctx.favSet && ctx.favSet[it.key])) continue;
            if (f.recientes && !(ctx.recentSet && ctx.recentSet[it.key])) continue;
            if (f.q && !textMatches(row.hay, f.q)) continue;
            if (f.compatibles && Ex && ctx.conditions) {
                var st = compatState(Ex.checkCompatibility(it.ex, ctx.conditions, null));
                if (st.id === "adaptar" && st.hard && !(st.alternatives || []).length) continue;
            }
            out.push(i);
        }
        if (f.recientes && ctx.recentOrder) {
            out.sort(function (a, b) { return (ctx.recentOrder[items[a].key] || 0) - (ctx.recentOrder[items[b].key] || 0); });
        } else if (f.q) {
            var score = {};
            out.forEach(function (i) { score[i] = relevance(index[i], f.q); });
            out.sort(function (a, b) { return score[b] - score[a] || a - b; });
        }
        return out;
    }

    /** Ejercicios usados recientemente por el entrenador (de sus entrenamientos, sin otra base de datos). */
    function recentExercises(list, n) {
        var seen = {};
        var rows = [];
        visible(list).forEach(function (t) {
            (t.bloques || []).forEach(function (b) {
                var r = b && b.academy_ref;
                if (!r) return;
                var key = r.exercise_key || (r.article_id + ":" + r.exercise_id);
                rows.push({ key: key, at: String(b.added_at || t.updated_at || "") });
            });
        });
        rows.sort(function (a, b) { return b.at.localeCompare(a.at); });
        var order = {};
        var pos = 0;
        rows.forEach(function (r) {
            if (seen[r.key] || pos >= (n || 30)) return;
            seen[r.key] = true;
            order[r.key] = ++pos;
        });
        return { set: seen, order: order };
    }

    /** Categorías usadas por el entrenador (de sus entrenamientos) más las básicas. */
    function categoriesOf(list, base) {
        var out = (base || []).slice();
        visible(list).forEach(function (t) {
            var c = String(t.categoria || "").trim();
            if (c && out.indexOf(c) < 0) out.push(c);
        });
        return out;
    }

    /** Condiciones del último entrenamiento de esa categoría (para proponerlas, nunca se aplican solas). */
    function lastConditionsFor(list, categoria, exceptId) {
        var c = String(categoria || "").trim();
        if (!c) return null;
        var withCond = visible(list).filter(function (t) {
            if (String(t.id) === String(exceptId) || String(t.categoria || "").trim() !== c) return false;
            var k = t.condiciones || {};
            return k.jugadores != null || k.espacio || k.aros != null || (Array.isArray(k.materiales) && k.materiales.length);
        }).sort(function (a, b) { return sortKey(b).localeCompare(sortKey(a)); });
        return withCond[0] ? { from: withCond[0], condiciones: clone(withCond[0].condiciones) } : null;
    }

    // ------------------------------------------------------------------
    // Calendario (fechas locales, semanas de lunes a domingo)
    // ------------------------------------------------------------------
    /** Semanas del mes (6 x 7 claves "YYYY-MM-DD") que cubren el mes de `key`. */
    function monthGrid(key) {
        var d = parseLocalDate(key) || startOfDay(new Date());
        var first = new Date(d.getFullYear(), d.getMonth(), 1);
        var start = parseLocalDate(weekRange(first).start);
        var weeks = [];
        for (var w = 0; w < 6; w++) {
            var row = [];
            for (var i = 0; i < 7; i++) row.push(localKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + i)));
            weeks.push(row);
        }
        return { month: d.getMonth(), year: d.getFullYear(), monthKey: localKey(first).slice(0, 7), weeks: weeks };
    }

    function weekDays(key) {
        var r = weekRange(parseLocalDate(key) || new Date());
        var out = [];
        for (var i = 0; i < 7; i++) out.push(addDays(r.start, i));
        return out;
    }

    /** Mueve la fecha de referencia del calendario según la vista. */
    function shiftCursor(key, view, delta) {
        var d = parseLocalDate(key) || startOfDay(new Date());
        if (view === "mes") return localKey(new Date(d.getFullYear(), d.getMonth() + delta, 1));
        return addDays(localKey(d), 7 * delta);
    }

    /** Entrenamientos (no archivados) con fecha entre from y to, agrupados por día y ordenados por horario. */
    function eventsByDay(list, from, to, f) {
        f = f || {};
        var out = {};
        visible(list).forEach(function (t) {
            if (isArchived(t) || !parseLocalDate(t.fecha)) return;
            if (t.fecha < from || t.fecha > to) return;
            if (f.categoria && String(t.categoria || "") !== f.categoria) return;
            if (f.estado === "sin" && t.estado) return;
            if (f.estado && f.estado !== "sin" && t.estado !== f.estado) return;
            (out[t.fecha] = out[t.fecha] || []).push(t);
        });
        Object.keys(out).forEach(function (k) { out[k].sort(function (a, b) { return sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0; }); });
        return out;
    }

    /** Color estable por categoría (el texto de la categoría se muestra siempre: el color no es la única señal). */
    function categoryColor(cat) {
        var c = String(cat || "").trim();
        if (!c) return "#8a96ad";
        var h = 0;
        for (var i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) >>> 0;
        return COLORS[h % COLORS.length][1];
    }

    /** Cambia la fecha de un entrenamiento (reprogramar). No toca el estado. */
    function reschedule(t, fecha) {
        var c = clone(t);
        c.fecha = parseLocalDate(fecha) ? fecha : "";
        return c;
    }

    // ------------------------------------------------------------------
    // Plantillas: estructura reutilizable, sin fecha, horario ni estado de ejecución
    // ------------------------------------------------------------------
    var TEMPLATE_KINDS = [
        ["completa", "Sesión completa"],
        ["estructura", "Estructura de bloques"],
        ["ejercicios", "Conjunto de ejercicios"]
    ];

    function cloneSectionsAndItems(src, newId) {
        var t = normalize(src);
        var idMap = {};
        var secciones = (t.secciones || []).map(function (s) { var n = uid("sec"); idMap[s.id] = n; return Object.assign({}, s, { id: n, colapsada: false }); });
        var used = [];
        var bloques = (t.bloques || []).map(function (b) {
            var c = Object.assign({}, b, { id: newItemId(used), entrenamiento_id: newId, seccion_id: idMap[b.seccion_id] || b.seccion_id, op_id: null });
            delete c.added_at;
            used.push(c);
            return c;
        });
        return { secciones: secciones, bloques: bloques };
    }

    /*
     * Plantilla a partir de un entrenamiento. kind:
     *   completa   → bloques y actividades (con sus referencias a la Academia y sus textos guardados)
     *   estructura → solo los bloques (nombres, tipos, colores), sin actividades
     *   ejercicios → las actividades en un solo bloque
     * Nunca guarda fecha, horario, estado ni evaluación.
     */
    function templateFromTraining(src, opts) {
        opts = opts || {};
        var now = opts.now || new Date().toISOString();
        var id = opts.newId || Date.now();
        var parts = cloneSectionsAndItems(src, id);
        var kind = opts.kind || "completa";
        if (kind === "estructura") parts.bloques = [];
        if (kind === "ejercicios") {
            var sec = { id: uid("sec"), nombre: "Ejercicios", tipo: "ejercicio", color: "naranja", colapsada: false };
            parts.bloques.forEach(function (b) { b.seccion_id = sec.id; });
            parts.secciones = [sec];
        }
        var tpl = {
            id: id,
            es_plantilla: true,
            tipo_plantilla: kind,
            nombre: String(opts.nombre || src.nombre || "Plantilla").slice(0, 140),
            descripcion: String(opts.descripcion || "").slice(0, 500),
            categoria: String(src.categoria || "").slice(0, 60),
            duracion_objetivo: num(src.duracion_objetivo) > 0 ? Math.round(num(src.duracion_objetivo)) : null,
            objetivos: clone(src.objetivos) || { principal: "", secundarios: [], contenidos: [], reforzar: [] },
            condiciones: kind === "estructura" ? null : clone(src.condiciones) || null,
            contexto: null,
            notas_generales: kind === "completa" ? String(src.notas_generales || "") : "",
            secciones: parts.secciones,
            bloques: parts.bloques,
            origen: src.es_plantilla ? { plantilla_id: src.id } : { entrenamiento_id: src.id, fecha: src.fecha || "" },
            created_at: now,
            updated_at: now
        };
        if (!tpl.condiciones) delete tpl.condiciones;
        return flatten(tpl);
    }

    function newTemplate(data, ctx) {
        ctx = ctx || {};
        var t = newTraining(Object.assign({}, data, { fecha: "", hora: "" }), ctx);
        delete t.estado;
        delete t.ciclo_id;
        t.es_plantilla = true;
        t.tipo_plantilla = data && data.tipo_plantilla || "completa";
        t.descripcion = String(data && data.descripcion || "").slice(0, 500);
        return t;
    }

    function duplicateTemplate(tpl, ctx) {
        ctx = ctx || {};
        var c = templateFromTraining(tpl, { now: ctx.now, newId: ctx.newId, kind: "completa", nombre: ((tpl.nombre || "Plantilla") + " (copia)"), descripcion: tpl.descripcion });
        c.tipo_plantilla = tpl.tipo_plantilla || "completa";
        if (tpl.condiciones) c.condiciones = clone(tpl.condiciones);
        else delete c.condiciones;
        return c;
    }

    /** Entrenamiento nuevo (borrador) a partir de una plantilla. La plantilla no se modifica. */
    function trainingFromTemplate(tpl, data, ctx) {
        data = data || {};
        ctx = ctx || {};
        var now = ctx.now || new Date().toISOString();
        var id = ctx.newId || Date.now();
        var parts = cloneSectionsAndItems(tpl, id);
        var t = {
            id: id,
            nombre: String(data.nombre || tpl.nombre || "").slice(0, 140),
            fecha: parseLocalDate(data.fecha) ? data.fecha : "",
            hora: /^\d{2}:\d{2}$/.test(String(data.hora || "")) ? data.hora : "",
            categoria: String(data.categoria || tpl.categoria || "").slice(0, 60),
            duracion_objetivo: num(data.duracion_objetivo) > 0 ? Math.round(num(data.duracion_objetivo)) : (tpl.duracion_objetivo || null),
            estado: "borrador",
            ciclo_id: null,
            notas_generales: String(tpl.notas_generales || ""),
            objetivos: clone(tpl.objetivos) || { principal: "", secundarios: [], contenidos: [], reforzar: [] },
            secciones: parts.secciones,
            bloques: parts.bloques,
            plantilla_origen: { id: tpl.id, nombre: tpl.nombre || "" },
            created_at: now,
            updated_at: now
        };
        if (tpl.condiciones) t.condiciones = clone(tpl.condiciones);
        return flatten(t);
    }

    function filterTemplates(list, f) {
        f = f || {};
        var q = normText(f.q);
        return visible(list).filter(function (t) {
            if (f.categoria && String(t.categoria || "") !== f.categoria) return false;
            if (f.tipo && (t.tipo_plantilla || "completa") !== f.tipo) return false;
            if (q) {
                var o = t.objetivos || {};
                var hay = normText([t.nombre, t.descripcion, t.categoria, o.principal, (t.bloques || []).map(function (b) { return b.titulo; }).join(" ")].join(" "));
                if (q.split(/\s+/).some(function (tok) { return hay.indexOf(tok) < 0; })) return false;
            }
            return true;
        }).sort(function (a, b) { return String(b.updated_at || "").localeCompare(String(a.updated_at || "")); });
    }

    // ------------------------------------------------------------------
    // Historial y continuidad (solo datos registrados; nada se deduce de la fecha)
    // ------------------------------------------------------------------
    /*
     * Sesiones pasadas (fecha anterior a hoy) o marcadas como realizadas, más recientes primero.
     * f: { categoria, desde, hasta, tema, estado }
     */
    function historyList(list, today, f, topicOf) {
        f = f || {};
        var todayKey = localKey(startOfDay(today || new Date()));
        return visible(list).filter(function (t) {
            var hasDate = !!parseLocalDate(t.fecha);
            if (!(t.estado === "realizado" || (hasDate && t.fecha < todayKey))) return false;
            if (f.categoria && String(t.categoria || "") !== f.categoria) return false;
            if (f.desde && (!hasDate || t.fecha < f.desde)) return false;
            if (f.hasta && (!hasDate || t.fecha > f.hasta)) return false;
            if (f.estado === "sin" && t.estado) return false;
            if (f.estado && f.estado !== "sin" && t.estado !== f.estado) return false;
            if (f.tema && trainingTopics(t, topicOf).indexOf(f.tema) < 0) return false;
            if (f.objetivo && !matchesObjective(t, f.objetivo)) return false;
            return true;
        }).sort(function (a, b) { return sortKey(b) < sortKey(a) ? -1 : sortKey(b) > sortKey(a) ? 1 : num(b.id) - num(a.id); });
    }

    /*
     * Resumen del historial filtrado: sesiones, minutos planificados, frecuencia semanal y
     * contenidos más trabajados (minutos por tema; cada actividad cuenta una sola vez).
     */
    function historySummary(items, topicOf) {
        var minutes = 0;
        var weeks = {};
        var topics = {};
        var unclassified = 0;
        var cancelled = items.filter(function (t) { return t.estado === "cancelado"; }).length;
        items = items.filter(function (t) { return t.estado !== "cancelado"; });
        var realMinutes = 0, realKnown = 0, evaluated = 0;
        items.forEach(function (t) {
            minutes += totalMinutes(t);
            var rm = realMinutesOf(t);
            if (rm != null) { realMinutes += rm; realKnown++; }
            if (t.evaluacion) evaluated++;
            if (parseLocalDate(t.fecha)) weeks[weekRange(parseLocalDate(t.fecha)).start] = (weeks[weekRange(parseLocalDate(t.fecha)).start] || 0) + 1;
            (t.bloques || []).forEach(function (b) {
                if (isPause(b)) return;
                var topic = topicOf ? topicOf(b) : null;
                var m = num(b.duracion_minutos);
                if (topic) topics[topic] = (topics[topic] || 0) + m;
                else unclassified += m;
            });
        });
        var weekKeys = Object.keys(weeks).sort();
        var span = 0;
        if (weekKeys.length) {
            var a = parseLocalDate(weekKeys[0]), b = parseLocalDate(weekKeys[weekKeys.length - 1]);
            span = Math.round((b - a) / (7 * 86400000)) + 1;
        }
        return {
            sessions: items.length,
            minutes: minutes,
            perWeek: span ? Math.round(items.filter(function (t) { return parseLocalDate(t.fecha); }).length / span * 10) / 10 : null,
            done: items.filter(function (t) { return t.estado === "realizado"; }).length,
            topics: Object.keys(topics).map(function (k) { return { topic: k, minutes: topics[k] }; }).sort(function (x, y) { return y.minutes - x.minutes || x.topic.localeCompare(y.topic); }),
            unclassified: unclassified,
            cancelled: cancelled,
            realMinutes: realMinutes,
            realKnown: realKnown,
            evaluated: evaluated
        };
    }

    /** Sesiones anterior y siguiente de la misma categoría (por fecha), para planificar con continuidad. */
    function neighbors(list, t) {
        var c = String(t && t.categoria || "").trim();
        if (!c || !parseLocalDate(t.fecha)) return { prev: null, next: null };
        var same = visible(list).filter(function (x) { return !isArchived(x) && String(x.id) !== String(t.id) && String(x.categoria || "").trim() === c && parseLocalDate(x.fecha) && x.estado !== "cancelado"; });
        var me = sortKey(t);
        var prev = same.filter(function (x) { return sortKey(x) < me; }).sort(function (a, b) { return sortKey(b).localeCompare(sortKey(a)); })[0] || null;
        var next = same.filter(function (x) { return sortKey(x) > me; }).sort(function (a, b) { return sortKey(a).localeCompare(sortKey(b)); })[0] || null;
        return { prev: prev, next: next };
    }

    // ------------------------------------------------------------------
    // Modo cancha: ejecución real y evaluación posterior
    // ------------------------------------------------------------------
    /*
     * La ejecución se guarda aparte de lo planificado, en el mismo registro (aditivo):
     *   ejecucion = {
     *     estado: "en_curso" | "finalizada",
     *     iniciada_at, finalizada_at,          (ISO)
     *     actual: id de la actividad en pantalla,
     *     corriendo: bool, desde: epoch ms     (cuándo arrancó el tramo actual del cronómetro)
     *     items: { [id]: { estado: "pendiente"|"realizado"|"omitido", ms, extra_min } }
     *   }
     * El cronómetro no cuenta intervalos: guarda marcas de tiempo y reconstruye lo transcurrido
     * (sirve si la pantalla se apaga o el navegador pausa la pestaña). Nada de esto cambia
     * bloques, minutos ni orden del entrenamiento.
     */
    function courtItems(t) {
        var out = [];
        timeline(normalize(t)).sections.forEach(function (s) {
            s.items.forEach(function (x) { out.push({ item: x.item, section: s.section, start: x.start, end: x.end }); });
        });
        return out;
    }

    function execOf(t) { return t && t.ejecucion && typeof t.ejecucion === "object" ? t.ejecucion : null; }

    function itemState(ex, id) {
        var r = ex && ex.items && ex.items[String(id)];
        return { estado: r && r.estado || "pendiente", ms: Math.max(0, num(r && r.ms)), extra_min: num(r && r.extra_min) };
    }

    /** Milisegundos de la actividad en pantalla, incluido el tramo que está corriendo. */
    function currentElapsed(ex, nowMs) {
        if (!ex || ex.actual == null) return 0;
        var base = itemState(ex, ex.actual).ms;
        return base + (ex.corriendo && ex.desde != null ? Math.max(0, nowMs - num(ex.desde)) : 0);
    }

    function elapsedOf(ex, id, nowMs) {
        if (!ex) return 0;
        return String(ex.actual) === String(id) ? currentElapsed(ex, nowMs) : itemState(ex, id).ms;
    }

    /** Arranca (o retoma) la ejecución. No pone a correr el cronómetro: eso lo decide el entrenador. */
    function startExecution(t, nowMs) {
        var c = clone(t);
        var items = courtItems(t);
        var ex = execOf(c);
        if (!ex || ex.estado === "finalizada") {
            ex = { estado: "en_curso", iniciada_at: new Date(nowMs).toISOString(), finalizada_at: null, actual: items.length ? items[0].item.id : null, corriendo: false, desde: null, items: {} };
        }
        if (ex.actual == null || !items.some(function (x) { return String(x.item.id) === String(ex.actual); })) {
            var firstPending = items.filter(function (x) { return itemState(ex, x.item.id).estado === "pendiente"; })[0] || items[0];
            ex.actual = firstPending ? firstPending.item.id : null;
        }
        c.ejecucion = ex;
        if (c.estado !== "realizado") c.estado = "en_curso";
        return c;
    }

    /** Cierra el tramo que está corriendo dentro de la actividad actual (sin pararlo si sigue). */
    function settle(ex, nowMs, keepRunning) {
        if (ex.actual == null) return;
        var key = String(ex.actual);
        var r = Object.assign({ estado: "pendiente", ms: 0, extra_min: 0 }, ex.items[key] || {});
        if (ex.corriendo && ex.desde != null) r.ms = Math.max(0, num(r.ms)) + Math.max(0, nowMs - num(ex.desde));
        ex.items[key] = r;
        ex.desde = keepRunning && ex.corriendo ? nowMs : null;
        if (!keepRunning) ex.corriendo = false;
    }

    /*
     * Acciones del modo cancha (función pura: devuelve el entrenamiento nuevo).
     *   start | pause | resume | reset | time(+/-min) | next | prev | goto(id) | done | skip | undo(id) | finish
     */
    function courtAction(t, action, nowMs, arg) {
        var c = clone(t);
        var ex = execOf(c);
        if (!ex) { c = startExecution(c, nowMs); ex = c.ejecucion; }
        ex.items = ex.items || {};
        var items = courtItems(c);
        var idx = items.findIndex(function (x) { return String(x.item.id) === String(ex.actual); });
        function moveTo(i) {
            if (i < 0 || i >= items.length) return;
            settle(ex, nowMs, true);
            ex.actual = items[i].item.id;
            if (ex.corriendo) ex.desde = nowMs;
        }
        function nextPendingFrom(i) {
            for (var k = i + 1; k < items.length; k++) if (itemState(ex, items[k].item.id).estado === "pendiente") return k;
            return -1;
        }
        function mark(estado) {
            if (idx < 0) return;
            settle(ex, nowMs, true);
            ex.items[String(ex.actual)].estado = estado;
            var n = nextPendingFrom(idx);
            if (n >= 0) moveTo(n);
            else { ex.corriendo = false; ex.desde = null; }
        }
        switch (action) {
            case "start":
            case "resume":
                if (ex.actual != null && !ex.corriendo) { ex.corriendo = true; ex.desde = nowMs; }
                break;
            case "pause":
                settle(ex, nowMs, false);
                break;
            case "reset":
                if (ex.actual != null) {
                    var r0 = Object.assign({ estado: "pendiente", ms: 0, extra_min: 0 }, ex.items[String(ex.actual)] || {});
                    r0.ms = 0;
                    ex.items[String(ex.actual)] = r0;
                    if (ex.corriendo) ex.desde = nowMs;
                }
                break;
            case "time":
                if (ex.actual != null) {
                    var r1 = Object.assign({ estado: "pendiente", ms: 0, extra_min: 0 }, ex.items[String(ex.actual)] || {});
                    var plan = num((items[idx] || {}).item && items[idx].item.duracion_minutos);
                    r1.extra_min = Math.max(-plan, Math.min(120, num(r1.extra_min) + num(arg)));
                    ex.items[String(ex.actual)] = r1;
                }
                break;
            case "next": moveTo(idx + 1); break;
            case "prev": moveTo(idx - 1); break;
            case "goto":
                moveTo(items.findIndex(function (x) { return String(x.item.id) === String(arg); }));
                break;
            case "done": mark("realizado"); break;
            case "skip": mark("omitido"); break;
            case "undo":
                var key = String(arg != null ? arg : ex.actual);
                if (ex.items[key]) ex.items[key].estado = "pendiente";
                break;
            case "finish":
                settle(ex, nowMs, false);
                ex.estado = "finalizada";
                ex.finalizada_at = new Date(nowMs).toISOString();
                c.estado = "realizado";
                break;
        }
        return c;
    }

    /** Resumen de lo realizado frente a lo planificado. Minutos reales solo si se usó el cronómetro. */
    function executionSummary(t, nowMs) {
        var ex = execOf(t);
        var items = courtItems(t);
        var rows = items.map(function (x, i) {
            var st = itemState(ex, x.item.id);
            var ms = elapsedOf(ex, x.item.id, nowMs || 0);
            return {
                index: i, id: x.item.id, item: x.item, section: x.section,
                pause: isPause(x.item),
                planned: num(x.item.duracion_minutos),
                target: Math.max(0, num(x.item.duracion_minutos) + st.extra_min),
                extra: st.extra_min,
                ms: ms,
                estado: st.estado
            };
        });
        var realMs = rows.reduce(function (s, r) { return s + r.ms; }, 0);
        var work = rows.filter(function (r) { return !r.pause; });
        return {
            started: !!ex,
            finished: !!ex && ex.estado === "finalizada",
            current: ex ? rows.findIndex(function (r) { return String(r.id) === String(ex.actual); }) : -1,
            running: !!(ex && ex.corriendo),
            rows: rows,
            planned: rows.reduce(function (s, r) { return s + r.planned; }, 0),
            realMs: realMs,
            realMin: realMs > 0 ? Math.round(realMs / 60000) : null,
            done: work.filter(function (r) { return r.estado === "realizado"; }),
            skipped: work.filter(function (r) { return r.estado === "omitido"; }),
            pending: work.filter(function (r) { return r.estado === "pendiente"; }),
            total: work.length
        };
    }

    function fmtElapsed(ms) {
        var sec = Math.max(0, Math.floor(num(ms) / 1000));
        var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
        return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(s).padStart(2, "0");
    }

    var OBJECTIVE_RESULTS = [
        ["logrado", "Logrado"],
        ["parcial", "Parcialmente logrado"],
        ["no_logrado", "No logrado"],
        ["no_observado", "No observado"]
    ];
    var RATINGS = [[1, "Muy floja"], [2, "Floja"], [3, "Regular"], [4, "Buena"], [5, "Muy buena"]];

    function trainingObjectives(t) {
        var o = t && t.objetivos || {};
        return [o.principal].concat(Array.isArray(o.secundarios) ? o.secundarios : []).map(function (x) { return String(x || "").trim(); }).filter(Boolean);
    }

    /*
     * Evaluación posterior (opcional, rápida o detallada). Lo que no se marca queda "no_observado":
     * nunca se interpreta como no logrado. La duración real sale del cronómetro si se usó;
     * si no, la que escriba el entrenador; si no, queda sin registrar (null).
     */
    function buildEvaluation(t, data, nowMs) {
        data = data || {};
        var sum = executionSummary(t, nowMs);
        var given = data.objetivos || {};
        var valid = OBJECTIVE_RESULTS.map(function (r) { return r[0]; });
        var manual = num(data.duracion_real_min);
        var rating = Math.round(num(data.valoracion));
        var text = function (v) { return String(v || "").trim().slice(0, 2000); };
        return {
            modo: data.modo === "detallada" ? "detallada" : "rapida",
            fecha: new Date(nowMs).toISOString(),
            valoracion: rating >= 1 && rating <= 5 ? rating : null,
            objetivos: trainingObjectives(t).map(function (txt, i) {
                var r = given[i];
                return { texto: txt, resultado: valid.indexOf(r) >= 0 ? r : "no_observado" };
            }),
            duracion_real_min: manual > 0 ? Math.round(manual) : sum.realMin,
            duracion_real_origen: manual > 0 ? "manual" : sum.realMin != null ? "cronometro" : null,
            // Esfuerzo percibido de la sesión (escala 0-10). Solo lo que el entrenador cargó: nunca se estima solo.
            rpe_sesion: rpeValue(data.rpe_sesion),
            rpe_fuente: rpeValue(data.rpe_sesion) != null ? (data.rpe_fuente === "entrenador" ? "entrenador" : "jugadores") : null,
            realizados: sum.started ? sum.done.map(function (r) { return r.id; }) : null,
            omitidos: sum.started ? sum.skipped.map(function (r) { return r.id; }) : null,
            dificultades: text(data.dificultades),
            positivos: text(data.positivos),
            retomar: text(data.retomar),
            observaciones: text(data.observaciones)
        };
    }

    /** RPE de sesión válido (0 a 10, de a medio punto) o null. Vacío no es cero. */
    function rpeValue(v) {
        if (v == null || String(v).trim() === "") return null;
        var n = Number(String(v).replace(",", "."));
        if (!isFinite(n) || n < 0 || n > 10) return null;
        return Math.round(n * 2) / 2;
    }

    /**
     * Carga interna de la sesión por session-RPE: duración real (min) × RPE de la sesión, en unidades arbitrarias.
     * Devuelve null si falta la duración real o el RPE: no se infiere a partir de lo planificado.
     */
    function sessionLoad(t) {
        var ev = t && t.evaluacion;
        if (!ev || t.estado === "cancelado") return null;
        var rpe = rpeValue(ev.rpe_sesion);
        var min = realMinutesOf(t);
        if (rpe == null || min == null) return null;
        return { rpe: rpe, minutos: min, ua: Math.round(rpe * min), fuente: ev.rpe_fuente === "entrenador" ? "entrenador" : "jugadores" };
    }

    function applyEvaluation(t, evaluation) {
        var c = clone(t);
        c.evaluacion = evaluation;
        if (c.estado !== "cancelado") c.estado = "realizado";
        return c;
    }

    function ratingLabel(v) {
        var r = RATINGS.filter(function (x) { return x[0] === v; })[0];
        return r ? r[1] : "";
    }

    /** Duración real conocida: la de la evaluación, o la del cronómetro si la sesión terminó. */
    function realMinutesOf(t) {
        if (t && t.evaluacion && num(t.evaluacion.duracion_real_min) > 0) return Math.round(num(t.evaluacion.duracion_real_min));
        var ex = execOf(t);
        if (ex && ex.estado === "finalizada") {
            var s = executionSummary(t, 0);
            return s.realMin;
        }
        return null;
    }


    // ------------------------------------------------------------------
    // Fase 7 · Análisis metodológico (solo con los metadatos reales de cada ejercicio)
    // ------------------------------------------------------------------
    /*
     * infoOf(bloque) → null si la actividad no tiene ficha (propia o sin datos), o
     * { source: "fundamentos"|"tactical"|"otros", topic, tipo, opposition (true/false/undefined),
     *   decision (true/false), works: [contenidos de la ficha] }.
     * Cada minuto cuenta una sola vez en las distribuciones exclusivas (área, trabajo, oposición,
     * tipo de tarea, toma de decisiones). Los contenidos secundarios se miden aparte, como
     * presencia: un mismo minuto puede aparecer en varios contenidos.
     */
    function emptyMethod() {
        return {
            total: 0, pauses: 0, active: 0, exercises: 0, sessions: 0,
            blocks: {}, areas: {}, areaNone: 0, presence: {},
            work: { individual: 0, colectivo: 0, none: 0 },
            opposition: { con: 0, sin: 0, none: 0 },
            decision: { si: 0, no: 0, none: 0 },
            tipos: {}, tipoNone: 0
        };
    }

    function addMethod(acc, t, infoOf) {
        var tl = timeline(normalize(t));
        acc.sessions++;
        tl.sections.forEach(function (s) {
            var key = s.section.nombre || "Bloque";
            var blk = acc.blocks[key] || (acc.blocks[key] = { label: key, color: s.section.color, minutes: 0 });
            s.items.forEach(function (x) {
                var b = x.item, m = num(b.duracion_minutos);
                acc.total += m;
                if (isPause(b)) { acc.pauses += m; return; }
                acc.active += m;
                acc.exercises++;
                blk.minutes += m;
                var info = infoOf ? infoOf(b) : null;
                if (info && info.topic) acc.areas[info.topic] = (acc.areas[info.topic] || 0) + m; else acc.areaNone += m;
                if (info && info.source === "fundamentos") acc.work.individual += m;
                else if (info && info.source === "tactical") acc.work.colectivo += m;
                else acc.work.none += m;
                if (info && info.opposition === true) acc.opposition.con += m;
                else if (info && info.opposition === false) acc.opposition.sin += m;
                else acc.opposition.none += m;
                if (!info) acc.decision.none += m;
                else if (info.decision) acc.decision.si += m;
                else acc.decision.no += m;
                if (info && info.tipo) acc.tipos[info.tipo] = (acc.tipos[info.tipo] || 0) + m; else acc.tipoNone += m;
                var seen = {};
                (info && info.works || []).forEach(function (w) {
                    var k = String(w || "").trim();
                    if (!k || seen[normText(k)] || normText(k) === normText(info.topic)) return;
                    seen[normText(k)] = true;
                    var p = acc.presence[k] || (acc.presence[k] = { label: k, minutes: 0, count: 0 });
                    p.minutes += m;
                    p.count++;
                });
            });
        });
        return acc;
    }

    function finishMethod(acc) {
        var sortMin = function (a, b) { return b.minutes - a.minutes || String(a.label).localeCompare(String(b.label)); };
        var toList = function (o) { return Object.keys(o).map(function (k) { return { label: k, minutes: o[k] }; }).sort(sortMin); };
        return {
            total: acc.total, pauses: acc.pauses, active: acc.active, exercises: acc.exercises, sessions: acc.sessions,
            blocks: Object.keys(acc.blocks).map(function (k) { return acc.blocks[k]; }).filter(function (b) { return b.minutes > 0; }),
            areas: toList(acc.areas), areaNone: acc.areaNone,
            presence: Object.keys(acc.presence).map(function (k) { return acc.presence[k]; }).sort(sortMin),
            work: acc.work, opposition: acc.opposition, decision: acc.decision,
            tipos: Object.keys(acc.tipos).map(function (k) { return { id: k, minutes: acc.tipos[k] }; }).sort(function (a, b) { return b.minutes - a.minutes || a.id.localeCompare(b.id); }),
            tipoNone: acc.tipoNone,
            classified: acc.active - acc.areaNone
        };
    }

    /** Análisis de una sesión. */
    function methodology(t, infoOf) { return finishMethod(addMethod(emptyMethod(), t, infoOf)); }

    /** Análisis acumulado de varias sesiones (historial). Las canceladas no cuentan. */
    function methodologyMany(list, infoOf) {
        var acc = emptyMethod();
        (list || []).forEach(function (t) { if (t && t.estado !== "cancelado") addMethod(acc, t, infoOf); });
        return finishMethod(acc);
    }

    /** ¿El objetivo de la sesión contiene el texto buscado? (sin tildes ni mayúsculas) */
    function matchesObjective(t, q) {
        var n = normText(q);
        if (!n) return true;
        return trainingObjectives(t).some(function (o) { return normText(o).indexOf(n) >= 0; });
    }

    /*
     * Continuidad de objetivos: objetivos que aparecen en más de una sesión (mismo texto, sin
     * tildes ni mayúsculas), con el resultado de la evaluación cuando existe.
     */
    function objectiveContinuity(items) {
        var map = {};
        (items || []).forEach(function (t) {
            if (t.estado === "cancelado") return;
            var ev = t.evaluacion;
            trainingObjectives(t).forEach(function (o, i) {
                var k = normText(o);
                if (!k) return;
                var e = map[k] || (map[k] = { texto: o, sesiones: [] });
                if (e.sesiones.some(function (x) { return String(x.id) === String(t.id); })) return;
                var r = ev && Array.isArray(ev.objetivos) && ev.objetivos[i] && normText(ev.objetivos[i].texto) === k ? ev.objetivos[i].resultado : null;
                e.sesiones.push({ id: t.id, fecha: t.fecha || null, nombre: t.nombre || "", resultado: ev ? (r || "no_observado") : null });
            });
        });
        return Object.keys(map).map(function (k) { return map[k]; }).filter(function (e) { return e.sesiones.length > 1; })
            .sort(function (a, b) { return b.sesiones.length - a.sesiones.length || a.texto.localeCompare(b.texto); });
    }

    /** Resultados de los objetivos evaluados. Sin evaluación no se cuenta nada (no es "no logrado"). */
    function objectiveResults(items) {
        var out = { logrado: 0, parcial: 0, no_logrado: 0, no_observado: 0, evaluated: 0, notEvaluated: 0 };
        (items || []).forEach(function (t) {
            if (t.estado === "cancelado") return;
            if (!t.evaluacion) { out.notEvaluated++; return; }
            out.evaluated++;
            (t.evaluacion.objetivos || []).forEach(function (o) { var r = out.hasOwnProperty(o.resultado) ? o.resultado : "no_observado"; out[r]++; });
        });
        return out;
    }

    /** Contenidos a retomar anotados en las evaluaciones, del más nuevo al más viejo. */
    function pendingContents(items) {
        return (items || []).filter(function (t) { return t.estado !== "cancelado" && t.evaluacion && String(t.evaluacion.retomar || "").trim(); })
            .map(function (t) { return { id: t.id, fecha: t.fecha || null, nombre: t.nombre || "", texto: String(t.evaluacion.retomar).trim() }; });
    }

    /** Minutos por semana (planificados y, cuando se registraron, reales), en orden cronológico. */
    function weeklyTrend(items, maxWeeks) {
        var weeks = {};
        (items || []).forEach(function (t) {
            if (t.estado === "cancelado") return;
            var d = parseLocalDate(t.fecha);
            if (!d) return;
            var k = weekRange(d).start;
            var w = weeks[k] || (weeks[k] = { week: k, sessions: 0, planned: 0, real: 0, realKnown: 0 });
            w.sessions++;
            w.planned += totalMinutes(t);
            var rm = realMinutesOf(t);
            if (rm != null) { w.real += rm; w.realKnown++; }
        });
        var out = Object.keys(weeks).sort().map(function (k) { return weeks[k]; });
        return maxWeeks ? out.slice(-maxWeeks) : out;
    }

    /** Lo pendiente de la última sesión evaluada anterior (misma categoría) para retomarlo. */
    function previousPending(list, t) {
        if (!t || !t.categoria || !t.fecha) return null;
        var prev = visible(list).filter(function (x) {
            return String(x.id) !== String(t.id) && x.categoria === t.categoria && x.estado !== "cancelado" && x.fecha && x.fecha < t.fecha && x.evaluacion && String(x.evaluacion.retomar || "").trim();
        }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; })[0];
        return prev ? { id: prev.id, fecha: prev.fecha, nombre: prev.nombre || "", texto: String(prev.evaluacion.retomar).trim() } : null;
    }

    /** Nombres de las zonas de Shooting Lab (mismos ids y textos que lib/shooting/model.js; un test lo verifica). */
    var SHOT_ZONE_LABELS = {
        rim: "Cerca del aro", paint: "Pintura", mid_l: "Media distancia izquierda", mid_c: "Media distancia centro", mid_r: "Media distancia derecha",
        t3_corner_l: "Triple esquina izquierda", t3_left45: "Triple 45° izquierda", t3_front: "Triple frontal", t3_right45: "Triple 45° derecha",
        t3_corner_r: "Triple esquina derecha", ft: "Tiro libre"
    };
    function shotZoneLabel(id) { return SHOT_ZONE_LABELS[id] || ""; }

    /** Al guardar a propósito, un borrador pasa a "Preparado" si ya tiene alguna actividad (sin contar pausas). */
    function readyOnSave(t) {
        return !!t && t.estado === "borrador" && (Array.isArray(t.bloques) ? t.bloques : []).some(function (b) { return b && !isPause(b); });
    }

    return {
        STATUSES: STATUSES,
        COLORS: COLORS,
        SECTION_PRESETS: SECTION_PRESETS,
        STRUCTURES: STRUCTURES,
        LEGACY_TYPE_LABEL: LEGACY_TYPE_LABEL,
        SYNONYMS: SYNONYMS,
        uid: uid,
        clone: clone,
        colorHex: colorHex,
        statusLabel: statusLabel,
        isPause: isPause,
        isDeleted: isDeleted,
        isArchived: isArchived,
        readyOnSave: readyOnSave,
        normalize: normalize,
        flatten: flatten,
        itemsOf: itemsOf,
        findItem: findItem,
        findSection: findSection,
        addSection: addSection,
        updateSection: updateSection,
        moveSection: moveSection,
        moveSectionBy: moveSectionBy,
        duplicateSection: duplicateSection,
        removeSection: removeSection,
        restoreSection: restoreSection,
        addItem: addItem,
        moveItem: moveItem,
        moveItemBy: moveItemBy,
        duplicateItem: duplicateItem,
        removeItem: removeItem,
        restoreItem: restoreItem,
        updateItem: updateItem,
        clampMinutes: clampMinutes,
        pauseItem: pauseItem,
        customItem: customItem,
        totalMinutes: totalMinutes,
        methodology: methodology,
        methodologyMany: methodologyMany,
        matchesObjective: matchesObjective,
        objectiveContinuity: objectiveContinuity,
        objectiveResults: objectiveResults,
        pendingContents: pendingContents,
        weeklyTrend: weeklyTrend,
        previousPending: previousPending,
        exerciseCount: exerciseCount,
        fmtClock: fmtClock,
        timeline: timeline,
        parseLocalDate: parseLocalDate,
        localKey: localKey,
        weekRange: weekRange,
        addDays: addDays,
        visible: visible,
        homeStats: homeStats,
        upcomingList: upcomingList,
        recentList: recentList,
        normText: normText,
        trainingTopics: trainingTopics,
        filterTrainings: filterTrainings,
        newTraining: newTraining,
        duplicateTraining: duplicateTraining,
        tombstone: tombstone,
        mergeForSave: mergeForSave,
        expandQuery: expandQuery,
        textMatches: textMatches,
        relevance: relevance,
        buildIndex: buildIndex,
        libraryAreas: libraryAreas,
        compatState: compatState,
        searchLibrary: searchLibrary,
        recentExercises: recentExercises,
        categoriesOf: categoriesOf,
        lastConditionsFor: lastConditionsFor,
        monthGrid: monthGrid,
        weekDays: weekDays,
        shiftCursor: shiftCursor,
        eventsByDay: eventsByDay,
        categoryColor: categoryColor,
        reschedule: reschedule,
        TEMPLATE_KINDS: TEMPLATE_KINDS,
        templateFromTraining: templateFromTraining,
        newTemplate: newTemplate,
        duplicateTemplate: duplicateTemplate,
        trainingFromTemplate: trainingFromTemplate,
        filterTemplates: filterTemplates,
        historyList: historyList,
        historySummary: historySummary,
        neighbors: neighbors,
        courtItems: courtItems,
        startExecution: startExecution,
        courtAction: courtAction,
        currentElapsed: currentElapsed,
        executionSummary: executionSummary,
        fmtElapsed: fmtElapsed,
        OBJECTIVE_RESULTS: OBJECTIVE_RESULTS,
        RATINGS: RATINGS,
        trainingObjectives: trainingObjectives,
        buildEvaluation: buildEvaluation,
        applyEvaluation: applyEvaluation,
        ratingLabel: ratingLabel,
        realMinutesOf: realMinutesOf, rpeValue: rpeValue, sessionLoad: sessionLoad,
        SHOT_ZONE_LABELS: SHOT_ZONE_LABELS,
        shotZoneLabel: shotZoneLabel
    };
});
