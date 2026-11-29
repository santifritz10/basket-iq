/*
 * Basket Lab · Fundamentos · Bandeja en extensión (subárea «Extensiones» de Finalizaciones)
 *
 * Redacción original de Basket Lab en español. Las citas [S1]..[Sn] remiten a la bibliografía
 * del final. El video oficial está relacionado por tema: no revisamos su contenido minuto a minuto,
 * así que no tiene marcas de tiempo.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15). En la imagen,
 * y bajo queda a la derecha del que mira al aro.
 */
(function (root, factory) {
    var node = typeof module === "object" && module.exports;
    var Cat = node ? require("../fundamentos-catalog.js") : root && root.BasketFundCatalog;
    var T = node ? require("../drill-templates.js") : root && root.BasketDrillTemplates;
    var article = factory(Cat, T);
    if (node) module.exports = article;
    if (root) {
        if (root.BasketAcademy) root.BasketAcademy.register(article);
        else (root.BasketAcademyQueue = root.BasketAcademyQueue || []).push(article);
    }
})(typeof window !== "undefined" ? window : null, function (Cat, T) {
    "use strict";

    var O = T.O, D = T.D, HOOP = T.HOOP, E = T.coach;
    var ORANGE = "#f97316", RED = "#dc2626";

    var sources = [
        Cat.source("cdp", "S1", { used: "Capítulo oficial «Finishing Skills», enlazado en Visualizar como video relacionado." }),
        Cat.source("mini-es", "S2", { locator: "2 Enseñanza centrada en el juego (2.1–2.3, págs. 6–9)", used: "Incluir un defensor desde temprano y enseñar a partir del juego, con preguntas." })
    ];

    var lectura = {
        id: "lectura-extension",
        title: "Extender lejos de la ayuda",
        kind: "interpretation",
        intro: "El 2 gana a su defensor por la línea de fondo y la ayuda llega desde el centro. La pizarra muestra hacia dónde se aleja el balón, no la técnica del brazo.",
        spec: T.spec({ o2: O("2", 6.6, 2.2), x2: D("2", 6.0, 3.2), o5: O("5", 4.6, 10.4), x5: D("5", 3.8, 9.2) }, [
            { name: "Ventaja por la línea de fondo", note: "El 2 supera a su defensor y ataca el aro por el costado.", ball: "o2", strokes: [["dribble", "o2", [3.4, 3.6], 0.3], ["move", "x2", [4.2, 4.4]]] },
            { name: "Llega la ayuda", note: "El defensor del 5 deja a su atacante y sale a cerrar el camino al aro.", strokes: [["rotation", "x5", [2.6, 6.6]]], texts: [{ x: 2.0, y: 8.4, text: "ayuda", size: "s", color: RED }] },
            { name: "Cuerpo entre la ayuda y el balón", note: "Último apoyo hacia el aro con el hombro hacia la ayuda. El balón sube con las dos manos del lado de la línea de fondo.", strokes: [["move", "o2", [2.3, 4.8]]], zones: [T.zone(1.0, 3.6, 1.6, 1.6)] },
            { name: "Extensión", note: "El brazo derecho se estira lejos de la ayuda y deja el balón alto en el tablero. El brazo libre protege sin empujar.", zones: [], strokes: [["shot", "o2", HOOP]], texts: [{ x: 2.0, y: 3.4, text: "brazo lejos", size: "s", color: ORANGE }] }
        ])
    };

    var defs = [
        {
            id: "ej-extension-escudo",
            name: "Extensión contra el escudo",
            concepts: ["extension", "bandeja"],
            works: ["Bandeja en extensión", "Proteger el balón con el cuerpo", "Terminar con contacto"],
            short: "Absorber el contacto del escudo y alejar el balón para terminar",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
            materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador y un escudo de contacto para el entrenador",
            etapa: "iniciacion", tipo: "analitico", opposition: false,
            objective: "Automatizar el gesto de la extensión: llegar al aro con el hombro hacia el contacto, subir el balón con las dos manos del lado contrario y estirar el brazo de tiro lejos del escudo.",
            secondary: ["Hombro y cadera hacia el contacto", "Balón con las dos manos hasta el último momento", "Brazo libre que protege sin empujar"],
            players: "De 2 a 12 en una fila en el ala; el entrenador con el escudo",
            organization: "Fila en el ala derecha con balón. El entrenador, con el escudo, parado en el poste bajo del lado del centro.",
            development: "El primero dribla hacia el aro. Al llegar, el entrenador lo toca con el escudo en el hombro (sin fuerza al principio). El jugador sostiene el contacto, aleja el balón hacia la línea de fondo y termina con el brazo extendido al tablero. Toma su rebote y vuelve a la fila. A los dos minutos se cambia de lado para usar la otra mano.",
            rules: ["El escudo toca siempre el hombro, nunca el brazo de tiro", "La bandeja vale solo si el balón sube con las dos manos", "Cinco por lado y se cambia"],
            cues: ["«¡Hombro al escudo!»", "«¡Balón lejos!»", "«¡Brazo largo, arriba!»"],
            errors: ["Alejarse del contacto con todo el cuerpo y perder el equilibrio", "Llevar el balón cerca del escudo", "Empujar con el brazo libre"],
            corrections: ["Último apoyo hacia el aro, no hacia afuera", "Subir el balón del lado contrario al escudo", "Brazo libre doblado, como un escudo propio"],
            questions: ["¿De qué lado estaba el escudo y de qué lado subiste el balón?", "¿Por qué no conviene saltar hacia afuera?"],
            variants: ["Escudo desde el centro y desde la línea de fondo", "Con la mano débil", "Contacto más fuerte"],
            progressions: ["Rueda de extensiones bajo el aro", "Persecución con ayuda: extender o pasar"],
            regressions: ["Sin dribling: dos apoyos desde parado", "Sin escudo: el entrenador solo levanta la mano"],
            evaluation: ["El balón sube del lado contrario al contacto en 4 de 5", "Convierte 3 de 5 por lado con contacto suave"],
            board: {
                id: "extension-escudo",
                title: "Extensión contra el escudo",
                intro: "Fila en el ala derecha con balón. El entrenador espera con el escudo en el poste bajo, del lado del centro.",
                spec: T.spec({ e: E(2.8, 6.4), j1: O("1", 6.2, 2.2), j2: O("2", 7.0, 1.6), j3: O("3", 7.8, 1.0) }, [
                    { name: "Organización", note: "Un balón por jugador. El entrenador con el escudo cerca del aro, del lado del centro.", ball: "j1" },
                    { name: "Ataque al aro", note: "El 1 dribla hacia el aro con la mano derecha.", strokes: [["dribble", "j1", [3.4, 4.2], 0.3]] },
                    { name: "Contacto", note: "El entrenador toca el hombro izquierdo del 1 con el escudo. El 1 sostiene el contacto.", strokes: [["move", "e", [2.7, 5.4]], ["move", "j1", [2.4, 4.9]]], texts: [{ x: 3.2, y: 5.8, text: "escudo", size: "s", color: RED }] },
                    { name: "Extensión", note: "Balón lejos del escudo y brazo estirado al tablero.", strokes: [["shot", "j1", HOOP]], texts: [{ x: 2.0, y: 3.8, text: "brazo lejos", size: "s", color: ORANGE }] },
                    { name: "Rebote y vuelta", texts: [], note: "Toma su rebote y vuelve al final de la fila. Sale el siguiente.", strokes: [["move", "j1", [8.4, 0.6], -0.8], ["move", "j2", [6.2, 2.2]]] }
                ])
            }
        },
        {
            id: "ej-extension-rueda",
            name: "Rueda de extensiones bajo el aro",
            concepts: ["extension", "finger-roll"],
            works: ["Bandeja en extensión", "Las dos manos", "Coordinación cerca del aro"],
            short: "Terminar alternando lados con el brazo extendido lejos de un cono",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 6, minutes: [4, 6], solo: true,
            materials: ["Balones", "Conos"], materialsText: "Un balón y un cono en el centro de la zona, delante del aro",
            etapa: "desarrollo", tipo: "analitico", opposition: false,
            objective: "Ganar control de las dos manos en la extensión: terminar de un lado y del otro del aro sin que el balón pase por encima del cono, que hace de defensor.",
            secondary: ["Dos apoyos cortos", "Balón protegido al subir", "Tablero alto"],
            players: "De 1 a 6, uno por aro o por turnos",
            organization: "Un cono en el centro de la zona, a un metro y medio del aro, que hace de defensor. El jugador con balón a un costado del cono.",
            development: "Desde la derecha del cono, dos apoyos y extensión con la mano derecha estirada hacia la línea de fondo. Toma el balón antes de que pique dos veces, pasa por detrás del cono a la izquierda y termina con la mano izquierda. Treinta segundos seguidos y descanso.",
            rules: ["El balón nunca pasa por encima del cono", "Se cuenta solo lo que entra", "Treinta segundos por serie"],
            cues: ["«¡Lejos del cono!»", "«¡Dos manos y arriba!»", "«¡Otra vez, del otro lado!»"],
            errors: ["Terminar con el brazo doblado, cerca del cono", "Olvidar la mano débil y cambiar de mano", "Saltar hacia adelante y pasarse del aro"],
            corrections: ["Tocar el tablero con la punta de los dedos al soltar", "Decir en voz alta la mano antes de cada tiro", "Último paso corto y salto hacia arriba"],
            questions: ["¿Qué mano usaste de cada lado? ¿Por qué?", "¿Dónde tenías que soltar para que el cono no la tocara?"],
            variants: ["Con finger roll en lugar de bandeja", "El cono un paso más cerca del aro", "Competencia: cuántas en treinta segundos"],
            progressions: ["Extensión contra el escudo", "Persecución con ayuda: extender o pasar"],
            regressions: ["Sin cono", "Desde parado, un solo apoyo"],
            evaluation: ["8 de 10 sin que el balón pase por encima del cono", "Las dos manos sin cambiar de mano"],
            board: {
                id: "extension-rueda",
                title: "Rueda de extensiones",
                intro: "Un cono delante del aro hace de defensor. El jugador termina de un lado y del otro con el brazo estirado lejos del cono.",
                spec: T.spec({ j1: O("1", 2.8, 5.6) }, [
                    { name: "Organización", note: "Cono en el centro de la zona, delante del aro. El 1 con balón a la derecha del cono.", ball: "j1" },
                    { name: "Extensión con la derecha", note: "Dos apoyos cortos y la mano derecha estirada hacia la línea de fondo.", strokes: [["move", "j1", [2.2, 5.8]], ["shot", "j1", HOOP]], texts: [{ x: 1.6, y: 4.8, text: "lejos del cono", size: "s", color: ORANGE }] },
                    { name: "Cambio de lado", texts: [], note: "Toma el balón y pasa por detrás del cono hacia la izquierda.", strokes: [["move", "j1", [2.8, 9.4], 0.8]] },
                    { name: "Extensión con la izquierda", note: "Mismo gesto con la mano izquierda, del otro lado.", strokes: [["move", "j1", [2.2, 9.2]], ["shot", "j1", HOOP]] }
                ], { cones: [[2.9, 7.5]] })
            }
        },
        {
            id: "ej-extension-ayuda",
            name: "Persecución con ayuda: extender o pasar",
            concepts: ["extension", "mano-finalizacion", "drop-pass"],
            works: ["Bandeja en extensión", "Lectura de la ayuda", "Pase de dejada"],
            short: "Terminar lejos de la ayuda o dejar el balón al compañero libre",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
            objective: "Usar la extensión dentro de una lectura real: el atacante llega al aro con ventaja y una ayuda que sale desde el lado débil; si la ayuda llega a medias, termina en extensión; si se compromete del todo, deja el balón al compañero que quedó libre.",
            secondary: ["Ver la ayuda antes del último apoyo", "Proteger con el cuerpo", "Pase corto al compañero debajo del aro"],
            players: "De 4 a 12 en grupos de cuatro: dos atacantes y dos defensores",
            organization: "El 2 con balón en el ala derecha y su defensor a un brazo, un poco atrás. El 5 en el poste bajo del lado contrario con su defensor en la ayuda.",
            development: "El 2 ataca por la línea de fondo con su defensor persiguiendo. El defensor del 5 decide: ayudar a medias o ir con todo. El 2 lee: extensión lejos de la ayuda o pase de dejada al 5. Se juega hasta canasta o pérdida y se rota.",
            rules: ["El defensor del 2 persigue: no puede cortar el camino desde adelante", "El defensor de ayuda decide en cada repetición", "Canasta en extensión = 2 puntos; pase correcto y canasta del 5 = 2 puntos"],
            cues: ["«¡Mirá la ayuda!»", "«¡Lejos y arriba!»", "«¡Si viene con todo, dejala!»"],
            errors: ["Terminar contra la ayuda sin alejar el balón", "Decidir antes de ver la ayuda", "Pasar en el aire sin destino"],
            corrections: ["Último dribling con la vista arriba", "Hombro hacia la ayuda y balón al otro lado", "Pase picado corto o de dejada, con el 5 a la vista"],
            questions: ["¿Hasta dónde llegó la ayuda?", "¿Qué te dejó libre la ayuda cuando fue con todo?"],
            variants: ["La ayuda sale desde la cima", "El 2 ataca por el centro", "Con un tercer atacante en la esquina contraria"],
            progressions: ["2 contra 2 con la ayuda libre", "3 contra 3 a partir de una penetración"],
            regressions: ["Defensor del 2 pasivo", "La ayuda avisa con la voz lo que va a hacer"],
            evaluation: ["Elige bien en 3 de 5", "Convierte la mitad de sus extensiones con ayuda"],
            board: {
                id: "extension-ayuda",
                title: "Extender o pasar",
                intro: "El 2 con balón en el ala derecha, su defensor atrás. El 5 en el poste bajo contrario con su defensor en la ayuda.",
                spec: T.spec({ o2: O("2", 6.4, 2.2), x2: D("2", 6.8, 3.2), o5: O("5", 2.8, 10.2), x5: D("5", 3.4, 9.0) }, [
                    { name: "Organización", note: "El defensor del 2 persigue desde atrás; el del 5, en la ayuda.", ball: "o2" },
                    { name: "Ataque por la línea de fondo", note: "El 2 gana el camino y ataca el aro.", strokes: [["dribble", "o2", [3.2, 3.8], 0.3], ["move", "x2", [4.0, 4.6]]] },
                    { name: "Ayuda a medias", note: "El defensor del 5 da un paso sin dejar al 5: el 2 termina en extensión, lejos de la ayuda.", strokes: [["rotation", "x5", [2.8, 8.0]], ["move", "o2", [2.2, 4.8]]], texts: [{ x: 2.2, y: 8.8, text: "a medias", size: "s", color: RED }] },
                    { name: "Extensión", note: "Hombro hacia la ayuda y brazo estirado al tablero.", strokes: [["shot", "o2", HOOP]] },
                    { name: "Otra repetición: ayuda con todo", texts: [], note: "Si el defensor del 5 sale con todo hasta el camino del 2, el 5 queda libre debajo del aro.", move: { o2: [3.2, 3.8], x2: [4.0, 4.6], x5: [3.4, 9.0] }, ball: "o2", strokes: [["rotation", "x5", [2.3, 5.6]], ["move", "o5", [1.6, 9.0]]] },
                    { name: "Pase de dejada", note: "El 2 deja el balón corto al 5, que termina.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Finalización del 5", note: "El 5 recibe cerca del aro y termina.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
                ])
            }
        }
    ];

    var boards = [lectura].concat(defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; }));
    var exercises = defs.map(function (c) { return T.exercise(c, "Bandeja en extensión"); });

    var aprender = [
        {
            id: "que-es", title: "Qué es", kind: "interpretation",
            blocks: [
                { p: "La bandeja en extensión es una **finalización cerca del aro en la que el jugador estira el brazo de tiro lejos del cuerpo y del defensor**, para soltar el balón en un punto que el defensor no alcanza." },
                { p: "No es una técnica distinta de la bandeja: es la misma llegada al aro, pero el balón se aleja del contacto en lugar de subir pegado a la cara. Por eso la subárea se llama «Extensiones»: reúne las finalizaciones de brazo largo, como esta y el finger roll." }
            ]
        },
        {
            id: "para-que", title: "Para qué sirve", kind: "interpretation",
            blocks: [
                { list: ["Terminar aunque el defensor llegue a tiempo, poniendo el cuerpo entre él y el balón.", "Evitar el tapón de una ayuda que llega desde el costado.", "Seguir la jugada después de un contacto leve sin perder el equilibrio."] }
            ]
        },
        {
            id: "cuando", title: "Cuándo utilizarla", kind: "interpretation",
            blocks: [
                { p: "Cuando se llega al aro **en paralelo con el defensor o con una ayuda que viene de un costado**. Si el defensor ya está esperando delante, conviene otra opción (floater, reversa o pase). Si la ayuda se compromete del todo, el compañero que dejó suele estar libre." }
            ]
        },
        {
            id: "principios", title: "Principios técnicos", kind: "interpretation",
            blocks: [
                { steps: [
                    { title: "Ver al defensor antes del último apoyo", text: "La decisión de alejar el balón se toma con la vista arriba, no después del salto." },
                    { title: "Hombro y cadera hacia el contacto", text: "El cuerpo queda entre el defensor y el balón. El último apoyo va hacia el aro, no hacia afuera." },
                    { title: "Dos manos hasta el final", text: "El balón sube con las dos manos del lado contrario al defensor y se suelta recién arriba." },
                    { title: "Brazo largo y suave", text: "Se estira el brazo de tiro y se deja el balón con la muñeca, normalmente alto en el tablero." },
                    { title: "Brazo libre que protege", text: "Doblado, como un escudo. No empuja: si empuja, es falta." }
                ] },
                { figure: "extension-reach", caption: "Ilustración propia de Basket Lab. Esquema orientativo, no representa la biomecánica exacta." },
                { callout: "Sobre cuántos pasos se permiten en la llegada, consultá el reglamento FIBA (art. 25). No lo resumimos porque no pudimos leer el texto completo; ver «Fuentes no consultadas».", tone: "warn", title: "Reglamento" }
            ]
        },
        {
            id: "ejecutar", title: "Cómo hacerla (paso a paso)", kind: "interpretation", audience: "player",
            blocks: [
                { list: ["Mirá dónde está el defensor en el último dribling.", "Apoyá el último pie hacia el aro con el hombro hacia el defensor.", "Subí el balón con las dos manos del lado contrario al defensor.", "Estirá el brazo y soltá alto, con la muñeca, contra el tablero.", "El otro brazo, doblado, te protege. No empujes.", "Practicá las dos manos: la ayuda casi siempre viene del lado de tu mano buena."] }
            ]
        },
        {
            id: "errores", title: "Errores frecuentes", kind: "interpretation",
            blocks: [
                { table: { head: ["Error", "Qué provoca", "Corrección"], rows: [
                    ["Saltar alejándose del aro", "Tiro largo y sin equilibrio", "Último apoyo hacia el aro; se aleja el brazo, no el cuerpo"],
                    ["Soltar una mano demasiado pronto", "Robo o tapón en la subida", "Dos manos hasta arriba"],
                    ["Balón del lado del defensor", "Tapón", "Subir del lado contrario al contacto"],
                    ["Empujar con el brazo libre", "Falta en ataque", "Brazo doblado y quieto, como escudo"],
                    ["Tirar fuerte con el brazo estirado", "El balón rebota en el tablero", "Soltar suave, con la muñeca y los dedos"]
                ] } }
            ]
        },
        {
            id: "variantes", title: "Variantes", kind: "interpretation",
            blocks: [
                { list: [
                    "**Extensión al costado:** el balón se aleja hacia la línea de fondo o hacia el centro, según de dónde venga la ayuda.",
                    "**Extensión adelante:** cuando el defensor persigue por detrás, el brazo se estira hacia el aro para soltar antes de que llegue.",
                    "**Con la mano débil:** la más necesaria, porque la ayuda suele cerrar la mano buena.",
                    "**Finger roll:** finalización de brazo largo con el balón que rueda por los dedos (ficha propia).",
                    "**Elección de mano al finalizar:** decidir con qué mano terminar según el defensor (ficha propia)."
                ] }
            ]
        }
    ];

    var visualizar = [
        {
            id: "videos", title: "Video oficial relacionado", kind: "official", refs: ["S1"],
            blocks: [
                { video: "fiba-cdp-finishing", purpose: "Ver cómo plantea la WABC las habilidades de finalización cerca del aro. Es un video general de finalizaciones: no lo revisamos minuto a minuto, así que no sabemos en qué momento aparece la extensión.", observe: ["Cómo se usa el cuerpo para proteger el balón.", "Si se pide terminar con las dos manos.", "Cómo se agrega un defensor en los ejercicios."] }
            ]
        },
        {
            id: "esquema", title: "El gesto de la extensión", kind: "interpretation",
            blocks: [{ figure: "extension-reach", caption: "Cuerpo entre el defensor y el balón; el brazo de tiro se estira hacia el otro lado y el brazo libre protege." }]
        },
        "lectura-extension"
    ];

    var entrenar = [
        {
            id: "progresion", title: "Progresión orientativa", kind: "method", refs: ["S2"],
            blocks: [
                { p: "No es una secuencia obligatoria. Conviene que el defensor aparezca pronto: la extensión solo tiene sentido si hay alguien de quien alejar el balón [S2]." },
                { table: { head: ["Etapa", "Qué se busca", "Ejercicio"], rows: [
                    ["Iniciación", "El gesto con un contacto controlado", "Extensión contra el escudo"],
                    ["Desarrollo técnico", "Las dos manos, sin cambiar de mano", "Rueda de extensiones bajo el aro"],
                    ["Aplicación dinámica", "Extender o pasar según la ayuda", "Persecución con ayuda: extender o pasar"]
                ] } }
            ]
        },
        {
            id: "solo", title: "Cómo practicar solo", kind: "method", audience: "player",
            blocks: [
                { list: ["Poné una silla o un cono delante del aro como si fuera el defensor.", "Terminá de un lado y del otro sin que el balón pase por encima del cono.", "Hacé series de treinta segundos y contá las que entran con cada mano.", "Cuando salgan 8 de 10, acercá el cono un paso."] }
            ]
        },
        {
            id: "consignas", title: "Consignas y correcciones", kind: "method", audience: "coach",
            blocks: [
                { list: ["«¡Hombro al contacto!»", "«¡Balón lejos!»", "«¡Dos manos hasta arriba!»", "«¡Brazo largo, suave!»"] },
                { p: "Antes de corregir, preguntá «¿de qué lado estaba el defensor y de qué lado subiste el balón?» [S2]." }
            ]
        },
        {
            id: "adaptaciones", title: "Adaptaciones según edad y nivel", kind: "method", audience: "coach",
            blocks: [
                { table: { head: ["Grupo", "Adaptación"], rows: [
                    ["Minibásquet", "Primero la bandeja con las dos manos; la extensión aparece sola en juegos con defensor. Sin escudos de contacto"],
                    ["U13–U15", "Escudo suave y las dos manos por igual"],
                    ["U17 y mayores", "Contacto real y lectura de la ayuda: extender, cambiar de finalización o pasar"]
                ] } }
            ]
        }
    ];

    var evaluar = [
        {
            id: "criterios", title: "Criterios de observación", kind: "interpretation",
            blocks: [
                { checklist: ["Ve al defensor antes del último apoyo", "El último apoyo va hacia el aro", "Sube el balón con las dos manos del lado contrario al contacto", "Estira el brazo y suelta suave", "El brazo libre protege sin empujar", "Lo hace con las dos manos"] },
                { p: "Las casillas se guardan solo en este dispositivo. Sirven para observar, no para calificar." }
            ]
        },
        {
            id: "indicadores", title: "Indicadores de progreso", kind: "method",
            blocks: [
                { table: { head: ["Nivel", "Lo hace…"], rows: [
                    ["Inicial", "Con un contacto suave y la mano buena"],
                    ["Intermedio", "Con las dos manos y un defensor que persigue"],
                    ["Avanzado", "Elige extender, cambiar de finalización o pasar según la ayuda"]
                ] } }
            ]
        },
        {
            id: "objetivos", title: "Relación con los objetivos del jugador", kind: "method", audience: "coach",
            blocks: [
                { p: "Estos criterios pueden servir de referencia para un objetivo de finalización en **Jugadores Lab**. La evaluación la carga el entrenador; ver la ficha o el video no la cambia." }
            ]
        }
    ];

    return {
        id: "fund-extension",
        conceptId: "extension",
        sectionId: "fundamento_extension",
        title: "Bandeja en extensión",
        subtitle: "Estirar el brazo para alejar el balón del defensor: el cuerpo protege y la mano suelta lejos y arriba.",
        crumbs: "Basket Lab · Fundamentos · Finalizaciones · Extensiones",
        sectionLabel: "Fundamentos · Finalizaciones",
        playCategory: "Fundamentos",
        meta: ["Finalizaciones", "Nivel intermedio", "4 pizarras", "1 video oficial relacionado", "3 ejercicios"],
        updated: "2026-11-29",
        tabOrder: ["aprender", "visualizar", "entrenar", "evaluar", "fuentes"],
        modes: true,
        quickJumps: [
            { label: "Ir a los ejercicios", tab: "entrenar", section: "ej-extension-escudo" },
            { label: "Ver esquema, pizarra y video", tab: "visualizar" }
        ],
        ficha: {
            en: "Extension finish / reach lay-up",
            definition: "Finalización cerca del aro en la que se estira el brazo de tiro lejos del cuerpo y del defensor, con el cuerpo entre los dos, para soltar el balón donde el defensor no llega.",
            objective: "Terminar aunque el defensor o la ayuda lleguen a tiempo.",
            level: "Intermedio (parte de la bandeja).",
            prereqs: ["Bandeja"],
            applications: ["Penetración con la ayuda que llega del costado", "Llegada en paralelo con el defensor", "Finalización después de un contacto leve"],
            media: "1 video oficial de FIBA relacionado con las finalizaciones (sin marcas de tiempo), 1 esquema propio, 1 pizarra de lectura y 3 pizarras de ejercicios.",
            figure: "extension-reach",
            modeIntro: {
                player: "**Modo jugador:** cómo alejar el balón del defensor y cómo practicarlo solo.",
                coach: "**Modo entrenador:** progresión, consignas, adaptaciones por edad y criterios."
            }
        },
        tabs: { aprender: aprender, visualizar: visualizar, entrenar: entrenar, evaluar: evaluar },
        boards: boards,
        exercises: exercises,
        sources: sources,
        unavailableSources: Cat.unavailable(["wabc-online", "l1-es", "reglas-25"])
    };
});
