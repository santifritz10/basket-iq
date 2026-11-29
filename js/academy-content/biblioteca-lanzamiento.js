/*
 * Basket Lab · Biblioteca de ejercicios · Lanzamiento
 *
 * Ejercicios para los conceptos del área «Lanzamiento». Cada ejercicio declara los conceptos que
 * trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta). Las consignas de mano y pie se escriben para un
 * tirador diestro; el zurdo las invierte.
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

    var O = T.O, D = T.D, HOOP = T.HOOP;

    var defs = [];
    function add(c) { defs.push(c); }

    // ------------------------------------------------------------------
    // Mecánica: tiro en apoyo y tiro en suspensión
    // ------------------------------------------------------------------
    add({
        id: "ej-tiro-una-mano",
        name: "Tiro a una mano cerca del aro",
        concepts: ["set-shot"],
        works: ["Tiro en apoyo", "Alineación codo-muñeca-aro", "Seguimiento del tiro"],
        short: "Construir la mecánica desde cerca",
        cats: ["Mini", "U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 12, minutes: [6, 10],
        materials: ["Balones"], materialsText: "Un balón por jugador (o por pareja si hay pocos aros)",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Tirar con una sola mano, cerca del aro, con el codo bajo el balón y la muñeca que termina hacia el aro.",
        secondary: ["Pies orientados al aro", "Balón que gira hacia atrás", "Mantener el seguimiento hasta que el balón entra"],
        players: "De 1 a 12, de a uno o dos por aro",
        organization: "Un jugador por aro, a un metro y medio, de frente. Cada uno toma su rebote.",
        development: "Tiro con la mano de tiro sola (la otra a un costado). Cinco tiros encestados seguidos desde el mismo lugar habilitan un paso atrás. Después se repite en el lado derecho y en el izquierdo del aro.",
        rules: ["La mano de apoyo no toca el balón", "Se avanza solo con cinco seguidos", "El seguimiento se mantiene hasta que el balón toca el aro"],
        cues: ["«¡Codo bajo el balón!»", "«¡Mano en la canasta!»", "«¡Quedate arriba!»"],
        errors: ["Codo abierto hacia afuera", "Balón apoyado en la palma", "Bajar el brazo apenas sale el tiro"],
        corrections: ["Alinear pie, rodilla, codo y aro", "Dejar un espacio entre el balón y la palma", "Contar dos con el brazo arriba"],
        questions: ["¿Hacia dónde apunta tu muñeca al terminar?", "¿Qué pasa con el tiro si el codo se abre?"],
        variants: ["Con los ojos cerrados después de soltar", "Desde el lado contrario", "Con un balón más chico para minibásquet"],
        progressions: ["Cinco puntos en la zona: tiro en apoyo", "Del apoyo a la suspensión: salto vertical"],
        regressions: ["Tiro contra la pared, a una marca", "Aro más bajo"],
        evaluation: ["Cinco seguidos a un metro y medio", "Balón con giro hacia atrás", "Seguimiento sostenido"],
        board: {
            id: "tiro-una-mano",
            title: "Tiro a una mano cerca del aro",
            intro: "Un tirador de frente al aro. Cinco seguidos habilitan un paso atrás.",
            spec: T.spec({ o1: O("1", 3.1, 7.5) }, [
                { name: "Organización", note: "El 1 a un metro y medio del aro, de frente, con el balón en la mano de tiro.", ball: "o1" },
                { name: "Tiro a una mano", note: "Codo bajo el balón, empuje hacia arriba y muñeca que termina dentro del aro.", strokes: [["shot", "o1", HOOP]] },
                { name: "Rebote propio", note: "Toma su rebote y vuelve al mismo lugar.", ball: "o1", strokes: [["move", "o1", [3.1, 7.5]]] },
                { name: "Un paso atrás", note: "Con cinco seguidos, da un paso atrás.", strokes: [["move", "o1", [3.9, 7.5]]] },
                { name: "A los costados", note: "Mismo trabajo a la derecha y a la izquierda del aro.", strokes: [["move", "o1", [3.0, 5.6], 0.6]] },
                { name: "Tiro desde el costado", note: "El pie de adelante y el codo siguen apuntando al aro.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-cinco-puntos-zona",
        name: "Cinco puntos en la zona: tiro en apoyo",
        concepts: ["set-shot"],
        works: ["Tiro en apoyo", "Pies listos", "Rebote y pase"],
        short: "Repetir la mecánica desde cinco ángulos",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja; cinco conos alrededor de la zona",
        etapa: "desarrollo", tipo: "analitico",
        objective: "Tirar en apoyo desde cinco ángulos, con los pies colocados antes de recibir.",
        secondary: ["Ajustar el ángulo del cuerpo al aro", "Rebote y pase del compañero", "Contar los encestes"],
        players: "De 2 a 12, en parejas por aro",
        organization: "Cinco conos a unos 3 metros del aro: base derecha, ala derecha, centro, ala izquierda y base izquierda. Un tirador y un reboteador-pasador.",
        development: "El tirador recorre los cinco conos. En cada uno coloca los pies hacia el aro, recibe y tira en apoyo. El compañero rebotea y le pasa al siguiente cono. Dos vueltas y cambian roles. Se anotan los encestes.",
        rules: ["Los pies se colocan antes de que llegue el pase", "Sin salto: tiro en apoyo", "El reboteador pasa a las manos del tirador"],
        cues: ["«¡Pies al aro!»", "«¡Manos listas!»", "«¡Arriba y quieto!»"],
        errors: ["Recibir y después acomodar los pies", "Tirar girando el cuerpo en los costados", "Reboteador que pasa a cualquier lado"],
        corrections: ["Llegar al cono antes del pase y mostrar las manos", "Pie de la mano de tiro apuntando al aro", "Pase al bolsillo de tiro"],
        questions: ["¿Cómo cambian tus pies en la base respecto del centro?", "¿Dónde te conviene recibir el pase?"],
        variants: ["Un paso más lejos", "Contra reloj: un minuto por vuelta", "Solo con encestes limpios"],
        progressions: ["Tres seguidos: competencia por parejas"],
        regressions: ["Solo los tres conos del frente"],
        evaluation: ["6 de 10 encestes", "Pies colocados antes del pase en cada cono"],
        board: {
            id: "cinco-puntos-zona",
            title: "Cinco puntos en la zona",
            intro: "Cinco conos alrededor de la zona. El 1 tira; el 2 rebotea y pasa.",
            spec: T.spec({ o1: O("1", 1.9, 3.6), o2: O("2", 2.4, 8.4) }, [
                { name: "Organización", note: "El 1 en el primer cono, en la base derecha. El 2 bajo el aro con el balón.", ball: "o2" },
                { name: "Pase y tiro", note: "El 1 muestra las manos con los pies ya hacia el aro; recibe y tira en apoyo.", strokes: [["pass", "o2", "o1"]] },
                { name: "Tiro", note: "Tiro sin salto, terminando arriba.", strokes: [["shot", "o1", HOOP]] },
                { name: "Al siguiente cono", note: "El 1 va al ala derecha; el 2 toma el rebote.", ball: "o2", strokes: [["move", "o1", [3.8, 4.6]]] },
                { name: "Pase y tiro desde el ala", note: "Mismo gesto en el nuevo ángulo.", strokes: [["pass", "o2", "o1"]] },
                { name: "Centro, ala y base", note: "Sigue por el centro, el ala izquierda y la base izquierda. Dos vueltas y cambian.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[1.9, 3.9], [3.8, 4.9], [4.6, 7.5], [3.8, 10.1], [1.9, 11.1]] })
        }
    });

    add({
        id: "ej-tres-seguidos",
        name: "Tres seguidos: competencia por parejas",
        concepts: ["set-shot", "tiro-suspension"],
        works: ["Tiro en apoyo", "Tiro en suspensión", "Constancia"],
        short: "Repetir la mecánica con algo en juego",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 4, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "aplicacion", tipo: "juego-reducido",
        objective: "Mantener la mecánica de tiro cuando hay una competencia en juego.",
        secondary: ["Rutina antes de cada tiro", "Rebote y pase rápido", "Concentración"],
        players: "De 4 a 12, en parejas que compiten en el mismo aro",
        organization: "Dos parejas por aro. Tres puestos a media distancia: ala derecha, centro y ala izquierda.",
        development: "Cada pareja tira desde el primer puesto (uno tira, otro rebotea y pasa). Con tres encestes seguidos, avanza al siguiente puesto. Gana la primera pareja que completa los tres puestos. Primera ronda en apoyo; segunda en suspensión.",
        rules: ["Fallo: la cuenta vuelve a cero", "Se alternan tirador y reboteador en cada enceste", "Primera ronda en apoyo, segunda en suspensión"],
        cues: ["«¡Misma rutina!»", "«¡Uno por vez!»", "«¡Terminá arriba!»"],
        errors: ["Apurar el tiro para ganar", "Cambiar la mecánica después de un fallo", "Pase al tirador que lo saca de posición"],
        corrections: ["Rutina corta y siempre igual", "Pensar en el siguiente tiro, no en el fallo", "Pase al bolsillo de tiro"],
        questions: ["¿Qué cambia en tu tiro cuando hay competencia?", "¿Qué hacés después de un fallo?"],
        variants: ["Con un puesto de triple al final", "Con tiempo límite", "Perdedor tira dos libres"],
        progressions: ["Tiros libres con fatiga"],
        regressions: ["Dos seguidos en lugar de tres"],
        evaluation: ["Mecánica estable durante la competencia", "Rutina igual en cada tiro"],
        board: {
            id: "tres-seguidos",
            title: "Tres seguidos",
            intro: "Dos parejas en el mismo aro. La pizarra sigue la pareja del 1 y el 2.",
            spec: T.spec({ o1: O("1", 4.4, 3.4), o2: O("2", 2.4, 6.4), o3: O("3", 4.4, 11.6), o4: O("4", 2.4, 8.6) }, [
                { name: "Organización", note: "Dos parejas. El 1 tira desde el ala derecha; el 2 rebotea. El 3 y el 4 hacen lo mismo del otro lado.", ball: "o1" },
                { name: "Tiro", note: "El 1 tira con su rutina.", strokes: [["shot", "o1", HOOP]] },
                { name: "Rebote y pase", note: "El 2 rebotea y le pasa para el segundo tiro.", ball: "o2", strokes: [["pass", "o2", "o1"]] },
                { name: "Cambio de tirador", note: "Con cada enceste cambian: tira el 2 y rebotea el 1.", strokes: [["move", "o2", [4.4, 3.0]], ["move", "o1", [2.4, 6.0]]] },
                { name: "Siguiente puesto", note: "Con tres seguidos, la pareja avanza al centro.", strokes: [["move", "o2", [5.6, 6.8], 0.6]] }
            ])
        }
    });

    add({
        id: "ej-suspension-salto",
        name: "Del apoyo a la suspensión: salto vertical",
        concepts: ["tiro-suspension"],
        works: ["Tiro en suspensión", "Salto equilibrado", "Caída en el lugar"],
        short: "Saltar derecho y soltar arriba",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono o una marca en el piso",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Pasar del tiro en apoyo al tiro en suspensión: salto vertical, suelta arriba y caída en el mismo lugar.",
        secondary: ["Sincronizar salto y suelta", "Equilibrio en el aire", "Caer sin desplazarse"],
        players: "De 1 a 12, de a uno o dos por aro",
        organization: "Tirador a unos 3 metros del aro, con los pies sobre una marca.",
        development: "Tres tiros en apoyo, tres con un pequeño salto y tres en suspensión completa. Después de cada tiro, el jugador mira si cayó sobre la marca. Se repite a los costados.",
        rules: ["La caída es sobre la marca", "El balón se suelta antes del punto más alto del salto", "Sin patadas hacia adelante"],
        cues: ["«¡Arriba, no adelante!»", "«¡Soltá subiendo!»", "«¡Caé donde saltaste!»"],
        errors: ["Saltar hacia adelante y caer lejos de la marca", "Soltar el balón bajando", "Separar las piernas en el aire"],
        corrections: ["Pensar en saltar dentro de un tubo", "Soltar antes de llegar arriba", "Rodillas juntas y pies a la altura de los hombros"],
        questions: ["¿Dónde caés después del tiro?", "¿En qué momento del salto soltás?"],
        variants: ["Con un compañero que pasa", "Tras un paso de impulso", "Más lejos"],
        progressions: ["Suspensión desde recepción en el codo"],
        regressions: ["Solo tiro en apoyo con extensión de tobillos"],
        evaluation: ["Cae sobre la marca en 8 de 10 tiros", "Suelta antes del punto más alto"],
        board: {
            id: "suspension-salto",
            title: "Del apoyo a la suspensión",
            intro: "Un tirador sobre una marca, a unos 3 metros del aro.",
            spec: T.spec({ o1: O("1", 4.5, 7.5) }, [
                { name: "Organización", note: "El 1 con los pies sobre la marca, de frente al aro.", ball: "o1" },
                { name: "Tiro en apoyo", note: "Tres tiros sin salto, solo con extensión de piernas y tobillos.", strokes: [["shot", "o1", HOOP]] },
                { name: "Salto corto", note: "Tres tiros con un pequeño salto: suelta subiendo.", ball: "o1", strokes: [["shot", "o1", HOOP]] },
                { name: "Suspensión completa", note: "Tres tiros en suspensión: salto vertical y caída sobre la marca.", ball: "o1", strokes: [["shot", "o1", HOOP]] },
                { name: "A un costado", note: "Se repite desde el ala.", ball: "o1", strokes: [["move", "o1", [4.0, 4.4], 0.4]] }
            ], { cones: [[4.9, 7.5]] })
        }
    });

    add({
        id: "ej-suspension-codo",
        name: "Suspensión desde recepción en el codo",
        concepts: ["tiro-suspension", "catch-shoot"],
        works: ["Tiro en suspensión", "Salida al balón", "Recepción con los pies listos"],
        short: "Salir al balón, frenar y tirar en suspensión",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Dos balones por grupo",
        etapa: "desarrollo", tipo: "global",
        objective: "Salir desde el poste bajo hacia el codo, frenar con los pies listos y tirar en suspensión.",
        secondary: ["Frenada en dos tiempos o en un tiempo", "Mostrar las manos antes del pase", "Equilibrio después de correr"],
        players: "De 2 a 12, en parejas por aro",
        organization: "Tirador en el bloque bajo derecho. Pasador arriba, en el centro, con balón.",
        development: "El tirador sale corriendo hacia el codo derecho, frena orientado al aro, recibe y tira en suspensión. Toma su rebote, pasa al pasador y repite hacia el otro codo. Diez tiros y cambian.",
        rules: ["La frenada es antes de recibir", "Tiro sin bote", "Diez tiros por turno"],
        cues: ["«¡Frená y mostrá!»", "«¡Pies listos!»", "«¡Saltá derecho!»"],
        errors: ["Recibir corriendo y tirar desequilibrado", "Frenar de costado al aro", "Bajar el balón antes de tirar"],
        corrections: ["Último paso más corto para frenar", "Girar la cadera hacia el aro en la frenada", "Recibir en el bolsillo de tiro"],
        questions: ["¿Qué frenada te deja más equilibrado?", "¿Cuándo tenés que mostrar las manos?"],
        variants: ["Hacia el ala en lugar del codo", "Con un defensor que llega tarde", "Contra reloj"],
        progressions: ["Ataque al closeout y pull-up"],
        regressions: ["Caminando hasta el codo"],
        evaluation: ["Equilibrio en la caída en 8 de 10", "6 de 10 encestes"],
        board: {
            id: "suspension-codo",
            title: "Suspensión desde el codo",
            intro: "El 1 sale del bloque bajo al codo; el 2 pasa desde arriba.",
            spec: T.spec({ o1: O("1", 2.6, 5.2), o2: O("2", 9.0, 7.5) }, [
                { name: "Organización", note: "El 1 en el bloque bajo derecho. El 2 arriba con el balón.", ball: "o2" },
                { name: "Salida al codo", note: "El 1 corre hacia el codo derecho y frena orientado al aro.", strokes: [["cut", "o1", [5.8, 5.4]]] },
                { name: "Pase", note: "Muestra las manos; el 2 le pasa al bolsillo de tiro.", strokes: [["pass", "o2", "o1"]] },
                { name: "Tiro en suspensión", note: "Salto vertical y caída en el mismo lugar.", strokes: [["shot", "o1", HOOP]] },
                { name: "Al otro codo", note: "Toma su rebote, pasa al 2 y repite hacia el codo izquierdo.", ball: "o2", strokes: [["cut", "o1", [5.8, 9.6], 1.2]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Tiro libre
    // ------------------------------------------------------------------
    add({
        id: "ej-libre-rutina",
        name: "Rutina de tiro libre",
        concepts: ["tiro-libre"],
        works: ["Tiro libre", "Rutina previa", "Concentración"],
        short: "Construir una rutina propia y repetirla",
        cats: ["Mini", "U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 1, max: 12, minutes: [5, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Armar una rutina corta de tiro libre y repetirla igual en cada tiro.",
        secondary: ["Pie de tiro alineado con el clavo central", "Respiración antes de tirar", "Seguimiento sostenido"],
        players: "De 1 a 12, en parejas por aro",
        organization: "Tirador en la línea de tiros libres; compañero bajo el aro para rebotear y anotar.",
        development: "Cada jugador elige su rutina (por ejemplo: pie en el clavo, dos botes, respiración, mirada al aro, tiro). Tiran series de dos como en el partido. El compañero anota encestes y si la rutina fue igual. Diez series y cambian.",
        rules: ["La rutina no dura más de 5 segundos", "Siempre la misma secuencia", "Se anotan encestes y rutinas completas"],
        cues: ["«¡Tu rutina!»", "«¡Respirá!»", "«¡Mano en la canasta!»"],
        errors: ["Rutina distinta en cada tiro", "Rutina larga que pasa los 5 segundos", "Pies fuera de la línea del clavo"],
        corrections: ["Escribir la rutina y leerla antes de empezar", "Cronometrar la rutina", "Marcar el clavo con cinta"],
        questions: ["¿Cuál es tu rutina?", "¿Qué hacés si fallás el primero?"],
        variants: ["Series de tres (falta en tiro de tres)", "El compañero distrae con ruido (sin tocar)", "Después de correr"],
        progressions: ["Tiros libres con fatiga", "Tiro libre bajo presión: el equipo depende de vos"],
        regressions: ["Más cerca del aro, misma rutina"],
        evaluation: ["Rutina igual en 10 de 10 tiros", "Porcentaje registrado por semana"],
        board: {
            id: "libre-rutina",
            title: "Rutina de tiro libre",
            intro: "El 1 tira desde la línea; el 2 rebotea y anota.",
            spec: T.spec({ o1: O("1", 6.0, 7.5), o2: O("2", 2.2, 9.2) }, [
                { name: "Organización", note: "El 1 en la línea de tiros libres, con el pie de tiro en el clavo central. El 2 bajo el aro.", ball: "o1" },
                { name: "Rutina", note: "Dos botes, respiración y mirada al aro: siempre igual.", texts: [{ x: 7.0, y: 7.5, text: "rutina", size: "s", color: "#f97316" }] },
                { name: "Primer tiro", note: "Tiro y seguimiento hasta que el balón toca el aro.", texts: [], strokes: [["shot", "o1", HOOP]] },
                { name: "Rebote y pase", note: "El 2 rebotea y devuelve al 1.", ball: "o2", strokes: [["pass", "o2", "o1"]] },
                { name: "Segundo tiro", note: "La misma rutina, aunque haya entrado o fallado el primero.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-libre-fatiga",
        name: "Tiros libres con fatiga",
        concepts: ["tiro-libre"],
        works: ["Tiro libre", "Recuperación", "Rutina bajo cansancio"],
        short: "Tirar libres como en el final de un partido",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10], court: "full", hoops: 2,
        materials: ["Balones"], materialsText: "Un balón por aro",
        etapa: "aplicacion", tipo: "restricciones",
        objective: "Mantener la rutina y la mecánica del tiro libre con las pulsaciones altas.",
        secondary: ["Recuperar la respiración con la rutina", "Mecánica igual con piernas cansadas", "Concentración"],
        players: "De 2 a 12, en parejas",
        organization: "Cancha completa. Pareja en un aro: uno tira, el otro corre.",
        development: "El que va a tirar hace una ida y vuelta de cancha a máxima velocidad, llega a la línea y tira dos libres con su rutina. Mientras tanto, el compañero rebotea. Cambian. Cinco series cada uno.",
        rules: ["Se tira apenas se llega a la línea (con la rutina)", "La rutina no se acorta por el cansancio", "Se anotan los encestes por serie"],
        cues: ["«¡Rutina y respiración!»", "«¡Piernas!»", "«¡Mismo tiro que en reposo!»"],
        errors: ["Tirar sin rutina para terminar rápido", "Tiro corto por piernas cansadas", "Respiración agitada durante el tiro"],
        corrections: ["Exhalar largo en la rutina", "Más flexión de rodillas, no más brazo", "Comparar el porcentaje con el de reposo"],
        questions: ["¿Qué cambia en tu tiro cuando estás cansado?", "¿Cómo te ayuda la rutina?"],
        variants: ["Con ejercicios de defensa en lugar de carrera", "Uno y uno: si falla el primero, no tira el segundo", "Con tiempo de recuperación cada vez menor"],
        progressions: ["Tiro libre bajo presión: el equipo depende de vos"],
        regressions: ["Media cancha de carrera"],
        evaluation: ["Porcentaje con fatiga cercano al de reposo", "Rutina completa en cada serie"],
        board: {
            id: "libre-fatiga",
            title: "Tiros libres con fatiga",
            intro: "Cancha completa. El 1 corre ida y vuelta y tira dos libres; el 2 rebotea.",
            spec: T.spec({ o1: O("1", 0.8, 3.0), o2: O("2", 2.2, 9.2) }, [
                { name: "Organización", note: "El 1 en la línea de fondo; el 2 bajo el aro con el balón.", ball: "o2" },
                { name: "Ida", note: "El 1 corre a máxima velocidad hasta la otra línea de fondo.", strokes: [["cut", "o1", [27.0, 3.0]]] },
                { name: "Vuelta", note: "Vuelve a toda velocidad hasta la línea de tiros libres.", strokes: [["cut", "o1", [6.0, 7.5], 1.5]] },
                { name: "Pase y rutina", note: "El 2 le pasa; el 1 hace su rutina completa con la respiración.", strokes: [["pass", "o2", "o1"]] },
                { name: "Dos libres", note: "Dos tiros como en el partido. Después cambian.", strokes: [["shot", "o1", HOOP]] }
            ], { view: { court: "full", rotation: 90 } })
        }
    });

    add({
        id: "ej-libre-presion",
        name: "Tiro libre bajo presión: el equipo depende de vos",
        concepts: ["tiro-libre"],
        works: ["Tiro libre", "Manejo de la presión", "Ubicación en el rectángulo"],
        short: "Tirar con el equipo pendiente del resultado",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 6, max: 14, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Tirar libres en una situación de partido: jugadores ubicados en el rectángulo, rebote disputado y consecuencia para el equipo.",
        secondary: ["Rutina con ruido y presión", "Ubicación correcta en el rectángulo", "Rebote después del segundo tiro"],
        players: "De 6 a 14: tirador y dos equipos ubicados en el rectángulo",
        organization: "Tirador en la línea; jugadores de los dos equipos en los lugares del rectángulo como en el partido.",
        development: "Cada jugador tira dos libres con el resto ubicado en el rectángulo. Si falla el segundo, se juega el rebote y la posesión hasta canasta. Por cada libre fallado, su equipo suma una carrera corta al final. Rota el tirador.",
        rules: ["Se entra al rectángulo cuando el balón sale de la mano del tirador", "Nadie habla con el tirador", "Fallo del segundo: rebote vivo y juego"],
        cues: ["«¡Tu rutina, no el ruido!»", "«¡Caja y rebote!»", "«¡Seguí el tiro!»"],
        errors: ["Acelerar la rutina por la presión", "Jugadores que invaden antes de tiempo", "Nadie cierra el rebote después del segundo"],
        corrections: ["El entrenador marca el tiempo de la rutina", "Pitar la invasión como en el partido", "Asignar a quién cierra cada uno"],
        questions: ["¿Qué hacés para no apurarte?", "¿Quién tiene que cerrar al tirador después del segundo?"],
        variants: ["Uno y uno", "Tres libres por falta en triple", "Con marcador y tiempo de final de partido"],
        progressions: ["Llevar la rutina al partido: registrar porcentajes en el seguimiento"],
        regressions: ["Sin consecuencias, solo con el rectángulo ocupado"],
        evaluation: ["Porcentaje bajo presión cercano al de entrenamiento", "Rutina sin cambios"],
        board: {
            id: "libre-presion",
            title: "Tiro libre bajo presión",
            intro: "El 1 tira. Defensores en los lugares más cercanos al aro y atacantes en los siguientes, como en el partido.",
            spec: T.spec({ o1: O("1", 6.0, 7.5), x4: D("4", 2.9, 4.6), x5: D("5", 2.9, 10.4), o4: O("4", 3.9, 4.6), o5: O("5", 3.9, 10.4), x3: D("3", 4.8, 4.6), x1: D("1", 8.8, 7.5) }, [
                { name: "Organización", note: "El 1 en la línea. Defensores en los lugares más cercanos al aro, atacantes en los siguientes.", ball: "o1" },
                { name: "Primer tiro", note: "Rutina completa, sin que nadie hable con el tirador.", strokes: [["shot", "o1", HOOP]] },
                { name: "Segundo tiro", note: "El balón sale de la mano y recién ahí se entra al rectángulo.", ball: "o1", strokes: [["shot", "o1", HOOP]] },
                { name: "Rebote vivo", note: "Si falla, se juega: los defensores cierran y X1, que estaba detrás de la línea de tres, cierra al tirador.", strokes: [["move", "x4", [2.2, 5.6]], ["move", "x5", [2.2, 9.4]], ["move", "x1", [7.0, 7.5]], ["cut", "o4", [3.2, 5.8]], ["cut", "o5", [3.2, 9.2]]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Tiro tras dribbling
    // ------------------------------------------------------------------
    add({
        id: "ej-pullup-un-bote",
        name: "Pull-up de un bote desde el ala",
        concepts: ["pull-up"],
        works: ["Tiro tras dribbling", "Frenada de un tiempo", "Recoger el balón en el bolsillo de tiro"],
        short: "Un bote, frenada y tiro en equilibrio",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por lado",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Tirar en suspensión después de un bote, frenando en equilibrio y recogiendo el balón en el bolsillo de tiro.",
        secondary: ["Bote fuerte y bajo hacia el lugar del tiro", "Frenada en un tiempo", "Hombros cuadrados al aro"],
        players: "De 1 a 12, en filas por aro",
        organization: "Fila en el ala derecha, detrás de la línea de tres. Un cono a media distancia, un paso adentro.",
        development: "El jugador ataca el cono con un bote, frena en un tiempo con los dos pies, recoge el balón en el bolsillo de tiro y tira en suspensión. Diez desde la derecha botando con la derecha, diez desde la izquierda con la izquierda. Después, con dos botes.",
        rules: ["Un solo bote", "La frenada es con los dos pies a la vez", "El balón sube directo del bote al tiro"],
        cues: ["«¡Bote fuerte, frená fuerte!»", "«¡Bolsillo y arriba!»", "«¡Hombros al aro!»"],
        errors: ["Inclinarse hacia adelante al frenar", "Recoger el balón abajo y subirlo en dos tiempos", "Bote alto que retrasa la frenada"],
        corrections: ["Último bote más bajo y cerca del cuerpo", "Recoger a la altura de la cadera del lado de tiro", "Sentarse un poco al frenar"],
        questions: ["¿Qué hace que el tiro salga recto después del bote?", "¿Dónde recogés el balón?"],
        variants: ["Con dos botes", "Desde el centro", "Con un defensor pasivo que retrocede"],
        progressions: ["Ataque al closeout y pull-up"],
        regressions: ["Frenada sin tiro, solo equilibrio"],
        evaluation: ["Frenada equilibrada en 8 de 10", "5 de 10 encestes"],
        board: {
            id: "pullup-un-bote",
            title: "Pull-up de un bote",
            intro: "Fila en el ala derecha. El cono marca el lugar del tiro.",
            spec: T.spec({ o1: O("1", 7.2, 2.6), o2: O("2", 8.0, 2.0) }, [
                { name: "Organización", note: "El 1 en el ala, detrás de la línea de tres; el 2 espera.", ball: "o1" },
                { name: "Un bote al cono", note: "Bote fuerte y bajo hacia el cono.", strokes: [["dribble", "o1", [5.4, 3.6]]] },
                { name: "Frenada en un tiempo", note: "Los dos pies a la vez, hombros al aro, balón en el bolsillo de tiro." },
                { name: "Tiro", note: "Suspensión con el balón subiendo directo del bote.", strokes: [["shot", "o1", HOOP]] },
                { name: "Rebote y fila", note: "Toma su rebote y vuelve a la fila; sale el 2.", ball: "o2", strokes: [["move", "o1", [8.6, 1.4], 0.8]] }
            ], { cones: [[5.0, 3.6]] })
        }
    });

    add({
        id: "ej-pullup-closeout",
        name: "Ataque al closeout y pull-up",
        concepts: ["pull-up", "tiro-suspension"],
        works: ["Tiro tras dribbling", "Ataque al closeout", "Lectura del defensor"],
        short: "Castigar el closeout con un bote y tiro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Atacar el closeout con un bote hacia el costado del defensor y tirar en suspensión antes de que recupere.",
        secondary: ["Leer si el closeout llega alto o bajo", "Frenar en equilibrio después del bote", "Elegir tiro o penetración"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante en el ala derecha detrás de la línea de tres. Defensor bajo el aro con el balón.",
        development: "El defensor pasa y sale en closeout. Si llega rápido y alto, el atacante ataca con un bote hacia el costado y tira en suspensión. Si llega bajo y controlado, puede penetrar. Primero el defensor solo levanta la mano; después juega.",
        rules: ["Máximo dos botes", "El defensor tiene que tocar la línea de tiros libres antes de salir", "Juego hasta el tiro"],
        cues: ["«¡Si vuela, un bote!»", "«¡Frená y subí!»", "«¡Lejos de la mano!»"],
        errors: ["Botar hacia el defensor", "Frenar tarde y tirar cayendo", "Tirar con el defensor encima"],
        corrections: ["Bote hacia el pie adelantado del defensor", "Frenada en un tiempo", "Un bote más lejos si el defensor recupera"],
        questions: ["¿Qué te dice la forma en que llega el defensor?", "¿Hacia qué lado botás?"],
        variants: ["Desde la esquina", "Con ayuda de un segundo defensor", "Solo dos botes y tiro"],
        progressions: ["Ante el closeout: tiro, paso adentro o penetración"],
        regressions: ["El defensor sale despacio y con la mano arriba"],
        evaluation: ["Bote hacia el costado correcto en 4 de 5", "Tiro en equilibrio"],
        board: {
            id: "pullup-closeout",
            title: "Ataque al closeout y pull-up",
            intro: "El 1 en el ala derecha; X1 pasa desde abajo y sale al closeout.",
            spec: T.spec({ o1: O("1", 6.8, 2.2), x1: D("1", 2.6, 6.4) }, [
                { name: "Organización", note: "El 1 en el ala; X1 bajo el aro con el balón.", ball: "x1" },
                { name: "Pase y closeout", note: "X1 pasa y sale corriendo con la mano arriba.", strokes: [["pass", "x1", "o1"], ["rotation", "x1", [5.6, 2.8]]] },
                { name: "Un bote al costado", note: "X1 llegó alto y rápido: el 1 bota de costado hacia el centro, alejándose de su mano.", strokes: [["dribble", "o1", [6.2, 4.4]]] },
                { name: "Pull-up", note: "Frena en un tiempo y tira en suspensión antes de que X1 recupere.", strokes: [["shot", "o1", HOOP], ["rotation", "x1", [5.5, 3.8]]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Tiro en movimiento: paso adentro
    // ------------------------------------------------------------------
    add({
        id: "ej-step-in-cono",
        name: "Finta de tiro y paso adentro",
        concepts: ["step-in"],
        works: ["Paso adentro y tiro", "Finta de tiro", "Equilibrio"],
        short: "Fintar el triple y tirar un paso más adentro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono por puesto",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Hacer una finta de tiro creíble y dar un paso (o un bote corto) hacia adentro para tirar de media distancia.",
        secondary: ["Finta con los ojos y el balón, sin levantar los talones", "Paso con el pie de la mano de tiro", "Tiro sin perder el equilibrio"],
        players: "De 1 a 12, en filas por aro",
        organization: "Jugador detrás de la línea de tres en el ala; un cono delante simulando al defensor que salta.",
        development: "Recibe (o se autopasa), finta el tiro, da un paso adelante al costado del cono con un bote corto y tira en suspensión. Diez por lado. Después, desde la esquina y el centro.",
        rules: ["La finta no levanta los talones", "Un solo bote", "El tiro es dentro de la línea de tres"],
        cues: ["«¡Vendé el tiro!»", "«¡Paso y arriba!»", "«¡Talones abajo en la finta!»"],
        errors: ["Finta solo con el balón, sin los ojos", "Paso largo que desequilibra", "Levantar los talones y quedar sin salto"],
        corrections: ["Mirar al aro en la finta", "Paso corto, del largo de un pie", "Mantener las rodillas flexionadas en la finta"],
        questions: ["¿Qué hace creíble a la finta?", "¿Por qué el paso es corto?"],
        variants: ["Paso sin bote (con pivote)", "Desde la esquina", "Con un defensor pasivo"],
        progressions: ["Paso adentro contra el defensor que salta"],
        regressions: ["Solo la finta y el bote, sin tiro"],
        evaluation: ["Finta creíble y paso corto en 8 de 10", "5 de 10 encestes"],
        board: {
            id: "step-in-cono",
            title: "Finta de tiro y paso adentro",
            intro: "El 1 en el ala derecha; el cono hace de defensor que salta.",
            spec: T.spec({ o1: O("1", 7.2, 2.4) }, [
                { name: "Organización", note: "El 1 detrás de la línea de tres con el balón; el cono delante.", ball: "o1" },
                { name: "Finta de tiro", note: "Ojos al aro y balón hacia la frente, sin levantar los talones.", texts: [{ x: 7.2, y: 3.3, text: "finta", size: "s", color: "#f97316" }] },
                { name: "Paso adentro", note: "Un bote corto al costado del cono y frenada en equilibrio.", texts: [], strokes: [["dribble", "o1", [5.6, 3.6]]] },
                { name: "Tiro", note: "Suspensión de media distancia.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[6.4, 2.1]] })
        }
    });

    add({
        id: "ej-step-in-salta",
        name: "Paso adentro contra el defensor que salta",
        concepts: ["step-in"],
        works: ["Paso adentro y tiro", "Finta de tiro", "Lectura del closeout"],
        short: "Usar el salto del defensor",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Hacer saltar al defensor con la finta y tirar un paso más adentro mientras está en el aire.",
        secondary: ["Paciencia: esperar que el defensor salte", "Paso al costado del defensor", "Tiro en equilibrio"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante en el ala con balón. Defensor a un brazo.",
        development: "El atacante finta el tiro. Si el defensor salta, paso adentro con un bote y tiro. Si no salta, tiro de tres o penetración. Al principio el defensor salta siempre; después decide.",
        rules: ["Un bote como máximo después de la finta", "El defensor elige si salta", "Punto doble si el tiro entra después del salto del defensor"],
        cues: ["«¡Si salta, pasá al costado!»", "«¡Si no salta, tirá!»", "«¡Paciencia en la finta!»"],
        errors: ["Pasar al costado antes de que el defensor salte", "Chocar con el defensor que baja", "Finta lenta"],
        corrections: ["Esperar a ver los pies del defensor despegar", "Paso al costado, no hacia él", "Finta corta y rápida"],
        questions: ["¿Cómo sabés que el defensor saltó?", "¿Qué hacés si no salta?"],
        variants: ["Desde la esquina", "Con un ayudante en la pintura", "Paso adentro sin bote"],
        progressions: ["Ante el closeout: tiro, paso adentro o penetración"],
        regressions: ["El defensor salta siempre"],
        evaluation: ["Paso adentro solo cuando el defensor salta", "Tiro en equilibrio"],
        board: {
            id: "step-in-salta",
            title: "Paso adentro contra el defensor que salta",
            intro: "El 1 en el ala derecha con X1 a un brazo.",
            spec: T.spec({ o1: O("1", 7.2, 2.4), x1: D("1", 6.3, 2.2) }, [
                { name: "Organización", note: "El 1 con balón detrás de la línea de tres; X1 a un brazo.", ball: "o1" },
                { name: "Finta", note: "El 1 finta el tiro; X1 salta a taparlo.", texts: [{ x: 5.5, y: 2.2, text: "salta", size: "s", color: "#dc2626" }] },
                { name: "Paso adentro", note: "Mientras X1 está en el aire, un bote al costado.", texts: [], strokes: [["dribble", "o1", [5.4, 4.0]]] },
                { name: "Tiro", note: "Tiro de media distancia antes de que X1 caiga y se recupere.", strokes: [["shot", "o1", HOOP], ["rotation", "x1", [5.8, 3.4]]] }
            ])
        }
    });

    add({
        id: "ej-closeout-tres-opciones",
        name: "Ante el closeout: tiro, paso adentro o penetración",
        concepts: ["step-in", "catch-shoot", "pull-up"],
        works: ["Catch and shoot", "Paso adentro y tiro", "Tiro tras dribbling", "Lectura del closeout"],
        short: "Elegir el tiro según cómo llega el defensor",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 4, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Elegir la respuesta correcta al closeout: tiro si llega tarde, paso adentro si salta, penetración si llega bajo.",
        secondary: ["Recibir listo para tirar", "Lectura rápida", "Jugar con un ayudante"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Pasador arriba con su defensor. Tirador en el ala derecha con su defensor en la pintura.",
        development: "El pasador pasa al ala. El defensor del ala sale en closeout como quiera. El tirador decide: tiro, finta y paso adentro, o penetración (el defensor del pasador puede ayudar). Juego hasta el tiro.",
        rules: ["El closeout es libre", "La decisión se toma en la recepción", "Punto extra si la decisión fue la correcta"],
        cues: ["«¡Tarde: tirá!»", "«¡Salta: paso adentro!»", "«¡Bajo: atacá!»"],
        errors: ["Decidir antes de ver al defensor", "Tirar con el defensor encima", "Penetrar contra un closeout controlado y chocar con la ayuda"],
        corrections: ["Mirar los pies y la mano del defensor al recibir", "Finta si la mano llega a tiempo", "Leer también al ayudante"],
        questions: ["¿Qué tres cosas puede hacer el defensor?", "¿Qué te dice cada una?"],
        variants: ["Desde la esquina", "Tres contra tres", "Con límite de un bote"],
        progressions: ["Llevar la lectura al 5 contra 5"],
        regressions: ["El entrenador indica cómo sale el defensor"],
        evaluation: ["Decisión correcta en 4 de 5", "Tiros en equilibrio"],
        board: {
            id: "closeout-tres-opciones",
            title: "Ante el closeout: tres respuestas",
            intro: "El 2 pasa desde arriba; el 1 recibe en el ala derecha. X1 sale al closeout; X2 puede ayudar.",
            spec: T.spec({ o2: O("2", 8.8, 7.5), x2: D("2", 7.8, 7.5), o1: O("1", 6.6, 2.0), x1: D("1", 3.6, 4.6) }, [
                { name: "Organización", note: "El 2 arriba con X2. El 1 en el ala y X1 en la pintura.", ball: "o2" },
                { name: "Pase y closeout", note: "El 2 pasa al 1; X1 sale al closeout.", strokes: [["pass", "o2", "o1"], ["rotation", "x1", [5.6, 2.6]]] },
                { name: "Lectura: X1 saltó", note: "X1 salta a la finta: paso adentro con un bote.", texts: [{ x: 4.9, y: 1.7, text: "salta", size: "s", color: "#dc2626" }], strokes: [["dribble", "o1", [5.2, 3.8]]] },
                { name: "Tiro", note: "Tiro de media distancia. Si X1 llegaba tarde, era tiro directo; si llegaba bajo, penetración.", texts: [], strokes: [["shot", "o1", HOOP], ["rotation", "x2", [5.8, 5.6]]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Creación de espacio: step back, paso lateral, fadeaway y giro
    // ------------------------------------------------------------------
    add({
        id: "ej-stepback-conos",
        name: "Step back entre conos",
        concepts: ["step-back"],
        works: ["Step back", "Frenada y empuje hacia atrás", "Tiro en suspensión"],
        short: "Crear espacio hacia atrás y tirar en equilibrio",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; dos conos por puesto",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Atacar hacia el aro, frenar con el pie de adelante y empujar hacia atrás para tirar con espacio.",
        secondary: ["Bote de ataque creíble", "Empuje con el pie adelantado", "Caída equilibrada antes del tiro"],
        players: "De 1 a 12, en filas por aro",
        organization: "Dos conos en el ala: uno donde se ataca y otro un metro atrás, donde se tira.",
        development: "El jugador ataca con dos botes hacia el primer cono, planta el pie adelantado, empuja hacia atrás llevando el balón y cae detrás del segundo cono, cuadrado al aro, para tirar. Diez por lado.",
        rules: ["El empuje es con el pie adelantado", "Se cae con los dos pies a la vez", "Sin arrastrar el pie de pivote"],
        cues: ["«¡Atacá de verdad!»", "«¡Plantá y empujá!»", "«¡Caé cuadrado!»"],
        errors: ["Ataque sin intención que no mueve al defensor", "Arrastrar el pie (pasos)", "Caer de costado y tirar desequilibrado"],
        corrections: ["Dos botes rápidos hacia el aro", "Saltar hacia atrás con los dos pies", "Girar la cadera al aro en el aire"],
        questions: ["¿Por qué el ataque tiene que ser creíble?", "¿Cómo evitás los pasos?"],
        variants: ["Step back lateral (en diagonal)", "Desde la línea de tres", "Con un defensor pasivo"],
        progressions: ["Step back contra el defensor que retrocede"],
        regressions: ["Solo el salto hacia atrás, sin bote"],
        evaluation: ["Sin pasos en 10 de 10", "Caída equilibrada y tiro en 8 de 10"],
        board: {
            id: "stepback-conos",
            title: "Step back entre conos",
            intro: "El 1 en el ala derecha. Ataca hacia el primer cono y tira detrás del segundo.",
            spec: T.spec({ o1: O("1", 8.4, 3.4) }, [
                { name: "Organización", note: "El 1 con balón arriba del ala.", ball: "o1" },
                { name: "Ataque", note: "Dos botes fuertes hacia el primer cono, como si fuera al aro.", strokes: [["dribble", "o1", [5.8, 3.4]]] },
                { name: "Plantar y empujar", note: "Planta el pie adelantado y empuja hacia atrás con el balón.", strokes: [["move", "o1", [6.9, 3.4]]] },
                { name: "Tiro", note: "Cae cuadrado al aro detrás del segundo cono y tira.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[5.4, 3.4], [6.5, 3.4]] })
        }
    });

    add({
        id: "ej-stepback-defensor",
        name: "Step back contra el defensor que retrocede",
        concepts: ["step-back"],
        works: ["Step back", "Lectura del defensor", "Tiro en suspensión"],
        short: "Crear el espacio que el defensor deja",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Hacer retroceder al defensor con el ataque y tirar con step back cuando él se hunde hacia el aro.",
        secondary: ["Atacar para que el defensor retroceda", "Step back sin pasos", "Elegir entre step back y seguir al aro"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón arriba del ala. Defensor de frente a un brazo.",
        development: "El atacante ataca con dos botes. Si el defensor retrocede para cubrir la penetración, step back y tiro. Si se queda arriba, sigue al aro. Primero el defensor retrocede siempre; después elige.",
        rules: ["Máximo tres botes", "El defensor elige retroceder o quedarse", "Pasos: posesión perdida"],
        cues: ["«¡Atacá y leé!»", "«¡Si se hunde, atrás!»", "«¡Si se queda, al aro!»"],
        errors: ["Step back con el defensor pegado", "Caer cerca del defensor", "Pasos al empujar"],
        corrections: ["Atacar hasta que el defensor retroceda", "Empuje largo, de un metro", "Practicar el empuje sin balón"],
        questions: ["¿Qué hace el defensor que te habilita el step back?", "¿Qué hacés si se queda arriba?"],
        variants: ["Desde el centro", "Con un ayudante en la pintura", "Solo un bote antes del step back"],
        progressions: ["1 contra 1 en el ala: step back, paso lateral o aro"],
        regressions: ["Defensor que retrocede siempre y no tapa el tiro"],
        evaluation: ["Step back solo cuando el defensor se hunde", "Tiro sin pasos y en equilibrio"],
        board: {
            id: "stepback-defensor",
            title: "Step back contra el defensor",
            intro: "El 1 arriba del ala derecha; X1 a un brazo.",
            spec: T.spec({ o1: O("1", 8.6, 3.6), x1: D("1", 7.6, 3.8) }, [
                { name: "Organización", note: "El 1 con balón; X1 de frente a un brazo.", ball: "o1" },
                { name: "Ataque", note: "Dos botes hacia el aro; X1 retrocede para cubrir la penetración.", strokes: [["dribble", "o1", [6.4, 4.2]], ["rotation", "x1", [4.8, 4.6]]] },
                { name: "Step back", note: "X1 se hundió: el 1 planta el pie y empuja hacia atrás.", strokes: [["move", "o1", [7.5, 4.0]]] },
                { name: "Tiro", note: "Tiro con espacio antes de que X1 vuelva a salir.", strokes: [["shot", "o1", HOOP], ["rotation", "x1", [5.6, 4.4]]] }
            ])
        }
    });

    add({
        id: "ej-1c1-ala-espacio",
        name: "1 contra 1 en el ala: step back, paso lateral o aro",
        concepts: ["step-back", "side-step"],
        works: ["Step back", "Paso lateral y tiro", "Lectura del 1 contra 1"],
        short: "Crear espacio según cómo defiende el rival",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 1 contra 1 real, crear el espacio para tirar con step back o paso lateral, o seguir al aro, según el defensor.",
        secondary: ["Combinar las dos técnicas", "Leer el peso del defensor", "Tiro con espacio o finalización"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón en el ala; defensor a un brazo. Juego hasta tiro o pérdida.",
        development: "1 contra 1 con un máximo de tres botes. Si el defensor se hunde, step back. Si se cruza en el camino, paso lateral y tiro. Si se queda atrás, al aro. Se juega a 5 puntos y cambian.",
        rules: ["Máximo tres botes", "Canasta con step back o paso lateral: 2 puntos", "Otras canastas: 1 punto"],
        cues: ["«¡Leé el peso!»", "«¡Espacio y arriba!»", "«¡Si no hay espacio, al aro!»"],
        errors: ["Elegir la técnica antes de leer al defensor", "Pasos en el step back", "Tiro forzado sin espacio"],
        corrections: ["Atacar primero y decidir después", "Empuje con los dos pies", "Seguir el juego si no hay espacio"],
        questions: ["¿Qué te dio el defensor en cada posesión?", "¿Cuál de las dos técnicas te sale mejor?"],
        variants: ["Desde el centro", "Con un ayudante", "Sin step back: solo paso lateral"],
        progressions: ["Llevar la lectura al 3 contra 3"],
        regressions: ["El defensor sigue una consigna (hundirse o cruzarse)"],
        evaluation: ["Técnica elegida según el defensor en 4 de 5", "Tiros sin pasos"],
        board: {
            id: "1c1-ala-espacio",
            title: "1 contra 1 en el ala",
            intro: "El 1 en el ala derecha con X1. La pizarra muestra la respuesta al defensor que se cruza.",
            spec: T.spec({ o1: O("1", 8.4, 3.4), x1: D("1", 7.4, 3.8) }, [
                { name: "Organización", note: "El 1 con balón; X1 a un brazo.", ball: "o1" },
                { name: "Ataque al centro", note: "El 1 ataca hacia el centro con dos botes.", strokes: [["dribble", "o1", [6.8, 5.6]]] },
                { name: "El defensor se cruza", note: "X1 se cruza delante para cortarle el camino.", strokes: [["rotation", "x1", [5.8, 5.4]]] },
                { name: "Paso lateral", note: "Un paso largo de costado, hacia afuera, lejos de X1.", strokes: [["move", "o1", [6.8, 4.2]]] },
                { name: "Tiro", note: "Tiro con espacio. Si X1 se hundía, step back; si se quedaba atrás, al aro.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-sidestep-conos",
        name: "Paso lateral entre conos",
        concepts: ["side-step"],
        works: ["Paso lateral y tiro", "Frenada lateral", "Tiro en suspensión"],
        short: "Correrse de costado y tirar cuadrado",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; dos conos por puesto",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Salir del camino del defensor con un paso lateral, cayendo cuadrado al aro para tirar.",
        secondary: ["Bote de ataque y recogida", "Paso largo de costado sin pasos", "Hombros que vuelven al aro"],
        players: "De 1 a 12, en filas por aro",
        organization: "Un cono simula al defensor delante; otro cono a un metro y medio al costado marca dónde caer.",
        development: "El jugador ataca el primer cono con un bote, recoge el balón y da un paso largo de costado hasta el segundo cono, cayendo con los dos pies y los hombros al aro. Tira en suspensión. Diez hacia cada lado.",
        rules: ["El paso lateral es después de recoger el balón", "Se cae con los dos pies", "Sin pasos"],
        cues: ["«¡Recogé y de costado!»", "«¡Paso largo!»", "«¡Hombros al aro!»"],
        errors: ["Pasos por arrastrar el pie", "Caer de costado al aro", "Paso corto que no crea espacio"],
        corrections: ["Salto lateral con los dos pies", "Girar la cadera al aro en el aire", "Marcar el largo del paso con el cono"],
        questions: ["¿Cuándo conviene el paso lateral y no el step back?", "¿Cómo evitás los pasos?"],
        variants: ["Desde el centro", "Hacia el lado de la mano débil", "Con defensor pasivo"],
        progressions: ["Paso lateral para esquivar la ayuda"],
        regressions: ["Solo el paso lateral sin tiro"],
        evaluation: ["Sin pasos en 10 de 10", "Caída cuadrada y tiro en 8 de 10"],
        board: {
            id: "sidestep-conos",
            title: "Paso lateral entre conos",
            intro: "Arriba, al centro. El primer cono es el defensor; el segundo marca la caída.",
            spec: T.spec({ o1: O("1", 9.4, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con el balón, frente al primer cono.", ball: "o1" },
                { name: "Ataque", note: "Un bote fuerte hacia el cono.", strokes: [["dribble", "o1", [7.6, 7.5]]] },
                { name: "Paso lateral", note: "Recoge el balón y da un paso largo de costado hasta el segundo cono.", strokes: [["move", "o1", [7.6, 5.9]]] },
                { name: "Tiro", note: "Cae con los dos pies, hombros al aro, y tira.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[7.0, 7.5], [7.0, 5.9]] })
        }
    });

    add({
        id: "ej-sidestep-ayuda",
        name: "Paso lateral para esquivar la ayuda",
        concepts: ["side-step"],
        works: ["Paso lateral y tiro", "Lectura de la ayuda", "Penetración"],
        short: "Correrse de la ayuda y tirar",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Penetrar y, cuando un ayudante se planta en el camino, salir con un paso lateral y tirar.",
        secondary: ["Penetración decidida", "Lectura del ayudante", "Tiro con el defensor detrás"],
        players: "De 3 a 12: atacante, su defensor y un ayudante",
        organization: "Atacante arriba con su defensor detrás (persigue). Un ayudante en la línea de tiros libres.",
        development: "El atacante penetra con su defensor persiguiendo. El ayudante se planta en el camino. El atacante recoge y da un paso lateral hacia el lado libre y tira. Si el ayudante no sale, sigue al aro.",
        rules: ["El defensor del atacante persigue desde atrás", "El ayudante elige si sale", "Pasos: pérdida"],
        cues: ["«¡Si se planta, de costado!»", "«¡Lejos del ayudante!»", "«¡Tirá antes de que llegue el otro!»"],
        errors: ["Chocar con el ayudante (falta en ataque)", "Paso lateral hacia el defensor que persigue", "Tiro apurado y desequilibrado"],
        corrections: ["Recoger un paso antes del ayudante", "Mirar dónde está el que persigue antes de elegir el lado", "Caer con los dos pies y subir"],
        questions: ["¿Hacia qué lado das el paso?", "¿Qué hacés si el ayudante no sale?"],
        variants: ["Desde el ala", "Con un tirador en la esquina (pase o tiro)", "Paso lateral hacia los dos lados"],
        progressions: ["1 contra 1 en el ala: step back, paso lateral o aro"],
        regressions: ["El ayudante sale siempre y no salta al tiro"],
        evaluation: ["Paso lateral sin chocar en 4 de 5", "Tiro en equilibrio"],
        board: {
            id: "sidestep-ayuda",
            title: "Paso lateral ante la ayuda",
            intro: "El 1 penetra desde arriba; X1 persigue y X5 ayuda desde la línea de tiros libres.",
            spec: T.spec({ o1: O("1", 9.6, 7.0), x1: D("1", 10.4, 6.4), x5: D("5", 4.6, 8.4) }, [
                { name: "Organización", note: "El 1 arriba con balón; X1 detrás. X5 en la línea de tiros libres.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el aro; X1 persigue.", strokes: [["dribble", "o1", [6.6, 7.4]], ["rotation", "x1", [7.6, 6.4]]] },
                { name: "La ayuda se planta", note: "X5 sale y se planta en el camino.", strokes: [["rotation", "x5", [5.4, 7.6]]] },
                { name: "Paso lateral", note: "El 1 recoge y da un paso largo hacia el lado libre, lejos de X1.", strokes: [["move", "o1", [6.6, 9.2]]] },
                { name: "Tiro", note: "Tiro en equilibrio antes de que llegue X5.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-fadeaway-poste",
        name: "Fadeaway desde el poste bajo",
        concepts: ["fadeaway"],
        works: ["Fadeaway", "Juego de pies en el poste", "Tiro alejándose"],
        short: "Tirar alejándose del defensor sin perder la línea",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Recibir de espaldas en el poste bajo, girar y tirar alejándose del aro con el cuerpo inclinado hacia atrás y la línea de tiro recta.",
        secondary: ["Giro sobre el pie de pivote", "Salto hacia atrás controlado", "Seguimiento del tiro"],
        players: "De 2 a 12, en parejas",
        organization: "Pívot de espaldas al aro en el bloque bajo derecho. Pasador en el ala.",
        development: "El pasador entra el balón. El pívot recibe, gira hacia la línea de fondo sobre el pie de adentro y salta un poco hacia atrás, soltando alto. Diez por lado; después, girando hacia el centro.",
        rules: ["El balón sube por encima de la cabeza", "El salto es hacia atrás, no hacia el costado", "Diez por lado"],
        cues: ["«¡Gira y arriba!»", "«¡Atrás, no al costado!»", "«¡Soltá alto!»"],
        errors: ["Saltar de costado y que el tiro se vaya", "Tiro bajo por alejarse demasiado", "Girar sin mirar el aro"],
        corrections: ["Hombros hacia el aro en el aire", "Salto corto hacia atrás", "Ver el aro antes de saltar"],
        questions: ["¿Para qué sirve alejarte del aro?", "¿Qué pasa si el salto es muy largo?"],
        variants: ["Desde el poste medio", "Giro hacia el centro", "Con un defensor pasivo"],
        progressions: ["Fadeaway desde el codo contra la mano del defensor"],
        regressions: ["Tiro de giro sin alejarse"],
        evaluation: ["Línea de tiro recta en 8 de 10", "5 de 10 encestes"],
        board: {
            id: "fadeaway-poste",
            title: "Fadeaway desde el poste bajo",
            intro: "El 5 de espaldas en el bloque bajo derecho; el 2 pasa desde el ala.",
            spec: T.spec({ o5: O("5", 2.8, 5.0), o2: O("2", 5.8, 1.8) }, [
                { name: "Organización", note: "El 5 de espaldas en el bloque bajo; el 2 con balón en el ala.", ball: "o2" },
                { name: "Entrada", note: "El 2 entra el balón al 5.", strokes: [["pass", "o2", "o5"]] },
                { name: "Giro", note: "El 5 gira hacia la línea de fondo sobre el pie de adentro y ve el aro.", strokes: [["move", "o5", [3.0, 4.6]]] },
                { name: "Fadeaway", note: "Salto corto hacia atrás, hombros al aro, suelta alto.", strokes: [["move", "o5", [3.6, 4.2]], ["shot", "o5", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-fadeaway-codo",
        name: "Fadeaway desde el codo contra la mano del defensor",
        concepts: ["fadeaway"],
        works: ["Fadeaway", "Tiro con defensor encima", "Lectura de la distancia"],
        short: "Tirar por encima de la mano alejándose",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Tirar con fadeaway cuando el defensor está encima y no hay espacio para un tiro normal.",
        secondary: ["Elegir fadeaway solo con el defensor pegado", "Mantener la línea", "Fuerza desde las piernas"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón en el codo derecho. Defensor pegado, con la mano arriba.",
        development: "El atacante hace un bote al costado, recoge y tira alejándose. Al principio el defensor solo levanta la mano; después intenta tapar. Si el defensor deja espacio, tiro normal.",
        rules: ["Un bote como máximo", "Fadeaway solo con el defensor a menos de un brazo", "Tapón: punto para la defensa"],
        cues: ["«¡Pegado: atrás!»", "«¡Lejos: tiro normal!»", "«¡Piernas, no brazos!»"],
        errors: ["Fadeaway sin necesidad", "Tiro corto por falta de piernas", "Abrir el codo para compensar"],
        corrections: ["Mirar la distancia antes de elegir", "Más flexión antes de saltar", "Mantener el codo bajo el balón"],
        questions: ["¿Cuándo te conviene alejarte?", "¿Qué pierde tu tiro al alejarte?"],
        variants: ["Desde el ala", "Con dos botes", "Defensor más alto"],
        progressions: ["1 contra 1 en el poste: fadeaway o giro"],
        regressions: ["El defensor solo levanta la mano, sin saltar"],
        evaluation: ["Elige fadeaway solo con el defensor pegado", "Línea de tiro recta"],
        board: {
            id: "fadeaway-codo",
            title: "Fadeaway desde el codo",
            intro: "El 1 en el codo derecho; X1 pegado con la mano arriba.",
            spec: T.spec({ o1: O("1", 6.0, 5.4), x1: D("1", 5.2, 5.6) }, [
                { name: "Organización", note: "El 1 con balón en el codo; X1 a menos de un brazo.", ball: "o1" },
                { name: "Bote al costado", note: "Un bote hacia la banda; X1 lo acompaña pegado.", strokes: [["dribble", "o1", [5.8, 4.2]], ["rotation", "x1", [5.0, 4.4]]] },
                { name: "Fadeaway", note: "Recoge, salta alejándose y suelta por encima de la mano de X1.", strokes: [["move", "o1", [6.4, 4.0]], ["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-giro-pies",
        name: "Tiro con giro: pie de pivote y frente al aro",
        concepts: ["turnaround"],
        works: ["Tiro con giro", "Pie de pivote", "Equilibrio"],
        short: "Girar rápido y quedar cuadrado al aro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Recibir de espaldas, elegir el pie de pivote y girar hasta quedar cuadrado al aro para tirar.",
        secondary: ["Giro hacia los dos lados", "Recepción con los dos pies", "Tiro en suspensión corto"],
        players: "De 2 a 12, en parejas",
        organization: "Jugador de espaldas al aro en el poste medio. Pasador en el ala.",
        development: "Recibe con los dos pies a la vez, gira hacia la línea de fondo sobre el pie de adentro y tira. Después gira hacia el centro sobre el otro pie. Diez de cada giro.",
        rules: ["Recepción con los dos pies (para poder elegir el pivote)", "Giro de frente, no de espaldas", "El tiro sale cuadrado al aro"],
        cues: ["«¡Dos pies y elegí!»", "«¡Girá y cuadrá!»", "«¡Arriba rápido!»"],
        errors: ["Recibir en un pie y no poder elegir el giro", "Girar de más y quedar de costado", "Bajar el balón en el giro"],
        corrections: ["Salto corto para recibir con los dos pies", "Parar el giro con los dedos del pie libre apuntando al aro", "Balón en el bolsillo de tiro durante el giro"],
        questions: ["¿Qué ventaja te da recibir con los dos pies?", "¿Hacia qué lado te queda mejor el giro?"],
        variants: ["Con finta antes del giro", "Desde el poste bajo", "Con defensor pasivo"],
        progressions: ["Recepción en el poste: leer al defensor y girar"],
        regressions: ["Solo el giro, sin tiro"],
        evaluation: ["Giro cuadrado en 8 de 10, hacia los dos lados", "5 de 10 encestes"],
        board: {
            id: "giro-pies",
            title: "Tiro con giro",
            intro: "El 4 de espaldas en el poste medio derecho; el 2 pasa desde el ala.",
            spec: T.spec({ o4: O("4", 3.8, 5.0), o2: O("2", 6.2, 1.8) }, [
                { name: "Organización", note: "El 4 de espaldas en el poste medio; el 2 con balón en el ala.", ball: "o2" },
                { name: "Recepción", note: "El 4 recibe con los dos pies a la vez.", strokes: [["pass", "o2", "o4"]] },
                { name: "Giro a la línea de fondo", note: "Pivota sobre el pie de adentro y queda cuadrado al aro.", strokes: [["move", "o4", [3.9, 4.6]]] },
                { name: "Tiro", note: "Suspensión corta, cuadrado al aro.", strokes: [["shot", "o4", HOOP]] },
                { name: "Giro al centro", note: "Siguiente repetición: giro hacia el centro sobre el otro pie.", ball: "o4", strokes: [["move", "o4", [4.0, 5.4]]] }
            ])
        }
    });

    add({
        id: "ej-giro-lectura",
        name: "Recepción en el poste: leer al defensor y girar",
        concepts: ["turnaround"],
        works: ["Tiro con giro", "Lectura del defensor de espaldas", "Juego de pies"],
        short: "Girar hacia el lado que el defensor no tapa",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Sentir de qué lado está el defensor y girar hacia el lado libre para tirar.",
        secondary: ["Sentir el contacto con la espalda", "Girar sin botar", "Tirar antes de que el defensor recupere"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot de espaldas en el poste medio derecho, con su defensor detrás. Pasador en el ala.",
        development: "El defensor se carga de un lado. El pívot recibe, siente el contacto y gira hacia el lado contrario para tirar. Al principio el defensor muestra claramente su lado; después lo esconde.",
        rules: ["Sin bote", "Giro hacia el lado libre", "Juego hasta el tiro"],
        cues: ["«¡Sentí de qué lado está!»", "«¡Girá al lado libre!»", "«¡Arriba antes de que vuelva!»"],
        errors: ["Girar hacia el defensor", "Mirar atrás en lugar de sentir", "Tirar desequilibrado"],
        corrections: ["Apoyar la espalda para sentir el contacto", "Girar sobre el pie lejos del defensor", "Cuadrar los hombros antes de saltar"],
        questions: ["¿Cómo sabés de qué lado está el defensor sin mirarlo?", "¿Qué pie usás de pivote?"],
        variants: ["Con finta de giro", "Desde el poste bajo", "Defensor que puede tapar"],
        progressions: ["1 contra 1 en el poste: fadeaway o giro"],
        regressions: ["El defensor dice en voz alta de qué lado está"],
        evaluation: ["Giro hacia el lado libre en 4 de 5", "Tiro en equilibrio"],
        board: {
            id: "giro-lectura",
            title: "Leer al defensor y girar",
            intro: "El 4 en el poste medio derecho con X4 detrás, cargado hacia la línea de fondo.",
            spec: T.spec({ o4: O("4", 3.8, 5.0), x4: D("4", 3.0, 4.4), o2: O("2", 6.2, 1.8) }, [
                { name: "Organización", note: "El 4 de espaldas; X4 detrás, cargado hacia la línea de fondo. El 2 con balón en el ala.", ball: "o2" },
                { name: "Recepción", note: "El 4 recibe y siente a X4 del lado de la línea de fondo.", strokes: [["pass", "o2", "o4"]] },
                { name: "Giro al centro", note: "Gira hacia el centro, el lado libre, sobre el pie de afuera.", strokes: [["move", "o4", [3.8, 5.8]]] },
                { name: "Tiro", note: "Tiro cuadrado antes de que X4 recupere.", strokes: [["shot", "o4", HOOP], ["rotation", "x4", [3.0, 5.4]]] }
            ])
        }
    });

    add({
        id: "ej-1c1-poste-giro",
        name: "1 contra 1 en el poste: fadeaway o giro",
        concepts: ["fadeaway", "turnaround"],
        works: ["Fadeaway", "Tiro con giro", "Juego de poste"],
        short: "Elegir el tiro de poste según el defensor",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 1 contra 1 real en el poste, elegir entre el giro y tiro o el fadeaway según dónde está el defensor.",
        secondary: ["Sellar y pedir el balón", "Leer la distancia del defensor", "Finalizar con contacto"],
        players: "De 3 a 12: pasador, pívot y defensor",
        organization: "Pívot en el poste bajo derecho con defensor. Pasador en el ala que puede moverse.",
        development: "El pívot sella y pide. El pasador entra cuando hay línea. 1 contra 1 con un máximo de dos botes: si el defensor queda lejos, giro y tiro; si está pegado, fadeaway; si se carga de un lado, giro al otro. Se juega a 5 puntos.",
        rules: ["Máximo dos botes", "Canasta con fadeaway o giro: 2 puntos", "Rebote ofensivo vivo"],
        cues: ["«¡Sellá y pedí!»", "«¡Lejos: girá y tirá!»", "«¡Pegado: alejate!»"],
        errors: ["Botar sin intención y perder la posición", "Fadeaway con el defensor lejos", "No sellar y recibir lejos del aro"],
        corrections: ["Leer antes de botar", "Elegir el tiro más fácil", "Contacto con la cadera antes de pedir"],
        questions: ["¿Qué tiro te dio el defensor?", "¿Cuándo te conviene el fadeaway?"],
        variants: ["Con un ayudante que dobla", "Desde el poste medio", "Pasador que también puede cortar"],
        progressions: ["Llevar la lectura al juego interior del 4 contra 4"],
        regressions: ["El defensor sigue una consigna"],
        evaluation: ["Tiro elegido según el defensor en 4 de 5", "Sin pérdidas por bote"],
        board: {
            id: "1c1-poste-giro",
            title: "1 contra 1 en el poste",
            intro: "El 5 sella a X5 en el poste bajo derecho; el 2 entra desde el ala. La pizarra muestra la respuesta al defensor pegado.",
            spec: T.spec({ o5: O("5", 2.8, 5.2), x5: D("5", 2.2, 5.6), o2: O("2", 6.0, 1.8) }, [
                { name: "Organización", note: "El 5 sella a X5 y pide; el 2 con balón en el ala.", ball: "o2" },
                { name: "Entrada", note: "Con línea de pase, el 2 entra el balón.", strokes: [["pass", "o2", "o5"]] },
                { name: "Lectura", note: "X5 quedó pegado: no hay espacio para girar y tirar." },
                { name: "Fadeaway", note: "El 5 gira hacia la línea de fondo y tira alejándose. Si X5 quedaba lejos, giro y tiro normal.", strokes: [["move", "o5", [3.6, 4.4]], ["shot", "o5", HOOP]] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-lanzamiento",
        area: "lanzamiento",
        name: "Lanzamiento",
        subtitle: "Ejercicios para enseñar y entrenar el lanzamiento, de la mecánica a la creación de espacio, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
