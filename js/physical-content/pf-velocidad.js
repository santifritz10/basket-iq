/*
 * Basket Lab · Preparación física · Velocidad y agilidad
 *
 * Reacción, aceleración, primer paso, cambios de dirección, agilidad con decisión y resistencia a
 * esfuerzos repetidos. Propuestas de Basket Lab (no citan bibliografía). Distancias cortas, como en
 * el básquet; en formativas, siempre en forma de juego y con pausas completas.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro arriba, en x = 1,575; y de 0 a 15).
 * Un jugador que mira hacia el aro tiene su derecha del lado de la pantalla con y chica.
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

    var O = T.O, D = T.D;
    var G = P.gear;
    var VIEW = { court: "half", rotation: 90 };
    var FULL = { court: "full", rotation: 90 };
    function S(players, phases, extra) {
        var s = { view: (extra && extra.view) || VIEW, players: players, phases: phases };
        if (extra && extra.cones) s.cones = extra.cones;
        if (extra && extra.gear) s.gear = extra.gear;
        return s;
    }

    var defs = [];
    function add(c) { defs.push(c); }

    /* ---------- Reacción y aceleración ---------- */

    add({
        id: "pfv-salidas-posiciones",
        name: "Salidas desde distintas posiciones",
        short: "Reaccionar al sonido y acelerar desde el piso",
        caps: ["reaccion", "velocidad", "coordinacion"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [5, 7],
        players: "Filas de 4 a 6 jugadores",
        space: "10 m desde la línea lateral hacia el centro",
        objective: "Mejorar la velocidad de reacción a una señal sonora y la capacidad de levantarse y acelerar desde posiciones incómodas, como después de una caída o de una pelota dividida.",
        organization: "Filas detrás de la línea lateral; los primeros de cada fila en la posición que indique el entrenador. Meta a 10 m (otra línea de la cancha).",
        development: "Posiciones: sentado mirando al frente, sentado de espaldas, acostado boca abajo, acostado boca arriba, en plancha, de rodillas. Al aplauso, levantarse lo más rápido posible y acelerar hasta la línea de 10 m. Se vuelve caminando y se cambia de posición en cada tanda.",
        dose: { r: "6 salidas (una por posición)", s: "1 a 2", rec: "La vuelta caminando (30 a 45 s)", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "5 salidas en forma de carrera entre dos", s: "1", rec: "45 s", i: "Moderada a alta", n: "Juego: el que llega primero elige la próxima posición." },
            { a: "U13 U15", r: "6 salidas", s: "2", rec: "45 s", i: "Alta" },
            { a: "U17 Mayores", r: "6 salidas, señal también visual", s: "2", rec: "45 s", i: "Alta", n: "Mezclar señales: aplauso, silbato o pelota que cae." }
        ],
        technique: ["Primer movimiento hacia la meta, no hacia arriba", "Primeros pasos cortos y potentes", "Tronco inclinado los primeros metros", "Brazos enérgicos"],
        errors: ["Pararse del todo antes de arrancar", "Primer paso largo y frenado", "Anticiparse a la señal", "Frenar antes de la línea"],
        corrections: ["«Levantate corriendo»", "Pasos cortos y rápidos al principio", "Variar el tiempo entre «listos» y el aplauso", "Terminar 2 m después de la línea"],
        variants: ["En parejas: carrera de uno contra uno", "Con una pelota de básquet en la mano al llegar (recoger del piso)"],
        progressions: ["Señal visual en lugar de sonora", "Meta que se decide al salir (derecha o izquierda)"],
        regressions: ["Desde posiciones más fáciles (de pie, de rodillas)", "Distancia de 5 m"],
        noBoard: "Salidas en línea recta: la descripción alcanza."
    });

    add({
        id: "pfv-caida-pelota",
        name: "Atrapar la pelota de tenis antes del segundo pique",
        short: "Reacción visual y primer paso explosivo",
        caps: ["reaccion", "velocidad", "agilidad"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una o dos pelotas de tenis por pareja",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 6],
        players: "En parejas",
        space: "4 a 5 m por pareja",
        objective: "Mejorar la reacción ante un estímulo visual y el primer paso hacia adelante, sin señal sonora: la pelota decide cuándo salir.",
        organization: "Parejas enfrentadas a 2 o 3 m. El que suelta sostiene la pelota de tenis a la altura de los hombros, con los brazos estirados; el que trabaja en posición atlética.",
        development: "El compañero suelta la pelota sin avisar. El que trabaja sale y la atrapa antes de que pique por segunda vez. Cada acierto, el que suelta se aleja medio paso. Con dos pelotas, una en cada mano: suelta una sola y el otro tiene que reconocer cuál.",
        dose: { r: "8 a 10 intentos", s: "2", rec: "Cambio de rol", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "8 intentos, 2 m de distancia", s: "2", rec: "Cambio de rol", i: "Moderada", n: "Vale atraparla después de dos piques al principio." },
            { a: "U13 U15", r: "10 intentos, distancia creciente", s: "2", rec: "Cambio de rol", i: "Alta" },
            { a: "U17 Mayores", r: "10 intentos con dos pelotas", s: "2 a 3", rec: "Cambio de rol", i: "Alta" }
        ],
        technique: ["Posición atlética, peso en la parte delantera del pie", "Mirar la pelota, no la cara del compañero", "Primer paso corto y explosivo", "Atrapar con las manos abajo, rodillas flexionadas"],
        errors: ["Esperar con las piernas rectas", "Dar un salto antes de salir (contramovimiento largo)", "Agacharse solo con la espalda"],
        corrections: ["«Talones apenas despegados»", "Salir directo hacia adelante", "Bajar con las piernas para atrapar"],
        variants: ["Partiendo de espaldas: el compañero grita «¡ya!» al soltar", "Lateral: la pelota se suelta a un costado"],
        progressions: ["Más distancia", "Dos pelotas"],
        regressions: ["Distancia corta", "Se permiten dos piques"],
        noBoard: "Dos jugadores enfrentados a pocos metros."
    });

    add({
        id: "pfv-primer-paso",
        name: "Arranques de 10 metros: el primer paso",
        short: "Técnica de aceleración desde posición de juego",
        caps: ["velocidad", "potencia"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [5, 7],
        players: "Filas de 3 o 4 jugadores",
        space: "10 m, por ejemplo de la línea de fondo a la línea de tiro libre y un poco más",
        objective: "Mejorar los primeros pasos de la aceleración desde una posición de básquet (atlética, de triple amenaza), que es donde se gana o se pierde la ventaja.",
        organization: "Filas en la línea de fondo, cada jugador en posición atlética. Meta a 10 m.",
        development: "A la señal, primer paso corto y potente empujando el piso hacia atrás, con el cuerpo inclinado desde los tobillos. Los primeros 4 o 5 pasos van aumentando su longitud; se llega a la meta y se frena en 3 o 4 pasos. Una tanda desde posición paralela, otra con un pie adelantado y otra desde triple amenaza imaginaria.",
        dose: { r: "6 arranques", s: "2", rec: "60 s (vuelta caminando y espera)", i: "Alta" },
        loads: [
            { a: "U11 U13", r: "5 arranques de 8 m", s: "2", rec: "60 s", i: "Moderada a alta", n: "Juego de la sombra: un compañero sale detrás e intenta tocarlo." },
            { a: "U15 U17", r: "6 arranques de 10 m", s: "2", rec: "60 s", i: "Alta" },
            { a: "Mayores", r: "6 arranques de 10 m", s: "3", rec: "75 s", i: "Alta", n: "Cada arranque a máxima intención, descanso completo." }
        ],
        technique: ["Inclinación desde los tobillos, cuerpo en línea", "Pie que apoya debajo o detrás de la cadera al inicio", "Brazos amplios y potentes", "Pasos que se alargan progresivamente"],
        errors: ["Levantar el tronco en el primer paso", "Primer paso largo, con el pie por delante del cuerpo", "Brazos cruzados", "Frenar de golpe en la meta"],
        corrections: ["«Caer hacia adelante y correr para no caerse»", "Primer paso cortito", "Brazos de bolsillo a mentón", "Frenar en varios pasos"],
        variants: ["Arranque con pelota (dribbling de velocidad 10 m)", "Arranque después de un amague"],
        progressions: ["Arranque a una señal", "Carrera entre dos"],
        regressions: ["Caída hacia adelante desde parado y arranque", "Arranques de 5 m"],
        noBoard: "Arranques en línea recta."
    });

    add({
        id: "pfv-primer-paso-lateral",
        name: "Primer paso lateral: abierto o cruzado",
        short: "Salir rápido hacia un costado, como en defensa",
        caps: ["velocidad", "agilidad", "reaccion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [4, 6],
        players: "Todo el grupo, en filas mirando al entrenador",
        space: "5 m libres a cada lado de cada jugador",
        objective: "Mejorar la salida hacia los costados: con paso abierto (el pie del lado hacia el que se sale) para recorridos cortos y con paso cruzado o giro de cadera para recorridos largos.",
        organization: "Jugadores en fila a lo largo de una línea, separados 5 m, en posición atlética mirando al entrenador.",
        development: "El entrenador señala un lado. Primera parte: paso abierto y dos desplazamientos defensivos, frenar. Segunda parte: giro de cadera, paso cruzado y carrera de 4 o 5 m, frenar. Tercera parte: el entrenador dice «corto» o «largo» y el jugador elige el paso que corresponde.",
        dose: { r: "8 salidas (4 a cada lado)", s: "2", rec: "45 s", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", r: "6 salidas, solo la primera parte", s: "2", rec: "45 s", i: "Moderada" },
            { a: "U15 U17", r: "8 salidas con las tres partes", s: "2", rec: "45 s", i: "Moderada a alta" },
            { a: "Mayores", r: "8 salidas a señal visual sin aviso", s: "3", rec: "45 s", i: "Alta" }
        ],
        technique: ["Posición atlética baja antes de salir", "Empujar con la pierna contraria al lado de salida", "En el paso cruzado, girar la cadera antes que el pie", "Mirar al frente o al balón, no al piso"],
        errors: ["Subir el cuerpo antes de salir", "Dar un paso hacia atrás antes de ir al costado", "Cruzar los pies en el desplazamiento defensivo corto"],
        corrections: ["Mantener la altura de la cabeza", "«Empujá el piso hacia el otro lado»", "Recordar: corto = abierto, largo = cruzado"],
        variants: ["Salida lateral y aceleración en diagonal hacia adelante", "Con un compañero atacante que decide el lado"],
        progressions: ["Señal visual", "Encadenar dos salidas"],
        regressions: ["Solo paso abierto", "Velocidad media"],
        noBoard: "Salidas laterales en el lugar."
    });

    add({
        id: "pfv-salida-visual",
        name: "Salida al lado que señala el entrenador",
        short: "Reacción con decisión de dirección",
        caps: ["reaccion", "velocidad", "agilidad"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 20, minutes: [4, 6],
        players: "Filas de a dos o tres",
        space: "Desde el centro de la llave hasta las bandas",
        objective: "Combinar la reacción a un estímulo visual con la elección de la dirección correcta, como cuando el balón cambia de lado.",
        organization: "Jugadores en fila en el centro de la cancha (línea de tiro libre), mirando al entrenador, que está bajo el aro.",
        development: "El primero de la fila espera en posición atlética. El entrenador señala con el brazo derecha o izquierda; el jugador gira y corre hasta la banda de ese lado. Después, regla contraria: hay que correr hacia el lado opuesto al que se señala.",
        dose: { r: "6 salidas", s: "2", rec: "La vuelta (30 a 45 s)", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "5 salidas, regla directa", s: "2", rec: "45 s", i: "Moderada a alta", n: "Juego por equipos: punto para el que no se equivoca." },
            { a: "U13 U15", r: "6 salidas, directa y contraria", s: "2", rec: "45 s", i: "Alta" },
            { a: "U17 Mayores", r: "6 salidas con amagues del entrenador", s: "2", rec: "45 s", i: "Alta" }
        ],
        technique: ["Posición atlética, mirada en el entrenador", "Giro de cadera y paso cruzado para salir", "Aceleración hasta la banda", "Frenar en varios pasos"],
        errors: ["Adivinar el lado y salir antes", "Salir hacia el lado equivocado por apuro", "Frenar con las piernas rectas"],
        corrections: ["El que adivina vuelve a la fila", "Esperar a ver el brazo completo", "Frenada en dos tiempos"],
        variants: ["Señal con la pelota (el entrenador la muestra a un lado)", "Dos jugadores a la vez, uno contra otro"],
        progressions: ["Regla contraria", "Amagues"],
        regressions: ["Señal con voz y brazo a la vez", "Caminando rápido"],
        board: {
            id: "pfv-salida-visual",
            title: "Salida al lado que señala el entrenador",
            intro: "Fila en la línea de tiro libre; el entrenador (E) bajo el aro.",
            spec: S({ c: T.coach(2.3, 7.5), o1: O("1", 5.8, 7.5), o2: O("2", 7, 7.5), o3: O("3", 8.2, 7.5) }, [
                { name: "Organización", note: "El primero en posición atlética, mirando al entrenador." },
                { name: "Señala a la derecha del jugador", note: "Gira y acelera hasta la banda de ese lado.", strokes: [["cut", "o1", [5.8, 0.8]]] },
                { name: "Vuelta y sigue el siguiente", note: "Vuelve trotando al final de la fila; el 2 espera la próxima señal.", strokes: [["move", "o1", [9.4, 7.5]], ["move", "o2", [5.8, 7.5]]] }
            ])
        }
    });

    add({
        id: "pfv-persecucion",
        name: "Persecución: escapar o atrapar",
        short: "Aceleración con un rival que persigue",
        caps: ["velocidad", "reaccion"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [5, 6],
        players: "En parejas, en filas",
        space: "15 m: de banda a banda",
        objective: "Acelerar al máximo con una motivación real: escapar de un perseguidor o alcanzarlo.",
        organization: "Parejas en un carril de banda a banda. Uno adelante, el otro 1,5 m detrás, los dos en posición atlética.",
        development: "A la señal, el de adelante corre hasta la otra banda y el de atrás intenta tocarle la espalda antes de que llegue. Vuelven caminando y cambian de lugar. Se ajusta la distancia de ventaja para que las dos cosas sean posibles.",
        dose: { r: "6 carreras (3 escapando y 3 atrapando)", s: "1 a 2", rec: "La vuelta caminando", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "6 carreras de 10 m", s: "1", rec: "La vuelta caminando", i: "Moderada a alta", n: "Ventaja grande para que el de adelante pueda ganar." },
            { a: "U13 U15", r: "6 carreras de 15 m", s: "2", rec: "La vuelta caminando", i: "Alta" },
            { a: "U17 Mayores", r: "6 carreras de 15 m desde posiciones distintas", s: "2", rec: "La vuelta caminando", i: "Alta", n: "Salida desde acostado o de espaldas." }
        ],
        technique: ["Aceleración con primeros pasos cortos", "Mirar hacia adelante, no hacia atrás", "Tocar sin empujar"],
        errors: ["Darse vuelta para mirar al perseguidor", "Empujar en lugar de tocar", "Frenar antes de la línea"],
        corrections: ["La mirada en la meta", "Toque suave con la mano abierta", "Pasar la línea corriendo"],
        variants: ["El de adelante con pelota (dribbling)", "La meta cambia a la señal"],
        progressions: ["Menos ventaja", "Salidas desde el piso"],
        regressions: ["Más ventaja", "Distancia corta"],
        noBoard: "Carreras en línea recta de banda a banda."
    });

    add({
        id: "pfv-numeros",
        name: "Carrera de números por equipos",
        short: "Juego de reacción y velocidad con competencia",
        caps: ["reaccion", "velocidad", "agilidad"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15", level: "Inicial", min: 6, max: 24, minutes: [6, 8],
        players: "Dos equipos de 3 a 12 jugadores",
        space: "Media cancha",
        objective: "Mejorar la reacción y la velocidad en un juego de competencia que mantiene a todos atentos.",
        organization: "Dos equipos sentados en fila sobre cada banda, enfrentados. Cada jugador tiene un número; el mismo número en los dos equipos. En el centro de la cancha, el círculo central como objetivo.",
        development: "El entrenador grita un número. Los dos jugadores con ese número se levantan, corren a dar una vuelta completa al círculo central y vuelven a su lugar. El primero que se sienta suma un punto. Variante: el entrenador dice una cuenta («¡3 más 2!») y sale el número del resultado.",
        dose: { t: "6 a 8 minutos de juego", s: "1", rec: "Entre llamadas, 20 a 30 s", i: "Alta" },
        loads: [
            { a: "U9 U11", t: "6 minutos", s: "1", rec: "30 s", i: "Moderada a alta", n: "Llamar a cada número al menos 3 veces." },
            { a: "U13 U15", t: "8 minutos, con cuentas y con dos números a la vez", s: "1", rec: "20 s", i: "Alta" }
        ],
        technique: ["Levantarse corriendo", "Curva cerrada alrededor del círculo, con el cuerpo inclinado", "Frenar antes de sentarse"],
        errors: ["Atajar por adentro del círculo", "Chocar con el rival en la curva", "Salir con el número equivocado"],
        corrections: ["Atajar suma punto para el rival", "Cada uno gira en su sentido", "Repetir el número antes de salir"],
        variants: ["Dar la vuelta a un cono en vez del círculo", "Salida desde acostado"],
        progressions: ["Cuentas", "Dos números a la vez"],
        regressions: ["Ida y vuelta sin vuelta al círculo", "Partiendo de pie"],
        board: {
            id: "pfv-numeros",
            title: "Carrera de números",
            intro: "Dos equipos sentados en las bandas; cada jugador con un número.",
            spec: S({ c: T.coach(10, 7.5), o1: O("1", 7, 0.8), o2: O("2", 9, 0.8), o3: O("3", 11, 0.8), d1: D("1", 7, 14.2), d2: D("2", 9, 14.2), d3: D("3", 11, 14.2) }, [
                { name: "Organización", note: "Mismo número en los dos equipos; el círculo central como objetivo." },
                { name: "«¡Dos!»", note: "Los dos números 2 se levantan y corren hacia el círculo central.", strokes: [["cut", "o2", [12.5, 5.6]], ["cut", "d2", [12.5, 9.4]]] },
                { name: "Vuelta al círculo y regreso", note: "Vuelta completa al círculo y a sentarse en su lugar: el primero suma.", strokes: [["move", "o2", [9, 0.8]], ["move", "d2", [9, 14.2]]] }
            ])
        }
    });

    add({
        id: "pfv-panuelito",
        name: "El pañuelito con pelota de tenis",
        short: "Reacción, aceleración y frenada con amague",
        caps: ["reaccion", "velocidad", "agilidad"], mode: "grupal", equip: ["pelotas"],
        materialsText: "Una pelota de tenis",
        ages: "U9 U11 U13 U15 U17", level: "Inicial", min: 6, max: 24, minutes: [6, 8],
        players: "Dos equipos",
        space: "Media cancha",
        objective: "Trabajar la reacción, la aceleración corta, la frenada y el amague en un juego tradicional.",
        organization: "Dos equipos detrás de las líneas laterales, con números. Una pelota de tenis en el centro de la cancha (sobre la línea de tiro libre).",
        development: "El entrenador dice un número. Los dos jugadores corren hacia la pelota. El que la toma tiene que volver a su línea sin que el otro lo toque; si lo toca, punto para el que toca. Se puede amagar sin tocar la pelota para engañar al rival.",
        dose: { t: "6 a 8 minutos", s: "1", rec: "Entre llamadas, 20 a 30 s", i: "Alta" },
        loads: [
            { a: "U9 U11", t: "6 minutos", s: "1", rec: "30 s", i: "Moderada a alta" },
            { a: "U13 U15 U17", t: "8 minutos, dos números a la vez y dos pelotas", s: "1", rec: "20 s", i: "Alta" }
        ],
        technique: ["Llegar a la pelota bajando el centro de gravedad", "Frenadas en dos tiempos", "Salida explosiva después de tomarla"],
        errors: ["Llegar rápido y pasarse de largo", "Frenar con las piernas rectas", "Empujar al rival"],
        corrections: ["Pasos cortos al acercarse", "«Bajá para frenar»", "Toque suave con la mano"],
        variants: ["Llevar la pelota en dribbling de básquet", "Dos pelotas"],
        progressions: ["Dos números a la vez", "Salida desde el piso"],
        regressions: ["Sin persecución: solo llegar primero", "Más cerca de la pelota"],
        board: {
            id: "pfv-panuelito",
            title: "El pañuelito",
            intro: "Dos equipos en las bandas y una pelota de tenis en el centro.",
            spec: S({ c: T.coach(10, 7.5), o1: O("1", 5, 0.8), o2: O("2", 7, 0.8), d1: D("1", 5, 14.2), d2: D("2", 7, 14.2) }, [
                { name: "Organización", note: "Pelota de tenis en la línea de tiro libre, al centro." },
                { name: "«¡Uno!»", note: "Los dos 1 salen hacia la pelota y se miden.", strokes: [["cut", "o1", [5.8, 6.4]], ["cut", "d1", [5.8, 8.6]]] },
                { name: "Toma y escape", note: "El que la toma vuelve a su línea; el otro intenta tocarlo.", gear: [], strokes: [["cut", "o1", [5, 0.8]], ["cut", "d1", [5.8, 3]]] }
            ], { gear: [G.tball(5.8, 7.5)] })
        }
    });

    /* ---------- Cambios de dirección y agilidad ---------- */

    add({
        id: "pfv-zigzag-conos",
        name: "Zigzag entre conos con cambio de dirección",
        short: "Frenar, apoyar y salir a 45 grados",
        caps: ["agilidad", "velocidad", "estabilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "Cinco conos chicos por fila",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 20, minutes: [5, 7],
        players: "Dos filas",
        space: "Dos carriles de 12 m",
        objective: "Mejorar los cambios de dirección cortos: bajar, apoyar la pierna de afuera y salir con fuerza hacia el siguiente cono.",
        organization: "Cinco conos en zigzag por carril, separados 3 m entre sí y 2,5 m de lado a lado. Una fila al comienzo de cada carril.",
        development: "Correr hacia cada cono y cambiar de dirección apoyando el pie de afuera, con la cadera baja, hasta el último cono. Primera pasada de frente. Segunda: desplazamiento defensivo de cono a cono. Tercera: de frente pero tocando cada cono con la mano de afuera (obliga a bajar).",
        dose: { r: "6 pasadas (2 de cada forma)", s: "2", rec: "La vuelta caminando (45 s)", i: "Alta" },
        loads: [
            { a: "U11 U13", r: "4 pasadas, de frente y defensiva", s: "2", rec: "45 s", i: "Moderada a alta", n: "Conos más separados y velocidad controlada." },
            { a: "U15 U17", r: "6 pasadas", s: "2", rec: "45 s", i: "Alta" },
            { a: "Mayores", r: "6 pasadas, la última con pelota", s: "2 a 3", rec: "60 s", i: "Alta" }
        ],
        technique: ["Bajar la cadera antes del cambio", "Apoyar el pie de afuera, con la rodilla alineada", "Mirada hacia el siguiente cono", "Brazos que ayudan a girar"],
        errors: ["Redondear el recorrido en vez de cortar", "Cambiar de dirección con las piernas rectas", "Rodilla hacia adentro en el apoyo"],
        corrections: ["«Pie de afuera, cola abajo»", "Pasos cortos al llegar al cono", "Mirar dónde va la rodilla una vez para tomar conciencia"],
        variants: ["Con pelota de básquet", "Cambio de dirección con giro (reverso)"],
        progressions: ["Conos más cerca (ángulos más cerrados)", "Carrera entre dos filas"],
        regressions: ["Conos más separados", "Al trote"],
        board: {
            id: "pfv-zigzag",
            title: "Zigzag entre conos",
            intro: "Cinco conos en zigzag; una fila al comienzo.",
            spec: S({ o1: O("1", 13.3, 7.5), o2: O("2", 13.3, 8.7) }, [
                { name: "Organización", note: "Conos separados 3 m hacia adelante y 2,5 m de lado a lado." },
                { name: "Primer cono", note: "Carrera en diagonal hasta el primer cono.", strokes: [["cut", "o1", [11.5, 5.5]]] },
                { name: "Cambio de dirección", note: "Apoyo del pie de afuera, cadera baja y salida hacia el segundo cono.", strokes: [["cut", "o1", [8.5, 9.5]]] },
                { name: "Tercer cono", note: "Mismo cambio de dirección, ahora hacia el otro lado.", strokes: [["cut", "o1", [5.5, 5.5]]] },
                { name: "Hasta el final", note: "Último cambio hasta el cono final; vuelta caminando por afuera.", strokes: [["cut", "o1", [2.8, 9.5]]] }
            ], { cones: [[11.5, 5.5], [8.5, 9.5], [5.5, 5.5], [2.8, 9.5]] })
        }
    });

    add({
        id: "pfv-t-agilidad",
        name: "Recorrido en T",
        short: "Carrera adelante, laterales y carrera atrás",
        caps: ["agilidad", "velocidad"], mode: "individual", equip: ["conos"],
        materialsText: "Cuatro conos chicos",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 16, minutes: [5, 7],
        players: "Una o dos filas",
        space: "Una T de 9 m de largo y 9 m de ancho (en la llave y la línea de tiro libre)",
        objective: "Encadenar los desplazamientos del básquet (carrera, desplazamiento lateral, carrera hacia atrás) con cambios de dirección rápidos.",
        organization: "Cono de salida en la mitad de la cancha; cono central a 9 m hacia el aro (sobre la línea de tiro libre) y dos conos a 4,5 m a cada lado de este.",
        development: "Correr hasta el cono central y tocarlo; desplazamiento lateral hasta el cono derecho y tocarlo; lateral hasta el cono izquierdo y tocarlo; lateral al centro, tocarlo y carrera hacia atrás hasta la salida. Se alterna el lado de inicio. Se puede cronometrar para registrar la evolución.",
        dose: { r: "4 recorridos", s: "1 a 2", rec: "90 s", i: "Alta" },
        loads: [
            { a: "U13 U15", r: "3 recorridos a velocidad controlada", s: "1", rec: "90 s", i: "Moderada a alta", n: "Aprender el recorrido antes de cronometrar." },
            { a: "U17 Mayores", r: "4 recorridos cronometrados", s: "2", rec: "2 min", i: "Alta", n: "Anotar el mejor tiempo para comparar." }
        ],
        technique: ["Desplazamiento lateral sin cruzar los pies", "Bajar para tocar cada cono", "Carrera hacia atrás con el peso adelante"],
        errors: ["Cruzar los pies en el lateral", "Tocar el cono sin bajar (doblando la espalda)", "Girarse para volver corriendo de frente"],
        corrections: ["«Pies que no se tocan»", "Tocar con la mano y rodillas flexionadas", "La vuelta es siempre de espaldas"],
        variants: ["Con la pelota en las manos (pases al entrenador en cada cono)", "Sin tocar conos, a la señal"],
        progressions: ["Cronometrado", "Con señal del entrenador para el primer lado"],
        regressions: ["Distancias más cortas", "Sin el tramo hacia atrás"],
        board: {
            id: "pfv-t",
            title: "Recorrido en T",
            intro: "Salida en el centro de la cancha y una T de conos sobre la línea de tiro libre.",
            spec: S({ o1: O("1", 13.8, 7.5) }, [
                { name: "Carrera al centro", note: "Carrera de frente hasta el cono central.", strokes: [["cut", "o1", [5.8, 7.5]]] },
                { name: "Lateral a la derecha", note: "Desplazamiento lateral hasta el cono de la derecha.", strokes: [["move", "o1", [5.8, 3.2]]] },
                { name: "Lateral a la izquierda", note: "Lateral hasta el cono izquierdo, pasando por el centro.", strokes: [["move", "o1", [5.8, 11.8]]] },
                { name: "Centro y atrás", note: "Lateral al centro y carrera hacia atrás hasta la salida.", strokes: [["move", "o1", [5.8, 7.5]], ["move", [5.8, 7.5], [13.5, 7.5]]] }
            ], { cones: [[13.9, 8.3], [5.8, 7.5], [5.8, 3], [5.8, 12]] })
        }
    });

    add({
        id: "pfv-lanzadera-5-10-5",
        name: "Lanzadera 5-10-5",
        short: "Dos cambios de dirección de 180 grados",
        caps: ["agilidad", "velocidad"], mode: "individual", equip: ["conos"],
        materialsText: "Tres conos chicos en línea, separados 5 m",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 16, minutes: [5, 7],
        players: "Una o dos filas",
        space: "10 m en línea, por ejemplo a lo ancho de la llave y más allá",
        objective: "Mejorar los cambios de dirección completos (180°), frenando y saliendo en sentido contrario lo más rápido posible.",
        organization: "Tres conos en línea, separados 5 m. El jugador en el cono del medio, en posición atlética.",
        development: "Salir hacia un lado 5 m y tocar la línea (o el cono) con la mano; volver 10 m hasta el otro cono y tocar; volver 5 m al centro. Se alterna el lado de salida. Se puede cronometrar.",
        dose: { r: "4 a 6 recorridos", s: "1 a 2", rec: "60 a 90 s", i: "Alta" },
        loads: [
            { a: "U13 U15", r: "4 recorridos", s: "1", rec: "90 s", i: "Moderada a alta", n: "Prioridad: frenar bien en cada cambio." },
            { a: "U17 Mayores", r: "6 recorridos (3 por lado)", s: "2", rec: "90 s", i: "Alta" }
        ],
        technique: ["Frenar bajando la cadera", "Tocar con la mano del lado de afuera", "Girar mirando hacia la dirección nueva", "Salida explosiva después de cada toque"],
        errors: ["Pasarse del cono", "Tocar con la espalda doblada y piernas rectas", "Girar dando la espalda al centro"],
        corrections: ["Pasos cortos al llegar", "«Bajá con las piernas»", "Girar siempre hacia el mismo lado del cuerpo que la mano que toca"],
        variants: ["Con desplazamiento defensivo en lugar de carrera", "Con pelota de básquet en dribbling"],
        progressions: ["Cronometrado", "Señal del entrenador para el primer lado"],
        regressions: ["Tramos más cortos (3-6-3)", "Al 70 %"],
        board: {
            id: "pfv-5-10-5",
            title: "Lanzadera 5-10-5",
            intro: "Tres conos en línea, separados 5 m; el jugador en el del medio.",
            spec: S({ o1: O("1", 8, 7.5) }, [
                { name: "5 m a la derecha", note: "Sale hacia su derecha y toca el cono.", strokes: [["cut", "o1", [8, 2.7]]] },
                { name: "10 m a la izquierda", note: "Cambio de 180° y carrera hasta el cono izquierdo.", strokes: [["cut", "o1", [8, 12.3]]] },
                { name: "5 m al centro", note: "Último cambio y llegada al centro.", strokes: [["cut", "o1", [8, 7.5]]] }
            ], { cones: [[8, 2.5], [8.8, 7.5], [8, 12.5]] })
        }
    });

    add({
        id: "pfv-escalerita-decision",
        name: "Escalerita y salida a la señal",
        short: "Pies rápidos y elección de dirección al terminar",
        caps: ["agilidad", "coordinacion", "reaccion"], mode: "grupal", equip: ["escaleritas", "tortugas"],
        materialsText: "Las dos escaleritas y dos conos tortuga de distinto color",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [6, 8],
        players: "Dos filas, una por escalerita",
        space: "Dos carriles de 10 m",
        objective: "Encadenar coordinación de pies (escalerita) con una decisión rápida al final, para que los pies rápidos sirvan para salir hacia donde pide el juego.",
        organization: "Dos escaleritas en paralelo. Al final de cada una, dos tortugas de colores a 4 m: una a la derecha y otra a la izquierda, en diagonal.",
        development: "El jugador hace la escalerita con el patrón indicado (un pie por cuadro, dos pies por cuadro, lateral, entra y sale). Al salir, el entrenador dice un color y el jugador acelera hasta esa tortuga. Vuelve trotando por afuera.",
        dose: { r: "6 pasadas", s: "2", rec: "El regreso trotando", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", r: "4 pasadas con patrones simples", s: "2", rec: "El regreso caminando", i: "Moderada", n: "Primero la escalerita bien; el color se dice tarde solo cuando el patrón sale." },
            { a: "U15 U17", r: "6 pasadas", s: "2", rec: "El regreso trotando", i: "Moderada a alta" },
            { a: "Mayores", r: "6 pasadas, color mostrado con la mano", s: "3", rec: "El regreso trotando", i: "Alta" }
        ],
        technique: ["Apoyos cortos en la parte delantera del pie", "Brazos activos", "Mirada arriba, la escalerita se ve de reojo", "Primer paso hacia la tortuga potente y en diagonal"],
        errors: ["Mirar los pies todo el tiempo y no ver la señal", "Pisar los travesaños", "Frenar al final de la escalerita antes de salir"],
        corrections: ["Mirar al entrenador en los últimos cuadros", "Bajar la velocidad del patrón", "La salida es parte del ejercicio: sin pausa"],
        variants: ["Salida con pelota de básquet que entrega el entrenador", "Dos jugadores a la vez, carrera hasta el color"],
        progressions: ["Señal más tarde", "Patrones más complejos"],
        regressions: ["Patrón simple y color dicho al comienzo", "Sin salida, solo escalerita"],
        board: {
            id: "pfv-escalerita-decision",
            title: "Escalerita y salida a la señal",
            intro: "Dos escaleritas paralelas y dos tortugas de colores al final de cada una.",
            spec: S({ c: T.coach(1.8, 7.5), o1: O("1", 12.2, 4.5), o2: O("2", 13.2, 4.5), o3: O("3", 12.2, 10.5), o4: O("4", 13.2, 10.5) }, [
                { name: "Organización", note: "Escaleritas paralelas; tortugas a 4 m, a la derecha y a la izquierda en diagonal." },
                { name: "Escalerita", note: "Patrón de pies indicado, mirando al entrenador en los últimos cuadros.", strokes: [["move", "o1", [7.2, 4.5]], ["move", "o3", [7.2, 10.5]]] },
                { name: "«¡Verde!» / «¡Rojo!»", note: "Al salir, aceleración hacia el color que dice el entrenador.", strokes: [["cut", "o1", [4, 2.2]], ["cut", "o3", [4, 12.8]]] }
            ], { gear: [G.ladder(9.7, 4.5, 4, "x"), G.ladder(9.7, 10.5, 4, "x"), G.marker(4, 2.2, "verde"), G.marker(4, 6.8, "rojo"), G.marker(4, 8.2, "verde"), G.marker(4, 12.8, "rojo")] })
        }
    });

    add({
        id: "pfv-defensivo-zigzag",
        name: "Desplazamiento defensivo en zigzag con recuperación",
        short: "Defender en diagonal y correr cuando el ataque gana",
        caps: ["agilidad", "velocidad", "resistencia"], mode: "individual", equip: ["conos"],
        materialsText: "Seis conos chicos (o usar líneas de la cancha)",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 20, minutes: [5, 7],
        players: "Filas de 3 o 4",
        space: "Media cancha, de la línea central a la línea de fondo",
        objective: "Mejorar el desplazamiento defensivo en diagonal hacia atrás y el paso a carrera de recuperación cuando el atacante supera al defensor.",
        organization: "Conos en zigzag desde la línea central hasta la línea de fondo, separados 4 m en profundidad y 4 m de lado a lado.",
        development: "Desplazamiento defensivo en diagonal hacia atrás de cono a cono. En el cambio de dirección, paso de giro (abrir el pie de atrás) y seguir. A la palmada del entrenador, el jugador gira, corre 3 o 4 pasos de recuperación hasta el cono siguiente y retoma el desplazamiento defensivo.",
        dose: { r: "4 recorridos", s: "2", rec: "La vuelta trotando (60 s)", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", r: "3 recorridos, sin palmadas", s: "2", rec: "60 s", i: "Moderada", n: "Distancias de 3 m entre conos." },
            { a: "U15 U17", r: "4 recorridos con palmadas", s: "2", rec: "60 s", i: "Moderada a alta" },
            { a: "Mayores", r: "5 recorridos con palmadas y pelota del atacante imaginario", s: "2", rec: "60 s", i: "Alta" }
        ],
        technique: ["Posición baja: cabeza a la misma altura todo el recorrido", "Pies que no se juntan ni se cruzan en el desplazamiento", "Giro abriendo el pie de atrás", "En la recuperación, correr de frente y no de costado"],
        errors: ["Subir y bajar la cabeza", "Juntar los pies", "Seguir de costado cuando hay que correr"],
        corrections: ["Imaginar un techo bajo", "«Pies anchos siempre»", "La palmada significa: ¡correr!"],
        variants: ["Con un atacante que dribla en el zigzag", "Brazos activos marcando el balón"],
        progressions: ["Palmadas más seguidas", "Con atacante real"],
        regressions: ["Sin cambio de dirección: diagonal recta", "Velocidad media"],
        board: {
            id: "pfv-defensivo-zigzag",
            title: "Desplazamiento defensivo en zigzag",
            intro: "Conos en zigzag desde la línea central hasta la línea de fondo.",
            spec: S({ x1: D("1", 13.4, 7.5) }, [
                { name: "Desplazamiento defensivo", note: "En diagonal hacia atrás, mirando a la línea central.", strokes: [["move", "x1", [10, 3.5]]] },
                { name: "Cambio de dirección", note: "Paso de giro abriendo el pie de atrás y diagonal hacia el otro lado.", strokes: [["move", "x1", [6.5, 11.5]]] },
                { name: "Palmada: recuperación", note: "Gira y corre de frente hasta el cono siguiente.", strokes: [["cut", "x1", [3.2, 3.5]]] },
                { name: "Retoma y termina", note: "Vuelve a la posición defensiva hasta la línea de fondo.", strokes: [["move", "x1", [0.8, 7.5]]] }
            ], { cones: [[10, 3.5], [6.5, 11.5], [3.2, 3.5], [0.8, 8]] })
        }
    });

    add({
        id: "pfv-carrera-curva",
        name: "Carrera en curva por la línea de tres puntos",
        short: "Acelerar inclinado, como en los cortes del juego",
        caps: ["velocidad", "agilidad", "coordinacion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 20, minutes: [4, 6],
        players: "Dos filas, una en cada esquina",
        space: "La línea de tres puntos",
        objective: "Mejorar la carrera en curva, muy frecuente en el básquet (cortes, salidas de bloqueo, recuperaciones), inclinando el cuerpo hacia adentro sin perder velocidad.",
        organization: "Una fila en cada esquina, sobre la línea de fondo, junto a la línea de tres.",
        development: "Correr por fuera de la línea de tres puntos, de esquina a esquina, sin pisarla, con el cuerpo inclinado hacia el aro. Primera pasada al 70 %, después al 90 %. La fila de la otra esquina sale en sentido contrario cuando el anterior pasó el centro.",
        dose: { r: "6 pasadas", s: "1 a 2", rec: "La vuelta caminando (45 s)", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", r: "4 pasadas al 70 %", s: "1", rec: "45 s", i: "Moderada" },
            { a: "U15 U17", r: "6 pasadas (2 al 70 %, 4 al 90 %)", s: "1 a 2", rec: "45 s", i: "Moderada a alta" },
            { a: "Mayores", r: "6 pasadas al 90 %, con cambio de ritmo en el centro", s: "2", rec: "45 s", i: "Alta" }
        ],
        technique: ["Cuerpo inclinado hacia adentro de la curva", "El brazo de afuera se mueve más amplio", "Apoyos sobre la parte delantera del pie", "Mirada hacia adelante en la curva"],
        errors: ["Abrirse de la línea para no inclinarse", "Tronco erguido que frena la carrera", "Pisar la línea"],
        corrections: ["Pegarse a la línea", "«Hombro de adentro abajo»", "Bajar la velocidad hasta controlar"],
        variants: ["Recibir un pase del entrenador al final (en la otra esquina)", "Curva por la línea de la llave (más cerrada)"],
        progressions: ["Más velocidad", "Cambio de ritmo"],
        regressions: ["Trote", "Curva más abierta (lejos de la línea)"],
        board: {
            id: "pfv-carrera-curva",
            title: "Carrera en curva",
            intro: "Una fila en cada esquina, sobre la línea de fondo.",
            spec: S({ o1: O("1", 0.8, 0.4), o2: O("2", 0.8, 14.6) }, [
                { name: "Salida", note: "El 1 corre por fuera de la línea de tres, inclinado hacia el aro.", strokes: [["cut", [0.9, 0.5], [7.5, 2.2], 0.25], ["cut", [7.5, 2.2], [9, 7.5], 0.2]] },
                { name: "Llegada a la otra esquina", note: "Completa la curva hasta la esquina contraria; sale el 2 en sentido inverso.", strokes: [["cut", [9, 7.5], [7.5, 12.8], 0.2], ["cut", [7.5, 12.8], [1.2, 14.1], 0.25]] }
            ])
        }
    });

    add({
        id: "pfv-vallas-aceleracion",
        name: "Saltar las vallas y acelerar",
        short: "Del salto a la carrera sin perder tiempo",
        caps: ["potencia", "velocidad", "coordinacion"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas, una en cada carril",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [5, 7],
        players: "Dos filas",
        space: "Dos carriles de 10 m",
        objective: "Unir la potencia del salto con la aceleración: caer de un salto y arrancar sin pausa, como al bajar con un rebote y salir en contraataque.",
        organization: "Una valla por carril. Una fila detrás de cada valla; una línea de llegada 6 m después.",
        development: "Salto a dos pies sobre la valla y, al tocar el piso, aceleración inmediata de 6 m. Variantes: salto lateral sobre la valla y aceleración hacia adelante; salto y aceleración a la señal hacia derecha o izquierda.",
        dose: { r: "6 pasadas", s: "2", rec: "El regreso caminando (60 s)", i: "Alta" },
        loads: [
            { a: "U13", r: "4 pasadas, valla baja, con caída estable antes de salir", s: "2", rec: "60 s", i: "Moderada a alta" },
            { a: "U15 U17", r: "6 pasadas, sin pausa", s: "2", rec: "60 s", i: "Alta" },
            { a: "Mayores", r: "6 pasadas, la mitad con salida a la señal", s: "2", rec: "75 s", i: "Alta" }
        ],
        technique: ["Aterrizaje con el cuerpo ya inclinado hacia adelante", "Primer paso corto y explosivo", "Brazos que pasan del salto a la carrera"],
        errors: ["Aterrizar erguido y frenado", "Dar un paso extra antes de arrancar", "Caer con piernas rectas"],
        corrections: ["«Caer corriendo»", "Pensar en el primer paso antes de saltar", "Bajar la altura de la valla"],
        variants: ["Salto lateral y carrera", "Salto y desplazamiento defensivo"],
        progressions: ["Salida a la señal", "Carrera entre dos filas"],
        regressions: ["Pausa de estabilización antes de salir", "Saltar una línea"],
        board: {
            id: "pfv-vallas-aceleracion",
            title: "Saltar las vallas y acelerar",
            intro: "Una valla por carril, línea de llegada 6 m después.",
            spec: S({ o1: O("1", 12.5, 5), o2: O("2", 13.5, 5), o3: O("3", 12.5, 10), o4: O("4", 13.5, 10) }, [
                { name: "Salto", note: "Salto a dos pies sobre la valla.", strokes: [["move", "o1", [10, 5]], ["move", "o3", [10, 10]]] },
                { name: "Aceleración", note: "Sin pausa, aceleración de 6 m hasta la línea de llegada.", strokes: [["cut", "o1", [4, 5]], ["cut", "o3", [4, 10]]] }
            ], { gear: [G.hurdle(11.2, 5, "y"), G.hurdle(11.2, 10, "y")], cones: [[4, 3.8], [4, 6.2], [4, 8.8], [4, 11.2]] })
        }
    });

    add({
        id: "pfv-relevos",
        name: "Relevos con escalerita, valla y conos",
        short: "Competencia por equipos con todo el material",
        caps: ["agilidad", "velocidad", "coordinacion"], mode: "grupal", equip: ["escaleritas", "vallas", "conos"],
        materialsText: "Las dos escaleritas, las dos vallas y conos chicos",
        ages: "U9 U11 U13 U15", level: "Inicial", min: 6, max: 20, minutes: [6, 8],
        players: "Dos equipos de 3 a 10",
        space: "Media cancha, dos carriles iguales",
        objective: "Integrar coordinación, salto, cambio de dirección y velocidad en una competencia que motiva a los más chicos.",
        organization: "Dos carriles iguales: escalerita, valla y un cono de vuelta. Un equipo en fila al comienzo de cada carril.",
        development: "El primero recorre la escalerita (un pie por cuadro), salta la valla, rodea el cono y vuelve corriendo por afuera para chocar la mano del siguiente. Gana el equipo que termina primero. Ronda siguiente con otro patrón de escalerita o salto lateral de la valla.",
        dose: { r: "3 rondas", s: "1", rec: "60 s entre rondas", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "3 rondas", s: "1", rec: "60 s", i: "Moderada a alta", n: "Valla baja o saltar una línea; corregir la técnica entre rondas." },
            { a: "U13 U15", r: "4 rondas con patrones más difíciles", s: "1", rec: "60 s", i: "Alta" }
        ],
        technique: ["Velocidad con control: el travesaño pisado se repite", "Caída estable después de la valla", "Curva cerrada al cono"],
        errors: ["Pisar travesaños por apuro", "Saltar la valla de un pie y tirarla", "Salir antes del choque de manos"],
        corrections: ["Pisar un travesaño obliga a volver a empezar la escalerita", "Despegue a dos pies", "Salida solo con el choque"],
        variants: ["Con pelota de básquet en dribbling en el tramo final", "Relevo en parejas, tomados de la mano en la vuelta"],
        progressions: ["Patrones más difíciles", "Más rondas"],
        regressions: ["Sin valla", "Patrones simples"],
        board: {
            id: "pfv-relevos",
            title: "Relevos",
            intro: "Dos carriles iguales: escalerita, valla y cono de vuelta.",
            spec: S({ o1: O("1", 13.2, 4.5), o2: O("2", 13.2, 3.4), o3: O("3", 13.2, 10.5), o4: O("4", 13.2, 11.6) }, [
                { name: "Escalerita y valla", note: "Un pie por cuadro y salto de la valla.", strokes: [["move", "o1", [5.6, 4.5]], ["move", "o3", [5.6, 10.5]]] },
                { name: "Cono y vuelta", note: "Rodea el cono y vuelve por afuera a chocar la mano del siguiente.", strokes: [["cut", "o1", [2.4, 4.5]], ["cut", [2.4, 4.3], [12.5, 2.6], 0.15], ["cut", "o3", [2.4, 10.5]], ["cut", [2.4, 10.7], [12.5, 12.4], -0.15]] }
            ], { gear: [G.ladder(9.8, 4.5, 4, "x"), G.ladder(9.8, 10.5, 4, "x"), G.hurdle(6.4, 4.5, "y"), G.hurdle(6.4, 10.5, "y")], cones: [[3, 4.5], [3, 10.5]] })
        }
    });

    /* ---------- Resistencia a esfuerzos repetidos ---------- */

    add({
        id: "pfv-intermitente",
        name: "Intermitente 15 y 15 de banda a banda",
        short: "Resistencia para sostener la intensidad del partido",
        caps: ["resistencia", "velocidad"], mode: "grupal", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [8, 12],
        players: "Todo el grupo, en una o dos tandas",
        space: "A lo ancho de la cancha (15 m)",
        objective: "Mejorar la capacidad de repetir esfuerzos con pausas cortas, como en el juego: correr, recuperar parcialmente y volver a correr.",
        organization: "Jugadores sobre una línea lateral. El entrenador controla el tiempo con silbato.",
        development: "15 segundos de carrera de ida y vuelta de banda a banda a ritmo sostenido (no a fondo) y 15 segundos de pausa caminando. Cada jugador cuenta cuántos anchos completa y trata de mantener el número en todas las repeticiones. El ritmo es el que se puede sostener: si el número baja mucho, se salió muy rápido.",
        dose: { t: "15 s de carrera y 15 s de pausa", s: "8 a 12 repeticiones", rec: "2 min entre bloques si se hacen dos", i: "Moderada a alta" },
        loads: [
            { a: "U13", t: "15 s y 15 s", s: "6 repeticiones", rec: "15 s caminando", i: "Moderada", n: "En forma de juego por equipos (sumar anchos del equipo)." },
            { a: "U15", t: "15 s y 15 s", s: "8 repeticiones", rec: "15 s caminando", i: "Moderada a alta" },
            { a: "U17 Mayores", t: "15 s y 15 s", s: "2 bloques de 8", rec: "15 s y 2 min entre bloques", i: "Alta", n: "Agregar un toque de línea con la mano en cada giro." }
        ],
        technique: ["Ritmo parejo, no salir a fondo", "Giros cortos en las líneas, bajando la cadera", "Pausa caminando, no parados"],
        errors: ["Salir muy rápido y no poder sostener", "Giros amplios que hacen perder tiempo", "Quedarse quieto o sentarse en la pausa"],
        corrections: ["Contar anchos y mantener el número", "Frenar con pasos cortos y salir", "Caminar y respirar en la pausa"],
        variants: ["Con desplazamiento defensivo en uno de los anchos", "Con pelota de básquet en dribbling"],
        progressions: ["Más repeticiones", "Pausa de 10 s (Mayores)"],
        regressions: ["Pausa de 20 s", "Menos repeticiones"],
        safety: "Hidratación y pausas completas entre bloques. Detener a cualquier jugador con mareo o dolor.",
        noBoard: "Carrera de ida y vuelta de banda a banda."
    });

    add({
        id: "pfv-lineas-ida-vuelta",
        name: "Ida y vuelta a las líneas",
        short: "Resistencia anaeróbica con cambios de dirección",
        caps: ["resistencia", "agilidad", "velocidad"], mode: "grupal", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 30, minutes: [8, 12],
        players: "Todo el grupo, en tandas de 4 a 6",
        space: "Media cancha: línea de fondo, tiro libre, línea central",
        objective: "Mejorar la capacidad de sostener esfuerzos intensos con cambios de dirección de 180°, con un volumen controlado y pausas completas.",
        organization: "Jugadores sobre la línea de fondo, en tandas.",
        development: "Correr hasta la línea de tiro libre, tocarla con la mano y volver a tocar la línea de fondo; correr hasta la línea central, tocarla y volver al fondo. Eso es una repetición (unos 40 m con 3 giros). Pausa mientras corre la otra tanda.",
        dose: { r: "4 a 6 repeticiones", s: "1 a 2", rec: "1 min o el tiempo de la otra tanda; 3 min entre series", i: "Alta" },
        loads: [
            { a: "U15", r: "4 repeticiones", s: "1", rec: "1 min 30 s", i: "Moderada a alta", n: "Exigir los giros bien hechos antes que la velocidad." },
            { a: "U17", r: "5 repeticiones", s: "1 a 2", rec: "1 min 15 s y 3 min entre series", i: "Alta" },
            { a: "Mayores", r: "6 repeticiones", s: "2", rec: "1 min y 3 min entre series", i: "Alta", n: "Planificar lejos de los partidos." }
        ],
        technique: ["Pasos cortos antes de cada línea", "Tocar con la mano de afuera bajando la cadera", "Salir explosivo después del giro"],
        errors: ["Girar sin tocar la línea", "Frenar con las piernas rectas", "Salir demasiado rápido en las primeras repeticiones"],
        corrections: ["El que no toca, repite el tramo", "«Bajá para tocar»", "Ritmo que se pueda repetir"],
        variants: ["Con desplazamiento defensivo en el tramo corto", "Con pelota de básquet en dribbling"],
        progressions: ["Una repetición más", "Menos pausa"],
        regressions: ["Solo hasta la línea de tiro libre", "Pausa más larga"],
        safety: "Volumen limitado y pausas completas; no usarlo como castigo. Hidratación.",
        board: {
            id: "pfv-lineas",
            title: "Ida y vuelta a las líneas",
            intro: "Tanda sobre la línea de fondo.",
            spec: S({ o1: O("1", 0.6, 4), o2: O("2", 0.6, 7.5), o3: O("3", 0.6, 11) }, [
                { name: "Tiro libre y vuelta", note: "Hasta la línea de tiro libre, tocar y volver al fondo.", strokes: [["cut", "o1", [5.8, 4]], ["cut", [5.8, 4.4], [0.8, 4.4]], ["cut", "o2", [5.8, 7.5]], ["cut", "o3", [5.8, 11]]] },
                { name: "Línea central y vuelta", note: "Hasta la línea central, tocar y volver al fondo. Sale la otra tanda.", strokes: [["cut", "o1", [13.6, 4]], ["cut", [13.6, 4.4], [0.8, 4.4]], ["cut", "o2", [13.6, 7.5]], ["cut", "o3", [13.6, 11]]] }
            ])
        }
    });

    add({
        id: "pfv-transicion",
        name: "Carreras de transición: defender, recuperar y atacar",
        short: "Velocidad específica de cancha completa",
        caps: ["velocidad", "resistencia", "agilidad"], mode: "grupal", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 3, max: 24, minutes: [6, 8],
        players: "Tríos u olas de 3 a 5 jugadores",
        space: "Cancha completa",
        objective: "Entrenar la velocidad en las situaciones de transición: correr hacia atrás mirando la pelota, girar y correr de frente, y volver a atacar.",
        organization: "Olas de 3 jugadores sobre la línea de fondo, cada uno en un carril (centro y laterales).",
        development: "Carrera de frente hasta la línea de tiro libre contraria; a la señal, retroceso de espaldas 5 m mirando al entrenador, giro y carrera de frente para volver hasta la línea central propia; desde ahí, nueva aceleración hasta la línea de fondo contraria. Sale la siguiente ola cuando la anterior pasó la mitad.",
        dose: { r: "4 a 6 olas por jugador", s: "1", rec: "60 a 90 s (esperando en la fila)", i: "Alta" },
        loads: [
            { a: "U13", r: "4 olas, sin el último tramo", s: "1", rec: "90 s", i: "Moderada a alta" },
            { a: "U15 U17", r: "5 olas", s: "1", rec: "75 s", i: "Alta" },
            { a: "Mayores", r: "6 olas, con pelota en el último tramo", s: "1", rec: "60 s", i: "Alta" }
        ],
        technique: ["Retroceso de espaldas con pasos cortos y peso adelante", "Giro de cadera rápido para pasar a carrera de frente", "Mantener los carriles"],
        errors: ["Retroceder de espaldas con pasos largos y peso atrás", "Girar dando dos o tres pasos de costado", "Cruzarse de carril"],
        corrections: ["«Nariz por delante de los pies»", "Giro en un solo paso", "Cada uno dueño de su carril"],
        variants: ["Con un balón que pasa el entrenador al final", "Con defensor que persigue desde la línea central"],
        progressions: ["Agregar pelota", "Menos pausa"],
        regressions: ["Solo el primer tramo", "Al trote"],
        board: {
            id: "pfv-transicion",
            title: "Carreras de transición",
            intro: "Olas de 3 en la línea de fondo, cada uno en su carril.",
            spec: S({ o1: O("1", 0.6, 2.5), o2: O("2", 0.6, 7.5), o3: O("3", 0.6, 12.5) }, [
                { name: "Carrera de frente", note: "Hasta la línea de tiro libre contraria.", strokes: [["cut", "o1", [22, 2.5]], ["cut", "o2", [22, 7.5]], ["cut", "o3", [22, 12.5]]] },
                { name: "Retroceso de espaldas", note: "A la señal, 5 m de espaldas mirando al entrenador.", strokes: [["move", "o1", [17, 2.5]], ["move", "o2", [17, 7.5]], ["move", "o3", [17, 12.5]]] },
                { name: "Giro y vuelta", note: "Giro de cadera y carrera de frente hasta la línea central.", strokes: [["cut", "o1", [14, 2.5]], ["cut", "o2", [14, 7.5]], ["cut", "o3", [14, 12.5]]] },
                { name: "Ataque", note: "Nueva aceleración hasta la línea de fondo contraria.", strokes: [["cut", "o1", [27.2, 2.5]], ["cut", "o2", [27.2, 7.5]], ["cut", "o3", [27.2, 12.5]]] }
            ], { view: FULL })
        }
    });

    return P.library({
        id: "pf-velocidad",
        category: "velocidad",
        updated: "2026-12-16",
        defs: defs
    });
});
