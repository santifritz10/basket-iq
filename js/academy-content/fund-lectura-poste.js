/*
 * Basket Lab · Fundamentos · Lectura del defensor en el poste (subárea «Lecturas» de Juego en el poste)
 *
 * Redacción original de Basket Lab en español. Las citas [S1]..[Sn] remiten a la bibliografía
 * del final. Sin video: no encontramos uno oficial sobre el juego en el poste cuya existencia y
 * permiso de inserción pudiéramos comprobar (la serie WABC de FIBA no tiene un capítulo del tema).
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15). En la imagen,
 * y bajo queda a la derecha del que mira al aro. «Lado alto» es el lado de la línea de tiros
 * libres (x mayor); «lado bajo», el de la línea de fondo.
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
        Cat.source("wabc-l2-2-1-5", "S1"),
        Cat.source("mini-es", "S2", { locator: "2 Enseñanza centrada en el juego (2.1–2.3, págs. 6–9)", used: "Incluir un defensor desde temprano y enseñar a partir del juego, con preguntas." })
    ];

    var lecturaAlto = {
        id: "lectura-lado-alto",
        title: "Defensor del lado alto: a la línea de fondo",
        kind: "interpretation",
        intro: "El 5 recibe en el poste bajo derecho con su defensor apoyado del lado de la línea de tiros libres. La pizarra muestra la lectura, no la técnica del giro.",
        spec: T.spec({ o2: O("2", 6.4, 1.8), o5: O("5", 2.6, 4.5), x5: D("5", 3.3, 4.9) }, [
            { name: "Sentir al defensor", note: "Antes de recibir, el 5 siente con la espalda y el brazo dónde está apoyado el defensor: del lado alto.", ball: "o2", texts: [{ x: 4.0, y: 5.6, text: "lado alto", size: "s", color: RED }] },
            { name: "Recepción", note: "El 2 pasa al poste. El 5 recibe con las dos manos y el balón protegido.", strokes: [["pass", "o2", "o5"]] },
            { name: "Atacar el lado libre", note: "Como el defensor tapa el centro, el lado libre es la línea de fondo: drop step hacia el aro.", ball: "o5", strokes: [["move", "o5", [1.7, 5.4], -0.3]], zones: [T.zone(1.0, 4.4, 1.4, 1.6)] },
            { name: "Finalización", note: "Termina con la mano lejos del defensor.", zones: [], strokes: [["shot", "o5", HOOP]] }
        ])
    };

    var lecturaBajo = {
        id: "lectura-lado-bajo",
        title: "Defensor del lado bajo: al centro",
        kind: "interpretation",
        intro: "Misma recepción, pero el defensor está apoyado del lado de la línea de fondo.",
        spec: T.spec({ o2: O("2", 6.4, 1.8), o5: O("5", 2.6, 4.5), x5: D("5", 1.9, 4.2) }, [
            { name: "Sentir al defensor", note: "El defensor tapa la línea de fondo: el lado libre es el centro.", ball: "o2", texts: [{ x: 1.4, y: 3.4, text: "lado bajo", size: "s", color: RED }] },
            { name: "Recepción", note: "Pase al poste.", strokes: [["pass", "o2", "o5"]] },
            { name: "Al centro", note: "Paso hacia el centro de la zona, hombro hacia el defensor.", ball: "o5", strokes: [["move", "o5", [2.9, 6.3], 0.3]] },
            { name: "Gancho", note: "Gancho con la mano lejos del defensor.", strokes: [["shot", "o5", HOOP]], texts: [{ x: 3.6, y: 7.0, text: "gancho", size: "s", color: ORANGE }] }
        ])
    };

    var defs = [
        {
            id: "ej-poste-sentir",
            name: "Sentir y decir: ¿dónde está mi defensor?",
            concepts: ["lectura-defensor-poste", "drop-step", "hook-shot"],
            works: ["Lectura del defensor en el poste", "Drop step", "Gancho"],
            short: "Sentir dónde está el defensor sin mirarlo y atacar el lado libre",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 9, minutes: [6, 8],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "iniciacion", tipo: "descubrimiento", opposition: true,
            objective: "Aprender a leer al defensor del poste por el contacto, sin darse vuelta: el poste dice en voz alta dónde está («arriba», «abajo», «atrás») y ataca el lado libre.",
            secondary: ["Contacto con la espalda y el antebrazo", "Recepción con las dos manos", "Decisión antes de girar"],
            players: "Grupos de tres: poste, defensor y pasador; rotan",
            organization: "El poste en el poste bajo, de espaldas al aro. El defensor detrás, que se apoya de un lado según la seña del entrenador. El pasador en el ala con balón.",
            development: "El entrenador, detrás del poste, le marca al defensor dónde apoyarse. El poste no puede mirar. Al recibir el pase, dice el lado y ataca: defensor arriba, drop step a la línea de fondo; defensor abajo, al centro con gancho; defensor atrás, giro de frente y lectura. El defensor acompaña sin tapar al principio.",
            rules: ["El poste no puede mirar atrás antes de recibir", "Tiene que decir el lado antes de moverse", "Lado bien dicho y movimiento correcto = punto"],
            cues: ["«¡Sentilo!»", "«¡Decilo!»", "«¡Al lado libre!»"],
            errors: ["Darse vuelta para mirar al defensor", "Moverse antes de recibir", "Atacar hacia el lado donde está apoyado"],
            corrections: ["Antebrazo y espalda en contacto todo el tiempo", "Recibir, sentir y recién después moverse", "Preguntarse «¿qué lado me tapa?»"],
            questions: ["¿Cómo te diste cuenta de dónde estaba?", "¿Qué lado te quedaba libre?"],
            variants: ["El defensor cambia de lado mientras viaja el pase", "Desde el poste bajo izquierdo", "Con tiempo: tres segundos para decidir"],
            progressions: ["1 contra 1 en el poste con defensor libre", "Defensor por delante: sellar y pase alto"],
            regressions: ["Sin pase: el poste empieza con el balón", "El entrenador dice el lado en voz alta"],
            evaluation: ["Dice bien el lado en 4 de 5", "Ataca el lado libre en 4 de 5"],
            board: {
                id: "poste-sentir",
                title: "Sentir y decir",
                intro: "El 5 en el poste bajo, de espaldas, sin mirar. El entrenador le marca al defensor de qué lado apoyarse.",
                spec: T.spec({ e: E(1.0, 3.2), o2: O("2", 6.4, 1.8), o5: O("5", 2.6, 4.5), x5: D("5", 3.3, 4.9) }, [
                    { name: "Organización", note: "El entrenador, detrás, marca el lado al defensor. Esta vez: arriba.", ball: "o2", texts: [{ x: 4.0, y: 5.6, text: "arriba", size: "s", color: RED }] },
                    { name: "Pase", note: "El 2 pasa al poste. El 5 recibe sin mirar atrás.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Decir y atacar", note: "El 5 dice «¡arriba!» y hace drop step hacia la línea de fondo.", ball: "o5", strokes: [["move", "o5", [1.7, 5.4], -0.3]], texts: [{ x: 1.8, y: 3.6, text: "«¡arriba!»", size: "s", color: ORANGE }] },
                    { name: "Finalización", note: "Termina en el aro. Se rota: el poste pasa a defender.", strokes: [["shot", "o5", HOOP]] }
                ])
            }
        },
        {
            id: "ej-poste-1c1-libre",
            name: "1 contra 1 en el poste con defensor libre",
            concepts: ["lectura-defensor-poste", "drop-step", "hook-shot", "up-under"],
            works: ["Lectura del defensor en el poste", "Movimientos de poste", "Finalización con contacto"],
            short: "El defensor elige cómo defender y el poste lee y ataca",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 9, minutes: [8, 10],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
            objective: "Leer al defensor con oposición real: el defensor elige libremente cómo defender (arriba, abajo, detrás) y puede cambiar; el poste lee al recibir y ataca el lado libre o encadena una segunda opción.",
            secondary: ["Ganar la posición antes del pase", "Leer al recibir, no antes", "Segunda opción si el defensor corrige"],
            players: "Grupos de tres: poste, defensor y pasador; rotan",
            organization: "Poste y defensor en el poste bajo; pasador en el ala con balón.",
            development: "El poste pelea su posición y pide el balón. El pasador entrega cuando hay línea de pase. Se juega 1 contra 1 hasta canasta, pérdida o rebote defensivo, con un máximo de dos driblings.",
            rules: ["Máximo dos driblings", "El pasador no puede tirar", "Canasta tras una lectura correcta = 2 puntos"],
            cues: ["«¡Sentilo y atacá el lado libre!»", "«¡Si te corrige, segunda opción!»", "«¡Balón arriba!»"],
            errors: ["Decidir el movimiento antes de recibir", "Driblar sin necesidad", "Bajar el balón y perderlo"],
            corrections: ["Recibir, sentir y recién después moverse", "Un dribling solo para ganar el paso", "Balón al mentón, codos afuera"],
            questions: ["¿Qué hizo el defensor cuando empezaste el movimiento?", "¿Qué segunda opción tenías?"],
            variants: ["Del poste bajo izquierdo", "Pasador desde la esquina", "El defensor puede jugar por delante"],
            progressions: ["Poste más dos tiradores contra dos defensores", "Defensor por delante: sellar y pase alto"],
            regressions: ["Defensor que se queda en el lado elegido", "Sin dribling"],
            evaluation: ["Ataca el lado libre en 3 de 5", "Convierte la mitad de sus ataques"],
            board: {
                id: "poste-1c1-libre",
                title: "1 contra 1 en el poste",
                intro: "Poste y defensor en el poste bajo derecho; pasador en el ala.",
                spec: T.spec({ o2: O("2", 6.4, 1.8), o5: O("5", 2.8, 4.4), x5: D("5", 2.2, 4.8) }, [
                    { name: "Organización", note: "El defensor elige cómo defender: esta vez detrás y del lado bajo.", ball: "o2" },
                    { name: "Pelear la posición", note: "El 5 sella al defensor y pide el balón con la mano del lado del pasador.", strokes: [["move", "o5", [2.6, 4.5]]] },
                    { name: "Pase", note: "El 2 pasa cuando hay línea.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Lectura: al centro", note: "El defensor tapa la línea de fondo: el 5 va al centro.", ball: "o5", strokes: [["move", "o5", [3.0, 6.2], 0.3], ["move", "x5", [2.6, 5.4]]] },
                    { name: "Segunda opción", note: "El defensor corrige y salta al gancho: el 5 finta y pasa por debajo (up and under).", strokes: [["move", "o5", [2.2, 6.8], -0.3]], texts: [{ x: 3.4, y: 7.6, text: "finta", size: "s", color: ORANGE }] },
                    { name: "Finalización", note: "Termina cerca del aro.", strokes: [["shot", "o5", HOOP]] }
                ])
            }
        },
        {
            id: "ej-poste-por-delante",
            name: "Defensor por delante: sellar y pase alto",
            concepts: ["lectura-defensor-poste", "sellar", "lob"],
            works: ["Lectura del defensor en el poste", "Sellado", "Pase alto"],
            short: "Si el defensor juega por delante, sellar y recibir por arriba tras mover el balón",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "aplicacion", tipo: "problema", opposition: true,
            objective: "Resolver la defensa por delante del poste: no pelear la línea de pase directa, sino sellar al defensor de espaldas al aro y recibir por arriba cuando el balón cambia de ángulo.",
            secondary: ["Reconocer la defensa por delante", "Sellar con la espalda", "Pase alto con el ángulo correcto"],
            players: "Grupos de cuatro: poste, defensor del poste y dos pasadores; rotan",
            organization: "Poste en el poste bajo derecho con el defensor delante, entre él y el balón. Un pasador en el ala derecha con balón y otro en el codo izquierdo, cerca de la línea de tiros libres.",
            development: "El ala no puede pasar directo al poste. Pasa al codo. Mientras viaja el balón, el poste sella al defensor quedándose entre él y el aro, con los brazos arriba. El del codo hace un pase alto al lado del aro. El poste recibe y termina.",
            rules: ["Prohibido el pase directo desde el ala con el defensor delante", "El poste no puede empujar con las manos", "Sello correcto y pase alto que llega = punto"],
            cues: ["«¡Está delante: sellalo!»", "«¡Espalda y brazos arriba!»", "«¡Alto, al lado del aro!»"],
            errors: ["Pelear por delante del defensor", "Sellar demasiado lejos del aro", "Pase alto sin ángulo, que el defensor alcanza"],
            corrections: ["Dejar que el defensor quede del lado del balón y atraparlo con la espalda", "Sellar con los pies cerca de la zona restringida", "Pasar cuando el poste ya está sellado, al espacio entre él y el aro"],
            questions: ["¿Por qué no sirve el pase directo?", "¿Desde dónde llegó mejor el pase alto?"],
            variants: ["Inversión a la cima en lugar del codo", "Del lado izquierdo", "El defensor puede volver detrás si el balón tarda"],
            progressions: ["1 contra 1 en el poste con defensor libre", "4 contra 4 adentro-afuera"],
            regressions: ["Defensor quieto por delante", "Pase alto del entrenador"],
            evaluation: ["Reconoce la defensa por delante en 4 de 5", "Recibe el pase alto en 3 de 5"],
            board: {
                id: "poste-por-delante",
                title: "Sellar y pase alto",
                intro: "El defensor del 5 juega por delante, entre el poste y el ala. Otro pasador espera en el codo izquierdo.",
                spec: T.spec({ o2: O("2", 6.4, 1.8), o4: O("4", 5.8, 9.6), o5: O("5", 2.8, 4.6), x5: D("5", 3.4, 3.9) }, [
                    { name: "Por delante", note: "X5 se ubica entre el balón y el 5: el pase directo no está.", ball: "o2", texts: [{ x: 4.4, y: 3.0, text: "por delante", size: "s", color: RED }] },
                    { name: "El balón cambia de ángulo", note: "El 2 pasa al 4 en el codo.", strokes: [["pass", "o2", "o4"]] },
                    { name: "Sellar", note: "Mientras viaja el pase, el 5 gira y deja a X5 a su espalda, del lado de afuera, con los brazos arriba.", strokes: [["move", "o5", [2.6, 5.4]], ["move", "x5", [3.4, 4.6]]], texts: [{ x: 1.8, y: 6.4, text: "sello", size: "s", color: ORANGE }] },
                    { name: "Pase alto", note: "El 4 pasa por arriba al espacio entre el 5 y el aro.", ball: "o4", strokes: [["pass", "o4", "o5"]] },
                    { name: "Finalización", note: "El 5 recibe cerca del aro y termina.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
                ])
            }
        }
    ];

    var boards = [lecturaAlto, lecturaBajo].concat(defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; }));
    var exercises = defs.map(function (c) { return T.exercise(c, "Lectura del defensor en el poste"); });

    var aprender = [
        {
            id: "que-es", title: "Qué es", kind: "interpretation",
            blocks: [
                { p: "Leer al defensor en el poste es **saber dónde está apoyado el defensor antes y al recibir, para atacar el lado que deja libre**. El poste juega de espaldas al aro: no ve al defensor, lo siente con la espalda, el antebrazo y la cadera." },
                { p: "Es el puente entre la recepción y los movimientos (drop step, gancho, up and under): el movimiento no se elige antes, se elige según la lectura. El manual WABC propone justamente guiar a los jugadores a leer a la defensa en lugar de seguir una jugada fija [S1]." }
            ]
        },
        {
            id: "para-que", title: "Para qué sirve", kind: "interpretation",
            blocks: [
                { list: ["Elegir el movimiento correcto en lugar de repetir siempre el mismo.", "Atacar antes de que el defensor corrija.", "Reconocer cuándo no conviene recibir (defensa por delante) y qué hacer entonces."] }
            ]
        },
        {
            id: "cuando", title: "Cuándo utilizarla", kind: "interpretation",
            blocks: [
                { p: "En cada recepción en el poste. La lectura empieza antes del pase, mientras el poste gana la posición, y se confirma al recibir. Si llega una ayuda o un 2 contra 1, la lectura pasa a ser de pase (ficha «Pase desde el poste»)." }
            ]
        },
        {
            id: "principios", title: "Principios técnicos", kind: "interpretation",
            blocks: [
                { steps: [
                    { title: "Sentir antes de mirar", text: "Contacto con la espalda y el antebrazo: dice dónde está el defensor sin darse vuelta." },
                    { title: "Defensor del lado alto → línea de fondo", text: "Si tapa el centro, el lado libre es la línea de fondo (por ejemplo, drop step)." },
                    { title: "Defensor del lado bajo → centro", text: "Si tapa la línea de fondo, el lado libre es el centro (por ejemplo, gancho)." },
                    { title: "Defensor detrás → de frente", text: "Si está detrás y centrado, conviene girar de frente al aro y leer: tiro, penetración o pase." },
                    { title: "Defensor por delante → sellar", text: "Si está entre el poste y el balón, no se pelea el pase directo: se sella y se recibe por arriba cuando el balón cambia de ángulo." }
                ] },
                { figure: "post-reads", caption: "Ilustración propia de Basket Lab. Esquema orientativo de las tres lecturas básicas." },
                { callout: "Son orientaciones para enseñar, no reglas fijas: un defensor puede cambiar de lado mientras viaja el pase. Por eso se lee al recibir y se tiene una segunda opción.", tone: "info", title: "Importante" }
            ]
        },
        {
            id: "ejecutar", title: "Cómo hacerla (paso a paso)", kind: "interpretation", audience: "player",
            blocks: [
                { list: ["Ganá tu lugar y sentí al defensor con la espalda y el antebrazo.", "Pedí el balón con la mano del lado del pasador.", "Recibí con las dos manos y el balón protegido.", "Preguntate: ¿de qué lado me tapa?", "Atacá el lado libre: arriba → fondo; abajo → centro; atrás → de frente.", "Si te corrige, tené la segunda opción: finta, up and under o pase."] }
            ]
        },
        {
            id: "errores", title: "Errores frecuentes", kind: "interpretation",
            blocks: [
                { table: { head: ["Error", "Qué provoca", "Corrección"], rows: [
                    ["Darse vuelta para mirar", "Pierde la posición y la sorpresa", "Sentir con la espalda; mirar recién al girar"],
                    ["Elegir el movimiento antes de recibir", "Ataca contra el defensor", "Recibir, sentir y después moverse"],
                    ["Pelear el pase con el defensor por delante", "Pérdida o pase robado", "Sellar y esperar el cambio de ángulo"],
                    ["Driblar sin necesidad", "Da tiempo a la ayuda", "Un dribling solo para ganar el paso"],
                    ["Bajar el balón", "Robo de los defensores cercanos", "Balón al mentón, codos afuera"]
                ] } }
            ]
        },
        {
            id: "variantes", title: "Variantes", kind: "interpretation",
            blocks: [
                { list: [
                    "**Lectura antes del pase:** el poste cambia su posición para dejar al defensor de un lado y pedir el balón del otro.",
                    "**Lectura de frente al aro:** con el defensor detrás, el poste gira y lee como un jugador de perímetro.",
                    "**Defensa por delante o tres cuartos:** sellar y recibir por arriba o después de la inversión.",
                    "**Llega la ayuda:** la lectura pasa a ser de pase (ficha «Pase desde el poste»)."
                ] }
            ]
        }
    ];

    var visualizar = [
        {
            id: "esquema", title: "Las tres lecturas básicas", kind: "interpretation",
            blocks: [
                { figure: "post-reads", caption: "Defensor arriba, a la línea de fondo; defensor abajo, al centro; defensor detrás, de frente y leer." },
                { callout: "No encontramos un video oficial sobre el juego en el poste que pudiéramos verificar. La serie WABC de FIBA no tiene un capítulo del tema. Preferimos no poner un video que no comprobamos.", tone: "info", title: "Sin video por ahora" }
            ]
        },
        "lectura-lado-alto",
        "lectura-lado-bajo"
    ];

    var entrenar = [
        {
            id: "progresion", title: "Progresión orientativa", kind: "method", refs: ["S1", "S2"],
            blocks: [
                { p: "No es una secuencia obligatoria. La lectura se aprende con un defensor desde el primer día, y conviene preguntar en lugar de dar la respuesta [S1] [S2]." },
                { table: { head: ["Etapa", "Qué se busca", "Ejercicio"], rows: [
                    ["Iniciación", "Sentir al defensor y nombrar el lado", "Sentir y decir: ¿dónde está mi defensor?"],
                    ["Aplicación dinámica", "Resolver la defensa por delante", "Defensor por delante: sellar y pase alto"],
                    ["Oposición", "Leer a un defensor que elige y corrige", "1 contra 1 en el poste con defensor libre"]
                ] } }
            ]
        },
        {
            id: "solo", title: "Cómo practicar solo", kind: "method", audience: "player",
            blocks: [
                { list: ["Con un compañero que solo se apoya de un lado: recibí, sentí y atacá el lado libre.", "Sin compañero: autopase con efecto al poste, tocá el balón con la espalda contra una silla y elegí el lado.", "Repetí cada movimiento por los dos lados: drop step y gancho, con las dos manos."] }
            ]
        },
        {
            id: "consignas", title: "Consignas y correcciones", kind: "method", audience: "coach",
            blocks: [
                { list: ["«¡Sentilo, no lo mires!»", "«¡Recibí y después decidí!»", "«¡Al lado libre!»", "«¡Está delante: sellalo!»"] },
                { p: "Antes de decir el movimiento, preguntá «¿de qué lado te tapaba?». Como propone el manual WABC, identificá la señal clave y dejá que el jugador decida [S1]." }
            ]
        },
        {
            id: "adaptaciones", title: "Adaptaciones según edad y nivel", kind: "method", audience: "coach",
            blocks: [
                { table: { head: ["Grupo", "Adaptación"], rows: [
                    ["Minibásquet", "Todos juegan de espaldas al aro alguna vez; juegos de recibir y girar, sin especializar posiciones"],
                    ["U13–U15", "Lecturas básicas (arriba, abajo, detrás) con defensor que acompaña"],
                    ["U17 y mayores", "Defensor libre, defensa por delante y encadenar segundas opciones"]
                ] } }
            ]
        }
    ];

    var evaluar = [
        {
            id: "criterios", title: "Criterios de observación", kind: "interpretation",
            blocks: [
                { checklist: ["Siente al defensor sin darse vuelta", "Recibe con las dos manos y el balón protegido", "Decide después de recibir, no antes", "Ataca el lado libre", "Reconoce la defensa por delante y sella", "Tiene una segunda opción si el defensor corrige"] },
                { p: "Las casillas se guardan solo en este dispositivo. Sirven para observar, no para calificar." }
            ]
        },
        {
            id: "indicadores", title: "Indicadores de progreso", kind: "method",
            blocks: [
                { table: { head: ["Nivel", "Lo hace…"], rows: [
                    ["Inicial", "Nombra el lado del defensor y ataca el contrario sin oposición fuerte"],
                    ["Intermedio", "Lee a un defensor que elige libremente"],
                    ["Avanzado", "Lee antes del pase, encadena segundas opciones y resuelve la defensa por delante"]
                ] } }
            ]
        },
        {
            id: "objetivos", title: "Relación con los objetivos del jugador", kind: "method", audience: "coach",
            blocks: [
                { p: "Estos criterios pueden servir de referencia para un objetivo de juego en el poste en **Jugadores Lab**. La evaluación la carga el entrenador; ver la ficha no la cambia." }
            ]
        }
    ];

    return {
        id: "fund-lectura-poste",
        conceptId: "lectura-defensor-poste",
        sectionId: "fundamento_lectura-defensor-poste",
        title: "Lectura del defensor en el poste",
        subtitle: "Sentir dónde está apoyado el defensor y atacar el lado que deja libre: arriba, abajo, detrás o por delante.",
        crumbs: "Basket Lab · Fundamentos · Juego en el poste · Lecturas",
        sectionLabel: "Fundamentos · Juego en el poste",
        playCategory: "Fundamentos",
        meta: ["Juego en el poste", "Nivel intermedio", "5 pizarras", "Sin video por ahora", "3 ejercicios"],
        updated: "2026-11-29",
        tabOrder: ["aprender", "visualizar", "entrenar", "evaluar", "fuentes"],
        modes: true,
        quickJumps: [
            { label: "Ir a los ejercicios", tab: "entrenar", section: "ej-poste-sentir" },
            { label: "Ver esquema y pizarras", tab: "visualizar" }
        ],
        ficha: {
            en: "Reading the post defender",
            definition: "Saber, por el contacto y antes de girar, de qué lado está apoyado el defensor del poste, para atacar el lado que deja libre o resolver la defensa por delante.",
            objective: "Elegir el movimiento de poste según el defensor y no de memoria.",
            level: "Intermedio.",
            prereqs: ["Sellar al defensor", "Recepción en el poste"],
            applications: ["Cada recepción en el poste bajo", "Defensa por delante o tres cuartos", "Elegir entre drop step, gancho y girar de frente"],
            media: "Sin video verificado por ahora. 1 esquema propio, 2 pizarras de lectura y 3 pizarras de ejercicios.",
            figure: "post-reads",
            modeIntro: {
                player: "**Modo jugador:** cómo sentir al defensor y qué lado atacar.",
                coach: "**Modo entrenador:** progresión, consignas, adaptaciones por edad y criterios."
            }
        },
        tabs: { aprender: aprender, visualizar: visualizar, entrenar: entrenar, evaluar: evaluar },
        boards: boards,
        exercises: exercises,
        sources: sources,
        unavailableSources: Cat.unavailable(["wabc-online", "l1-es"])
    };
});
