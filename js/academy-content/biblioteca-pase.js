/*
 * Basket Lab · Biblioteca de ejercicios · Pase y recepción
 *
 * Ejercicios para los conceptos del área «Pase y recepción». Cada ejercicio declara los conceptos
 * que trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta).
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15). En la imagen,
 * y bajo queda a la derecha. Un jugador que mira hacia el aro tiene la mano derecha del lado de y
 * bajo; uno que corre hacia mitad de cancha, del lado de y alto.
 * Un pase a un compañero que se mueve se dibuja hacia el punto donde lo recibe.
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

    var O = T.O, D = T.D, HOOP = T.HOOP;
    var FULL = { court: "full", rotation: 90 };
    var HOOP_FAR = [26.425, 7.5];

    var defs = [];
    function add(c) { defs.push(c); }

    // ------------------------------------------------------------------
    // Técnica de pase, recepción y precisión
    // ------------------------------------------------------------------
    add({
        id: "ej-parejas-tecnica",
        name: "Parejas: pecho, picado y por encima de la cabeza",
        concepts: ["pase-pecho", "pase-picado", "pase-cabeza"],
        works: ["Pase de pecho", "Pase picado", "Pase por encima de la cabeza", "Recepción"],
        short: "Técnica de los tres pases básicos",
        cats: ["Mini", "U13", "U15"], level: "Inicial", min: 2, max: 20, minutes: [8, 10], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Pasar y recibir con buena técnica los tres pases básicos, a una distancia que se va alargando.",
        secondary: ["Recepción con las manos como blanco", "Paso hacia el compañero al pasar", "Pulgares hacia abajo al terminar"],
        players: "De 2 a 20, en parejas",
        organization: "Parejas enfrentadas a unos 4 metros, a lo ancho de la cancha. Un balón por pareja.",
        development: "Series de 10 pases de cada tipo: de pecho, picado (bota a dos tercios del camino, más cerca del receptor) y por encima de la cabeza. El que recibe muestra las manos como blanco. Cada 10 pases correctos, los dos dan un paso atrás.",
        rules: ["El receptor muestra las manos antes de que salga el pase", "Se pasa dando un paso hacia el compañero", "Si el balón cae, la serie vuelve a cero"],
        cues: ["«¡Paso y empujá!»", "«¡Pulgares abajo al final!»", "«¡Manos de blanco!»"],
        errors: ["Pasar solo con los brazos, sin dar el paso", "Picado que bota cerca del pasador y llega a los tobillos", "Recibir con los brazos rígidos"],
        corrections: ["Pedir que el pie de adelante apunte al compañero", "Marcar con un cono el punto de bote, a dos tercios del camino", "Amortiguar llevando el balón hacia el pecho al recibir"],
        questions: ["¿Dónde tiene que botar el picado para que llegue a la cintura?", "¿Cuándo conviene el pase por encima de la cabeza?"],
        variants: ["Solo con la mano débil empujando", "Con dos balones: uno de pecho y otro picado a la vez", "Contra reloj: cuántos pases buenos en 30 segundos"],
        progressions: ["Al blanco: el receptor marca dónde quiere el balón", "Triángulo: pasá y seguí tu pase"],
        regressions: ["Distancia de 2 a 3 metros", "Balón más liviano"],
        evaluation: ["10 pases seguidos sin que el balón caiga, de cada tipo", "Picado que llega entre la cintura y la rodilla", "Paso hacia el compañero en cada pase"],
        board: {
            id: "parejas-tecnica",
            title: "Parejas: los tres pases básicos",
            intro: "Tres parejas a lo ancho de la cancha. La pizarra sigue el balón de la primera.",
            spec: T.spec({ o1: O("1", 4.5, 2.5), o2: O("2", 4.5, 6.5), o3: O("3", 7.5, 2.5), o4: O("4", 7.5, 6.5), o5: O("5", 10.5, 2.5), o6: O("6", 10.5, 6.5) }, [
                { name: "Organización", note: "Parejas enfrentadas a unos 4 metros. Un balón por pareja.", ball: "o1" },
                { name: "Pase de pecho", note: "Paso hacia el compañero y empuje con las dos manos; al terminar, pulgares hacia abajo.", strokes: [["pass", "o1", "o2"]] },
                { name: "Recepción", note: "El 2 mostró las manos como blanco antes del pase y amortigua llevando el balón al pecho.", texts: [{ x: 3.4, y: 6.5, text: "manos", size: "s", color: "#1d4ed8" }] },
                { name: "Pase picado", note: "Bota a dos tercios del camino, más cerca del receptor, y llega a la cintura.", texts: [], strokes: [["pass", "o2", "o1"]] },
                { name: "Por encima de la cabeza", note: "Balón arriba, sin llevarlo detrás de la nuca; empuje de muñecas.", strokes: [["pass", "o1", "o2"]] },
                { name: "Un paso atrás", note: "Cada 10 pases buenos, los dos se alejan un paso.", strokes: [["move", "o1", [4.5, 1.6]], ["move", "o2", [4.5, 7.4]]] }
            ])
        }
    });

    add({
        id: "ej-blanco-manos",
        name: "Al blanco: el receptor marca dónde quiere el balón",
        concepts: ["pase-pecho", "pase-picado"],
        works: ["Precisión", "Pase de pecho", "Pase picado", "Comunicación"],
        short: "Pasar justo donde lo pide el compañero",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 20, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "analitico",
        objective: "Pasar con precisión a la mano que muestra el receptor: al pecho, a un costado o abajo.",
        secondary: ["Elegir el tipo de pase según el blanco", "Recibir con la mano lejos de un defensor imaginario", "Concentración"],
        players: "De 2 a 20, en parejas",
        organization: "Parejas a unos 5 metros. El receptor marca el blanco con una mano: al pecho, a un costado o abajo.",
        development: "El receptor cambia el blanco antes de cada pase. Pase que llega a la mano marcada: un punto. A los 20 pases cambian roles. Gana la pareja con más puntos.",
        rules: ["El blanco se muestra antes de que el pasador levante el balón", "Blanco abajo: solo pase picado", "El receptor no se mueve para buscar el balón"],
        cues: ["«¡Mirá la mano, no la cara!»", "«¡Abajo es picado!»", "«¡Pase tenso, no bombeado!»"],
        errors: ["Pasar siempre al pecho aunque el blanco esté a un costado", "Picado demasiado fuerte que rebota alto", "Pase lento y bombeado"],
        corrections: ["Decir en voz alta el blanco antes de pasar", "Bajar la fuerza y botar más cerca del receptor", "Empuje corto con las muñecas, el balón va recto"],
        questions: ["¿Por qué el receptor pediría el balón a un costado?", "¿Qué pase usás si te lo piden abajo?"],
        variants: ["El receptor marca el blanco y lo cambia en el último momento", "A más distancia", "Con un defensor pasivo al lado del receptor"],
        progressions: ["Triángulo: pasá y seguí tu pase"],
        regressions: ["Solo dos blancos: pecho y abajo"],
        evaluation: ["15 de 20 pases a la mano marcada", "Elige el picado cada vez que el blanco está abajo"],
        board: {
            id: "blanco-manos",
            title: "Al blanco",
            intro: "Dos parejas; la pizarra sigue la primera. El texto junto al receptor indica el blanco que marca.",
            spec: T.spec({ o1: O("1", 9.5, 4.5), o2: O("2", 4.5, 4.5), o3: O("3", 9.5, 10.5), o4: O("4", 4.5, 10.5) }, [
                { name: "Organización", note: "Parejas a unos 5 metros. El 2 es el receptor y marca el blanco con una mano.", ball: "o1" },
                { name: "Blanco al pecho", note: "El 2 muestra la mano al pecho: pase de pecho tenso.", texts: [{ x: 3.6, y: 4.5, text: "pecho", size: "s", color: "#f97316" }], strokes: [["pass", "o1", "o2"]] },
                { name: "Devolución", note: "El 2 devuelve y prepara el siguiente blanco.", texts: [], strokes: [["pass", "o2", "o1"]] },
                { name: "Blanco al costado", note: "Mano afuera, a la altura del hombro: el pase va a esa mano, lejos del cuerpo.", texts: [{ x: 3.6, y: 3.2, text: "costado", size: "s", color: "#f97316" }], strokes: [["pass", "o1", [4.6, 3.6]]] },
                { name: "Blanco abajo", note: "Después de la devolución, el 2 marca abajo: pase picado que llega a la cintura. Punto si llega a la mano marcada.", ball: "o1", texts: [{ x: 3.6, y: 4.5, text: "abajo", size: "s", color: "#f97316" }], strokes: [["pass", "o1", "o2"]] },
                { name: "Cambio de roles", note: "A los 20 pases cambian roles y se suman los puntos.", texts: [] }
            ])
        }
    });

    add({
        id: "ej-triangulo-sigue",
        name: "Triángulo: pasá y seguí tu pase",
        concepts: ["pase-pecho", "pase-picado", "pase-cabeza"],
        works: ["Pase de pecho", "Pase picado", "Pase por encima de la cabeza", "Recepción con paso al balón"],
        short: "Pasar, moverse y recibir saliendo al balón",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 6, max: 15, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón (dos para avanzados); tres conos para los vértices",
        etapa: "desarrollo", tipo: "global",
        objective: "Encadenar pase, desplazamiento y recepción saliendo al encuentro del balón.",
        secondary: ["Pedir el balón con la voz y las manos", "Cambiar el tipo de pase según la consigna", "Orientarse hacia el siguiente compañero al recibir"],
        players: "De 6 a 15, en tres filas",
        organization: "Tres filas en los vértices de un triángulo de unos 5 metros de lado. El balón empieza en la fila 1.",
        development: "El que pasa sigue su pase y se ubica al final de la fila a la que pasó. El que recibe da un paso hacia el balón. El entrenador cambia el tipo de pase (pecho, picado, por encima de la cabeza) y el sentido de giro.",
        rules: ["Se recibe saliendo al balón, no esperándolo", "El pase lleva el nombre del receptor", "Al cambio de sentido, nadie se queda quieto"],
        cues: ["«¡Salí al balón!»", "«¡Nombre y manos!»", "«¡Pasá y corré!»"],
        errors: ["Esperar el balón parado", "Pasar y quedarse mirando", "Recibir de espaldas al siguiente compañero"],
        corrections: ["Marcar un paso de salida con un cono a un metro del vértice", "Contar los segundos que tarda en llegar a la otra fila", "Recibir con el pecho orientado al próximo pase"],
        questions: ["¿Qué gana el receptor saliendo al balón?", "¿Hacia dónde mirás cuando recibís?"],
        variants: ["Con dos balones a la vez", "Picado obligatorio en un lado del triángulo", "Con un defensor en el centro que solo puede tocar"],
        progressions: ["Cuadrado de 4 contra 1: pasar sin que la toque"],
        regressions: ["Triángulo más chico, sin cambio de sentido"],
        evaluation: ["Dos minutos sin que el balón caiga", "Todos los receptores salen al balón"],
        board: {
            id: "triangulo-sigue",
            title: "Triángulo: pasá y seguí tu pase",
            intro: "Tres vértices; en la práctica hay dos o tres jugadores por fila. El 4 espera en la fila del 1.",
            spec: T.spec({ o1: O("1", 9.0, 3.0), o4: O("4", 10.2, 2.2), o2: O("2", 5.0, 7.5), o3: O("3", 9.0, 12.0) }, [
                { name: "Organización", note: "Tres filas en triángulo, a unos 5 metros. El balón empieza en la fila del 1.", ball: "o1" },
                { name: "Pase de pecho y seguir", note: "El 1 pasa al 2 y corre al final de esa fila. El 2 sale un paso al balón.", strokes: [["pass", "o1", "o2"], ["move", "o1", [4.0, 8.4], 0.5]] },
                { name: "Picado y seguir", note: "El 2 se orienta hacia el 3 al recibir, pasa picado y sigue su pase.", strokes: [["pass", "o2", "o3"], ["move", "o2", [10.0, 12.8], 0.5]] },
                { name: "Por encima de la cabeza", note: "El 3 pasa por encima de la cabeza al 4, que salió de su fila, y sigue el pase.", strokes: [["pass", "o3", "o4"], ["move", "o3", [11.0, 1.4], 0.5]] },
                { name: "Cambio de sentido", note: "A la señal, el balón gira al revés. El que pasa sigue igual su pase." }
            ], { cones: [[9.0, 3.8], [5.8, 7.5], [9.0, 11.2]] })
        }
    });

    add({
        id: "ej-salida-cabeza",
        name: "Rebote y pase de salida por encima de la cabeza",
        concepts: ["pase-cabeza"],
        works: ["Pase por encima de la cabeza", "Rebote", "Pase de salida"],
        short: "Sacar el balón del rebote con un pase seguro",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "aplicacion", tipo: "global",
        objective: "Asegurar el rebote y sacar el balón con un pase por encima de la cabeza al compañero de la banda.",
        secondary: ["Proteger el balón arriba después del rebote", "Pivotar hacia afuera", "Pase al centro del que recibe"],
        players: "De 3 a 12, en grupos de tres",
        organization: "El entrenador tira desde la línea de tiros libres. Un reboteador bajo el aro, un receptor de salida en la banda y otro jugador en el centro.",
        development: "El entrenador tira; el reboteador toma el balón con dos manos, lo sube por encima de la cabeza, pivota hacia la banda y pasa al receptor de salida. Este pasa al compañero que corta al centro. Rotan los puestos.",
        rules: ["El balón no baja de la cabeza después del rebote", "El receptor de salida se ofrece en la banda, a la altura de la línea de tiros libres", "Sin botar hasta el segundo pase"],
        cues: ["«¡Arriba y afuera!»", "«¡Codos afuera!»", "«¡Pivoteá antes de pasar!»"],
        errors: ["Bajar el balón y que lo roben", "Pasar sin pivotar, a ciegas", "Llevar el balón detrás de la nuca antes de pasar"],
        corrections: ["El entrenador toca el balón si baja de la barbilla", "Pivotar mirando a la banda antes de pasar", "Empujar desde la frente con las muñecas"],
        questions: ["¿Por qué conviene pasar por arriba después de un rebote?", "¿Dónde se ofrece el receptor de salida?"],
        variants: ["Con un defensor que presiona al reboteador", "Salida hacia el otro lado", "Terminar con contraataque de 3 contra 0"],
        progressions: ["Rebote y béisbol al que corre"],
        regressions: ["El reboteador empieza con el balón en las manos"],
        evaluation: ["El balón no baja después del rebote", "Pase de salida a la mano del receptor, sin que este tenga que moverse"],
        board: {
            id: "salida-cabeza",
            title: "Rebote y pase de salida",
            intro: "El entrenador tira. El 1 rebotea, el 2 es el receptor de salida en la banda y el 3 corta al centro.",
            spec: T.spec({ e: T.coach(6.2, 7.5), o1: O("1", 2.8, 6.4), o2: O("2", 5.6, 0.9), o3: O("3", 9.6, 10.0) }, [
                { name: "Organización", note: "El entrenador con el balón en la línea de tiros libres. El 1 bajo el aro, el 2 en la banda y el 3 arriba.", ball: "e" },
                { name: "Tiro", note: "El entrenador tira; el 1 toma posición de rebote.", strokes: [["shot", "e", HOOP]] },
                { name: "Rebote arriba", note: "El 1 toma el balón con dos manos y lo deja por encima de la cabeza, con los codos afuera.", ball: "o1", strokes: [["move", "o1", [2.4, 6.6]]] },
                { name: "Pivote y pase por encima", note: "Pivota hacia la banda y pasa por encima de la cabeza al 2.", strokes: [["pass", "o1", "o2"]] },
                { name: "Corte al centro", note: "El 3 corta al centro para recibir el segundo pase.", strokes: [["cut", "o3", [9.0, 6.4]]] },
                { name: "Segundo pase", note: "El 2 pasa al 3. Después rotan: el 1 a la banda, el 2 al centro y el 3 al rebote.", strokes: [["pass", "o2", "o3"]] }
            ])
        }
    });

    add({
        id: "ej-beisbol-distancias",
        name: "Pase de béisbol: distancia y precisión",
        concepts: ["pase-beisbol"],
        works: ["Pase de béisbol", "Recepción de pases largos"],
        short: "Pase largo con una mano, tenso y preciso",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja; conos para marcar distancias",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Lanzar un pase de béisbol tenso y recto a 9 metros o más, que llegue a las manos del compañero.",
        secondary: ["Balón junto a la oreja, sostenido con las dos manos hasta el final", "Pie contrario adelante", "Recepción de un pase largo"],
        players: "De 2 a 16, en parejas",
        organization: "Parejas a unos 9 metros, a lo largo de la cancha. Conos para alargar la distancia.",
        development: "El pasador lleva el balón junto a la oreja con las dos manos, da un paso con el pie contrario a la mano que lanza y suelta con una mano, el codo arriba. El receptor recibe con dos manos. Cada 6 pases buenos, la pareja se aleja un cono.",
        rules: ["El balón no se suelta de la mano de apoyo hasta el último momento", "El pase no puede tocar el piso", "Se cuenta solo el pase que llega sin que el receptor salte"],
        cues: ["«¡Oreja y paso!»", "«¡Codo arriba!»", "«¡Seguí con la mano hacia el compañero!»"],
        errors: ["Pasar de costado (el balón gira y se va)", "Llevar el balón detrás de la cabeza", "Dar el paso con el pie del mismo lado"],
        corrections: ["Terminar con la palma mirando al piso y los dedos hacia el receptor", "Balón al lado de la oreja, no detrás", "Practicar el gesto sin balón: paso, codo y brazo"],
        questions: ["¿Por qué el balón se tuerce cuando pasás de costado?", "¿Cuándo usarías este pase en un partido?"],
        variants: ["Con la otra mano", "El receptor corriendo en línea recta", "A un aro: pase que entra en la zona marcada"],
        progressions: ["Rebote y béisbol al que corre"],
        regressions: ["Distancia de 6 metros", "Pase con dos manos por encima de la cabeza"],
        evaluation: ["6 de 8 pases tensos a 9 metros", "Paso con el pie contrario en todos los pases"],
        board: {
            id: "beisbol-distancias",
            title: "Pase de béisbol",
            intro: "Dos parejas a lo largo de la media cancha. La pizarra sigue la primera.",
            spec: T.spec({ o1: O("1", 12.6, 3.5), o2: O("2", 3.5, 3.5), o3: O("3", 12.6, 11.5), o4: O("4", 3.5, 11.5) }, [
                { name: "Organización", note: "Parejas a unos 9 metros, a lo largo de la cancha.", ball: "o1" },
                { name: "Preparación", note: "Balón junto a la oreja con las dos manos. Paso con el pie contrario a la mano que lanza." },
                { name: "Pase de béisbol", note: "Suelta con una mano, el codo arriba, y sigue con el brazo hacia el compañero.", strokes: [["pass", "o1", "o2"]] },
                { name: "Recepción y vuelta", note: "El 2 recibe con dos manos, se prepara y devuelve con el mismo gesto.", strokes: [["pass", "o2", "o1"]] },
                { name: "Más lejos", note: "Cada 6 pases buenos se alejan un cono.", cones: [[13.4, 2.6], [13.4, 4.4]], strokes: [["move", "o1", [13.4, 3.5]]] }
            ], { cones: [[12.6, 2.6], [12.6, 4.4]] })
        }
    });

    add({
        id: "ej-beisbol-contraataque",
        name: "Rebote y béisbol al que corre",
        concepts: ["pase-beisbol", "pase-adelantado"],
        works: ["Pase de béisbol", "Pase adelantado", "Contraataque"],
        short: "Primer pase largo para un contraataque",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 10], court: "full", hoops: 2,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "aplicacion", tipo: "global",
        objective: "Sacar el contraataque con un pase de béisbol adelantado al compañero que corre por la banda.",
        secondary: ["Pivotar y mirar adelante después del rebote", "Pasar al espacio, delante del corredor", "Terminar en bandeja sin botar de más"],
        players: "De 2 a 12, en parejas por turnos",
        organization: "Cancha completa. El reboteador bajo un aro, con el balón; el corredor en la banda, a la altura de la línea de tiros libres.",
        development: "El corredor sale por la banda. El reboteador pivota hacia afuera, mira y pasa de béisbol al espacio delante del corredor, que recibe sin frenar y termina en bandeja. Vuelven por el otro lado cambiando roles.",
        rules: ["El corredor no frena para recibir", "El pase va delante del corredor, no a su espalda", "Máximo dos botes después de recibir"],
        cues: ["«¡Pivote y mirá lejos!»", "«¡Pasá adonde va, no adonde está!»", "«¡Corré la banda!»"],
        errors: ["Pase atrasado: el corredor tiene que frenar", "Pase bombeado que da tiempo a la defensa", "Pasar sin mirar al corredor"],
        corrections: ["Apuntar a un punto dos metros delante del corredor", "Pase tenso, a la altura del pecho al llegar", "Pivotar mirando primero y pasar después"],
        questions: ["¿Dónde apuntás si tu compañero corre rápido?", "¿Cuándo es mejor un pase corto que uno largo?"],
        variants: ["El entrenador tira y el reboteador toma el rebote", "Con un defensor que vuelve desde mitad de cancha", "Del otro lado (la otra mano)"],
        progressions: ["Béisbol contra el defensor que vuelve"],
        regressions: ["Pase con dos manos a media distancia"],
        evaluation: ["El corredor recibe sin frenar en 4 de 5 repeticiones", "Bandeja con no más de dos botes"],
        board: {
            id: "beisbol-contraataque",
            title: "Rebote y béisbol al que corre",
            intro: "Cancha completa. El 1 sale del rebote con el balón; el 2 corre por la banda.",
            spec: T.spec({ o1: O("1", 2.4, 6.4), o2: O("2", 5.8, 1.2) }, [
                { name: "Organización", note: "El 1 bajo el aro con el balón (como después de un rebote). El 2 en la banda.", ball: "o1" },
                { name: "Salida del corredor", note: "El 2 corre por la banda sin mirar atrás hasta pasar mitad de cancha.", strokes: [["cut", "o2", [14.5, 1.4]]] },
                { name: "Pivote y mirada", note: "El 1 pivota hacia la banda, sube el balón junto a la oreja y busca al corredor." },
                { name: "Béisbol adelantado", note: "Pase al espacio, delante del corredor, para que reciba sin frenar.", strokes: [["cut", "o2", [21.5, 2.8]], ["pass", "o1", [21.5, 2.8]]] },
                { name: "Bandeja", note: "Recibe en carrera, como mucho dos botes, y termina.", ball: "o2", strokes: [["dribble", "o2", [24.6, 5.8]]] },
                { name: "Finalización", note: "Bandeja. Vuelven por la otra banda cambiando roles.", strokes: [["shot", "o2", HOOP_FAR]] }
            ], { view: FULL })
        }
    });

    add({
        id: "ej-beisbol-defensor",
        name: "Béisbol contra el defensor que vuelve",
        concepts: ["pase-beisbol", "pase-adelantado"],
        works: ["Pase de béisbol", "Pase adelantado", "Lectura de la transición"],
        short: "Pasar largo solo si el corredor ganó la espalda",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10], court: "full", hoops: 2,
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Decidir entre el pase largo y el pase corto de salida según dónde está el defensor que vuelve.",
        secondary: ["Pase de béisbol tenso al espacio", "Pase corto de seguridad", "Comunicación del corredor"],
        players: "De 4 a 12: reboteador, corredor, receptor de salida y un defensor",
        organization: "Cancha completa. El reboteador con el balón bajo el aro, el corredor arriba de la línea de tres, un receptor de salida en la banda y un defensor que vuelve desde la línea de tres.",
        development: "A la señal, el corredor y el defensor corren hacia el otro aro. Si el corredor gana la espalda del defensor, el reboteador pasa de béisbol al espacio. Si el defensor llega primero, pase corto al receptor de salida y ataque 3 contra 1. Al principio el defensor sale un paso atrasado; después, a la par.",
        rules: ["El pase largo solo vale si el corredor está por delante del defensor", "Pase largo interceptado: punto para la defensa", "El reboteador tiene dos segundos para decidir"],
        cues: ["«¡Mirá al defensor, no solo al corredor!»", "«¡Si ganó la espalda, largo!»", "«¡Si no, corto y seguro!»"],
        errors: ["Pasar largo siempre, aunque el defensor esté delante", "Pase bombeado que el defensor alcanza", "Tardar en decidir y perder la ventaja"],
        corrections: ["Decir en voz alta «largo» o «corto» antes de pasar", "Pase tenso al hombro de afuera del corredor", "Contar dos segundos en voz alta"],
        questions: ["¿Qué tenés que mirar para saber si el pase largo es seguro?", "¿Qué ganás con el pase corto?"],
        variants: ["El defensor sale desde distintos lugares", "Dos corredores y un defensor", "Sin receptor de salida: si no hay largo, bota"],
        progressions: ["Pase adelantado con defensor que persigue"],
        regressions: ["Defensor que sale dos pasos atrasado"],
        evaluation: ["Decisión correcta en 4 de 5 repeticiones", "Ningún pase largo interceptado"],
        board: {
            id: "beisbol-defensor",
            title: "Béisbol contra el defensor que vuelve",
            intro: "Cancha completa. El 1 con el balón, el 2 corre, el 3 es el receptor de salida y X2 vuelve a defender.",
            spec: T.spec({ o1: O("1", 2.4, 6.4), o2: O("2", 7.6, 12.0), x2: D("2", 8.4, 9.8), o3: O("3", 5.6, 1.2) }, [
                { name: "Organización", note: "El 1 con el balón bajo el aro, el 2 y X2 arriba de la línea de tres, el 3 en la banda.", ball: "o1" },
                { name: "Carrera", note: "A la señal, el 2 y X2 corren hacia el otro aro. El 1 pivota y mira.", strokes: [["cut", "o2", [16.0, 12.2]], ["rotation", "x2", [15.0, 10.6]]] },
                { name: "Lectura: ganó la espalda", note: "El 2 quedó por delante de X2: el pase largo es seguro.", strokes: [["cut", "o2", [21.5, 11.6]], ["rotation", "x2", [19.0, 10.6]], ["pass", "o1", [21.5, 11.6]]] },
                { name: "Finalización", note: "El 2 recibe en carrera y termina antes de que X2 llegue.", ball: "o2", strokes: [["dribble", "o2", [24.8, 9.0]]] },
                { name: "Otra repetición: el defensor llega primero", note: "Si X2 está por delante del 2, nada de pase largo: pase corto al 3 y ataque en ventaja.", move: { o1: [2.4, 6.4], o2: [16.0, 12.2], x2: [17.0, 11.4] }, ball: "o1", strokes: [["pass", "o1", "o3"]] }
            ], { view: FULL })
        }
    });

    // ------------------------------------------------------------------
    // Pase en movimiento
    // ------------------------------------------------------------------
    add({
        id: "ej-parejas-carrera",
        name: "Parejas en carrera sin botar",
        concepts: ["pase-carrera", "pase-pecho"],
        works: ["Pase en carrera", "Pase de pecho", "Recepción en movimiento", "Juego de pies"],
        short: "Pasar y recibir corriendo, sin pasos",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "global",
        objective: "Pasar y recibir en carrera sin botar y sin cometer pasos.",
        secondary: ["Pasar delante del compañero", "Recibir en el aire y pasar antes del segundo apoyo", "Mantener la distancia con el compañero"],
        players: "De 2 a 16, en parejas por turnos",
        organization: "Parejas en la línea de fondo, separadas unos 5 metros. Van hasta mitad de cancha y vuelven.",
        development: "La pareja avanza trotando y se pasa el balón sin botar. Quien recibe tiene que soltarlo antes del segundo apoyo. A la vuelta, más rápido. Se cuenta cuántos pases hacen en el recorrido.",
        rules: ["Prohibido botar", "Máximo dos apoyos con el balón en las manos", "Los dos mantienen la distancia de unos 5 metros"],
        cues: ["«¡Adelante del compañero!»", "«¡Recibí y soltá!»", "«¡Manos listas!»"],
        errors: ["Pase a la espalda del compañero", "Cometer pasos al recibir", "Acercarse hasta casi tocarse"],
        corrections: ["Apuntar al hombro de adelante del receptor", "Recibir con un salto corto y pasar al apoyar", "Marcar los carriles con conos"],
        questions: ["¿Por qué el pase va adelante del compañero?", "¿Qué hacés con los pies cuando recibís corriendo?"],
        variants: ["Solo pase picado", "Con la mano débil empujando", "Tres jugadores en tres carriles"],
        progressions: ["Pase adelantado al que corta", "Trenza de tres"],
        regressions: ["Caminando", "Distancia de 3 metros"],
        evaluation: ["Recorrido sin pasos ni pérdidas", "Pases que llegan delante del compañero"],
        board: {
            id: "parejas-carrera",
            title: "Parejas en carrera sin botar",
            intro: "Una pareja desde la línea de fondo hasta mitad de cancha.",
            spec: T.spec({ o1: O("1", 0.8, 4.5), o2: O("2", 0.8, 9.5) }, [
                { name: "Organización", note: "Pareja en la línea de fondo, a unos 5 metros. Sin botar en todo el recorrido.", ball: "o1" },
                { name: "Primer pase", note: "Los dos trotan; el 1 pasa delante del 2.", strokes: [["cut", "o1", [3.6, 4.5]], ["cut", "o2", [4.2, 9.5]], ["pass", "o1", [4.2, 9.5]]] },
                { name: "Recibir y soltar", note: "El 2 recibe en el aire y pasa antes del segundo apoyo.", ball: "o2", strokes: [["cut", "o2", [7.4, 9.5]], ["cut", "o1", [7.8, 4.5]], ["pass", "o2", [7.8, 4.5]]] },
                { name: "Seguir el ritmo", note: "Mismo ritmo hasta mitad de cancha, siempre adelante del compañero.", ball: "o1", strokes: [["cut", "o1", [11.0, 4.5]], ["cut", "o2", [11.6, 9.5]], ["pass", "o1", [11.6, 9.5]]] },
                { name: "Llegada y vuelta", note: "Frenan en mitad de cancha y vuelven más rápido, cambiando de carril.", ball: "o2" }
            ])
        }
    });

    add({
        id: "ej-adelantado-corte",
        name: "Pase adelantado al que corta",
        concepts: ["pase-adelantado", "pase-carrera"],
        works: ["Pase adelantado", "Corte al aro", "Bandeja"],
        short: "Pasar al espacio para que el cortador no frene",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 14, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador de la fila de pasadores",
        etapa: "desarrollo", tipo: "global",
        objective: "Pasar al espacio delante del cortador para que reciba en carrera y termine.",
        secondary: ["Calcular la velocidad del compañero", "Corte decidido al aro", "Bandeja después de recibir en carrera"],
        players: "De 4 a 14, en dos filas",
        organization: "Fila de pasadores en el ala derecha, con balón. Fila de cortadores arriba, del otro lado.",
        development: "El cortador sale fuerte hacia el aro en diagonal. El pasador lanza al espacio, delante de él, para que reciba sin frenar y termine en bandeja. Cada uno pasa a la otra fila.",
        rules: ["El cortador no frena para recibir", "Si el pase llega atrás, no cuenta", "Bandeja sin botar o con un bote"],
        cues: ["«¡Al espacio!»", "«¡Corté y pedí!»", "«¡Recibí y terminá!»"],
        errors: ["Pase al lugar donde estaba el cortador", "Pase tan adelantado que se va afuera", "El cortador frena antes de recibir"],
        corrections: ["Mirar la velocidad del cortador antes de soltar", "Pase a un metro delante de sus manos", "El cortador pide con la mano de afuera"],
        questions: ["¿Cómo sabés cuánto adelantar el pase?", "¿Qué pasa si el cortador frena?"],
        variants: ["Pase picado al espacio", "Desde el otro lado", "Con un defensor pasivo que persigue al cortador"],
        progressions: ["Trenza de tres", "Pase adelantado con defensor que persigue"],
        regressions: ["El cortador trota"],
        evaluation: ["El cortador recibe sin frenar en 4 de 5 repeticiones", "Bandeja convertida"],
        board: {
            id: "adelantado-corte",
            title: "Pase adelantado al que corta",
            intro: "Pasadores en el ala derecha, cortadores arriba a la izquierda.",
            spec: T.spec({ o1: O("1", 5.8, 1.6), o3: O("3", 6.6, 0.8), o2: O("2", 9.4, 11.4), o4: O("4", 10.2, 12.2) }, [
                { name: "Organización", note: "El 1 con balón en el ala; el 2 arriba, del otro lado. Detrás, sus filas.", ball: "o1" },
                { name: "Corte", note: "El 2 sale fuerte en diagonal hacia el aro y pide con la mano.", strokes: [["cut", "o2", [5.2, 8.6]]] },
                { name: "Pase al espacio", note: "El 1 pasa delante del cortador, adonde va a estar.", strokes: [["cut", "o2", [3.0, 7.2]], ["pass", "o1", [3.0, 7.2]]] },
                { name: "Bandeja", note: "El 2 recibe en carrera y termina sin frenar.", ball: "o2", strokes: [["shot", "o2", HOOP]] },
                { name: "Cambio de fila", note: "El 1 va a la fila de cortadores y el 2 a la de pasadores.", ball: null, strokes: [["move", "o1", [11.0, 13.0], 1.0], ["move", "o2", [7.4, 0.6], -0.8]] }
            ])
        }
    });

    add({
        id: "ej-trenza-tres",
        name: "Trenza de tres",
        concepts: ["pase-carrera", "pase-adelantado"],
        works: ["Pase en carrera", "Pase adelantado", "Ocupación de carriles"],
        short: "Pasar y correr por detrás del receptor",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 15, minutes: [6, 10],
        materials: ["Balones"], materialsText: "Un balón por trío",
        etapa: "aplicacion", tipo: "global",
        objective: "Avanzar en tres sin botar: pase adelantado y carrera por detrás del receptor.",
        secondary: ["Mantener los carriles abiertos", "Recibir en carrera sin pasos", "Terminar en bandeja"],
        players: "De 3 a 15, en tríos por turnos",
        organization: "Tríos en mitad de cancha: uno en el centro con balón y dos en los costados. Avanzan hacia el aro.",
        development: "El del centro pasa a un costado y corre por detrás de ese compañero. El que recibe pasa al otro costado, que entró al centro, y también corre por detrás. Así hasta el aro, donde se termina en bandeja. Se vuelve en cancha completa cuando la trenza sale bien.",
        rules: ["Prohibido botar", "Se corre siempre por detrás del que recibe", "El último pase es adelantado al que va al aro"],
        cues: ["«¡Pasá y por detrás!»", "«¡Abrí el carril!»", "«¡Adelante, no a la espalda!»"],
        errors: ["Correr por delante del receptor y chocar", "Pases a la espalda que frenan al compañero", "Cerrarse al centro los tres juntos"],
        corrections: ["Decir «atrás» al pasar", "Apuntar al hombro de adelante", "Tocar la banda con el pie antes de volver al centro"],
        questions: ["¿Por qué se corre por detrás y no por delante?", "¿Qué pasa con los carriles si nadie abre?"],
        variants: ["Con dos balones", "Terminar con un tiro del que recibe la descarga", "Con un defensor que espera en el aro (3 contra 1)"],
        progressions: ["Pase adelantado con defensor que persigue"],
        regressions: ["Caminando, para aprender el recorrido"],
        evaluation: ["Trenza hasta el aro sin botar ni cometer pasos", "Bandeja convertida al final"],
        board: {
            id: "trenza-tres",
            title: "Trenza de tres",
            intro: "Desde mitad de cancha hacia el aro. Quien pasa corre por detrás del que recibe.",
            spec: T.spec({ o1: O("1", 13.2, 7.5), o2: O("2", 13.2, 2.5), o3: O("3", 13.2, 12.5) }, [
                { name: "Organización", note: "El 1 en el centro con balón; el 2 y el 3 en los costados.", ball: "o1" },
                { name: "Pase y por detrás", note: "El 1 pasa adelantado al 2 y corre por detrás de él.", strokes: [["cut", "o2", [11.0, 3.6]], ["pass", "o1", [11.0, 3.6]], ["cut", "o1", [10.4, 1.6], 0.8]] },
                { name: "El 3 entra al centro", note: "El 3 entra al centro y recibe; el 2 corre por detrás de él.", ball: "o2", strokes: [["cut", "o3", [8.6, 8.2]], ["pass", "o2", [8.6, 8.2]], ["cut", "o2", [7.8, 12.6], -0.8]] },
                { name: "El 1 vuelve al centro", note: "El 1 entra al centro y recibe; el 3 corre por detrás hacia la derecha.", ball: "o3", strokes: [["cut", "o1", [6.2, 6.0]], ["pass", "o3", [6.2, 6.0]], ["cut", "o3", [5.6, 1.8], 0.8]] },
                { name: "Último pase", note: "El 2 corta al aro y el 1 le pasa adelantado.", ball: "o1", strokes: [["cut", "o2", [3.0, 9.0]], ["pass", "o1", [3.0, 9.0]]] },
                { name: "Bandeja", note: "El 2 termina sin botar. El 1 y el 3 siguen hacia el rebote.", ball: "o2", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-adelantado-defensor",
        name: "Pase adelantado con defensor que persigue",
        concepts: ["pase-adelantado", "pase-carrera"],
        works: ["Pase adelantado", "Pase al lado de afuera", "Transición"],
        short: "Pasar al espacio lejos del defensor",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Pasar adelantado al lado de afuera del corredor, donde el defensor que persigue no llega.",
        secondary: ["Leer de qué lado corre el defensor", "Recibir en carrera y terminar", "Pase tenso, no bombeado"],
        players: "De 3 a 12, en grupos de tres: pasador, corredor y defensor",
        organization: "Pasador con balón en mitad de cancha, en el centro. Corredor en la banda derecha a la misma altura y el defensor un paso por dentro y detrás.",
        development: "El corredor sale hacia el aro por la banda y el defensor lo persigue por dentro. El pasador lanza al espacio del lado de afuera, lejos del defensor. El corredor recibe y termina. Al principio el defensor solo persigue; después intenta cortar el pase.",
        rules: ["El pase va del lado de afuera del corredor", "Pase interceptado o desviado: punto para la defensa", "El corredor termina en máximo dos botes"],
        cues: ["«¡Lejos del defensor!»", "«¡Al espacio, tenso!»", "«¡Corré la banda!»"],
        errors: ["Pase al lado de adentro, donde está el defensor", "Pase bombeado que da tiempo", "El corredor se cierra al centro antes de recibir"],
        corrections: ["Apuntar al hombro de afuera del corredor", "Pase a la altura del pecho, recto", "Correr pegado a la banda hasta recibir"],
        questions: ["¿Dónde está el lado seguro del corredor?", "¿Qué hacés si el defensor se adelanta?"],
        variants: ["Corredor por la otra banda", "Dos corredores y un defensor", "Si el defensor se adelanta, pase bombeado por encima"],
        progressions: ["Béisbol contra el defensor que vuelve"],
        regressions: ["Defensor que solo persigue, sin cortar"],
        evaluation: ["4 de 5 pases al lado de afuera", "Ningún pase interceptado"],
        board: {
            id: "adelantado-defensor",
            title: "Pase adelantado con defensor que persigue",
            intro: "El 1 pasa desde mitad de cancha; el 2 corre por la banda y X2 lo persigue por dentro.",
            spec: T.spec({ o1: O("1", 12.8, 8.6), o2: O("2", 12.6, 1.8), x2: D("2", 13.2, 3.4) }, [
                { name: "Organización", note: "El 1 con balón en el centro. El 2 en la banda y X2 un paso por dentro y detrás.", ball: "o1" },
                { name: "Carrera", note: "El 2 corre por la banda; X2 lo persigue por el lado de adentro.", strokes: [["cut", "o2", [7.4, 1.6]], ["rotation", "x2", [8.4, 3.0]]] },
                { name: "Pase al lado de afuera", note: "El 1 pasa adelantado del lado de la banda, donde X2 no llega.", strokes: [["cut", "o2", [3.6, 1.6]], ["rotation", "x2", [4.8, 3.0]], ["pass", "o1", [3.6, 1.6]]] },
                { name: "Ataque al aro", note: "El 2 recibe sin frenar y va al aro, por delante de X2.", ball: "o2", strokes: [["dribble", "o2", [2.2, 4.8]]] },
                { name: "Finalización", note: "Bandeja. Después rotan los roles.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Pase bajo oposición
    // ------------------------------------------------------------------
    add({
        id: "ej-cuadrado-4c1",
        name: "Cuadrado de 4 contra 1: pasar sin que la toque",
        concepts: ["pase-picado", "pase-cabeza", "hook-pass"],
        works: ["Pase picado", "Pase por encima de la cabeza", "Pase de gancho", "Fintas de pase"],
        short: "Elegir el pase según las manos del defensor",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 5, max: 15, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón y cuatro conos por grupo de cinco",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "Pasar alrededor de un cuadrado eligiendo el pase según dónde pone las manos el defensor.",
        secondary: ["Fintar antes de pasar", "Pivotar para abrir la línea de pase", "Recibir moviéndose dentro del lado"],
        players: "De 5 a 15, en grupos de cinco",
        organization: "Cuadrado de unos 4 metros marcado con conos. Un atacante en cada vértice y un defensor en el centro.",
        development: "Los atacantes se pasan el balón por los lados del cuadrado (no en diagonal). El defensor intenta tocarlo. Si las manos están arriba, picado; si están abajo, por encima; si está pegado, gancho protegiendo con el cuerpo. Quien pierde el balón pasa al centro.",
        rules: ["Solo pases por los lados del cuadrado", "El pasador puede pivotar pero no botar", "Pase tocado: el que pasó entra al centro"],
        cues: ["«¡Manos arriba, picado!»", "«¡Fintá y pasá!»", "«¡Pivoteá, no te escondas!»"],
        errors: ["Pasar sin mirar dónde están las manos del defensor", "Fintar tan lento que el defensor no se mueve", "Quedarse de frente al defensor sin pivotar"],
        corrections: ["Decir el pase en voz alta antes de soltarlo", "Finta rápida y corta, con el balón y la mirada", "Pivote de reverso para abrir el ángulo"],
        questions: ["¿Qué pase elegís si el defensor sube los brazos?", "¿Para qué sirve la finta?"],
        variants: ["Dos defensores en el centro", "Permitido un pase en diagonal", "Límite de 3 segundos por posesión"],
        progressions: ["Pase de gancho con defensor pasivo", "Mirá a uno, pasale a otro"],
        regressions: ["Defensor con las manos en la espalda (solo intercepta con el cuerpo)"],
        evaluation: ["10 pases seguidos sin toque", "Elige el pase según las manos del defensor"],
        board: {
            id: "cuadrado-4c1",
            title: "Cuadrado de 4 contra 1",
            intro: "Cuatro atacantes en los vértices y un defensor en el centro. Solo pases por los lados.",
            spec: T.spec({ o1: O("1", 6.0, 5.5), o2: O("2", 6.0, 9.5), o3: O("3", 10.0, 9.5), o4: O("4", 10.0, 5.5), x1: D("1", 8.0, 7.5) }, [
                { name: "Organización", note: "Cuadrado de unos 4 metros. Atacantes en los vértices, el defensor en el centro.", ball: "o1" },
                { name: "El defensor presiona", note: "X1 se acerca al 1 con los brazos arriba.", strokes: [["rotation", "x1", [6.8, 6.4]]] },
                { name: "Picado bajo los brazos", note: "Con los brazos de X1 arriba, el 1 finta y pasa picado al 2.", strokes: [["pass", "o1", "o2"]] },
                { name: "Por encima", note: "X1 se agacha para tapar el picado: el 2 pasa por encima de la cabeza al 3.", strokes: [["rotation", "x1", [6.9, 8.6]], ["pass", "o2", "o3"]] },
                { name: "Gancho", note: "X1 llega pegado al 3: pivota, protege con el cuerpo y pasa de gancho al 4.", strokes: [["rotation", "x1", [9.1, 8.7]], ["pass", "o3", "o4", 0.8]] },
                { name: "Cambio", note: "Si X1 toca el balón, el que pasó entra al centro." }
            ], { cones: [[5.4, 4.9], [5.4, 10.1], [10.6, 10.1], [10.6, 4.9]] })
        }
    });

    add({
        id: "ej-bombeado-parejas",
        name: "Pase bombeado por encima del defensor",
        concepts: ["lob", "pase-cabeza"],
        works: ["Pase bombeado", "Pase por encima de la cabeza", "Medir la fuerza"],
        short: "Pasar por arriba con la altura justa",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 3, max: 15, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por trío",
        etapa: "iniciacion", tipo: "analitico", opposition: true,
        objective: "Pasar por encima de un defensor con un bombeado que el receptor pueda tomar sin saltar hacia atrás.",
        secondary: ["Medir altura y fuerza", "Soltar desde arriba de la cabeza", "Recibir arriba con dos manos"],
        players: "De 3 a 15, en tríos",
        organization: "Tríos en línea: pasador, defensor en el medio con los brazos arriba y receptor, separados unos 2,5 metros.",
        development: "El defensor se queda quieto con los brazos arriba. El pasador bombea por encima para que el balón caiga en las manos del receptor. Cada 5 pases rotan: el pasador defiende, el defensor recibe y el receptor pasa.",
        rules: ["El defensor no salta (al principio)", "El receptor no puede retroceder más de un paso", "Pase que toca el defensor: no cuenta"],
        cues: ["«¡Arriba y suave!»", "«¡Que caiga en las manos!»", "«¡Soltá alto!»"],
        errors: ["Bombeado tan alto que tarda una eternidad", "Pase plano que el defensor toca", "Soltar desde el pecho"],
        corrections: ["Buscar una curva apenas por encima de las manos del defensor", "Muñecas hacia arriba al soltar", "Llevar el balón por encima de la frente antes de pasar"],
        questions: ["¿Qué pasa si el bombeado es muy alto?", "¿Cuándo usarías este pase en un partido?"],
        variants: ["El defensor puede saltar", "Receptor en movimiento hacia el aro", "A más distancia"],
        progressions: ["Pase bombeado al poste con el defensor por delante", "Puerta atrás con pase bombeado"],
        regressions: ["Sin defensor: pase por encima de un cono alto"],
        evaluation: ["8 de 10 pases que el receptor toma sin retroceder", "Ningún pase tocado"],
        board: {
            id: "bombeado-parejas",
            title: "Pase bombeado por encima del defensor",
            intro: "Dos tríos; la pizarra sigue el primero. La curva del trazo representa la altura del pase.",
            spec: T.spec({ o1: O("1", 9.4, 4.0), x1: D("1", 7.0, 4.0), o2: O("2", 4.6, 4.0), o3: O("3", 9.4, 11.0), x3: D("3", 7.0, 11.0), o4: O("4", 4.6, 11.0) }, [
                { name: "Organización", note: "Pasador, defensor con los brazos arriba y receptor, en línea.", ball: "o1" },
                { name: "Brazos arriba", note: "El defensor se queda quieto con los brazos extendidos: el pase plano no pasa." },
                { name: "Bombeado", note: "El 1 suelta desde arriba de la frente y el balón cae en las manos del 2.", strokes: [["pass", "o1", "o2", 1.0]] },
                { name: "Vuelta", note: "El 2 devuelve con el mismo pase.", strokes: [["pass", "o2", "o1", 1.0]] },
                { name: "Rotación", note: "Cada 5 pases: el pasador defiende, el defensor recibe y el receptor pasa.", strokes: [["move", "o1", [7.6, 3.4]], ["move", "x1", [4.6, 4.8], 0.4], ["move", "o2", [9.4, 4.6], -0.6]] }
            ])
        }
    });

    add({
        id: "ej-no-look-triangulo",
        name: "Mirá a uno, pasale a otro",
        concepts: ["no-look"],
        works: ["Pase sin mirar", "Visión periférica", "Receptor siempre listo"],
        short: "Engañar con la mirada al pasar",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [5, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por trío",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Pasar a un compañero mientras la mirada y los hombros apuntan a otro.",
        secondary: ["Visión periférica", "Receptor con las manos listas aunque no lo miren", "Pase corto y tenso"],
        players: "De 3 a 12, en tríos",
        organization: "Un pasador arriba y dos receptores en diagonal, a unos 4 metros.",
        development: "El pasador mira y gira los hombros hacia un receptor y pasa al otro. Los receptores tienen que estar siempre listos. Después de 10 pases, rota el pasador. Se pregunta qué hizo falta para que el pase salga bien.",
        rules: ["La mirada nunca va al receptor que recibe", "Pase corto: no más de 4 metros", "Receptor con las manos arriba siempre"],
        cues: ["«¡Ojos a uno, balón al otro!»", "«¡Manos listas siempre!»", "«¡Corto y tenso!»"],
        errors: ["Mirar al receptor justo antes de soltar", "Pase largo y sin precisión", "Receptor distraído que no espera el balón"],
        corrections: ["Elegir el receptor antes de mirar al otro lado", "Acortar la distancia", "Regla: receptor que no tiene las manos listas pasa a pasador"],
        questions: ["¿Qué tenés que saber antes de mirar al otro lado?", "¿Por qué este pase solo sirve a corta distancia?"],
        variants: ["Con un defensor en el medio que sigue la mirada", "Pase picado sin mirar", "Tres receptores"],
        progressions: ["Penetración: mirá al tirador, pasale al otro", "2 contra 1: el defensor sigue tus ojos"],
        regressions: ["Mirar al frente (no a un receptor) y pasar a un lado"],
        evaluation: ["8 de 10 pases sin mirar que llegan a las manos", "La mirada no delata el pase"],
        board: {
            id: "no-look-triangulo",
            title: "Mirá a uno, pasale a otro",
            intro: "El 1 pasa; el 2 y el 3 reciben. El texto marca adónde mira el pasador.",
            spec: T.spec({ o1: O("1", 9.0, 7.5), o2: O("2", 5.6, 4.4), o3: O("3", 5.6, 10.6) }, [
                { name: "Organización", note: "El 1 arriba con el balón; el 2 y el 3 en diagonal, con las manos listas.", ball: "o1" },
                { name: "Mirada a un lado", note: "El 1 mira y gira los hombros hacia el 3.", texts: [{ x: 4.6, y: 10.6, text: "mirada", size: "s", color: "#f97316" }] },
                { name: "Pase al otro", note: "Sin dejar de mirar al 3, pasa corto y tenso al 2.", strokes: [["pass", "o1", "o2"]] },
                { name: "Devolución", note: "El 2 devuelve al 1.", texts: [], strokes: [["pass", "o2", "o1"]] },
                { name: "Al revés", note: "Ahora el 1 mira al 2 y pasa al 3.", texts: [{ x: 4.6, y: 4.4, text: "mirada", size: "s", color: "#f97316" }], strokes: [["pass", "o1", "o3"]] }
            ])
        }
    });

    add({
        id: "ej-no-look-penetracion",
        name: "Penetración: mirá al tirador, pasale al otro",
        concepts: ["no-look", "kick-out"],
        works: ["Pase sin mirar", "Pase de descarga", "Lectura de la ayuda"],
        short: "Atraer la ayuda con la mirada y pasar al libre",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 5, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Penetrar, sostener la mirada hacia un compañero y pasar al otro cuando la ayuda se mueve.",
        secondary: ["Penetración decidida", "Leer al defensor que ayuda", "Tiro de recepción del que recibe"],
        players: "De 5 a 12: tres atacantes y dos defensores",
        organization: "Penetrador arriba con balón, un tirador en el ala derecha y otro en la esquina izquierda. Dos defensores, uno con cada tirador.",
        development: "El penetrador ataca el centro y mira al ala. El defensor de la esquina ayuda sobre la penetración. Sin cambiar la mirada, el penetrador pasa a la esquina, que tira. Primero los defensores ayudan siempre; después eligen.",
        rules: ["La penetración tiene que pisar la pintura", "La mirada va al ala hasta soltar el balón", "Si nadie ayuda, el penetrador termina"],
        cues: ["«¡Atacá el aro!»", "«¡Ojos al ala!»", "«¡Al que dejó la ayuda!»"],
        errors: ["Mirar a la esquina antes de pasar y que el defensor recupere", "Penetrar sin intención de tirar", "Pase sin mirar cuando no hacía falta"],
        corrections: ["Penetrar mirando al aro y después al ala", "El defensor que no ve amenaza no ayuda: atacar de verdad", "Usar el pase sin mirar solo si la ayuda está en la línea"],
        questions: ["¿Qué hace el defensor cuando mirás al ala?", "¿Cuándo no hace falta pasar sin mirar?"],
        variants: ["Ayuda del defensor del ala", "Con un pívot en la pintura", "El receptor ataca el closeout en lugar de tirar"],
        progressions: ["2 contra 1: el defensor sigue tus ojos"],
        regressions: ["Defensor pasivo que ayuda siempre"],
        evaluation: ["Pase a la esquina con la mirada sostenida en el ala", "Tiro abierto del receptor"],
        board: {
            id: "no-look-penetracion",
            title: "Penetración y pase sin mirar",
            intro: "El 1 penetra; el 2 en el ala derecha y el 3 en la esquina izquierda. X3 ayuda.",
            spec: T.spec({ o1: O("1", 8.8, 7.5), o2: O("2", 5.6, 1.6), x2: D("2", 5.0, 2.6), o3: O("3", 1.2, 14.0), x3: D("3", 2.4, 12.4) }, [
                { name: "Organización", note: "El 1 arriba, el 2 en el ala derecha y el 3 en la esquina izquierda, cada uno con su defensor.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el centro y mira al ala.", texts: [{ x: 4.6, y: 1.0, text: "mirada", size: "s", color: "#f97316" }], strokes: [["dribble", "o1", [4.6, 7.8]]] },
                { name: "Ayuda", note: "X3 deja la esquina para cortar la penetración.", strokes: [["rotation", "x3", [3.4, 9.2]]] },
                { name: "Pase sin mirar", note: "Sin dejar de mirar al ala, el 1 pasa al 3, que quedó solo.", strokes: [["pass", "o1", "o3"]] },
                { name: "Tiro", note: "El 3 tira de recepción antes de que X3 vuelva.", texts: [], strokes: [["shot", "o3", HOOP], ["rotation", "x3", [2.2, 12.6]]] }
            ])
        }
    });

    add({
        id: "ej-no-look-2c1",
        name: "2 contra 1: el defensor sigue tus ojos",
        concepts: ["no-look"],
        works: ["Pase sin mirar", "2 contra 1", "Fijar al defensor"],
        short: "Fijar al defensor con la mirada en el 2 contra 1",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "En un 2 contra 1, fijar al defensor mirando al aro y pasar sin mirar al compañero libre.",
        secondary: ["Atacar al defensor, no al costado", "Pase en el momento justo", "Finalización del receptor"],
        players: "De 3 a 12, en grupos de tres",
        organization: "Dos atacantes arriba, separados unos 5 metros. Un defensor en la línea de tiros libres.",
        development: "El que tiene el balón ataca al defensor mirando al aro. Si el defensor sale a él, pasa sin mirar a su compañero, que termina. Si el defensor no sale, termina él. El defensor puede fintar.",
        rules: ["El que bota mira al aro, no al compañero", "Si el defensor no sale, no se pasa", "Punto para el defensor si toca el balón"],
        cues: ["«¡Atacá al defensor!»", "«¡Ojos al aro!»", "«¡Pasá cuando se compromete!»"],
        errors: ["Pasar antes de que el defensor se comprometa", "Mirar al compañero y avisarle al defensor", "Atacar hacia el costado en lugar de al defensor"],
        corrections: ["Penetrar hasta que el defensor dé un paso hacia vos", "Mantener la mirada en el aro hasta soltar", "Atacar el hombro de adentro del defensor"],
        questions: ["¿Cuándo sabés que el defensor se comprometió?", "¿Por qué mirar al aro y no al compañero?"],
        variants: ["Pase picado sin mirar", "Desde la banda", "Con un segundo defensor que llega tarde"],
        progressions: ["Penetración: mirá al tirador, pasale al otro"],
        regressions: ["Defensor que sale siempre al balón"],
        evaluation: ["Pase en el momento en que el defensor se compromete", "La mirada no delata el pase"],
        board: {
            id: "no-look-2c1",
            title: "2 contra 1 con pase sin mirar",
            intro: "El 1 con el balón y el 2 a su izquierda (del lado del aro, a la izquierda de la imagen). X1 en la línea de tiros libres.",
            spec: T.spec({ o1: O("1", 9.6, 5.4), o2: O("2", 9.6, 10.4), x1: D("1", 5.6, 7.5) }, [
                { name: "Organización", note: "Dos atacantes arriba, separados unos 5 metros. X1 en la línea de tiros libres.", ball: "o1" },
                { name: "Ataque al defensor", note: "El 1 ataca a X1 mirando al aro. El 2 acompaña por su carril.", strokes: [["dribble", "o1", [6.8, 6.0]], ["cut", "o2", [6.6, 10.4]]] },
                { name: "El defensor se compromete", note: "X1 da un paso hacia el 1 para cortarlo. El 2 corta al aro.", strokes: [["rotation", "x1", [5.4, 6.6]], ["cut", "o2", [4.2, 9.6]]] },
                { name: "Pase sin mirar", note: "Con los ojos en el aro, el 1 pasa al 2.", strokes: [["pass", "o1", "o2"]] },
                { name: "Ataque al aro", note: "El 2 recibe y va al aro antes de que X1 recupere.", strokes: [["dribble", "o2", [2.4, 8.6]]] },
                { name: "Finalización", note: "Bandeja. Si X1 no salía, el 1 terminaba solo.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-gancho-parejas",
        name: "Pase de gancho con defensor pasivo",
        concepts: ["hook-pass"],
        works: ["Pase de gancho", "Protección del balón", "Pivote"],
        short: "Pasar con el cuerpo entre el balón y el defensor",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 15, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por trío",
        etapa: "iniciacion", tipo: "analitico", opposition: true,
        objective: "Aprender el pase de gancho: hombro hacia el defensor y pase con la mano lejos de él, por encima.",
        secondary: ["Pivotar para poner el cuerpo de escudo", "Brazo libre como protección", "Recepción arriba"],
        players: "De 3 a 15, en tríos",
        organization: "Pasador con balón, un defensor pasivo pegado a él con los brazos abiertos y un receptor a unos 4 metros, en diagonal.",
        development: "El pasador pivota hasta dejar el hombro hacia el defensor, lleva el balón con la mano lejos de él y pasa con un arco por encima. Se alterna el lado, para usar las dos manos. Cada 6 pases rotan.",
        rules: ["El defensor no roba, solo tapa", "El balón va siempre del lado lejos del defensor", "El brazo libre no empuja"],
        cues: ["«¡Hombro al defensor!»", "«¡Mano lejos!»", "«¡Arco y muñeca!»"],
        errors: ["Pasar de frente al defensor", "Empujar al defensor con el brazo libre", "Pase sin arco que el defensor toca"],
        corrections: ["Pivote hasta ver al receptor por encima del hombro", "Brazo libre doblado, como escudo, sin extender", "Terminar con la muñeca hacia el receptor"],
        questions: ["¿Para qué sirve poner el hombro hacia el defensor?", "¿Con qué mano pasás si el defensor está a tu derecha?"],
        variants: ["El defensor puede tocar", "Gancho en salto", "Receptor en movimiento"],
        progressions: ["Entrada al poste con pase de gancho", "Salir de la trampa en la esquina"],
        regressions: ["Sin defensor, frente a un cono alto"],
        evaluation: ["Pase con la mano lejos del defensor, de los dos lados", "8 de 10 pases sin toque"],
        board: {
            id: "gancho-parejas",
            title: "Pase de gancho con defensor pasivo",
            intro: "El 1 pasa con X1 pegado; el 2 recibe en diagonal.",
            spec: T.spec({ o1: O("1", 8.4, 7.5), x1: D("1", 7.4, 7.5), o2: O("2", 5.2, 4.4) }, [
                { name: "Organización", note: "El 1 con balón, X1 pegado con los brazos abiertos, el 2 en diagonal.", ball: "o1" },
                { name: "Pivote y hombro", note: "El 1 pivota hasta dejar el hombro hacia X1 y lleva el balón lejos de él." },
                { name: "Gancho", note: "Pase con una mano, en arco por encima, al 2.", strokes: [["pass", "o1", "o2", 0.9]] },
                { name: "Devolución", note: "El 2 devuelve con un pase de pecho.", strokes: [["pass", "o2", "o1"]] },
                { name: "Al otro lado", note: "El 2 cambia de lado: ahora el gancho sale con la otra mano.", strokes: [["move", "o2", [5.2, 10.6], -1.2]] },
                { name: "Gancho con la otra mano", note: "Mismo gesto hacia el otro lado.", strokes: [["pass", "o1", "o2", -0.9]] }
            ])
        }
    });

    add({
        id: "ej-gancho-poste",
        name: "Entrada al poste con pase de gancho",
        concepts: ["hook-pass"],
        works: ["Pase de gancho", "Pase al poste", "Juego interior"],
        short: "Meter el balón al poste por encima del defensor",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Meter el balón al poste bajo con un pase de gancho cuando el defensor del pasador tapa la línea recta.",
        secondary: ["Paso de costado para abrir el ángulo", "Pase a la mano que pide el poste", "Sello del poste"],
        players: "De 4 a 12, en grupos de cuatro: pasador, poste y dos defensores",
        organization: "Pasador en el ala derecha con su defensor. Poste en el bloque bajo del mismo lado, con su defensor por detrás.",
        development: "El defensor del pasador presiona con los brazos. El pasador da un paso de costado hacia la línea de fondo, protege con el hombro y mete un gancho por encima a la mano que muestra el poste, que termina. Primero los defensores solo tapan; después juegan.",
        rules: ["El poste muestra la mano lejos de su defensor", "El pasador no puede botar más de una vez", "Si el defensor del poste se adelanta, se cambia de ángulo"],
        cues: ["«¡Paso y gancho!»", "«¡A la mano que pide!»", "«¡Sellá y pedí!»"],
        errors: ["Pase recto a través de los brazos del defensor", "Pase a la mano equivocada del poste", "Poste que no sella y deja anticipar"],
        corrections: ["Paso de costado antes de pasar", "Mirar la mano del poste y no al poste", "Poste con contacto de cadera y brazo arriba"],
        questions: ["¿Por qué das un paso de costado antes del pase?", "¿Dónde pide el balón el poste?"],
        variants: ["Desde el ala izquierda", "Defensor del poste por delante (pase bombeado)", "Poste que recibe y pasa al lado débil"],
        progressions: ["Pase bombeado al poste con el defensor por delante"],
        regressions: ["Sin defensor del poste"],
        evaluation: ["Pase al poste sin pérdida en 4 de 5 repeticiones", "Balón a la mano que muestra el poste"],
        board: {
            id: "gancho-poste",
            title: "Entrada al poste con gancho",
            intro: "El 1 en el ala derecha con X1; el 5 en el bloque bajo con X5 por detrás.",
            spec: T.spec({ o1: O("1", 5.6, 2.0), x1: D("1", 5.0, 2.8), o5: O("5", 2.6, 5.2), x5: D("5", 2.4, 6.2) }, [
                { name: "Organización", note: "El 1 en el ala con balón, X1 encima. El 5 sella a X5 en el bloque bajo.", ball: "o1" },
                { name: "Presión al pasador", note: "X1 sube los brazos y tapa la línea recta al poste.", strokes: [["rotation", "x1", [5.0, 2.4]]] },
                { name: "Paso de costado", note: "El 1 da un paso hacia la línea de fondo y deja el hombro hacia X1.", strokes: [["move", "o1", [4.6, 1.2]]] },
                { name: "Gancho al poste", note: "Pase de gancho por encima de X1 a la mano que muestra el 5, lejos de X5.", strokes: [["pass", "o1", "o5", 0.8]] },
                { name: "Finalización del poste", note: "El 5 recibe, gira hacia el centro y termina.", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-gancho-trampa",
        name: "Salir de la trampa en la esquina",
        concepts: ["hook-pass", "pase-cabeza"],
        works: ["Pase de gancho", "Pase por encima de la cabeza", "Pase bajo presión"],
        short: "Pasar por encima de dos defensores",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 5, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "Salir de un dos contra uno en la esquina con un pase de gancho o por encima de la cabeza.",
        secondary: ["No botar dentro de la trampa", "Pivotar para ver el pase", "Compañeros que se ofrecen en el medio"],
        players: "De 5 a 12: tres atacantes y dos defensores",
        organization: "Atacante con balón en la esquina derecha. Dos defensores que hacen la trampa. Un compañero en el medio de la cancha y otro en el ala izquierda.",
        development: "Los dos defensores encierran al de la esquina. Este no bota: pivota, protege arriba y pasa de gancho o por encima de la cabeza al compañero del medio, que invierte al ala del otro lado. Punto si el balón llega al ala en dos pases.",
        rules: ["Dentro de la trampa no se bota", "Cinco segundos para salir", "El del medio se ofrece a la vista del pasador, no escondido detrás de un defensor"],
        cues: ["«¡Arriba y pivote!»", "«¡No botes!»", "«¡Al medio y cambiá de lado!»"],
        errors: ["Botar dentro de la trampa", "Bajar el balón", "Pase lento y bombeado al medio"],
        corrections: ["El entrenador cuenta los segundos en voz alta", "Balón por encima de la cabeza, codos afuera", "Pase tenso de gancho, no globo"],
        questions: ["¿Por qué no hay que botar dentro de la trampa?", "¿Dónde quedan los atacantes libres cuando hay dos defensores en el balón?"],
        variants: ["Trampa en el ala", "Un tercer defensor que intenta interceptar", "Con el pasador en la banda (fuera de la esquina)"],
        progressions: ["Cuadrado de 4 contra 1: pasar sin que la toque"],
        regressions: ["Los defensores solo tapan, sin tocar"],
        evaluation: ["Sale de la trampa sin botar en 4 de 5 repeticiones", "Balón al otro lado en dos pases"],
        board: {
            id: "gancho-trampa",
            title: "Salir de la trampa en la esquina",
            intro: "El 1 en la esquina derecha; X1 y X2 hacen la trampa. El 3 se ofrece en el medio y el 4 espera en el ala izquierda.",
            spec: T.spec({ o1: O("1", 1.4, 1.0), x1: D("1", 2.4, 1.2), x2: D("2", 4.6, 3.0), o3: O("3", 5.6, 6.6), o4: O("4", 5.6, 12.8) }, [
                { name: "Organización", note: "El 1 en la esquina con balón y X1 encima. X2 viene a doblar.", ball: "o1" },
                { name: "La trampa", note: "X2 llega por dentro y X1 tapa la salida hacia arriba: el 1 quedó encerrado contra las líneas.", strokes: [["rotation", "x2", [1.8, 2.2]]] },
                { name: "Pivote y balón arriba", note: "El 1 no bota: pivota, sube el balón y busca al medio. El 3 se acerca al medio, a la vista del 1.", strokes: [["cut", "o3", [4.4, 5.2]]] },
                { name: "Gancho por encima", note: "Pase de gancho por encima de X2 al 3.", strokes: [["pass", "o1", "o3", 0.8]] },
                { name: "Cambio de lado", note: "El 3 invierte con un pase por encima de la cabeza al 4.", strokes: [["pass", "o3", "o4"]] }
            ])
        }
    });

    add({
        id: "ej-detras-parejas",
        name: "Por detrás de la espalda: parejas en el lugar",
        concepts: ["behind-back-pass"],
        works: ["Pase por detrás de la espalda", "Coordinación", "Recepción lateral"],
        short: "Aprender el gesto sin presión",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 16, minutes: [5, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Aprender el pase por detrás de la espalda hacia los dos lados, con precisión.",
        secondary: ["Envolver la cadera con la mano y el antebrazo", "Mirada al frente", "Recepción lateral"],
        players: "De 2 a 16, en parejas",
        organization: "Pasador mirando al aro y compañero a su costado, a unos 3 metros.",
        development: "El pasador lleva el balón a la cadera con la mano del lado contrario al compañero, envuelve por detrás y suelta con un golpe de muñeca hacia él. El compañero devuelve por delante. Diez de cada lado.",
        rules: ["La mirada va al frente, no al compañero", "El balón sale a la altura de la cintura del receptor", "Diez por lado"],
        cues: ["«¡Cadera y muñeca!»", "«¡Envolvé, no tires!»", "«¡Ojos al frente!»"],
        errors: ["Lanzar el balón con todo el brazo y que salga alto", "Girar el cuerpo hacia el compañero", "Soltar demasiado pronto y que vaya hacia atrás"],
        corrections: ["Golpe corto de muñeca al final del gesto", "Mantener los hombros mirando al frente", "Soltar cuando la mano pasa por la espalda, apuntando al compañero"],
        questions: ["¿Qué mano usás si el compañero está a tu izquierda?", "¿Cuándo tiene sentido este pase en un partido?"],
        variants: ["Caminando", "Pase picado por detrás", "Con un defensor pasivo delante"],
        progressions: ["Por detrás de la espalda en carrera"],
        regressions: ["Solo el gesto alrededor de la cintura, sin pasar"],
        evaluation: ["8 de 10 pases a la cintura del receptor, de cada lado", "Hombros mirando al frente"],
        board: {
            id: "detras-parejas",
            title: "Por detrás de la espalda en el lugar",
            intro: "El 1 mira al aro; el 2 a su izquierda (a la izquierda de la imagen) y después a su derecha.",
            spec: T.spec({ o1: O("1", 8.0, 6.0), o2: O("2", 8.0, 9.4) }, [
                { name: "Organización", note: "El 1 mira al aro. El 2 a su izquierda, a unos 3 metros.", ball: "o1" },
                { name: "Balón a la cadera", note: "El 1 lleva el balón a la cadera derecha, lejos del compañero." },
                { name: "Pase por detrás", note: "Envuelve por la espalda con la derecha y suelta con la muñeca hacia el 2.", strokes: [["pass", "o1", "o2", -0.6]] },
                { name: "Devolución", note: "El 2 devuelve por delante.", strokes: [["pass", "o2", "o1"]] },
                { name: "Al otro lado", note: "El 2 pasa a la derecha del 1.", strokes: [["move", "o2", [8.0, 2.6], -1.2]] },
                { name: "Con la izquierda", note: "Ahora el balón va a la cadera izquierda y sale por detrás hacia la derecha.", strokes: [["pass", "o1", "o2", 0.6]] }
            ])
        }
    });

    add({
        id: "ej-detras-carrera",
        name: "Por detrás de la espalda en carrera",
        concepts: ["behind-back-pass", "pase-carrera"],
        works: ["Pase por detrás de la espalda", "Pase en carrera", "Coordinación"],
        short: "El gesto en movimiento, sin perder velocidad",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "global",
        objective: "Pasar por detrás de la espalda corriendo, sin frenar y sin cometer pasos.",
        secondary: ["Coordinar el gesto con los apoyos", "Recibir en carrera", "Mantener la distancia con el compañero"],
        players: "De 2 a 16, en parejas por turnos",
        organization: "Parejas en la línea de fondo, a unos 5 metros. Van hasta mitad de cancha y vuelven.",
        development: "Trotando, el de la derecha pasa por detrás de la espalda y el compañero devuelve por delante. En la vuelta cambian de lado, así se usan las dos manos. Después, más rápido.",
        rules: ["Sin botar", "Máximo dos apoyos con el balón", "El pase por detrás va adelante del compañero"],
        cues: ["«¡Envolvé en el paso!»", "«¡Adelante del compañero!»", "«¡Sin frenar!»"],
        errors: ["Frenar para hacer el gesto", "Pase que queda atrás del compañero", "Cometer pasos"],
        corrections: ["Soltar en el apoyo del pie del lado de la mano que pasa", "Apuntar un metro delante del compañero", "Recibir con un salto corto y soltar al apoyar"],
        questions: ["¿En qué apoyo te sale mejor el pase?", "¿Qué tenés que cambiar para que el pase llegue adelante?"],
        variants: ["Con un defensor pasivo entre los dos", "Pase picado por detrás", "Terminar en bandeja"],
        progressions: ["2 contra 1: el defensor corta la línea"],
        regressions: ["Caminando"],
        evaluation: ["Recorrido sin pasos ni pérdidas", "Pases por detrás que llegan adelante del compañero"],
        board: {
            id: "detras-carrera",
            title: "Por detrás de la espalda en carrera",
            intro: "Una pareja corre hacia mitad de cancha. El 1 va por la izquierda de la imagen, que es su derecha: su compañero queda a su izquierda.",
            spec: T.spec({ o1: O("1", 0.8, 10.0), o2: O("2", 0.8, 5.0) }, [
                { name: "Organización", note: "Pareja en la línea de fondo, a unos 5 metros. El 1 con el balón.", ball: "o1" },
                { name: "Trote", note: "Salen trotando; el 1 lleva el balón a la cadera derecha.", strokes: [["cut", "o1", [3.6, 10.0]], ["cut", "o2", [3.8, 5.0]]] },
                { name: "Pase por detrás", note: "En el apoyo del pie derecho, el 1 envuelve y pasa por detrás adelante del 2.", strokes: [["cut", "o1", [7.0, 10.0]], ["cut", "o2", [7.4, 5.0]], ["pass", "o1", [7.4, 5.0], -0.6]] },
                { name: "Devolución por delante", note: "El 2 recibe y devuelve por delante, adelante del 1.", ball: "o2", strokes: [["cut", "o1", [10.6, 10.0]], ["cut", "o2", [10.4, 5.0]], ["pass", "o2", [10.6, 10.0]]] },
                { name: "Otra vez y vuelta", note: "Otro pase por detrás antes de mitad de cancha. En la vuelta cambian de lado.", ball: "o1", strokes: [["cut", "o1", [13.4, 10.0]], ["cut", "o2", [13.6, 5.0]], ["pass", "o1", [13.6, 5.0], -0.6]] }
            ])
        }
    });

    add({
        id: "ej-detras-2c1",
        name: "2 contra 1: el defensor corta la línea",
        concepts: ["behind-back-pass"],
        works: ["Pase por detrás de la espalda", "2 contra 1", "Lectura del defensor"],
        short: "Usar el pase por detrás cuando el pase normal está cortado",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "Pasar por detrás de la espalda cuando el defensor se mete en la línea del pase por delante.",
        secondary: ["Botar con la mano lejos del compañero", "Leer el momento del pase", "Finalizar el 2 contra 1"],
        players: "De 3 a 12, en grupos de tres",
        organization: "Dos atacantes arriba: el que bota en el centro y el compañero a su derecha, en el carril. Un defensor en la línea de tiros libres.",
        development: "El que bota ataca con la izquierda. El defensor se cruza delante, entre él y su compañero. El pase por delante quedó cortado: pase por detrás de la espalda hacia la derecha y bandeja del compañero. Si el defensor se queda atrás, el que bota termina.",
        rules: ["El pase por detrás solo si el defensor cortó la línea", "Pérdida o pase tocado: punto para la defensa", "Máximo un bote del receptor"],
        cues: ["«¡Si corta la línea, por detrás!»", "«¡Mano lejos del compañero!»", "«¡Recibí y terminá!»"],
        errors: ["Usar el pase por detrás sin necesidad", "Botar con la mano del lado del compañero", "Pase que se va detrás del receptor"],
        corrections: ["El entrenador pregunta qué vio antes de pasar", "Cambiar de mano antes de la línea de tres", "Apuntar adelante del receptor"],
        questions: ["¿Qué pase hubieras hecho si el defensor no se cruzaba?", "¿Por qué botás con la mano de afuera?"],
        variants: ["Desde el otro lado (pase con la derecha)", "Pase picado por detrás", "Con un segundo defensor que persigue"],
        progressions: ["2 contra 1: el defensor sigue tus ojos"],
        regressions: ["Defensor que siempre corta la línea"],
        evaluation: ["Usa el pase por detrás solo cuando el defensor corta", "Pase a la mano del receptor en carrera"],
        board: {
            id: "detras-2c1",
            title: "2 contra 1: pase por detrás",
            intro: "El 1 bota hacia el aro con la izquierda; el 2 va por su derecha. X1 espera en la línea de tiros libres.",
            spec: T.spec({ o1: O("1", 9.8, 6.4), o2: O("2", 9.8, 2.2), x1: D("1", 5.6, 5.4) }, [
                { name: "Organización", note: "El 1 con el balón en el centro, botando con la izquierda. El 2 en el carril de su derecha.", ball: "o1" },
                { name: "Ataque", note: "Los dos avanzan hacia el aro.", strokes: [["dribble", "o1", [7.0, 6.2]], ["cut", "o2", [6.8, 2.2]]] },
                { name: "El defensor corta la línea", note: "X1 se cruza delante, entre el 1 y el 2: el pase por delante quedó tapado.", strokes: [["rotation", "x1", [6.0, 4.2]]] },
                { name: "Pase por detrás", note: "El 1 envuelve por la espalda con la izquierda y pasa adelante del 2.", strokes: [["cut", "o2", [4.0, 2.6]], ["pass", "o1", [4.0, 2.6], 0.6]] },
                { name: "Ataque al aro", note: "El 2 recibe en carrera y va al aro.", ball: "o2", strokes: [["dribble", "o2", [2.4, 5.0]]] },
                { name: "Finalización", note: "Bandeja antes de que X1 se recupere.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-envolvente-cono",
        name: "Picado envolvente alrededor del cono",
        concepts: ["bounce-wrap", "pase-picado"],
        works: ["Pase picado envolvente", "Pase picado", "Paso de costado"],
        short: "Rodear la pierna del defensor con el picado",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón y un cono por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Aprender el picado envolvente: paso de costado y pase con una mano que rodea la pierna del defensor.",
        secondary: ["Paso largo hacia el costado", "Pase con una mano, bajo", "Bote cerca del receptor"],
        players: "De 2 a 16, en parejas",
        organization: "Pasador con balón, un cono delante simulando el pie del defensor y receptor en diagonal, a unos 4 metros.",
        development: "El pasador da un paso largo de costado, más allá del cono, baja el balón con una mano y pasa picado envolviendo el cono. Después el receptor cambia de lado para trabajar la otra mano.",
        rules: ["El balón no puede tocar el cono", "Pase con una mano", "El bote cae más cerca del receptor que del pasador"],
        cues: ["«¡Paso largo y abajo!»", "«¡Rodeá la pierna!»", "«¡Una mano, muñeca!»"],
        errors: ["Pasar sin el paso de costado y pegar en el cono", "Picado alto y lento", "Pase con dos manos que no rodea"],
        corrections: ["El pie del paso queda al lado del cono", "Soltar por debajo de la rodilla", "La mano empuja de atrás hacia adelante, rodeando"],
        questions: ["¿Para qué sirve el paso de costado?", "¿Qué pierna del defensor rodeás?"],
        variants: ["Con un defensor pasivo en lugar del cono", "Receptor que corta hacia el aro", "Después de un bote"],
        progressions: ["Envolvente contra el brazo del defensor"],
        regressions: ["Picado normal con dos manos al costado del cono"],
        evaluation: ["8 de 10 pases sin tocar el cono, de cada lado", "Bote cerca del receptor"],
        board: {
            id: "envolvente-cono",
            title: "Picado envolvente alrededor del cono",
            intro: "El cono hace de pie del defensor. El 1 pasa; el 2 recibe en diagonal.",
            spec: T.spec({ o1: O("1", 8.6, 7.5), o2: O("2", 4.6, 4.4) }, [
                { name: "Organización", note: "El 1 con balón y un cono delante. El 2 en diagonal.", ball: "o1" },
                { name: "Paso de costado", note: "El 1 da un paso largo hacia el lado del 2, más allá del cono.", strokes: [["move", "o1", [8.2, 6.4]]] },
                { name: "Picado envolvente", note: "Con una mano y bajo, rodea el cono y bota cerca del 2.", strokes: [["pass", "o1", "o2", 0.9]] },
                { name: "Vuelta", note: "El 2 devuelve y el 1 vuelve a su lugar.", strokes: [["pass", "o2", "o1"], ["move", "o1", [8.6, 7.5]]] },
                { name: "Del otro lado", note: "El 2 cambia de lado: paso y envolvente con la otra mano.", strokes: [["move", "o2", [4.6, 10.6], -1.2]] },
                { name: "Envolvente con la otra mano", note: "Mismo gesto hacia el otro lado.", strokes: [["pass", "o1", "o2", -0.9]] }
            ], { cones: [[7.6, 7.5]] })
        }
    });

    add({
        id: "ej-envolvente-defensor",
        name: "Envolvente contra el brazo del defensor",
        concepts: ["bounce-wrap"],
        works: ["Pase picado envolvente", "Finta de pase", "Pase al poste"],
        short: "Fintar arriba y envolver abajo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Hacer subir las manos del defensor con una finta y meter el picado envolvente al compañero del poste.",
        secondary: ["Finta creíble", "Paso de costado rápido", "Poste que se ofrece"],
        players: "De 3 a 12, en grupos de tres: pasador, defensor y poste",
        organization: "Pasador en el codo izquierdo con su defensor. Un poste en el bloque bajo del mismo lado.",
        development: "El defensor tapa con los brazos. El pasador finta un pase arriba; cuando el defensor sube las manos, paso de costado y picado envolvente al poste, que termina. Primero el defensor reacciona siempre a la finta; después elige.",
        rules: ["La finta es con el balón y la mirada", "Si el defensor no sube las manos, pase por arriba", "El poste termina con un máximo de un bote"],
        cues: ["«¡Finta arriba, pase abajo!»", "«¡Paso y envolvé!»", "«¡Poste, pedí abajo!»"],
        errors: ["Finta lenta que el defensor no cree", "Envolvente sin el paso de costado", "Pasar abajo aunque el defensor tenga las manos abajo"],
        corrections: ["Finta corta con los ojos al aro", "Pie del paso al lado del pie del defensor", "Mirar las manos del defensor antes de elegir el pase"],
        questions: ["¿Qué tiene que pasar para que elijas el envolvente?", "¿Qué hacés si el defensor baja los brazos?"],
        variants: ["Desde el ala", "Poste que corta desde el lado débil", "Con un defensor sobre el poste"],
        progressions: ["Penetración y envolvente al que corta"],
        regressions: ["Defensor que siempre sube las manos"],
        evaluation: ["Elige el envolvente solo con las manos del defensor arriba", "Pase sin toque en 4 de 5 repeticiones"],
        board: {
            id: "envolvente-defensor",
            title: "Envolvente contra el defensor",
            intro: "El 1 en el codo izquierdo con X1; el 4 en el bloque bajo del mismo lado.",
            spec: T.spec({ o1: O("1", 6.2, 9.8), x1: D("1", 5.2, 9.6), o4: O("4", 2.6, 9.6) }, [
                { name: "Organización", note: "El 1 en el codo con balón, X1 delante. El 4 en el bloque bajo.", ball: "o1" },
                { name: "Finta arriba", note: "El 1 finta un pase por encima; X1 sube las manos.", texts: [{ x: 4.4, y: 9.6, text: "manos arriba", size: "s", color: "#dc2626" }] },
                { name: "Paso y envolvente", note: "Paso de costado y picado envolvente por debajo del brazo de X1.", texts: [], strokes: [["move", "o1", [5.6, 11.0]], ["pass", "o1", "o4", -0.8]] },
                { name: "Finalización", note: "El 4 recibe y termina.", strokes: [["shot", "o4", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-envolvente-penetracion",
        name: "Penetración y envolvente al que corta",
        concepts: ["bounce-wrap"],
        works: ["Pase picado envolvente", "Penetración", "Juego con el pívot"],
        short: "Rodear al defensor que ayuda",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "aplicacion", tipo: "situacion-real", opposition: true,
        objective: "Cuando el defensor del pívot sale a la ayuda, rodearlo con un picado envolvente al pívot que se mete bajo el aro.",
        secondary: ["Penetración hacia el codo", "Pívot que se mueve hacia el aro", "Finalización cerca del aro"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Atacante con balón arriba con su defensor. Pívot en el bloque bajo derecho con su defensor.",
        development: "El atacante penetra hacia el codo derecho. El defensor del pívot sale a frenarlo. El atacante da un paso de costado y mete el envolvente al pívot, que se movió hacia el aro. Si nadie ayuda, termina el penetrador.",
        rules: ["El pívot se mueve cuando su defensor ayuda", "Pase interceptado: punto para la defensa", "Juego hasta la canasta o la pérdida"],
        cues: ["«¡Atacá el codo!»", "«¡Si ayuda, envolvé!»", "«¡Pívot, al aro!»"],
        errors: ["Pasar antes de que llegue la ayuda", "Picado recto que el defensor toca con el pie", "Pívot quieto que no se ofrece"],
        corrections: ["Esperar el paso del defensor del pívot", "Paso de costado para rodearlo", "Pívot que sigue la línea de fondo hacia el aro"],
        questions: ["¿Cuándo sabés que el defensor del pívot ayuda?", "¿Por qué envolvente y no picado recto?"],
        variants: ["Penetración por la línea de fondo", "Con un tirador en la esquina (más opciones)", "Defensor que finta la ayuda"],
        progressions: ["3 contra 2: descarga o pase dejado"],
        regressions: ["Defensor del pívot que ayuda siempre"],
        evaluation: ["Lee la ayuda y pasa en 4 de 5 repeticiones", "Pase que llega bajo, sin toque"],
        board: {
            id: "envolvente-penetracion",
            title: "Penetración y envolvente al pívot",
            intro: "El 1 penetra desde arriba con X1; el 5 en el bloque bajo derecho con X5.",
            spec: T.spec({ o1: O("1", 9.0, 7.4), x1: D("1", 7.6, 7.2), o5: O("5", 2.6, 5.2), x5: D("5", 2.4, 6.2) }, [
                { name: "Organización", note: "El 1 arriba con balón y X1. El 5 en el bloque bajo con X5.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el codo derecho; X1 queda atrás.", strokes: [["dribble", "o1", [5.4, 5.6]], ["rotation", "x1", [6.6, 6.6]]] },
                { name: "Ayuda", note: "X5 sale a frenar al 1 y deja al 5.", strokes: [["rotation", "x5", [4.2, 5.8]]] },
                { name: "Envolvente", note: "Paso de costado y picado envolvente alrededor de X5; el 5 se mete hacia el aro.", strokes: [["cut", "o5", [1.8, 6.4]], ["pass", "o1", [1.8, 6.4], 0.8]] },
                { name: "Finalización", note: "El 5 recibe bajo el aro y termina.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Lecturas y aplicaciones tácticas
    // ------------------------------------------------------------------
    add({
        id: "ej-pocket-2c0",
        name: "Pick and roll sin defensa: pocket pass al que rueda",
        concepts: ["pocket", "pase-picado"],
        works: ["Pocket pass", "Pase picado", "Pick and roll"],
        short: "El pase corto y bajo al bloqueador que rueda",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "analitico",
        objective: "Aprender el pocket pass: picado corto con una mano, al bolsillo del bloqueador que rueda.",
        secondary: ["Usar el bloqueo pegado al hombro", "Pasar con la mano lejos del defensor imaginario", "Recepción baja del que rueda"],
        players: "De 2 a 12, en parejas por turnos",
        organization: "Base con balón arriba; pívot en el codo izquierdo. Sin defensa.",
        development: "El pívot sube a bloquear. El base usa el bloqueo hacia la derecha con dos botes. El pívot rueda hacia el aro y el base le pasa picado, corto y con una mano, a la altura de la cadera. El pívot termina. Rotan.",
        rules: ["El pase sale antes del tercer bote", "Picado con una mano", "El pívot recibe bajo y termina sin botar"],
        cues: ["«¡Hombro con hombro!»", "«¡Al bolsillo!»", "«¡Rodá mirando el balón!»"],
        errors: ["Pase alto que en un partido se intercepta", "Base que se aleja demasiado del bloqueo", "Pívot que rueda de espaldas al balón"],
        corrections: ["Soltar el pase por debajo de la cintura", "Pasar rozando el hombro del bloqueador", "Rodar abriendo el pecho hacia el base"],
        questions: ["¿Por qué el pocket pass va bajo?", "¿Qué tiene que hacer el pívot para recibirlo?"],
        variants: ["Hacia el otro lado", "Bloqueo en el ala", "Con un defensor pasivo en el balón"],
        progressions: ["Pocket pass contra el defensor que sale a mostrar"],
        regressions: ["Pase picado con dos manos, caminando"],
        evaluation: ["Pase bajo que llega a la cadera en 8 de 10 repeticiones", "Pase antes del tercer bote"],
        board: {
            id: "pocket-2c0",
            title: "Pocket pass sin defensa",
            intro: "El 1 arriba con el balón; el 5 sube desde el codo izquierdo a bloquear.",
            spec: T.spec({ o1: O("1", 9.4, 7.8), o5: O("5", 6.0, 9.4) }, [
                { name: "Organización", note: "El 1 arriba con balón; el 5 en el codo izquierdo.", ball: "o1" },
                { name: "Bloqueo", note: "El 5 sube y bloquea del lado derecho del 1.", strokes: [["screen_on", "o5", [8.4, 6.6]]] },
                { name: "Uso del bloqueo", note: "El 1 sale hacia la derecha pegado al hombro del 5.", strokes: [["dribble", "o1", [7.0, 4.8], 0.4]] },
                { name: "Continuación", note: "El 5 pivota y rueda hacia el aro mirando al balón.", strokes: [["cut", "o5", [4.6, 6.6]]] },
                { name: "Pocket pass", note: "Picado corto con una mano, a la cadera del 5.", strokes: [["cut", "o5", [3.0, 7.0]], ["pass", "o1", [3.0, 7.0]]] },
                { name: "Finalización", note: "El 5 recibe bajo y termina sin botar.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-pocket-show",
        name: "Pocket pass contra el defensor que sale a mostrar",
        concepts: ["pocket"],
        works: ["Pocket pass", "Pick and roll 2 contra 2", "Lectura del defensor del bloqueador"],
        short: "Pasar entre los dos defensores cuando salen al balón",
        cats: ["U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de cuatro",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Cuando el defensor del bloqueador sale a frenar al base, pasar picado entre los dos defensores al que rueda.",
        secondary: ["Dividir a los dos defensores con el bote", "Pase rápido, sin esperar", "Rodar al espacio libre"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Base arriba con su defensor; pívot en el codo izquierdo con su defensor detrás.",
        development: "Pick and roll 2 contra 2. El defensor del bloqueador sale a mostrarse delante del base. El base ataca el hueco entre los dos defensores y suelta el pocket pass al que rueda. Si el defensor del bloqueador se queda atrás, el base tira o penetra.",
        rules: ["Se juega hasta canasta o pérdida", "Pase interceptado: punto para la defensa", "El defensor del bloqueador elige: salir o quedarse"],
        cues: ["«¡Atacá el hueco!»", "«¡Si sale, al bolsillo!»", "«¡Rodá rápido!»"],
        errors: ["Alejarse del bloqueo y pasar desde lejos", "Pase por encima que el defensor intercepta", "Pívot que rueda tarde"],
        corrections: ["Dos botes hacia el hueco antes de pasar", "Picado con la mano lejos del defensor", "Rodar apenas el base pasa el hombro"],
        questions: ["¿Qué espacio queda libre cuando el defensor del bloqueador sale?", "¿Qué hacés si se queda atrás?"],
        variants: ["Bloqueo en el ala", "Con un ayudante en el lado débil", "El defensor del bloqueador cambia de marca"],
        progressions: ["Pick and roll de 3 contra 3: pocket, pase cruzado o tiro"],
        regressions: ["El defensor del bloqueador siempre sale"],
        evaluation: ["Elige el pocket pass cuando el defensor sale en 4 de 5 repeticiones", "Pase sin pérdida"],
        board: {
            id: "pocket-show",
            title: "Pocket pass contra el defensor que sale",
            intro: "El 1 con X1; el 5 con X5. Pick and roll hacia la derecha.",
            spec: T.spec({ o1: O("1", 9.6, 7.8), x1: D("1", 8.6, 7.6), o5: O("5", 6.0, 9.4), x5: D("5", 5.0, 9.0) }, [
                { name: "Organización", note: "El 1 arriba con X1. El 5 en el codo izquierdo con X5 detrás.", ball: "o1" },
                { name: "Bloqueo", note: "El 5 bloquea a X1 del lado derecho.", strokes: [["screen_on", "o5", [8.6, 6.6]]] },
                { name: "El defensor sale", note: "El 1 usa el bloqueo y X5 sale a mostrarse delante de él.", strokes: [["dribble", "o1", [7.4, 5.0], 0.4], ["rotation", "x5", [6.4, 4.4]]] },
                { name: "Pocket pass", note: "El 5 rueda; el 1 pasa picado entre X5 y X1.", strokes: [["cut", "o5", [4.0, 6.6]], ["pass", "o1", [4.0, 6.6]], ["rotation", "x1", [7.6, 6.4]]] },
                { name: "Finalización", note: "El 5 termina antes de que X5 vuelva.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-pocket-lectura",
        name: "Pick and roll de 3 contra 3: pocket, pase cruzado o tiro",
        concepts: ["pocket", "skip", "kick-out"],
        works: ["Pocket pass", "Pase cruzado al lado débil", "Pase de descarga", "Lectura de la ayuda"],
        short: "Leer quién ayuda sobre el que rueda",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 6, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de seis",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En el pick and roll, pasar al que rueda si nadie lo ayuda o cruzar el balón a la esquina si el defensor de la esquina ayuda.",
        secondary: ["Atraer a dos defensores", "Pase cruzado tenso por encima", "Tiro de recepción en la esquina"],
        players: "De 6 a 12: tres atacantes y tres defensores",
        organization: "Base arriba, pívot en el codo izquierdo y tirador en la esquina izquierda, cada uno con su defensor.",
        development: "Pick and roll hacia la derecha. Si nadie ayuda sobre el que rueda, pocket pass. Si el defensor de la esquina ayuda, pase cruzado a la esquina y tiro. Los defensores eligen. Se juega hasta canasta o pérdida.",
        rules: ["Los defensores pueden elegir cómo defender", "El base decide antes del tercer bote", "Canasta tras pase cruzado: 2 puntos extra"],
        cues: ["«¡Mirá la esquina!»", "«¡Si ayuda, cruzala!»", "«¡Si nadie ayuda, al bolsillo!»"],
        errors: ["Pasar siempre al que rueda aunque haya ayuda", "Pase cruzado bombeado que da tiempo al closeout", "Tirador que se esconde detrás de su defensor"],
        corrections: ["Mirar primero al defensor de la esquina", "Pase cruzado tenso, por encima de la cabeza", "Tirador abierto, con las manos listas en la esquina"],
        questions: ["¿Quién queda libre si el defensor de la esquina ayuda?", "¿Por qué el pase cruzado tiene que ser tenso?"],
        variants: ["Tirador en el ala en lugar de la esquina", "Cuatro contra cuatro", "El defensor del bloqueador cambia"],
        progressions: ["Pase a partido: rodar y cruzar en el 5 contra 5"],
        regressions: ["El defensor de la esquina ayuda siempre"],
        evaluation: ["Decisión correcta en 4 de 5 posesiones", "Pase cruzado que llega a las manos del tirador"],
        board: {
            id: "pocket-lectura",
            title: "Pick and roll de 3 contra 3",
            intro: "El 1 con X1, el 5 con X5 y el 3 en la esquina izquierda con X3. Pick and roll hacia la derecha.",
            spec: T.spec({ o1: O("1", 9.6, 7.8), x1: D("1", 8.6, 7.6), o5: O("5", 6.0, 9.4), x5: D("5", 5.0, 9.0), o3: O("3", 1.0, 14.0), x3: D("3", 2.4, 12.6) }, [
                { name: "Organización", note: "Tres atacantes con sus defensores. El 3 abierto en la esquina izquierda.", ball: "o1" },
                { name: "Bloqueo y uso", note: "El 5 bloquea y el 1 sale hacia la derecha; X5 sale a frenarlo.", strokes: [["screen_on", "o5", [8.6, 6.6]], ["dribble", "o1", [7.2, 4.8], 0.4], ["rotation", "x5", [6.4, 4.2]]] },
                { name: "Rueda y ayuda", note: "El 5 rueda; X3 deja la esquina para tapar al que rueda.", strokes: [["cut", "o5", [3.6, 6.8]], ["rotation", "x3", [3.0, 8.4]]] },
                { name: "Pase cruzado", note: "Con X3 en la ayuda, el 1 cruza el balón por encima a la esquina.", strokes: [["pass", "o1", "o3"]] },
                { name: "Tiro", note: "El 3 tira antes de que X3 llegue. Si X3 no ayudaba, pocket pass al 5.", strokes: [["shot", "o3", HOOP], ["rotation", "x3", [2.0, 12.4]]] }
            ])
        }
    });

    add({
        id: "ej-dejado-dunker",
        name: "Penetración y pase dejado al pívot",
        concepts: ["drop-pass", "pase-picado"],
        works: ["Pase dejado", "Pase picado", "Juego con el pívot en la línea de fondo"],
        short: "El pase corto y suave al pívot junto al aro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "desarrollo", tipo: "analitico",
        objective: "Aprender el pase dejado: pase corto y suave, picado o en la mano, al pívot que espera junto al aro.",
        secondary: ["Penetración hasta la pintura", "Pase con la mano lejos del aro", "Pívot que se ofrece en la línea de fondo"],
        players: "De 2 a 12, en parejas por turnos",
        organization: "Atacante con balón en el ala derecha. Pívot en la línea de fondo, del otro lado de la pintura, junto al aro.",
        development: "El atacante penetra por la línea de fondo hasta la pintura. El pívot da un paso hacia el balón. El atacante deja el balón con un pase corto y suave, y el pívot termina sin botar. Rotan y cambian de lado.",
        rules: ["Pase corto: menos de 3 metros", "El pívot termina sin botar", "El atacante no se frena antes de pasar"],
        cues: ["«¡Penetrá y dejala!»", "«¡Suave, a las manos!»", "«¡Pívot, mostrá las manos!»"],
        errors: ["Pase fuerte que el pívot no puede controlar", "Frenar antes de pasar", "Pívot quieto que espera de espaldas"],
        corrections: ["Pase con la muñeca, sin brazo", "Pasar en el último apoyo de la penetración", "Pívot con las manos arriba y mirando al balón"],
        questions: ["¿Por qué el pase dejado tiene que ser suave?", "¿Cuándo dejás el balón en lugar de terminar?"],
        variants: ["Penetración por el centro", "Pase en la mano en vez de picado", "Con un defensor pasivo sobre el pívot"],
        progressions: ["2 contra 1 cerca del aro: termina o deja"],
        regressions: ["Caminando"],
        evaluation: ["Pase que el pívot controla sin botar en 8 de 10 repeticiones", "Pase sin frenar la penetración"],
        board: {
            id: "dejado-dunker",
            title: "Penetración y pase dejado",
            intro: "El 1 penetra por la línea de fondo desde el ala derecha; el 5 espera junto al aro del otro lado.",
            spec: T.spec({ o1: O("1", 5.6, 1.6), o5: O("5", 1.0, 9.8) }, [
                { name: "Organización", note: "El 1 con balón en el ala; el 5 en la línea de fondo, del otro lado.", ball: "o1" },
                { name: "Penetración", note: "El 1 penetra por la línea de fondo hasta la pintura.", strokes: [["dribble", "o1", [2.6, 5.6], 1.5]] },
                { name: "Pase dejado", note: "El 5 da un paso al balón; el 1 se la deja con un pase corto y suave.", strokes: [["cut", "o5", [1.4, 8.6]], ["pass", "o1", [1.4, 8.6]]] },
                { name: "Finalización", note: "El 5 termina sin botar. Después cambian de lado.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-dejado-2c1",
        name: "2 contra 1 cerca del aro: termina o deja",
        concepts: ["drop-pass"],
        works: ["Pase dejado", "Lectura de la ayuda", "Finalización"],
        short: "Leer al defensor del pívot y decidir",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true,
        objective: "Terminar si el defensor del pívot no ayuda y dejar el balón al pívot si ayuda.",
        secondary: ["Penetración decidida", "Pase corto en el último apoyo", "Pívot que sigue la jugada"],
        players: "De 3 a 12, en grupos de tres: penetrador, pívot y defensor del pívot",
        organization: "Penetrador con balón arriba a la derecha. Pívot junto al aro del lado izquierdo con su defensor.",
        development: "El penetrador ataca el aro. El defensor del pívot decide: si sale a frenar, pase dejado al pívot; si se queda, el penetrador termina. Se cambian roles cada tres repeticiones.",
        rules: ["El defensor elige libremente", "Pase dejado sin ayuda: no vale", "Juego hasta canasta o pérdida"],
        cues: ["«¡Mirá al defensor del pívot!»", "«¡Si sale, dejala!»", "«¡Si se queda, terminá!»"],
        errors: ["Pasar siempre, aunque el defensor no ayude", "Pasar demasiado temprano y que el defensor vuelva", "Pase fuerte al pívot"],
        corrections: ["Decir «sale» o «se queda» al decidir", "Pasar en el último apoyo, cerca del aro", "Pase suave a las manos del pívot"],
        questions: ["¿Qué te dice el defensor del pívot con el primer paso?", "¿Qué pase es más fácil de controlar para el pívot?"],
        variants: ["Penetración desde el ala", "Con un segundo defensor que persigue al penetrador", "El defensor puede fintar la ayuda"],
        progressions: ["3 contra 2: descarga o pase dejado"],
        regressions: ["Defensor que sale siempre"],
        evaluation: ["Decisión correcta en 4 de 5 repeticiones", "Pase dejado controlado por el pívot"],
        board: {
            id: "dejado-2c1",
            title: "2 contra 1 cerca del aro",
            intro: "El 1 penetra desde arriba a la derecha; el 5 junto al aro a la izquierda con X5.",
            spec: T.spec({ o1: O("1", 8.4, 4.6), o5: O("5", 1.0, 9.8), x5: D("5", 1.8, 9.0) }, [
                { name: "Organización", note: "El 1 con balón arriba; el 5 junto al aro con X5.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el aro con decisión.", strokes: [["dribble", "o1", [4.0, 6.2]]] },
                { name: "El defensor decide", note: "X5 sale a frenar al 1 y deja al 5.", strokes: [["rotation", "x5", [3.0, 7.2]]] },
                { name: "Pase dejado", note: "En el último apoyo, el 1 deja el balón al 5, que se acercó al aro.", strokes: [["cut", "o5", [1.4, 8.4]], ["pass", "o1", [1.4, 8.4]]] },
                { name: "Finalización", note: "El 5 termina. Si X5 se quedaba, terminaba el 1.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-dejado-3c2",
        name: "3 contra 2: descarga o pase dejado",
        concepts: ["drop-pass", "kick-out"],
        works: ["Pase dejado", "Pase de descarga", "Lectura de la ayuda"],
        short: "Elegir el pase según quién ayuda",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 5, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Después de la penetración, dejar el balón al pívot si ayuda su defensor o descargar a la esquina si ayuda el defensor del tirador.",
        secondary: ["Penetrar hasta que alguien ayude", "Elegir el pase correcto", "Tiro o finalización del receptor"],
        players: "De 5 a 12: tres atacantes y dos defensores",
        organization: "Penetrador arriba, tirador en la esquina derecha y pívot junto al aro del lado izquierdo. Defensores con el tirador y con el pívot.",
        development: "El penetrador ataca el centro. Si ayuda el defensor del pívot, pase dejado. Si ayuda el defensor de la esquina, descarga y tiro. Si nadie ayuda, termina él. Los defensores eligen.",
        rules: ["Los defensores eligen a quién ayudar", "Decisión antes del último apoyo", "Pase dejado o descarga correcta: un punto extra"],
        cues: ["«¡Atacá hasta que alguien venga!»", "«¡Dejá o descargá!»", "«¡El que queda libre!»"],
        errors: ["Decidir antes de que la defensa se mueva", "Descargar cuando ayudó el defensor del pívot", "Pase dejado fuerte"],
        corrections: ["Penetrar hasta la línea de tiros libres antes de leer", "Nombrar al defensor que ayudó", "Pase suave y corto al pívot"],
        questions: ["¿Quién queda libre si ayuda el defensor del pívot?", "¿Y si ayuda el de la esquina?"],
        variants: ["Cuatro contra tres con un tirador más", "Penetración desde el ala", "Defensores que fintan la ayuda"],
        progressions: ["Pase a partido en el 5 contra 5 con la regla de penetrar y pasar"],
        regressions: ["El entrenador indica qué defensor ayuda"],
        evaluation: ["Decisión correcta en 4 de 5 posesiones", "Pases que llegan a las manos del libre"],
        board: {
            id: "dejado-3c2",
            title: "3 contra 2: descarga o pase dejado",
            intro: "El 1 penetra; el 3 en la esquina derecha con X3 y el 5 junto al aro a la izquierda con X5.",
            spec: T.spec({ o1: O("1", 8.8, 7.5), o3: O("3", 1.0, 1.0), x3: D("3", 2.4, 2.2), o5: O("5", 1.0, 9.8), x5: D("5", 1.8, 9.0) }, [
                { name: "Organización", note: "El 1 arriba con balón. El 3 en la esquina derecha y el 5 junto al aro, cada uno con su defensor.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el centro hasta la pintura.", strokes: [["dribble", "o1", [4.2, 7.2]]] },
                { name: "Ayuda del defensor del pívot", note: "X5 sale a frenar al 1. X3 se queda con el 3.", strokes: [["rotation", "x5", [3.0, 8.2]]] },
                { name: "Pase dejado", note: "El 1 deja el balón al 5, que se acerca al aro.", strokes: [["cut", "o5", [1.4, 8.6]], ["pass", "o1", [1.4, 8.6]]] },
                { name: "Finalización", note: "El 5 termina. Si hubiera ayudado X3, la descarga al 3 era el pase.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-bombeado-poste",
        name: "Pase bombeado al poste con el defensor por delante",
        concepts: ["lob", "pase-cabeza"],
        works: ["Pase bombeado", "Pase al poste", "Sello del pívot"],
        short: "Pasar por encima del defensor que se adelanta",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "aplicacion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Cuando el defensor del poste se pone por delante, pasar bombeado por encima al espacio detrás de él.",
        secondary: ["Sello del poste con la espalda", "Pase que cae junto al aro", "Recepción arriba y finalización"],
        players: "De 3 a 12: pasador, poste y defensor del poste (más un defensor del pasador para avanzados)",
        organization: "Pasador en el ala derecha. Poste en el bloque bajo del mismo lado con su defensor por delante, entre el balón y el poste.",
        development: "El defensor se adelanta para cortar el pase recto. El poste lo sella con la espalda y pide arriba. El pasador bombea al espacio entre el poste y el aro. El poste salta, recibe y termina. Sin ayuda del lado débil (se aclara en la consigna).",
        rules: ["El bombeado solo si el defensor está por delante", "El poste no empuja con las manos", "Pase que se va por la línea de fondo: punto para la defensa"],
        cues: ["«¡Sellá y pedí arriba!»", "«¡Bombeado al espacio!»", "«¡Que caiga junto al aro!»"],
        errors: ["Pase muy alto que tarda y llega la ayuda", "Pase corto que el defensor toca", "Poste que pierde el sello"],
        corrections: ["Curva corta, apenas por encima de las manos del defensor", "Apuntar al cuadro del tablero", "Poste con cadera atrás y brazo arriba"],
        questions: ["¿Por qué funciona el bombeado si el defensor está delante?", "¿Qué pasa si hay un defensor del lado débil?"],
        variants: ["Desde la parte de arriba", "Con un defensor del lado débil que llega a la ayuda", "Defensor del pasador que presiona"],
        progressions: ["Puerta atrás con pase bombeado"],
        regressions: ["Defensor del poste quieto por delante"],
        evaluation: ["Pase que el poste recibe junto al aro en 4 de 5 repeticiones", "Ningún pase tocado"],
        board: {
            id: "bombeado-poste",
            title: "Bombeado al poste",
            intro: "El 1 en el ala derecha; el 5 en el bloque bajo con X5 por delante.",
            spec: T.spec({ o1: O("1", 5.8, 1.8), o5: O("5", 2.6, 5.4), x5: D("5", 3.4, 4.6) }, [
                { name: "Organización", note: "El 1 en el ala con balón. X5 se pone por delante del 5, entre el balón y el poste.", ball: "o1" },
                { name: "Sello", note: "El 5 sella a X5 con la espalda y pide arriba, hacia el aro." },
                { name: "Bombeado", note: "El 1 bombea al espacio entre el 5 y el aro; el 5 gira y salta.", strokes: [["cut", "o5", [2.0, 6.8]], ["pass", "o1", [2.0, 6.8], 1.0]] },
                { name: "Finalización", note: "El 5 recibe arriba y termina sin bajar el balón.", ball: "o5", strokes: [["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-bombeado-puerta-atras",
        name: "Puerta atrás con pase bombeado",
        concepts: ["lob"],
        works: ["Pase bombeado", "Corte por la puerta de atrás", "Lectura de la negación"],
        short: "Castigar al defensor que niega alto",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Cuando el defensor niega alto, el receptor corta por detrás y el pasador lo encuentra con un bombeado (o un picado si el defensor está cerca).",
        secondary: ["Leer la negación", "Elegir entre bombeado y picado", "Finalizar en carrera"],
        players: "De 3 a 12, en grupos de tres: pasador, receptor y defensor",
        organization: "Pasador con balón arriba. Receptor en el ala derecha con su defensor negando alto la línea de pase.",
        development: "El defensor niega el pase al ala. El receptor da un paso afuera y corta por detrás hacia el aro. Si el defensor quedó alto y lejos, el pasador bombea por encima; si está cerca, picado. El receptor termina.",
        rules: ["El corte por detrás empieza cuando el defensor pone el pie en la línea de pase", "El pasador elige bombeado o picado", "Pase tocado: punto para la defensa"],
        cues: ["«¡Si niega, atrás!»", "«¡Alto y lejos, bombeado!»", "«¡Cerca, picado!»"],
        errors: ["Bombear con el defensor pegado al receptor", "Cortar sin la finta afuera", "Pase que se adelanta demasiado y sale por la línea de fondo"],
        corrections: ["Mirar la distancia entre el defensor y el receptor", "Un paso afuera antes del corte", "Apuntar al cuadro del tablero"],
        questions: ["¿Cuándo es mejor el bombeado que el picado?", "¿Qué hace el defensor que te dice que cortes?"],
        variants: ["Desde el lado izquierdo", "Con un defensor del pasador", "Con un ayudante bajo el aro"],
        progressions: ["Pick and roll de 3 contra 3: pocket, pase cruzado o tiro"],
        regressions: ["Defensor que niega quieto"],
        evaluation: ["Pase correcto (bombeado o picado) en 4 de 5 repeticiones", "Corte en el momento de la negación"],
        board: {
            id: "bombeado-puerta-atras",
            title: "Puerta atrás con bombeado",
            intro: "El 1 arriba; el 2 en el ala derecha con X2 negando alto.",
            spec: T.spec({ o1: O("1", 8.8, 7.5), o2: O("2", 5.6, 1.8), x2: D("2", 6.4, 2.8) }, [
                { name: "Organización", note: "El 1 arriba con balón. X2 niega alto el pase al ala.", ball: "o1" },
                { name: "Finta afuera", note: "El 2 da un paso hacia afuera y arriba; X2 lo sigue para negar.", strokes: [["move", "o2", [6.6, 1.4]], ["rotation", "x2", [7.2, 2.4]]] },
                { name: "Corte por detrás", note: "El 2 corta hacia el aro por detrás de X2.", strokes: [["cut", "o2", [3.2, 5.2]]] },
                { name: "Bombeado", note: "X2 quedó alto y lejos: el 1 bombea por encima, adelante del 2.", strokes: [["cut", "o2", [2.2, 6.4]], ["pass", "o1", [2.2, 6.4], 1.0]] },
                { name: "Finalización", note: "El 2 recibe en carrera y termina. Si X2 estaba cerca, el pase era picado.", ball: "o2", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });


    return T.library({
        id: "biblioteca-pase",
        area: "pase",
        name: "Pase y recepción",
        subtitle: "Ejercicios para enseñar y entrenar los pases y la recepción, con su pizarra y su etapa metodológica.",
        updated: "2026-11-28",
        defs: defs
    });
});
