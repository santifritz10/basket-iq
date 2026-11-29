/*
 * Basket Lab · Fundamentos · Lectura de la trayectoria del tiro (subárea «Lectura de trayectoria» de Rebote)
 *
 * Redacción original de Basket Lab en español. Las citas [S1]..[Sn] remiten a la bibliografía
 * del final. Las orientaciones sobre dónde suele caer el rebote son criterios habituales de la
 * enseñanza, no datos medidos: la ficha las presenta así y no da porcentajes. Sin video: no
 * encontramos uno oficial sobre rebote cuya existencia y permiso de inserción pudiéramos comprobar.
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
        Cat.source("mini-es", "S1", { locator: "2 Enseñanza centrada en el juego (2.1–2.3, págs. 6–9)", used: "Enseñar a partir del juego y con preguntas, en lugar de dar la respuesta: base de los ejercicios de «¿dónde cae?»." })
    ];

    var lectura = {
        id: "lectura-trayectoria-ala",
        title: "Tiro desde el ala: ir al lado contrario",
        kind: "interpretation",
        intro: "El 2 tira desde el ala derecha. El 4, en el lado débil, lee el tiro y sale hacia donde suele caer el rebote. Es una orientación habitual, no una regla.",
        spec: T.spec({ o2: O("2", 6.6, 1.6), o4: O("4", 4.6, 11.6), x4: D("4", 3.6, 10.6) }, [
            { name: "Tiro desde el costado", note: "El 2 tira desde el ala derecha.", ball: "o2", strokes: [["shot", "o2", HOOP]] },
            { name: "Leer el arco", note: "Mientras el balón está en el aire, el 4 mira el arco y el lugar del tiro: tiro del costado y largo.", texts: [{ x: 3.0, y: 12.0, text: "zona probable", size: "s", color: ORANGE }], zones: [T.zone(1.8, 9.6, 2.4, 2.8)] },
            { name: "Salir con el tiro", note: "El 4 no espera a que el balón toque el aro: gana el lado de su defensor y va hacia la zona probable.", strokes: [["move", "o4", [2.6, 10.6], -0.5], ["move", "x4", [3.0, 9.8]]] },
            { name: "Captura", note: "El balón cae del lado contrario y el 4 llega primero.", zones: [], ball: "o4", texts: [{ x: 3.8, y: 9.0, text: "llega tarde", size: "s", color: RED }] }
        ])
    };

    var defs = [
        {
            id: "ej-trayectoria-donde-cae",
            name: "¿Dónde cae? Rebote tras el tiro del entrenador",
            concepts: ["lectura-trayectoria", "captura"],
            works: ["Lectura de la trayectoria", "Salir con el tiro", "Captura"],
            short: "Anticipar dónde cae el rebote según el lugar y el arco del tiro",
            cats: ["Mini", "U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [6, 8],
            materials: ["Balones"], materialsText: "Varios balones para el entrenador",
            etapa: "iniciacion", tipo: "descubrimiento", opposition: false,
            objective: "Descubrir dónde suele caer el rebote: el entrenador tira desde distintos lugares y los jugadores dicen, antes de que el balón toque el aro, si va a caer corto, largo o del otro lado, y van a buscarlo.",
            secondary: ["Mirar el arco, no solo el aro", "Moverse cuando sale el tiro", "Captura con las dos manos"],
            players: "De 3 a 12 en tríos alrededor de la zona",
            organization: "Tres jugadores alrededor de la zona: uno de cada lado y uno al frente. El entrenador con balones, cambiando de lugar: alas, esquinas y cima.",
            development: "El entrenador tira. Antes de que el balón toque el aro, cada jugador dice «corto», «largo» o «del otro lado». Van al rebote. El que captura suma un punto si había anticipado bien. Después de cinco tiros, el grupo cuenta dónde cayeron más y lo comenta.",
            rules: ["Hay que decir la predicción antes de que el balón toque el aro", "Sin contacto: solo carrera y captura", "Captura antes del segundo pique"],
            cues: ["«¡Mirá el arco!»", "«¡Decilo antes!»", "«¡Salí con el tiro!»"],
            errors: ["Mirar el aro y esperar", "Correr debajo del aro siempre", "Decir la predicción después del rebote"],
            corrections: ["Seguir el balón desde que sale de la mano", "Fijarse de dónde vino el tiro", "El entrenador cuenta en voz alta y corta si la predicción llega tarde"],
            questions: ["¿Dónde cayeron los tiros desde el costado?", "¿Y los tiros desde lejos?"],
            variants: ["Tiros desde la esquina", "El entrenador tira bajo y alto a propósito", "Dos tríos que compiten por el rebote"],
            progressions: ["Lanzar al tablero y capturar arriba", "3 contra 3 de rebote: leer y ganar el lado"],
            regressions: ["Solo tiros cercanos", "Sin predicción: ir y capturar"],
            evaluation: ["Predicción correcta en la mitad de los tiros", "Sale con el tiro, no después del aro"],
            board: {
                id: "trayectoria-donde-cae",
                title: "¿Dónde cae?",
                intro: "Tres jugadores alrededor de la zona. El entrenador tira desde el ala izquierda.",
                spec: T.spec({ e: E(6.4, 12.8), j1: O("1", 3.4, 4.2), j2: O("2", 4.6, 7.5), j3: O("3", 3.4, 10.8) }, [
                    { name: "Organización", note: "Los tres alrededor de la zona. El entrenador en el ala izquierda.", ball: "e" },
                    { name: "Tiro y predicción", note: "El entrenador tira. Antes de que toque el aro, cada uno dice su predicción.", strokes: [["shot", "e", HOOP]], texts: [{ x: 4.4, y: 5.4, text: "«¡del otro lado!»", size: "s", color: ORANGE }] },
                    { name: "Salir con el tiro", note: "El 1 anticipó que caería del lado contrario y sale primero.", strokes: [["move", "j1", [2.4, 4.6]], ["move", "j2", [3.4, 7.0]], ["move", "j3", [2.6, 9.8]]] },
                    { name: "Captura", texts: [], note: "El 1 captura con las dos manos y suma un punto. El entrenador cambia de lugar.", ball: "j1", strokes: [["move", "e", [8.6, 7.5]]] }
                ])
            }
        },
        {
            id: "ej-trayectoria-tablero",
            name: "Lanzar al tablero y capturar arriba",
            concepts: ["lectura-trayectoria", "captura", "segundo-salto"],
            works: ["Lectura de la trayectoria", "Captura en el punto más alto", "Salto con tiempo"],
            short: "Calcular el rebote del propio lanzamiento al tablero y atraparlo en el aire",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 6, minutes: [4, 6], solo: true,
            materials: ["Balones"], materialsText: "Un balón por jugador",
            etapa: "desarrollo", tipo: "analitico", opposition: false,
            objective: "Ajustar la lectura del rebote al ángulo del tablero: el jugador lanza el balón contra el tablero desde un costado, calcula dónde va a salir y salta para capturarlo en el punto más alto, con las dos manos.",
            secondary: ["Tiempo del salto", "Captura con las dos manos", "Caer equilibrado y con el balón protegido"],
            players: "De 1 a 6, uno por lado del aro",
            organization: "El jugador con balón a un costado del aro, fuera de la zona.",
            development: "Lanza el balón alto al tablero desde un costado. Lee el ángulo, se desplaza hacia el lado contrario y salta para capturar en el punto más alto. Cae con el balón al mentón. Repite desde el otro lado. Series de diez.",
            rules: ["El balón tiene que tocar el tablero", "Captura en el aire, no después del pique", "Caer con los dos pies y el balón protegido"],
            cues: ["«¡Leé el ángulo!»", "«¡Arriba!»", "«¡Al mentón!»"],
            errors: ["Saltar antes de tiempo", "Esperar debajo del aro", "Capturar con una mano"],
            corrections: ["Esperar a que el balón empiece a bajar", "Ir hacia el lado contrario del lanzamiento", "Dos manos y dedos abiertos"],
            questions: ["¿Para dónde salió el balón cuando lanzaste desde la derecha?", "¿Qué cambia si lanzás más fuerte?"],
            variants: ["Desde más lejos del aro", "Con un compañero que lanza", "Capturar y finalizar sin bajar el balón"],
            progressions: ["¿Dónde cae? Rebote tras el tiro del entrenador", "3 contra 3 de rebote: leer y ganar el lado"],
            regressions: ["Lanzar suave y capturar después del pique", "Sin salto"],
            evaluation: ["Captura en el aire 7 de 10", "Cae equilibrado en todas"],
            board: {
                id: "trayectoria-tablero",
                title: "Tablero y captura",
                intro: "El 1 con balón a la derecha del aro, fuera de la zona.",
                spec: T.spec({ j1: O("1", 3.4, 4.4) }, [
                    { name: "Organización", note: "Un balón; el 1 a un costado del aro.", ball: "j1" },
                    { name: "Lanzamiento al tablero", note: "Lanza alto al tablero desde la derecha.", strokes: [["shot", "j1", HOOP]] },
                    { name: "Leer y desplazarse", note: "El balón va a salir hacia el otro lado: el 1 se desplaza.", strokes: [["move", "j1", [2.8, 9.6], 0.6]], zones: [T.zone(2.0, 9.0, 1.6, 1.6)] },
                    { name: "Captura arriba", note: "Salta y captura en el punto más alto, con las dos manos. Repite desde la izquierda.", zones: [], ball: "j1", texts: [{ x: 3.6, y: 10.6, text: "arriba", size: "s", color: ORANGE }] }
                ])
            }
        },
        {
            id: "ej-trayectoria-3c3",
            name: "3 contra 3 de rebote: leer y ganar el lado",
            concepts: ["lectura-trayectoria", "box-out", "tip"],
            works: ["Lectura de la trayectoria", "Bloqueo de rebote", "Rebote ofensivo"],
            short: "El ataque lee el tiro para ganar el lado; la defensa bloquea",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 6, max: 12, minutes: [8, 10],
            materials: ["Balones", "Petos"], materialsText: "Varios balones y petos de dos colores",
            etapa: "oposicion", tipo: "situacion-real", opposition: true,
            objective: "Usar la lectura del tiro en una situación real de rebote: los atacantes anticipan dónde va a caer para ganar el lado de su defensor; los defensores bloquean y también leen hacia dónde girar.",
            secondary: ["Salir con el tiro", "El lado débil va al lado contrario", "La defensa bloquea y gira hacia el balón"],
            players: "De 6 a 12: dos equipos de tres",
            organization: "Tres atacantes en el perímetro (dos alas y cima) con sus defensores. El entrenador tira desde distintos lugares.",
            development: "El entrenador pasa a un atacante, que tira, o tira él mismo. Los atacantes leen el tiro y van al rebote; los defensores bloquean. Rebote ofensivo y canasta = 2 puntos para el ataque; captura defensiva = 1 punto para la defensa. Cinco tiros y se cambia.",
            rules: ["Sin agarrar ni empujar con las manos", "Los atacantes no pueden quedarse quietos tras el tiro", "Se juega hasta canasta o captura defensiva"],
            cues: ["«¡Leé el tiro!»", "«¡Lado débil, al otro lado!»", "«¡Contacto y girá al balón!»"],
            errors: ["El atacante del lado débil espera", "Todos van debajo del aro", "El defensor bloquea mirando al lado equivocado"],
            corrections: ["Salir con el tiro, antes del aro", "Ir a la zona probable según el lugar del tiro", "Después del contacto, mirar el arco para girar hacia el balón"],
            questions: ["¿Dónde cayeron los rebotes de los tiros del costado?", "¿Quién ganó el lado y por qué?"],
            variants: ["4 contra 4", "Solo tiros de tres", "La defensa sale al contraataque tras capturar"],
            progressions: ["Guerra de rebote 2 contra 2 cerca del aro"],
            regressions: ["2 contra 2", "Defensa sin bloqueo: solo carrera"],
            evaluation: ["El lado débil va a la zona probable en 4 de 5", "La defensa bloquea a los tres en 3 de 5"],
            board: {
                id: "trayectoria-3c3",
                title: "3 contra 3 de rebote",
                intro: "Tres atacantes en el perímetro con sus defensores. El 2 tira desde el ala derecha.",
                spec: T.spec({ o1: O("1", 8.6, 7.5), x1: D("1", 7.4, 7.5), o2: O("2", 6.4, 1.8), x2: D("2", 5.6, 2.6), o3: O("3", 6.4, 13.2), x3: D("3", 5.0, 11.6) }, [
                    { name: "Organización", note: "Tres contra tres. El balón en el ala derecha.", ball: "o2" },
                    { name: "Tiro", note: "El 2 tira desde el costado.", strokes: [["shot", "o2", HOOP]] },
                    { name: "Leer y salir", note: "El 3 lee que el tiro viene del costado y sale hacia el lado contrario. Los defensores buscan el contacto.", strokes: [["move", "o3", [3.4, 11.2], -0.4], ["move", "x3", [3.8, 10.4]], ["move", "x2", [4.6, 2.8]], ["move", "x1", [6.2, 7.5]]], zones: [T.zone(1.8, 9.6, 2.4, 2.8)] },
                    { name: "Ganar el lado", note: "El 3 gira sobre X3 hacia la línea de fondo y llega a la zona probable.", zones: [], strokes: [["move", "o3", [2.4, 10.4], -0.4]] },
                    { name: "Palmeo", note: "El 3 captura o palmea.", ball: "o3", strokes: [["shot", "o3", HOOP]] }
                ])
            }
        }
    ];

    var boards = [lectura].concat(defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; }));
    var exercises = defs.map(function (c) { return T.exercise(c, "Lectura de la trayectoria del tiro"); });

    var aprender = [
        {
            id: "que-es", title: "Qué es", kind: "interpretation",
            blocks: [
                { p: "Leer la trayectoria es **anticipar dónde va a caer el rebote mirando de dónde sale el tiro, cómo es su arco y con qué fuerza va**, para moverse antes de que el balón toque el aro." },
                { p: "Es el primer paso del rebote: antes de bloquear o de ganar el lado, el jugador tiene que saber hacia dónde ir. Sirve igual en ataque y en defensa." }
            ]
        },
        {
            id: "para-que", title: "Para qué sirve", kind: "interpretation",
            blocks: [
                { list: ["Llegar primero al balón aunque el rival sea más alto.", "Saber hacia dónde girar después de bloquear.", "En ataque, elegir hacia qué lado ganar la posición."] }
            ]
        },
        {
            id: "cuando", title: "Cuándo utilizarla", kind: "interpretation",
            blocks: [
                { p: "En cada tiro, desde que el balón sale de la mano del tirador. Cuanto antes se lee, antes se sale: esperar a que el balón toque el aro es llegar tarde." }
            ]
        },
        {
            id: "principios", title: "Principios técnicos", kind: "interpretation",
            blocks: [
                { steps: [
                    { title: "Mirar el tiro desde que sale", text: "El lugar, el arco y la fuerza dan pistas antes de que el balón llegue al aro." },
                    { title: "Tiro desde el costado, rebote del otro lado", text: "Es una orientación habitual en la enseñanza: muchos tiros fallados desde un costado salen hacia el lado contrario. No es una regla." },
                    { title: "Tiro largo, rebote largo", text: "Los tiros de más lejos suelen dar rebotes que salen más lejos del aro; los cercanos, rebotes cortos." },
                    { title: "Salir con el tiro", text: "Moverse mientras el balón está en el aire, no cuando toca el aro." },
                    { title: "Combinar con el bloqueo", text: "En defensa, primero el contacto con el atacante; la lectura dice hacia dónde girar para capturar." }
                ] },
                { figure: "rebound-trajectory", caption: "Ilustración propia de Basket Lab. Esquema orientativo: indica tendencias, no lugares exactos." },
                { callout: "No damos porcentajes de dónde caen los rebotes porque no encontramos un dato medido que pudiéramos verificar. Lo que proponemos es que cada equipo lo descubra en sus propios ejercicios (ver «¿Dónde cae?»).", tone: "warn", title: "Sin datos inventados" }
            ]
        },
        {
            id: "ejecutar", title: "Cómo hacerla (paso a paso)", kind: "interpretation", audience: "player",
            blocks: [
                { list: ["Cuando sale un tiro, mirá de dónde vino y cómo va el balón.", "Si vino del costado, pensá en el otro lado del aro.", "Si vino de lejos, pensá en un rebote largo.", "Movete ya, mientras el balón está en el aire.", "En defensa: primero buscá a tu atacante, después girá hacia donde va el balón.", "Capturá con las dos manos y llevá el balón al mentón."] }
            ]
        },
        {
            id: "errores", title: "Errores frecuentes", kind: "interpretation",
            blocks: [
                { table: { head: ["Error", "Qué provoca", "Corrección"], rows: [
                    ["Mirar solo el aro", "Reacción tarde", "Seguir el balón desde la mano del tirador"],
                    ["Esperar a que toque el aro", "El rival llega primero", "Salir con el tiro"],
                    ["Ir siempre debajo del aro", "Rebotes largos perdidos", "Ajustar la distancia según el tiro"],
                    ["Leer y olvidarse del bloqueo", "El atacante entra libre", "Contacto primero, lectura para girar"],
                    ["Tratar la tendencia como regla", "Todos al mismo lugar", "Repartir la cancha y seguir mirando el balón"]
                ] } }
            ]
        },
        {
            id: "variantes", title: "Variantes", kind: "interpretation",
            blocks: [
                { list: [
                    "**Rebote largo:** tiros de tres que salen lejos del aro; el jugador de perímetro también participa.",
                    "**Lado débil:** el atacante del lado contrario al tiro es el que más puede ganar si lee bien.",
                    "**Rebote del propio tiro:** el tirador lee su tiro y sigue su trayectoria.",
                    "**Con bloqueo:** la lectura indica hacia dónde girar después del contacto (ficha «Bloqueo de rebote»)."
                ] }
            ]
        }
    ];

    var visualizar = [
        {
            id: "esquema", title: "Hacia dónde suele salir el rebote", kind: "interpretation",
            blocks: [
                { figure: "rebound-trajectory", caption: "Tiro desde el costado: suele caer del otro lado. Tiro largo: rebote largo. Es una orientación, no una regla." },
                { callout: "No encontramos un video oficial sobre rebote que pudiéramos verificar. Preferimos no poner un video que no comprobamos.", tone: "info", title: "Sin video por ahora" }
            ]
        },
        "lectura-trayectoria-ala"
    ];

    var entrenar = [
        {
            id: "progresion", title: "Progresión orientativa", kind: "method", refs: ["S1"],
            blocks: [
                { p: "No es una secuencia obligatoria. La lectura se aprende mejor descubriendo: que los jugadores digan dónde va a caer y lo comprueben, en lugar de darles la respuesta [S1]." },
                { table: { head: ["Etapa", "Qué se busca", "Ejercicio"], rows: [
                    ["Iniciación", "Predecir dónde cae y comprobarlo", "¿Dónde cae? Rebote tras el tiro del entrenador"],
                    ["Desarrollo técnico", "Leer el ángulo y capturar arriba", "Lanzar al tablero y capturar arriba"],
                    ["Oposición", "Leer para ganar el lado o para girar en el bloqueo", "3 contra 3 de rebote: leer y ganar el lado"]
                ] } }
            ]
        },
        {
            id: "solo", title: "Cómo practicar solo", kind: "method", audience: "player",
            blocks: [
                { list: ["Lanzá al tablero desde un costado y capturá arriba del otro lado.", "Cuando tires, seguí tu tiro: decí «corto», «largo» o «del otro lado» antes de que llegue al aro.", "Anotá en diez tiros dónde cayeron los fallados."] }
            ]
        },
        {
            id: "consignas", title: "Consignas y correcciones", kind: "method", audience: "coach",
            blocks: [
                { list: ["«¡Mirá el arco!»", "«¡Salí con el tiro!»", "«¡Lado débil, al otro lado!»", "«¡Contacto y girá al balón!»"] },
                { p: "Preguntá «¿dónde cayeron los tiros del costado?» después de una serie y dejá que el grupo saque la conclusión [S1]." }
            ]
        },
        {
            id: "adaptaciones", title: "Adaptaciones según edad y nivel", kind: "method", audience: "coach",
            blocks: [
                { table: { head: ["Grupo", "Adaptación"], rows: [
                    ["Minibásquet", "Juegos de «¿dónde cae?» con el entrenador tirando a aro bajo; sin bloqueo"],
                    ["U13–U15", "Predicción y captura; empezar a combinar con el bloqueo"],
                    ["U17 y mayores", "Lectura para ganar el lado en ataque y para girar en el bloqueo defensivo"]
                ] } }
            ]
        }
    ];

    var evaluar = [
        {
            id: "criterios", title: "Criterios de observación", kind: "interpretation",
            blocks: [
                { checklist: ["Mira el balón desde que sale de la mano", "Sale con el tiro, no después del aro", "Ajusta la distancia a tiros cercanos y lejanos", "En el lado débil, va al lado contrario del tiro", "Combina la lectura con el bloqueo", "Captura con las dos manos"] },
                { p: "Las casillas se guardan solo en este dispositivo. Sirven para observar, no para calificar." }
            ]
        },
        {
            id: "indicadores", title: "Indicadores de progreso", kind: "method",
            blocks: [
                { table: { head: ["Nivel", "Lo hace…"], rows: [
                    ["Inicial", "Predice y va al rebote sin oposición"],
                    ["Intermedio", "Sale con el tiro y llega primero con oposición"],
                    ["Avanzado", "Usa la lectura para ganar el lado y para girar en el bloqueo"]
                ] } }
            ]
        },
        {
            id: "objetivos", title: "Relación con los objetivos del jugador", kind: "method", audience: "coach",
            blocks: [
                { p: "Estos criterios pueden servir de referencia para un objetivo de rebote en **Jugadores Lab**. La evaluación la carga el entrenador; ver la ficha no la cambia." }
            ]
        }
    ];

    return {
        id: "fund-trayectoria",
        conceptId: "lectura-trayectoria",
        sectionId: "fundamento_lectura-trayectoria",
        title: "Lectura de la trayectoria del tiro",
        subtitle: "Anticipar dónde cae el rebote mirando el lugar, el arco y la fuerza del tiro, y salir antes de que toque el aro.",
        crumbs: "Basket Lab · Fundamentos · Rebote · Lectura de trayectoria",
        sectionLabel: "Fundamentos · Rebote",
        playCategory: "Fundamentos",
        meta: ["Rebote", "Nivel inicial", "4 pizarras", "Sin video por ahora", "3 ejercicios"],
        updated: "2026-11-29",
        tabOrder: ["aprender", "visualizar", "entrenar", "evaluar", "fuentes"],
        modes: true,
        quickJumps: [
            { label: "Ir a los ejercicios", tab: "entrenar", section: "ej-trayectoria-donde-cae" },
            { label: "Ver esquema y pizarra", tab: "visualizar" }
        ],
        ficha: {
            en: "Reading the shot / rebound anticipation",
            definition: "Anticipar dónde va a caer el rebote a partir del lugar, el arco y la fuerza del tiro, para moverse mientras el balón está en el aire.",
            objective: "Llegar primero al rebote, en ataque y en defensa.",
            level: "Inicial (base de todo el rebote).",
            prereqs: [],
            applications: ["Cada tiro, en ataque y en defensa", "Rebote del lado débil", "Saber hacia dónde girar después del bloqueo"],
            media: "Sin video verificado por ahora. 1 esquema propio, 1 pizarra de lectura y 3 pizarras de ejercicios.",
            figure: "rebound-trajectory",
            modeIntro: {
                player: "**Modo jugador:** qué mirar en cada tiro y cómo practicarlo solo.",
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
