/*
 * Basket Lab · Preparación física · Evaluaciones y tests
 *
 * Tests de campo que se pueden tomar con el material del club (conos, conos tortuga, pelotas de
 * tenis, escaleritas y vallas), un celular como cronómetro y las líneas de la cancha.
 * Cada test tiene `test`: cómo se mide y cómo se registra el resultado (BasketPhysicalTests).
 *
 * Yo-Yo: protocolo de Bangsbo y col. (velocidades y tramos verificados en theyoyotest.com y en la
 * revisión de Schmitz y col., 2018). Versión infantil (YYIR1C, 16 m): Ahler y col., 2012.
 * Pizarras: metros sobre cancha FIBA girada (aro de arriba en x = 1,575).
 */
(function (root, factory) {
    var isNode = typeof module === "object" && module.exports;
    function build(P) {
        var T = isNode ? require("../drill-templates.js") : root.BasketDrillTemplates;
        return factory(T, P || (isNode ? require("../physical-core.js") : root.BasketPhysical));
    }
    if (isNode) module.exports = build();
    else if (root) {
        if (root.BasketPhysical) root.BasketPhysical.register(build(root.BasketPhysical));
        else (root.BasketPhysicalQueue = root.BasketPhysicalQueue || []).push(build);
    }
})(typeof window !== "undefined" ? window : null, function (T, P) {
    "use strict";

    var O = T.O;
    var HALF = { court: "half", rotation: 90 };
    var FULL = { court: "full", rotation: 90 };
    function S(players, phases, extra) {
        var s = { view: (extra && extra.view) || HALF, players: players, phases: phases };
        if (extra && extra.cones) s.cones = extra.cones;
        if (extra && extra.gear) s.gear = extra.gear;
        return s;
    }
    /** Línea de conos de banda a banda en x. */
    function line(x) { return [[x, 1.2], [x, 13.8]]; }

    var SOURCES = [
        { id: "S1", title: "The Yo-Yo intermittent recovery test: a useful tool for evaluation of physical performance in intermittent sports", publisher: "Bangsbo J., Iaia F. M., Krustrup P. · Sports Medicine 38(1), 37–51", year: "2008",
            used: "Protocolo original del Yo-Yo de recuperación intermitente (nivel 1): tramos de 2 × 20 m con 10 s de recuperación activa y velocidad creciente." },
        { id: "S2", title: "The Yo-Yo Intermittent Tests: A Systematic Review and Structured Compendium of Test Results", publisher: "Schmitz B. y col. · Frontiers in Physiology 9, 870", year: "2018",
            url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6041409", used: "Descripción del protocolo (velocidades iniciales, aumento de 0,5 km/h cada 8 tramos), criterio de finalización por dos faltas y necesidad de supervisión." },
        { id: "S3", title: "Yo-Yo Intermittent Recovery Test Level 1: tabla de niveles y distancias", publisher: "The Yo-Yo Test (sitio de referencia del test)", year: "consultado 2026",
            url: "https://www.theyoyotest.com/table-YYIR1.htm", used: "Velocidad y cantidad de tramos de cada nivel (de 5.1 a 23.8; 3640 m en total). Los usa el cronómetro de la app." },
        { id: "S4", title: "Reliability and validity of modified Yo-Yo IR1 test and Andersen test in 6–9-year-olds", publisher: "Ahler T., Bendiksen M., Krustrup P., Wedderkopp N. · European Journal of Applied Physiology 112(3), 871–876", year: "2012",
            url: "https://theyoyotest.com/yy-children.htm", used: "Versión infantil (YYIR1C): tramos de 2 × 16 m y recuperación de 2 × 4 m con los mismos pitidos." },
        { id: "S5", title: "Tests and measurements: The T-test", publisher: "Semenick D. · National Strength and Conditioning Association Journal 12(1), 36–37", year: "1990",
            used: "Distancias y recorrido del test de agilidad en T (9,14 m y 4,57 m)." }
    ];

    var defs = [];
    function add(c) { defs.push(c); }

    var YOYO_COMMON = {
        caps: ["resistencia", "velocidad", "agilidad"], mode: "grupal", equip: ["conos"],
        level: "Intermedio", minutes: [15, 25],
        technique: ["Llegar a cada línea justo con el pitido: ni antes ni después", "Pisar o pasar la línea con un pie en cada giro", "Giro corto y bajo, sin dar vueltas amplias", "En la recuperación, trotar suave hasta el cono de atrás y volver a la línea de salida antes del siguiente pitido"],
        errors: ["Salir antes del pitido", "Girar sin llegar a la línea", "Correr al máximo en los primeros niveles y llegar mucho antes", "Quedarse quieto en la recuperación lejos de la línea"],
        corrections: ["Esperar quieto en la línea hasta el pitido: salir antes es falta", "El evaluador mira las líneas y marca la falta", "Explicar que el test se gana con ritmo, no con velocidad al principio", "Volver a la línea de salida apenas termina el trote de recuperación"],
        safety: "Test de esfuerzo hasta el agotamiento: entrada en calor previa, hidratación, nadie lesionado o enfermo lo hace, y un adulto supervisa todo el tiempo. Se corta ante mareo, dolor en el pecho o malestar.",
        test: { kind: "yoyo", unit: "m", better: "higher", label: "Distancia (m)" }
    };

    add(Object.assign({}, YOYO_COMMON, {
        id: "pft-yoyo-ir1",
        name: "Yo-Yo test de recuperación intermitente (nivel 1)",
        short: "El test de resistencia intermitente más usado en deportes de equipo",
        ages: "U13 U15 U17 Mayores", min: 1, max: 20,
        players: "De 1 a 20 jugadores a la vez, con un evaluador cada 5 jugadores",
        space: "Un carril de 25 m (cancha completa, a lo largo)",
        objective: "Medir la capacidad de repetir esfuerzos intensos con poca recuperación, que es lo que pide un partido de básquet, y seguir su evolución durante la temporada.",
        secondary: ["Comparar a cada jugador consigo mismo a lo largo del año", "Planificar la carga según el estado de cada uno"],
        organization: "Tres líneas de conos a lo ancho de la cancha: el cono A, 5 m detrás de la línea de salida B, y el cono C, 20 m delante de B. Todos los jugadores en la línea B, separados 2 m. El celular con la app, con volumen alto, cerca del evaluador.",
        development: "Al pitido, correr 20 m hasta la línea C y llegar con el siguiente pitido; girar y volver a la línea B con el tercer pitido. Ahí suenan dos pitidos: empiezan los 10 segundos de recuperación activa, en los que hay que trotar hasta el cono A y volver a la línea B. Otros dos pitidos marcan el final del descanso y la salida del tramo siguiente (un solo pitido = giro en C). Los pitidos se acercan a medida que avanzan los niveles (empieza a 10 km/h y sube hasta 19 km/h). La primera vez que un jugador no llega a tiempo recibe una advertencia; la segunda vez sale del test. Su resultado es la distancia recorrida. El cronómetro de la app da los pitidos, anuncia los niveles y anota las faltas y los resultados.",
        dose: { r: "1 intento, hasta el agotamiento", s: "1", rec: "Al menos 48 h antes de otro esfuerzo máximo", i: "Máxima (al final)" },
        loads: [
            { a: "U13", r: "1 intento, con una práctica previa del protocolo", s: "1", rec: "48 h", i: "Alta a máxima", n: "Si a varios jugadores el test les queda muy largo o muy corto, usar la versión infantil de 16 m. Hacer antes una sesión de práctica con los primeros niveles." },
            { a: "U15 U17", r: "1 intento", s: "1", rec: "48 h", i: "Máxima (al final)", n: "Tomarlo 3 o 4 veces por temporada en las mismas condiciones (hora, cancha, calzado, después de un día liviano)." },
            { a: "Mayores", r: "1 intento", s: "1", rec: "48 h", i: "Máxima (al final)", n: "Útil al inicio de la pretemporada, al final de la pretemporada y a mitad de temporada." }
        ],
        variants: ["Versión infantil de 16 m (ver ficha propia)", "Test parcial hasta un nivel fijo (por ejemplo 15.8) como control sin llegar al agotamiento"],
        progressions: ["Repetir el test en las mismas condiciones para ver la evolución", "Registrar la frecuencia cardíaca al terminar, si hay pulsómetros"],
        regressions: ["Versión infantil de 16 m", "Una sesión previa solo para aprender el ritmo de los pitidos"],
        basis: "Protocolo del Yo-Yo de recuperación intermitente nivel 1 [S1] [S2]. Velocidades y tramos de cada nivel según la tabla de referencia [S3]. Las indicaciones por categoría son de Basket Lab.",
        refs: ["S1", "S2", "S3"],
        test: Object.assign({}, YOYO_COMMON.test, { version: "ir1" }),
        board: {
            id: "pft-yoyo-ir1",
            title: "Yo-Yo test nivel 1",
            intro: "Cono A, línea de salida B (5 m delante de A) y línea de giro C (20 m delante de B).",
            spec: S({ o1: O("1", 6, 4), o2: O("2", 6, 6.5), o3: O("3", 6, 9), o4: O("4", 6, 11.5) }, [
                { name: "Organización", note: "Todos en la línea B. A queda 5 m atrás y C 20 m adelante." },
                { name: "Ida: 20 m", note: "Al pitido, a la línea C, llegando con el pitido siguiente.", strokes: [["move", "o1", [26, 4]], ["move", "o2", [26, 6.5]], ["move", "o3", [26, 9]], ["move", "o4", [26, 11.5]]] },
                { name: "Vuelta: 20 m", note: "Giro en C y vuelta a B con el tercer pitido.", strokes: [["move", "o1", [6, 4]], ["move", "o2", [6, 6.5]], ["move", "o3", [6, 9]], ["move", "o4", [6, 11.5]]] },
                { name: "Recuperación: 10 s", note: "Trote suave hasta A y vuelta a B antes del próximo pitido.", strokes: [["move", "o1", [1.6, 4]], ["move", "o2", [1.6, 6.5]], ["move", "o3", [1.6, 9]], ["move", "o4", [1.6, 11.5]]] }
            ], { view: FULL, cones: line(1).concat(line(6), line(26)) })
        }
    }));

    add(Object.assign({}, YOYO_COMMON, {
        id: "pft-yoyo-infantil",
        name: "Yo-Yo test infantil (16 m)",
        short: "La versión del Yo-Yo para los más chicos",
        ages: "U9 U11 U13", level: "Inicial", min: 1, max: 16,
        players: "De 1 a 16 jugadores a la vez, con un evaluador cada 4 jugadores",
        space: "Un carril de 20 m (a lo largo de la cancha)",
        objective: "Medir la resistencia intermitente en las categorías formativas con una versión acortada del Yo-Yo, para que el test dure lo suficiente y sea un dato útil.",
        secondary: ["Aprender a regular el ritmo", "Tener un punto de partida para comparar en la temporada"],
        organization: "Tres líneas de conos: el cono A, 4 m detrás de la línea de salida B, y el cono C, 16 m delante de B. Los jugadores en la línea B, separados 2 m.",
        development: "Mismo funcionamiento que el Yo-Yo nivel 1, con los mismos pitidos, pero con tramos de 16 m en lugar de 20 m y una recuperación de 4 m en lugar de 5 m. Al pitido van a la línea C, vuelven a B con el pitido siguiente y en los 10 segundos de recuperación trotan hasta A y vuelven. Primera falta: advertencia; segunda falta: sale del test. El resultado es la distancia recorrida (cada tramo completo suma 32 m).",
        dose: { r: "1 intento, hasta que no pueda seguir el ritmo", s: "1", rec: "Al menos 48 h", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "1 intento, después de practicar los primeros niveles", s: "1", rec: "48 h", i: "Alta", n: "Presentarlo como un desafío personal, nunca como competencia entre chicos. Felicitar el esfuerzo, no el resultado." },
            { a: "U13", r: "1 intento", s: "1", rec: "48 h", i: "Alta a máxima", n: "Útil para los que todavía no completan los primeros niveles del Yo-Yo de 20 m." }
        ],
        variants: ["Yo-Yo nivel 1 de 20 m cuando el grupo ya lo puede sostener"],
        progressions: ["Pasar al Yo-Yo de 20 m en U13", "Repetirlo en las mismas condiciones a mitad y a fin de año"],
        regressions: ["Sesión de práctica solo hasta el nivel 13 para aprender el ritmo"],
        basis: "Versión infantil del Yo-Yo nivel 1 (YYIR1C) estudiada en chicos de 6 a 9 años [S4]: tramos de 2 × 16 m y recuperación de 2 × 4 m con los mismos pitidos que el original [S3]. Las indicaciones por categoría son de Basket Lab.",
        refs: ["S3", "S4"],
        test: Object.assign({}, YOYO_COMMON.test, { version: "ir1c" }),
        board: {
            id: "pft-yoyo-infantil",
            title: "Yo-Yo test infantil",
            intro: "Cono A, línea de salida B (4 m delante de A) y línea de giro C (16 m delante de B).",
            spec: S({ o1: O("1", 6, 4), o2: O("2", 6, 6.5), o3: O("3", 6, 9), o4: O("4", 6, 11.5) }, [
                { name: "Organización", note: "Todos en la línea B. A queda 4 m atrás y C 16 m adelante." },
                { name: "Ida: 16 m", note: "Al pitido, a la línea C.", strokes: [["move", "o1", [22, 4]], ["move", "o2", [22, 6.5]], ["move", "o3", [22, 9]], ["move", "o4", [22, 11.5]]] },
                { name: "Vuelta: 16 m", note: "Giro en C y vuelta a B con el tercer pitido.", strokes: [["move", "o1", [6, 4]], ["move", "o2", [6, 6.5]], ["move", "o3", [6, 9]], ["move", "o4", [6, 11.5]]] },
                { name: "Recuperación: 10 s", note: "Trote hasta A y vuelta a B.", strokes: [["move", "o1", [2.6, 4]], ["move", "o2", [2.6, 6.5]], ["move", "o3", [2.6, 9]], ["move", "o4", [2.6, 11.5]]] }
            ], { view: FULL, cones: line(2).concat(line(6), line(22)) })
        }
    }));

    add({
        id: "pft-sprint-20",
        name: "Sprint de 20 metros",
        short: "Medir la aceleración y la velocidad en distancias de básquet",
        caps: ["velocidad", "potencia"], mode: "individual", equip: ["conos"],
        materialsText: "Conos chicos para marcar la salida y la llegada; un celular con cronómetro",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [10, 15],
        players: "Todo el grupo, de a uno, con un evaluador en la llegada",
        space: "20 m en línea recta más 8 m para frenar (a lo largo de la cancha)",
        objective: "Medir la velocidad en 20 m, una distancia típica de un contraataque, para ver la evolución de cada jugador.",
        organization: "Línea de salida en la línea de fondo y línea de llegada a 20 m, marcadas con un cono a cada lado. El evaluador, a un costado de la llegada y alineado con ella.",
        development: "El jugador sale desde parado, con un pie adelante y sin balanceo previo, cuando quiere. El evaluador arranca el cronómetro con el primer movimiento del jugador y lo frena cuando el pecho cruza la línea de llegada. Dos intentos con 2 a 3 minutos de pausa; se registra el mejor.",
        dose: { r: "2 intentos", s: "1", rec: "2 a 3 min entre intentos", i: "Máxima" },
        loads: [
            { a: "U9 U11", r: "2 intentos", s: "1", rec: "3 min", i: "Alta", n: "Presentarlo como desafío personal. Mismo evaluador en todas las tomas para que el cronometraje sea parecido." },
            { a: "U13 U15", r: "2 intentos", s: "1", rec: "3 min", i: "Alta a máxima" },
            { a: "U17 Mayores", r: "2 o 3 intentos", s: "1", rec: "3 min", i: "Máxima", n: "Si hay dos evaluadores, tomar también el tiempo a los 10 m." }
        ],
        technique: ["Salida con un pie adelante, sin paso atrás", "Primeros pasos cortos y potentes", "Correr hasta pasar la línea, sin frenar antes", "El evaluador mira de costado, alineado con la línea"],
        errors: ["Dar un paso hacia atrás antes de salir", "Frenar antes de la línea", "Cronometrar desde atrás o de frente (error de paralaje)", "Cambiar de evaluador entre tomas"],
        corrections: ["Pie de atrás quieto hasta salir", "Poner un cono 5 m después de la llegada como meta real", "Evaluador siempre alineado con la línea de llegada", "Anotar quién cronometró para repetir en la próxima toma"],
        variants: ["Sprint de 10 m (aceleración pura)", "Sprint con pelota en dribbling (comparar con y sin pelota)"],
        progressions: ["Agregar tiempo parcial a los 10 m con un segundo evaluador"],
        regressions: ["Sprint de 10 m en U9"],
        basis: "Test de campo habitual. El procedimiento (salida desde parado, mejor de dos intentos, mismo evaluador) es la propuesta de Basket Lab para que las tomas se puedan comparar.",
        test: { kind: "time", unit: "s", better: "lower", label: "Tiempo (s)", trials: 2 },
        board: {
            id: "pft-sprint-20",
            title: "Sprint de 20 m",
            intro: "Salida en la línea de fondo y llegada a 20 m.",
            spec: S({ o1: O("1", 0.6, 7.5), c: T.coach(20, 1.6) }, [
                { name: "Salida", note: "Desde parado, cuando el jugador quiere. El evaluador (E) en la llegada, de costado." },
                { name: "Llegada", note: "El cronómetro se frena cuando el pecho cruza la línea de 20 m.", strokes: [["cut", "o1", [24, 7.5]]] }
            ], { view: FULL, cones: [[0.4, 5.5], [0.4, 9.5], [20, 5.5], [20, 9.5]] })
        }
    });

    add({
        id: "pft-5-10-5",
        name: "Test 5-10-5 (lanzadera de agilidad)",
        short: "Cambios de dirección de 180° cronometrados",
        caps: ["agilidad", "velocidad"], mode: "individual", equip: ["conos"],
        materialsText: "Tres conos chicos en línea, a 5 m; un celular con cronómetro",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [10, 15],
        players: "Todo el grupo, de a uno",
        space: "10 m en línea, a lo ancho de la cancha",
        objective: "Medir la capacidad de frenar, cambiar de dirección 180° y volver a acelerar, comparando además el lado derecho con el izquierdo.",
        organization: "Tres conos en línea separados 5 m. El jugador en el cono del medio, de frente al evaluador, con un pie a cada lado de la línea.",
        development: "A la señal, corre 5 m hacia un lado y toca la línea con la mano; vuelve 10 m hasta el otro cono y toca la línea; vuelve 5 m al centro, donde se frena el cronómetro. Dos intentos saliendo hacia la derecha y dos hacia la izquierda, con 2 minutos de pausa. Se registra el mejor de cada lado.",
        dose: { r: "4 intentos (2 por lado)", s: "1", rec: "2 min", i: "Máxima" },
        loads: [
            { a: "U11 U13", r: "2 intentos (1 por lado)", s: "1", rec: "2 min", i: "Alta", n: "Practicar el recorrido antes a velocidad media." },
            { a: "U15 U17 Mayores", r: "4 intentos (2 por lado)", s: "1", rec: "2 min", i: "Máxima", n: "Una diferencia grande entre lados vale la pena revisarla en el entrenamiento." }
        ],
        technique: ["Tocar la línea con la mano, bajando la cadera", "Girar siempre de frente al evaluador", "Salida explosiva después de cada toque", "Pasar el cono central corriendo al terminar"],
        errors: ["No tocar la línea", "Girar dando la espalda", "Frenar antes del final"],
        corrections: ["Intento nulo si no toca: se repite", "Marcar con un gesto hacia dónde se mira", "Cono de llegada real 2 m después del central"],
        variants: ["Con desplazamiento defensivo en lugar de carrera"],
        progressions: ["Comparar con la toma anterior lado por lado"],
        regressions: ["Distancias de 3-6-3 m en U11"],
        basis: "Test de agilidad de campo muy difundido (pro agility). Medidas en metros y criterios de registro: propuesta de Basket Lab.",
        test: { kind: "time", unit: "s", better: "lower", label: "Tiempo (s)", trials: 2, sides: true },
        board: {
            id: "pft-5-10-5",
            title: "Test 5-10-5",
            intro: "Tres conos a 5 m; el jugador en el del medio.",
            spec: S({ o1: O("1", 8, 7.5), c: T.coach(11.5, 7.5) }, [
                { name: "5 m a un lado", note: "Toca la línea con la mano.", strokes: [["cut", "o1", [8, 2.7]]] },
                { name: "10 m al otro lado", note: "Cambio de 180° y toque.", strokes: [["cut", "o1", [8, 12.3]]] },
                { name: "5 m al centro", note: "Cruza el cono central: se frena el cronómetro.", strokes: [["cut", "o1", [8, 7.5]]] }
            ], { cones: [[8, 2.5], [8.8, 7.5], [8, 12.5]] })
        }
    });

    add({
        id: "pft-test-t",
        name: "Test de agilidad en T",
        short: "Carrera, desplazamiento lateral y carrera hacia atrás",
        caps: ["agilidad", "velocidad"], mode: "individual", equip: ["conos"],
        materialsText: "Cuatro conos chicos; un celular con cronómetro",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [12, 15],
        players: "Todo el grupo, de a uno",
        space: "Una T de 9,14 m de largo y 9,14 m de ancho",
        objective: "Medir la agilidad con los desplazamientos propios del básquet: hacia adelante, laterales y hacia atrás.",
        organization: "Cono A de salida; cono B 9,14 m adelante; conos C y D a 4,57 m a cada lado de B. En la cancha: A en la línea central, B cerca de la línea de tiro libre.",
        development: "Desde A, carrera hasta B y tocar el cono; desplazamiento lateral hacia la izquierda hasta C y tocarlo; lateral hacia la derecha hasta D y tocarlo; lateral hacia la izquierda hasta B y tocarlo; carrera hacia atrás hasta A, donde se frena el cronómetro. En los laterales los pies no se cruzan. Dos intentos con 3 minutos de pausa; se registra el mejor.",
        dose: { r: "2 intentos", s: "1", rec: "3 min", i: "Máxima" },
        loads: [
            { a: "U13 U15", r: "2 intentos, después de una práctica lenta", s: "1", rec: "3 min", i: "Alta a máxima" },
            { a: "U17 Mayores", r: "2 o 3 intentos", s: "1", rec: "3 min", i: "Máxima" }
        ],
        technique: ["Tocar cada cono con la mano", "Laterales sin cruzar los pies", "Carrera hacia atrás mirando al frente", "Mantener la cadera baja en los cambios"],
        errors: ["Cruzar los pies en los laterales", "No tocar algún cono", "Girarse para volver corriendo de frente"],
        corrections: ["Intento nulo: se repite tras la pausa", "Mostrar el recorrido caminando antes", "Recordar: la vuelta es siempre de espaldas"],
        variants: ["Empezar el lateral hacia la derecha (anotar el lado)"],
        progressions: ["Comparar la toma con la anterior en las mismas condiciones"],
        regressions: ["Recorrido en T reducido a la mitad para U13 que recién empiezan"],
        basis: "Test de agilidad en T con las distancias clásicas de 9,14 m y 4,57 m [S5]. Indicaciones por categoría de Basket Lab.",
        refs: ["S5"],
        test: { kind: "time", unit: "s", better: "lower", label: "Tiempo (s)", trials: 2 },
        board: {
            id: "pft-test-t",
            title: "Test en T",
            intro: "A en la línea central; B 9,14 m adelante; C y D a 4,57 m de B.",
            spec: S({ o1: O("1", 13.8, 7.5) }, [
                { name: "A → B", note: "Carrera de frente hasta B.", strokes: [["cut", "o1", [4.9, 7.5]]] },
                { name: "B → C (izquierda)", note: "Lateral hacia la izquierda hasta C.", strokes: [["move", "o1", [4.7, 11.9]]] },
                { name: "C → D (derecha)", note: "Lateral hacia la derecha hasta D.", strokes: [["move", "o1", [4.7, 3.1]]] },
                { name: "D → B", note: "Lateral hacia la izquierda hasta B.", strokes: [["move", "o1", [4.7, 7.5]]] },
                { name: "B → A", note: "Carrera hacia atrás hasta A: se frena el cronómetro.", strokes: [["move", "o1", [13.8, 7.5]]] }
            ], { cones: [[14, 8.3], [4.66, 7.5], [4.66, 12.07], [4.66, 2.93]] })
        }
    });

    add({
        id: "pft-carrera-lineas",
        name: "Carrera de líneas cronometrada",
        short: "Resistencia anaeróbica con cambios de dirección, en la cancha",
        caps: ["resistencia", "velocidad", "agilidad"], mode: "grupal", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 1, max: 30, minutes: [10, 15],
        players: "Tandas de 3 a 5 jugadores",
        space: "Cancha completa",
        objective: "Medir la capacidad de sostener un esfuerzo intenso de unos 30 segundos con cambios de dirección, con las líneas de la cancha como única referencia.",
        organization: "Jugadores en la línea de fondo, un carril cada uno. Un evaluador con cronómetro por tanda.",
        development: "Ida y vuelta a la línea de tiro libre, ida y vuelta a la línea central, ida y vuelta a la línea de tiro libre contraria y ida y vuelta a la línea de fondo contraria, tocando cada línea con la mano. Son 140 m en total. Se frena el cronómetro al cruzar la línea de fondo de salida. Un solo intento por toma.",
        dose: { r: "1 intento", s: "1", rec: "Día liviano después", i: "Máxima" },
        loads: [
            { a: "U15", r: "1 intento, solo hasta la línea central y vuelta (2 primeros tramos)", s: "1", rec: "Día liviano después", i: "Alta a máxima", n: "En U15 se toma la versión corta (39,6 m)." },
            { a: "U17 Mayores", r: "1 intento completo (140 m)", s: "1", rec: "Día liviano después", i: "Máxima", n: "Nunca como castigo: es una medición." }
        ],
        technique: ["Tocar cada línea con la mano", "Bajar la cadera para frenar", "Repartir el esfuerzo: los últimos tramos son los más largos"],
        errors: ["Girar sin tocar la línea", "Salir demasiado rápido y quedarse en el final", "Frenar con las piernas rectas"],
        corrections: ["Toque obligatorio: si no toca, repite el tramo", "Explicar el recorrido completo antes", "«Bajá para tocar»"],
        variants: ["Versión corta: hasta la línea central"],
        progressions: ["Repetir la toma cada 6 a 8 semanas en las mismas condiciones"],
        regressions: ["Versión corta para U15 o para jugadores que vuelven de una lesión"],
        basis: "Ejercicio tradicional del básquet usado como medición. Recorrido sobre las medidas FIBA (línea de tiro libre a 5,80 m del fondo). Protocolo de Basket Lab.",
        test: { kind: "time", unit: "s", better: "lower", label: "Tiempo (s)", trials: 1 },
        board: {
            id: "pft-carrera-lineas",
            title: "Carrera de líneas",
            intro: "Desde la línea de fondo, ida y vuelta a cada línea.",
            spec: S({ o1: O("1", 0.6, 4.5), o2: O("2", 0.6, 7.5), o3: O("3", 0.6, 10.5) }, [
                { name: "Tiro libre y vuelta", note: "Ida y vuelta a la línea de tiro libre (11,6 m).", strokes: [["cut", [0.9, 4.25], [5.8, 4.25]], ["move", [5.8, 4.75], [0.9, 4.75]], ["cut", [0.9, 7.25], [5.8, 7.25]], ["move", [5.8, 7.75], [0.9, 7.75]], ["cut", [0.9, 10.25], [5.8, 10.25]], ["move", [5.8, 10.75], [0.9, 10.75]]] },
                { name: "Línea central y vuelta", note: "Ida y vuelta a la línea central (28 m).", strokes: [["cut", [0.9, 4.25], [14, 4.25]], ["move", [14, 4.75], [0.9, 4.75]], ["cut", [0.9, 7.25], [14, 7.25]], ["move", [14, 7.75], [0.9, 7.75]], ["cut", [0.9, 10.25], [14, 10.25]], ["move", [14, 10.75], [0.9, 10.75]]] },
                { name: "Tiro libre contrario y vuelta", note: "Ida y vuelta a la línea de tiro libre contraria (44,4 m).", strokes: [["cut", [0.9, 4.25], [22.2, 4.25]], ["move", [22.2, 4.75], [0.9, 4.75]], ["cut", [0.9, 7.25], [22.2, 7.25]], ["move", [22.2, 7.75], [0.9, 7.75]], ["cut", [0.9, 10.25], [22.2, 10.25]], ["move", [22.2, 10.75], [0.9, 10.75]]] },
                { name: "Fondo contrario y vuelta", note: "Último tramo: ida y vuelta a la otra línea de fondo (56 m). Total: 140 m.", strokes: [["cut", [0.9, 4.25], [27.4, 4.25]], ["move", [27.4, 4.75], [0.9, 4.75]], ["cut", [0.9, 7.25], [27.4, 7.25]], ["move", [27.4, 7.75], [0.9, 7.75]], ["cut", [0.9, 10.25], [27.4, 10.25]], ["move", [27.4, 10.75], [0.9, 10.75]]] }
            ], { view: FULL })
        }
    });

    add({
        id: "pft-plancha",
        name: "Test de plancha frontal",
        short: "Tiempo sosteniendo la plancha con buena técnica",
        caps: ["estabilidad", "fuerza", "resistencia"], mode: "parejas", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [6, 10],
        players: "En parejas: uno hace el test y el otro controla y cronometra",
        space: "2 m² por pareja",
        objective: "Medir la resistencia de la zona media sosteniendo una plancha con buena técnica, y seguir su evolución.",
        organization: "Parejas. El que evalúa se arrodilla al costado, a la altura de la cadera del compañero, con el cronómetro.",
        development: "Plancha sobre antebrazos y puntas de pie, codos debajo de los hombros, cuerpo recto. El cronómetro arranca cuando la posición es correcta. El evaluador avisa una vez si la cadera baja o sube; la segunda vez, o si apoya las rodillas, se frena el cronómetro. Hay un tiempo máximo por categoría para que no se convierta en una prueba de aguante sin sentido.",
        dose: { t: "Hasta perder la técnica o el tiempo máximo", s: "1", rec: "Cambio de rol", i: "Alta" },
        loads: [
            { a: "U11 U13", t: "Máximo 60 s", s: "1", rec: "Cambio de rol", i: "Moderada a alta", n: "Llegar a 60 s con buena técnica ya es el objetivo." },
            { a: "U15 U17", t: "Máximo 120 s", s: "1", rec: "Cambio de rol", i: "Alta" },
            { a: "Mayores", t: "Máximo 180 s", s: "1", rec: "Cambio de rol", i: "Alta" }
        ],
        technique: ["Línea recta de la cabeza a los talones", "Codos debajo de los hombros", "Respirar con normalidad"],
        errors: ["Cadera hundida o muy arriba", "Contener la respiración", "Evaluador que no avisa la primera falta"],
        corrections: ["Una pelota de tenis apoyada en la espalda baja ayuda a ver la línea", "Contar en voz alta para seguir respirando", "Regla clara: un aviso y después se frena"],
        variants: ["Plancha lateral (registrar cada lado)"],
        progressions: ["Comparar con la toma anterior"],
        regressions: ["Con rodillas apoyadas en U11 que todavía no sostienen 20 s"],
        basis: "Prueba de campo habitual. Criterios de finalización y tiempos máximos por categoría: propuesta de Basket Lab.",
        test: { kind: "time", unit: "s", better: "higher", label: "Tiempo (s)", trials: 1 },
        noBoard: "Ejercicio en el lugar: la ficha alcanza."
    });

    add({
        id: "pft-flexiones-30",
        name: "Flexiones de brazos en 30 segundos",
        short: "Resistencia de fuerza del tren superior",
        caps: ["fuerza", "resistencia"], mode: "parejas", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [6, 10],
        players: "En parejas: uno hace el test y el otro cuenta",
        space: "2 m² por pareja",
        objective: "Medir la resistencia de fuerza de brazos y hombros contando las flexiones bien hechas en 30 segundos.",
        organization: "Parejas. El que cuenta se arrodilla al costado, con la mano abierta en el piso debajo del pecho del compañero.",
        development: "Flexiones con el cuerpo recto. Cuenta solo la flexión en la que el pecho baja hasta tocar la mano del compañero y los brazos se estiran por completo arriba. 30 segundos. Cada uno elige antes la versión (con rodillas o completa) y se anota, para comparar siempre la misma.",
        dose: { t: "30 s", s: "1", rec: "Cambio de rol", i: "Alta" },
        loads: [
            { a: "U11 U13", t: "30 s, con rodillas apoyadas si hace falta", s: "1", rec: "Cambio de rol", i: "Moderada a alta", n: "Anotar la versión: con rodillas o completa." },
            { a: "U15 U17 Mayores", t: "30 s, flexión completa", s: "1", rec: "Cambio de rol", i: "Alta" }
        ],
        technique: ["Cuerpo recto todo el tiempo", "Pecho a la mano del compañero", "Brazos estirados arriba"],
        errors: ["Recorrido corto", "Cadera que se hunde", "Contar flexiones mal hechas"],
        corrections: ["La mano del compañero marca la profundidad", "El que cuenta dice en voz alta solo las válidas", "Si se pierde la línea, no cuenta"],
        variants: ["Flexiones hasta perder la técnica, sin límite de tiempo"],
        progressions: ["Pasar de la versión con rodillas a la completa cuando supere 15 válidas"],
        regressions: ["Flexiones en la pared para U11 que no logran la versión con rodillas"],
        basis: "Prueba de campo habitual. Criterio de flexión válida y duración: propuesta de Basket Lab.",
        test: { kind: "count", unit: "rep", better: "higher", label: "Repeticiones válidas", trials: 1 },
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pft-saltos-laterales",
        name: "Saltos laterales sobre la línea en 30 segundos",
        short: "Coordinación y resistencia de piernas en saltos rápidos",
        caps: ["coordinacion", "potencia", "resistencia"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [6, 10],
        players: "En parejas: uno salta y el otro cuenta",
        space: "Una línea de la cancha por pareja",
        objective: "Medir la coordinación y la rapidez de piernas con saltos laterales a pies juntos sobre una línea.",
        organization: "Cada pareja junto a una línea de la cancha. El que salta parado al costado de la línea; el que cuenta enfrente.",
        development: "Saltos a pies juntos de un lado al otro de la línea, lo más rápido posible, durante 30 segundos. Cuenta cada salto que cae del otro lado sin pisar la línea. Una práctica corta de 5 saltos antes de la toma.",
        dose: { t: "30 s", s: "1", rec: "Cambio de rol", i: "Alta" },
        loads: [
            { a: "U9 U11", t: "15 s", s: "1", rec: "Cambio de rol", i: "Moderada a alta", n: "Que lo vivan como juego; se cuentan todos los saltos que cruzan." },
            { a: "U13 U15 U17 Mayores", t: "30 s", s: "1", rec: "Cambio de rol", i: "Alta" }
        ],
        technique: ["Pies juntos", "Saltos bajos y rápidos", "Brazos que acompañan el ritmo"],
        errors: ["Pisar la línea", "Saltos altos y lentos", "Separar los pies"],
        corrections: ["El que pisa no suma ese salto", "«Pies rápidos, cerca del piso»", "Pies pegados como si estuvieran atados"],
        variants: ["A un pie (registrar cada pierna)"],
        progressions: ["Repetir y comparar en la temporada"],
        regressions: ["15 s en las categorías más chicas"],
        basis: "Prueba de coordinación inspirada en los saltos laterales de las baterías motoras, adaptada a una línea de la cancha por Basket Lab.",
        test: { kind: "count", unit: "rep", better: "higher", label: "Saltos válidos", trials: 1 },
        noBoard: "Se hace sobre cualquier línea de la cancha."
    });

    add({
        id: "pft-equilibrio",
        name: "Test de equilibrio a un pie con ojos cerrados",
        short: "Estabilidad del tobillo y control postural, pierna por pierna",
        caps: ["equilibrio", "estabilidad"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [6, 8],
        players: "En parejas: uno hace el test y el otro cronometra",
        space: "1 m libre alrededor",
        objective: "Medir el equilibrio de cada pierna y detectar diferencias entre lados, útiles para prevenir lesiones de tobillo.",
        organization: "Parejas. El que evalúa al lado, listo para sostener al compañero si se cae.",
        development: "Parado en un pie, manos en la cintura y la otra rodilla flexionada. Cierra los ojos y arranca el cronómetro. Se frena cuando apoya el otro pie, abre los ojos, saca las manos de la cintura o mueve el pie de apoyo. Máximo 30 segundos. Mejor de dos intentos por pierna.",
        dose: { t: "Hasta 30 s por intento", s: "2 por pierna", rec: "Cambio de pierna", i: "Baja" },
        loads: [
            { a: "U9 U11", t: "Hasta 30 s con ojos abiertos", s: "2 por pierna", rec: "Cambio de pierna", i: "Baja", n: "Con ojos abiertos: los cerrados se agregan en U13." },
            { a: "U13 U15 U17 Mayores", t: "Hasta 30 s con ojos cerrados", s: "2 por pierna", rec: "Cambio de pierna", i: "Baja", n: "Una diferencia grande entre piernas es una señal para trabajar más propiocepción en la pierna débil." }
        ],
        technique: ["Rodilla de apoyo apenas flexionada", "Manos en la cintura", "Pie libre sin tocar la pierna de apoyo"],
        errors: ["Apoyar el pie libre contra la otra pierna", "Abrir los ojos sin frenar el cronómetro", "Evaluador lejos del compañero"],
        corrections: ["Separar las piernas un puño", "El evaluador mira la cara del compañero", "Evaluador a menos de un brazo de distancia"],
        variants: ["Con ojos abiertos (más fácil)", "En posición de tiro"],
        progressions: ["Pasar a ojos cerrados"],
        regressions: ["Ojos abiertos en las categorías más chicas"],
        basis: "Prueba de equilibrio estático habitual (tipo cigüeña) adaptada por Basket Lab: criterios de finalización y tiempo máximo de 30 s.",
        test: { kind: "time", unit: "s", better: "higher", label: "Tiempo (s)", trials: 2, sides: true },
        noBoard: "Ejercicio en el lugar."
    });

    return P.library({
        id: "pf-evaluacion",
        category: "evaluacion",
        updated: "2026-12-17",
        sources: SOURCES,
        defs: defs
    });
});
