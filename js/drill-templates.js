/*
 * Basket Lab · Plantillas de organización para pizarras de ejercicios
 *
 * window.BasketDrillTemplates (también requerible desde Node).
 *
 * Funciones puras que arman piezas repetidas de una pizarra (filas, conos, puertas, carriles,
 * estaciones, parejas). Cada ejercicio sigue definiendo sus propias posiciones, trazos y notas:
 * las plantillas solo evitan copiar coordenadas a mano. El resultado es el mismo `spec` que
 * entiende BasketAcademy.boardFromSpec, así que no hay un motor nuevo.
 *
 * Coordenadas en metros sobre media cancha FIBA girada (rotation 90): x es la distancia a la
 * línea de fondo (0 a 14, media cancha) e y va de una banda a la otra (0 a 15). El aro está
 * en (1.575, 7.5). En la pizarra, y bajo queda a la derecha del que mira al aro.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketDrillTemplates = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var VIEW = { court: "half", rotation: 90 };
    var HOOP = [1.575, 7.5];
    var COACH = "#6b7280";

    function r2(n) { return Math.round(n * 100) / 100; }
    function player(team, label, x, y, extra) {
        var p = { team: team, label: String(label), x: r2(x), y: r2(y) };
        if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
        return p;
    }
    function O(label, x, y) { return player("offense", label, x, y); }
    function D(label, x, y) { return player("defense", label, x, y); }
    /** Entrenador o pasador fijo: se dibuja en gris para no confundirlo con un jugador. */
    function coach(x, y, label) { return player("offense", label || "E", x, y, { color: COACH, name: "Entrenador" }); }

    /**
     * Fila de jugadores: n jugadores desde (x, y) separados (dx, dy).
     * Devuelve { ids, players } con ids prefix1..prefixN y etiquetas desde `firstLabel`.
     */
    function line(prefix, n, x, y, dx, dy, firstLabel, team) {
        var players = {};
        var ids = [];
        for (var i = 0; i < n; i++) {
            var id = prefix + (i + 1);
            ids.push(id);
            players[id] = player(team || "offense", (firstLabel || 1) + i, x + dx * i, y + dy * i);
        }
        return { ids: ids, players: players };
    }

    /** Conos en línea recta, de (x0, y0) a (x1, y1), n conos incluidos los extremos. */
    function coneLine(x0, y0, x1, y1, n) {
        var out = [];
        for (var i = 0; i < n; i++) {
            var t = n === 1 ? 0 : i / (n - 1);
            out.push([r2(x0 + (x1 - x0) * t), r2(y0 + (y1 - y0) * t)]);
        }
        return out;
    }

    /** Conos en zigzag a lo largo de x, alternando entre yA e yB. */
    function zigzag(x0, x1, yA, yB, n) {
        return coneLine(x0, 0, x1, 0, n).map(function (c, i) { return [c[0], i % 2 ? yB : yA]; });
    }

    /** Puertas: pares de conos separados `gap` metros, centradas en cada punto. */
    function gates(centers, gap) {
        var out = [];
        centers.forEach(function (c) { out.push([c[0], r2(c[1] - gap / 2)], [c[0], r2(c[1] + gap / 2)]); });
        return out;
    }

    /** Carril marcado con conos en sus cuatro esquinas (x de x0 a x1, y de y0 a y1). */
    function lane(x0, x1, y0, y1) { return [[x0, y0], [x0, y1], [x1, y0], [x1, y1]]; }

    /** Zona rectangular (para espacios de trabajo, estaciones o cuadrados de 1c1). */
    function zone(x, y, w, h, color) { return { x: r2(x), y: r2(y), w: r2(w), h: r2(h), color: color || "#f97316" }; }

    /** Punto intermedio entre dos posiciones, desplazado `side` metros hacia un costado. */
    function toward(a, b, t, side) {
        var x = a[0] + (b[0] - a[0]) * t;
        var y = a[1] + (b[1] - a[1]) * t;
        if (side) {
            var dx = b[0] - a[0];
            var dy = b[1] - a[1];
            var len = Math.hypot(dx, dy) || 1;
            x += (-dy / len) * side;
            y += (dx / len) * side;
        }
        return [r2(x), r2(y)];
    }

    /** Une jugadores de varias plantillas en un solo diccionario. */
    function merge() {
        var out = {};
        Array.prototype.forEach.call(arguments, function (src) {
            var p = src && src.players ? src.players : src;
            Object.keys(p || {}).forEach(function (k) { out[k] = p[k]; });
        });
        return out;
    }

    /** Spec completo: vista de media cancha salvo que se indique otra. */
    function spec(players, phases, opts) {
        opts = opts || {};
        var s = { view: opts.view || VIEW, players: players, phases: phases };
        if (opts.cones) s.cones = opts.cones;
        return s;
    }

    return {
        VIEW: VIEW,
        HOOP: HOOP,
        COACH: COACH,
        O: O,
        D: D,
        coach: coach,
        line: line,
        coneLine: coneLine,
        zigzag: zigzag,
        gates: gates,
        lane: lane,
        zone: zone,
        toward: toward,
        merge: merge,
        spec: spec
    };
});
