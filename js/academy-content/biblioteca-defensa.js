/*
 * Basket Lab · Biblioteca de ejercicios · Defensa individual
 *
 * Ejercicios para los conceptos del área «Defensa individual». Cada ejercicio declara los conceptos
 * que trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta). La única referencia reglamentaria es el semicírculo
 * de no carga del reglamento FIBA. Las direcciones se nombran respecto de la cancha («hacia la línea
 * de fondo», «hacia el centro»), no como derecha o izquierda.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15; línea de tiros
 * libres en x = 5,8; mitad de cancha en x = 14). En la imagen, y bajo queda a la derecha. Un
 * defensor sobre el balón se ubica en la línea entre su atacante y el aro, a un brazo de distancia.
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
    // Posición defensiva y desplazamientos
    // ------------------------------------------------------------------
    add({
        id: "ej-posicion-senales",
        name: "Posición defensiva y reacción a las señales del balón",
        concepts: ["posicion-defensiva", "desplazamiento"],
        works: ["Posición defensiva", "Reacción", "Desplazamiento lateral y de retroceso"],
        short: "Sostener la posición y reaccionar a lo que muestra el balón",
        cats: ["U13", "U15", "U17", "U19", "Mayores"],
        level: "Inicial", min: 2, max: 16, minutes: [5, 6], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Construir una posición defensiva estable (pies más anchos que los hombros, cadera baja, espalda recta, peso en la parte delantera de los pies) y mantenerla mientras se reacciona a señales.",
        secondary: ["Pasos cortos que no juntan ni cruzan los pies", "Manos activas sin levantar la cadera", "Mirada al balón y no al piso"],
        players: "De 2 a 16 en una o dos filas frente al entrenador",
        organization: "Jugadores en línea, separados unos 3 metros, en posición defensiva frente al entrenador, que tiene el balón.",
        development: "El entrenador mueve el balón: hacia un costado, dos desplazamientos laterales a ese lado; arriba, manos arriba sin saltar; abajo, manos bajas a las líneas de pase; si lo lleva hacia los jugadores, dos pasos de retroceso. Series de 20 a 30 segundos con pausa activa.",
        rules: ["La cabeza no sube ni baja entre señales", "Los pies no se juntan ni se cruzan", "Se reacciona a la señal, no a la voz"],
        cues: ["«¡Sentate!»", "«¡Pies anchos, pasos cortos!»", "«¡Ojos en el balón!»"],
        errors: ["Doblar la espalda en vez de flexionar las piernas", "Saltar en cada desplazamiento", "Juntar los pies al cambiar de lado"],
        corrections: ["Pecho arriba y cadera abajo, como sentado en una silla", "Deslizar el pie de adelante y arrastrar el otro sin despegarlo", "Marcar un ancho de base con dos líneas del piso"],
        questions: ["¿Dónde tenés el peso del cuerpo?", "¿Qué pasa con tu cabeza cuando te desplazás?"],
        variants: ["Señales con la voz en lugar del balón", "Con un atacante que imita las señales", "Señales más rápidas en la última serie"],
        progressions: ["Posición defensiva frente al atacante en triple amenaza", "Zigzag defensivo entre conos"],
        regressions: ["Solo la posición estática y una señal lateral"],
        evaluation: ["Mantiene la altura de la cadera durante toda la serie", "Reacciona a la señal correcta en 9 de 10"],
        board: {
            id: "posicion-senales",
            title: "Posición defensiva y señales",
            intro: "Cuatro jugadores en posición defensiva frente al entrenador, que tiene el balón.",
            spec: T.spec({ x1: D("1", 6.2, 3.0), x2: D("2", 6.2, 6.0), x3: D("3", 6.2, 9.0), x4: D("4", 6.2, 12.0), e: E(10.0, 7.5) }, [
                { name: "Organización", note: "Los jugadores en posición defensiva frente al entrenador.", ball: "e" },
                { name: "Balón al costado", note: "Dos desplazamientos laterales hacia el lado del balón, sin juntar los pies.", strokes: [["move", "x1", [6.2, 1.8]], ["move", "x2", [6.2, 4.8]], ["move", "x3", [6.2, 7.8]], ["move", "x4", [6.2, 10.8]]] },
                { name: "Balón arriba", note: "Manos arriba sin saltar ni subir la cadera.", texts: [{ x: 7.6, y: 7.5, text: "manos arriba", size: "s", color: ORANGE }] },
                { name: "Balón hacia ellos", note: "Dos pasos de retroceso, manteniendo la altura.", texts: [], strokes: [["move", "x1", [4.8, 1.8]], ["move", "x2", [4.8, 4.8]], ["move", "x3", [4.8, 7.8]], ["move", "x4", [4.8, 10.8]]] }
            ])
        }
    });

    add({
        id: "ej-posicion-triple-amenaza",
        name: "Defender la triple amenaza sin morder las fintas",
        concepts: ["posicion-defensiva", "contencion"],
        works: ["Posición defensiva", "Distancia al atacante", "Defensa del primer bote"],
        short: "Mantener la posición ante el jab y la finta de tiro",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "oposicion-progresiva", opposition: true,
        objective: "Defender al jugador con balón en triple amenaza a un brazo de distancia: no saltar con la finta de tiro, ceder medio paso ante el jab y quedar delante en el primer bote.",
        secondary: ["Una mano al balón y la otra a la línea de pase", "Distancia de un brazo", "Primer paso de retroceso hacia el lado del bote"],
        players: "De 2 a 12 en parejas, una pareja por zona del perímetro",
        organization: "Parejas en el perímetro: atacante con balón en triple amenaza frente al aro, defensor a un brazo de distancia.",
        development: "El atacante tiene tres intentos de finta (jab o finta de tiro) y después puede botar dos veces para llegar al aro. El defensor no salta, no se adelanta y sale con el primer bote. Se cambia de rol tras cada repetición.",
        rules: ["El atacante solo puede botar después de una finta", "El defensor no toca el balón en la triple amenaza", "Dos botes como máximo"],
        cues: ["«¡Un brazo!»", "«¡Pies en el piso!»", "«¡Primer paso atrás!»"],
        errors: ["Saltar con la finta de tiro", "Pegarse demasiado y quedar superado al primer bote", "Mirar los pies o la cabeza del atacante"],
        corrections: ["Mano arriba al tiro sin despegar los talones", "Medir el brazo antes de empezar", "Mirar el balón y la cadera del atacante"],
        questions: ["¿Qué te dice la cadera del atacante?", "¿Cuándo tenés que retroceder medio paso?"],
        variants: ["Desde el ala y desde la cima", "Atacante sin límite de botes", "Atacante que también puede tirar"],
        progressions: ["Recuperar el camino cuando el atacante arranca con ventaja"],
        regressions: ["El atacante solo hace finta de tiro"],
        evaluation: ["No salta en 5 de 5 fintas de tiro", "Queda delante del primer bote en 4 de 5"],
        board: {
            id: "posicion-triple-amenaza",
            title: "Defender la triple amenaza",
            intro: "El 1 con balón en la cima; X1 a un brazo, entre el 1 y el aro.",
            spec: T.spec({ o1: O("1", 8.0, 7.5), x1: D("1", 7.0, 7.5) }, [
                { name: "Organización", note: "El 1 en triple amenaza; X1 a un brazo de distancia.", ball: "o1" },
                { name: "Jab", note: "El 1 amaga con un paso; X1 cede medio paso atrás sin perder la posición.", texts: [{ x: 8.6, y: 6.6, text: "jab", size: "s", color: ORANGE }], strokes: [["move", "x1", [6.7, 7.5]]] },
                { name: "Finta de tiro", note: "X1 sube la mano sin despegar los pies.", texts: [{ x: 8.6, y: 6.6, text: "finta", size: "s", color: ORANGE }, { x: 6.2, y: 8.4, text: "mano arriba", size: "s", color: RED }] },
                { name: "Primer bote", note: "El 1 bota hacia el aro; X1 retrocede y queda delante, en la línea entre el 1 y el aro.", texts: [], strokes: [["dribble", "o1", [6.5, 5.8]], ["move", "x1", [5.6, 6.1]]] }
            ])
        }
    });

    add({
        id: "ej-zigzag-defensivo",
        name: "Zigzag defensivo con cambio de dirección",
        concepts: ["desplazamiento", "posicion-defensiva"],
        works: ["Desplazamiento defensivo", "Cambio de dirección", "Posición defensiva en movimiento"],
        short: "Desplazarse en diagonal y cambiar de dirección sin levantarse",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 12, minutes: [5, 6], hoops: 0,
        materials: ["Conos"], materialsText: "Cinco conos por fila",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Desplazarse en diagonal hacia atrás en posición defensiva y cambiar de dirección en cada cono con un paso de retroceso del pie de atrás, sin juntar los pies ni subir la cadera.",
        secondary: ["Pasos cortos y rápidos", "El pie que guía va hacia donde se va", "Cadera baja en el cambio"],
        players: "De 1 a 12 en filas; sale el siguiente cuando el anterior pasa el segundo cono",
        organization: "Conos en zigzag desde la mitad de cancha hacia la línea de fondo, a unos 3 metros de distancia lateral.",
        development: "El jugador sale de espaldas a la línea de fondo y se desplaza en diagonal hacia el primer cono. Al llegar, abre la cadera con un paso hacia atrás del pie de ese lado y sale en diagonal al siguiente cono. Ida en posición defensiva, vuelta trotando por afuera.",
        rules: ["Siempre de frente a la mitad de cancha", "Los pies no se cruzan ni se juntan", "El cambio de dirección se hace en el cono, no antes"],
        cues: ["«¡Abrí la puerta!»", "«¡Bajo!»", "«¡Pasos cortos!»"],
        errors: ["Darse vuelta y correr de espaldas al balón imaginario", "Subir la cadera en cada cambio", "Cruzar los pies en el desplazamiento"],
        corrections: ["Imaginar un atacante delante y mirarlo siempre", "Marcar con la mano la altura de la cadera", "Bajar el ritmo hasta que el gesto salga limpio"],
        questions: ["¿Qué pie das primero en el cambio de dirección?", "¿Cuándo convendría correr en vez de deslizar?"],
        variants: ["Con un atacante que bota en zigzag sin intentar superar", "Con manos atrás para obligar a usar las piernas", "Contra reloj"],
        progressions: ["Recuperar el camino cuando el atacante arranca con ventaja", "Uno contra uno en carril"],
        regressions: ["Desplazamiento lateral en línea recta, sin cambio de dirección"],
        evaluation: ["Completa el recorrido sin cruzar los pies", "Cambio de dirección limpio en todos los conos"],
        board: {
            id: "zigzag-defensivo",
            title: "Zigzag defensivo",
            intro: "Conos en zigzag desde la mitad de cancha hacia la línea de fondo. X1 sale de frente a la mitad de cancha.",
            spec: T.spec({ x1: D("1", 13.4, 1.2) }, [
                { name: "Organización", note: "X1 en posición defensiva, de frente a la mitad de cancha." },
                { name: "Primer tramo", note: "Desplazamiento en diagonal hacia atrás hasta el primer cono.", strokes: [["move", "x1", [11.4, 4.4]]] },
                { name: "Cambio de dirección", note: "Paso de retroceso con el pie del lado nuevo y diagonal al segundo cono.", strokes: [["move", "x1", [9.0, 1.4]]] },
                { name: "Tercer tramo", note: "Mismo gesto hacia el tercer cono, sin subir la cadera.", strokes: [["move", "x1", [6.8, 4.4]]] },
                { name: "Último tramo", note: "Último cambio de dirección y diagonal hasta el cono final.", strokes: [["move", "x1", [4.6, 1.4]]] }
            ], { cones: [[11.4, 4.6], [9.0, 1.2], [6.8, 4.6], [4.6, 1.2]] })
        }
    });

    // ------------------------------------------------------------------
    // Defensa al balón
    // ------------------------------------------------------------------
    add({
        id: "ej-cortar-penetracion",
        name: "Recuperar el camino cuando el atacante arranca con ventaja",
        concepts: ["contencion", "desplazamiento"],
        works: ["Cortar la línea de penetración", "Carrera y desplazamiento", "Contacto con el pecho"],
        short: "Correr para volver a la línea entre el atacante y el aro",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "aplicacion", tipo: "problema", opposition: true,
        objective: "Recuperar la posición en la línea entre el atacante y el aro cuando ya arrancó: correr para alcanzarlo, volver a desplazarse en cuanto se recupera la línea y frenar con el pecho, sin estirar las manos.",
        secondary: ["Correr cuando se pierde la línea, deslizar cuando se recupera", "Contacto con el pecho, no con las manos", "Brazos arriba al final"],
        players: "De 2 a 12 en parejas y un entrenador de salida",
        organization: "Atacante con balón en la cima. El defensor empieza a su costado, a un brazo, sin estar delante.",
        development: "A la señal, el atacante ataca el aro por el lado libre. El defensor corre para ganarle la línea, vuelve a la posición defensiva y lo frena. Si el atacante no llega al aro, tiene que tirar forzado o devolver al entrenador. Cambian de rol.",
        rules: ["El defensor empieza a la altura del atacante, no delante", "Falta si el defensor empuja con las manos", "El atacante puede botar hasta llegar al aro"],
        cues: ["«¡Corré y volvé a sentarte!»", "«¡Pecho, no manos!»", "«¡Llegá antes que él!»"],
        errors: ["Deslizar desde el principio y no alcanzarlo nunca", "Estirar las manos para tocar el balón desde atrás", "Llegar en línea recta al atacante en vez de ir a la línea del aro"],
        corrections: ["Correr hasta ponerse a la par y recién ahí deslizar", "Brazos pegados y contacto con el pecho", "Apuntar al lugar por donde va a pasar, no a donde está"],
        questions: ["¿Cuándo dejaste de correr y empezaste a deslizar?", "¿Hacia dónde tenías que ir para cortarlo?"],
        variants: ["El defensor empieza un paso detrás", "Desde el ala con penetración por la línea de fondo", "Atacante que puede cambiar de mano una vez"],
        progressions: ["Uno contra uno con ayuda desde el lado débil"],
        regressions: ["El atacante bota a ritmo medio, sin cambiar de velocidad"],
        evaluation: ["Recupera la línea antes de la zona en 3 de 5", "Sin faltas con las manos"],
        board: {
            id: "cortar-penetracion",
            title: "Recuperar el camino",
            intro: "El 1 con balón en la cima; X1 a su costado, sin estar delante. El entrenador espera en el ala.",
            spec: T.spec({ o1: O("1", 8.5, 7.5), x1: D("1", 8.5, 9.0), e: E(9.0, 3.4) }, [
                { name: "Organización", note: "X1 al costado del 1, sin estar entre él y el aro.", ball: "o1" },
                { name: "Arranque", note: "El 1 ataca el aro; X1 corre para ponerse en la línea entre el 1 y el aro.", strokes: [["dribble", "o1", [6.0, 6.0]], ["move", "x1", [5.0, 6.4], 0.3]] },
                { name: "Cortar", note: "X1 recuperó la línea: vuelve a deslizar y frena al 1 con el pecho.", strokes: [["dribble", "o1", [4.6, 5.6]], ["move", "x1", [3.8, 6.1]]] },
                { name: "Salida", note: "El 1 no llega al aro y devuelve al entrenador.", strokes: [["pass", "o1", "e"]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Defensa sin balón: negación
    // ------------------------------------------------------------------
    add({
        id: "ej-negacion-ala",
        name: "Negar la recepción en el ala y saltar a la ayuda",
        concepts: ["negacion", "ayuda"],
        works: ["Negación del pase", "Posición balón-defensor-atacante", "Salto al balón"],
        short: "Mano y pie en la línea de pase, y ayuda cuando el balón se aleja",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "iniciacion", tipo: "analitico", opposition: true,
        objective: "Negar la recepción a un pase de distancia con el pie y la mano adelantados en la línea de pase, viendo al balón y al atacante, y despegarse a la ayuda cuando el balón se va al otro lado.",
        secondary: ["Pecho hacia el atacante y cabeza girada al balón", "Mano adelantada con el pulgar hacia abajo", "Ajustar la posición en cada movimiento del atacante"],
        players: "De 2 a 12: entrenador con balón en la cima, atacante y defensor en el ala",
        organization: "El entrenador con balón en la cima. Atacante en el ala y defensor negando, a un paso de él hacia el balón.",
        development: "El atacante hace cortes en V para recibir; el defensor ajusta la negación en cada corte. Cuando el entrenador bota hacia el otro lado, el defensor salta a la ayuda en la zona. Se juega 30 segundos y cambian.",
        rules: ["El atacante no puede cortar por detrás (se trabaja en otro ejercicio)", "El entrenador pasa solo si la línea queda libre", "Desvío del defensor = un punto"],
        cues: ["«¡Mano en la línea!»", "«¡Balón y hombre!»", "«¡Saltá con el balón!»"],
        errors: ["Dar la espalda al balón", "Quedar en la línea pero demasiado lejos del atacante", "Seguir negando cuando el balón ya se fue al otro lado"],
        corrections: ["Girar la cabeza al balón, el pecho al atacante", "Un paso del atacante, no más", "Moverse mientras el balón viaja, no cuando llega"],
        questions: ["¿Qué ves cuando estás negando?", "¿Por qué te despegás cuando el balón se aleja?"],
        variants: ["Desde la esquina", "Atacante que también puede cortar por detrás", "Con dos pasadores para cambiar el lado del balón"],
        progressions: ["Puerta atrás: negar y no perder al cortador", "2 contra 2: lado del balón y lado débil"],
        regressions: ["El atacante se mueve caminando"],
        evaluation: ["Mantiene la línea de pase en 4 de 5 cortes", "Salta a la ayuda antes de que el balón llegue al otro lado"],
        board: {
            id: "negacion-ala",
            title: "Negar en el ala",
            intro: "El entrenador con balón en la cima; el 2 en el ala derecha y X2 negando.",
            spec: T.spec({ e: E(8.0, 7.5), o2: O("2", 5.5, 1.8), x2: D("2", 5.6, 2.8) }, [
                { name: "Organización", note: "X2 con el pie y la mano adelantados en la línea de pase.", ball: "e", texts: [{ x: 6.6, y: 3.6, text: "mano en la línea", size: "s", color: RED }] },
                { name: "Corte hacia adentro", note: "El 2 baja hacia el aro; X2 ajusta y sigue en la línea.", texts: [], strokes: [["cut", "o2", [4.2, 2.4]], ["move", "x2", [4.6, 3.3]]] },
                { name: "Salida en V", note: "El 2 sale fuerte hacia afuera; X2 vuelve a negar.", strokes: [["cut", "o2", [6.4, 1.4]], ["move", "x2", [6.4, 2.5]]] },
                { name: "El balón se aleja", note: "El entrenador bota al otro lado; X2 salta a la ayuda en la zona.", strokes: [["dribble", "e", [7.0, 11.5]], ["rotation", "x2", [4.2, 5.2]]] }
            ])
        }
    });

    add({
        id: "ej-negacion-puerta-atras",
        name: "Negar sin perder al cortador por la puerta atrás",
        concepts: ["negacion"],
        works: ["Negación del pase", "Defensa del corte por detrás", "Visión balón y hombre"],
        short: "Seguir al corte por detrás sin dar la espalda al balón",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "desarrollo", tipo: "descubrimiento", opposition: true,
        objective: "Defender el corte por la puerta atrás que llega cuando se niega fuerte: mantenerse entre el atacante y el balón durante el corte y volver a negar cuando el atacante sale.",
        secondary: ["Girar la cabeza al balón, no la espalda", "Mano en la línea del pase alto", "Recuperar la distancia en la salida"],
        players: "De 2 a 12: entrenador con balón en la cima, atacante y defensor en el ala",
        organization: "El entrenador con balón en la cima. Atacante en el ala, defensor negando.",
        development: "El atacante busca recibir: puede salir hacia afuera o cortar por detrás hacia el aro. El entrenador pasa si la línea queda libre. El defensor tiene que seguir el corte viendo el balón. Después de cada corte, el atacante vuelve a abrirse y se repite.",
        rules: ["Recepción del atacante = un punto para el ataque", "Desvío o robo = un punto para la defensa", "Cinco intentos y cambian"],
        cues: ["«¡Balón y hombre!»", "«¡Cabeza al balón!»", "«¡Mano arriba en el corte!»"],
        errors: ["Darse vuelta para mirar solo al atacante", "Quedar detrás del cortador", "No volver a negar cuando el atacante sale"],
        corrections: ["Abrir el pecho al balón en el primer paso del corte", "Correr por el lado del balón, entre él y el atacante", "Acompañar la salida con la mano adelantada"],
        questions: ["¿Qué te avisó que venía el corte por detrás?", "¿Qué hacés si perdés de vista el balón?"],
        variants: ["Con un ayudante en el lado débil", "El entrenador puede pasar picado", "Desde la cima hacia el ala"],
        progressions: ["2 contra 2: lado del balón y lado débil"],
        regressions: ["El atacante avisa el corte con un aplauso"],
        evaluation: ["Ningún pase por la puerta atrás en 5 intentos", "Vuelve a negar en cada salida"],
        board: {
            id: "negacion-puerta-atras",
            title: "Negar y la puerta atrás",
            intro: "El entrenador con balón en la cima; el 2 en el ala derecha y X2 negando.",
            spec: T.spec({ e: E(8.2, 7.5), o2: O("2", 5.8, 1.8), x2: D("2", 5.9, 2.8) }, [
                { name: "Organización", note: "X2 niega la recepción en el ala.", ball: "e" },
                { name: "Puerta atrás", note: "El 2 corta hacia el aro por detrás; X2 lo acompaña entre él y el balón, con la cabeza girada al balón.", strokes: [["cut", "o2", [2.4, 5.0]], ["move", "x2", [3.1, 5.3]]] },
                { name: "Desvío", note: "Si el entrenador intenta el pase, X2 lo desvía con la mano adelantada.", texts: [{ x: 3.8, y: 6.2, text: "desvío", size: "s", color: RED }] },
                { name: "Vuelve a salir", note: "El 2 vuelve al ala y X2 recupera la negación.", texts: [], strokes: [["cut", "o2", [5.6, 1.8]], ["move", "x2", [5.8, 2.8]]] }
            ])
        }
    });

    add({
        id: "ej-negacion-poste",
        name: "Negar la entrada al poste por delante tres cuartos",
        concepts: ["negacion"],
        works: ["Negación del pase al poste", "Cambio de lado por delante", "Lucha por la posición"],
        short: "Estar del lado del balón y cambiar por delante cuando se mueve",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Negar la entrada al poste bajo colocándose tres cuartos por delante, del lado del balón, y cambiar de lado pasando por delante del pívot cada vez que el balón se mueve entre el ala y la esquina.",
        secondary: ["Brazo y pie adelantados en la línea de pase", "Contacto con el antebrazo para sentir al pívot", "Moverse mientras el balón viaja"],
        players: "De 3 a 12 en grupos: pasadores en el ala y la esquina, pívot y defensor",
        organization: "Pívot en el poste bajo, defensor tres cuartos por arriba. Un pasador en el ala con balón y otro en la esquina.",
        development: "Los pasadores se mueven el balón entre el ala y la esquina. El defensor cambia de lado por delante del pívot en cada pase. Los pasadores intentan entrar al poste cuando la línea queda libre; el pívot sella para ganar la posición.",
        rules: ["El cambio de lado es por delante, nunca por detrás", "Entrada al poste = un punto para el ataque", "Diez pases y rotan"],
        cues: ["«¡Por delante!»", "«¡Brazo en la línea!»", "«¡Moverse con el pase!»"],
        errors: ["Pasar por detrás del pívot y dejar la entrada libre", "Quedar frente al pívot sin ver el balón", "Llegar tarde porque se espera a que el balón llegue"],
        corrections: ["Paso cruzado por delante con el brazo adelantado", "Pecho de costado: un ojo en el balón y el antebrazo en el pívot", "Arrancar cuando el pasador suelta el balón"],
        questions: ["¿Por qué cambiás de lado por delante?", "¿Qué pase te puede castigar si estás por delante?"],
        variants: ["Con un pasador en la cima para el pase alto", "Pívot que pelea activamente la posición", "Con un ayudante del lado débil para el pase alto"],
        progressions: ["3 contra 3 con reglas de defensa"],
        regressions: ["El pívot quieto y los pasadores lentos"],
        evaluation: ["Ninguna entrada al poste en 10 pases", "Cambio por delante en todos los pases"],
        board: {
            id: "negacion-poste",
            title: "Negar al poste",
            intro: "El 5 en el poste bajo derecho y X5 tres cuartos por arriba. El 2 con balón en el ala y el 3 en la esquina.",
            spec: T.spec({ o5: O("5", 2.9, 5.0), x5: D("5", 3.6, 4.6), o2: O("2", 5.8, 1.6), o3: O("3", 1.0, 0.9) }, [
                { name: "Organización", note: "X5 tres cuartos por arriba, del lado del balón.", ball: "o2" },
                { name: "Balón a la esquina", note: "El 2 pasa a la esquina; X5 cambia de lado por delante del 5 mientras el balón viaja.", strokes: [["pass", "o2", "o3"], ["move", "x5", [2.4, 4.4], 0.4]] },
                { name: "Vuelve al ala", note: "El 3 devuelve al ala; X5 vuelve por delante a tres cuartos por arriba.", strokes: [["pass", "o3", "o2"], ["move", "x5", [3.6, 4.6], -0.4]] },
                { name: "Sello del 5", note: "El 5 sella para ganar el lado; X5 aguanta con el antebrazo y el brazo en la línea de pase.", strokes: [["move", "o5", [3.0, 4.7]]], texts: [{ x: 4.4, y: 4.2, text: "brazo en la línea", size: "s", color: RED }] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Ayudas
    // ------------------------------------------------------------------
    add({
        id: "ej-ayuda-circulacion",
        name: "Negar, ayudar y cerrar según dónde está el balón",
        concepts: ["ayuda", "negacion", "closeout"],
        works: ["Posición según el balón", "Salto al balón", "Closeout"],
        short: "Cambiar de negación a ayuda y a closeout con cada pase",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "desarrollo", tipo: "descubrimiento", opposition: true,
        objective: "Ajustar la posición del defensor sin balón a cada pase: negar a un pase de distancia, ayudar en la zona a dos pases y cerrar con un closeout cuando su atacante recibe.",
        secondary: ["Moverse mientras el balón está en el aire", "Ver balón y atacante en la ayuda", "Closeout con pasos cortos al final"],
        players: "De 4 a 12: tres pasadores en el perímetro y un defensor; rotan",
        organization: "Pasadores en la cima y en las dos alas. Un defensor marca al ala del lado izquierdo.",
        development: "Los pasadores se mueven el balón sin botar, con pases cruzados permitidos. El defensor cambia de posición con cada pase: negación cuando el balón está en la cima, ayuda en la zona cuando el balón está en el ala contraria y closeout cuando recibe su atacante. Tras el closeout, el atacante tiene un bote para superarlo.",
        rules: ["Los pasadores no botan", "El pase a su atacante solo vale si la línea está libre", "Cada defensor hace dos vueltas completas"],
        cues: ["«¡Moverse con el pase!»", "«¡Ayuda: dos pies en la zona!»", "«¡Llegá corto, manos arriba!»"],
        errors: ["Quedarse en la negación con el balón en el lado contrario", "Mirar solo el balón en la ayuda y perder al atacante", "Llegar corriendo al closeout y pasarse"],
        corrections: ["Decir en voz alta «niego», «ayudo» o «cierro» con cada pase", "Señalar con una mano el balón y con la otra al atacante", "Últimos pasos cortos y bajos"],
        questions: ["¿Dónde tenés que estar si el balón está a dos pases?", "¿Cuándo empezás a moverte: cuando sale el pase o cuando llega?"],
        variants: ["Con un cuarto pasador en la esquina", "Dos defensores a la vez", "Pasadores que pueden fintar el pase"],
        progressions: ["Uno contra uno con ayuda desde el lado débil", "3 contra 3 con reglas de defensa"],
        regressions: ["Pases lentos con pausa del entrenador"],
        evaluation: ["Posición correcta en 9 de 10 pases", "Closeout sin ser superado en 3 de 5"],
        board: {
            id: "ayuda-circulacion",
            title: "Negar, ayudar y cerrar",
            intro: "Pasadores en la cima y las dos alas; X3 defiende al 3, en el ala izquierda.",
            spec: T.spec({ o1: O("1", 8.4, 7.5), o2: O("2", 5.8, 1.8), o3: O("3", 5.8, 13.2), x3: D("3", 6.0, 12.2) }, [
                { name: "Organización", note: "Balón en la cima: X3 niega al 3, a un pase de distancia.", ball: "o1" },
                { name: "Balón al otro lado", note: "El 1 pasa al ala derecha; X3 salta a la ayuda en la zona mientras el balón viaja.", strokes: [["pass", "o1", "o2"], ["rotation", "x3", [4.0, 9.0]]] },
                { name: "Pase cruzado al 3", note: "El 2 pasa al 3 por arriba; X3 sale de la ayuda y cierra con un closeout corto, entre el 3 y el aro.", strokes: [["pass", "o2", "o3"], ["move", "x3", [5.2, 12.4]]] },
                { name: "El balón vuelve a la cima", note: "El 3 devuelve al 1; X3 salta a negar en la línea de pase.", strokes: [["pass", "o3", "o1"], ["move", "x3", [6.0, 12.2]]] }
            ])
        }
    });

    add({
        id: "ej-ayuda-semicirculo",
        name: "Uno contra uno con ayuda desde el lado débil",
        concepts: ["ayuda", "contencion", "closeout"],
        works: ["Defensa de ayuda", "Posición legal fuera del semicírculo", "Recuperación"],
        short: "Llegar a la ayuda antes que el atacante y recuperar a su jugador",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Ayudar al compañero superado por la línea de fondo llegando antes que el atacante, con los pies quietos y fuera del semicírculo de no carga, y recuperar a su jugador si el balón sale hacia él.",
        secondary: ["Ver balón y atacante desde el lado débil", "Llegar con los pies quietos y los brazos verticales", "Recuperar con un closeout corto"],
        players: "De 4 a 12 en grupos de cuatro: dos atacantes y dos defensores",
        organization: "Atacante con balón en el ala derecha y su defensor. Otro atacante en el ala izquierda, con su defensor en la ayuda dentro de la zona.",
        development: "El atacante del balón juega uno contra uno. Si supera por la línea de fondo, el defensor del lado débil ayuda y el atacante decide: tira contra la ayuda o pasa a su compañero. El ayudante recupera con un closeout y se juega 2 contra 2 hasta canasta o rebote.",
        rules: ["La ayuda solo vale fuera del semicírculo de no carga (reglamento FIBA)", "El defensor superado persigue y no abandona la jugada", "Canasta tras la ayuda = un punto; robo, falta en ataque o tiro fallado = un punto para la defensa"],
        cues: ["«¡Llegá antes!»", "«¡Pies quietos, brazos arriba!»", "«¡Ayudá y volvé!»"],
        errors: ["Ayudar tarde, cuando el atacante ya está en el aire", "Quedar dentro del semicírculo", "Quedarse en la ayuda cuando el balón ya salió"],
        corrections: ["Empezar en la zona, a la altura del balón", "Mirar dónde está el semicírculo antes de cada repetición", "Salir al closeout mientras el pase viaja"],
        questions: ["¿Desde dónde ves balón y atacante a la vez?", "¿Por qué no sirve ayudar dentro del semicírculo?"],
        variants: ["Penetración por el centro", "Atacante del lado débil que corta al aro cuando su defensor ayuda", "3 contra 3 con un tercer atacante en la cima"],
        progressions: ["3 contra 3 con reglas de defensa"],
        regressions: ["El atacante del balón tiene que ir siempre por la línea de fondo"],
        evaluation: ["Ayuda a tiempo y fuera del semicírculo en 4 de 5", "Recupera al atacante sin ser superado en 3 de 5"],
        board: {
            id: "ayuda-semicirculo",
            title: "Ayuda desde el lado débil",
            intro: "El 2 con balón en el ala derecha con X2. El 4 en el ala izquierda; X4 en la ayuda.",
            spec: T.spec({ o2: O("2", 6.0, 1.8), x2: D("2", 5.4, 2.6), o4: O("4", 5.8, 13.2), x4: D("4", 3.6, 9.4) }, [
                { name: "Organización", note: "X4 en la ayuda: dentro de la zona, viendo balón y atacante.", ball: "o2" },
                { name: "Penetración", note: "El 2 supera a X2 por la línea de fondo; X4 sale a la ayuda.", strokes: [["dribble", "o2", [2.8, 2.6], 0.5], ["move", "x2", [4.0, 3.4]], ["rotation", "x4", [2.4, 5.0]]] },
                { name: "Ayuda", note: "X4 llega antes que el 2, con los pies quietos fuera del semicírculo y los brazos arriba.", texts: [{ x: 3.4, y: 5.6, text: "pies quietos", size: "s", color: RED }] },
                { name: "Pase y recuperación", note: "El 2 pasa al 4; X4 recupera con un closeout corto.", texts: [], strokes: [["pass", "o2", "o4"], ["rotation", "x4", [5.0, 12.4]]] }
            ])
        }
    });

    add({
        id: "ej-3c3-reglas-defensa",
        name: "3 contra 3 con reglas de defensa",
        concepts: ["ayuda", "negacion", "contencion", "closeout"],
        works: ["Defensa al balón", "Negación y ayuda", "Closeout y comunicación"],
        short: "Aplicar en el juego la posición según el balón",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 6, max: 12, minutes: [10, 12],
        materials: ["Balones", "Petos"], materialsText: "Un balón y petos de dos colores",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Aplicar en un 3 contra 3 las reglas individuales: contener al balón, negar a un pase de distancia, ayudar a dos pases y cerrar al recibir.",
        secondary: ["Comunicación: «balón», «ayuda», «niego»", "Moverse con cada pase", "Cerrar el rebote al final"],
        players: "De 6 a 12 en tríos; los que esperan entran por la defensa",
        organization: "Tres atacantes en la cima y las dos alas; tres defensores.",
        development: "Se juega 3 contra 3 en media cancha. La defensa suma un punto por cada posesión sin canasta y otro si respetó todas las reglas (el entrenador lo marca). El ataque se queda si convierte.",
        rules: ["Defensa al balón a un brazo", "A un pase: negación; a dos pases: ayuda", "Cada defensor dice su posición en voz alta"],
        cues: ["«¡Balón!»", "«¡Niego!»", "«¡Ayuda!»"],
        errors: ["Defensores que miran solo a su jugador", "Ayudas que no vuelven", "Closeouts largos que regalan la penetración"],
        corrections: ["Congelar la jugada y pedir a cada uno que señale balón y atacante", "Sumar un punto extra por cada recuperación tras ayuda", "Closeout corto con manos arriba"],
        questions: ["¿Qué regla se rompió en la canasta que recibieron?", "¿Quién tenía que ayudar?"],
        variants: ["4 contra 4 con un poste", "Ataque limitado a dos botes por jugador", "Empezar con un pase desde el entrenador"],
        progressions: ["4 contra 4 con rotaciones"],
        regressions: ["3 contra 3 sin bote en el ataque"],
        evaluation: ["Posesiones sin canasta en 3 de 5", "Todas las reglas respetadas en 2 de 5"],
        board: {
            id: "3c3-reglas-defensa",
            title: "3 contra 3 con reglas",
            intro: "El 2 con balón en el ala derecha; el 1 en la cima y el 3 en el ala izquierda. X2 al balón, X1 niega y X3 en la ayuda.",
            spec: T.spec({ o1: O("1", 8.4, 7.5), o2: O("2", 5.8, 1.8), o3: O("3", 5.8, 13.2), x1: D("1", 7.6, 6.6), x2: D("2", 5.25, 2.5), x3: D("3", 4.0, 9.0) }, [
                { name: "Organización", note: "X2 al balón a un brazo; X1 niega a un pase de distancia; X3, a dos pases, en la ayuda.", ball: "o2" },
                { name: "Penetración contenida", note: "El 2 bota hacia el centro; X2 se mantiene delante y X3 ayuda un paso más.", strokes: [["dribble", "o2", [4.6, 4.0]], ["move", "x2", [4.1, 4.7]], ["rotation", "x3", [3.6, 7.6]]] },
                { name: "Descarga y closeout", note: "El 2 pasa al 3: X3 recupera con un closeout corto, X1 niega del otro lado y X2 se despega a la ayuda.", strokes: [["pass", "o2", "o3"], ["rotation", "x3", [5.2, 12.4]], ["move", "x1", [7.6, 8.4]], ["move", "x2", [3.8, 5.6]]] },
                { name: "Juego", note: "Se juega hasta canasta o rebote, con las mismas reglas en cada pase.", texts: [{ x: 9.6, y: 7.5, text: "balón · niego · ayuda", size: "s", color: RED }] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-defensa",
        area: "defensa",
        name: "Defensa individual",
        subtitle: "Ejercicios para la posición defensiva, los desplazamientos, la defensa al balón, la negación, las ayudas y los closeouts, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
