/*
 * Basket Lab · Biblioteca de ejercicios · Juego en el poste
 *
 * Ejercicios para los conceptos del área «Juego en el poste». Cada ejercicio declara los conceptos
 * que trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta). Las direcciones se nombran respecto de la cancha
 * («hacia la línea de fondo», «hacia el centro») y la mano respecto del defensor («la mano lejos
 * del defensor»), para que valgan desde los dos postes.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15; línea de tiros
 * libres en x = 5,8). En la imagen, y bajo queda a la derecha. El poste bajo derecho está cerca de
 * (2,8; 5,2): la línea de fondo queda hacia x bajo y el centro hacia y = 7,5.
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
    // Sellado y recepción
    // ------------------------------------------------------------------
    add({
        id: "ej-sellar-pareja",
        name: "Sellar y mostrar la mano: recepción con defensor pasivo",
        concepts: ["sellar", "recepcion-poste"],
        works: ["Sellar al defensor", "Recepción en el poste", "Mano objetivo"],
        short: "Ganar la posición con el cuerpo y pedir el balón",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Sellar al defensor con la cadera y el antebrazo, mostrar la mano objetivo lejos de él y recibir con las dos manos y parada en un tiempo.",
        secondary: ["Base ancha y cadera baja", "Mano objetivo del lado contrario al defensor", "Recibir y proteger el balón a la altura del mentón"],
        players: "De 3 a 12: pasador en el ala, pívot y defensor",
        organization: "Pívot en el poste bajo; defensor pasivo a su lado. Pasador en el ala del mismo lado.",
        development: "El defensor se coloca de un lado del pívot (por arriba o por abajo). El pívot lo sella con la cadera, abre el brazo del lado del defensor y muestra la otra mano como objetivo. El pasador entra el balón a esa mano. Cinco recepciones y rotan.",
        rules: ["El defensor no pelea: solo elige el lado", "La mano objetivo va lejos del defensor", "Recepción con parada en un tiempo"],
        cues: ["«¡Sentate en él!»", "«¡Mostrá la mano!»", "«¡Dos manos al mentón!»"],
        errors: ["Pedir con la mano del lado del defensor", "Estar parado alto y perder el contacto", "Recibir con una mano y bajar el balón"],
        corrections: ["Brazo del lado del defensor como barrera, mano objetivo del otro", "Flexionar y abrir la base", "Agarrar fuerte con las dos manos y subir el balón"],
        questions: ["¿Dónde está tu defensor y dónde pedís el balón?", "¿Qué parte del cuerpo hace el sello?"],
        variants: ["Desde el poste medio", "Con pase desde el centro", "Defensor que cambia de lado antes del pase"],
        progressions: ["Sellar contra el defensor que pelea por delante", "2 contra 2 ala-poste: sellar y entrar"],
        regressions: ["Sin defensor: posición de sello y mano objetivo"],
        evaluation: ["Mano objetivo lejos del defensor en 10 de 10", "Recepción sin perder el balón"],
        board: {
            id: "sellar-pareja",
            title: "Sellar y mostrar la mano",
            intro: "El 5 en el poste bajo derecho con X5 del lado de arriba. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.0, 5.0), x5: D("5", 3.3, 5.8), o2: O("2", 5.6, 1.6) }, [
                { name: "Organización", note: "El 5 en el poste bajo; X5 de su lado de arriba (hacia el centro). El 2 con balón en el ala.", ball: "o2" },
                { name: "Sello", note: "El 5 sella a X5 con la cadera y muestra la mano objetivo hacia la línea de fondo.", texts: [{ x: 2.4, y: 4.2, text: "mano", size: "s", color: ORANGE }], strokes: [["move", "o5", [2.9, 4.8]]] },
                { name: "Entrada", note: "El 2 entra el balón a la mano objetivo, lejos de X5.", texts: [], strokes: [["pass", "o2", "o5"]] },
                { name: "Recepción", note: "El 5 recibe con las dos manos y parada en un tiempo, con el balón al mentón.", texts: [{ x: 2.2, y: 4.4, text: "parada", size: "s", color: ORANGE }] }
            ])
        }
    });

    add({
        id: "ej-sellar-lucha",
        name: "Sellar contra el defensor que pelea por delante",
        concepts: ["sellar"],
        works: ["Sellar al defensor", "Lucha por la posición", "Lectura del defensor"],
        short: "Ganar el lado que el defensor deja",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Ganar la posición contra un defensor que intenta ponerse por delante, sellándolo del lado que deja libre.",
        secondary: ["Sentir el lado del defensor", "Pasar el pie por delante del defensor para sellarlo", "Sostener el sello mientras el balón se mueve"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot y defensor en el poste bajo. Pasador que se mueve entre el ala y el centro.",
        development: "El defensor intenta adelantarse por arriba o por abajo. El pívot pelea con el cuerpo, sin empujar con las manos, y sella del lado que deja libre. El pasador cambia de lugar para buscar la línea de pase. Diez segundos por posesión: punto si el pívot recibe.",
        rules: ["Sin empujar con las manos ni enganchar", "Diez segundos para recibir", "El pasador se puede mover"],
        cues: ["«¡Pie por delante!»", "«¡Sentilo!»", "«¡Sostené!»"],
        errors: ["Pelear con las manos (falta)", "Quedarse quieto mientras el balón se mueve", "Perder el contacto y dejar pasar al defensor"],
        corrections: ["Usar la cadera y el antebrazo, no las manos", "Ajustar el sello cada vez que el balón cambia de lugar", "Base ancha y contacto constante"],
        questions: ["¿De qué lado te dejó el defensor?", "¿Qué hiciste cuando el balón se movió?"],
        variants: ["Defensor que puede ponerse por delante del todo", "Con un ayudante en el lado débil", "Desde el poste medio"],
        progressions: ["2 contra 2 ala-poste: sellar y entrar"],
        regressions: ["El defensor elige un lado y no lo cambia"],
        evaluation: ["Recibe en 3 de 5 posesiones", "Sin faltas de ataque"],
        board: {
            id: "sellar-lucha",
            title: "Sellar contra el defensor que pelea",
            intro: "El 5 y X5 en el poste bajo derecho. El 2 se mueve para pasar.",
            spec: T.spec({ o5: O("5", 3.0, 5.2), x5: D("5", 2.6, 4.8), o2: O("2", 5.6, 1.6) }, [
                { name: "Organización", note: "X5 intenta adelantarse por abajo (hacia la línea de fondo). El 2 con balón en el ala.", ball: "o2" },
                { name: "El pasador se mueve", note: "El 2 sube hacia el centro para cambiar la línea de pase.", strokes: [["dribble", "o2", [7.2, 4.2]]] },
                { name: "Sello del otro lado", note: "X5 quedó abajo: el 5 pasa el pie por delante y lo sella hacia la línea de fondo, pidiendo arriba.", strokes: [["move", "o5", [3.2, 5.0]], ["rotation", "x5", [2.6, 4.9]]] },
                { name: "Entrada", note: "El 2 entra el balón del lado libre.", strokes: [["pass", "o2", "o5"]] }
            ])
        }
    });

    add({
        id: "ej-sellar-2c2",
        name: "2 contra 2 ala-poste: sellar y entrar",
        concepts: ["sellar", "recepcion-poste"],
        works: ["Sellar al defensor", "Recepción en el poste", "Pase al poste"],
        short: "El poste sella, el exterior lee y entra",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Coordinar al exterior y al pívot para entrar el balón: el pívot sella, el exterior mejora el ángulo con un bote y entra cuando hay línea.",
        secondary: ["Bote para mejorar el ángulo de pase", "Pase picado o bombeado según el defensor", "Juego después de la entrada (2 contra 2)"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Exterior en el ala con su defensor. Pívot en el poste bajo con el suyo.",
        development: "Juego 2 contra 2 en un lado de la cancha. La entrada al poste vale un punto; la canasta, dos. El pívot sella y el exterior busca el ángulo. Después de la entrada se juega libre: el exterior puede cortar o abrirse.",
        rules: ["Entrada al poste: 1 punto", "Canasta: 2 puntos", "Máximo tres segundos de sello en la zona"],
        cues: ["«¡Sellá y pedí!»", "«¡Mejorá el ángulo!»", "«¡Después de entrar, movete!»"],
        errors: ["Exterior que pasa sin línea y pierde el balón", "Pívot que sella lejos del aro", "Exterior quieto después de entrar"],
        corrections: ["Un bote hacia el centro o hacia la esquina para abrir la línea", "Sellar cerca del bloque", "Cortar o reubicarse después del pase"],
        questions: ["¿Qué hizo el defensor del poste?", "¿Desde dónde abriste la línea de pase?"],
        variants: ["Con un tercer atacante arriba", "Defensa que puede doblar al poste", "Desde el lado izquierdo"],
        progressions: ["1 contra 1 en el poste: primer movimiento y contramovimiento"],
        regressions: ["Defensor del exterior pasivo"],
        evaluation: ["Entradas sin pérdida en 3 de 5", "Juego después de la entrada"],
        board: {
            id: "sellar-2c2",
            title: "2 contra 2 ala-poste",
            intro: "El 2 en el ala derecha con X2; el 5 en el poste bajo con X5 de su lado de arriba.",
            spec: T.spec({ o2: O("2", 6.2, 1.8), x2: D("2", 5.4, 2.4), o5: O("5", 3.0, 5.0), x5: D("5", 3.4, 5.7) }, [
                { name: "Organización", note: "El 2 con balón y X2. El 5 en el poste con X5 de su lado de arriba.", ball: "o2" },
                { name: "Sello", note: "El 5 sella a X5 y pide hacia la línea de fondo.", strokes: [["move", "o5", [2.9, 4.7]]] },
                { name: "Mejorar el ángulo", note: "El 2 da un bote hacia la esquina para abrir la línea de pase.", strokes: [["dribble", "o2", [4.6, 1.0]], ["rotation", "x2", [4.2, 1.8]]] },
                { name: "Entrada", note: "Pase picado al 5, lejos de X5.", strokes: [["pass", "o2", "o5"]] },
                { name: "Juego después", note: "El 2 corta por arriba mientras el 5 lee a X5.", strokes: [["cut", "o2", [3.6, 4.0], -0.6]] }
            ])
        }
    });

    add({
        id: "ej-recepcion-sentir",
        name: "Recibir, sentir y elegir el lado",
        concepts: ["recepcion-poste", "drop-step"],
        works: ["Recepción en el poste", "Lectura del defensor por el contacto", "Drop step"],
        short: "Saber dónde está el defensor sin mirarlo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Recibir de espaldas, sentir con la cadera de qué lado está el defensor y atacar el lado contrario.",
        secondary: ["Recepción con parada en un tiempo para poder elegir el pie", "Balón protegido al mentón", "Primer movimiento hacia el lado libre"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot de espaldas en el poste bajo. Defensor detrás, que elige cargarse hacia arriba o hacia abajo.",
        development: "El pívot recibe y, sin girar la cabeza, siente al defensor. Si está cargado hacia el centro, drop step hacia la línea de fondo; si está cargado hacia la línea de fondo, giro hacia el centro. Al principio el defensor exagera el lado; después lo esconde.",
        rules: ["No se mira al defensor: se lo siente", "Un movimiento y finalización", "El defensor no salta a tapar en la primera fase"],
        cues: ["«¡Sentilo!»", "«¡Al lado libre!»", "«¡Balón arriba!»"],
        errors: ["Girar la cabeza para ver al defensor", "Atacar hacia el lado del defensor", "Bajar el balón al recibir"],
        corrections: ["Apoyar la cadera y sentir dónde empuja", "Pensar «me empuja de acá, voy para allá»", "Codos afuera y balón al mentón"],
        questions: ["¿Cómo supiste de qué lado estaba?", "¿Qué movimiento te dio cada lado?"],
        variants: ["Desde el poste medio", "Con un ayudante", "Pase desde el centro"],
        progressions: ["Drop step o gancho según el defensor"],
        regressions: ["El defensor dice el lado en voz alta"],
        evaluation: ["Ataca el lado libre en 8 de 10", "No mira al defensor"],
        board: {
            id: "recepcion-sentir",
            title: "Recibir, sentir y elegir",
            intro: "El 5 de espaldas en el poste bajo derecho; X5 cargado hacia el centro. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.0, 5.0), x5: D("5", 2.6, 5.7), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "X5 detrás del 5, cargado hacia el centro.", ball: "o2" },
                { name: "Recepción", note: "El 5 recibe con parada en un tiempo y siente a X5 del lado del centro.", strokes: [["pass", "o2", "o5"]] },
                { name: "Drop step", note: "Ataca el lado libre: paso de caída hacia la línea de fondo, por detrás de X5.", strokes: [["move", "o5", [2.0, 4.8]]] },
                { name: "Finalización", note: "Termina con potencia contra el tablero.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Drop step y gancho
    // ------------------------------------------------------------------
    add({
        id: "ej-drop-step-fondo",
        name: "Drop step hacia la línea de fondo",
        concepts: ["drop-step"],
        works: ["Drop step", "Pivote reverso en el poste", "Finalización con potencia"],
        short: "Paso de caída y un bote fuerte al aro",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja; un cono como defensor",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Desde la recepción de espaldas, dar un paso de caída con el pie de la línea de fondo, sellar con el cuerpo y terminar con un bote y subida a dos pies.",
        secondary: ["Pie de la línea de fondo como primer paso", "Bote fuerte entre las piernas", "Subida a dos pies con el balón protegido"],
        players: "De 2 a 12, en parejas (pasador y pívot)",
        organization: "Pívot de espaldas en el poste bajo, con un cono detrás del lado del centro. Pasador en el ala.",
        development: "El pívot recibe, da el paso de caída con el pie de la línea de fondo por detrás del cono, bota una vez con fuerza, frena a dos pies y sube. Diez en cada poste.",
        rules: ["Un solo bote", "El primer paso es con el pie de la línea de fondo", "Subida a dos pies"],
        cues: ["«¡Paso y sellá!»", "«¡Bote fuerte!»", "«¡Arriba a dos pies!»"],
        errors: ["Paso corto que no gana la posición", "Bote alto y lejos del cuerpo", "Subir con un pie y desequilibrado"],
        corrections: ["Paso largo, como para sentarse detrás del defensor", "Bote bajo entre los pies", "Parada en un tiempo antes de subir"],
        questions: ["¿Qué pie das primero y por qué?", "¿Dónde queda el defensor después del paso?"],
        variants: ["Sin bote si el paso deja cerca del aro", "Desde el poste medio", "Terminando con la mano lejos del cono"],
        progressions: ["Drop step o gancho según el defensor"],
        regressions: ["Sin balón: solo el paso de caída"],
        evaluation: ["Primer paso con el pie correcto en 10 de 10", "7 de 10 encestes"],
        board: {
            id: "drop-step-fondo",
            title: "Drop step hacia la línea de fondo",
            intro: "El 5 de espaldas en el poste bajo derecho; el cono detrás del lado del centro. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.2, 5.0), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "El 5 de espaldas; el cono hace de defensor del lado del centro.", ball: "o2" },
                { name: "Recepción", note: "El 5 recibe con las dos manos.", strokes: [["pass", "o2", "o5"]] },
                { name: "Paso de caída", note: "Paso largo con el pie de la línea de fondo, por detrás del cono, sellándolo.", strokes: [["move", "o5", [2.3, 4.9]]] },
                { name: "Bote y subida", note: "Un bote fuerte, frena a dos pies y termina contra el tablero.", strokes: [["dribble", "o5", [2.0, 5.6]], ["shot", "o5", HOOP]] }
            ], { cones: [[2.6, 5.7]] })
        }
    });

    add({
        id: "ej-drop-gancho-lectura",
        name: "Drop step o gancho según el defensor",
        concepts: ["drop-step", "hook-shot"],
        works: ["Drop step", "Gancho", "Lectura del defensor en el poste"],
        short: "Atacar el lado que el defensor no cubre",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Elegir entre el drop step hacia la línea de fondo y el gancho hacia el centro según de qué lado defiende el rival.",
        secondary: ["Sentir al defensor en la recepción", "Gancho con el hombro entre el defensor y el balón", "Drop step con sello"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot y defensor en el poste bajo. Pasador en el ala.",
        development: "El defensor elige de qué lado cargarse. Si se carga hacia el centro, el pívot hace drop step a la línea de fondo. Si se carga hacia la línea de fondo, el pívot gira hacia el centro con un bote y tira el gancho. Juego hasta canasta o tapón.",
        rules: ["Máximo un bote", "El defensor elige el lado", "Tapón: punto para la defensa"],
        cues: ["«¡Arriba: drop step!»", "«¡Abajo: gancho al centro!»", "«¡Hombro al defensor!»"],
        errors: ["Gancho de frente al aro, sin proteger", "Drop step hacia el lado del defensor", "Bote que se escapa en la zona"],
        corrections: ["Hombro y codo libre entre el defensor y el balón", "Sentir antes de mover el pie", "Bote corto, pegado al cuerpo"],
        questions: ["¿Qué lado te dio el defensor?", "¿Por qué el gancho se tira de costado?"],
        variants: ["Defensor que puede cambiar de lado en la recepción", "Con ayuda desde el lado débil", "Desde el poste izquierdo"],
        progressions: ["Giro en el poste contra el defensor que empuja"],
        regressions: ["El defensor muestra el lado claramente"],
        evaluation: ["Elige el lado libre en 4 de 5", "Gancho de costado al aro"],
        board: {
            id: "drop-gancho-lectura",
            title: "Drop step o gancho",
            intro: "El 5 en el poste bajo derecho; X5 cargado hacia la línea de fondo. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.2, 5.2), x5: D("5", 2.6, 4.6), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "X5 cargado hacia la línea de fondo.", ball: "o2" },
                { name: "Recepción", note: "El 5 recibe y siente a X5 del lado de la línea de fondo.", strokes: [["pass", "o2", "o5"]] },
                { name: "Giro al centro", note: "Un bote hacia el centro de la zona, con el hombro entre X5 y el balón.", strokes: [["dribble", "o5", [3.0, 6.6]], ["rotation", "x5", [2.6, 5.6]]] },
                { name: "Gancho", note: "Tira el gancho de costado al aro, con la mano lejos de X5. Si X5 se cargaba hacia el centro, era drop step a la línea de fondo.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-gancho-continuo",
        name: "Ganchos continuos a los dos lados del aro",
        concepts: ["hook-shot"],
        works: ["Gancho", "Uso de las dos manos", "Juego de pies debajo del aro"],
        short: "Repetir el gancho con las dos manos",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [4, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Automatizar el gancho corto con las dos manos: paso de costado, balón por encima de la cabeza con el brazo extendido y suelta suave.",
        secondary: ["Hombro hacia el aro, no el pecho", "Codo libre protegiendo", "Recuperar el balón sin que pique"],
        players: "De 1 a 12, uno o dos por aro",
        organization: "Un jugador por aro, al costado del tablero, con balón.",
        development: "Gancho desde un costado del aro; toma el balón antes de que pique, da un paso al otro costado y tira el gancho con la otra mano. Series de 30 segundos contando encestes.",
        rules: ["El balón no toca el piso", "Se alterna mano en cada tiro", "Brazo extendido en la suelta"],
        cues: ["«¡Hombro al aro!»", "«¡Brazo largo!»", "«¡Suave!»"],
        errors: ["Tirar de frente, como una bandeja", "Brazo flexionado que acorta el tiro", "Usar siempre la misma mano"],
        corrections: ["Pararse de costado al aro", "Subir el balón por encima de la cabeza", "Decir la mano en voz alta antes de tirar"],
        questions: ["¿Por qué el gancho es difícil de tapar?", "¿Con qué mano te cuesta más?"],
        variants: ["Desde un paso más lejos", "Gancho con salto a dos pies", "Contra reloj por parejas"],
        progressions: ["Gancho hacia el centro por encima del escudo"],
        regressions: ["Sin salto, solo el paso y la suelta"],
        evaluation: ["12 encestes en 30 segundos", "Las dos manos en cada serie"],
        board: {
            id: "gancho-continuo",
            title: "Ganchos continuos",
            intro: "Un jugador al costado derecho del aro, con balón.",
            spec: T.spec({ o5: O("5", 2.4, 5.8) }, [
                { name: "Organización", note: "El 5 al costado derecho del aro, de costado al tablero.", ball: "o5" },
                { name: "Gancho", note: "Gancho con la mano de afuera (la más lejos del aro), hombro hacia el aro.", strokes: [["shot", "o5", HOOP]] },
                { name: "Paso al otro lado", note: "Toma el balón sin que pique y da un paso al otro costado.", ball: "o5", strokes: [["move", "o5", [2.4, 9.2], 0.6]] },
                { name: "Gancho con la otra mano", note: "Mismo gesto con la otra mano.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-gancho-escudo",
        name: "Gancho hacia el centro por encima del escudo",
        concepts: ["hook-shot"],
        works: ["Gancho", "Giro hacia el centro", "Finalizar con contacto"],
        short: "Bote al centro, hombro adelante y gancho",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto",
        etapa: "desarrollo", tipo: "restricciones",
        objective: "Desde el poste bajo, atacar el centro de la zona con un bote y tirar el gancho por encima del escudo, aguantando el contacto.",
        secondary: ["Bote corto hacia el centro", "Hombro y antebrazo que protegen", "Suelta alta, lejos del escudo"],
        players: "De 2 a 12: entrenador con escudo y pívots",
        organization: "Pívot de espaldas en el poste bajo, con balón. El entrenador con el escudo a su lado del centro.",
        development: "El pívot bota una vez hacia el centro; el entrenador lo acompaña con el escudo y lo toca en el hombro. El pívot aguanta el contacto y tira el gancho con la mano lejos del escudo. Diez por poste.",
        rules: ["Un bote", "El contacto es en el hombro y con el escudo", "La suelta es con la mano lejos del escudo"],
        cues: ["«¡Hombro adelante!»", "«¡Aguantá!»", "«¡Arriba y suave!»"],
        errors: ["Alejarse del contacto y perder la línea", "Gancho con la mano cercana al escudo", "Bote largo que se escapa"],
        corrections: ["Ofrecer el hombro y mantener el camino", "Pasar el balón al otro lado en la recogida", "Bote corto entre los pies"],
        questions: ["¿Qué mano usaste y por qué?", "¿Qué hace tu brazo libre?"],
        variants: ["Desde el poste izquierdo", "Contacto más fuerte", "Gancho sin bote, girando sobre el pie"],
        progressions: ["Drop step o gancho según el defensor"],
        regressions: ["Sin contacto: el escudo solo levantado"],
        evaluation: ["Termina con contacto en 8 de 10", "6 de 10 encestes"],
        board: {
            id: "gancho-escudo",
            title: "Gancho por encima del escudo",
            intro: "El 5 de espaldas en el poste bajo derecho; el entrenador con el escudo del lado del centro.",
            spec: T.spec({ o5: O("5", 3.2, 5.0), e: E(3.2, 6.0) }, [
                { name: "Organización", note: "El 5 con balón de espaldas; el entrenador a su lado del centro.", ball: "o5" },
                { name: "Bote al centro", note: "Un bote corto hacia el centro de la zona.", strokes: [["dribble", "o5", [3.0, 6.4]], ["move", "e", [2.8, 7.2]]] },
                { name: "Contacto", note: "El entrenador lo toca con el escudo en el hombro; el 5 aguanta.", texts: [{ x: 2.4, y: 8.8, text: "contacto", size: "s", color: RED }] },
                { name: "Gancho", note: "Gancho con la mano lejos del escudo, de costado al aro.", texts: [], strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Giro, up and under y dream shake
    // ------------------------------------------------------------------
    add({
        id: "ej-giro-poste-cono",
        name: "Giro en el poste alrededor del cono",
        concepts: ["spin-poste"],
        works: ["Giro en el poste", "Pivote reverso", "Bote protegido"],
        short: "Fintar un lado y girar hacia el otro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por poste",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Aprender el giro en el poste: amagar con el hombro hacia un lado y girar de espaldas sobre el pie contrario para salir por el otro lado del cono.",
        secondary: ["Amague creíble con el hombro", "Giro rápido sobre la punta del pie", "Bote y finalización cerca del aro"],
        players: "De 1 a 12, de a uno por poste",
        organization: "Jugador de espaldas en el poste bajo, con balón; un cono detrás, como defensor.",
        development: "El jugador amaga con el hombro hacia el centro, gira de espaldas hacia la línea de fondo pasando el cono, bota una vez y termina. Después amaga hacia la línea de fondo y gira hacia el centro. Cinco de cada uno por poste.",
        rules: ["El amague va primero", "Giro de espaldas, sin arrastrar el pie de pivote", "Un bote"],
        cues: ["«¡Vendé el hombro!»", "«¡Girá rápido!»", "«¡Pegado al cono!»"],
        errors: ["Girar sin amagar", "Giro abierto que se aleja del aro", "Bote antes de terminar el giro (pasos)"],
        corrections: ["Amague con hombro y cabeza", "Girar cerca del cono, rozándolo", "Soltar el bote al terminar el giro, antes de levantar el pie"],
        questions: ["¿Para qué sirve el amague antes del giro?", "¿Hacia qué lado te sale mejor?"],
        variants: ["Sin bote, girando a la parada", "Desde el poste medio", "Terminando con gancho"],
        progressions: ["Giro en el poste contra el defensor que empuja"],
        regressions: ["Sin balón: amague y giro"],
        evaluation: ["Giro sin pasos en 10 de 10", "Pasa pegado al cono"],
        board: {
            id: "giro-poste-cono",
            title: "Giro en el poste",
            intro: "El 5 de espaldas en el poste bajo derecho, con el cono detrás.",
            spec: T.spec({ o5: O("5", 3.4, 5.2) }, [
                { name: "Organización", note: "El 5 con balón de espaldas; el cono hace de defensor.", ball: "o5" },
                { name: "Amague", note: "Amaga con el hombro hacia el centro.", texts: [{ x: 3.6, y: 6.4, text: "amague", size: "s", color: ORANGE }] },
                { name: "Giro", note: "Gira de espaldas hacia la línea de fondo, pasando pegado al cono.", texts: [], strokes: [["move", "o5", [2.4, 4.4], 0.5]] },
                { name: "Bote y finalización", note: "Un bote y termina contra el tablero.", strokes: [["dribble", "o5", [2.0, 5.4]], ["shot", "o5", HOOP]] }
            ], { cones: [[2.8, 5.4]] })
        }
    });

    add({
        id: "ej-giro-poste-empuja",
        name: "Giro en el poste contra el defensor que empuja",
        concepts: ["spin-poste", "drop-step"],
        works: ["Giro en el poste", "Drop step", "Usar el empuje del defensor"],
        short: "Si empuja, girá; si cede, sellá",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Usar la fuerza del defensor: si empuja fuerte desde un lado, girar hacia el otro; si no empuja, ganar con drop step.",
        secondary: ["Sentir la fuerza del empuje", "Girar en el momento en que el defensor carga", "Finalizar antes de que recupere"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot y defensor en el poste bajo. Pasador en el ala.",
        development: "El pívot recibe y bota una vez hacia el centro. El defensor empuja para frenarlo. Cuando el pívot siente el empuje, gira hacia la línea de fondo y termina. Si el defensor no empuja, el pívot sigue con un drop step o un gancho.",
        rules: ["Máximo dos botes", "El defensor elige si empuja", "Tapón: punto para la defensa"],
        cues: ["«¡Sentí la carga!»", "«¡Si empuja, girá!»", "«¡Terminá rápido!»"],
        errors: ["Girar antes de que el defensor cargue", "Pelear contra el empuje en vez de usarlo", "Giro lejos del aro"],
        corrections: ["Esperar a sentir el peso del defensor", "Dejar que el empuje te ayude a girar", "Girar rozando al defensor"],
        questions: ["¿Cuándo empujó el defensor?", "¿Qué hiciste cuando no empujó?"],
        variants: ["Defensor que puede anticipar el giro", "Con ayuda del lado débil", "Desde el poste medio"],
        progressions: ["1 contra 1 en el poste: primer movimiento y contramovimiento"],
        regressions: ["El defensor empuja siempre y no salta"],
        evaluation: ["Gira solo cuando el defensor carga, en 4 de 5", "Sin pasos"],
        board: {
            id: "giro-poste-empuja",
            title: "Giro contra el defensor que empuja",
            intro: "El 5 en el poste bajo derecho con X5 detrás. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.2, 5.0), x5: D("5", 2.6, 5.4), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "El 5 de espaldas con X5 detrás. El 2 con balón en el ala.", ball: "o2" },
                { name: "Recepción", note: "El 5 recibe de espaldas.", strokes: [["pass", "o2", "o5"]] },
                { name: "X5 empuja", note: "El 5 bota hacia el centro y X5 se carga para frenarlo.", strokes: [["dribble", "o5", [3.2, 6.2]], ["rotation", "x5", [2.6, 6.4]]] },
                { name: "Giro", note: "El 5 usa el empuje y gira de espaldas hacia la línea de fondo.", strokes: [["move", "o5", [2.2, 5.0], 0.6]] },
                { name: "Finalización", note: "Termina antes de que X5 recupere. Si X5 no empujaba, seguía al centro o hacía drop step.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-up-under-pasos",
        name: "Up and under: finta y paso cruzado",
        concepts: ["up-under"],
        works: ["Up and under", "Finta de tiro", "Paso cruzado sin pasos"],
        short: "Fintar el tiro y pasar por debajo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Después de girar de cara al aro, fintar el tiro y pasar con el pie libre cruzando por delante del cono, sin levantar el pie de pivote, para terminar cerca del aro.",
        secondary: ["Finta de tiro creíble", "Paso cruzado largo y bajo", "Terminar antes de levantar el pie de pivote"],
        players: "De 1 a 12, de a uno por poste",
        organization: "Jugador con balón en el poste medio, de cara al aro; un cono delante, como defensor.",
        development: "Finta de tiro; paso cruzado con el pie libre por al lado del cono, llevando el balón al otro lado; termina con bandeja sin botar. Diez hacia cada lado.",
        rules: ["La finta va primero", "Sin bote: se termina en el paso", "El pie de pivote se levanta solo al saltar a tirar"],
        cues: ["«¡Vendé el tiro!»", "«¡Cruzá bajo!»", "«¡Terminá!»"],
        errors: ["Levantar el pie de pivote antes de soltar (pasos)", "Paso corto que choca con el cono", "Balón expuesto al cruzar"],
        corrections: ["Saltar desde el pie de pivote para tirar, no caminar", "Paso largo y bajo", "Llevar el balón pegado al cuerpo del lado del paso"],
        questions: ["¿Cuándo podés levantar el pie de pivote?", "¿Qué tiene que pasar con el defensor para que funcione?"],
        variants: ["Con bote después del paso", "Desde el poste bajo", "Hacia el lado de la mano débil"],
        progressions: ["Up and under contra el defensor que salta"],
        regressions: ["Sin balón: finta y paso"],
        evaluation: ["Sin pasos en 10 de 10", "6 de 10 encestes"],
        board: {
            id: "up-under-pasos",
            title: "Up and under",
            intro: "El 4 en el poste medio derecho, de cara al aro; el cono delante.",
            spec: T.spec({ o4: O("4", 4.4, 4.4) }, [
                { name: "Organización", note: "El 4 con balón de cara al aro; el cono hace de defensor.", ball: "o4" },
                { name: "Finta de tiro", note: "Balón arriba y ojos al aro.", texts: [{ x: 5.2, y: 4.4, text: "finta", size: "s", color: ORANGE }] },
                { name: "Paso cruzado", note: "El pie libre cruza por al lado del cono, con el balón llevado a ese lado.", texts: [], strokes: [["move", "o4", [3.0, 5.6], -0.4]] },
                { name: "Bandeja", note: "Termina sin botar, antes de levantar el pie de pivote.", strokes: [["shot", "o4", HOOP]] }
            ], { cones: [[3.6, 4.8]] })
        }
    });

    add({
        id: "ej-up-under-salta",
        name: "Up and under contra el defensor que salta",
        concepts: ["up-under"],
        works: ["Up and under", "Finta de tiro", "Lectura del defensor"],
        short: "Si salta a la finta, pasá por debajo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Hacer saltar al defensor con la finta de tiro y terminar con el paso cruzado mientras está en el aire.",
        secondary: ["Esperar a que el defensor despegue", "Paso cruzado hacia el lado libre", "Si no salta, tirar"],
        players: "De 3 a 12: pasador, atacante y defensor",
        organization: "Atacante en el poste medio con su defensor. Pasador en el ala.",
        development: "El atacante recibe, gira de cara al aro y finta el tiro. Si el defensor salta, up and under. Si no salta, tira. Primero el defensor salta siempre; después decide.",
        rules: ["Sin bote", "El defensor elige si salta", "Pasos: posesión perdida"],
        cues: ["«¡Finta y mirá!»", "«¡Salta: por debajo!»", "«¡No salta: tirá!»"],
        errors: ["Pasar por debajo antes de que el defensor salte", "Chocar con el defensor que cae", "Dar un paso de más"],
        corrections: ["Mirar los pies del defensor", "Paso hacia el costado, no hacia él", "Un paso y arriba"],
        questions: ["¿Cómo supiste que había saltado?", "¿Qué hacés si no salta?"],
        variants: ["Desde el poste bajo", "Con ayuda del lado débil", "Dos fintas antes del paso"],
        progressions: ["1 contra 1 en el poste: primer movimiento y contramovimiento"],
        regressions: ["El defensor salta siempre"],
        evaluation: ["Up and under solo cuando salta, en 4 de 5", "Sin pasos"],
        board: {
            id: "up-under-salta",
            title: "Up and under contra el defensor que salta",
            intro: "El 4 en el poste medio derecho con X4. El 2 pasa desde el ala.",
            spec: T.spec({ o4: O("4", 4.4, 4.4), x4: D("4", 3.6, 4.9), o2: O("2", 6.2, 1.6) }, [
                { name: "Organización", note: "El 4 en el poste medio con X4; el 2 con balón en el ala.", ball: "o2" },
                { name: "Recepción", note: "El 4 recibe y gira de cara al aro.", strokes: [["pass", "o2", "o4"]] },
                { name: "Finta", note: "Finta de tiro: X4 salta.", texts: [{ x: 5.2, y: 4.2, text: "finta", size: "s", color: ORANGE }, { x: 3.0, y: 4.6, text: "salta", size: "s", color: RED }] },
                { name: "Up and under", note: "Paso cruzado hacia el centro, por al lado de X4 en el aire.", texts: [], strokes: [["move", "o4", [3.0, 6.2], -0.4]] },
                { name: "Finalización", note: "Termina antes de que X4 caiga.", strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-dream-shake-cadena",
        name: "Cadena de movimientos: drop step, giro y up and under",
        concepts: ["dream-shake", "up-under", "spin-poste"],
        works: ["Dream shake", "Up and under", "Giro en el poste", "Encadenar fintas"],
        short: "Encadenar fintas y giros sin perder el pie de pivote",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por poste",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Encadenar varios movimientos de poste (amague de drop step, giro hacia el otro lado, finta de tiro y paso cruzado) en una sola secuencia, sin cometer pasos.",
        secondary: ["Cada finta tiene que parecer real", "Un solo bote en toda la secuencia", "Pie de pivote controlado en cada paso"],
        players: "De 1 a 12, de a uno por poste",
        organization: "Jugador de espaldas en el poste bajo, con balón; cono detrás como defensor.",
        development: "Secuencia: amague de drop step hacia la línea de fondo, un bote y giro hacia el centro, finta de tiro de cara al aro, paso cruzado (up and under) y finalización. Primero lento, contando cada parte; después en velocidad.",
        rules: ["Un solo bote", "Cada finta con los ojos y el balón", "Sin pasos"],
        cues: ["«¡Amagá, girá, fintá, cruzá!»", "«¡Despacio y limpio!»", "«¡Ahora rápido!»"],
        errors: ["Fintas apuradas que no engañan", "Pasos al encadenar", "Perder el balón en el giro"],
        corrections: ["Una pausa corta en cada finta", "Ensayar la secuencia de pies sin balón", "Balón al mentón en cada giro"],
        questions: ["¿Qué parte de la secuencia te cuesta más?", "¿En qué momento podrías cortar la secuencia y tirar?"],
        variants: ["Secuencia hacia el otro lado", "Terminar con gancho en lugar de bandeja", "Con el entrenador indicando dónde cortar la secuencia"],
        progressions: ["Primer movimiento y contramovimiento"],
        regressions: ["Solo dos movimientos: giro y finta"],
        evaluation: ["Secuencia sin pasos en 8 de 10", "Fintas creíbles"],
        board: {
            id: "dream-shake-cadena",
            title: "Cadena de movimientos de poste",
            intro: "El 5 de espaldas en el poste bajo derecho, con el cono detrás.",
            spec: T.spec({ o5: O("5", 3.4, 5.0) }, [
                { name: "Organización", note: "El 5 con balón de espaldas; el cono hace de defensor.", ball: "o5" },
                { name: "Amague de drop step", note: "Amaga el paso de caída hacia la línea de fondo.", texts: [{ x: 3.4, y: 3.8, text: "amague", size: "s", color: ORANGE }] },
                { name: "Bote y giro al centro", note: "Un bote y giro hacia el centro de la zona, de cara al aro.", texts: [], strokes: [["dribble", "o5", [3.6, 6.6], 0.4]] },
                { name: "Finta de tiro", note: "Finta de tiro con los ojos en el aro.", texts: [{ x: 4.4, y: 6.8, text: "finta", size: "s", color: ORANGE }] },
                { name: "Up and under", note: "Paso cruzado hacia el aro, sin levantar el pie de pivote antes de soltar.", texts: [], strokes: [["move", "o5", [2.4, 7.4]]] },
                { name: "Finalización", note: "Termina contra el tablero.", strokes: [["shot", "o5", HOOP]] }
            ], { cones: [[2.8, 5.6]] })
        }
    });

    add({
        id: "ej-dream-shake-contra",
        name: "Primer movimiento y contramovimiento",
        concepts: ["dream-shake", "drop-step"],
        works: ["Dream shake", "Drop step", "Contramovimiento"],
        short: "Si el defensor corta el primer movimiento, salí por el otro lado",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Atacar con un primer movimiento y, si el defensor lo corta, encadenar el contramovimiento hacia el lado que deja libre.",
        secondary: ["Primer movimiento con intención real", "Leer cuándo el defensor lo cortó", "Contramovimiento sin pasos"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot y defensor en el poste bajo. Pasador en el ala.",
        development: "El pívot recibe y ataca con drop step hacia la línea de fondo. El defensor puede cortarlo. Si lo corta, el pívot gira hacia el centro y sigue con finta y up and under o gancho. Si no lo corta, termina con el drop step.",
        rules: ["Máximo un bote", "El defensor decide si corta el primer movimiento", "Tapón: punto para la defensa"],
        cues: ["«¡Primero en serio!»", "«¡Si te corta, volvé!»", "«¡Terminá!»"],
        errors: ["Primer movimiento sin intención", "Insistir contra el defensor que ya cortó", "Pasos en el contramovimiento"],
        corrections: ["Primer paso largo, como para terminar", "Sentir el cuerpo del defensor delante", "Pivotar sobre el pie que quedó fijo"],
        questions: ["¿Cuándo supiste que el defensor te había cortado?", "¿Qué te dejó libre?"],
        variants: ["Primer movimiento hacia el centro", "Con ayuda del lado débil", "Dos botes"],
        progressions: ["1 contra 1 en el poste: primer movimiento y contramovimiento"],
        regressions: ["El defensor corta siempre el primer movimiento"],
        evaluation: ["Cambia de lado solo cuando lo cortan, en 4 de 5", "Sin pasos"],
        board: {
            id: "dream-shake-contra",
            title: "Primer movimiento y contramovimiento",
            intro: "El 5 en el poste bajo derecho con X5. El 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 3.2, 5.0), x5: D("5", 2.6, 5.6), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "El 5 de espaldas con X5; el 2 con balón en el ala.", ball: "o2" },
                { name: "Recepción", note: "El 5 recibe.", strokes: [["pass", "o2", "o5"]] },
                { name: "Primer movimiento", note: "Drop step hacia la línea de fondo; X5 se cruza y lo corta.", strokes: [["move", "o5", [2.5, 4.6]], ["rotation", "x5", [2.0, 4.8]]] },
                { name: "Contramovimiento", note: "El 5 gira hacia el centro con un bote, de cara al aro.", strokes: [["dribble", "o5", [3.2, 6.6], 0.5]] },
                { name: "Finalización", note: "Gancho o finta y up and under antes de que X5 recupere.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-1c1-poste-lectura",
        name: "1 contra 1 en el poste: primer movimiento y contramovimiento",
        concepts: ["dream-shake", "spin-poste", "up-under", "hook-shot"],
        works: ["Juego de poste completo", "Lectura del defensor", "Contramovimientos"],
        short: "Resolver de espaldas como en el partido",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 1 contra 1 real en el poste, elegir el movimiento según el defensor y encadenar el contramovimiento cuando lo cortan.",
        secondary: ["Sellar y recibir", "Primer movimiento con intención", "Contramovimiento o pase de vuelta"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot y defensor en el poste bajo. Pasador en el ala, que puede recibir de vuelta.",
        development: "El pívot sella y recibe. Juega 1 contra 1 con un máximo de dos botes. Si queda trabado, puede devolver al pasador y volver a sellar. Canasta con contramovimiento: 2 puntos; otras: 1. Juego a 5.",
        rules: ["Máximo dos botes por recepción", "Canasta tras contramovimiento: 2 puntos", "Rebote ofensivo vivo"],
        cues: ["«¡Sellá y pedí!»", "«¡Leé al defensor!»", "«¡Si no hay, devolvé!»"],
        errors: ["Botar sin intención y perder la posición", "Forzar contra el defensor que cortó", "No devolver el balón cuando no hay ventaja"],
        corrections: ["Leer antes de botar", "Cambiar de lado al sentir el corte", "Devolver y volver a sellar"],
        questions: ["¿Qué movimiento te dio el defensor?", "¿Cuándo convenía devolver?"],
        variants: ["Con un ayudante que dobla", "Desde el poste izquierdo", "Pasador que también puede cortar"],
        progressions: ["Llevar la lectura al 4 contra 4 con juego interior"],
        regressions: ["El defensor sigue una consigna"],
        evaluation: ["Movimiento elegido según el defensor en 4 de 5", "Sin pérdidas por bote"],
        board: {
            id: "1c1-poste-lectura",
            title: "1 contra 1 en el poste",
            intro: "El 5 sella a X5 en el poste bajo derecho; el 2 entra desde el ala.",
            spec: T.spec({ o5: O("5", 3.0, 5.0), x5: D("5", 3.3, 5.8), o2: O("2", 5.8, 1.6) }, [
                { name: "Organización", note: "El 5 sella a X5, que defiende por arriba. El 2 con balón en el ala.", ball: "o2" },
                { name: "Entrada", note: "El 2 entra el balón lejos de X5.", strokes: [["pass", "o2", "o5"]] },
                { name: "Primer movimiento", note: "Un bote hacia el centro; X5 se cruza para cortarlo.", strokes: [["dribble", "o5", [3.2, 6.2]], ["rotation", "x5", [3.0, 7.0]]] },
                { name: "Giro", note: "El 5 gira de espaldas hacia la línea de fondo.", strokes: [["move", "o5", [2.2, 5.0], 0.6]] },
                { name: "Finalización", note: "Termina contra el tablero antes de que X5 recupere.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-poste",
        area: "poste",
        name: "Juego en el poste",
        subtitle: "Ejercicios para sellar, recibir y resolver de espaldas: drop step, gancho, giro, up and under y contramovimientos, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
