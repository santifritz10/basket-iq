/*
 * Basket Lab · Auditoría de cobertura de ejercicios
 *
 * Recorre el catálogo real (áreas, subáreas y conceptos de Fundamentos) y todos los ejercicios
 * de la Academia, y calcula qué está completo y qué falta. No inventa datos: cada número sale
 * de los registros. Se usa desde las pruebas (tests/exercise-audit.test.mjs) y desde
 * scripts/audit-ejercicios.mjs, que escribe la matriz de cobertura en docs/.
 *
 * window.BasketExerciseAudit.run({ catalog, articles, exercises, board, academy, minPerConcept, targetPerConcept })
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketExerciseAudit = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var MIN_PER_CONCEPT = 3;
    var TARGET_PER_CONCEPT = 5;

    function list(v) {
        if (Array.isArray(v)) return v.filter(function (x) { return x != null && String(x).trim(); });
        return v ? [v] : [];
    }
    function text(v) { return typeof v === "string" && v.trim().length > 0; }

    /** Comprobaciones de una pizarra: se genera, tiene fases, un solo balón, todo dentro de la cancha y referencias válidas. */
    function checkBoard(def, Board, Academy) {
        var problems = [];
        if (!def || !def.spec) return { ok: false, phases: 0, problems: ["pizarra inexistente"] };
        var spec = def.spec;
        var players = spec.players || {};
        (spec.phases || []).forEach(function (ph, i) {
            (ph.strokes || []).forEach(function (s) {
                if (typeof s[1] === "string" && !players[s[1]]) problems.push("fase " + (i + 1) + ": jugador inexistente " + s[1]);
                if (typeof s[2] === "string" && !players[s[2]]) problems.push("fase " + (i + 1) + ": destino inexistente " + s[2]);
            });
            if (typeof ph.ball === "string" && !players[ph.ball]) problems.push("fase " + (i + 1) + ": balón en jugador inexistente " + ph.ball);
            Object.keys(ph.move || {}).forEach(function (id) { if (!players[id]) problems.push("fase " + (i + 1) + ": move de jugador inexistente " + id); });
        });
        var doc;
        try { doc = Academy.boardFromSpec(spec, Board); } catch (e) { return { ok: false, phases: 0, problems: problems.concat(["no se puede generar: " + e.message]) }; }
        var n = doc.phases.length;
        if (!n) problems.push("sin fases");
        var maxX = spec.view && spec.view.court === "full" ? 28 : 14;
        if (Board && Board.sampleFrame && n) {
            outer:
            for (var pos = 0; pos <= n - 1; pos += 0.25) {
                var f = Board.sampleFrame(doc, pos);
                if (f.objects.filter(function (o) { return o.kind === "ball"; }).length > 1) { problems.push("más de un balón en la fase " + (Math.floor(pos) + 1)); break; }
                for (var k = 0; k < f.objects.length; k++) {
                    var o = f.objects[k];
                    if (!(isFinite(o.x) && isFinite(o.y))) { problems.push("posición inválida " + o.id); break outer; }
                    if (o.x < -0.5 || o.x > maxX + 0.5 || o.y < -0.5 || o.y > 15.5) { problems.push(o.id + " fuera de la cancha en la fase " + (Math.floor(pos) + 1)); break outer; }
                }
            }
        }
        var named = doc.phases.filter(function (p) { return text(p.name) && text(p.note); }).length;
        if (n && named < n) problems.push((n - named) + " fase(s) sin nombre o explicación");
        return { ok: problems.length === 0, phases: n, problems: problems };
    }

    /** Estado de un ejercicio según la definición de «ejercicio completo». */
    function auditExercise(item, deps) {
        var Ex = deps.exercises;
        var ex = item.ex;
        var a = item.article;
        var m = ex.meta || {};
        var boardDef = ex.board ? (a.boards || []).filter(function (b) { return b.id === ex.board; })[0] : null;
        var board = ex.board ? checkBoard(boardDef, deps.board, deps.academy) : { ok: false, phases: 0, problems: [] };
        var block = null;
        var plannerError = null;
        try { block = Ex.buildBlock(item, {}); } catch (e) { plannerError = e.message; }
        var r = {
            key: item.key,
            name: ex.name,
            article: a.id,
            concepts: list(m.fundamentos),
            level: m.level || ex.level || "",
            ficha: !!(Ex.routeFor(item.key) && Ex.keyFromRoute(Ex.routeFor(item.key)) === item.key),
            objective: text(ex.objective),
            organization: text(ex.organization),
            development: text(ex.development),
            cues: list(ex.cues).length > 0,
            errors: list(ex.errors).length > 0,
            corrections: list(ex.corrections).length > 0,
            success: list(ex.evaluation).length > 0,
            duration: Array.isArray(m.minutes) && m.minutes.length > 0,
            materials: Array.isArray(m.materials),
            players: m.minPlayers != null,
            variants: Ex.variantList(ex).length > 0,
            board: !!ex.board && board.ok,
            boardProblems: ex.board ? board.problems : ["sin pizarra"],
            phases: board.phases,
            animated: board.ok && board.phases >= 2,
            interactive: Ex.visualLevel(item) >= 3,
            planner: !!(block && block.academy_ref && block.academy_ref.exercise_key === item.key && block.duracion_minutos > 0),
            plannerError: plannerError,
            pdf: !!(block && block.academy_ref && block.academy_ref.board_id && board.ok),
            provenance: Ex.provenance(ex).id
        };
        // Variantes con pizarra propia: también tienen que ser válidas.
        r.variantBoardProblems = [];
        Object.keys(ex.variantBoards || {}).forEach(function (vk) {
            var def = (a.boards || []).filter(function (b) { return b.id === ex.variantBoards[vk]; })[0];
            var c = checkBoard(def, deps.board, deps.academy);
            if (!c.ok) r.variantBoardProblems.push(vk + ": " + c.problems.join("; "));
        });
        var missing = [];
        [["objective", "objetivo"], ["organization", "organización"], ["development", "desarrollo"], ["cues", "consignas"], ["errors", "errores frecuentes"],
            ["corrections", "correcciones"], ["success", "criterios de éxito"], ["duration", "duración"], ["materials", "materiales"], ["players", "cantidad de jugadores"],
            ["variants", "variantes"], ["board", "pizarra válida"], ["planner", "alta al entrenamiento"], ["pdf", "representación para PDF"]].forEach(function (f) {
            if (!r[f[0]]) missing.push(f[1]);
        });
        if (r.variantBoardProblems.length) missing.push("pizarra de variante inválida");
        r.missing = missing;
        r.complete = missing.length === 0;
        return r;
    }

    function run(deps) {
        var Cat = deps.catalog;
        var Ex = deps.exercises;
        var minPer = deps.minPerConcept || MIN_PER_CONCEPT;
        var target = deps.targetPerConcept || TARGET_PER_CONCEPT;
        var articles = deps.articles || [];
        var issues = [];

        // Ejercicios sin datos de planificación: no se pueden añadir al entrenamiento.
        articles.forEach(function (a) {
            (a.exercises || []).forEach(function (ex) { if (!ex.meta) issues.push({ type: "sin-meta", ref: a.id + ":" + ex.id, msg: "Ejercicio sin datos de planificación (meta)" }); });
        });
        var items = Ex.collect(articles);
        var keys = {};
        items.forEach(function (it) {
            if (keys[it.key]) issues.push({ type: "id-duplicado", ref: it.key, msg: "Identificador de ejercicio repetido" });
            keys[it.key] = true;
        });
        articles.forEach(function (a) {
            var seen = {};
            (a.boards || []).forEach(function (b) {
                if (seen[b.id]) issues.push({ type: "pizarra-duplicada", ref: a.id + ":" + b.id, msg: "Identificador de pizarra repetido" });
                seen[b.id] = true;
            });
        });
        var conceptIds = {};
        Cat.CONCEPTS.forEach(function (c) { conceptIds[c.id] = c; });
        var exRows = items.map(function (it) { return auditExercise(it, deps); });
        var byKey = {};
        exRows.forEach(function (r) { byKey[r.key] = r; });
        exRows.forEach(function (r) {
            r.concepts.forEach(function (cid) { if (!conceptIds[cid]) issues.push({ type: "referencia-invalida", ref: r.key, msg: "Concepto inexistente: " + cid }); });
        });
        // Enlaces a ejercicios compartidos dentro de las fichas.
        articles.forEach(function (a) {
            Object.keys(a.tabs || {}).forEach(function (t) {
                (a.tabs[t] || []).forEach(function (sec) {
                    if (!sec || typeof sec !== "object") return;
                    (sec.blocks || []).forEach(function (b) {
                        var l = b && b.exerciseLink;
                        if (l && !byKey[l.article + ":" + l.id]) issues.push({ type: "referencia-invalida", ref: a.id, msg: "Enlace a ejercicio inexistente: " + l.article + ":" + l.id });
                    });
                });
            });
        });

        // Ejercicios por concepto: los de su ficha principal y los que lo declaran en meta.fundamentos.
        function exercisesForConcept(c) {
            var out = [];
            items.forEach(function (it) {
                if (it.article.conceptId === c.id || list((it.ex.meta || {}).fundamentos).indexOf(c.id) >= 0) out.push(byKey[it.key]);
            });
            return out;
        }

        var conceptRows = Cat.CONCEPTS.map(function (c) {
            var exs = exercisesForConcept(c);
            var complete = exs.filter(function (r) { return r.complete; });
            var row = {
                id: c.id,
                name: c.name,
                area: c.area,
                sub: c.sub,
                subName: Cat.subName ? Cat.subName(c.area, c.sub) : c.sub,
                level: c.level,
                hasArticle: articles.some(function (a) { return a.conceptId === c.id; }),
                exercises: exs.length,
                exerciseKeys: exs.map(function (r) { return r.key; }),
                withBoard: exs.filter(function (r) { return r.board; }).length,
                animated: exs.filter(function (r) { return r.animated; }).length,
                interactive: exs.filter(function (r) { return r.interactive; }).length,
                planner: exs.filter(function (r) { return r.planner; }).length,
                pdf: exs.filter(function (r) { return r.pdf; }).length,
                completeExercises: complete.length,
                variants: (c.variants || []).length
            };
            row.status = !exs.length ? "sin-ejercicios" : complete.length >= minPer && complete.length === exs.length ? (complete.length >= target ? "objetivo" : "minimo") : exs.length < minPer ? "insuficiente" : "incompleto";
            row.complete = row.status === "minimo" || row.status === "objetivo";
            return row;
        });

        var areas = Cat.AREAS.map(function (a) {
            var cs = conceptRows.filter(function (c) { return c.area === a.id; });
            var exKeys = {};
            cs.forEach(function (c) { c.exerciseKeys.forEach(function (k) { exKeys[k] = true; }); });
            var ers = Object.keys(exKeys).map(function (k) { return byKey[k]; });
            var subs = a.subs.map(function (s) {
                // Un concepto aparece en su subárea principal y en las que declara en `also` (sin duplicar la ficha).
                var sc = conceptRows.filter(function (c) {
                    var src = conceptIds[c.id];
                    return (c.area === a.id && c.sub === s[0]) || (src.also || []).some(function (x) { return x[0] === a.id && x[1] === s[0]; });
                });
                return { id: s[0], name: s[1], concepts: sc.length, conceptIds: sc.map(function (c) { return c.id; }), withExercises: sc.filter(function (c) { return c.exercises > 0; }).length, complete: sc.filter(function (c) { return c.complete; }).length };
            });
            var done = cs.filter(function (c) { return c.complete; }).length;
            return {
                id: a.id,
                name: a.name,
                subareas: a.subs.length,
                subareaRows: subs,
                concepts: cs.length,
                conceptsWithExercises: cs.filter(function (c) { return c.exercises > 0; }).length,
                conceptsComplete: done,
                conceptsPending: cs.length - done,
                exercises: ers.length,
                withBoard: ers.filter(function (r) { return r.board; }).length,
                animated: ers.filter(function (r) { return r.animated; }).length,
                interactive: ers.filter(function (r) { return r.interactive; }).length,
                planner: ers.filter(function (r) { return r.planner; }).length,
                pdf: ers.filter(function (r) { return r.pdf; }).length,
                coverage: cs.length ? Math.round((done / cs.length) * 1000) / 10 : 0
            };
        });

        exRows.forEach(function (r) {
            if (!r.board) issues.push({ type: "sin-pizarra", ref: r.key, msg: r.boardProblems.join("; ") || "sin pizarra" });
            if (!r.planner) issues.push({ type: "planificador", ref: r.key, msg: r.plannerError || "no genera un bloque válido" });
            r.variantBoardProblems.forEach(function (p) { issues.push({ type: "pizarra-variante", ref: r.key, msg: p }); });
        });
        var orphan = exRows.filter(function (r) { return !conceptRows.some(function (c) { return c.exerciseKeys.indexOf(r.key) >= 0; }); });

        var totals = {
            areas: Cat.AREAS.length,
            subareas: Cat.AREAS.reduce(function (s, a) { return s + a.subs.length; }, 0),
            concepts: conceptRows.length,
            conceptVariants: conceptRows.reduce(function (s, c) { return s + c.variants; }, 0),
            conceptsWithExercises: conceptRows.filter(function (c) { return c.exercises > 0; }).length,
            conceptsWithoutExercises: conceptRows.filter(function (c) { return c.exercises === 0; }).length,
            conceptsAtMinimum: conceptRows.filter(function (c) { return c.complete; }).length,
            conceptsAtTarget: conceptRows.filter(function (c) { return c.status === "objetivo"; }).length,
            exercises: exRows.length,
            exercisesComplete: exRows.filter(function (r) { return r.complete; }).length,
            withBoard: exRows.filter(function (r) { return r.board; }).length,
            animated: exRows.filter(function (r) { return r.animated; }).length,
            interactive: exRows.filter(function (r) { return r.interactive; }).length,
            planner: exRows.filter(function (r) { return r.planner; }).length,
            pdf: exRows.filter(function (r) { return r.pdf; }).length,
            orphanExercises: orphan.length,
            exercisesNeeded: conceptRows.reduce(function (s, c) { return s + Math.max(0, minPer - c.completeExercises); }, 0)
        };
        var subRows = [];
        areas.forEach(function (a) { a.subareaRows.forEach(function (sr) { subRows.push({ area: a.id, areaName: a.name, id: sr.id, name: sr.name, concepts: sr.concepts, withExercises: sr.withExercises, complete: sr.complete }); }); });
        totals.subareasWithoutConcepts = subRows.filter(function (x) { return x.concepts === 0; }).length;
        totals.subareasWithExercises = subRows.filter(function (x) { return x.withExercises > 0; }).length;
        totals.subareasComplete = subRows.filter(function (x) { return x.concepts > 0 && x.complete === x.concepts; }).length;
        totals.coverage = totals.concepts ? Math.round((totals.conceptsAtMinimum / totals.concepts) * 1000) / 10 : 0;

        return {
            minPerConcept: minPer,
            targetPerConcept: target,
            totals: totals,
            areas: areas,
            concepts: conceptRows,
            exercises: exRows,
            subareas: subRows,
            // Subáreas del menú que todavía no tienen ninguna tarjeta de concepto: no pueden mostrar ejercicios.
            structuralGaps: subRows.filter(function (x) { return x.concepts === 0; }),
            orphans: orphan.map(function (r) { return r.key; }),
            issues: issues,
            // Lo que una máquina no puede decidir: queda para revisión pedagógica humana.
            manualReview: [
                "Que los ejercicios de un concepto representen etapas metodológicas distintas (no solo variaciones de forma).",
                "Que la pizarra coincida con la explicación escrita (cantidad de conos, roles y trayectorias): la auditoría solo valida que sea dibujable y coherente en lo geométrico.",
                "Pertinencia del nivel y de la categoría sugerida.",
                "Calidad del PDF impreso (legibilidad de flechas y números)."
            ]
        };
    }

    return { run: run, checkBoard: checkBoard, auditExercise: auditExercise, MIN_PER_CONCEPT: MIN_PER_CONCEPT, TARGET_PER_CONCEPT: TARGET_PER_CONCEPT };
});
