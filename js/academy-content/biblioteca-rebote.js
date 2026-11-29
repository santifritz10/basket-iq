/*
 * Basket Lab · Biblioteca de ejercicios · Rebote
 *
 * Ejercicios para los conceptos del área «Rebote». Cada ejercicio declara los conceptos que trabaja
 * en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta).
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; tablero en x = 1,2; y de 0 a
 * 15; línea de tiros libres en x = 5,8). En la imagen, y bajo queda a la derecha. Un defensor que
 * bloquea el rebote se ubica entre su atacante y el aro.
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
    // Bloqueo de rebote
    // ------------------------------------------------------------------
    add({
        id: "ej-boxout-parejas",
        name: "Bloqueo de rebote en parejas tras el tiro del entrenador",
        concepts: ["box-out"],
        works: ["Bloqueo de rebote", "Contacto y pivote reverso", "Sostener la posición"],
        short: "Encontrar al atacante, girar y sentarse en él",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "iniciacion", tipo: "analitico", opposition: true,
        objective: "Bloquear el rebote en tres tiempos: encontrar al atacante y hacer contacto, girar con un pivote reverso para quedar de espaldas a él y sostenerlo con la cadera baja y los brazos abiertos hasta que el balón cae.",
        secondary: ["Contacto primero, después el balón", "Base ancha y cadera baja", "Brazos en «U», sin agarrar"],
        players: "De 4 a 12 en parejas alrededor de la zona; el entrenador tira",
        organization: "Parejas atacante-defensor a los costados de la zona, con el defensor entre su atacante y el aro. El entrenador con balón en la línea de tiros libres.",
        development: "El entrenador tira. Cada defensor sale a buscar el contacto, gira de espaldas a su atacante y lo sostiene. El atacante, al principio con media intensidad, intenta rodearlo. El defensor suelta el bloqueo solo cuando el balón cae y va a capturarlo.",
        rules: ["Prohibido agarrar o empujar con las manos", "El atacante solo intenta rodear, sin golpear", "Rebote del atacante = repetir la pareja"],
        cues: ["«¡Buscá, girá, sentate!»", "«¡Contacto primero!»", "«¡Brazos abiertos!»"],
        errors: ["Mirar el balón y olvidarse del atacante", "Bloquear con los pies juntos y ser empujado", "Esperar al atacante debajo del aro"],
        corrections: ["Decir el número del atacante al salir el tiro", "Abrir la base y bajar la cadera al sentir el contacto", "Hacer el contacto lejos del aro, donde está el atacante"],
        questions: ["¿Qué hacés primero: mirar el balón o al atacante?", "¿Dónde conviene hacer el contacto?"],
        variants: ["Atacantes a intensidad máxima", "Tiro desde distintos lugares", "Con tres parejas"],
        progressions: ["Sacar al atacante del círculo", "Closeout, bloqueo y captura"],
        regressions: ["Sin tiro: el entrenador da la señal con la voz"],
        evaluation: ["Contacto antes de mirar el balón en 4 de 5", "El atacante no toca el balón en 3 de 5"],
        board: {
            id: "boxout-parejas",
            title: "Bloqueo en parejas",
            intro: "Dos parejas a los costados de la zona. El entrenador tira desde la línea de tiros libres.",
            spec: T.spec({ e: E(6.4, 7.5), o4: O("4", 4.6, 4.4), x4: D("4", 3.8, 5.2), o5: O("5", 4.6, 10.6), x5: D("5", 3.8, 9.8) }, [
                { name: "Organización", note: "Cada defensor entre su atacante y el aro.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira.", strokes: [["shot", "e", HOOP]] },
                { name: "Buscar y girar", note: "Los defensores salen al contacto y giran de espaldas al atacante con un pivote reverso.", strokes: [["move", "x4", [4.1, 4.9]], ["move", "x5", [4.1, 10.1]]], texts: [{ x: 4.4, y: 7.5, text: "contacto y giro", size: "s", color: RED }] },
                { name: "Sostener", note: "El 4 intenta rodear por la línea de fondo; X4 desliza y lo sostiene con la cadera.", texts: [], strokes: [["move", "o4", [3.9, 3.9], 0.4], ["move", "x4", [3.5, 4.5]]] },
                { name: "Captura", note: "El balón cae: X4 suelta el bloqueo y captura con las dos manos.", ball: "x4", strokes: [["move", "x4", [2.6, 6.2]]] }
            ])
        }
    });

    add({
        id: "ej-boxout-circulo",
        name: "Sacar al atacante del círculo",
        concepts: ["box-out"],
        works: ["Bloqueo de rebote", "Sostener el contacto", "Desplazamiento con contacto"],
        short: "Mantener al atacante fuera del círculo durante tres segundos",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 12, minutes: [5, 6], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón en el centro del círculo y cuatro conos",
        etapa: "desarrollo", tipo: "juego-reducido", opposition: true,
        objective: "Sostener el bloqueo con contacto continuo: el defensor, de espaldas al balón, desliza para seguir los intentos del atacante sin perder el contacto durante tres segundos.",
        secondary: ["Contacto con la espalda y la cadera", "Desplazamiento corto sin separarse", "Brazos abiertos sin agarrar"],
        players: "De 4 a 12 en parejas alrededor de un círculo",
        organization: "Balón en el piso en el centro del círculo de tiros libres, marcado con cuatro conos. Defensores de espaldas al balón, en el borde del círculo; atacantes afuera, frente a ellos.",
        development: "A la señal, cada atacante intenta entrar al círculo y tocar el balón. Los defensores giran, hacen contacto y lo sostienen tres segundos. Punto para la defensa si nadie toca el balón. Cambian de rol.",
        rules: ["Tres segundos y se corta", "Sin agarrar ni empujar con las manos", "El atacante no puede tirarse al piso"],
        cues: ["«¡Sentate!»", "«¡No pierdas el contacto!»", "«¡Pasos cortos!»"],
        errors: ["Separarse del atacante al deslizar", "Levantarse y perder la base", "Usar las manos para frenar"],
        corrections: ["Sentir al atacante con la espalda todo el tiempo", "Mantener la cadera más baja que la del atacante", "Brazos arriba y abiertos, en «U»"],
        questions: ["¿Qué sentís cuando el atacante cambia de lado?", "¿Por qué ganás si estás más bajo?"],
        variants: ["Cinco segundos", "Dos atacantes contra un defensor en el último turno", "Con tiro real al aro en lugar del balón en el piso"],
        progressions: ["Closeout, bloqueo y captura", "3 contra 3 de rebote defensivo"],
        regressions: ["El atacante solo empuja de frente, sin cambiar de lado"],
        evaluation: ["Sostiene tres segundos en 4 de 5", "Sin faltas con las manos"],
        board: {
            id: "boxout-circulo",
            title: "Sacar al atacante del círculo",
            intro: "Balón en el centro del círculo de tiros libres. Dos parejas en el borde: defensores de espaldas al balón.",
            spec: T.spec({ x1: D("1", 5.8, 6.2), o1: O("1", 5.8, 5.0), x2: D("2", 7.0, 7.5), o2: O("2", 8.2, 7.5) }, [
                { name: "Organización", note: "Balón en el centro; defensores en el borde del círculo, de espaldas al balón.", texts: [{ x: 5.8, y: 7.5, text: "balón", size: "s", color: ORANGE }] },
                { name: "Contacto", note: "A la señal, los defensores hacen contacto con la espalda.", texts: [{ x: 5.8, y: 7.5, text: "balón", size: "s", color: ORANGE }, { x: 4.6, y: 5.6, text: "contacto", size: "s", color: RED }] },
                { name: "Intento de entrar", note: "Los atacantes cambian de lado; los defensores deslizan sin perder el contacto.", texts: [{ x: 5.8, y: 7.5, text: "balón", size: "s", color: ORANGE }], strokes: [["move", "o1", [6.8, 5.4], 0.3], ["move", "x1", [6.4, 6.3]], ["move", "o2", [7.9, 8.6], 0.3], ["move", "x2", [7.2, 8.1]]] },
                { name: "Tres segundos", note: "Nadie tocó el balón: punto para la defensa.", texts: [{ x: 5.8, y: 7.5, text: "3 s", size: "s", color: RED }] }
            ], { cones: [[5.8, 5.7], [5.8, 9.3], [4.0, 7.5], [7.6, 7.5]] })
        }
    });

    add({
        id: "ej-boxout-closeout",
        name: "Closeout, bloqueo del tirador y captura",
        concepts: ["box-out", "captura", "closeout"],
        works: ["Closeout", "Bloqueo del tirador", "Captura"],
        short: "Cerrar al tirador, bloquearlo cuando va al rebote y capturar",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Encadenar la defensa del tiro con el rebote: closeout corto, mano arriba al tiro y bloqueo inmediato del tirador cuando entra al rebote, para terminar con la captura.",
        secondary: ["Mano arriba sin saltar al tirador", "Buscar al tirador apenas suelta", "Captura con las dos manos"],
        players: "De 3 a 12: entrenador pasador, tirador y defensor; rotan",
        organization: "El entrenador con balón en la cima. Tirador en el ala; defensor en la ayuda, dentro de la zona.",
        development: "El entrenador pasa al ala. El defensor cierra, sube la mano al tiro y, cuando el tirador entra al rebote, lo bloquea. Si captura, pasa al entrenador. Si el tirador gana el rebote, juega uno contra uno.",
        rules: ["El tirador tira siempre al recibir", "Después del tiro, el tirador va al rebote", "Captura defensiva = un punto"],
        cues: ["«¡Mano arriba!»", "«¡Buscalo!»", "«¡Dos manos!»"],
        errors: ["Quedarse mirando el tiro", "Saltar al tirador y quedar fuera de la jugada", "Dejar que el tirador entre por la línea de fondo"],
        corrections: ["Primer paso hacia el tirador apenas suelta", "Mano arriba con los pies en el piso", "Pivote hacia el lado por donde viene"],
        questions: ["¿Por qué el tirador es el más difícil de bloquear?", "¿Hacia dónde salió a rebotear?"],
        variants: ["Desde la esquina", "El tirador puede fintar y botar una vez", "Dos tiradores y dos defensores"],
        progressions: ["3 contra 3 de rebote defensivo"],
        regressions: ["El tirador entra al rebote caminando"],
        evaluation: ["Bloquea al tirador en 4 de 5", "Captura en 3 de 5"],
        board: {
            id: "boxout-closeout",
            title: "Closeout, bloqueo y captura",
            intro: "El entrenador con balón en la cima; el 2 en el ala derecha y X2 en la ayuda.",
            spec: T.spec({ e: E(8.4, 7.5), o2: O("2", 5.8, 1.8), x2: D("2", 3.8, 5.6) }, [
                { name: "Organización", note: "X2 en la ayuda, viendo balón y atacante.", ball: "e" },
                { name: "Pase y closeout", note: "El entrenador pasa al 2; X2 cierra con un closeout corto.", strokes: [["pass", "e", "o2"], ["rotation", "x2", [5.0, 2.6]]] },
                { name: "Tiro", note: "El 2 tira; X2 sube la mano sin saltar.", strokes: [["shot", "o2", HOOP]], texts: [{ x: 4.4, y: 3.4, text: "mano arriba", size: "s", color: RED }] },
                { name: "Bloqueo", note: "El 2 entra al rebote por la línea de fondo; X2 gira y lo bloquea.", texts: [], strokes: [["move", "o2", [4.6, 1.9], 0.3], ["move", "x2", [4.2, 2.6]]] },
                { name: "Captura", note: "X2 suelta el bloqueo y captura con las dos manos.", ball: "x2", strokes: [["move", "x2", [2.8, 5.4]]] }
            ])
        }
    });

    add({
        id: "ej-boxout-3c3",
        name: "3 contra 3 de rebote defensivo con salida",
        concepts: ["box-out", "captura"],
        works: ["Bloqueo de rebote", "Captura", "Pase de salida"],
        short: "Bloquear a los tres atacantes, capturar y salir",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 6, max: 12, minutes: [8, 10],
        materials: ["Balones", "Petos"], materialsText: "Un balón y petos de dos colores",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Aplicar el bloqueo de rebote en un contexto de juego: cada defensor bloquea a su atacante tras el tiro, el equipo captura y saca el balón con un pase de salida.",
        secondary: ["Hablar: cada uno nombra a su atacante", "Bloquear también al que está lejos del balón", "Pase de salida hacia la banda"],
        players: "De 6 a 12 en tríos; el entrenador tira",
        organization: "Tres atacantes en el perímetro (dos alas y una esquina) con sus defensores. El entrenador con balón en la cima.",
        development: "El entrenador tira. Los defensores bloquean y capturan; si capturan, dan un pase de salida a un compañero que se abre hacia la banda. Si el ataque gana el rebote, juega hasta canasta. Se cuenta: captura y salida = dos puntos para la defensa; rebote ofensivo = un punto para el ataque.",
        rules: ["Ningún defensor puede ir al balón sin bloquear antes", "El pase de salida tiene que ir hacia la banda", "Cinco tiros y cambian"],
        cues: ["«¡Mi hombre!»", "«¡Contacto!»", "«¡Salida!»"],
        errors: ["Defensores que van todos al balón y dejan atacantes libres", "Olvidarse del atacante de la esquina", "Capturar y botar en medio de la zona"],
        corrections: ["Congelar y preguntar a quién tenía que bloquear cada uno", "Asignar al defensor de la esquina el bloqueo por la línea de fondo", "Pivotar hacia afuera antes de pasar"],
        questions: ["¿Quién quedó sin bloquear?", "¿Por dónde conviene sacar el balón?"],
        variants: ["Tiros de los atacantes en lugar del entrenador", "4 contra 4", "Contraataque 3 contra 2 tras la captura"],
        progressions: ["Guerra de rebote 2 contra 2 cerca del aro"],
        regressions: ["2 contra 2 con un solo lado"],
        evaluation: ["Los tres atacantes bloqueados en 4 de 5", "Captura y salida en 3 de 5"],
        board: {
            id: "boxout-3c3",
            title: "Rebote defensivo 3 contra 3",
            intro: "El 1 y el 2 en las alas, el 3 en la esquina derecha, cada uno con su defensor. El entrenador tira desde la cima.",
            spec: T.spec({ e: E(9.0, 7.5), o1: O("1", 6.6, 4.2), x1: D("1", 5.8, 4.8), o2: O("2", 6.6, 10.8), x2: D("2", 5.8, 10.2), o3: O("3", 1.4, 1.2), x3: D("3", 1.5, 2.2) }, [
                { name: "Organización", note: "Cada defensor entre su atacante y el aro.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira.", strokes: [["shot", "e", HOOP]] },
                { name: "Bloqueo", note: "Los tres defensores salen al contacto y giran de espaldas a su atacante.", strokes: [["move", "x1", [6.0, 4.6]], ["move", "x2", [6.0, 10.4]], ["move", "x3", [1.5, 1.8]]], texts: [{ x: 7.4, y: 7.5, text: "contacto", size: "s", color: RED }] },
                { name: "Captura", note: "X1 suelta el bloqueo y captura el rebote.", texts: [], ball: "x1", strokes: [["move", "x1", [3.0, 6.2]]] },
                { name: "Apertura", note: "X2 se abre hacia la banda para recibir.", strokes: [["cut", "x2", [5.4, 13.4]]] },
                { name: "Salida", note: "X1 pivota hacia afuera y da el pase de salida a X2.", strokes: [["pass", "x1", "x2"]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Captura
    // ------------------------------------------------------------------
    add({
        id: "ej-captura-tablero",
        name: "Lanzar al tablero, capturar arriba y proteger",
        concepts: ["captura"],
        works: ["Captura con dos manos", "Caída equilibrada", "Protección del balón"],
        short: "Atrapar en el punto más alto y proteger el balón al caer",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 12, minutes: [5, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Capturar el rebote con las dos manos en el punto más alto del salto, caer con la base ancha y llevar el balón al mentón con los codos afuera para protegerlo.",
        secondary: ["Saltar hacia el balón, no esperarlo", "Dedos abiertos y agarre fuerte", "Pivote hacia afuera antes de pasar"],
        players: "De 1 a 12, dos o tres por aro",
        organization: "Un jugador con balón al costado del aro; el entrenador o un compañero en el ala para recibir el pase de salida.",
        development: "El jugador lanza el balón alto contra el tablero, salta y lo atrapa con las dos manos en el punto más alto. Cae con la base ancha, lleva el balón al mentón, pivota hacia afuera y pasa al ala. Diez repeticiones y cambia.",
        rules: ["El balón no puede picar", "Captura siempre con las dos manos", "Pivote hacia afuera antes del pase"],
        cues: ["«¡Arriba, dos manos!»", "«¡Mentón y codos!»", "«¡Caé ancho!»"],
        errors: ["Atrapar con el balón ya bajando", "Caer con los pies juntos y perder el equilibrio", "Bajar el balón a la cintura"],
        corrections: ["Salir al balón con los brazos extendidos", "Marcar en el piso el ancho de la caída", "Apretar el balón contra el mentón al tocar el piso"],
        questions: ["¿En qué momento del salto agarrás el balón?", "¿Por qué los codos van afuera?"],
        variants: ["Lanzar desde más lejos para que el rebote sea largo", "Un compañero toca el balón al caer para probar la protección", "Captura con un salto a dos pies y otro a un pie"],
        progressions: ["Captura y pase de salida", "Saltos encadenados con balón"],
        regressions: ["Captura sin salto, con el balón lanzado más bajo"],
        evaluation: ["Captura arriba en 8 de 10", "Nunca baja el balón a la cintura"],
        board: {
            id: "captura-tablero",
            title: "Capturar arriba y proteger",
            intro: "El 4 con balón al costado izquierdo del aro; el entrenador en el ala izquierda.",
            spec: T.spec({ o4: O("4", 2.8, 9.4), e: E(6.2, 13.0) }, [
                { name: "Organización", note: "El 4 con balón al costado del aro.", ball: "o4" },
                { name: "Lanzamiento", note: "Lanza alto contra el tablero.", strokes: [["shot", "o4", HOOP]] },
                { name: "Captura", note: "Salta y atrapa con las dos manos en el punto más alto.", ball: "o4", strokes: [["move", "o4", [2.2, 8.6]]], texts: [{ x: 3.0, y: 10.2, text: "dos manos arriba", size: "s", color: ORANGE }] },
                { name: "Proteger", note: "Cae con la base ancha y el balón al mentón, codos afuera.", texts: [{ x: 3.0, y: 10.2, text: "mentón y codos", size: "s", color: ORANGE }] },
                { name: "Pase de salida", note: "Pivota hacia afuera y pasa al ala.", texts: [], strokes: [["pass", "o4", "e"]] }
            ])
        }
    });

    add({
        id: "ej-captura-salida",
        name: "Captura y pase de salida al contraataque",
        concepts: ["captura"],
        works: ["Captura", "Pivote hacia afuera", "Pase de salida"],
        short: "Capturar, girar hacia la banda y pasar al que se abre",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8], court: "full",
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "aplicacion", tipo: "global",
        objective: "Convertir la captura en el inicio del contraataque: capturar con las dos manos, pivotar hacia la banda del lado del balón y dar el pase de salida al compañero que se abre a la altura de la línea de tiros libres.",
        secondary: ["Mirar hacia afuera antes de caer", "Pase de salida por encima de la cabeza o de pecho", "El receptor recibe de costado, mirando al aro contrario"],
        players: "De 2 a 12: reboteador y receptor de salida; rotan",
        organization: "El entrenador con balón en la línea de tiros libres. Reboteador en la zona; receptor en la banda a la altura de la línea de tiros libres.",
        development: "El entrenador tira. El reboteador captura, pivota hacia la banda y pasa al receptor, que avanza botando hasta la mitad de cancha. Cambian de lado en cada repetición.",
        rules: ["El reboteador no bota antes del pase", "El receptor espera abierto en la banda, no viene al balón", "El pase de salida sale antes de dos segundos"],
        cues: ["«¡Captura y mirá afuera!»", "«¡Pivote a la banda!»", "«¡Salida!»"],
        errors: ["Botar en la zona antes de pasar", "Pivotar hacia el centro, entre rivales", "Receptor que se acerca y tapa la línea de pase"],
        corrections: ["Contar dos segundos en voz alta", "Pivotar siempre hacia la banda del lado del balón", "Receptor quieto en la banda hasta recibir"],
        questions: ["¿Hacia qué lado pivotaste y por qué?", "¿Dónde tiene que estar el receptor?"],
        variants: ["Con un defensor que presiona al reboteador", "Receptor que puede cortar al centro", "Pase largo directo si el receptor corre"],
        progressions: ["3 contra 3 de rebote defensivo con salida"],
        regressions: ["Sin tiro: el entrenador lanza el balón al tablero"],
        evaluation: ["Pase de salida en menos de dos segundos en 4 de 5", "Pivote hacia la banda siempre"],
        board: {
            id: "captura-salida",
            title: "Captura y salida",
            intro: "El entrenador tira desde la línea de tiros libres. El 5 en la zona; el 1 en la banda derecha.",
            spec: T.spec({ e: E(6.0, 7.5), o5: O("5", 3.2, 5.6), o1: O("1", 5.8, 0.6) }, [
                { name: "Organización", note: "El 5 en la zona; el 1 abierto en la banda.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira.", strokes: [["shot", "e", HOOP]] },
                { name: "Captura", note: "El 5 captura con las dos manos.", ball: "o5", strokes: [["move", "o5", [2.4, 6.6]]] },
                { name: "Pivote y pase", note: "El 5 pivota hacia la banda y da el pase de salida al 1.", strokes: [["pass", "o5", "o1"]] },
                { name: "Avance", note: "El 1 avanza botando hacia la mitad de cancha.", strokes: [["dribble", "o1", [12.0, 1.6]]] }
            ], { view: { court: "full", rotation: 90 } })
        }
    });

    // ------------------------------------------------------------------
    // Rebote ofensivo: palmeo y segundo salto
    // ------------------------------------------------------------------
    add({
        id: "ej-palmeo-continuo",
        name: "Palmeos continuos contra el tablero",
        concepts: ["tip", "segundo-salto"],
        works: ["Palmeo con una mano", "Saltos encadenados", "Control del balón con la punta de los dedos"],
        short: "Mantener el balón vivo con la punta de los dedos y volver a saltar",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [4, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Palmear el balón contra el tablero con una mano y el brazo extendido, tocándolo en el punto más alto, y volver a saltar enseguida para tocarlo otra vez; al final, palmear al aro.",
        secondary: ["Toque con la punta de los dedos, no con la palma", "Caer y saltar sin pausa", "Alternar las manos en series"],
        players: "De 1 a 12, uno o dos por lado del aro",
        organization: "Un jugador con balón al costado del tablero.",
        development: "El jugador lanza el balón contra el tablero y lo palmea de vuelta al tablero sin agarrarlo, una y otra vez. Al décimo toque, palmea al aro. Series con la mano derecha, la izquierda y alternadas.",
        rules: ["El balón no se agarra ni pica", "Diez toques seguidos antes del palmeo final", "Si el balón cae, se empieza la cuenta de nuevo"],
        cues: ["«¡Dedos, no palma!»", "«¡Arriba y otra vez!»", "«¡Brazo largo!»"],
        errors: ["Golpear con la palma y perder el control", "Esperar en el piso a que baje el balón", "Flexionar el brazo y tocar bajo"],
        corrections: ["Dedos abiertos y muñeca firme", "Saltar mientras el balón sube", "Tocar con el brazo totalmente extendido"],
        questions: ["¿Qué parte de la mano controla mejor el balón?", "¿Cuándo saltás: cuando el balón sube o cuando baja?"],
        variants: ["Con la mano no hábil", "Contra reloj: toques en 30 segundos", "Palmeo final del otro lado del aro"],
        progressions: ["Palmeo tras el tiro del entrenador"],
        regressions: ["Lanzar y agarrar arriba, sin palmear"],
        evaluation: ["Diez toques seguidos con cada mano", "Palmeo final convertido en 3 de 5"],
        board: {
            id: "palmeo-continuo",
            title: "Palmeos continuos",
            intro: "El 4 al costado izquierdo del tablero, con balón.",
            spec: T.spec({ o4: O("4", 2.2, 9.2) }, [
                { name: "Organización", note: "El 4 al costado del tablero.", ball: "o4" },
                { name: "Palmeo al tablero", note: "Palmea el balón contra el tablero con una mano y el brazo extendido.", strokes: [["arrow", "o4", [1.3, 8.6]]], texts: [{ x: 3.2, y: 9.8, text: "punta de los dedos", size: "s", color: ORANGE }] },
                { name: "Volver a saltar", note: "Cae y vuelve a saltar sin pausa para el siguiente toque.", texts: [{ x: 3.2, y: 9.8, text: "x10 toques", size: "s", color: ORANGE }] },
                { name: "Palmeo al aro", note: "Al décimo toque, palmea al aro.", texts: [], strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-palmeo-tiro",
        name: "Palmeo tras el tiro del entrenador desde el lado débil",
        concepts: ["tip", "segundo-salto"],
        works: ["Palmeo", "Lectura del rebote largo", "Segundo salto"],
        short: "Llegar desde el lado débil y palmear en el punto más alto",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Varios balones para el entrenador",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Atacar el rebote ofensivo desde el lado contrario al tiro, moverse mientras el balón está en el aire y palmearlo con una mano en el punto más alto; si no entra, volver a saltar.",
        secondary: ["Moverse con el tiro, no después", "Palmeo con el brazo extendido", "Segundo salto inmediato si falla"],
        players: "De 1 a 12 en fila en el lado débil; el entrenador tira",
        organization: "El entrenador tira desde el ala derecha. Los jugadores, en fila, al costado izquierdo de la zona.",
        development: "El entrenador tira. El jugador arranca con el tiro hacia el aro y palmea el rebote. Si no convierte, vuelve a saltar enseguida (sin agarrar) hasta convertir o hasta tres intentos. Después se pregunta hacia dónde cayó el rebote.",
        rules: ["Se arranca cuando sale el tiro, no antes", "Solo palmeo: no se agarra el balón", "Tres intentos como máximo"],
        cues: ["«¡Andá con el tiro!»", "«¡Punta de dedos!»", "«¡Otra vez!»"],
        errors: ["Esperar a ver si entra", "Saltar debajo del aro y quedar sin ángulo", "Caer y quedarse quieto tras el primer palmeo"],
        corrections: ["Salir al rebote en cuanto el balón deja la mano del tirador", "Saltar un paso delante del aro, hacia el balón", "Caer con las rodillas flexionadas, listo para saltar"],
        questions: ["¿Hacia dónde cae el balón cuando el tiro viene del otro costado?", "¿Qué hiciste cuando no entró el primer palmeo?"],
        variants: ["Tiros desde distintos lugares", "Con un defensor pasivo", "Palmeo para pasar a un compañero en lugar de al aro"],
        progressions: ["Palmear contra el bloqueo del defensor", "Lucha por el segundo salto"],
        regressions: ["El entrenador lanza el balón al tablero desde cerca"],
        evaluation: ["Sale con el tiro en 5 de 5", "Convierte en dos intentos o menos en 3 de 5"],
        board: {
            id: "palmeo-tiro",
            title: "Palmeo desde el lado débil",
            intro: "El entrenador tira desde el ala derecha. El 4 en el costado izquierdo de la zona.",
            spec: T.spec({ e: E(5.6, 3.4), o4: O("4", 3.4, 10.0) }, [
                { name: "Organización", note: "El 4 en el lado contrario al tiro.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira; el 4 arranca mientras el balón está en el aire.", strokes: [["shot", "e", HOOP], ["cut", "o4", [2.2, 8.8]]] },
                { name: "Palmeo", note: "Palmea con una mano en el punto más alto.", ball: "o4", strokes: [["shot", "o4", HOOP]] },
                { name: "Segundo salto", note: "Si no entra, cae con las rodillas flexionadas y vuelve a saltar enseguida.", texts: [{ x: 3.2, y: 9.6, text: "2.º salto", size: "s", color: ORANGE }] }
            ])
        }
    });

    add({
        id: "ej-palmeo-bloqueo",
        name: "Ganar el lado al defensor que bloquea y palmear",
        concepts: ["tip", "box-out"],
        works: ["Rebote ofensivo contra el bloqueo", "Giro para ganar el lado", "Palmeo"],
        short: "Evitar el bloqueo con un giro y palmear",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Ganar el rebote ofensivo contra un defensor que bloquea: no quedarse detrás de él, girar sobre el contacto para ganar el lado y palmear el balón. El defensor, a su vez, practica sostener el bloqueo.",
        secondary: ["Moverse antes de que el defensor haga contacto", "Giro sobre el contacto, sin empujar", "Palmeo con la mano lejos del defensor"],
        players: "De 3 a 12: atacante, defensor y entrenador que tira",
        organization: "Atacante al costado izquierdo de la zona con su defensor entre él y el aro. El entrenador con balón en la línea de tiros libres.",
        development: "El entrenador tira. El defensor bloquea; el atacante gira sobre el contacto para ganar el lado y palmea o captura. Punto para quien gane el rebote. Cambian de rol tras cinco tiros.",
        rules: ["Prohibido empujar con las manos (ataque y defensa)", "El atacante puede palmear o capturar", "Si el balón entra en el primer tiro, se repite"],
        cues: ["«¡No te quedes detrás!»", "«¡Girá sobre él!»", "«¡Mano lejos!»"],
        errors: ["Empujar al defensor por la espalda", "Quedarse quieto esperando el balón", "Palmear con la mano del lado del defensor"],
        corrections: ["Brazos arriba y giro sobre el hombro del defensor", "Arrancar cuando sale el tiro", "Palmear con la mano que queda libre"],
        questions: ["¿En qué momento te conviene girar?", "¿Qué hizo el defensor para que no pudieras pasar?"],
        variants: ["Desde el lado del tiro", "Dos atacantes contra un defensor", "El defensor puede elegir capturar o palmear afuera"],
        progressions: ["Guerra de rebote 2 contra 2 cerca del aro"],
        regressions: ["Defensor que solo hace contacto, sin sostener"],
        evaluation: ["Gana el lado en 2 de 5 contra un defensor activo", "Sin faltas con las manos"],
        board: {
            id: "palmeo-bloqueo",
            title: "Ganar el lado y palmear",
            intro: "El 4 en el costado izquierdo con X4 entre él y el aro. El entrenador tira desde la línea de tiros libres.",
            spec: T.spec({ e: E(6.4, 7.5), o4: O("4", 3.6, 10.6), x4: D("4", 2.8, 9.6) }, [
                { name: "Organización", note: "X4 entre el 4 y el aro.", ball: "e" },
                { name: "Tiro y bloqueo", note: "El entrenador tira; X4 sale al contacto y bloquea.", strokes: [["shot", "e", HOOP], ["move", "x4", [3.1, 9.9]]] },
                { name: "Giro", note: "El 4 gira sobre el contacto, por el lado del centro, y gana la posición.", strokes: [["move", "o4", [2.4, 8.8], 0.8]] },
                { name: "Palmeo", note: "Palmea con la mano lejos de X4.", ball: "o4", strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-segundo-salto-balon",
        name: "Saltos encadenados con balón al tablero",
        concepts: ["segundo-salto", "captura"],
        works: ["Segundo salto", "Captura en el aire", "Finalización sin bajar el balón"],
        short: "Capturar, caer y volver a saltar sin bajar el balón",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [4, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "desarrollo", tipo: "restricciones", solo: true,
        objective: "Encadenar dos saltos con el menor tiempo de contacto en el piso: capturar el balón arriba, caer con las rodillas flexionadas y volver a saltar para terminar sin bajar el balón de la altura de los hombros.",
        secondary: ["Caída suave y elástica", "Balón siempre por encima de los hombros", "Finalización contra el tablero"],
        players: "De 1 a 12, dos o tres por aro",
        organization: "Un jugador con balón frente al aro, a un paso de él.",
        development: "El jugador lanza el balón contra el tablero, lo captura en el aire, cae y vuelve a saltar enseguida para finalizar sin bajar el balón. Diez repeticiones; se cuentan las que salen sin pausa entre saltos.",
        rules: ["El balón no baja de los hombros", "Sin pausa entre la caída y el segundo salto", "Final contra el tablero"],
        cues: ["«¡Piso caliente!»", "«¡Balón arriba!»", "«¡Rápido, no alto!»"],
        errors: ["Bajar el balón al caer y que lo roben", "Flexionar mucho y tardar en el segundo salto", "Buscar saltar más alto en lugar de más rápido"],
        corrections: ["Mantener los brazos arriba en la caída", "Flexión corta, como un resorte", "Cronometrar el tiempo entre los dos saltos"],
        questions: ["¿Qué gana el que salta segundo más rápido?", "¿Dónde tiene que estar el balón cuando caés?"],
        variants: ["Con un compañero que molesta con un escudo", "Lanzamiento al aro en vez de al tablero", "Tres saltos seguidos"],
        progressions: ["Lucha por el segundo salto"],
        regressions: ["Saltos encadenados sin balón, tocando el tablero"],
        evaluation: ["8 de 10 sin pausa entre saltos", "Balón arriba en todas las repeticiones"],
        board: {
            id: "segundo-salto-balon",
            title: "Saltos encadenados con balón",
            intro: "El 5 con balón al costado izquierdo del aro.",
            spec: T.spec({ o5: O("5", 2.6, 8.8) }, [
                { name: "Organización", note: "El 5 con balón a un paso del aro.", ball: "o5" },
                { name: "Lanzamiento", note: "Lanza contra el tablero.", strokes: [["shot", "o5", HOOP]] },
                { name: "Primer salto", note: "Captura en el aire y cae con las rodillas flexionadas, el balón arriba.", ball: "o5", texts: [{ x: 3.4, y: 9.4, text: "1.º salto", size: "s", color: ORANGE }] },
                { name: "Segundo salto", note: "Vuelve a saltar enseguida y finaliza sin bajar el balón.", texts: [{ x: 3.4, y: 9.4, text: "2.º salto", size: "s", color: ORANGE }], strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-segundo-salto-lucha",
        name: "Lucha por el segundo salto",
        concepts: ["segundo-salto", "tip"],
        works: ["Segundo salto", "Palmeo en lucha", "Rebote con contacto"],
        short: "Ganar el rebote con el salto más rápido, no con el más alto",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón para el entrenador",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "Ganar un rebote disputado con el segundo salto: tras el primer toque compartido, el que vuelve a saltar antes se queda con el balón y finaliza.",
        secondary: ["Primer toque para mantener el balón vivo", "Caída lista para saltar otra vez", "Finalizar sin bajar el balón"],
        players: "De 2 a 12 en parejas; el entrenador tira",
        organization: "Dos jugadores a los costados del aro, uno de cada equipo. El entrenador lanza alto al tablero desde la línea de tiros libres.",
        development: "El entrenador lanza alto. Los dos saltan; el balón se puede palmear pero no agarrar en el primer salto. Gana el que lo captura o palmea al aro con el segundo salto. Se juega a cinco puntos.",
        rules: ["En el primer salto solo se palmea", "Contacto legal: sin agarrar ni empujar", "Canasta tras el segundo salto = dos puntos"],
        cues: ["«¡Tocala y otra vez!»", "«¡Primero el que vuelve!»", "«¡Balón arriba!»"],
        errors: ["Caer con las piernas rectas y tardar", "Mirar dónde cae el balón en vez de saltar", "Agarrar en el primer salto y perder el balón en la lucha"],
        corrections: ["Caer flexionado, listo para el resorte", "Seguir el balón con las manos arriba", "Primer toque hacia uno mismo, lejos del rival"],
        questions: ["¿Quién ganó: el que saltó más alto o el más rápido?", "¿Hacia dónde palmeaste el primer toque?"],
        variants: ["Tres jugadores a la vez", "Lanzamiento al aro, no al tablero", "Con un defensor que bloquea antes del salto"],
        progressions: ["Guerra de rebote 2 contra 2 cerca del aro"],
        regressions: ["Sin rival: segundo salto contra reloj"],
        evaluation: ["Gana el segundo salto en 3 de 5", "Primer toque hacia uno mismo"],
        board: {
            id: "segundo-salto-lucha",
            title: "Lucha por el segundo salto",
            intro: "El 4 y X5 a los costados del aro. El entrenador lanza desde la línea de tiros libres.",
            spec: T.spec({ e: E(6.0, 7.5), o4: O("4", 2.8, 6.2), x5: D("5", 2.8, 8.8) }, [
                { name: "Organización", note: "Un jugador de cada equipo a los costados del aro.", ball: "e" },
                { name: "Lanzamiento", note: "El entrenador lanza alto al tablero.", strokes: [["shot", "e", HOOP]] },
                { name: "Primer salto", note: "Los dos saltan: solo se palmea.", texts: [{ x: 3.6, y: 7.5, text: "1.º salto", size: "s", color: ORANGE }] },
                { name: "Segundo salto", note: "El 4 vuelve a saltar antes y se queda con el balón.", ball: "o4", texts: [{ x: 3.6, y: 7.5, text: "2.º salto", size: "s", color: ORANGE }], strokes: [["move", "o4", [2.2, 7.0]]] },
                { name: "Finalización", note: "El 4 finaliza sin bajar el balón.", texts: [], strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-guerra-rebote",
        name: "Guerra de rebote 2 contra 2 cerca del aro",
        concepts: ["box-out", "captura", "tip", "segundo-salto"],
        works: ["Bloqueo de rebote", "Rebote ofensivo", "Palmeo y segundo salto"],
        short: "Disputar cada rebote: bloquear y capturar o ganar el lado y palmear",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones", "Petos"], materialsText: "Un balón y petos de dos colores",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Transferir los cuatro fundamentos del rebote a una situación de juego cerca del aro: la defensa bloquea y captura, el ataque busca ganar el lado, palmear y saltar otra vez.",
        secondary: ["Cada defensor bloquea a su atacante", "El ataque no se queda detrás del bloqueo", "Seguir jugando hasta canasta o captura"],
        players: "De 4 a 12 en parejas; el entrenador tira",
        organization: "Dos parejas a los costados de la zona, cada defensor entre su atacante y el aro. El entrenador con balón en la cima.",
        development: "El entrenador tira. La defensa bloquea y busca capturar y pasar al entrenador; el ataque intenta palmear o capturar y finalizar. El juego sigue hasta canasta o captura defensiva. Captura y pase al entrenador = un punto para la defensa; canasta de rebote ofensivo = dos puntos para el ataque.",
        rules: ["Sin agarrar ni empujar con las manos", "El ataque no puede salir de la zona", "Se cambia de rol cada cinco tiros"],
        cues: ["«¡Contacto!»", "«¡Girá y ganá el lado!»", "«¡Otra vez!»"],
        errors: ["Defensores que van al balón sin bloquear", "Atacantes que esperan detrás del defensor", "Bajar el balón tras capturar"],
        corrections: ["Contar «uno» al contacto antes de mirar el balón", "Girar sobre el contacto apenas sale el tiro", "Balón al mentón y codos afuera"],
        questions: ["¿Qué equipo hizo el contacto primero?", "¿Cómo ganaste el lado?"],
        variants: ["3 contra 3", "Tiros de los atacantes", "La defensa tiene que sacar el contraataque tras la captura"],
        progressions: ["3 contra 3 de rebote defensivo con salida"],
        regressions: ["1 contra 1 con un solo lado"],
        evaluation: ["La defensa bloquea a los dos atacantes en 4 de 5", "El ataque gana el lado al menos una vez cada cinco tiros"],
        board: {
            id: "guerra-rebote",
            title: "Guerra de rebote 2 contra 2",
            intro: "Dos parejas a los costados de la zona. El entrenador tira desde la cima.",
            spec: T.spec({ e: E(7.0, 7.5), o4: O("4", 4.0, 4.6), x4: D("4", 3.2, 5.4), o5: O("5", 4.0, 10.4), x5: D("5", 3.2, 9.6) }, [
                { name: "Organización", note: "Cada defensor entre su atacante y el aro.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira.", strokes: [["shot", "e", HOOP]] },
                { name: "Bloqueo y ataque al rebote", note: "Los defensores hacen contacto; el 5 gira sobre X5 por el lado del centro y gana la posición.", strokes: [["move", "x4", [3.5, 5.1]], ["move", "x5", [3.5, 9.9]], ["move", "o5", [2.4, 8.6], 0.9]] },
                { name: "Palmeo", note: "El 5 palmea; si no entra, vuelve a saltar.", ball: "o5", strokes: [["shot", "o5", HOOP]], texts: [{ x: 3.4, y: 7.5, text: "otra vez", size: "s", color: ORANGE }] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-rebote",
        area: "rebote",
        name: "Rebote",
        subtitle: "Ejercicios para bloquear el rebote, capturar, palmear y ganar el segundo salto, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
