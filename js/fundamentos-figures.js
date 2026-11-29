/*
 * Basket Lab · Fundamentos — ilustraciones originales (SVG)
 *
 * window.BasketFundFigures.render(id) -> string SVG.
 * Dibujos propios de Basket Lab, sin imágenes de terceros. Son esquemas: muestran
 * recorridos, distancias y secuencias, no pretenden representar la biomecánica exacta.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketFundFigures = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var OR = "#ff9800";
    var OR2 = "#ffb74d";
    var LINE = "rgba(232,238,251,.55)";
    var SOFT = "rgba(232,238,251,.18)";
    var DEF = "#f87171";
    var ATT = "#60a5fa";

    function svg(vb, body, label) {
        return '<svg class="bf-svg" viewBox="' + vb + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
            "<title>" + label + "</title>" + body + "</svg>";
    }
    function ball(x, y, r) {
        r = r || 5;
        return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + OR + '"/><path d="M' + (x - r) + " " + y + "h" + 2 * r + "M" + x + " " + (y - r) + "v" + 2 * r + '" stroke="#3b1d06" stroke-width="1"/>';
    }
    function att(x, y, t) {
        return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + ATT + '"/>' + (t ? '<text x="' + x + '" y="' + (y + 3.5) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#0b1220" font-family="sans-serif">' + t + "</text>" : "");
    }
    function def(x, y) {
        return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="none" stroke="' + DEF + '" stroke-width="2.5"/><path d="M' + (x - 3.5) + " " + (y - 3.5) + "l7 7M" + (x + 3.5) + " " + (y - 3.5) + 'l-7 7" stroke="' + DEF + '" stroke-width="2"/>';
    }
    function hoop(x, y) {
        return '<path d="M' + (x - 14) + " " + (y - 9) + "h28" + '" stroke="' + LINE + '" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="6" fill="none" stroke="' + OR + '" stroke-width="2.5"/>';
    }
    function label(x, y, t, anchor, color) {
        return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '" font-size="9" fill="' + (color || "rgba(232,238,251,.85)") + '" font-family="Segoe UI, system-ui, sans-serif">' + t + "</text>";
    }
    var ARROW = '<defs><marker id="bfA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + OR + '"/></marker>' +
        '<marker id="bfD" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + DEF + '"/></marker></defs>';
    function court() {
        return '<rect x="1" y="1" width="158" height="98" rx="10" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>';
    }
    function foot(x, y, rot, txt, fill) {
        return '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || 0) + ')"><ellipse cx="0" cy="0" rx="5" ry="9" fill="' + (fill || "rgba(255,152,0,.25)") + '" stroke="' + OR + '" stroke-width="1.3"/>' +
            (txt ? '<text x="0" y="3" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="sans-serif" transform="rotate(' + -(rot || 0) + ')">' + txt + "</text>" : "") + "</g>";
    }

    var FIG = {
        // ---------------------------------------------------------- Áreas (portada)
        "area-dominio": function () {
            return svg("0 0 160 100", ARROW + court() +
                '<path d="M20 78 L52 40 L84 70 L116 32" fill="none" stroke="' + OR + '" stroke-width="2.5" stroke-dasharray="2 4" marker-end="url(#bfA)"/>' +
                '<path d="M60 22l6 10h-12z M92 86l6 -10h-12z" fill="' + OR2 + '" opacity=".7"/>' +
                ball(52, 40) + ball(84, 70) + att(20, 78) + def(126, 24), "Dominio del balón: cambios de dirección entre conos");
        },
        "area-pase": function () {
            return svg("0 0 160 100", ARROW + court() +
                '<path d="M30 70 L128 70" stroke="' + OR + '" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#bfA)"/>' +
                '<path d="M30 70 L80 92 L128 30" fill="none" stroke="' + OR2 + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#bfA)"/>' +
                def(80, 58) + att(22, 70, "1") + att(136, 70, "2") + att(136, 24, "3") + ball(32, 62, 4), "Pase y recepción: línea de pase directa y pase picado");
        },
        "area-lanzamiento": function () {
            return svg("0 0 160 100", ARROW + court() + hoop(128, 28) +
                '<path d="M36 74 Q80 -6 124 26" fill="none" stroke="' + OR + '" stroke-width="2.5" stroke-dasharray="3 4" marker-end="url(#bfA)"/>' +
                att(30, 80) + ball(40, 66, 4) + label(16, 96, "recepción y tiro", "start"), "Lanzamiento: trayectoria del tiro al aro");
        },
        "area-finalizaciones": function () {
            return svg("0 0 160 100", ARROW + court() + hoop(130, 24) +
                '<path d="M20 86 C60 84 96 70 120 36" fill="none" stroke="' + OR + '" stroke-width="2.5" marker-end="url(#bfA)"/>' +
                foot(96, 64, 40, "1") + foot(110, 50, 30, "2") + def(140, 54) + att(20, 86), "Finalizaciones: llegada al aro en dos apoyos");
        },
        "area-pies": function () {
            return svg("0 0 160 100", ARROW + court() +
                foot(64, 54, -10, "", "rgba(255,152,0,.55)") + foot(96, 54, 10) +
                '<path d="M96 30 A26 26 0 1 1 72 82" fill="none" stroke="' + OR + '" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#bfA)"/>' +
                label(64, 80, "pie de pivote") , "Juego de pies: pivote sobre un pie");
        },
        "area-poste": function () {
            return svg("0 0 160 100", ARROW + court() + hoop(80, 14) +
                '<path d="M52 6 V70 H108 V6" fill="rgba(255,152,0,.08)" stroke="' + LINE + '"/>' +
                def(98, 46) + att(114, 52, "5") + '<path d="M120 60 Q132 70 124 80" fill="none" stroke="' + OR + '" stroke-width="2" marker-end="url(#bfA)"/>' +
                ball(30, 84) + '<path d="M36 80 L106 56" stroke="' + OR + '" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#bfA)"/>', "Juego en el poste: sellado y línea de pase al poste");
        },
        "area-defensa": function () {
            return svg("0 0 160 100", ARROW + court() + hoop(80, 92) +
                att(80, 20) + ball(90, 14, 4) + def(80, 48) +
                '<path d="M66 48 H40 M94 48 H120" stroke="' + DEF + '" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#bfD)"/>' +
                '<path d="M80 30 V82" stroke="' + SOFT + '" stroke-dasharray="2 3"/>' + label(118, 70, "línea balón-aro"), "Defensa individual: entre el atacante y el aro");
        },
        "area-rebote": function () {
            return svg("0 0 160 100", ARROW + court() + hoop(80, 16) +
                '<path d="M86 18 Q110 0 118 40" fill="none" stroke="' + OR + '" stroke-width="2.2" stroke-dasharray="3 4" marker-end="url(#bfA)"/>' +
                ball(118, 46, 4) + def(96, 60) + att(102, 76) + '<path d="M90 66 Q96 74 94 82" fill="none" stroke="' + DEF + '" stroke-width="2"/>', "Rebote: lectura de la trayectoria y bloqueo");
        },

        // ---------------------------------------------------------- Crossover
        "crossover-path": function () {
            return svg("0 0 320 190", ARROW +
                '<rect x="1" y="1" width="318" height="188" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                def(160, 56) + label(160, 36, "defensor") +
                '<path d="M226 168 C220 140 206 118 196 104" fill="none" stroke="' + OR + '" stroke-width="2.5" stroke-dasharray="2 4"/>' +
                '<path d="M196 104 Q160 132 122 104" fill="none" stroke="' + OR + '" stroke-width="3" marker-end="url(#bfA)"/>' +
                '<path d="M122 104 C110 86 96 62 86 26" fill="none" stroke="' + OR2 + '" stroke-width="2.5" marker-end="url(#bfA)"/>' +
                ball(196, 104) + ball(160, 124, 4.5) + ball(122, 104) +
                label(312, 150, "1. llevar al defensor", "end") + label(312, 162, "hacia un lado", "end") +
                label(150, 140, "2. cambio de mano bajo,") + label(150, 152, "cerca y por delante") +
                label(8, 122, "3. primer paso", "start") + label(8, 134, "hacia el otro lado", "start") +
                label(160, 182, "Esquema orientativo visto desde arriba", "middle", "rgba(232,238,251,.5)"),
                "Crossover visto desde arriba: llevar al defensor, cambiar de mano bajo y por delante, atacar el otro lado");
        },

        // ---------------------------------------------------------- Catch and shoot
        "catch-shoot-sequence": function () {
            function step(x, n, t1, t2) {
                return '<rect x="' + x + '" y="18" width="88" height="120" rx="10" fill="rgba(255,152,0,.07)" stroke="' + SOFT + '"/>' +
                    '<circle cx="' + (x + 16) + '" cy="34" r="10" fill="' + OR + '"/><text x="' + (x + 16) + '" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#1a0f00" font-family="sans-serif">' + n + "</text>" +
                    label(x + 44, 112, t1) + label(x + 44, 124, t2);
            }
            return svg("0 0 400 160", ARROW +
                step(4, 1, "pies y manos listos", "antes del pase") +
                step(104, 2, "recibir con el", "cuerpo cuadrado") +
                step(204, 3, "un solo movimiento", "hacia arriba") +
                step(304, 4, "soltar y mantener", "el equilibrio") +
                // 1: dos manos en "objetivo"
                '<path d="M36 82 v-24 M60 82 v-24" stroke="' + LINE + '" stroke-width="3" stroke-linecap="round"/><path d="M30 58 h12 M54 58 h12" stroke="' + OR + '" stroke-width="3" stroke-linecap="round"/>' +
                foot(38, 96, -8) + foot(60, 96, 8) +
                // 2: balón llega
                ball(148, 64, 7) + '<path d="M110 50 L138 62" stroke="' + OR + '" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#bfA)"/>' + foot(136, 96, -8) + foot(160, 96, 8) +
                // 3: flecha vertical
                '<path d="M248 98 V54" stroke="' + OR + '" stroke-width="3" marker-end="url(#bfA)"/>' + ball(248, 100, 6) +
                // 4: arco
                '<path d="M324 92 Q350 30 380 54" fill="none" stroke="' + OR + '" stroke-width="2.2" stroke-dasharray="3 4" marker-end="url(#bfA)"/>' + foot(336, 100, -8) + foot(358, 100, 8) +
                label(200, 154, "Secuencia orientativa: muestra el orden de las acciones, no la postura exacta", "middle", "rgba(232,238,251,.5)"),
                "Catch and shoot en cuatro pasos: preparar, recibir, subir y soltar");
        },

        // ---------------------------------------------------------- Bandeja
        "bandeja-steps": function () {
            return svg("0 0 320 200", ARROW +
                '<rect x="1" y="1" width="318" height="198" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                '<path d="M190 2 V120 H300 V2" fill="rgba(255,152,0,.06)" stroke="' + LINE + '"/>' +
                '<path d="M226 16 h48" stroke="' + LINE + '" stroke-width="4"/><rect x="241" y="12" width="18" height="10" fill="none" stroke="' + OR + '" stroke-width="1.6"/>' +
                '<circle cx="250" cy="28" r="7" fill="none" stroke="' + OR + '" stroke-width="2.5"/>' +
                '<path d="M40 184 C90 176 150 150 196 108" fill="none" stroke="' + OR + '" stroke-width="2" stroke-dasharray="2 5"/>' +
                ball(150, 150, 5) + label(150, 170, "último bote") +
                foot(182, 124, 40, "1") + label(160, 112, "pie derecho", "end") +
                foot(206, 98, 35, "2", "rgba(255,152,0,.6)") + label(184, 84, "pie izquierdo:", "end") + label(184, 95, "despega", "end") +
                '<path d="M214 88 Q232 50 244 32" fill="none" stroke="' + OR + '" stroke-width="2.4" marker-end="url(#bfA)"/>' +
                label(268, 46, "mano derecha,", "start") + label(268, 58, "al cuadro", "start") + label(268, 70, "del tablero", "start") +
                label(160, 194, "Bandeja por la derecha, vista desde arriba. Por la izquierda es en espejo.", "middle", "rgba(232,238,251,.55)"),
                "Bandeja por la derecha: último bote, apoyo derecho, despegue con el izquierdo y tiro con la mano derecha al tablero");
        },

        // ---------------------------------------------------------- Closeout
        "closeout-phases": function () {
            return svg("0 0 360 170", ARROW +
                '<rect x="1" y="1" width="358" height="168" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                def(32, 70) + label(32, 96, "ayuda") +
                '<path d="M44 70 H196" stroke="' + OR + '" stroke-width="4" marker-end="url(#bfA)"/>' + label(118, 60, "carrera mientras el balón viaja") +
                '<path d="M206 70 h10 M224 70 h10 M242 70 h10" stroke="' + OR2 + '" stroke-width="4" stroke-linecap="round"/>' + label(230, 60, "pasos cortos y rápidos") +
                att(320, 70) + ball(320, 56, 4) + label(320, 96, "receptor") +
                '<path d="M262 82 V100 M308 82 V100 M262 92 H308" stroke="' + LINE + '"/>' + label(285, 112, "a un brazo") +
                '<path d="M30 132 H340" stroke="' + SOFT + '"/>' +
                label(180, 128, "Closeout largo (tirador): llegar cerca y con las manos altas", "middle", OR2) +
                label(180, 150, "Closeout corto (penetrador): frenar antes, a unos 2–3 m, para no ser superado", "middle", "rgba(232,238,251,.85)") +
                label(180, 164, "Esquema orientativo · WABC Coaches Manual, glosario", "middle", "rgba(232,238,251,.45)"),
                "Closeout: carrera, pasos cortos, llegada a un brazo de distancia; largo contra un tirador y corto contra un penetrador");
        },

        // ---------------------------------------------------------- Extensiones
        "extension-reach": function () {
            return svg("0 0 320 190", ARROW +
                '<rect x="1" y="1" width="318" height="188" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                hoop(160, 30) +
                att(160, 120, "1") + def(196, 92) + label(220, 84, "defensor", "start", DEF) +
                '<path d="M152 114 Q128 86 140 46" fill="none" stroke="' + OR + '" stroke-width="3" marker-end="url(#bfA)"/>' + ball(140, 46, 5) +
                label(118, 80, "brazo extendido,", "end") + label(118, 92, "lejos del defensor", "end") +
                '<path d="M170 116 L186 104" stroke="' + LINE + '" stroke-width="3" stroke-linecap="round"/>' + label(214, 128, "brazo libre protege", "start") + label(214, 140, "(sin empujar)", "start") +
                '<path d="M60 160 H260" stroke="' + SOFT + '"/>' +
                label(160, 172, "El cuerpo, entre el defensor y el balón;", "middle", "rgba(232,238,251,.55)") + label(160, 183, "el balón se suelta lejos y arriba.", "middle", "rgba(232,238,251,.55)"),
                "Bandeja en extensión: el cuerpo entre el defensor y el balón, el brazo de tiro estirado hacia el lado contrario y el brazo libre protegiendo");
        },
        "finger-roll": function () {
            return svg("0 0 320 190", ARROW +
                '<rect x="1" y="1" width="318" height="188" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                '<path d="M236 20 V70" stroke="' + LINE + '" stroke-width="4"/><path d="M236 52 H252" stroke="' + OR + '" stroke-width="2.5"/>' +
                '<path d="M40 170 Q90 150 120 120" fill="none" stroke="' + OR + '" stroke-dasharray="2 5" stroke-width="2"/>' + label(70, 140, "carrera") +
                '<path d="M124 116 Q150 70 186 52" fill="none" stroke="' + LINE + '" stroke-width="5" stroke-linecap="round"/>' +
                '<path d="M180 54 l12 -4 l-4 9" fill="none" stroke="' + LINE + '" stroke-width="2.5"/>' + label(150, 104, "brazo estirado,", "start") + label(150, 116, "palma hacia arriba", "start") +
                ball(198, 46, 5) + '<path d="M204 42 Q224 26 242 48" fill="none" stroke="' + OR + '" stroke-width="2" stroke-dasharray="3 3" marker-end="url(#bfA)"/>' +
                label(150, 30, "rueda por los dedos", "end", OR2) +
                label(200, 160, "Finger roll por abajo: el balón sale", "middle", "rgba(232,238,251,.55)") + label(200, 172, "rodando de la punta de los dedos.", "middle", "rgba(232,238,251,.55)"),
                "Finger roll: en carrera, brazo estirado y el balón que rueda por la punta de los dedos hacia el aro");
        },

        // ---------------------------------------------------------- Lecturas del poste
        "post-reads": function () {
            function mini(x, title, dx, dy, path, res) {
                return '<g transform="translate(' + x + ' 0)">' +
                    '<rect x="4" y="8" width="104" height="150" rx="10" fill="rgba(255,152,0,.04)" stroke="' + SOFT + '"/>' +
                    hoop(56, 26) + '<path d="M28 18 V104 H84 V18" fill="none" stroke="' + LINE + '"/>' +
                    att(76, 76, "5") + def(76 + dx, 76 + dy) +
                    '<path d="' + path + '" fill="none" stroke="' + OR + '" stroke-width="2.2" marker-end="url(#bfA)"/>' +
                    label(56, 124, title, "middle", OR2) + label(56, 140, res) + "</g>";
            }
            return svg("0 0 340 175", ARROW +
                mini(0, "lado alto", -2, 16, "M82 70 Q96 52 72 34", "→ a la línea de fondo") +
                mini(114, "lado bajo", 10, -14, "M70 72 Q50 60 56 36", "→ al centro") +
                mini(228, "detrás", 0, -16, "M76 86 Q86 104 70 106", "→ de frente y leer") +
                label(170, 170, "Dónde siente el poste al defensor y qué lado ataca.", "middle", "rgba(232,238,251,.55)"),
                "Lecturas del poste: si el defensor está del lado alto, ir hacia la línea de fondo; si está del lado bajo, ir al centro; si está detrás, girar de frente y leer");
        },
        "post-pass-out": function () {
            return svg("0 0 320 190", ARROW +
                '<rect x="1" y="1" width="318" height="188" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                hoop(160, 24) + '<path d="M120 16 V100 H200 V16" fill="none" stroke="' + LINE + '"/>' +
                att(186, 70, "5") + ball(186, 56, 4) + def(176, 82) + def(214, 92) + label(248, 104, "ayuda", "start", DEF) +
                att(270, 150, "2") + att(60, 120, "3") +
                '<path d="M226 98 L254 136" stroke="' + DEF + '" stroke-width="1.6" stroke-dasharray="3 3"/>' +
                '<path d="M194 80 L262 142" stroke="' + OR + '" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#bfA)"/>' + label(250, 70, "pase por donde", "start") + label(250, 82, "vino la ayuda", "start") +
                '<path d="M178 64 L70 116" stroke="' + OR2 + '" stroke-width="1.6" stroke-dasharray="3 5" marker-end="url(#bfA)"/>' + label(96, 84, "o al lado débil", "middle", OR2) +
                label(160, 172, "Si nadie ayuda, el poste ataca; si llega la ayuda,", "middle", "rgba(232,238,251,.55)") + label(160, 183, "el balón sale hacia el compañero libre.", "middle", "rgba(232,238,251,.55)"),
                "Pase desde el poste: cuando llega la ayuda, el pase sale hacia el compañero que dejó libre el defensor que ayudó");
        },

        // ---------------------------------------------------------- Lectura de trayectoria
        "rebound-trajectory": function () {
            return svg("0 0 320 190", ARROW +
                '<rect x="1" y="1" width="318" height="188" rx="12" fill="rgba(255,152,0,.05)" stroke="' + SOFT + '"/>' +
                hoop(160, 28) + '<path d="M118 20 V104 H202 V20" fill="none" stroke="' + LINE + '"/>' +
                att(40, 140, "2") + label(40, 160, "tirador") +
                '<path d="M48 132 Q100 20 152 30" fill="none" stroke="' + OR + '" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#bfA)"/>' +
                '<path d="M168 32 Q230 30 250 92" fill="none" stroke="' + OR2 + '" stroke-width="2" stroke-dasharray="2 4" marker-end="url(#bfA)"/>' +
                '<ellipse cx="252" cy="104" rx="40" ry="22" fill="rgba(255,152,0,.14)" stroke="' + OR2 + '" stroke-dasharray="3 3"/>' +
                label(252, 108, "zona probable", "middle", OR2) +
                label(252, 140, "tiro desde el costado:", "middle") + label(252, 152, "suele caer del otro lado", "middle") +
                label(160, 172, "Orientación habitual, no regla: tiro largo, rebote", "middle", "rgba(232,238,251,.55)") + label(160, 183, "largo. Leer el arco y salir con el tiro.", "middle", "rgba(232,238,251,.55)"),
                "Lectura de trayectoria: un tiro desde el costado suele caer del lado contrario y un tiro largo da un rebote largo; es una orientación, no una regla");
        }
    };

    function render(id) {
        return FIG[id] ? FIG[id]() : "";
    }

    return { render: render, ids: Object.keys(FIG) };
});
