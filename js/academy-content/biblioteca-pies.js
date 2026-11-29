/*
 * Basket Lab · Biblioteca de ejercicios · Juego de pies
 *
 * Ejercicios para los conceptos del área «Juego de pies». Cada ejercicio declara los conceptos que
 * trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta).
 *
 * Salidas: se usan las definiciones que ya tiene la app (fundamentos-data.js). Salida abierta: el pie
 * libre sale hacia su propio lado. Salida cruzada: el pie libre cruza por delante hacia el otro lado.
 * Salida directa: primer paso en línea recta al aro cuando hay espacio frontal. El catálogo deja
 * pendiente validar con una fuente la diferencia entre abierta y directa; los ejercicios no la
 * amplían. Las consignas de pie se dan con el pie izquierdo de pivote; con el derecho se invierten.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15; línea de tiros
 * libres en x = 5,8). En la imagen, y bajo queda a la derecha.
 */
(function (root, factory) {
    var T = typeof module === "object" && module.exports ? require("../drill-templates.js") : root && root.BasketDrillTemplates;
    var article = factory(T);
    if (typeof module === "object" && module.exports) module.exports = article;
    if (root) {
        if (root.BasketAcademy) root.BasketAcademy.register(article);
        else (root.BasketAcademyQueue = root.BasketAcademyQueue || []).push(article);
    }
})(typeof window !== "undefined" ? window : null, function (T) {
    "use strict";

    var O = T.O, D = T.D, HOOP = T.HOOP, E = T.coach;
    var ORANGE = "#f97316", RED = "#dc2626";

    var defs = [];
    function add(c) { defs.push(c); }

    // ------------------------------------------------------------------
    // Paradas
    // ------------------------------------------------------------------
    add({
        id: "ej-paradas-senal",
        name: "Paradas a la señal: uno o dos tiempos",
        concepts: ["jump-stop", "stride-stop"],
        works: ["Parada en un tiempo", "Parada en dos tiempos", "Equilibrio al frenar"],
        short: "Frenar en equilibrio cuando suena el silbato",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 3, max: 15, minutes: [6, 8],
        materials: ["Balones", "Silbato"], materialsText: "Un balón por jugador (al principio, sin balón); un silbato",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Frenar en equilibrio desde la carrera: en un tiempo (los dos pies a la vez) o en dos tiempos (un pie y después el otro), según la señal.",
        secondary: ["Bajar la cadera para frenar", "Quedar con los pies a la altura de los hombros", "Saber cuál es el pie de pivote en cada parada"],
        players: "De 3 a 15, en filas sobre la línea de fondo",
        organization: "Tres filas en la línea de fondo. El entrenador en la mitad de la cancha, de frente.",
        development: "Los primeros de cada fila trotan hacia el entrenador. Un silbatazo: parada en un tiempo. Dos silbatazos: parada en dos tiempos. Después de cada parada, el entrenador pregunta cuál es el pie de pivote. Primero sin balón, después botando.",
        rules: ["Un silbatazo: un tiempo; dos: dos tiempos", "La parada termina quieta, sin pasos extra", "Con balón, el bote termina en las dos manos al frenar"],
        cues: ["«¡Cadera abajo!»", "«¡Quieto!»", "«¡¿Cuál es tu pie de pivote?!»"],
        errors: ["Frenar con el tronco adelante y dar un paso más", "Pies juntos que dejan sin equilibrio", "En dos tiempos, no saber que el primer pie es el de pivote"],
        corrections: ["Bajar la cadera antes de apoyar", "Pies separados al ancho de los hombros", "Decir en voz alta el pie de pivote después de cada parada"],
        questions: ["¿Qué pie podés mover después de cada parada?", "¿Qué parada te deja elegir el pie de pivote?"],
        variants: ["Corriendo hacia atrás o de costado antes de frenar", "Con recepción de un pase", "Más rápido a cada vuelta"],
        progressions: ["Paradas y pivote libre frente al compañero", "Juego de pases sin bote: paradas legales"],
        regressions: ["Caminando, con la señal hablada"],
        evaluation: ["Parada sin pasos en 9 de 10", "Nombra bien el pie de pivote"],
        board: {
            id: "paradas-senal",
            title: "Paradas a la señal",
            intro: "Tres filas en la línea de fondo; el entrenador en la mitad de la cancha.",
            spec: T.spec({ o1: O("1", 0.8, 3.0), o2: O("2", 0.8, 7.5), o3: O("3", 0.8, 12.0), e: E(13.0, 7.5) }, [
                { name: "Organización", note: "Tres filas en la línea de fondo, de frente al entrenador.", ball: null },
                { name: "Trote", note: "Los tres trotan hacia el entrenador.", strokes: [["move", "o1", [5.0, 3.0]], ["move", "o2", [5.0, 7.5]], ["move", "o3", [5.0, 12.0]]] },
                { name: "Un silbatazo", note: "Parada en un tiempo: los dos pies a la vez.", texts: [{ x: 5.9, y: 7.5, text: "un tiempo", size: "s", color: ORANGE }] },
                { name: "Otra vez", note: "Siguen trotando.", texts: [], strokes: [["move", "o1", [9.0, 3.0]], ["move", "o2", [9.0, 7.5]], ["move", "o3", [9.0, 12.0]]] },
                { name: "Dos silbatazos", note: "Parada en dos tiempos: el primer pie que apoyan es el de pivote.", texts: [{ x: 9.9, y: 7.5, text: "dos tiempos", size: "s", color: ORANGE }] }
            ])
        }
    });

    add({
        id: "ej-pases-sin-bote",
        name: "Juego de pases sin bote: paradas legales",
        concepts: ["jump-stop", "stride-stop", "pivote-frontal", "pivote-reverso"],
        works: ["Paradas", "Pivotes", "Recepción en movimiento", "Desmarque"],
        short: "Recibir, frenar y pivotar sin caminar",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 6, max: 12, minutes: [8, 10],
        materials: ["Balones", "Petos"], materialsText: "Un balón; petos de dos colores",
        etapa: "aplicacion", tipo: "juego-reducido", opposition: true,
        objective: "Recibir en movimiento, frenar sin pasos y pivotar para proteger el balón y pasar, en un juego sin bote.",
        secondary: ["Elegir la parada según la carrera", "Pivotar para alejar el balón del defensor", "Moverse para recibir"],
        players: "De 6 a 12: tres contra tres (los demás esperan y rotan)",
        organization: "Media cancha. Tres contra tres; no se puede botar.",
        development: "El equipo con balón suma un punto cada cinco pases seguidos. Se recibe en carrera y se frena con parada legal; para pasar, se pivota. Si alguien camina, el balón pasa al otro equipo. Canasta: dos puntos. Juego a 7.",
        rules: ["Prohibido botar", "Pasos: balón para el rival", "Cinco segundos como máximo con el balón"],
        cues: ["«¡Frená y pivotá!»", "«¡Balón lejos del defensor!»", "«¡Movete para recibir!»"],
        errors: ["Recibir y dar un paso de más", "Pivotar hacia el defensor", "Quedarse quieto esperando el pase"],
        corrections: ["Frenar en un tiempo si no sabés con qué pie", "Girar dando la espalda al defensor", "Cortar y volver para recibir"],
        questions: ["¿Qué parada te dejó elegir el pie de pivote?", "¿Hacia dónde pivotaste para pasar?"],
        variants: ["Cuatro contra cuatro", "Pase y corte obligatorio", "Solo pases picados"],
        progressions: ["Pivotar para proteger el balón ante la presión"],
        regressions: ["Defensores pasivos que solo levantan los brazos"],
        evaluation: ["Menos de dos pasos (violaciones) por equipo en el juego", "Pivota para pasar en la mayoría de las recepciones"],
        board: {
            id: "pases-sin-bote",
            title: "Juego de pases sin bote",
            intro: "Tres contra tres sin bote en media cancha.",
            spec: T.spec({ o1: O("1", 8.8, 7.5), o2: O("2", 5.6, 2.6), o3: O("3", 5.6, 12.4), x1: D("1", 7.8, 8.1), x2: D("2", 4.8, 3.2), x3: D("3", 4.8, 11.8) }, [
                { name: "Organización", note: "Tres contra tres; el 1 tiene el balón.", ball: "o1" },
                { name: "Desmarque", note: "El 2 sale hacia la banda para recibir.", strokes: [["cut", "o2", [7.0, 2.0]]] },
                { name: "Pase y parada", note: "El 1 pasa; el 2 recibe en carrera y frena sin pasos.", strokes: [["pass", "o1", "o2"], ["rotation", "x2", [6.2, 2.6]]] },
                { name: "Pivote", note: "El 2 pivota para alejar el balón de X2 y ver el aro.", texts: [{ x: 7.6, y: 1.3, text: "pivote", size: "s", color: ORANGE }] },
                { name: "Corte y pase", note: "El 1 corta al aro; el 2 le pasa.", texts: [], strokes: [["cut", "o1", [2.8, 6.2], 0.8], ["pass", "o2", "o1"]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Pivotes
    // ------------------------------------------------------------------
    add({
        id: "ej-parada-pivote-libre",
        name: "Paradas y pivote libre frente al compañero",
        concepts: ["jump-stop", "pivote-frontal", "pivote-reverso"],
        works: ["Parada en un tiempo", "Pivote frontal", "Pivote reverso"],
        short: "Frenar, elegir el pie y girar hacia el pase",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja; un cono por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Frenar en un tiempo junto al cono y pivotar (de frente o de espaldas) hasta quedar de cara al compañero para pasarle.",
        secondary: ["Elegir cualquiera de los dos pies como pivote", "Pivotar sobre la parte delantera del pie", "Balón protegido durante el giro"],
        players: "De 2 a 12, en parejas",
        organization: "En parejas. Uno bota hacia un cono; el compañero espera de costado, a unos 5 metros.",
        development: "El jugador bota hasta el cono, frena en un tiempo y pivota hasta quedar de frente al compañero: primero con pivote frontal (avanzando con el pecho), después con pivote reverso (girando de espaldas). Pasa, el compañero devuelve y repite. Diez de cada uno y cambian.",
        rules: ["La parada es en un tiempo", "El pie de pivote no se levanta ni se arrastra", "Se alternan pivote frontal y reverso"],
        cues: ["«¡Dos pies y elegí!»", "«¡Girá sobre la punta!»", "«¡Balón al pecho!»"],
        errors: ["Arrastrar el pie de pivote", "Girar sobre el talón y perder el equilibrio", "Dejar el balón lejos del cuerpo en el giro"],
        corrections: ["Pensar en un clavo en la punta del pie", "Rodillas flexionadas durante todo el giro", "Codos afuera y balón pegado"],
        questions: ["¿Qué diferencia hay entre girar de frente y de espaldas?", "¿Cuándo conviene cada uno?"],
        variants: ["Con el compañero detrás (giro de 180 grados)", "Con parada en dos tiempos", "Con un defensor pasivo"],
        progressions: ["Reloj de pivotes", "Pivotar para proteger el balón ante la presión"],
        regressions: ["Sin bote: parada desde la carrera y giro"],
        evaluation: ["Sin pasos en 10 de 10", "Usa los dos pies de pivote"],
        board: {
            id: "parada-pivote-libre",
            title: "Parada y pivote libre",
            intro: "El 1 bota hasta el cono; el 2 espera de costado.",
            spec: T.spec({ o1: O("1", 9.4, 4.0), o2: O("2", 6.0, 9.4) }, [
                { name: "Organización", note: "El 1 con balón; el 2 a unos 5 metros, de costado al cono.", ball: "o1" },
                { name: "Bote al cono", note: "El 1 bota hasta el cono.", strokes: [["dribble", "o1", [6.2, 4.0]]] },
                { name: "Parada en un tiempo", note: "Frena con los dos pies a la vez: puede elegir el pie de pivote.", texts: [{ x: 6.2, y: 2.9, text: "parada", size: "s", color: ORANGE }] },
                { name: "Pivote hacia el compañero", note: "Gira (de frente o de espaldas) hasta quedar de cara al 2.", texts: [{ x: 6.2, y: 2.9, text: "pivote", size: "s", color: ORANGE }] },
                { name: "Pase", note: "Pasa al 2, que devuelve para la siguiente repetición.", texts: [], strokes: [["pass", "o1", "o2"]] }
            ], { cones: [[5.6, 4.0]] })
        }
    });

    add({
        id: "ej-pivote-reloj",
        name: "Reloj de pivotes",
        concepts: ["pivote-frontal", "pivote-reverso"],
        works: ["Pivote frontal", "Pivote reverso", "Equilibrio"],
        short: "Girar un cuarto o media vuelta a la voz",
        cats: ["Mini", "U13", "U15"], level: "Inicial", min: 1, max: 15, minutes: [4, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "desarrollo", tipo: "analitico",
        objective: "Automatizar el pivote frontal y el reverso, de un cuarto y de media vuelta, con los dos pies de pivote.",
        secondary: ["Mantener la altura durante el giro", "Balón protegido", "Volver a la posición de triple amenaza"],
        players: "De 1 a 15, dispersos de frente al entrenador",
        organization: "Jugadores dispersos, con balón, de frente al entrenador.",
        development: "El entrenador indica el pie, el tipo de pivote y el giro: «izquierdo, frontal, media vuelta». Los jugadores giran y quedan en triple amenaza. Cada tanto el entrenador pide el balón a uno: tiene que pivotar hacia él y pasarle.",
        rules: ["El pie de pivote no se mueve", "Se termina siempre en triple amenaza", "Se trabajan los dos pies"],
        cues: ["«¡Bajo!»", "«¡Punta del pie!»", "«¡Triple amenaza!»"],
        errors: ["Levantarse durante el giro", "Cambiar el pie de pivote", "Terminar de costado al entrenador"],
        corrections: ["Imaginar un techo bajo", "Marcar el pie de pivote con cinta", "Mirar al entrenador al terminar"],
        questions: ["¿Cuál de los dos giros te deja ver antes la cancha?", "¿Con qué pie te cuesta más?"],
        variants: ["Con los ojos cerrados", "Con un compañero que intenta tocar el balón", "Con pase al terminar"],
        progressions: ["Pivotar para proteger el balón ante la presión"],
        regressions: ["Sin balón"],
        evaluation: ["Sin cambiar el pie en 10 de 10 giros", "Termina en triple amenaza"],
        board: {
            id: "pivote-reloj",
            title: "Reloj de pivotes",
            intro: "Jugadores dispersos de frente al entrenador.",
            spec: T.spec({ o1: O("1", 6.0, 4.0), o2: O("2", 6.0, 11.0), o3: O("3", 4.0, 7.5), e: E(10.0, 7.5) }, [
                { name: "Organización", note: "Cada jugador con balón, de frente al entrenador.", ball: null },
                { name: "Pivote frontal", note: "«Izquierdo, frontal, un cuarto»: giran avanzando con el pecho.", texts: [{ x: 8.2, y: 7.5, text: "frontal 1/4", size: "s", color: ORANGE }] },
                { name: "Pivote reverso", note: "«Izquierdo, reverso, media vuelta»: giran de espaldas y quedan en triple amenaza.", texts: [{ x: 8.2, y: 7.5, text: "reverso 1/2", size: "s", color: ORANGE }] },
                { name: "Pase al entrenador", note: "El entrenador pide el balón al 1: pivota hacia él y le pasa.", texts: [], ball: "o1", strokes: [["pass", "o1", "e"]] }
            ])
        }
    });

    add({
        id: "ej-pivote-presion",
        name: "Pivotar para proteger el balón ante la presión",
        concepts: ["pivote-frontal", "pivote-reverso", "jump-stop"],
        works: ["Pivotes", "Parada en un tiempo", "Proteger el balón", "Pase bajo presión"],
        short: "Girar lejos del defensor y encontrar el pase",
        cats: ["U13", "U15", "U17", "U19"], level: "Inicial", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Después de frenar, pivotar para alejar el balón del defensor que presiona y pasar a un compañero que se desmarca.",
        secondary: ["Pivotar hacia el lado contrario al defensor", "Balón firme a la altura del pecho o de la cadera", "Ver al compañero libre"],
        players: "De 4 a 12: un poseedor, un defensor y dos receptores",
        organization: "El poseedor arriba con balón; el defensor delante. Dos receptores en las alas.",
        development: "El poseedor bota y frena en un tiempo. El defensor presiona encima. El poseedor pivota para proteger el balón (frontal o reverso, según dónde esté el defensor) hasta ver a un receptor libre y pasarle. Cinco segundos como máximo. Rotan.",
        rules: ["Después de la parada no se puede volver a botar", "Cinco segundos para pasar", "El defensor puede tocar el balón, no al jugador"],
        cues: ["«¡Girá lejos!»", "«¡Balón firme!»", "«¡Buscá al libre!»"],
        errors: ["Pivotar hacia el defensor", "Levantar el pie de pivote al girar", "Pase forzado sin ver al receptor"],
        corrections: ["Dar la espalda al defensor si se acerca mucho", "Pie de pivote clavado", "Una finta de pase antes del pase real"],
        questions: ["¿Hacia dónde pivotaste y por qué?", "¿Qué hizo el receptor para quedar libre?"],
        variants: ["Dos defensores sobre el poseedor", "Receptores con defensor", "Solo pase picado"],
        progressions: ["Juego de pases sin bote: paradas legales"],
        regressions: ["Defensor pasivo que solo sigue el balón con las manos"],
        evaluation: ["Pasa sin pérdida en 4 de 5", "Sin pasos"],
        board: {
            id: "pivote-presion",
            title: "Pivotar ante la presión",
            intro: "El 1 bota y frena; X1 presiona. El 2 y el 3 esperan en las alas.",
            spec: T.spec({ o1: O("1", 10.6, 7.5), x1: D("1", 8.4, 7.5), o2: O("2", 6.0, 2.6), o3: O("3", 6.0, 12.4) }, [
                { name: "Organización", note: "El 1 con balón; X1 delante. El 2 y el 3 en las alas.", ball: "o1" },
                { name: "Bote y parada", note: "El 1 bota y frena en un tiempo.", strokes: [["dribble", "o1", [9.0, 7.0]]] },
                { name: "Presión", note: "X1 se pega para tocar el balón.", strokes: [["rotation", "x1", [8.3, 7.4]]] },
                { name: "Pivote reverso", note: "El 1 pivota de espaldas a X1 para alejar el balón.", texts: [{ x: 9.8, y: 6.3, text: "pivote", size: "s", color: ORANGE }] },
                { name: "Desmarque y pase", note: "El 2 sale a recibir; el 1 le pasa.", texts: [], strokes: [["cut", "o2", [7.6, 2.2]], ["pass", "o1", "o2"]] }
            ])
        }
    });

    add({
        id: "ej-rebote-pivote-salida",
        name: "Rebote, pivote reverso y pase de salida",
        concepts: ["pivote-reverso"],
        works: ["Pivote reverso", "Rebote", "Pase de salida"],
        short: "Bajar el rebote y girar hacia afuera",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Dos balones por grupo",
        etapa: "desarrollo", tipo: "global",
        objective: "Tomar el rebote, caer en equilibrio y girar con pivote reverso hacia la banda para dar el pase de salida.",
        secondary: ["Caer con los dos pies y el balón arriba", "Girar lejos del aro y del centro", "Pase al receptor de salida"],
        players: "De 3 a 12: un tirador (o el entrenador), un reboteador y un receptor",
        organization: "El entrenador tira desde la línea de tiros libres. Reboteador en la zona. Receptor en el ala del lado del rebote.",
        development: "El entrenador tira (a propósito, a veces corto). El reboteador toma el balón arriba, cae en un tiempo y gira con pivote reverso hacia la banda, con el balón arriba. Pasa al receptor, que abrió hacia la línea lateral. Rotan los puestos.",
        rules: ["Se toma el rebote con las dos manos", "El balón no baja de la altura del mentón", "El pase sale hacia la banda, nunca cruzando por el centro"],
        cues: ["«¡Arriba y firme!»", "«¡Girá hacia afuera!»", "«¡Salida!»"],
        errors: ["Bajar el balón después del rebote", "Girar hacia el centro de la zona, donde están los rivales", "Pase antes de ver al receptor"],
        corrections: ["Codos afuera y balón en la frente", "Girar con el pie de afuera hacia la banda", "Pivotar primero, mirar y después pasar"],
        questions: ["¿Hacia dónde conviene girar después del rebote?", "¿Por qué no bajar el balón?"],
        variants: ["Rebote del lado contrario", "Con un defensor que intenta robar al caer", "Con pase de béisbol a un corredor"],
        progressions: ["Rebote y pase de salida por encima de la cabeza (biblioteca de pase)"],
        regressions: ["El entrenador le lanza el balón al reboteador"],
        evaluation: ["Gira hacia la banda en 9 de 10", "Balón arriba en todo el giro"],
        board: {
            id: "rebote-pivote-salida",
            title: "Rebote, pivote reverso y salida",
            intro: "El entrenador tira; el 5 rebotea; el 1 espera en el ala derecha.",
            spec: T.spec({ e: E(5.9, 7.5), o5: O("5", 3.2, 6.6), o1: O("1", 4.2, 1.6) }, [
                { name: "Organización", note: "El entrenador con balón en la línea de tiros libres. El 5 en la zona; el 1 en el ala.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira.", strokes: [["shot", "e", HOOP]] },
                { name: "Rebote", note: "El 5 toma el rebote arriba y cae en un tiempo.", ball: "o5", strokes: [["move", "o5", [2.4, 6.4]]] },
                { name: "Pivote reverso", note: "Gira de espaldas hacia la banda, con el balón arriba; el 1 abre hacia la línea lateral.", texts: [{ x: 2.4, y: 5.2, text: "pivote", size: "s", color: ORANGE }], strokes: [["cut", "o1", [5.6, 0.8]]] },
                { name: "Pase de salida", note: "Pase al 1, hacia la banda.", texts: [], strokes: [["pass", "o5", "o1"]] }
            ])
        }
    });

    add({
        id: "ej-pivote-frontal-encarar",
        name: "Recepción en el codo y pivote frontal para encarar",
        concepts: ["pivote-frontal", "triple-amenaza"],
        works: ["Pivote frontal", "Triple amenaza", "Lectura después de girar"],
        short: "Recibir de espaldas y girar de frente al aro",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "global",
        objective: "Recibir de espaldas al aro en el codo y girar con pivote frontal hasta quedar en triple amenaza, para tirar, penetrar o pasar.",
        secondary: ["Recibir con parada en un tiempo", "Girar rápido sin levantar el pie de pivote", "Mirar el aro al terminar el giro"],
        players: "De 2 a 12, en parejas",
        organization: "Un jugador en el bloque bajo; un pasador arriba con balón.",
        development: "El jugador sale del bloque al codo, recibe de espaldas al aro con parada en un tiempo y gira con pivote frontal hasta quedar en triple amenaza. Desde ahí elige: tiro, penetración de un bote o pase de vuelta. Diez repeticiones y cambian.",
        rules: ["Recepción con parada en un tiempo", "El giro termina mirando el aro", "Una sola acción después del giro"],
        cues: ["«¡Frená y girá!»", "«¡Mirá el aro!»", "«¡Triple amenaza!»"],
        errors: ["Girar sobre el talón y quedar lento", "Bajar el balón en el giro", "Terminar mirando la banda"],
        corrections: ["Girar sobre la punta del pie", "Balón en la cadera del lado del pie de pivote", "Cuadrar los hombros al aro"],
        questions: ["¿Por qué girar de frente y no de espaldas acá?", "¿Qué ves cuando terminás el giro?"],
        variants: ["Pivote reverso en lugar de frontal", "Con un defensor pasivo detrás", "Recepción en el ala"],
        progressions: ["Paso de amenaza y lectura del defensor"],
        regressions: ["Sin salida desde el bloque: recibir quieto en el codo"],
        evaluation: ["Giro sin pasos en 10 de 10", "Termina en triple amenaza"],
        board: {
            id: "pivote-frontal-encarar",
            title: "Pivote frontal para encarar",
            intro: "El 4 sale del bloque al codo; el 1 pasa desde arriba.",
            spec: T.spec({ o4: O("4", 2.8, 5.2), o1: O("1", 9.2, 6.2) }, [
                { name: "Organización", note: "El 4 en el bloque bajo derecho; el 1 arriba con balón.", ball: "o1" },
                { name: "Salida al codo", note: "El 4 sube al codo y recibe de espaldas al aro.", strokes: [["cut", "o4", [6.0, 5.2]], ["pass", "o1", "o4"]] },
                { name: "Pivote frontal", note: "Frena en un tiempo y gira de frente hasta mirar el aro.", texts: [{ x: 6.9, y: 4.4, text: "pivote frontal", size: "s", color: ORANGE }] },
                { name: "Triple amenaza", note: "Queda en triple amenaza y tira si nadie lo cierra.", texts: [], strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Arranques: salida abierta, cruzada y directa
    // ------------------------------------------------------------------
    add({
        id: "ej-salidas-cono",
        name: "Salida abierta y salida cruzada ante el cono",
        concepts: ["salida-abierta", "salida-cruzada"],
        works: ["Salida abierta", "Salida cruzada", "Primer bote antes de levantar el pie de pivote"],
        short: "Dos maneras de arrancar desde la triple amenaza",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Arrancar desde la triple amenaza con salida abierta (el pie libre hacia su lado) y con salida cruzada (el pie libre cruza por delante), soltando el bote antes de levantar el pie de pivote.",
        secondary: ["Primer paso largo y bajo", "Balón protegido del lado contrario al cono", "Sin pasos"],
        players: "De 1 a 12, de a uno o en filas",
        organization: "Cada jugador en triple amenaza frente a un cono, que hace de defensor.",
        development: "Con el pie izquierdo de pivote: salida abierta con el pie derecho hacia la derecha del cono, un bote y vuelta. Después, salida cruzada: el pie derecho cruza por delante hacia la izquierda del cono. Cinco de cada una y se cambia el pie de pivote.",
        rules: ["El balón sale de la mano antes de levantar el pie de pivote", "Primer paso pasando la línea del cono", "Se trabajan los dos pies de pivote"],
        cues: ["«¡Paso largo y bajo!»", "«¡Bote antes de levantar!»", "«¡Balón del otro lado!»"],
        errors: ["Levantar el pie de pivote antes del bote (pasos)", "Primer paso corto que no pasa el cono", "En la cruzada, llevar el balón por delante del cono"],
        corrections: ["Soltar el balón con el paso, no después", "Marcar el largo del paso con otro cono", "En la cruzada, pasar el balón al otro lado con el paso"],
        questions: ["¿Qué salida es más rápida?", "¿Cuál protege mejor el balón?"],
        variants: ["Con finta de tiro antes de salir", "Desde la recepción de un pase", "Terminando con bandeja"],
        progressions: ["Salidas según el lado que cierra el entrenador"],
        regressions: ["Sin balón, solo los pies"],
        evaluation: ["Sin pasos en 10 de 10", "Primer paso pasa el cono"],
        board: {
            id: "salidas-cono",
            title: "Salida abierta y cruzada",
            intro: "El 1 en triple amenaza frente al cono, con el pie izquierdo de pivote.",
            spec: T.spec({ o1: O("1", 8.0, 4.0) }, [
                { name: "Organización", note: "El 1 en triple amenaza frente al cono.", ball: "o1" },
                { name: "Salida abierta", note: "El pie derecho sale hacia su lado (a la derecha del cono) y el bote sale con el paso.", strokes: [["dribble", "o1", [5.8, 3.0], 0.4]] },
                { name: "Vuelta", note: "Vuelve a la triple amenaza.", strokes: [["move", "o1", [8.0, 4.0]]] },
                { name: "Salida cruzada", note: "El pie derecho cruza por delante hacia la izquierda del cono; el balón pasa a ese lado.", strokes: [["dribble", "o1", [5.8, 5.0], -0.4]] }
            ], { cones: [[7.0, 4.0]] })
        }
    });

    add({
        id: "ej-salida-directa",
        name: "Recepción y salida directa al aro",
        concepts: ["salida-directa"],
        works: ["Salida directa", "Primer paso largo", "Ataque en línea recta"],
        short: "Primer paso recto al aro cuando hay espacio",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Recibir en el ala y arrancar con un primer paso largo en línea recta al aro, soltando el bote antes de levantar el pie de pivote.",
        secondary: ["Recibir orientado al aro", "Primer paso que gana terreno", "Terminar con bandeja"],
        players: "De 2 a 12, en parejas",
        organization: "Receptor en el ala; pasador arriba con balón.",
        development: "El receptor recibe orientado al aro y sale en línea recta: primer paso largo hacia el aro, bote con el paso y bandeja. Pasa a la fila de pasadores. Diez por lado.",
        rules: ["El primer paso apunta al aro", "El bote sale antes de levantar el pie de pivote", "Máximo dos botes hasta la bandeja"],
        cues: ["«¡Recto al aro!»", "«¡Paso largo!»", "«¡Bote con el paso!»"],
        errors: ["Primer paso de costado que pierde terreno", "Bote después de levantar el pie (pasos)", "Recibir de espaldas al aro"],
        corrections: ["Mirar el aro al recibir", "Soltar el balón con el paso", "Mostrar las manos y girar la cadera antes del pase"],
        questions: ["¿Cuándo conviene salir en línea recta?", "¿Cuántos botes necesitás para llegar?"],
        variants: ["Desde el centro", "Desde la esquina", "Con defensor que empieza lejos"],
        progressions: ["Salidas según el lado que cierra el entrenador"],
        regressions: ["Sin pase: desde la triple amenaza"],
        evaluation: ["Sin pasos en 10 de 10", "Llega con dos botes o menos"],
        board: {
            id: "salida-directa",
            title: "Salida directa al aro",
            intro: "El 2 recibe en el ala derecha; el 1 pasa desde arriba.",
            spec: T.spec({ o2: O("2", 6.6, 2.8), o1: O("1", 9.0, 7.5) }, [
                { name: "Organización", note: "El 2 en el ala, orientado al aro; el 1 arriba con balón.", ball: "o1" },
                { name: "Pase", note: "El 1 pasa; el 2 recibe mirando el aro.", strokes: [["pass", "o1", "o2"]] },
                { name: "Salida directa", note: "Primer paso largo en línea recta al aro, con el bote.", strokes: [["dribble", "o2", [3.0, 5.4]]] },
                { name: "Bandeja", note: "Termina con bandeja.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-salidas-entrenador",
        name: "Salidas según el lado que cierra el entrenador",
        concepts: ["salida-abierta", "salida-cruzada", "salida-directa"],
        works: ["Salida abierta", "Salida cruzada", "Salida directa", "Lectura del defensor"],
        short: "Elegir la salida mirando al defensor",
        cats: ["U13", "U15", "U17", "U19"], level: "Inicial", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Elegir la salida según lo que hace el entrenador: si cierra un lado, salir por el otro (abierta o cruzada según el pie de pivote); si retrocede, salida directa.",
        secondary: ["Mirar al defensor en la triple amenaza", "Elegir la salida que no obliga a pasar por delante del defensor", "Primer bote antes de levantar el pie"],
        players: "De 2 a 12: entrenador con escudo y el resto en fila",
        organization: "Fila en el ala. El entrenador con escudo delante del jugador, a un brazo.",
        development: "El jugador recibe y queda en triple amenaza con el pie izquierdo de pivote. El entrenador cierra un lado o da un paso atrás. Si cierra la izquierda del jugador, salida abierta por la derecha; si cierra la derecha, salida cruzada por la izquierda; si retrocede, salida directa. Termina con bandeja.",
        rules: ["El entrenador elige al azar", "Se sale por el lado libre", "Sin pasos"],
        cues: ["«¡Mirá el escudo!»", "«¡Por el lado libre!»", "«¡Si se va, recto!»"],
        errors: ["Decidir antes de que el entrenador se mueva", "Salir hacia el escudo", "Salida cruzada con el balón expuesto"],
        corrections: ["Esperar en triple amenaza un instante", "Mirar los pies del entrenador", "Pasar el balón al lado del paso"],
        questions: ["¿Qué salida corresponde a cada lado?", "¿Qué pasa si cambiás el pie de pivote?"],
        variants: ["Con el pie derecho de pivote", "Con contacto suave en el primer paso", "Desde el centro"],
        progressions: ["1 contra 1 desde la recepción: ganar con la salida"],
        regressions: ["El entrenador anuncia el lado con la voz"],
        evaluation: ["Salida correcta en 8 de 10", "Sin pasos"],
        board: {
            id: "salidas-entrenador",
            title: "Salidas según el entrenador",
            intro: "El 1 en el ala derecha con el entrenador delante. La pizarra muestra el lado del centro cerrado.",
            spec: T.spec({ o1: O("1", 6.8, 2.8), e: E(5.8, 3.2), o2: O("2", 9.0, 7.5) }, [
                { name: "Organización", note: "El 2 pasa al 1, que queda en triple amenaza con el pie izquierdo de pivote.", ball: "o2", strokes: [["pass", "o2", "o1"]] },
                { name: "El entrenador cierra", note: "El entrenador cierra la izquierda del 1 (el lado del centro).", strokes: [["move", "e", [5.9, 3.8]]] },
                { name: "Salida abierta", note: "El 1 sale por la derecha, hacia la línea de fondo, con el pie derecho.", strokes: [["dribble", "o1", [3.6, 2.0], 0.5]] },
                { name: "Bandeja", note: "Termina con bandeja. Si el entrenador cerraba la derecha, era salida cruzada; si retrocedía, directa.", strokes: [["dribble", "o1", [2.2, 4.8]], ["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-1c1-salidas",
        name: "1 contra 1 desde la recepción: ganar con la salida",
        concepts: ["salida-abierta", "salida-cruzada", "salida-directa", "jab-step"],
        works: ["Salidas", "Paso de amenaza", "1 contra 1 desde la triple amenaza"],
        short: "Ganarle al defensor con el primer paso",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 1 contra 1 real desde la recepción, elegir la salida que gana el hombro del defensor.",
        secondary: ["Paso de amenaza para mover al defensor", "Elegir la salida según su peso", "Atacar el aro con dos botes como máximo"],
        players: "De 3 a 12: pasador, atacante y defensor",
        organization: "Pasador arriba. Atacante en el ala con su defensor.",
        development: "El atacante recibe y juega 1 contra 1 con un máximo de dos botes. Puede usar un paso de amenaza. Si gana con la salida (pasa el hombro del defensor en el primer paso), la canasta vale doble. Rotan los roles.",
        rules: ["Máximo dos botes", "Canasta tras ganar con el primer paso: 2 puntos", "Pasos: posesión perdida"],
        cues: ["«¡Amenazá y leé!»", "«¡Ganá el hombro!»", "«¡Al aro!»"],
        errors: ["Salir sin mirar al defensor", "Primer paso hacia el cuerpo del defensor", "Muchas fintas sin atacar"],
        corrections: ["Un paso de amenaza y decidir", "Primer paso al costado del pie adelantado del defensor", "Atacar después de la primera finta que funcione"],
        questions: ["¿Qué salida usaste y por qué?", "¿Qué te dio el defensor?"],
        variants: ["Desde el centro", "Con ayuda de un segundo defensor", "Con un bote como máximo"],
        progressions: ["Llevar la lectura al 2 contra 2"],
        regressions: ["El defensor sigue una consigna"],
        evaluation: ["Gana el hombro con la salida en 2 de 5 posesiones o más", "Sin pasos"],
        board: {
            id: "1c1-salidas",
            title: "1 contra 1: ganar con la salida",
            intro: "El 2 pasa desde arriba; el 1 recibe en el ala derecha con X1, con el pie izquierdo de pivote. La pizarra muestra la salida abierta.",
            spec: T.spec({ o2: O("2", 9.0, 7.5), o1: O("1", 6.8, 2.6), x1: D("1", 5.9, 3.1) }, [
                { name: "Organización", note: "El 2 con balón arriba; el 1 en el ala con X1.", ball: "o2" },
                { name: "Recepción", note: "El 1 recibe en triple amenaza.", strokes: [["pass", "o2", "o1"]] },
                { name: "Paso de amenaza", note: "El 1 amenaza hacia el centro; X1 se corre hacia ese lado para cerrarlo.", texts: [{ x: 7.6, y: 1.6, text: "amenaza", size: "s", color: ORANGE }], strokes: [["move", "o1", [6.6, 3.0]], ["rotation", "x1", [5.9, 3.8]]] },
                { name: "Salida abierta", note: "X1 cerró el centro: salida abierta con el pie derecho hacia la línea de fondo. Si X1 no se movía, era salida directa; si se adelantaba del otro lado, cruzada.", texts: [], strokes: [["dribble", "o1", [3.4, 1.8], 0.5]] },
                { name: "Bandeja", note: "Termina en el aro.", strokes: [["dribble", "o1", [2.2, 4.6]], ["shot", "o1", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Fintas: paso de amenaza y finta de tiro
    // ------------------------------------------------------------------
    add({
        id: "ej-jab-espejo",
        name: "Paso de amenaza en espejo",
        concepts: ["jab-step"],
        works: ["Paso de amenaza", "Triple amenaza", "Equilibrio"],
        short: "Amenazar corto y volver equilibrado",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Hacer un paso de amenaza corto y rápido con el pie libre, sin perder el equilibrio ni el pie de pivote, para que el defensor reaccione.",
        secondary: ["Paso corto (un pie de largo)", "Balón cerca del cuerpo durante la amenaza", "Volver a la triple amenaza o salir"],
        players: "De 2 a 12, en parejas",
        organization: "En parejas: atacante en triple amenaza y defensor pasivo a un brazo.",
        development: "El atacante hace pasos de amenaza hacia un lado y vuelve. El defensor reacciona retrocediendo. El atacante observa: si el defensor retrocede mucho, vuelve y tira; si no reacciona, sale. Diez amenazas y cambian.",
        rules: ["El pie de pivote no se mueve", "La amenaza es corta y rápida", "Siempre se vuelve a la triple amenaza o se sale"],
        cues: ["«¡Corto y rápido!»", "«¡Peso atrás!»", "«¡Mirá su reacción!»"],
        errors: ["Paso largo que deja sin equilibrio", "Llevar el balón lejos del cuerpo", "No mirar al defensor"],
        corrections: ["Paso del largo de un pie", "Balón en la cadera del lado del pivote", "Mirar los pies del defensor"],
        questions: ["¿Qué hizo tu defensor con la amenaza?", "¿Qué conviene hacer si retrocede mucho?"],
        variants: ["Amenaza de un lado y salida del otro", "Con finta de tiro después de la amenaza", "Defensor que reacciona al azar"],
        progressions: ["Paso de amenaza y lectura del defensor"],
        regressions: ["Sin defensor, frente a un cono"],
        evaluation: ["Sin pasos en 10 de 10", "Vuelve equilibrado"],
        board: {
            id: "jab-espejo",
            title: "Paso de amenaza en espejo",
            intro: "El 1 en triple amenaza; X1 a un brazo, pasivo.",
            spec: T.spec({ o1: O("1", 7.6, 3.6), x1: D("1", 6.6, 3.8) }, [
                { name: "Organización", note: "El 1 con balón en triple amenaza; X1 a un brazo.", ball: "o1" },
                { name: "Amenaza", note: "Paso corto y rápido con el pie libre hacia X1.", strokes: [["move", "o1", [7.2, 3.6]]] },
                { name: "Reacción", note: "X1 retrocede para cubrir la penetración.", strokes: [["rotation", "x1", [6.0, 3.8]]] },
                { name: "Vuelta", note: "El 1 vuelve a la triple amenaza, con el espacio que ganó.", strokes: [["move", "o1", [7.6, 3.6]]] }
            ])
        }
    });

    add({
        id: "ej-jab-lectura",
        name: "Paso de amenaza y lectura del defensor",
        concepts: ["jab-step", "triple-amenaza"],
        works: ["Paso de amenaza", "Triple amenaza", "Decisión: tiro, salida o pase"],
        short: "Tiro si retrocede, salida si no reacciona",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Usar el paso de amenaza para leer al defensor: si retrocede, tirar; si no reacciona, salir hacia ese lado; si se adelanta, salir hacia el otro.",
        secondary: ["Mantener las tres amenazas", "Decidir rápido después de la amenaza", "Tiro en equilibrio"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón en el ala; defensor a un brazo.",
        development: "El atacante hace un paso de amenaza y lee: si el defensor retrocede, vuelve y tira; si no se mueve, sale por el lado de la amenaza; si se adelanta a tapar, sale hacia el otro lado. Juego hasta el tiro, con un máximo de dos botes.",
        rules: ["Un paso de amenaza como máximo antes de decidir", "Máximo dos botes", "El defensor elige cómo reacciona"],
        cues: ["«¡Retrocede: tirá!»", "«¡No se mueve: salí!»", "«¡Se adelanta: al otro lado!»"],
        errors: ["Hacer varias amenazas sin decidir", "Tirar con el defensor encima", "Salir hacia el lado donde el defensor ya llegó"],
        corrections: ["Una amenaza y decidir", "Tirar solo si el defensor dio espacio", "Mirar dónde quedó el pie adelantado del defensor"],
        questions: ["¿Qué hizo el defensor con tu amenaza?", "¿Qué opción te dio?"],
        variants: ["Desde el centro", "Con un pasador que juega 2 contra 1", "Con finta de tiro en lugar de paso de amenaza"],
        progressions: ["1 contra 1 con un solo bote: ganar con las fintas"],
        regressions: ["El defensor siempre retrocede"],
        evaluation: ["Decisión correcta en 4 de 5", "Tiro equilibrado"],
        board: {
            id: "jab-lectura",
            title: "Paso de amenaza y lectura",
            intro: "El 1 en el ala derecha con X1. La pizarra muestra el defensor que retrocede.",
            spec: T.spec({ o1: O("1", 7.2, 2.8), x1: D("1", 6.2, 3.2) }, [
                { name: "Organización", note: "El 1 con balón en triple amenaza; X1 a un brazo.", ball: "o1" },
                { name: "Amenaza", note: "Paso de amenaza hacia X1.", strokes: [["move", "o1", [6.8, 2.9]]] },
                { name: "X1 retrocede", note: "X1 retrocede para cubrir la penetración.", strokes: [["rotation", "x1", [5.4, 3.4]]] },
                { name: "Vuelta y tiro", note: "El 1 vuelve a la triple amenaza y tira con el espacio ganado.", strokes: [["move", "o1", [7.2, 2.8]], ["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-finta-tiro-salto",
        name: "Finta de tiro: hacer saltar al compañero",
        concepts: ["shot-fake"],
        works: ["Finta de tiro", "Equilibrio", "Salida después de la finta"],
        short: "Fintar como si fuera tiro, sin levantarse",
        cats: ["U13", "U15", "U17", "U19"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Hacer una finta de tiro creíble (balón a la frente, ojos al aro) sin levantar los talones ni estirar las piernas, para salir apenas el defensor salta.",
        secondary: ["Ojos en el aro durante la finta", "Piernas flexionadas", "Bote al costado del defensor que salta"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón a media distancia; compañero delante con los brazos arriba.",
        development: "El atacante finta el tiro. El compañero salta solo si la finta le parece real. Si salta, el atacante sale con un bote a su costado. Si no salta, el atacante repite la finta. Diez repeticiones y cambian.",
        rules: ["Los talones no se levantan en la finta", "El compañero salta solo si se la cree", "Un bote después de la finta"],
        cues: ["«¡Ojos al aro!»", "«¡Talones abajo!»", "«¡Si salta, pasá!»"],
        errors: ["Finta solo con los brazos, sin los ojos", "Levantarse y quedar sin salida", "Finta lenta"],
        corrections: ["Mirar el aro como en el tiro real", "Mantener la flexión de rodillas", "Finta corta y rápida"],
        questions: ["¿Qué hizo creíble tu finta?", "¿Por qué no hay que levantar los talones?"],
        variants: ["Finta y tiro si no salta", "Desde el ala", "Con recepción de un pase antes"],
        progressions: ["Finta cerca del aro ante el taponador", "1 contra 1 con un solo bote: ganar con las fintas"],
        regressions: ["Frente a un cono: solo la posición de la finta"],
        evaluation: ["El compañero salta en 6 de 10 fintas o más", "Sin pasos al salir"],
        board: {
            id: "finta-tiro-salto",
            title: "Finta de tiro",
            intro: "El 1 a media distancia; X1 delante con los brazos arriba.",
            spec: T.spec({ o1: O("1", 6.8, 4.0), x1: D("1", 6.0, 4.4) }, [
                { name: "Organización", note: "El 1 con balón; X1 delante con los brazos arriba.", ball: "o1" },
                { name: "Finta", note: "Balón a la frente y ojos al aro, sin levantar los talones.", texts: [{ x: 7.6, y: 4.0, text: "finta", size: "s", color: ORANGE }] },
                { name: "X1 salta", note: "X1 se la cree y salta.", texts: [{ x: 5.2, y: 4.4, text: "salta", size: "s", color: RED }] },
                { name: "Salida", note: "El 1 sale con un bote al costado de X1.", texts: [], strokes: [["dribble", "o1", [4.6, 3.0], 0.4]] }
            ])
        }
    });

    add({
        id: "ej-finta-cerca-aro",
        name: "Finta cerca del aro ante el taponador",
        concepts: ["shot-fake"],
        works: ["Finta de tiro cerca del aro", "Paciencia", "Finalizar con contacto"],
        short: "Hacer saltar al taponador y subir cuando baja",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Recibir cerca del aro, fintar el tiro para hacer saltar al taponador y subir a finalizar cuando cae.",
        secondary: ["Recibir en un tiempo con el balón arriba", "No bajar el balón en la finta", "Subir buscando el contacto"],
        players: "De 3 a 12: pasador, atacante cerca del aro y taponador",
        organization: "Pasador en el ala. Atacante en el bloque bajo con el taponador al lado.",
        development: "El pasador entra el balón. El atacante recibe, finta el tiro con el balón arriba y sube cuando el taponador baja. Si el taponador no salta, sube directo. Primero el taponador salta siempre; después decide.",
        rules: ["El balón no baja de la altura del mentón", "Sin bote", "Tapón: punto para la defensa"],
        cues: ["«¡Balón arriba!»", "«¡Esperá que baje!»", "«¡Subí fuerte!»"],
        errors: ["Bajar el balón en la finta y perderlo", "Subir mientras el taponador está en el aire", "Finta que no parece tiro"],
        corrections: ["Finta con el balón a la altura de la frente", "Mirar los pies del taponador", "Subir apenas apoya"],
        questions: ["¿Cuándo subís después de la finta?", "¿Qué pasa si bajás el balón?"],
        variants: ["Con contacto del taponador", "Desde el poste medio", "Dos fintas seguidas"],
        progressions: ["Up and under en el poste"],
        regressions: ["El taponador salta siempre y no toca"],
        evaluation: ["Sube con el taponador cayendo en 4 de 5", "Balón arriba durante la finta"],
        board: {
            id: "finta-cerca-aro",
            title: "Finta cerca del aro",
            intro: "El 2 en el ala; el 5 en el bloque bajo derecho con X5 al lado.",
            spec: T.spec({ o2: O("2", 5.8, 1.8), o5: O("5", 2.8, 5.0), x5: D("5", 2.2, 6.0) }, [
                { name: "Organización", note: "El 2 con balón en el ala; el 5 en el bloque con X5.", ball: "o2" },
                { name: "Entrada", note: "El 2 entra el balón; el 5 recibe con el balón arriba.", strokes: [["pass", "o2", "o5"]] },
                { name: "Finta", note: "El 5 finta el tiro; X5 salta.", texts: [{ x: 3.4, y: 4.2, text: "finta", size: "s", color: ORANGE }, { x: 1.6, y: 6.8, text: "salta", size: "s", color: RED }] },
                { name: "Subida", note: "Cuando X5 baja, el 5 sube y termina contra el tablero.", texts: [], strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-fintas-1c1",
        name: "1 contra 1 con un solo bote: ganar con las fintas",
        concepts: ["shot-fake", "jab-step", "triple-amenaza"],
        works: ["Finta de tiro", "Paso de amenaza", "Triple amenaza", "1 contra 1"],
        short: "Sin espacio para botar: hay que ganar con fintas",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 1 contra 1 desde la recepción con un solo bote permitido, crear la ventaja con la finta de tiro o el paso de amenaza.",
        secondary: ["Recibir en triple amenaza", "Elegir la finta según el closeout", "Finalizar con un bote"],
        players: "De 3 a 12: pasador, atacante y defensor",
        organization: "Pasador arriba. Atacante en el ala; su defensor en la zona, para salir al closeout.",
        development: "El pasador pasa; el defensor sale al closeout. El atacante tiene un solo bote: si el defensor llega alto, finta de tiro y bote al costado; si llega bajo, paso de amenaza y tiro o salida. Juego a 5 puntos.",
        rules: ["Un solo bote", "Canasta tras una finta: 2 puntos", "Pasos: posesión perdida"],
        cues: ["«¡Recibí listo!»", "«¡Llega alto: finta!»", "«¡Un bote y arriba!»"],
        errors: ["Gastar el bote sin ventaja", "Fintar con el defensor lejos", "Pasos después de la finta"],
        corrections: ["Fintar primero y botar después", "Tirar si el defensor llega tarde", "Bote antes de levantar el pie de pivote"],
        questions: ["¿Qué finta te funcionó y por qué?", "¿Cómo llegó el defensor?"],
        variants: ["Desde la esquina", "Con un ayudante", "Dos botes"],
        progressions: ["Llevar la lectura al 2 contra 2"],
        regressions: ["El defensor sale siempre alto"],
        evaluation: ["Crea ventaja con una finta en 3 de 5 posesiones", "Sin pasos"],
        board: {
            id: "fintas-1c1",
            title: "1 contra 1 con un bote",
            intro: "El 2 pasa desde arriba; el 1 recibe en el ala derecha y X1 sale al closeout.",
            spec: T.spec({ o2: O("2", 9.0, 7.5), o1: O("1", 6.8, 2.4), x1: D("1", 3.8, 4.8) }, [
                { name: "Organización", note: "El 2 con balón; el 1 en el ala; X1 en la zona.", ball: "o2" },
                { name: "Pase y closeout", note: "El 2 pasa; X1 sale al closeout con la mano arriba.", strokes: [["pass", "o2", "o1"], ["rotation", "x1", [5.9, 2.9]]] },
                { name: "Finta de tiro", note: "X1 llegó alto: el 1 finta y X1 salta.", texts: [{ x: 5.0, y: 2.4, text: "salta", size: "s", color: RED }] },
                { name: "Un bote", note: "Un bote al costado de X1, hacia el centro.", texts: [], strokes: [["dribble", "o1", [4.8, 4.4], -0.5]] },
                { name: "Tiro", note: "Tira de media distancia con el único bote gastado.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-pies",
        area: "juego-pies",
        name: "Juego de pies",
        subtitle: "Ejercicios de paradas, pivotes, salidas y fintas, de lo analítico al 1 contra 1, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
