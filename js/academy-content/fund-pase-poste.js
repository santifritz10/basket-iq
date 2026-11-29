/*
 * Basket Lab · Fundamentos · Pase desde el poste (subárea «Lecturas» de Juego en el poste)
 *
 * Redacción original de Basket Lab en español. Las citas [S1]..[Sn] remiten a la bibliografía
 * del final. Sin video: no encontramos uno oficial sobre el juego en el poste cuya existencia y
 * permiso de inserción pudiéramos comprobar.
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
        Cat.source("wabc-l2-2-1-5", "S1"),
        Cat.source("mini-es", "S2", { locator: "2 Enseñanza centrada en el juego (2.1–2.3, págs. 6–9)", used: "Incluir un defensor desde temprano y enseñar a partir del juego, con preguntas." })
    ];

    var lectura = {
        id: "lectura-pase-poste",
        title: "Llega la ayuda: el balón sale",
        kind: "interpretation",
        intro: "El 5 recibe en el poste bajo derecho. El defensor del pasador deja a su atacante para doblar. La pizarra muestra la lectura, no la técnica del pase.",
        spec: T.spec({ o2: O("2", 6.4, 1.8), x2: D("2", 5.6, 2.6), o5: O("5", 2.6, 4.5), x5: D("5", 3.3, 4.9), o3: O("3", 6.6, 13.0), x3: D("3", 5.4, 11.0) }, [
            { name: "Pase al poste", note: "El 2 pasa al 5, que recibe con las dos manos y el balón arriba.", ball: "o2", strokes: [["pass", "o2", "o5"]] },
            { name: "Llega la ayuda", note: "El defensor del 2 baja a doblar al poste. El 5 lo siente o lo ve al girar la cabeza.", ball: "o5", strokes: [["rotation", "x2", [3.2, 3.6]]], texts: [{ x: 4.4, y: 2.6, text: "doble", size: "s", color: RED }] },
            { name: "Por donde vino la ayuda", note: "El que quedó libre es el 2: el 5 le devuelve el balón por arriba del doble.", strokes: [["pass", "o5", "o2"]], zones: [T.zone(5.6, 1.0, 1.6, 1.6)] },
            { name: "Tiro o ataque al closeout", note: "El 2 tira o ataca el closeout del defensor que vuelve.", ball: "o2", zones: [], strokes: [["shot", "o2", HOOP], ["rotation", "x2", [5.4, 2.4]]] }
        ])
    };

    var defs = [
        {
            id: "ej-poste-salidas-senal",
            name: "Salidas del poste con señal del entrenador",
            concepts: ["pase-desde-poste", "kick-out", "pivote-frontal"],
            works: ["Pase desde el poste", "Ver la ayuda", "Pase con pivote"],
            short: "Girar la cabeza, ver de dónde viene la ayuda y pasar al libre",
            cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 8, minutes: [6, 8],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "desarrollo", tipo: "analitico", opposition: false,
            objective: "Automatizar la salida del balón desde el poste: recibir, girar la cabeza hacia el centro, ver de dónde llega la «ayuda» (el entrenador) y pasar al compañero que esa ayuda dejó libre.",
            secondary: ["Balón arriba, protegido", "Pivote para abrir la línea de pase", "Pase por arriba o picado según el defensor"],
            players: "De 4 a 8: un poste y tres jugadores de perímetro; rotan",
            organization: "Poste en el poste bajo derecho. Tres jugadores en el perímetro: ala derecha, cima y ala izquierda. El entrenador cerca del poste, del lado del centro.",
            development: "El ala derecha pasa al poste. El entrenador se acerca al poste desde un lugar distinto cada vez: desde el ala, desde la cima o desde el lado contrario. El poste ve de dónde vino y pasa al jugador de ese lugar, que tira. Se rota cada cuatro pases.",
            rules: ["El poste no puede driblar", "El pase va al jugador cuyo lugar dejó la ayuda", "Pase correcto y tiro adentro = punto para el grupo"],
            cues: ["«¡Girá la cabeza!»", "«¡Por donde vino!»", "«¡Balón arriba!»"],
            errors: ["Bajar el balón al sentir la ayuda", "Pasar sin mirar", "Pasar siempre al mismo lado"],
            corrections: ["Balón por encima de la cabeza o al mentón", "Girar la cabeza al centro apenas recibe", "Nombrar el lugar de donde vino la ayuda antes de pasar"],
            questions: ["¿Desde dónde vino la ayuda?", "¿Quién quedó libre?"],
            variants: ["Ayuda de dos personas a la vez", "Pase picado obligatorio", "Desde el poste bajo izquierdo"],
            progressions: ["Poste más dos tiradores contra dos defensores", "4 contra 4 adentro-afuera"],
            regressions: ["El entrenador dice el lugar en voz alta", "El poste empieza ya de frente"],
            evaluation: ["Pasa al jugador correcto en 4 de 5", "No baja el balón"],
            board: {
                id: "poste-salidas-senal",
                title: "Salidas del poste con señal",
                intro: "El 5 en el poste bajo derecho; tres jugadores en el perímetro. El entrenador hace de ayuda.",
                spec: T.spec({ e: E(4.0, 6.4), o2: O("2", 6.4, 1.8), o1: O("1", 8.6, 7.5), o3: O("3", 6.4, 13.2), o5: O("5", 2.6, 4.5) }, [
                    { name: "Organización", note: "Tres en el perímetro y el 5 en el poste. El entrenador cerca, del lado del centro.", ball: "o2" },
                    { name: "Pase al poste", note: "El 2 pasa al 5.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Ayuda desde la cima", note: "Esta vez el entrenador llega desde la cima: el 1 quedó libre.", ball: "o5", strokes: [["move", "e", [3.4, 5.4]]], texts: [{ x: 5.0, y: 6.6, text: "ayuda", size: "s", color: RED }] },
                    { name: "Pase al libre", note: "El 5 gira la cabeza, ve de dónde vino la ayuda y pasa al 1.", strokes: [["pass", "o5", "o1"]] },
                    { name: "Tiro", note: "El 1 tira. Se rota.", ball: "o1", strokes: [["shot", "o1", HOOP]] }
                ])
            }
        },
        {
            id: "ej-poste-3c2",
            name: "Poste más dos tiradores contra dos defensores",
            concepts: ["pase-desde-poste", "lectura-defensor-poste", "kick-out"],
            works: ["Pase desde el poste", "Lectura de la ayuda", "Tiro desde la recepción"],
            short: "Atacar si no hay ayuda; pasar al libre si la hay",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 5, max: 10, minutes: [8, 10],
            materials: ["Balones"], materialsText: "Un balón por grupo",
            etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
            objective: "Leer con oposición real si llega o no la ayuda: un defensor marca al poste y otro defiende a los dos tiradores; si el segundo ayuda, el balón sale al tirador libre; si no, el poste ataca.",
            secondary: ["Recibir con la cabeza arriba", "Pase rápido antes del closeout", "Tiro desde la recepción"],
            players: "Grupos de cinco: poste, dos tiradores y dos defensores; rotan",
            organization: "Poste en el poste bajo derecho con su defensor. Tiradores en el ala derecha y en la cima. Un solo defensor para los dos tiradores, ubicado entre ellos.",
            development: "Un tirador pasa al poste. El defensor de los tiradores decide: ayudar en el poste o quedarse. Si ayuda, el poste pasa al tirador que quedó solo; si no, el poste juega 1 contra 1. Se juega hasta canasta o pérdida.",
            rules: ["El defensor de los tiradores decide en cada repetición", "El poste tiene dos segundos para decidir", "Canasta del poste sin ayuda o tiro tras pase de la ayuda = 2 puntos"],
            cues: ["«¡¿Vino o no vino?!»", "«¡Si vino, afuera!»", "«¡Si no, atacá!»"],
            errors: ["Pasar siempre afuera aunque no haya ayuda", "Atacar contra dos defensores", "Pasar tarde, cuando el defensor ya volvió"],
            corrections: ["Mirar al defensor de los tiradores al recibir", "Contar a dos y decidir", "Pase por arriba apenas el defensor da el paso"],
            questions: ["¿Qué hizo el defensor de los tiradores?", "¿Cuándo convenía atacar?"],
            variants: ["Tiradores en el ala y la esquina", "Ayuda permitida también del defensor del poste", "Con un dribling para el tirador que recibe"],
            progressions: ["4 contra 4 adentro-afuera"],
            regressions: ["El defensor avisa con la voz si va a ayudar", "Ayuda solo caminando"],
            evaluation: ["Decide bien en 3 de 5", "Tirador listo para tirar en todas las recepciones"],
            board: {
                id: "poste-3c2",
                title: "Poste y dos tiradores contra dos",
                intro: "El 5 en el poste bajo derecho con su defensor. El 2 en el ala y el 1 en la cima; un solo defensor (X) para los dos.",
                spec: T.spec({ o1: O("1", 8.6, 7.5), o2: O("2", 6.4, 1.8), xp: D("X", 6.6, 4.6), o5: O("5", 2.6, 4.5), x5: D("5", 3.3, 4.9) }, [
                    { name: "Organización", note: "Un defensor para los dos tiradores.", ball: "o2" },
                    { name: "Pase al poste", note: "El 2 pasa al 5.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Ayuda", note: "X baja a ayudar en el poste.", ball: "o5", strokes: [["rotation", "xp", [3.8, 4.2]]], texts: [{ x: 5.0, y: 3.4, text: "ayuda", size: "s", color: RED }] },
                    { name: "Pase al libre", note: "El 5 ve la ayuda y pasa al tirador más alejado de X: el 1 en la cima.", strokes: [["pass", "o5", "o1"]] },
                    { name: "Tiro", note: "El 1 tira antes de que X llegue.", ball: "o1", strokes: [["shot", "o1", HOOP], ["rotation", "xp", [6.8, 6.4]]] }
                ])
            }
        },
        {
            id: "ej-poste-4c4",
            name: "4 contra 4 adentro-afuera",
            concepts: ["pase-desde-poste", "lectura-defensor-poste", "skip"],
            works: ["Pase desde el poste", "Juego adentro-afuera", "Pase cruzado"],
            short: "Jugar con el poste y castigar la ayuda con el pase afuera",
            cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 8, max: 12, minutes: [10, 12],
            materials: ["Balones", "Petos"], materialsText: "Un balón y petos de dos colores",
            etapa: "transferencia", tipo: "situacion-real", opposition: true,
            objective: "Transferir la lectura del poste al juego: un 4 contra 4 en media cancha donde el balón tiene que pasar por el poste y la defensa puede ayudar libremente.",
            secondary: ["Espaciado de los de afuera", "Recolocarse después del pase al poste", "Pase cruzado al lado débil"],
            players: "De 8 a 12: dos equipos de cuatro, con un poste cada uno; los demás esperan",
            organization: "Media cancha. Cada equipo con un poste y tres jugadores de perímetro. La defensa juega libre.",
            development: "Se juega 4 contra 4. Antes de tirar, el balón tiene que entrar al poste al menos una vez. Si el poste anota, 2 puntos; si pasa afuera tras una ayuda y el equipo anota, 3 puntos. A los cinco ataques se cambia.",
            rules: ["El balón entra al poste antes de tirar", "Los de afuera se recolocan después del pase al poste", "Gana el primero en 10 puntos"],
            cues: ["«¡Adentro!»", "«¡Si ayudan, afuera!»", "«¡Movete después del pase!»"],
            errors: ["Los de afuera se quedan quietos", "El poste fuerza el tiro contra dos", "Pase afuera sin ventaja"],
            corrections: ["Después de pasar al poste, cortar o cambiar de lugar", "Mirar al centro apenas recibe", "Pasar al que dejó el defensor que ayudó"],
            questions: ["¿Qué defensor ayudó y a quién dejó?", "¿Cómo se movieron los de afuera?"],
            variants: ["3 contra 3 con poste", "Con pase cruzado obligatorio tras la salida del poste", "Defensa con doble fija al poste"],
            progressions: ["5 contra 5 con poste"],
            regressions: ["La defensa no puede doblar", "Poste sin defensor que lo anticipe"],
            evaluation: ["El poste decide bien en 3 de 5", "El equipo anota tras la salida del poste"],
            board: {
                id: "poste-4c4",
                title: "4 contra 4 adentro-afuera",
                intro: "El 5 en el poste bajo derecho; el 1 en la cima, el 2 en el ala derecha y el 3 en el ala izquierda, cada uno con su defensor.",
                spec: T.spec({ o1: O("1", 8.6, 7.5), x1: D("1", 7.6, 7.5), o2: O("2", 6.4, 1.8), x2: D("2", 5.6, 2.6), o3: O("3", 6.4, 13.2), x3: D("3", 5.2, 11.4), o5: O("5", 2.6, 4.5), x5: D("5", 3.3, 4.9) }, [
                    { name: "Organización", note: "Cuatro contra cuatro en media cancha.", ball: "o2" },
                    { name: "Adentro", note: "El 2 pasa al poste.", strokes: [["pass", "o2", "o5"]] },
                    { name: "Ayuda del lado débil", note: "El defensor del 3 baja a ayudar desde el otro lado.", ball: "o5", strokes: [["rotation", "x3", [3.2, 7.4]], ["move", "o2", [8.2, 1.2]]], texts: [{ x: 4.4, y: 8.6, text: "ayuda", size: "s", color: RED }] },
                    { name: "Afuera, al lado débil", note: "El 5 pasa cruzado al 3, que quedó solo.", strokes: [["pass", "o5", "o3"]] },
                    { name: "Tiro o ataque al closeout", note: "El 3 tira o ataca al defensor que vuelve.", ball: "o3", strokes: [["shot", "o3", HOOP], ["rotation", "x3", [5.4, 11.8]]] }
                ])
            }
        }
    ];

    var boards = [lectura].concat(defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; }));
    var exercises = defs.map(function (c) { return T.exercise(c, "Pase desde el poste"); });

    var aprender = [
        {
            id: "que-es", title: "Qué es", kind: "interpretation",
            blocks: [
                { p: "El pase desde el poste es **la lectura de la ayuda cuando el poste recibe: si un defensor deja a su atacante para ayudar o doblar, el balón sale hacia el compañero que quedó libre**." },
                { p: "Es la otra mitad de la lectura del poste: la ficha «Lectura del defensor en el poste» resuelve el 1 contra 1; esta, lo que pasa cuando llega un segundo defensor. El manual WABC describe estas decisiones del poste y del perímetro según la ayuda como algo que se enseña con lecturas, no con jugadas fijas [S1]." }
            ]
        },
        {
            id: "para-que", title: "Para qué sirve", kind: "interpretation",
            blocks: [
                { list: ["Castigar la ayuda y el doble con un tiro abierto.", "Evitar que el poste fuerce un tiro contra dos defensores.", "Mover a la defensa adentro y afuera para crear un closeout."] }
            ]
        },
        {
            id: "cuando", title: "Cuándo utilizarlo", kind: "interpretation",
            blocks: [
                { p: "Cuando, al recibir en el poste, **llega un segundo defensor**: el del pasador, el de la cima o el del lado débil. Si nadie ayuda, el poste ataca. La decisión se toma en uno o dos segundos: más tarde, la defensa ya se recuperó." }
            ]
        },
        {
            id: "principios", title: "Principios técnicos", kind: "interpretation",
            blocks: [
                { steps: [
                    { title: "Balón arriba", text: "Al sentir la ayuda, el balón sube por encima de la cabeza o al mentón, nunca a la cintura." },
                    { title: "Girar la cabeza al centro", text: "Apenas recibe, el poste mira hacia el centro de la cancha: de ahí suelen venir las ayudas." },
                    { title: "Por donde vino la ayuda", text: "El libre suele ser el atacante del defensor que ayudó. Si ayudó el del pasador, el pase vuelve al pasador." },
                    { title: "Pase por arriba o picado", text: "Por arriba del doble si los defensores están altos; picado si tienen las manos arriba." },
                    { title: "Los de afuera se mueven", text: "Después del pase al poste, los de perímetro se recolocan para dar un ángulo de pase limpio." }
                ] },
                { figure: "post-pass-out", caption: "Ilustración propia de Basket Lab. Esquema orientativo." }
            ]
        },
        {
            id: "ejecutar", title: "Cómo hacerlo (paso a paso)", kind: "interpretation", audience: "player",
            blocks: [
                { list: ["Recibí con las dos manos y el balón protegido.", "Girá la cabeza al centro: ¿viene alguien?", "Si no viene nadie, atacá a tu defensor.", "Si viene, subí el balón y pivotá para abrir la línea de pase.", "Pasá al compañero del defensor que vino a ayudar.", "Después del pase, movete: podés recibir otra vez."] }
            ]
        },
        {
            id: "errores", title: "Errores frecuentes", kind: "interpretation",
            blocks: [
                { table: { head: ["Error", "Qué provoca", "Corrección"], rows: [
                    ["Bajar el balón al sentir la ayuda", "Robo", "Balón arriba, codos afuera"],
                    ["Tiro forzado contra dos", "Tapón o mal tiro", "Ver la ayuda y pasar"],
                    ["Pasar afuera sin que haya ayuda", "Se pierde la ventaja del poste", "Atacar si no viene nadie"],
                    ["Pasar tarde", "La defensa ya se recuperó", "Decidir en uno o dos segundos"],
                    ["Pase al jugador marcado", "Pérdida", "Pasar al atacante del defensor que ayudó"]
                ] } }
            ]
        },
        {
            id: "variantes", title: "Variantes", kind: "interpretation",
            blocks: [
                { list: [
                    "**Devolución al pasador:** cuando ayuda el defensor del pasador.",
                    "**Pase cruzado al lado débil:** cuando ayuda el defensor del lado contrario (ver ficha «Pase cruzado al lado débil»).",
                    "**Pase al compañero que corta:** cuando la ayuda deja libre el camino al aro.",
                    "**Pase de descarga:** la misma lógica que en una penetración (ver ficha «Pase de descarga»)."
                ] }
            ]
        }
    ];

    var visualizar = [
        {
            id: "esquema", title: "Por dónde sale el balón", kind: "interpretation",
            blocks: [
                { figure: "post-pass-out", caption: "Si nadie ayuda, el poste ataca; si llega la ayuda, el balón sale hacia el compañero libre." },
                { callout: "No encontramos un video oficial sobre el juego en el poste que pudiéramos verificar. Preferimos no poner un video que no comprobamos.", tone: "info", title: "Sin video por ahora" }
            ]
        },
        "lectura-pase-poste"
    ];

    var entrenar = [
        {
            id: "progresion", title: "Progresión orientativa", kind: "method", refs: ["S1", "S2"],
            blocks: [
                { p: "No es una secuencia obligatoria. Conviene que la ayuda sea real lo antes posible y que los jugadores sumen puntos por decisiones correctas, como propone el manual WABC [S1] [S2]." },
                { table: { head: ["Etapa", "Qué se busca", "Ejercicio"], rows: [
                    ["Desarrollo técnico", "Ver de dónde viene la ayuda y pasar", "Salidas del poste con señal del entrenador"],
                    ["Oposición", "Atacar o pasar según la ayuda", "Poste más dos tiradores contra dos defensores"],
                    ["Transferencia al juego", "Adentro-afuera en juego libre", "4 contra 4 adentro-afuera"]
                ] } }
            ]
        },
        {
            id: "solo", title: "Cómo practicar solo", kind: "method", audience: "player",
            blocks: [
                { list: ["Contra una pared: recibí de espaldas, girá la cabeza, subí el balón y pasá a una marca alta y a una baja.", "Con un compañero que se mueve en el perímetro: girá la cabeza y pasale donde esté.", "Practicá el pase por arriba y el picado con las dos manos."] }
            ]
        },
        {
            id: "consignas", title: "Consignas y correcciones", kind: "method", audience: "coach",
            blocks: [
                { list: ["«¡Cabeza al centro!»", "«¡Balón arriba!»", "«¡Por donde vino!»", "«¡Si no vino nadie, atacá!»"] },
                { p: "Antes de corregir, preguntá «¿quién ayudó y a quién dejó?» [S1]." }
            ]
        },
        {
            id: "adaptaciones", title: "Adaptaciones según edad y nivel", kind: "method", audience: "coach",
            blocks: [
                { table: { head: ["Grupo", "Adaptación"], rows: [
                    ["Minibásquet", "Juegos de pasar y recibir en la zona; todos juegan de espaldas alguna vez"],
                    ["U13–U15", "Ayuda real pero sin doble; pase al libre"],
                    ["U17 y mayores", "Dobles, rotaciones y pase cruzado al lado débil"]
                ] } }
            ]
        }
    ];

    var evaluar = [
        {
            id: "criterios", title: "Criterios de observación", kind: "interpretation",
            blocks: [
                { checklist: ["Recibe y gira la cabeza al centro", "Mantiene el balón arriba ante la ayuda", "Ataca cuando no hay ayuda", "Pasa al atacante del defensor que ayudó", "Decide en uno o dos segundos", "Se mueve después del pase"] },
                { p: "Las casillas se guardan solo en este dispositivo. Sirven para observar, no para calificar." }
            ]
        },
        {
            id: "indicadores", title: "Indicadores de progreso", kind: "method",
            blocks: [
                { table: { head: ["Nivel", "Lo hace…"], rows: [
                    ["Inicial", "Pasa al libre con una ayuda marcada por el entrenador"],
                    ["Intermedio", "Distingue cuándo atacar y cuándo pasar con oposición real"],
                    ["Avanzado", "Lee dobles y rotaciones y encuentra el pase cruzado"]
                ] } }
            ]
        },
        {
            id: "objetivos", title: "Relación con los objetivos del jugador", kind: "method", audience: "coach",
            blocks: [
                { p: "Estos criterios pueden servir de referencia para un objetivo de juego en el poste o de pase en **Jugadores Lab**. La evaluación la carga el entrenador; ver la ficha no la cambia." }
            ]
        }
    ];

    return {
        id: "fund-pase-poste",
        conceptId: "pase-desde-poste",
        sectionId: "fundamento_pase-desde-poste",
        title: "Pase desde el poste",
        subtitle: "Leer la ayuda al recibir en el poste: si no viene nadie, atacar; si viene, el balón sale al compañero libre.",
        crumbs: "Basket Lab · Fundamentos · Juego en el poste · Lecturas",
        sectionLabel: "Fundamentos · Juego en el poste",
        playCategory: "Fundamentos",
        meta: ["Juego en el poste", "Nivel avanzado", "4 pizarras", "Sin video por ahora", "3 ejercicios"],
        updated: "2026-11-29",
        tabOrder: ["aprender", "visualizar", "entrenar", "evaluar", "fuentes"],
        modes: true,
        quickJumps: [
            { label: "Ir a los ejercicios", tab: "entrenar", section: "ej-poste-salidas-senal" },
            { label: "Ver esquema y pizarra", tab: "visualizar" }
        ],
        ficha: {
            en: "Passing out of the post",
            definition: "Decisión del poste al recibir: si un segundo defensor ayuda o dobla, pasar al compañero que ese defensor dejó libre; si nadie ayuda, atacar.",
            objective: "Castigar la ayuda con un tiro abierto y no forzar contra dos.",
            level: "Avanzado.",
            prereqs: ["Recepción en el poste", "Lectura del defensor en el poste"],
            applications: ["Doble marca al poste", "Ayuda del lado débil", "Juego adentro-afuera"],
            media: "Sin video verificado por ahora. 1 esquema propio, 1 pizarra de lectura y 3 pizarras de ejercicios.",
            figure: "post-pass-out",
            modeIntro: {
                player: "**Modo jugador:** cómo ver la ayuda y a quién pasar.",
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
