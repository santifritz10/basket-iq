/*
 * Basket Lab · Fundamentos · Finger roll (subárea «Extensiones» de Finalizaciones)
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

    var O = T.O, D = T.D, HOOP = T.HOOP;
    var ORANGE = "#f97316", RED = "#dc2626";

    var sources = [
        Cat.source("cdp", "S1", { used: "Capítulo oficial «Finishing Skills», enlazado en Visualizar como video relacionado." }),
        Cat.source("mini-es", "S2", { locator: "2 Enseñanza centrada en el juego (2.1–2.3, págs. 6–9)", used: "Incluir un defensor desde temprano y enseñar a partir del juego, con preguntas." })
    ];

    var lectura = {
        id: "lectura-finger-roll",
        title: "Finger roll en el contraataque",
        kind: "interpretation",
        intro: "El 1 corre solo hacia el aro con el defensor que persigue por detrás. La pizarra muestra cuándo se suelta, no la técnica de la mano.",
        spec: T.spec({ o1: O("1", 11.0, 4.6), x1: D("1", 12.4, 5.4) }, [
            { name: "Contraataque", note: "El 1 avanza en velocidad con el defensor un paso atrás.", ball: "o1", strokes: [["dribble", "o1", [5.6, 5.2]], ["move", "x1", [7.2, 5.8]]] },
            { name: "Sin frenar", note: "No conviene frenar para una bandeja de potencia: el defensor llegaría. Recoge el balón en carrera.", strokes: [["dribble", "o1", [3.0, 5.8]], ["move", "x1", [4.4, 6.2]]], zones: [T.zone(1.0, 4.8, 1.8, 1.8)] },
            { name: "Brazo estirado y a rodar", note: "Suelta temprano, con el brazo estirado y la palma hacia arriba: el balón rueda por los dedos hasta el aro antes de que llegue el defensor.", zones: [], strokes: [["shot", "o1", HOOP]], texts: [{ x: 2.4, y: 4.6, text: "brazo largo", size: "s", color: ORANGE }, { x: 4.4, y: 7.2, text: "llega tarde", size: "s", color: RED }] }
        ])
    };

    var defs = [
        {
            id: "ej-fingerroll-filas",
            name: "Finger roll en carrera desde dos filas",
            concepts: ["finger-roll", "bandeja"],
            works: ["Finger roll", "Bandeja en carrera", "Las dos manos"],
            short: "Rodar el balón por los dedos sin frenar la carrera",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 16, minutes: [6, 8],
            materials: ["Balones"], materialsText: "Un balón cada dos jugadores",
            etapa: "iniciacion", tipo: "analitico", opposition: false,
            objective: "Aprender el gesto del finger roll por abajo: recoger el balón en carrera, estirar el brazo con la palma hacia arriba y dejarlo rodar por la punta de los dedos hasta el aro.",
            secondary: ["No frenar la carrera", "Despegue hacia arriba", "Toque suave"],
            players: "De 4 a 16 en dos filas en las alas",
            organization: "Una fila en cada ala, detrás de la línea de tres. La de la derecha con balón.",
            development: "El primero de la derecha dribla hacia el aro y termina con finger roll con la mano derecha. El primero de la izquierda toma el rebote y pasa al siguiente de la derecha. Cada uno va a la otra fila. A los dos minutos se cambia el lado del balón para usar la mano izquierda.",
            rules: ["El balón sale de la palma hacia arriba, sin empujarlo", "No se frena antes de los dos apoyos", "Se cuentan las que entran sin tocar el aro"],
            cues: ["«¡Palma arriba!»", "«¡Que ruede!»", "«¡Sin frenar!»"],
            errors: ["Lanzar el balón con fuerza", "Doblar el brazo y soltar bajo", "Frenar antes de saltar"],
            corrections: ["Imaginar que se apoya el balón sobre el aro", "Estirar el brazo hasta arriba antes de soltar", "Contar los apoyos en voz alta y saltar en el segundo"],
            questions: ["¿Sentiste rodar el balón por los dedos?", "¿Qué pasa con el tiro si frenás?"],
            variants: ["Finger roll por arriba", "Desde el medio de la cancha", "Recibiendo un pase en carrera"],
            progressions: ["Finger roll con perseguidor", "Decidir la finalización ante el defensor"],
            regressions: ["Desde un paso del aro, sin dribling", "Caminando"],
            evaluation: ["7 de 10 por lado", "Brazo estirado al soltar en todas"],
            board: {
                id: "fingerroll-filas",
                title: "Finger roll desde dos filas",
                intro: "Una fila en cada ala; la de la derecha con balón. La pizarra sigue un balón.",
                spec: T.spec({ a1: O("1", 7.4, 2.0), a2: O("2", 8.2, 1.4), b1: O("3", 7.4, 13.0), b2: O("4", 8.2, 13.6) }, [
                    { name: "Organización", note: "Fila con balón en el ala derecha; fila de reboteros en el ala izquierda.", ball: "a1" },
                    { name: "Carrera al aro", note: "El 1 dribla hacia el aro sin frenar. El 3 se acerca al rebote.", strokes: [["dribble", "a1", [2.8, 5.4], 0.3], ["move", "b1", [2.8, 9.6]]] },
                    { name: "Finger roll", note: "Brazo estirado, palma hacia arriba, el balón rueda al aro.", strokes: [["shot", "a1", HOOP]], texts: [{ x: 2.2, y: 4.4, text: "palma arriba", size: "s", color: ORANGE }] },
                    { name: "Rebote y pase", texts: [], note: "El 3 toma el rebote y pasa al 2, que sale. El 1 va a la fila izquierda y el 3 a la derecha.", ball: "b1", strokes: [["move", "b1", [2.2, 8.4]], ["pass", "b1", "a2"], ["move", "a1", [8.8, 14.2], -1.0]] }
                ])
            }
        },
        {
            id: "ej-fingerroll-perseguidor",
            name: "Finger roll con perseguidor",
            concepts: ["finger-roll", "drible-avance"],
            works: ["Finger roll", "Drible de avance", "Soltar antes de que llegue el defensor"],
            short: "Terminar en velocidad y soltar temprano ante un defensor que persigue",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8], court: "full",
            materials: ["Balones"], materialsText: "Un balón por pareja",
            etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
            objective: "Usar el finger roll donde más sirve: en carrera, con el defensor que persigue por detrás, soltando con el brazo estirado antes de que llegue a tapar.",
            secondary: ["Drible de avance en línea recta", "Mirada al aro", "Soltar alto y temprano"],
            players: "Parejas: atacante con balón y perseguidor; hasta seis parejas",
            organization: "El atacante con balón en la mitad de la cancha, sobre un costado. El perseguidor dos metros detrás.",
            development: "A la señal, el atacante dribla al aro y termina con finger roll. El perseguidor intenta tocar el balón sin falta. Si el perseguidor alcanza al atacante antes del aro, se repite con más distancia. Cambian los roles.",
            rules: ["El perseguidor no puede tocar el cuerpo ni el brazo", "El atacante no puede frenar", "Canasta = 1 punto; con la mano débil = 2"],
            cues: ["«¡Rápido y recto!»", "«¡Soltá antes!»", "«¡Brazo largo!»"],
            errors: ["Mirar al perseguidor", "Frenar para una bandeja de potencia", "Soltar bajo, con el brazo doblado"],
            corrections: ["Mirada al aro en todo el recorrido", "Mantener la velocidad hasta los dos apoyos", "Estirar el brazo hacia el aro antes de soltar"],
            questions: ["¿Cuándo sentiste que llegaba el defensor?", "¿Qué te dio soltar con el brazo largo?"],
            variants: ["Perseguidor desde el costado", "Por los dos lados", "Con pase de salida del entrenador"],
            progressions: ["Decidir la finalización ante el defensor", "2 contra 1 de contraataque"],
            regressions: ["Perseguidor más lejos", "Media cancha"],
            evaluation: ["Convierte 3 de 5 con perseguidor", "No frena en 4 de 5"],
            adaptations: [{ id: "media", label: "En media cancha", text: "Salida desde la línea de tres con el perseguidor tres metros atrás.", req: { court: "half" } }],
            board: {
                id: "fingerroll-perseguidor",
                title: "Finger roll con perseguidor",
                intro: "Atacante con balón cerca de la mitad de la cancha; perseguidor dos metros detrás.",
                spec: T.spec({ o1: O("1", 12.0, 4.0), x1: D("1", 13.6, 4.6) }, [
                    { name: "Organización", note: "El perseguidor dos metros detrás del atacante.", ball: "o1" },
                    { name: "Salida", note: "A la señal, el 1 dribla en línea recta al aro. El perseguidor corre detrás.", strokes: [["dribble", "o1", [6.0, 5.0]], ["move", "x1", [7.8, 5.4]]] },
                    { name: "Llegada", note: "Recoge el balón sin frenar; el perseguidor se acerca.", strokes: [["dribble", "o1", [3.0, 5.8]], ["move", "x1", [4.4, 6.0]]] },
                    { name: "Soltar temprano", note: "Finger roll con el brazo estirado antes de que llegue el perseguidor.", strokes: [["shot", "o1", HOOP]], texts: [{ x: 2.4, y: 4.6, text: "soltá antes", size: "s", color: ORANGE }] }
                ])
            }
        },
        {
            id: "ej-fingerroll-decidir",
            name: "Decidir la finalización ante el defensor",
            concepts: ["finger-roll", "extension", "mano-finalizacion"],
            works: ["Finger roll", "Bandeja en extensión", "Lectura del defensor"],
            short: "Elegir finger roll, extensión o bandeja según dónde llega el defensor",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "oposicion", tipo: "problema", opposition: true,
            objective: "Elegir la finalización de brazo largo según el defensor: si persigue por detrás, finger roll temprano; si llega desde el costado, extensión lejos de él; si no llega, bandeja normal.",
            secondary: ["Ver al defensor antes del último apoyo", "Las dos manos", "No decidir antes de tiempo"],
            players: "De 3 a 12 en grupos de tres: atacante, defensor y pasador",
            organization: "El atacante en el ala derecha. El defensor elige dónde empezar: detrás del atacante o en la zona del lado contrario. El pasador en la cima con balón.",
            development: "El pasador entrega al atacante, que ataca el aro. El defensor, según dónde empezó, persigue por detrás o sale al costado como ayuda. El atacante elige la finalización. Se rota cada tres repeticiones.",
            rules: ["El defensor decide en secreto desde dónde sale", "Sin faltas: si hay contacto con el brazo, se repite", "Punto extra si la finalización elegida era la correcta"],
            cues: ["«¡Mirá de dónde viene!»", "«¡De atrás: soltá temprano!»", "«¡Del costado: lejos!»"],
            errors: ["Elegir la finalización antes de ver al defensor", "Usar siempre la misma", "Perder la velocidad mirando al defensor"],
            corrections: ["Vista arriba en el último dribling", "Nombrar en voz alta lo que vio el atacante después de cada repetición", "Mirar al defensor de reojo, la vista en el aro"],
            questions: ["¿De dónde venía el defensor?", "¿Por qué elegiste esa finalización?"],
            variants: ["Ataque por la izquierda", "Defensor que puede salir de frente", "Con un segundo atacante para pasar"],
            progressions: ["Persecución con ayuda: extender o pasar", "2 contra 2 desde el ala"],
            regressions: ["El defensor avisa desde dónde sale", "Defensor caminando"],
            evaluation: ["Elige bien en 3 de 5", "Convierte la mitad de sus finalizaciones"],
            board: {
                id: "fingerroll-decidir",
                title: "Decidir la finalización",
                intro: "El pasador en la cima, el atacante en el ala derecha y el defensor en la zona del lado contrario.",
                spec: T.spec({ p: O("3", 8.6, 7.5), o1: O("1", 6.8, 2.0), x1: D("1", 3.4, 9.6) }, [
                    { name: "Organización", note: "Esta vez el defensor sale desde el lado contrario, como una ayuda.", ball: "p" },
                    { name: "Pase y ataque", note: "El 3 pasa al 1, que ataca el aro por la línea de fondo.", strokes: [["pass", "p", "o1"], ["dribble", "o1", [3.0, 3.8], 0.3]] },
                    { name: "Llega del costado", note: "El defensor sale hacia el camino del 1.", strokes: [["rotation", "x1", [2.4, 6.4]]], texts: [{ x: 3.2, y: 7.2, text: "del costado", size: "s", color: RED }] },
                    { name: "Extensión", note: "Como llega del costado, el 1 aleja el balón: extensión con la derecha hacia la línea de fondo.", strokes: [["move", "o1", [2.2, 4.8]], ["shot", "o1", HOOP]] },
                    { name: "Otra repetición: desde atrás", texts: [], note: "Si el defensor persigue por detrás, el 1 no frena y suelta un finger roll temprano.", move: { x1: [7.8, 2.8], o1: [6.8, 2.0] }, ball: "o1", strokes: [["dribble", "o1", [2.8, 5.0], 0.3], ["move", "x1", [4.0, 4.4]]] },
                    { name: "Finger roll", note: "Brazo estirado y el balón rueda al aro.", strokes: [["shot", "o1", HOOP]], texts: [{ x: 2.0, y: 4.0, text: "temprano", size: "s", color: ORANGE }] }
                ])
            }
        }
    ];

    var boards = [lectura].concat(defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; }));
    var exercises = defs.map(function (c) { return T.exercise(c, "Finger roll"); });

    var aprender = [
        {
            id: "que-es", title: "Qué es", kind: "interpretation",
            blocks: [
                { p: "El finger roll es una **finalización de brazo largo en la que el balón rueda por la punta de los dedos hasta el aro**, en lugar de empujarlo con la palma contra el tablero." },
                { p: "Lo más común es hacerlo **por abajo**, con la palma hacia arriba. También existe **por arriba**, con la palma hacia el aro y un toque de muñeca por encima del aro. Las dos van en la misma ficha porque se entrenan igual: brazo estirado y toque suave." }
            ]
        },
        {
            id: "para-que", title: "Para qué sirve", kind: "interpretation",
            blocks: [
                { list: ["Terminar en velocidad sin frenar, cuando frenar le daría tiempo al defensor.", "Soltar antes y más arriba que en una bandeja con la palma.", "Dar un toque suave que el aro perdona más cuando se llega rápido."] }
            ]
        },
        {
            id: "cuando", title: "Cuándo utilizarlo", kind: "interpretation",
            blocks: [
                { p: "Sobre todo **en carrera y con el defensor detrás o llegando tarde**: contraataque, corte por detrás o penetración ganada. Si el defensor ya está delante y alto, el finger roll se tapa fácil: mejor floater, reversa o pase. Si hay contacto, conviene una bandeja de potencia." }
            ]
        },
        {
            id: "principios", title: "Principios técnicos", kind: "interpretation",
            blocks: [
                { steps: [
                    { title: "No frenar", text: "Los dos apoyos se hacen a la misma velocidad que la carrera; el último paso es corto para subir." },
                    { title: "Balón protegido hasta arriba", text: "Sube con las dos manos y recién arriba se separa la mano que tira." },
                    { title: "Brazo estirado", text: "El brazo se extiende hacia el aro para soltar lo más alto y cerca posible." },
                    { title: "Rodar, no empujar", text: "Por abajo, la palma mira hacia arriba y el balón sale rodando de los dedos con efecto hacia atrás." },
                    { title: "Las dos manos", text: "Por la derecha con la derecha, por la izquierda con la izquierda." }
                ] },
                { figure: "finger-roll", caption: "Ilustración propia de Basket Lab. Esquema orientativo, no representa la biomecánica exacta." }
            ]
        },
        {
            id: "ejecutar", title: "Cómo hacerlo (paso a paso)", kind: "interpretation", audience: "player",
            blocks: [
                { list: ["Atacá el aro sin frenar.", "Recogé el balón con las dos manos y hacé los dos apoyos como en la bandeja.", "Subí el balón protegido y estirá el brazo hacia el aro.", "Girá la palma hacia arriba y dejá que el balón ruede por los dedos.", "Soltá suave: tiene que caer en el aro, no golpear el tablero.", "Practicá también con la mano débil."] }
            ]
        },
        {
            id: "errores", title: "Errores frecuentes", kind: "interpretation",
            blocks: [
                { table: { head: ["Error", "Qué provoca", "Corrección"], rows: [
                    ["Lanzar el balón", "Rebota fuerte en el aro o el tablero", "Imaginar que se apoya el balón sobre el aro"],
                    ["Brazo doblado", "Se suelta bajo y lejos", "Estirar el brazo antes de soltar"],
                    ["Frenar antes de saltar", "El defensor llega a tapar", "Mantener la velocidad hasta los apoyos"],
                    ["Usarlo con el defensor delante", "Tapón fácil", "Elegir floater, reversa o pase"],
                    ["Soltar una mano demasiado pronto", "Pérdida en la subida", "Dos manos hasta arriba"]
                ] } }
            ]
        },
        {
            id: "variantes", title: "Variantes", kind: "interpretation",
            blocks: [
                { list: [
                    "**Por abajo:** palma hacia arriba; la forma más común.",
                    "**Por arriba:** palma hacia el aro y toque de muñeca por encima del aro; pide llegar más alto.",
                    "**Bandeja en extensión:** cuando el defensor llega del costado, el brazo se aleja hacia el otro lado (ficha propia).",
                    "**Floater:** cuando el defensor ya está esperando delante (ficha propia)."
                ] }
            ]
        }
    ];

    var visualizar = [
        {
            id: "videos", title: "Video oficial relacionado", kind: "official", refs: ["S1"],
            blocks: [
                { video: "fiba-cdp-finishing", purpose: "Ver cómo plantea la WABC las habilidades de finalización cerca del aro. Es un video general: no lo revisamos minuto a minuto, así que no sabemos si muestra un finger roll ni en qué momento.", observe: ["Qué finalizaciones se enseñan en carrera.", "Cómo se protege el balón al subir.", "Cómo se agrega un defensor que persigue."] }
            ]
        },
        {
            id: "esquema", title: "El gesto del finger roll", kind: "interpretation",
            blocks: [{ figure: "finger-roll", caption: "Brazo estirado, palma hacia arriba y el balón que rueda por la punta de los dedos." }]
        },
        "lectura-finger-roll"
    ];

    var entrenar = [
        {
            id: "progresion", title: "Progresión orientativa", kind: "method", refs: ["S2"],
            blocks: [
                { p: "No es una secuencia obligatoria. El finger roll se aprende rápido sin defensor, pero su sentido aparece cuando alguien persigue: sumalo pronto [S2]." },
                { table: { head: ["Etapa", "Qué se busca", "Ejercicio"], rows: [
                    ["Iniciación", "El gesto en carrera", "Finger roll en carrera desde dos filas"],
                    ["Aplicación dinámica", "Soltar temprano con un perseguidor", "Finger roll con perseguidor"],
                    ["Oposición", "Elegir entre finger roll, extensión y bandeja", "Decidir la finalización ante el defensor"]
                ] } }
            ]
        },
        {
            id: "solo", title: "Cómo practicar solo", kind: "method", audience: "player",
            blocks: [
                { list: ["Desde un paso del aro, sin dribling: brazo estirado y que ruede. Diez por mano.", "Desde el ala con un dribling y después con dos, sin frenar.", "Terminá con diez por lado desde la mitad de la cancha, contando las que entran sin tocar el aro."] }
            ]
        },
        {
            id: "consignas", title: "Consignas y correcciones", kind: "method", audience: "coach",
            blocks: [
                { list: ["«¡Palma arriba!»", "«¡Que ruede!»", "«¡Sin frenar!»", "«¡Soltá antes!»"] },
                { p: "Si el balón golpea fuerte, pedí que lo «apoye» en el aro. Preguntá «¿de dónde venía el defensor?» antes de corregir la elección [S2]." }
            ]
        },
        {
            id: "adaptaciones", title: "Adaptaciones según edad y nivel", kind: "method", audience: "coach",
            blocks: [
                { table: { head: ["Grupo", "Adaptación"], rows: [
                    ["Minibásquet", "Primero la bandeja; el finger roll puede aparecer como juego («que ruede») con aro bajo y balón chico"],
                    ["U13–U15", "Las dos manos y en carrera; perseguidor a distancia"],
                    ["U17 y mayores", "Elegir entre finger roll, extensión, floater o pase según el defensor"]
                ] } }
            ]
        }
    ];

    var evaluar = [
        {
            id: "criterios", title: "Criterios de observación", kind: "interpretation",
            blocks: [
                { checklist: ["No frena antes de los apoyos", "Sube el balón con las dos manos", "Estira el brazo al soltar", "El balón rueda por los dedos, sin empujarlo", "Lo usa con el defensor detrás, no delante", "Lo hace con las dos manos"] },
                { p: "Las casillas se guardan solo en este dispositivo. Sirven para observar, no para calificar." }
            ]
        },
        {
            id: "indicadores", title: "Indicadores de progreso", kind: "method",
            blocks: [
                { table: { head: ["Nivel", "Lo hace…"], rows: [
                    ["Inicial", "En carrera sin defensor y con la mano buena"],
                    ["Intermedio", "Con las dos manos y con un perseguidor"],
                    ["Avanzado", "Lo elige cuando corresponde frente a otras finalizaciones"]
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
        id: "fund-finger-roll",
        conceptId: "finger-roll",
        sectionId: "fundamento_finger-roll",
        title: "Finger roll",
        subtitle: "La finalización de brazo largo en carrera: el balón rueda por los dedos y se suelta antes de que llegue el defensor.",
        crumbs: "Basket Lab · Fundamentos · Finalizaciones · Extensiones",
        sectionLabel: "Fundamentos · Finalizaciones",
        playCategory: "Fundamentos",
        meta: ["Finalizaciones", "Nivel intermedio", "4 pizarras", "1 video oficial relacionado", "3 ejercicios"],
        updated: "2026-11-29",
        tabOrder: ["aprender", "visualizar", "entrenar", "evaluar", "fuentes"],
        modes: true,
        quickJumps: [
            { label: "Ir a los ejercicios", tab: "entrenar", section: "ej-fingerroll-filas" },
            { label: "Ver esquema, pizarra y video", tab: "visualizar" }
        ],
        ficha: {
            en: "Finger roll",
            definition: "Finalización en carrera con el brazo estirado en la que el balón rueda por la punta de los dedos hasta el aro, normalmente con la palma hacia arriba.",
            objective: "Terminar en velocidad y soltar antes de que llegue el defensor.",
            level: "Intermedio (parte de la bandeja).",
            prereqs: ["Bandeja"],
            applications: ["Contraataque con un defensor que persigue", "Corte por detrás", "Penetración ganada en velocidad"],
            media: "1 video oficial de FIBA relacionado con las finalizaciones (sin marcas de tiempo), 1 esquema propio, 1 pizarra de lectura y 3 pizarras de ejercicios.",
            figure: "finger-roll",
            modeIntro: {
                player: "**Modo jugador:** cómo hacer rodar el balón y cómo practicarlo solo.",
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
