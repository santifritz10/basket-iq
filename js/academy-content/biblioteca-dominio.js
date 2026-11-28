/*
 * Basket Lab · Biblioteca de ejercicios · Dominio del balón
 *
 * Ejercicios para los conceptos del área «Dominio del balón» que no tienen ficha completa.
 * Cada ejercicio declara los conceptos que trabaja en meta.fundamentos, así aparece en la
 * tarjeta de cada uno sin duplicarse. Redacción original de Basket Lab: son propuestas
 * metodológicas propias (no citan bibliografía porque no se basan en una fuente concreta).
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15).
 * Las plantillas de js/drill-templates.js arman filas, conos y zonas; cada ejercicio define
 * sus propias posiciones, trazos y explicaciones.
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
    var CAT_LABEL = { Mini: "Minibásquet", U13: "U13", U15: "U15", U17: "U17", U19: "U19", Mayores: "mayores" };

    /** Completa los campos derivados (textos de jugadores, duración, espacio) a partir de los datos. */
    function make(c) {
        var cats = c.cats;
        var court = c.court || "half";
        var hoops = c.hoops != null ? c.hoops : 1;
        var ex = {
            id: c.id,
            name: c.name,
            works: c.works,
            meta: {
                fundamento: "Dominio del balón",
                fundamentos: c.concepts,
                objetivo: c.short,
                categories: cats,
                level: c.level,
                minPlayers: c.min,
                maxPlayers: c.max,
                minutes: c.minutes,
                court: court,
                hoops: hoops,
                materials: c.materials,
                optionalMaterials: c.optional || [],
                blockType: c.block || "fundamentos",
                etapa: c.etapa,
                tipo: c.tipo,
                opposition: !!c.opposition
            },
            kind: "method",
            board: c.board.id,
            objective: c.objective,
            secondary: c.secondary,
            category: CAT_LABEL[cats[0]] + (cats.length > 1 ? " a " + CAT_LABEL[cats[cats.length - 1]] : ""),
            level: c.level,
            players: c.players,
            playersShort: c.min === c.max ? c.min + " jugadores" : c.min + " a " + c.max + " jugadores",
            duration: c.minutes[0] + (c.minutes[1] && c.minutes[1] !== c.minutes[0] ? " a " + c.minutes[1] : "") + " minutos",
            space: court === "full" ? "Cancha completa" : hoops === 0 ? "Media cancha (no necesita aro)" : "Media cancha",
            hoops: String(hoops),
            materials: c.materialsText,
            organization: c.organization,
            development: c.development,
            rules: c.rules,
            cues: c.cues,
            errors: c.errors,
            corrections: c.corrections,
            questions: c.questions || [],
            variants: c.variants,
            progressions: c.progressions,
            regressions: c.regressions,
            evaluation: c.evaluation,
            basis: "Propuesta de Basket Lab."
        };
        if (c.adaptations) ex.adaptations = c.adaptations;
        if (c.solo) ex.solo = true;
        return ex;
    }

    var defs = [];
    function add(c) { defs.push(c); }

    // ------------------------------------------------------------------
    // Control y protección
    // ------------------------------------------------------------------
    add({
        id: "ej-estaciones-control",
        name: "Estaciones de control",
        concepts: ["drible-control"],
        works: ["Drible de control", "Mano débil", "Cambio por delante"],
        short: "Control del bote en el lugar",
        cats: ["Mini", "U13", "U15"], level: "Inicial", min: 1, max: 18, minutes: [6, 10], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; conos para marcar seis espacios",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Controlar el bote sin mirar el balón, con las dos manos y a distintas alturas.",
        secondary: ["Mano débil", "Postura baja y equilibrada", "Mirada al frente"],
        players: "De 1 a 18, en seis estaciones de hasta 3",
        organization: "Seis espacios de unos 2 por 2 metros marcados con conos, en dos filas de tres. Un balón por jugador. El entrenador, de frente a todos.",
        development: "En cada estación, 40 segundos de una tarea: bote alto y bajo con la derecha, lo mismo con la izquierda, cambio por delante, bote a un lado del cuerpo y bote cruzando de adelante hacia atrás. A la señal, todos rotan a la estación siguiente.",
        rules: ["El balón no sale del espacio", "Se mira al entrenador, no al balón", "La rotación es en el sentido de las agujas del reloj"],
        cues: ["«¡Dedos, no palma!»", "«¡Rodillas flexionadas!»", "«¡Mirá al frente!»"],
        errors: ["Golpear el balón con la palma", "Botar con las piernas rectas", "Mirar el balón todo el tiempo"],
        corrections: ["Empujar el balón con la yema de los dedos", "Bajar la cadera hasta ver el balón a la altura de la rodilla", "Pedir que digan en voz alta lo que muestra el entrenador"],
        questions: ["¿Con qué parte de la mano controlás mejor el balón?", "¿Qué pasa con el bote si te parás derecho?"],
        variants: ["Con dos balones a la vez", "Con los ojos cerrados unos segundos", "Contando botes por estación"],
        progressions: ["Mirada arriba: contá los dedos", "Robá balones en la zona"],
        regressions: ["Bote con dos manos", "Balón más chico o más liviano"],
        evaluation: ["30 segundos sin perder el balón con cada mano", "Mirada arriba al menos la mitad del tiempo", "Altura del bote controlada"],
        board: {
            id: "estaciones-control",
            title: "Estaciones de control",
            intro: "Seis espacios de trabajo con un jugador cada uno (en la práctica puede haber hasta tres por estación, cada uno con su balón). La pizarra sigue el balón del 1.",
            spec: T.spec(T.merge({ o1: O("1", 4, 2.5), o2: O("2", 4, 7.5), o3: O("3", 4, 12.5), o4: O("4", 8, 12.5), o5: O("5", 8, 7.5), o6: O("6", 8, 2.5), e: T.coach(11.6, 7.5) }), [
                { name: "Organización", note: "Seis estaciones marcadas con conos. Cada jugador con su balón, de frente al entrenador.", ball: "o1", zones: [T.zone(3.1, 1.6, 1.8, 1.8), T.zone(3.1, 6.6, 1.8, 1.8), T.zone(3.1, 11.6, 1.8, 1.8), T.zone(7.1, 11.6, 1.8, 1.8), T.zone(7.1, 6.6, 1.8, 1.8), T.zone(7.1, 1.6, 1.8, 1.8)] },
                { name: "Bote alto y bajo", note: "40 segundos con la derecha y 40 con la izquierda, alternando la altura del bote a la voz del entrenador." },
                { name: "Cambio por delante", note: "El balón pasa de una mano a la otra por delante del cuerpo, bajo y rápido.", strokes: [["dribble", "o1", [4.0, 3.2]]] },
                { name: "Vuelta a la otra mano", note: "Mismo cambio hacia el otro lado, sin salir del espacio.", strokes: [["dribble", "o1", [4.0, 1.9]]] },
                { name: "Rotación", note: "A la señal, cada uno pasa a la estación siguiente botando, sin perder el control.", strokes: [["dribble", "o1", [4.0, 7.0], 0.6], ["dribble", "o2", [4.0, 12.0], 0.6], ["dribble", "o3", [8.0, 12.0], 0.6], ["dribble", "o4", [8.0, 8.0], 0.6], ["dribble", "o5", [8.0, 3.0], 0.6], ["dribble", "o6", [4.0, 3.0], 0.6]] }
            ], { cones: [[3.1, 1.6], [4.9, 3.4], [3.1, 6.6], [4.9, 8.4], [3.1, 11.6], [4.9, 13.4], [7.1, 11.6], [8.9, 13.4], [7.1, 6.6], [8.9, 8.4], [7.1, 1.6], [8.9, 3.4]] })
        }
    });

    add({
        id: "ej-mirada-arriba",
        name: "Mirada arriba: contá los dedos",
        concepts: ["drible-control", "drible-avance"],
        works: ["Drible de control", "Visión periférica", "Desplazamiento con balón"],
        short: "Botar sin mirar el balón",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 4, max: 16, minutes: [5, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Desplazarse botando con la mirada levantada y reaccionar a lo que muestra el entrenador.",
        secondary: ["Evitar choques en espacio reducido", "Cambiar de mano a la señal"],
        players: "De 4 a 16, todos a la vez dentro de la línea de tres",
        organization: "Todos dentro de la línea de tres puntos con un balón. El entrenador afuera, arriba del arco.",
        development: "Los jugadores botan en cualquier dirección sin chocarse. El entrenador levanta una cantidad de dedos y todos la dicen en voz alta sin frenar. Si muestra el puño, cambian de mano; si levanta la mano abierta, cambian de dirección.",
        rules: ["Siempre dentro de la línea de tres", "Quien choca o pierde el balón hace 5 botes con la mano débil afuera y vuelve", "Se responde sin frenar"],
        cues: ["«¡Ojos en mí!»", "«¡Espacio libre!»", "«¡Balón protegido!»"],
        errors: ["Frenar para mirar al entrenador", "Agruparse en un mismo lugar", "Responder bien pero con el balón alto y descontrolado"],
        corrections: ["Bajar la velocidad pero no frenar", "Buscar los espacios vacíos", "Bote a la altura de la cintura"],
        questions: ["¿Qué te ayuda a no chocarte si no mirás el balón?", "¿Dónde llevás el balón cuando hay alguien cerca?"],
        variants: ["Achicar el espacio a la pintura", "El entrenador muestra colores en lugar de dedos", "Respuestas con una acción: sentarse y levantarse botando"],
        progressions: ["Robá balones en la zona", "Semáforo"],
        regressions: ["Caminando", "Espacio más grande"],
        evaluation: ["Respuestas correctas sin perder el balón", "Choques por ronda", "Cambios de mano a tiempo"],
        board: {
            id: "mirada-arriba",
            title: "Mirada arriba: contá los dedos",
            intro: "Todos botan dentro de la línea de tres; cada uno tiene su balón (la pizarra dibuja el del 1). El entrenador, afuera, da las señales.",
            spec: T.spec(T.merge({ o1: O("1", 3.2, 3.4), o2: O("2", 5.6, 6.2), o3: O("3", 3.4, 11.4), o4: O("4", 6.4, 10.6), o5: O("5", 2.6, 8.8), e: T.coach(9.6, 7.5) }), [
                { name: "Organización", note: "Todos dentro de la línea de tres, cada uno con su balón. El entrenador arriba, afuera del arco.", ball: "o1", zones: [T.zone(0.4, 1.2, 7.0, 12.6, "#38bdf8")] },
                { name: "Bote libre", note: "Cada uno bota hacia un espacio libre con la mirada en el entrenador.", zones: [], strokes: [["dribble", "o1", [5.6, 3.0], 0.4], ["dribble", "o2", [4.0, 8.0], 0.3], ["dribble", "o3", [5.8, 12.6], 0.3], ["dribble", "o4", [6.6, 7.6], -0.3], ["dribble", "o5", [3.0, 6.0], 0.3]] },
                { name: "Señal: tres dedos", note: "El entrenador levanta tres dedos y todos dicen «¡tres!» sin dejar de botar.", texts: [{ x: 9.6, y: 6.2, text: "3", size: "l", color: "#f97316" }] },
                { name: "Señal: mano abierta", note: "Cambio de dirección: cada uno sale hacia otro espacio, con la mano más lejana a los compañeros.", texts: [{ x: 9.6, y: 6.2, text: "✋", size: "l", color: "#f97316" }], strokes: [["dribble", "o1", [3.0, 5.2], -0.4], ["dribble", "o2", [6.6, 9.4], 0.3], ["dribble", "o3", [3.2, 12.0], 0.3], ["dribble", "o4", [5.2, 5.0], -0.3], ["dribble", "o5", [2.4, 10.0], -0.3]] }
            ])
        }
    });

    add({
        id: "ej-roba-balones",
        name: "Robá balones en la zona",
        concepts: ["drible-control", "drible-proteccion"],
        works: ["Protección del balón", "Drible de control", "Visión"],
        short: "Proteger el balón entre muchos",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 6, max: 16, minutes: [5, 8],
        materials: ["Balones", "Conos"], optional: ["Petos"], materialsText: "Un balón por jugador menos dos; conos o las líneas de la cancha para limitar el espacio",
        etapa: "oposicion", tipo: "juego-reducido", opposition: true, block: "juego",
        objective: "Mantener el balón protegido con el cuerpo y el brazo libre mientras hay defensores cerca.",
        secondary: ["Mirada arriba", "Cambio de mano lejos del defensor", "Usar los espacios libres"],
        players: "De 6 a 16: dos cazadores sin balón y el resto con balón",
        organization: "Un espacio limitado (por ejemplo, la zona entre la línea de fondo y la de tiros libres extendida hasta las bandas). Todos con balón menos dos cazadores.",
        development: "Los cazadores intentan tocar o sacar balones sin falta. Quien pierde el balón sale, hace 10 botes con la mano débil y vuelve a entrar. Cada 45 segundos se cambian los cazadores.",
        rules: ["Nadie sale del espacio", "Los cazadores solo tocan el balón, nunca al jugador", "Si un cazador saca un balón, el que lo perdió lo recupera afuera"],
        cues: ["«¡Cuerpo entre el balón y el cazador!»", "«¡Brazo libre adelante!»", "«¡Mano lejos!»"],
        errors: ["Dar la espalda a todos y quedarse quieto", "Botar alto cuando el cazador está cerca", "Empujar con el brazo libre"],
        corrections: ["Moverse hacia los espacios libres", "Bajar el bote cuando alguien se acerca", "El brazo protege, no empuja"],
        questions: ["¿Dónde está el balón respecto a tu cuerpo cuando el cazador llega por la derecha?"],
        variants: ["Tres cazadores", "Espacio más chico", "Cazadores que también botan un balón"],
        progressions: ["Protección en el cuadrado", "Avance contra la presión en un carril"],
        regressions: ["Un cazador", "Cazadores caminando"],
        evaluation: ["Balones perdidos por ronda", "Uso del brazo libre", "Mirada arriba"],
        board: {
            id: "roba-balones",
            title: "Robá balones en la zona",
            intro: "Dos cazadores (rojos) contra jugadores con balón en un espacio limitado. Cada uno tiene su balón; la pizarra dibuja el del 1.",
            spec: T.spec(T.merge({ o1: O("1", 3.0, 3.6), o2: O("2", 4.6, 7.6), o3: O("3", 2.6, 11.4), o4: O("4", 5.6, 12.6), o5: O("5", 5.4, 2.4), x1: D("1", 5.6, 5.4), x2: D("2", 3.6, 9.6) }), [
                { name: "Organización", note: "Espacio limitado. Todos con balón, menos los dos cazadores.", ball: "o1", zones: [T.zone(0.4, 0.6, 5.6, 13.8, "#38bdf8")] },
                { name: "Los cazadores buscan un balón", note: "El 1 ve llegar al cazador y se va hacia un espacio libre, con el cuerpo entre el cazador y el balón.", zones: [], strokes: [["move", "x1", [3.8, 4.2]], ["dribble", "o1", [1.6, 2.6], -0.3], ["move", "x2", [3.0, 10.6]], ["dribble", "o3", [1.4, 12.6], 0.3]] },
                { name: "Cambio de mano lejos del cazador", note: "Cuando el cazador lo alcanza, cambia de mano hacia el lado contrario y sale.", strokes: [["dribble", "o1", [2.4, 1.0]], ["move", "x1", [2.6, 2.4]]] },
                { name: "Balón perdido", note: "El cazador 2 toca el balón del 4: el 4 sale del espacio, hace 10 botes con la mano débil y vuelve.", strokes: [["move", "x2", [5.0, 12.2]], ["move", "o4", [7.2, 13.6]]] },
                { name: "Vuelta al juego", note: "El 4 entra de nuevo. A los 45 segundos, dos jugadores pasan a ser cazadores.", strokes: [["move", "o4", [5.2, 11.6]]] }
            ])
        }
    });

    add({
        id: "ej-proteccion-cuadrado",
        name: "Protección en el cuadrado",
        concepts: ["drible-proteccion", "drible-control"],
        works: ["Drible de protección", "Brazo libre", "Cambio de mano"],
        short: "Proteger el balón 1 contra 1",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja y cuatro conos por cuadrado",
        etapa: "oposicion", tipo: "restricciones", opposition: true,
        objective: "Mantener el bote durante 20 segundos contra un defensor que busca el balón, sin salir del cuadrado.",
        secondary: ["Posición de protección", "Cambio de mano lejos del defensor", "Lectura del defensor"],
        players: "Parejas, cada una en su cuadrado",
        organization: "Cuadrados de 3 por 3 metros marcados con conos. En cada uno, un atacante con balón y un defensor.",
        development: "El atacante bota 20 segundos sin salir del cuadrado. El defensor intenta tocar el balón sin falta. Si lo toca o el atacante sale, punto para el defensor. Cambian roles.",
        rules: ["Prohibido agarrar el balón", "El brazo libre protege pero no empuja", "El defensor no puede tocar el cuerpo del atacante"],
        cues: ["«¡Hombro al defensor!»", "«¡Bote bajo y atrás!»", "«¡Cambiá lejos!»"],
        errors: ["Botar delante del cuerpo con el defensor cerca", "Agarrar el balón cuando hay presión", "Mirar el balón y no al defensor"],
        corrections: ["Bote al lado de la pierna de atrás", "Seguir botando aunque sea lento: no hay que avanzar", "Cuerpo de costado y mirada en el defensor"],
        questions: ["¿Cuándo conviene cambiar de mano?", "¿Qué hace tu brazo libre si el defensor se acerca por adelante?"],
        variants: ["Cuadrado más chico", "Defensor con las manos atrás que solo puede usar los pies (regresión)", "El atacante tiene que tocar con el pie una esquina antes de terminar"],
        progressions: ["Avance contra la presión en un carril"],
        regressions: ["15 segundos", "Defensor pasivo que solo se acerca"],
        evaluation: ["Rondas completas sin perder el balón", "Postura de protección sostenida", "Cambios de mano en el momento justo"],
        board: {
            id: "proteccion-cuadrado",
            title: "Protección en el cuadrado",
            intro: "Dos cuadrados de 3 por 3 metros con una pareja cada uno. La pizarra sigue la pareja de la derecha.",
            spec: T.spec(T.merge({ o1: O("1", 4.8, 3.4), x1: D("1", 3.6, 2.6), o2: O("2", 4.8, 11.6), x2: D("2", 3.6, 12.4) }), [
                { name: "Organización", note: "Cuadrados de 3 por 3 metros. Atacante con balón y defensor adentro.", ball: "o1", zones: [T.zone(3.0, 1.5, 3, 3), T.zone(3.0, 10.5, 3, 3)] },
                { name: "El defensor busca el balón", note: "El defensor se acerca por el lado del balón. El atacante pone el hombro hacia él y bota al lado de la pierna de atrás.", strokes: [["move", "x1", [4.2, 3.1]], ["dribble", "o1", [5.3, 3.9]]] },
                { name: "Cambio de mano lejos", note: "Cuando el defensor rodea, el atacante cambia de mano por detrás o entre las piernas, siempre lejos de él.", strokes: [["move", "x1", [4.8, 4.1], 0.5], ["dribble", "o1", [5.2, 2.4]]] },
                { name: "Sigue protegiendo", note: "Gira el cuerpo para volver a quedar de costado. Si aguanta 20 segundos, gana; después cambian roles.", strokes: [["move", "x1", [4.4, 2.9]], ["dribble", "o1", [4.4, 2.0], -0.3]] }
            ], { cones: [[3.0, 1.5], [6.0, 1.5], [3.0, 4.5], [6.0, 4.5], [3.0, 10.5], [6.0, 10.5], [3.0, 13.5], [6.0, 13.5]] })
        }
    });

    add({
        id: "ej-carril-presion",
        name: "Avance contra la presión en un carril",
        concepts: ["drible-proteccion", "drible-avance", "retreat", "escape"],
        works: ["Drible de protección", "Drible de retroceso", "Drible de escape"],
        short: "Avanzar contra un defensor que presiona",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja y conos para marcar el carril",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true, block: "fundamentos",
        objective: "Llevar el balón de la línea de fondo a mitad de cancha contra un defensor que presiona, usando el retroceso para salir de la presión.",
        secondary: ["Proteger con el cuerpo", "Retroceder sin perder la mirada", "Cambiar de dirección después del retroceso"],
        players: "Parejas (atacante y defensor) por turnos",
        organization: "Un carril de unos 4 metros de ancho junto a la banda, de la línea de fondo a mitad de cancha, marcado con conos. El atacante sale con balón desde el fondo y el defensor lo espera a dos metros.",
        development: "El atacante tiene que llegar a mitad de cancha sin salir del carril. El defensor presiona de frente. Cuando el defensor le corta el camino, el atacante retrocede uno o dos botes, cambia de mano y sale por el otro lado. Cambian roles en cada viaje.",
        rules: ["Nadie sale del carril", "Si el defensor toca el balón, vuelve a empezar desde donde estaba", "Máximo 10 segundos para llegar"],
        cues: ["«¡Atrás para ver!»", "«¡Hombro y brazo!»", "«¡Cambio y salida!»"],
        errors: ["Darse vuelta y perder de vista la cancha", "Retroceder agarrando el balón", "Cambiar de mano delante del defensor"],
        corrections: ["Retroceder de costado con la mirada arriba", "Dos botes cortos hacia atrás, no un salto", "Primero ganar el espacio, después cambiar de mano"],
        questions: ["¿Qué ganás cuando retrocedés dos botes?", "¿Hacia qué lado sale el cambio después del retroceso?"],
        variants: ["Carril más angosto", "Defensor que empieza más cerca", "Dos defensores que hacen trampa en la mitad del carril"],
        progressions: ["Dos botes atrás para respirar", "Salida de presión en cancha completa con un pasador"],
        regressions: ["Defensor que solo camina", "Carril más ancho"],
        evaluation: ["Viajes completos sin pérdida", "Retrocesos con la mirada arriba", "Tiempo para llegar"],
        board: {
            id: "carril-presion",
            title: "Avance contra la presión en un carril",
            intro: "Carril junto a la banda derecha, de la línea de fondo a mitad de cancha. El defensor presiona de frente.",
            spec: T.spec(T.merge({ o1: O("1", 0.8, 2.6), x1: D("1", 2.8, 2.6), o2: O("2", 0.2, 3.8), x2: D("2", 0.2, 1.4) }), [
                { name: "Organización", note: "Carril de unos 4 metros de ancho junto a la banda. El atacante sale con balón desde el fondo; el defensor a dos metros.", ball: "o1", zones: [T.zone(0.5, 0.4, 13.2, 4.2, "#38bdf8")] },
                { name: "Avance protegido", note: "El atacante avanza con el hombro hacia el defensor. El defensor retrocede de frente.", zones: [], strokes: [["dribble", "o1", [4.0, 3.2], 0.3], ["move", "x1", [5.4, 3.2]]] },
                { name: "El defensor corta el camino", note: "El defensor se planta delante. El atacante no fuerza: retrocede dos botes, de costado y mirando la cancha.", strokes: [["dribble", "o1", [3.0, 3.4]], ["move", "x1", [4.4, 3.4]]] },
                { name: "Cambio y salida por el otro lado", note: "Con el espacio ganado, cambia de mano y sale por el lado que el defensor dejó.", strokes: [["dribble", "o1", [6.4, 1.4], -0.5], ["move", "x1", [5.8, 2.4]]] },
                { name: "Llegada a mitad de cancha", note: "Acelera hasta mitad de cancha. Si el defensor vuelve a cortar, repite el retroceso.", strokes: [["dribble", "o1", [13.2, 2.0]], ["move", "x1", [11.8, 2.8]]] },
                { name: "Cambio de roles", note: "La pareja vuelve por afuera y sale la siguiente.", strokes: [["move", "o2", [0.8, 2.6]], ["move", "x2", [2.8, 2.6]]], ball: "o2" }
            ], { cones: T.lane(0.5, 13.7, 0.4, 4.6) })
        }
    });

    // ------------------------------------------------------------------
    // Cambios de ritmo y hesitation
    // ------------------------------------------------------------------
    add({
        id: "ej-semaforo",
        name: "Semáforo",
        concepts: ["cambio-ritmo", "drible-avance", "drible-control"],
        works: ["Cambio de ritmo", "Drible de avance", "Parada y protección"],
        short: "Cambiar la velocidad a la señal",
        cats: ["Mini", "U13", "U15"], level: "Inicial", min: 4, max: 16, minutes: [5, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "global", block: "calentamiento",
        objective: "Cambiar la velocidad del bote sin perder el control, reaccionando a una señal.",
        secondary: ["Parar con equilibrio", "Proteger al frenar", "Mirada arriba"],
        players: "De 4 a 16, en cuatro filas",
        organization: "Cuatro filas en la línea de fondo, por fuera de la pintura, cada jugador con su balón. El entrenador en el centro, de frente.",
        development: "Los primeros de cada fila avanzan hacia mitad de cancha. «Verde»: rápido. «Amarillo»: lento y protegido. «Rojo»: parada en dos tiempos y protección del balón. Al llegar a mitad de cancha vuelven por afuera con la otra mano y salen los siguientes.",
        rules: ["En rojo no se agarra el balón: se sigue botando quieto y protegido", "Si alguien pierde el balón vuelve a empezar", "Se mira al entrenador"],
        cues: ["«¡Verde: empujá el balón adelante!»", "«¡Amarillo: bote bajo!»", "«¡Rojo: frená con dos tiempos!»"],
        errors: ["Pasar de rápido a lento sin bajar la cadera", "Frenar con los pies juntos y desequilibrarse", "Mirar el balón al cambiar de velocidad"],
        corrections: ["Bajar la cadera al frenar", "Último paso largo para frenar", "Mirada en el entrenador en todo momento"],
        questions: ["¿Dónde va el balón cuando vas rápido? ¿Y cuando vas lento?"],
        variants: ["Señales visuales en lugar de la voz", "Agregar «azul»: cambio de mano", "Con un compañero que persigue desde atrás"],
        progressions: ["1 contra 1 en carril: solo cambios de ritmo", "Hesitation entre conos"],
        regressions: ["Solo verde y rojo", "Caminando y trotando"],
        evaluation: ["Reacción a tiempo a cada señal", "Balón controlado en los cambios de velocidad", "Paradas equilibradas"],
        board: {
            id: "semaforo",
            title: "Semáforo",
            intro: "Cuatro filas en la línea de fondo; los primeros de cada fila avanzan juntos. Cada uno tiene su balón (la pizarra dibuja el del 1).",
            spec: T.spec(T.merge({ o1: O("1", 1.3, 1.8), o2: O("2", 1.3, 4.2), o3: O("3", 1.3, 10.8), o4: O("4", 1.3, 13.2), o5: O("5", 0.45, 1.8), o6: O("6", 0.45, 4.2), o7: O("7", 0.45, 10.8), o8: O("8", 0.45, 13.2), e: T.coach(9.4, 7.5) }), [
                { name: "Organización", note: "Cuatro filas en la línea de fondo, por fuera de la pintura. El entrenador en el centro, de frente a todos.", ball: "o1" },
                { name: "Verde: rápido", note: "Botes largos, el balón empujado adelante.", texts: [{ x: 10.6, y: 7.5, text: "VERDE", size: "m", color: "#16a34a" }], strokes: [["dribble", "o1", [5.0, 1.8]], ["dribble", "o2", [5.0, 4.2]], ["dribble", "o3", [5.0, 10.8]], ["dribble", "o4", [5.0, 13.2]]] },
                { name: "Amarillo: lento y protegido", note: "Bote bajo y corto, el cuerpo protegiendo el balón.", texts: [{ x: 10.6, y: 7.5, text: "AMARILLO", size: "m", color: "#ca8a04" }], strokes: [["dribble", "o1", [6.4, 1.8]], ["dribble", "o2", [6.4, 4.2]], ["dribble", "o3", [6.4, 10.8]], ["dribble", "o4", [6.4, 13.2]]] },
                { name: "Rojo: parada y protección", note: "Parada en dos tiempos sin dejar de botar, de costado y con el brazo libre adelante.", texts: [{ x: 10.6, y: 7.5, text: "ROJO", size: "m", color: "#dc2626" }] },
                { name: "Verde hasta mitad de cancha", note: "Arrancan de nuevo con dos botes largos.", texts: [{ x: 10.6, y: 7.5, text: "VERDE", size: "m", color: "#16a34a" }], strokes: [["dribble", "o1", [13.4, 1.8]], ["dribble", "o2", [13.4, 4.2]], ["dribble", "o3", [13.4, 10.8]], ["dribble", "o4", [13.4, 13.2]]] },
                { name: "Vuelta y salen los siguientes", note: "Vuelven por afuera con la otra mano. Salen los segundos de cada fila.", texts: [], strokes: [["dribble", "o1", [0.9, 0.6], 0.8], ["dribble", "o4", [0.9, 14.4], -0.8]] }
            ])
        }
    });

    add({
        id: "ej-carril-ritmo-1c1",
        name: "1 contra 1 en carril: solo cambios de ritmo",
        concepts: ["cambio-ritmo", "hesitation", "in-out"],
        works: ["Cambio de ritmo", "Hesitation", "In & out"],
        short: "Superar al defensor sin cambiar de mano",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 12], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja; cuatro conos por carril",
        etapa: "oposicion", tipo: "restricciones", opposition: true,
        objective: "Superar al defensor usando solo cambios de velocidad y amagues (hesitation, in & out), sin cambiar de mano.",
        secondary: ["Leer el peso del defensor", "Acelerar después del amague", "Proteger en el carril"],
        players: "Parejas por turnos",
        organization: "Carril de 4 metros de ancho y unos 7 de largo, marcado con conos. Atacante con balón en un extremo, defensor a dos metros. El objetivo es cruzar la línea del otro extremo botando.",
        development: "El atacante solo puede cambiar de ritmo, hacer hesitation o in & out: no se permite cambiar de mano. Si cruza la línea con el balón controlado, punto. Si el defensor toca el balón o el atacante sale del carril, punto para el defensor. Cambian roles.",
        rules: ["Prohibido cambiar de mano", "El defensor no puede tocar al atacante", "8 segundos para cruzar"],
        cues: ["«¡Lento para engañar, rápido para pasar!»", "«¡Mirá la cadera del defensor!»", "«¡Primer paso largo!»"],
        errors: ["Ir siempre a la misma velocidad", "Amagar sin cambiar la postura", "Acelerar hacia el defensor en lugar de hacia el costado"],
        corrections: ["Exagerar el contraste entre lento y rápido", "En la hesitation, levantar el pecho y la mirada", "El primer paso va hacia el hombro del defensor, no hacia el pecho"],
        questions: ["¿Cuándo el defensor está más fácil de superar?", "¿Qué hace el defensor cuando frenás?"],
        variants: ["Carril más angosto", "Mano débil obligatoria", "El defensor empieza de espaldas y se da vuelta a la señal"],
        progressions: ["Hesitation y ataque al aro con defensor en retroceso", "1 contra 1 desde el ala con in & out"],
        regressions: ["Defensor pasivo", "Carril más ancho"],
        evaluation: ["Cruces logrados por ronda", "Uso de al menos dos recursos distintos", "Balón protegido al acelerar"],
        board: {
            id: "carril-ritmo-1c1",
            title: "1 contra 1 en carril: solo cambios de ritmo",
            intro: "Carril de 4 metros en el centro de la cancha. El atacante tiene que cruzar la línea del fondo del carril (más cerca del aro) sin cambiar de mano.",
            spec: T.spec(T.merge({ o1: O("1", 13.0, 7.5), x1: D("1", 11.0, 7.5) }), [
                { name: "Organización", note: "Atacante con balón en el extremo del carril; defensor a dos metros. Línea de llegada en el otro extremo.", ball: "o1", zones: [T.zone(6.2, 5.5, 7.6, 4.0, "#38bdf8")] },
                { name: "Avance lento", note: "El atacante avanza despacio y protegido. El defensor se acomoda.", zones: [], strokes: [["dribble", "o1", [12.0, 7.9]], ["move", "x1", [10.4, 7.8]]] },
                { name: "Hesitation", note: "Frena, levanta el pecho y la mirada como si fuera a parar o pasar. El defensor sube un paso.", strokes: [["dribble", "o1", [11.7, 7.9]], ["move", "x1", [10.7, 7.9]]] },
                { name: "Explosión", note: "Sale con un primer paso largo hacia el hombro del defensor, con la misma mano.", strokes: [["dribble", "o1", [8.6, 6.4], 0.4], ["move", "x1", [9.4, 7.1]]] },
                { name: "Cruza la línea", note: "Cruza la línea con el balón controlado: punto. Después cambian roles.", strokes: [["dribble", "o1", [6.4, 6.6]], ["move", "x1", [7.4, 7.4]]] }
            ], { cones: T.lane(6.2, 13.8, 5.5, 9.5) })
        }
    });

    add({
        id: "ej-hesitation-conos",
        name: "Hesitation entre conos",
        concepts: ["hesitation", "cambio-ritmo"],
        works: ["Hesitation", "Cambio de ritmo", "Drible de avance"],
        short: "Frenar y explotar en cada cono",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador y cuatro conos por fila",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Automatizar la hesitation: frenar con el pecho arriba y explotar con un primer paso largo, sin perder el bote.",
        secondary: ["Contraste de velocidades", "Mirada arriba al frenar", "Proteger al acelerar"],
        players: "De 1 a 12 en dos o tres filas",
        organization: "Filas en la línea de fondo. Cuatro conos en línea recta hacia mitad de cancha, separados unos 3 metros.",
        development: "El jugador sale rápido hacia el primer cono. Antes de llegar, hace la hesitation (frena, levanta el pecho, bote alto y suave) y explota hacia el siguiente cono. Repite en cada cono. Vuelve por afuera con la otra mano.",
        rules: ["La hesitation se hace antes del cono, no encima", "La explosión es con la misma mano", "Se vuelve con la mano débil"],
        cues: ["«¡Frená con el pecho arriba!»", "«¡Bote suave, después fuerte!»", "«¡Primer paso largo!»"],
        errors: ["Frenar agarrando el balón", "Hesitation sin cambio de postura", "Explotar con el bote alto"],
        corrections: ["El balón sigue botando, solo más alto y lento", "Exagerar el levantar la cabeza como si se fuera a pasar", "El primer bote de la explosión va bajo y adelante"],
        questions: ["¿Qué tiene que creer el defensor cuando frenás?"],
        variants: ["Hesitation con amague de tiro", "Hesitation y crossover en el último cono", "Con un compañero que hace de defensor pasivo en el último cono"],
        progressions: ["1 contra 1 en carril: solo cambios de ritmo", "Hesitation y ataque al aro con defensor en retroceso"],
        regressions: ["Caminando y trotando", "Dos conos"],
        evaluation: ["Contraste visible entre frenar y explotar", "Bote controlado en las dos fases", "Las dos manos"],
        board: {
            id: "hesitation-conos",
            title: "Hesitation entre conos",
            intro: "Cuatro conos en línea recta del fondo hacia mitad de cancha. Cada cono es un defensor imaginario. La pizarra sigue al primero de la fila.",
            spec: T.spec(T.merge(T.line("o", 3, 0.8, 3.8, -0.6, 0, 1)), [
                { name: "Organización", note: "Fila en la línea de fondo, un balón por jugador. Cuatro conos en línea, separados unos 3 metros.", ball: "o1" },
                { name: "Salida rápida", note: "Sale rápido hacia el primer cono.", strokes: [["dribble", "o1", [2.6, 3.8]]] },
                { name: "Hesitation antes del cono", note: "Frena antes del cono: pecho arriba, mirada al frente y bote más alto y suave.", strokes: [["dribble", "o1", [3.1, 3.8]]], zones: [T.zone(2.6, 3.1, 1.2, 1.4, "#facc15")] },
                { name: "Explosión", note: "Explota con un primer paso largo pasando al cono por el costado.", zones: [], strokes: [["dribble", "o1", [5.6, 4.4], 0.3]] },
                { name: "Segunda hesitation", note: "Mismo gesto antes del segundo cono.", strokes: [["dribble", "o1", [6.2, 4.0]]], zones: [T.zone(5.6, 3.1, 1.2, 1.4, "#facc15")] },
                { name: "Explosión y así hasta el final", note: "Explota otra vez y repite en el tercero y el cuarto cono.", zones: [], strokes: [["dribble", "o1", [12.8, 4.2], 0.3]] },
                { name: "Vuelta con la otra mano", note: "Vuelve por afuera con la mano débil y sale el siguiente.", strokes: [["dribble", "o1", [0.2, 1.2], 1.0]] }
            ], { cones: T.coneLine(3.6, 3.8, 12.6, 3.8, 4) })
        }
    });

    add({
        id: "ej-hesitation-aro",
        name: "Hesitation y ataque al aro con defensor en retroceso",
        concepts: ["hesitation", "drible-avance"],
        works: ["Hesitation", "Drible de avance", "Bandeja"],
        short: "Congelar al defensor y atacar el aro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "transferencia", tipo: "situacion-real", opposition: true, block: "juego",
        objective: "Usar la hesitation para frenar el retroceso del defensor y atacar el aro antes de que se reacomode.",
        secondary: ["Leer cuándo el defensor se para", "Terminar con la mano lejos", "Mantener la velocidad final"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón arriba, a la derecha. El defensor empieza a su lado y retrocede hacia el aro cuando arranca el atacante.",
        development: "El atacante avanza hacia el aro. Cuando el defensor retrocede de espaldas o de costado, el atacante hace una hesitation; si el defensor se para o sube, explota hacia el aro. Si el defensor no se detiene, el atacante puede frenar y tirar. Cambian roles.",
        rules: ["Máximo cuatro botes", "El defensor tiene que retroceder hasta que el atacante haga la hesitation", "Punto doble si convierte después de la hesitation"],
        cues: ["«¡Hacelo parar!»", "«¡Explotá cuando se pare!»", "«¡Mano lejos!»"],
        errors: ["Hacer la hesitation demasiado lejos del defensor", "Explotar antes de que el defensor reaccione", "Terminar con la mano cercana al defensor"],
        corrections: ["A dos o tres metros del defensor", "Mirar los pies del defensor: cuando se plantan, salir", "Elegir el lado del aro lejos del defensor"],
        questions: ["¿Cómo sabés que el defensor se creyó la hesitation?"],
        variants: ["Hesitation con crossover", "Desde el lado izquierdo", "Defensor que empieza un paso adelante"],
        progressions: ["1 contra 1 libre desde arriba", "2 contra 1 en transición"],
        regressions: ["Defensor pasivo que solo se para", "Sin defensor: hesitation ante un cono y bandeja"],
        evaluation: ["Bandejas convertidas después de la hesitation", "Momento de la explosión", "Elección del lado"],
        board: {
            id: "hesitation-aro",
            title: "Hesitation y ataque al aro",
            intro: "El atacante viene desde arriba a la derecha y el defensor retrocede hacia el aro. La pizarra muestra la lectura en la que el defensor se para.",
            spec: T.spec({ o1: O("1", 9.4, 5.0), x1: D("1", 7.8, 5.4) }, [
                { name: "Organización", note: "Atacante con balón arriba a la derecha. Defensor delante, listo para retroceder.", ball: "o1" },
                { name: "Ataque y retroceso", note: "El atacante avanza rápido; el defensor retrocede hacia el aro.", strokes: [["dribble", "o1", [7.4, 4.6]], ["move", "x1", [5.8, 5.0]]] },
                { name: "Hesitation", note: "A dos o tres metros del defensor, el atacante frena, levanta el pecho y la mirada. El defensor se para.", strokes: [["dribble", "o1", [7.0, 4.6]], ["move", "x1", [5.7, 4.9]]] },
                { name: "Explosión", note: "Apenas el defensor se planta, explota hacia el aro por su costado.", strokes: [["dribble", "o1", [3.0, 5.6], 0.4], ["move", "x1", [3.9, 6.3]]] },
                { name: "Bandeja", note: "Termina con la mano derecha, lejos del defensor que llega tarde.", strokes: [["shot", "o1", HOOP]] },
                { name: "Cambio de roles", note: "El atacante pasa a defender y el defensor vuelve arriba con el balón.", ball: "x1", strokes: [["move", "o1", [7.8, 5.4], 0.6], ["move", "x1", [9.4, 5.0], -0.6]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Cambios de dirección
    // ------------------------------------------------------------------
    add({
        id: "ej-entre-piernas-progresion",
        name: "Entre las piernas: de parado a trotando",
        concepts: ["between-legs"],
        works: ["Cambio entre las piernas", "Coordinación de pies y manos"],
        short: "Aprender el cambio entre las piernas",
        cats: ["Mini", "U13", "U15", "U17"], level: "Intermedio", min: 1, max: 16, minutes: [6, 10], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Pasar el balón entre las piernas con un solo bote, coordinado con el paso, primero quieto y después en movimiento.",
        secondary: ["Bote bajo y fuerte", "Mirada arriba", "Las dos manos"],
        players: "De 1 a 16 en cuatro carriles",
        organization: "Cuatro carriles desde la línea de fondo hasta la línea de tiros libres extendida y luego hasta mitad de cancha. Un balón por jugador.",
        development: "1) Parado, con una pierna adelante: 10 cambios entre las piernas por lado. 2) Caminando: un cambio en cada paso hasta la línea de tiros libres. 3) Trotando: un cambio cada tres botes hasta mitad de cancha. Vuelta trotando por afuera.",
        rules: ["El balón pasa de adelante hacia atrás entre las piernas", "Un solo bote por cambio", "Se pasa de la etapa 1 a la 2 cuando salen 10 seguidos"],
        cues: ["«¡Pierna adelante, balón abajo!»", "«¡Bote fuerte entre los pies!»", "«¡Mirá adelante!»"],
        errors: ["Botar alto y que el balón pegue en la pierna", "Cambiar con la pierna equivocada adelante", "Frenar el paso para hacer el cambio"],
        corrections: ["Flexionar más las rodillas para abrir espacio", "La pierna contraria a la mano que bota va adelante", "Primero caminando lento hasta que el ritmo sale solo"],
        questions: ["¿Qué pierna tiene que estar adelante si botás con la derecha?"],
        variants: ["Cambio doble entre las piernas", "Hacia atrás (de atrás hacia adelante)", "Con un compañero que marca el ritmo con palmas"],
        progressions: ["Puertas de cambios", "Crear espacio con entre las piernas y retroceso"],
        regressions: ["Solo parado", "Sin balón: pasar la mano entre las piernas al caminar"],
        evaluation: ["Cambios seguidos sin error, parado", "Ritmo caminando", "Las dos manos"],
        board: {
            id: "entre-piernas-progresion",
            title: "Entre las piernas: de parado a trotando",
            intro: "Cuatro carriles desde la línea de fondo. Cada jugador tiene su balón; la pizarra dibuja el del 1. Muestra las etapas del recorrido, no la técnica de la mano.",
            spec: T.spec(T.merge({ o1: O("1", 0.8, 1.8), o2: O("2", 0.8, 4.2), o3: O("3", 0.8, 10.8), o4: O("4", 0.8, 13.2) }), [
                { name: "Organización", note: "Cuatro carriles desde la línea de fondo, por fuera de la pintura.", ball: "o1", zones: [T.zone(0.4, 1.0, 5.4, 1.6, "#e5e7eb"), T.zone(0.4, 3.4, 5.4, 1.6, "#e5e7eb"), T.zone(0.4, 10.0, 5.4, 1.6, "#e5e7eb"), T.zone(0.4, 12.4, 5.4, 1.6, "#e5e7eb")] },
                { name: "Etapa 1: parado", note: "Parado con una pierna adelante: 10 cambios entre las piernas por lado." },
                { name: "Etapa 2: caminando", note: "Un cambio entre las piernas en cada paso, hasta la línea de tiros libres extendida.", strokes: [["dribble", "o1", [5.8, 1.8]], ["dribble", "o2", [5.8, 4.2]], ["dribble", "o3", [5.8, 10.8]], ["dribble", "o4", [5.8, 13.2]]] },
                { name: "Etapa 3: trotando", note: "Trotando, un cambio cada tres botes hasta mitad de cancha.", zones: [], strokes: [["dribble", "o1", [13.2, 1.8]], ["dribble", "o2", [13.2, 4.2]], ["dribble", "o3", [13.2, 10.8]], ["dribble", "o4", [13.2, 13.2]]] },
                { name: "Vuelta", note: "Vuelven trotando por afuera, botando con la otra mano.", strokes: [["dribble", "o1", [0.2, 0.6], 0.8], ["dribble", "o4", [0.2, 14.4], -0.8]] }
            ])
        }
    });

    add({
        id: "ej-puertas-cambios",
        name: "Puertas de cambios",
        concepts: ["combos", "crossover", "between-legs", "behind-back"],
        works: ["Crossover", "Entre las piernas", "Detrás de la espalda", "Combinaciones"],
        short: "Un cambio distinto en cada puerta",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [8, 10], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador y ocho conos (cuatro puertas)",
        etapa: "aplicacion", tipo: "analitico", solo: true,
        objective: "Encadenar distintos cambios de mano en movimiento, eligiendo cuál usar según la puerta.",
        secondary: ["Cambio antes de la puerta", "Salida en diagonal", "Mirada arriba"],
        players: "De 1 a 12 en dos filas",
        organization: "Cuatro puertas de conos (1,2 metros de ancho) en zigzag desde la línea de fondo hasta mitad de cancha. Filas en la línea de fondo, un balón por jugador.",
        development: "En cada puerta, un cambio distinto: 1) crossover, 2) entre las piernas, 3) detrás de la espalda, 4) el que elija el jugador. Se pasa por la puerta después del cambio y se sale en diagonal hacia la siguiente. Vuelta por afuera.",
        rules: ["El cambio se hace antes de la puerta", "No se tocan los conos", "La cuarta puerta es libre, pero no se repite el cambio de la tercera"],
        cues: ["«¡Cambio antes, no adentro!»", "«¡Salí en diagonal!»", "«¡Mirá la puerta siguiente!»"],
        errors: ["Hacer el cambio dentro de la puerta", "Frenar antes de cada cambio", "Mirar el balón"],
        corrections: ["Marcar con un cono el lugar del cambio", "Bajar la velocidad sin frenar", "Nombrar en voz alta el cambio antes de hacerlo"],
        questions: ["¿Qué cambio te deja el cuerpo más cerca de la puerta siguiente?"],
        variants: ["Orden de cambios invertido", "Dos cambios por puerta (combinación)", "Contra reloj por parejas"],
        progressions: ["Dos cambios contra el closeout", "Crear espacio con entre las piernas y retroceso"],
        regressions: ["Solo crossover en todas las puertas", "Puertas más anchas"],
        evaluation: ["Puertas sin tocar conos", "Cambios antes de la puerta", "Tiempo del recorrido"],
        board: {
            id: "puertas-cambios",
            title: "Puertas de cambios",
            intro: "Cuatro puertas de conos en zigzag. Cada puerta pide un cambio distinto. La pizarra sigue al primero de la fila.",
            spec: T.spec(T.merge(T.line("o", 3, 0.8, 3.0, -0.6, 0, 1)), [
                { name: "Organización", note: "Fila en la línea de fondo con un balón por jugador. Cuatro puertas en zigzag hasta mitad de cancha.", ball: "o1" },
                { name: "Puerta 1: crossover", note: "Se acerca con la derecha y hace el crossover antes de la puerta.", strokes: [["dribble", "o1", [3.5, 4.2]]] },
                { name: "Puerta 2: entre las piernas", note: "Sale en diagonal con la izquierda y cambia entre las piernas antes de la segunda puerta.", strokes: [["dribble", "o1", [6.5, 2.0]]] },
                { name: "Puerta 3: detrás de la espalda", note: "Sale con la derecha y cambia por detrás de la espalda antes de la tercera.", strokes: [["dribble", "o1", [9.5, 4.2]]] },
                { name: "Puerta 4: cambio libre", note: "Elige el cambio, distinto del anterior.", strokes: [["dribble", "o1", [12.5, 2.0]]] },
                { name: "Vuelta", note: "Vuelve por afuera con la mano débil y sale el siguiente.", strokes: [["dribble", "o1", [0.2, 6.2], -1.4]] }
            ], { cones: T.gates([[3.5, 4.2], [6.5, 2.0], [9.5, 4.2], [12.5, 2.0]], 1.2).map(function (c) { return [c[0], c[1]]; }) })
        }
    });

    add({
        id: "ej-espacio-entre-piernas",
        name: "Crear espacio con entre las piernas y retroceso",
        concepts: ["between-legs", "retreat", "combos"],
        works: ["Drible de retroceso", "Cambio entre las piernas", "Combinaciones"],
        short: "Salir de la presión y atacar",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Ganar espacio contra un defensor encima con dos botes de retroceso, cambiar de mano entre las piernas y atacar.",
        secondary: ["Mirada arriba al retroceder", "Proteger el balón al cambiar", "Atacar con el primer paso"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón arriba, en el centro. Defensor pegado, presionando.",
        development: "El defensor presiona. El atacante retrocede uno o dos botes para ganar espacio, cambia de mano entre las piernas y ataca hacia el aro por el lado contrario. Se juega hasta tiro o pérdida.",
        rules: ["El defensor empieza a menos de un brazo", "El atacante tiene máximo cinco botes", "Si el atacante agarra el balón sin espacio, pierde el turno"],
        cues: ["«¡Atrás para ver!»", "«¡Cambio protegido!»", "«¡Atacá su pie adelantado!»"],
        errors: ["Retroceder de espaldas", "Cambiar de mano todavía pegado al defensor", "Atacar en línea recta hacia el defensor"],
        corrections: ["Retroceder de costado, con el hombro adelante", "Primero el espacio, después el cambio", "Atacar el lado del pie adelantado del defensor"],
        questions: ["¿Cuántos botes atrás necesitás para poder cambiar de mano?"],
        variants: ["Cambio por detrás de la espalda en lugar de entre las piernas", "El defensor puede elegir dónde presionar", "Terminar con pase a un compañero en el ala"],
        progressions: ["1 contra 1 libre desde arriba", "Avance contra la presión en un carril"],
        regressions: ["Defensor que solo acompaña", "Sin el cambio: retroceso y ataque con la misma mano"],
        evaluation: ["Ataques que terminan en tiro", "Retrocesos con la mirada arriba", "Pérdidas por ronda"],
        board: {
            id: "espacio-entre-piernas",
            title: "Crear espacio con entre las piernas y retroceso",
            intro: "Atacante arriba en el centro con el defensor encima. La pizarra muestra la secuencia: retroceso, cambio y ataque.",
            spec: T.spec({ o1: O("1", 8.6, 7.5), x1: D("1", 7.6, 7.5) }, [
                { name: "Organización", note: "Atacante con balón arriba; defensor pegado, a menos de un brazo.", ball: "o1" },
                { name: "El defensor presiona", note: "El defensor se acerca todavía más y busca el balón.", strokes: [["move", "x1", [8.0, 7.6]]] },
                { name: "Dos botes de retroceso", note: "El atacante retrocede de costado, con la mirada arriba, hasta ganar un paso de distancia.", strokes: [["dribble", "o1", [9.9, 8.1]], ["move", "x1", [8.8, 7.9]]] },
                { name: "Entre las piernas", note: "Con el espacio ganado, cambia de mano entre las piernas.", strokes: [["dribble", "o1", [9.7, 7.3]]] },
                { name: "Ataque", note: "Ataca con un primer paso largo por el lado contrario al que venía.", strokes: [["dribble", "o1", [3.6, 6.0], 0.4], ["move", "x1", [4.8, 6.8]]] },
                { name: "Finalización", note: "Termina en el aro o, si llega la ayuda, la lee.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-detras-espalda-carrera",
        name: "Detrás de la espalda en carrera, a la palmada",
        concepts: ["behind-back"],
        works: ["Cambio por detrás de la espalda", "Reacción", "Drible de avance"],
        short: "Cambio por detrás sin perder velocidad",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 16, minutes: [6, 8], hoops: 0,
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "desarrollo", tipo: "global",
        objective: "Cambiar de mano por detrás de la espalda en carrera, sin frenar, cuando el entrenador da la señal.",
        secondary: ["Proteger el balón con el cuerpo", "Cambiar de dirección después del cambio", "Las dos manos"],
        players: "De 2 a 16 en dos filas",
        organization: "Dos filas en la línea de fondo, una en cada costado de la pintura, con un balón por jugador. El entrenador en una banda.",
        development: "Los primeros de cada fila avanzan trotando hacia mitad de cancha. A cada palmada del entrenador, cambian de mano por detrás de la espalda y se desvían un paso hacia el otro lado. Vuelven por afuera.",
        rules: ["El cambio es solo a la palmada", "No se frena para cambiar", "Después del cambio, el desvío es hacia el lado de la mano nueva"],
        cues: ["«¡Balón atrás de la cadera!»", "«¡No frenes!»", "«¡Mano nueva, lado nuevo!»"],
        errors: ["Llevar el balón por la espalda alta", "Frenar para hacer el cambio", "Que el balón quede atrás y haya que esperarlo"],
        corrections: ["El brazo empuja el balón desde la cadera hacia adelante", "Trotar más lento al principio pero sin frenar", "Empujar el balón hacia adelante del otro lado"],
        questions: ["¿Para qué sirve este cambio si tenés un defensor justo adelante?"],
        variants: ["Señal visual", "Dos cambios seguidos a la palmada doble", "Terminar con bandeja"],
        progressions: ["Detrás de la espalda para esquivar al que corta el camino", "Puertas de cambios"],
        regressions: ["Caminando", "Parado: pasar el balón por detrás sin botarlo"],
        evaluation: ["Cambios sin frenar", "Balón controlado después del cambio", "Las dos manos"],
        board: {
            id: "detras-espalda-carrera",
            title: "Detrás de la espalda en carrera",
            intro: "Dos filas desde la línea de fondo; el entrenador en la banda da las palmadas. Cada jugador tiene su balón (la pizarra dibuja el del 1).",
            spec: T.spec(T.merge({ o1: O("1", 1.3, 3.6), o2: O("2", 1.3, 11.4), o3: O("3", 0.45, 3.6), o4: O("4", 0.45, 11.4), e: T.coach(7.0, -0.2) }), [
                { name: "Organización", note: "Dos filas a los costados de la pintura, cada uno con su balón. El entrenador en la banda.", ball: "o1" },
                { name: "Trote con la derecha", note: "Los primeros avanzan trotando.", strokes: [["dribble", "o1", [4.2, 3.6]], ["dribble", "o2", [4.2, 11.4]]] },
                { name: "Palmada: detrás de la espalda", note: "A la palmada, cambian por detrás de la espalda y se desvían un paso hacia el lado de la mano nueva.", texts: [{ x: 6.0, y: 2.2, text: "¡palmada!", size: "s", color: "#f97316" }], strokes: [["dribble", "o1", [7.2, 4.6]], ["dribble", "o2", [7.2, 10.4]]] },
                { name: "Otra palmada", note: "Nuevo cambio por detrás, ahora hacia el otro lado.", strokes: [["dribble", "o1", [10.2, 3.4]], ["dribble", "o2", [10.2, 11.6]]] },
                { name: "Hasta mitad de cancha y vuelta", note: "Llegan a mitad de cancha y vuelven por afuera con la otra mano.", texts: [], strokes: [["dribble", "o1", [13.2, 3.8]], ["dribble", "o2", [13.2, 11.2]]] }
            ])
        }
    });

    add({
        id: "ej-esquivar-corte",
        name: "Detrás de la espalda para esquivar al que corta el camino",
        concepts: ["behind-back", "escape"],
        works: ["Cambio por detrás de la espalda", "Drible de escape", "Lectura del defensor"],
        short: "Cambiar de dirección sin exponer el balón",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "problema", opposition: true,
        objective: "Esquivar al defensor que sale a cortar el camino con un cambio por detrás de la espalda, sin dejar el balón expuesto.",
        secondary: ["Leer desde dónde llega el defensor", "Mantener la velocidad", "Continuar hacia el aro o pasar"],
        players: "Parejas por turnos",
        organization: "Atacante con balón en mitad de cancha junto a la banda derecha. Defensor en el centro de la cancha, a la altura de la línea de tiros libres extendida.",
        development: "El atacante avanza por la banda. El defensor sale a cortarle el camino. El atacante cambia por detrás de la espalda hacia adentro y sigue hacia el aro. Si el defensor se queda adentro, el atacante sigue por la banda.",
        rules: ["El defensor elige cuándo salir", "Máximo seis botes", "Se juega hasta tiro o pérdida"],
        cues: ["«¡Mirá quién viene!»", "«¡Cambio cuando te corta, no antes!»", "«¡Seguí rápido!»"],
        errors: ["Cambiar por delante del defensor", "Frenar al ver al defensor", "Cambiar demasiado temprano y dejarle tiempo para corregir"],
        corrections: ["El cambio por detrás deja el cuerpo entre el defensor y el balón", "Mantener el ritmo hasta el cambio", "Cambiar cuando el defensor ya se comprometió hacia la banda"],
        questions: ["¿Por qué detrás de la espalda y no un crossover en esta situación?"],
        variants: ["El defensor llega desde atrás", "Reverso en lugar de detrás de la espalda", "Con un compañero en el ala para pasar si llega la ayuda"],
        progressions: ["Reverso de escape contra el que cierra", "2 contra 1 en transición"],
        regressions: ["Defensor que sale siempre al mismo lugar", "Caminando"],
        evaluation: ["Escapes sin pérdida", "Momento del cambio", "Continuidad hacia el aro"],
        board: {
            id: "esquivar-corte",
            title: "Detrás de la espalda para esquivar al que corta el camino",
            intro: "El atacante avanza por la banda derecha y el defensor sale desde el centro a cortarle el camino.",
            spec: T.spec({ o1: O("1", 12.6, 2.2), x1: D("1", 6.4, 6.4) }, [
                { name: "Organización", note: "Atacante con balón en mitad de cancha junto a la banda. Defensor en el centro.", ball: "o1" },
                { name: "Avance por la banda", note: "El atacante avanza rápido. El defensor sale a cortarle el camino.", strokes: [["dribble", "o1", [9.4, 2.2]], ["move", "x1", [7.6, 3.4]]] },
                { name: "El defensor se compromete", note: "El defensor llega a la banda: el camino recto está cerrado.", strokes: [["dribble", "o1", [8.6, 2.2]], ["move", "x1", [7.4, 2.4]]] },
                { name: "Detrás de la espalda hacia adentro", note: "Cambio por detrás de la espalda: el cuerpo queda entre el defensor y el balón.", strokes: [["dribble", "o1", [7.6, 4.4], 0.4], ["move", "x1", [7.2, 3.0]]] },
                { name: "Hacia el aro", note: "Sigue hacia el aro antes de que el defensor recupere.", strokes: [["dribble", "o1", [3.0, 5.8]], ["move", "x1", [4.4, 4.6]]] },
                { name: "Finalización", note: "Bandeja o, si llega una ayuda, pase.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-reverso-conos",
        name: "Reverso alrededor del cono",
        concepts: ["spin"],
        works: ["Reverso con dribbling", "Protección", "Bandeja"],
        short: "Girar protegido y salir con la otra mano",
        cats: ["U13", "U15", "U17", "U19"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador y tres conos",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Hacer el reverso con el balón cerca del cuerpo, girando sobre el pie adelantado y saliendo con la otra mano.",
        secondary: ["Pie de pivote firme", "Balón pegado a la cadera en el giro", "Mirada al aro al terminar el giro"],
        players: "De 1 a 12 en una o dos filas",
        organization: "Fila en mitad de cancha. Tres conos en línea hacia el aro, separados unos 3 metros. Cada cono es un defensor.",
        development: "El jugador llega al cono, apoya el pie adelantado, gira de espaldas al cono llevando el balón pegado a la cadera y sale con la otra mano. Alterna el lado en cada cono y termina con bandeja.",
        rules: ["El giro es de espaldas al cono", "El balón no se separa de la cadera durante el giro", "Bandeja al final"],
        cues: ["«¡Pie firme!»", "«¡Balón pegado!»", "«¡Mirá el aro al salir!»"],
        errors: ["Girar lejos del cono", "Llevar el balón separado del cuerpo", "Salir con la misma mano"],
        corrections: ["Apoyar el pie cerca del cono, como si fuera la cadera del defensor", "Tirar el balón hacia la cadera con la mano que bota", "Cambiar de mano al terminar el giro"],
        questions: ["¿Qué parte de tu cuerpo protege el balón durante el giro?"],
        variants: ["Reverso de ida y vuelta (doble reverso)", "Sin conos, con un compañero que pone las manos", "Reverso y tiro en suspensión"],
        progressions: ["Reverso de escape contra el que cierra", "Reverso para finalizar desde la línea de fondo"],
        regressions: ["Sin balón: solo el giro de pies", "Caminando"],
        evaluation: ["Giros con el balón controlado", "Salida con la otra mano", "Bandejas convertidas"],
        board: {
            id: "reverso-conos",
            title: "Reverso alrededor del cono",
            intro: "Tres conos en línea hacia el aro. En cada uno, reverso hacia un lado distinto. Muestra el recorrido; el giro de pies se explica en la ficha del concepto.",
            spec: T.spec(T.merge(T.line("o", 3, 13.2, 7.5, 0.0, 0.9, 1)), [
                { name: "Organización", note: "Fila en mitad de cancha, un balón por jugador. Tres conos en línea hacia el aro.", ball: "o1" },
                { name: "Llegada al primer cono", note: "Llega con la derecha, por el lado derecho del cono.", strokes: [["dribble", "o1", [11.1, 7.0]]] },
                { name: "Reverso", note: "Apoya el pie adelantado junto al cono, gira de espaldas y sale con la izquierda por el otro lado.", strokes: [["dribble", "o1", [9.6, 8.1], 0.9]] },
                { name: "Segundo cono, hacia el otro lado", note: "Llega con la izquierda y gira hacia el otro lado.", strokes: [["dribble", "o1", [8.1, 8.0]]] },
                { name: "Reverso a la derecha", note: "Mismo gesto, ahora saliendo con la derecha.", strokes: [["dribble", "o1", [6.6, 7.0], -0.9]] },
                { name: "Tercer cono y salida", note: "Último reverso y ataque al aro.", strokes: [["dribble", "o1", [3.0, 8.4], 0.9]] },
                { name: "Bandeja", note: "Termina con la mano izquierda.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: T.coneLine(10.5, 7.5, 4.5, 7.5, 3) })
        }
    });

    add({
        id: "ej-reverso-escape",
        name: "Reverso de escape contra el que cierra",
        concepts: ["spin", "escape", "drible-proteccion"],
        works: ["Reverso con dribbling", "Drible de escape", "Protección"],
        short: "Escapar del defensor que se planta",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], optional: ["Escudo de contacto"], materialsText: "Un balón por pareja; escudo de contacto opcional para el defensor",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Salir con un reverso del defensor que se planta en el camino, sin perder el balón ni la dirección.",
        secondary: ["Contacto controlado con el hombro", "Balón protegido en el giro", "Continuar hacia el objetivo"],
        players: "Parejas por turnos",
        organization: "Atacante con balón en la mitad derecha de la cancha, cerca de mitad de cancha. Defensor a unos 4 metros, más adentro, que sale a plantarse en el camino (con escudo si hay).",
        development: "El atacante avanza hacia el aro. El defensor se planta en el camino. El atacante hace contacto con el hombro, gira en reverso alejándose del defensor y sigue hacia el aro. Al principio el defensor es pasivo; después intenta tocar el balón durante el giro.",
        rules: ["El defensor no puede agarrar", "El atacante no puede empujar con el brazo libre", "Se juega hasta tiro o pérdida"],
        cues: ["«¡Hombro, pie y giro!»", "«¡Balón del lado lejos!»", "«¡Seguí hacia el aro!»"],
        errors: ["Girar sin contacto, lejos del defensor", "Abrir el balón en el giro", "Salir del giro de espaldas al aro"],
        corrections: ["El reverso se hace pegado al defensor", "El balón pasa cerca de la cadera, del lado contrario al defensor", "Terminar el giro mirando el aro"],
        questions: ["¿Qué pasa si hacés el reverso lejos del defensor?"],
        variants: ["Defensor que intenta robar durante el giro", "Reverso hacia el centro o hacia la banda según dónde quede libre", "Con un compañero para pasar después del giro"],
        progressions: ["Reverso para finalizar desde la línea de fondo"],
        regressions: ["Defensor quieto con escudo", "Sin balón: solo el contacto y el giro"],
        evaluation: ["Escapes con el balón controlado", "Contacto antes del giro", "Dirección después del giro"],
        board: {
            id: "reverso-escape",
            title: "Reverso de escape contra el que cierra",
            intro: "El defensor sale a plantarse en el camino del atacante. El reverso se hace pegado al defensor, alejando el balón.",
            spec: T.spec({ o1: O("1", 12.0, 4.2), x1: D("1", 8.4, 6.4) }, [
                { name: "Organización", note: "Atacante con balón cerca de mitad de cancha, a la derecha. Defensor más adentro.", ball: "o1" },
                { name: "Avance y el defensor se planta", note: "El atacante avanza; el defensor sale y se planta en su camino.", strokes: [["dribble", "o1", [9.8, 4.4]], ["move", "x1", [8.6, 4.6]]] },
                { name: "Contacto", note: "Contacto con el hombro, el balón del lado lejos del defensor.", strokes: [["dribble", "o1", [9.3, 4.4]]] },
                { name: "Reverso", note: "Gira de espaldas al defensor sobre el pie adelantado y sale por su costado con la otra mano.", strokes: [["dribble", "o1", [7.9, 3.2], -0.9], ["move", "x1", [8.6, 4.2]]] },
                { name: "Sigue hacia el aro", note: "Acelera hacia el aro antes de que el defensor recupere.", strokes: [["dribble", "o1", [3.0, 5.2]], ["move", "x1", [5.6, 5.2]]] },
                { name: "Finalización", note: "Bandeja con la mano lejos del defensor.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-reverso-finalizar",
        name: "Reverso para finalizar desde la línea de fondo",
        concepts: ["spin", "drible-avance"],
        works: ["Reverso con dribbling", "Bandeja", "Lectura del defensor"],
        short: "Reverso cuando la línea de fondo se cierra",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "transferencia", tipo: "situacion-real", opposition: true, block: "juego",
        objective: "Atacar por la línea de fondo y, si el defensor cierra el camino, volver al centro con un reverso para terminar en el aro.",
        secondary: ["Leer si el camino está cerrado", "Terminar con la mano correcta", "No cometer falta en ataque"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón en el ala derecha. Defensor entre el atacante y el aro, más cerca de la pintura.",
        development: "El atacante ataca por la línea de fondo. Si el defensor le cierra el camino, hace un reverso hacia el centro y termina con bandeja. Si el defensor no cierra, sigue por la línea de fondo. Cambian roles.",
        rules: ["El defensor decide si cierra o no", "Máximo tres botes", "Falta en ataque si empuja con el brazo libre"],
        cues: ["«¡Si se cierra, girá!»", "«¡Pie de afuera firme!»", "«¡Terminá lejos del defensor!»"],
        errors: ["Girar aunque el camino esté libre", "Girar hacia el defensor", "Terminar con la mano cercana al defensor"],
        corrections: ["Mirar si el defensor llegó a la línea de fondo antes de decidir", "El giro va hacia el lado contrario de donde está el defensor", "Después del giro, mano izquierda en este lado"],
        questions: ["¿Cómo te das cuenta de que el camino por la línea de fondo está cerrado?"],
        variants: ["Desde el ala izquierda", "Con una ayuda que llega desde el lado débil", "Reverso y pase al compañero que corta"],
        progressions: ["1 contra 1 libre desde el ala"],
        regressions: ["Defensor que siempre cierra", "Sin defensor: reverso ante un cono en la línea de fondo"],
        evaluation: ["Decisiones correctas (girar o seguir)", "Bandejas convertidas después del giro", "Faltas en ataque"],
        board: {
            id: "reverso-finalizar",
            title: "Reverso para finalizar desde la línea de fondo",
            intro: "Ataque por la línea de fondo desde el ala derecha. La pizarra muestra la lectura en la que el defensor cierra el camino.",
            spec: T.spec({ o1: O("1", 6.4, 1.8), x1: D("1", 5.0, 2.8) }, [
                { name: "Organización", note: "Atacante con balón en el ala derecha. Defensor entre el atacante y el aro.", ball: "o1" },
                { name: "Ataque por la línea de fondo", note: "El atacante sale hacia la línea de fondo. El defensor corre a cerrarle el camino.", strokes: [["dribble", "o1", [3.6, 1.2], -0.3], ["move", "x1", [2.6, 1.7]]] },
                { name: "Reverso hacia el centro", note: "Con el camino cerrado, apoya el pie de afuera y gira hacia el centro, alejándose del defensor.", strokes: [["dribble", "o1", [2.6, 3.8], 0.8], ["move", "x1", [2.4, 2.4]]] },
                { name: "Bandeja", note: "Termina con la mano izquierda, lejos del defensor que quedó del lado de la línea de fondo.", strokes: [["shot", "o1", HOOP]] },
                { name: "Cambio de roles", note: "El atacante pasa a defender; el defensor toma el balón y va al ala.", ball: "x1", strokes: [["move", "x1", [6.4, 1.8], 0.6], ["move", "o1", [5.0, 2.8]]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Creación de ventajas: in & out, shamgod y combinaciones
    // ------------------------------------------------------------------
    add({
        id: "ej-in-out-banda",
        name: "In & out a lo largo de la banda",
        concepts: ["in-out"],
        works: ["In & out", "Cambio de ritmo"],
        short: "Amagar el cambio sin cambiar de mano",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador y cuatro conos por fila",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Amagar un cambio de mano llevando el balón hacia adentro y volver hacia afuera con la misma mano, acelerando.",
        secondary: ["Movimiento de hombros y cabeza en el amague", "Muñeca encima del balón", "Aceleración después del amague"],
        players: "De 1 a 12 en dos filas",
        organization: "Filas en la línea de fondo, junto a cada banda. Cuatro conos por fila hacia mitad de cancha, separados unos 3 metros. Cada cono es un defensor.",
        development: "El jugador bota hacia el cono con la mano de afuera. Antes del cono lleva el balón hacia adentro con hombros y cabeza (como un crossover), vuelve hacia afuera con la misma mano y acelera pasando el cono. Repite en cada cono. Vuelta por el centro con la otra mano.",
        rules: ["El balón no cambia de mano", "El amague se hace antes del cono", "Después del amague, dos botes rápidos"],
        cues: ["«¡Vendé el cambio con los hombros!»", "«¡Mano encima del balón!»", "«¡Afuera y rápido!»"],
        errors: ["Amagar solo con la mano y no con el cuerpo", "Llevar la mano por debajo del balón (dobles)", "No acelerar después del amague"],
        corrections: ["Que el paso y los hombros vayan hacia adentro", "La muñeca queda arriba y de costado del balón", "Exagerar la salida con dos botes largos"],
        questions: ["¿Qué tiene que ver el defensor para creer que vas a cambiar de mano?"],
        variants: ["In & out y crossover (dos amagues y un cambio real)", "Con mano débil por la otra banda", "Con un compañero como defensor pasivo en el último cono"],
        progressions: ["1 contra 1 desde el ala con in & out", "1 contra 1 en carril: solo cambios de ritmo"],
        regressions: ["Caminando", "Parado: in & out en el lugar"],
        evaluation: ["Amagues con el cuerpo, no solo con la mano", "Aceleración después del amague", "Sin dobles"],
        board: {
            id: "in-out-banda",
            title: "In & out a lo largo de la banda",
            intro: "Fila junto a una banda y cuatro conos hacia mitad de cancha. En cada cono, amague hacia adentro y salida hacia afuera con la misma mano.",
            spec: T.spec(T.merge(T.line("o", 3, 0.8, 1.6, -0.6, 0, 1)), [
                { name: "Organización", note: "Fila en la línea de fondo junto a la banda. Cuatro conos hacia mitad de cancha.", ball: "o1" },
                { name: "Hacia el primer cono", note: "Bota con la mano de afuera (en esta banda, la izquierda) hacia el cono.", strokes: [["dribble", "o1", [3.0, 1.8]]] },
                { name: "In: amague hacia adentro", note: "Antes del cono, lleva el balón y los hombros hacia adentro, como si fuera a cambiar de mano.", strokes: [["dribble", "o1", [3.4, 2.7]]] },
                { name: "Out: afuera y acelera", note: "Vuelve hacia afuera con la misma mano y pasa el cono acelerando.", strokes: [["dribble", "o1", [6.0, 1.4], -0.3]] },
                { name: "Segundo cono", note: "Repite: amague adentro, salida afuera.", strokes: [["dribble", "o1", [6.4, 2.7]]] },
                { name: "Salida y resto del recorrido", note: "Sale acelerando y repite en los conos tres y cuatro.", strokes: [["dribble", "o1", [13.0, 1.6], -0.3]] },
                { name: "Vuelta", note: "Vuelve por el centro con la otra mano y sale el siguiente.", strokes: [["dribble", "o1", [0.4, 4.4], 1.0]] }
            ], { cones: T.coneLine(4.2, 2.1, 13.2, 2.1, 4) })
        }
    });

    add({
        id: "ej-in-out-ala",
        name: "1 contra 1 desde el ala con in & out",
        concepts: ["in-out", "drible-avance"],
        works: ["In & out", "Ataque al closeout", "Bandeja"],
        short: "Mover al defensor y atacar la línea de fondo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true, block: "juego",
        objective: "Mover al defensor con el in & out hacia el centro y atacar por la línea de fondo cuando cambia el peso.",
        secondary: ["Leer el peso del defensor", "Primer paso largo", "Terminar lejos del defensor"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón en el ala derecha. Defensor debajo del aro, que sale a defender cuando el entrenador da la señal.",
        development: "El defensor sale hacia el atacante. El atacante hace el in & out hacia el centro: si el defensor se mueve hacia el centro, ataca por la línea de fondo; si no se mueve, sigue hacia el centro. Se juega hasta tiro o pérdida.",
        rules: ["Máximo tres botes", "El defensor tiene que llegar a un brazo antes de que empiece el 1c1", "Rotan en cada intento"],
        cues: ["«¡Hacelo mover!»", "«¡Mirá sus pies!»", "«¡Primer paso largo!»"],
        errors: ["Hacer el amague demasiado lejos del defensor", "Atacar por el mismo lado aunque el defensor no se movió", "Amague sin cuerpo"],
        corrections: ["A un brazo del defensor", "Elegir el lado según hacia dónde movió el peso", "Hombros y cabeza en el amague"],
        questions: ["¿Cómo sabés que el defensor se creyó el in & out?"],
        variants: ["Desde el ala izquierda", "Desde la esquina", "Con una ayuda que llega desde el poste bajo"],
        progressions: ["1 contra 1 libre desde el ala", "2 contra 2 con ayuda"],
        regressions: ["Defensor que siempre se mueve hacia el centro", "Sin defensor: in & out ante un cono y bandeja"],
        evaluation: ["Decisiones correctas según el defensor", "Tiros cerca del aro", "Pérdidas"],
        board: {
            id: "in-out-ala",
            title: "1 contra 1 desde el ala con in & out",
            intro: "El defensor sale desde el aro hacia el atacante en el ala derecha. La pizarra muestra la lectura en la que el defensor se mueve hacia el centro.",
            spec: T.spec({ o1: O("1", 6.0, 2.2), x1: D("1", 2.4, 5.4) }, [
                { name: "Organización", note: "Atacante con balón en el ala derecha. Defensor debajo del aro.", ball: "o1" },
                { name: "El defensor llega", note: "El defensor sale y llega a un brazo, con pasos cortos al final.", strokes: [["move", "x1", [5.1, 2.9]]] },
                { name: "In: amague hacia el centro", note: "El atacante lleva el balón y los hombros hacia el centro. El defensor se mueve hacia ese lado.", strokes: [["dribble", "o1", [5.8, 3.2]], ["move", "x1", [4.9, 3.7]]] },
                { name: "Out: ataque por la línea de fondo", note: "Vuelve hacia afuera con la misma mano y ataca la línea de fondo con un primer paso largo.", strokes: [["dribble", "o1", [2.8, 2.6], -0.4], ["move", "x1", [3.6, 3.6]]] },
                { name: "Finalización", note: "Bandeja con la derecha, lejos del defensor.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-shamgod-pasos",
        name: "Shamgod paso a paso con un cono",
        concepts: ["shamgod"],
        works: ["Shamgod", "Coordinación de pies y manos"],
        short: "Aprender el empuje y la recogida",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [6, 10], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón y un cono por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Aprender la secuencia del shamgod: empujar el balón hacia adelante y afuera con una mano, dar un paso cruzado y recogerlo con la otra hacia el lado contrario.",
        secondary: ["Paso largo cruzado", "Recogida sin llevar el balón", "Salida protegida"],
        players: "De 1 a 12, cada uno con su cono",
        organization: "Cada jugador con un balón y un cono a dos metros, que hace de defensor. Todos de frente a su cono.",
        development: "1) Sin moverse: empujar el balón hacia adelante y afuera con la derecha y recogerlo con la izquierda. 2) Agregar el paso largo cruzado con el pie izquierdo. 3) Atacar el cono con dos botes y hacer la secuencia completa. 4) Hacia el otro lado.",
        rules: ["El balón se empuja hacia adelante, no hacia el costado", "La mano que recoge va por encima y al costado del balón", "Se pasa de etapa con 5 seguidos sin perder el balón"],
        cues: ["«¡Empujá lejos!»", "«¡Paso largo!»", "«¡Recogé y salí!»"],
        errors: ["Empujar el balón demasiado cerca", "Recoger con la mano por debajo del balón (dobles)", "Quedarse quieto después de recoger"],
        corrections: ["El balón va adelante, donde estaría el pie del defensor", "La muñeca queda arriba al recoger", "Dos botes rápidos después de recoger"],
        questions: ["¿Por qué el defensor sale hacia el balón cuando lo empujás?"],
        variants: ["Hacia el lado izquierdo", "Con la mirada arriba todo el tiempo", "Desde el bote en movimiento"],
        progressions: ["Crossover y shamgod contra conos", "Shamgod contra el defensor que salta al balón"],
        regressions: ["Solo el movimiento de manos, sin paso", "Con dos manos al recoger"],
        evaluation: ["Secuencias completas sin perder el balón", "Sin dobles", "Las dos direcciones"],
        board: {
            id: "shamgod-pasos",
            title: "Shamgod paso a paso con un cono",
            intro: "Un jugador y su cono (el defensor). La pizarra muestra hacia dónde va el balón y el jugador en cada momento; la posición de las manos se explica en el texto.",
            spec: T.spec({ o1: O("1", 10.2, 7.5) }, [
                { name: "Organización", note: "Jugador con balón y un cono a unos dos metros, como defensor.", ball: "o1" },
                { name: "Ataca el cono", note: "Dos botes con la derecha hacia el cono.", strokes: [["dribble", "o1", [9.3, 7.0]]] },
                { name: "Empuja el balón adelante y afuera", note: "Con la derecha empuja el balón hacia adelante, donde estaría el pie del defensor.", ball: [8.6, 6.4] },
                { name: "Paso largo cruzado", note: "Da un paso largo con el pie izquierdo hacia el lado contrario.", strokes: [["move", "o1", [8.9, 8.2]]] },
                { name: "Recoge con la otra mano", note: "Con la izquierda, por encima y al costado del balón, lo trae hacia su nuevo lado.", ball: "o1" },
                { name: "Salida", note: "Sale con dos botes rápidos con la izquierda, dejando el cono atrás.", strokes: [["dribble", "o1", [6.6, 9.2]]] }
            ], { cones: [[8.2, 7.5]] })
        }
    });

    add({
        id: "ej-shamgod-conos",
        name: "Crossover y shamgod contra conos",
        concepts: ["shamgod", "combos", "crossover"],
        works: ["Shamgod", "Crossover", "Combinaciones", "Bandeja"],
        short: "Encadenar dos recursos y terminar",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [6, 10],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador y dos conos",
        etapa: "aplicacion", tipo: "analitico",
        objective: "Encadenar un crossover y un shamgod en movimiento y terminar en el aro.",
        secondary: ["Ritmo entre los dos recursos", "Mirada arriba", "Finalización con la mano izquierda"],
        players: "De 1 a 12 en una fila",
        organization: "Fila arriba del arco. Un cono a unos 6 metros del aro y otro en la línea de tiros libres.",
        development: "El jugador hace un crossover en el primer cono, sale con la izquierda, ataca el segundo cono y hace el shamgod. Sale hacia la izquierda y termina con bandeja.",
        rules: ["Los dos recursos antes de cada cono", "Sin dobles en la recogida", "Bandeja con la mano izquierda"],
        cues: ["«¡Crossover bajo!»", "«¡Empujá y recogé!»", "«¡Terminá arriba!»"],
        errors: ["Frenar entre los dos recursos", "Shamgod demasiado lejos del cono", "Perder la mirada del aro"],
        corrections: ["Mantener el ritmo de los botes entre los conos", "El empuje va donde estaría el pie del defensor", "Levantar la vista apenas recoge"],
        questions: ["¿Cuándo el shamgod sirve más que un segundo crossover?"],
        variants: ["Hesitation y shamgod", "Desde el otro lado", "Terminar con tiro en suspensión"],
        progressions: ["Shamgod contra el defensor que salta al balón"],
        regressions: ["Un solo cono con shamgod", "Caminando"],
        evaluation: ["Secuencias sin pérdidas", "Bandejas convertidas", "Ritmo entre recursos"],
        board: {
            id: "shamgod-conos",
            title: "Crossover y shamgod contra conos",
            intro: "Dos conos en línea hacia el aro: crossover en el primero y shamgod en el segundo.",
            spec: T.spec(T.merge(T.line("o", 3, 11.6, 6.4, 0.7, 0, 1)), [
                { name: "Organización", note: "Fila arriba del arco, un balón por jugador. Dos conos hacia el aro.", ball: "o1" },
                { name: "Crossover en el primer cono", note: "Ataca el cono con la derecha y hace el crossover antes de llegar.", strokes: [["dribble", "o1", [9.4, 6.6]]] },
                { name: "Salida con la izquierda", note: "Sale con la izquierda hacia el segundo cono.", strokes: [["dribble", "o1", [7.0, 8.0]]] },
                { name: "Shamgod: empuje", note: "Empuja el balón adelante con la izquierda, hacia el pie del cono.", ball: [6.3, 8.4] },
                { name: "Shamgod: paso y recogida", note: "Paso largo cruzado y recoge con la derecha.", strokes: [["move", "o1", [6.5, 6.8]]], ball: "o1" },
                { name: "Ataque y bandeja", note: "Ataca el aro y termina con bandeja.", strokes: [["dribble", "o1", [2.8, 5.8]]] },
                { name: "Finalización", note: "Bandeja con la derecha por este lado.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[8.8, 7.0], [5.8, 7.5]] })
        }
    });

    add({
        id: "ej-shamgod-defensor",
        name: "Shamgod contra el defensor que salta al balón",
        concepts: ["shamgod"],
        works: ["Shamgod", "Lectura del defensor"],
        short: "Usar el shamgod cuando el defensor busca el robo",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Usar el shamgod cuando el defensor se lanza al balón, para dejarlo atrás y atacar el espacio.",
        secondary: ["Ofrecer el balón como cebo", "Recogida protegida", "Atacar el espacio que deja el defensor"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón arriba, a la derecha. Defensor delante, con la consigna de intentar robar cuando el balón se separa del cuerpo.",
        development: "El atacante ataca hacia la derecha y empuja el balón como cebo. Si el defensor se lanza al balón, completa el shamgod hacia la izquierda y ataca. Si el defensor no se lanza, sigue con la derecha. Se juega hasta tiro o pérdida.",
        rules: ["Al principio el defensor siempre intenta el robo", "Después decide libremente", "Máximo cuatro botes"],
        cues: ["«¡Mostrale el balón!»", "«¡Si salta, recogé!»", "«¡Atacá el espacio!»"],
        errors: ["Hacer el shamgod aunque el defensor no se movió", "Empujar el balón al alcance del defensor", "Recoger lento"],
        corrections: ["Mirar la mano del defensor: si se estira, recoger", "El empuje va adelante del defensor, no hacia él", "Paso largo y recogida en el mismo tiempo"],
        questions: ["¿Qué señal del defensor te dice que es el momento de recoger?"],
        variants: ["Hacia el lado izquierdo", "Con una ayuda que llega desde el lado débil", "Terminar con pase a un compañero si llega la ayuda"],
        progressions: ["1 contra 1 libre desde arriba"],
        regressions: ["Defensor que solo estira la mano", "Shamgod contra cono"],
        evaluation: ["Decisiones correctas (shamgod o seguir)", "Pérdidas", "Ataques que terminan en tiro"],
        board: {
            id: "shamgod-defensor",
            title: "Shamgod contra el defensor que salta al balón",
            intro: "El atacante ofrece el balón y el defensor se lanza a robarlo. La pizarra muestra esa lectura.",
            spec: T.spec({ o1: O("1", 9.6, 6.2), x1: D("1", 7.8, 6.6) }, [
                { name: "Organización", note: "Atacante con balón arriba a la derecha. Defensor delante.", ball: "o1" },
                { name: "Ataque hacia la derecha", note: "Ataca hacia la derecha; el defensor lo acompaña.", strokes: [["dribble", "o1", [8.7, 5.4]], ["move", "x1", [7.6, 5.7]]] },
                { name: "Empuje del balón: el defensor salta", note: "Empuja el balón adelante y afuera. El defensor se lanza al balón.", ball: [8.0, 4.8], strokes: [["move", "x1", [7.6, 5.0]]] },
                { name: "Paso cruzado y recogida", note: "Paso largo hacia la izquierda y recoge con la otra mano, lejos del defensor.", strokes: [["move", "o1", [8.3, 7.0]]], ball: "o1" },
                { name: "Ataque al espacio", note: "Ataca el espacio que dejó el defensor.", strokes: [["dribble", "o1", [3.0, 8.8], 0.3], ["move", "x1", [5.4, 6.8]]] },
                { name: "Finalización", note: "Bandeja con la izquierda.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-combos-closeout",
        name: "Dos cambios contra el closeout",
        concepts: ["combos", "crossover", "between-legs"],
        works: ["Combinaciones", "Crossover", "Entre las piernas", "Ataque al closeout"],
        short: "Combinar cambios para desequilibrar",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "restricciones", opposition: true, block: "juego",
        objective: "Combinar dos cambios de mano para desequilibrar al defensor que llega y atacar por el lado que queda libre.",
        secondary: ["Leer el peso del defensor después de cada cambio", "Ritmo entre los cambios", "Primer paso al aro"],
        players: "Parejas por turnos en un aro",
        organization: "Defensor debajo del aro con el balón. Atacante arriba, un poco a la izquierda.",
        development: "El defensor pasa al atacante y hace el closeout. El atacante tiene que usar dos cambios seguidos (por ejemplo, entre las piernas y crossover) y atacar por el lado que el defensor deja libre. Se juega hasta tiro o pérdida. Rotan.",
        rules: ["Obligatorio combinar dos cambios antes de atacar", "Máximo cinco botes", "Si el defensor toca el balón, gana la ronda"],
        cues: ["«¡Uno, dos y afuera!»", "«¡Mirá hacia dónde va su peso!»", "«¡Cambios bajos!»"],
        errors: ["Hacer los dos cambios lejos del defensor", "Cambios altos y lentos", "Atacar siempre hacia el mismo lado"],
        corrections: ["Combinar cuando el defensor está a un brazo", "Botes bajos y rápidos en los cambios", "Atacar el lado contrario al pie adelantado"],
        questions: ["¿Qué cambio dejó al defensor más desequilibrado?"],
        variants: ["Combinación libre", "Tres cambios", "El defensor puede elegir cerrar largo o corto"],
        progressions: ["1 contra 1 libre desde arriba", "2 contra 2 con ayuda"],
        regressions: ["Defensor pasivo", "Un solo cambio"],
        evaluation: ["Ataques que superan al defensor", "Ritmo de la combinación", "Pérdidas"],
        board: {
            id: "combos-closeout",
            title: "Dos cambios contra el closeout",
            intro: "Pase desde el aro y closeout. El atacante combina entre las piernas y crossover, y ataca el lado libre.",
            spec: T.spec({ o1: O("1", 8.6, 9.0), x1: D("1", 2.4, 7.5) }, [
                { name: "Organización", note: "Defensor debajo del aro con el balón. Atacante arriba, un poco a la izquierda.", ball: "x1" },
                { name: "Pase y closeout", note: "El defensor pasa y sale corriendo; llega con pasos cortos.", strokes: [["pass", "x1", "o1"], ["rotation", "x1", [7.4, 8.6]]] },
                { name: "Primer cambio: entre las piernas", note: "El atacante cambia entre las piernas hacia su derecha. El defensor se corre.", strokes: [["dribble", "o1", [8.8, 8.4]], ["move", "x1", [7.5, 8.2]]] },
                { name: "Segundo cambio: crossover", note: "Enseguida crossover hacia la izquierda: el defensor quedó con el peso del otro lado.", strokes: [["dribble", "o1", [8.6, 9.6]]] },
                { name: "Ataque por el lado libre", note: "Ataca hacia el aro por la izquierda con un primer paso largo.", strokes: [["dribble", "o1", [3.0, 9.4], 0.4], ["move", "x1", [4.6, 8.6]]] },
                { name: "Finalización", note: "Bandeja con la izquierda, lejos del defensor.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Aplicación frente a defensores: drible lateral, retroceso y escape
    // ------------------------------------------------------------------
    add({
        id: "ej-lateral-arco",
        name: "Drible lateral por el arco con la vista en el aro",
        concepts: ["drible-lateral"],
        works: ["Drible lateral", "Mirada al aro", "Pasos laterales"],
        short: "Desplazarse de costado mirando el aro",
        cats: ["Mini", "U13", "U15", "U17"], level: "Inicial", min: 1, max: 12, minutes: [5, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Desplazarse de costado botando, con los hombros y la mirada hacia el aro, sin cruzar los pies.",
        secondary: ["Bote al costado del cuerpo", "Pasos laterales", "Cambio de mano al cambiar de dirección"],
        players: "De 1 a 12 en una fila",
        organization: "Fila en la esquina derecha. El recorrido es por fuera de la línea de tres hasta la esquina izquierda. El entrenador debajo del aro.",
        development: "El jugador recorre la línea de tres de costado, botando con la mano de adelante y mirando al entrenador. En el centro, el entrenador muestra un número que hay que decir. Al llegar a la otra esquina, vuelve con la otra mano.",
        rules: ["Los pies no se cruzan", "Los hombros siempre miran al aro", "El bote va al costado, no adelante"],
        cues: ["«¡Hombros al aro!»", "«¡Paso y junto!»", "«¡Bote al costado!»"],
        errors: ["Girar el cuerpo y dar la espalda al aro", "Cruzar los pies", "Botar delante del cuerpo"],
        corrections: ["Pensar que hay que poder tirar en cualquier momento", "Paso y junto, como en defensa", "El balón al lado del pie de adelante"],
        questions: ["¿Para qué sirve ver el aro mientras te movés de costado?"],
        variants: ["Con un compañero que marca un pase en cada posición", "Más rápido, contra reloj", "Agregar un tiro al llegar a la esquina"],
        progressions: ["Drible lateral para abrir la línea de pase", "Drible lateral y tiro"],
        regressions: ["Sin balón", "Caminando"],
        evaluation: ["Recorrido sin cruzar los pies", "Hombros al aro todo el recorrido", "Respuestas al entrenador"],
        board: {
            id: "lateral-arco",
            title: "Drible lateral por el arco",
            intro: "El recorrido sigue la línea de tres de una esquina a la otra. La pizarra sigue al primero de la fila.",
            spec: T.spec(T.merge({ o1: O("1", 2.6, 0.9), o2: O("2", 1.6, 0.4), o3: O("3", 0.8, 0.4), e: T.coach(2.2, 7.5) }), [
                { name: "Organización", note: "Fila en la esquina derecha, un balón por jugador. El entrenador debajo del aro.", ball: "o1" },
                { name: "Hacia el ala", note: "De costado, botando con la mano de adelante (la izquierda) y mirando al aro.", strokes: [["dribble", "o1", [5.8, 1.6], -0.5]] },
                { name: "Hacia arriba", note: "Sigue el arco hasta el centro. Los pies no se cruzan.", strokes: [["dribble", "o1", [8.8, 7.5], -0.8]] },
                { name: "Señal del entrenador", note: "Arriba, el entrenador muestra un número y el jugador lo dice sin frenar.", texts: [{ x: 2.5, y: 5.9, text: "4", size: "l", color: "#f97316" }] },
                { name: "Hacia la otra esquina", note: "Sigue hasta la esquina izquierda.", texts: [], strokes: [["dribble", "o1", [2.6, 14.1], -1.2]] },
                { name: "Vuelta con la otra mano", note: "Vuelve por el mismo camino con la otra mano adelante; sale el siguiente.", strokes: [["dribble", "o1", [8.4, 9.8], 0.6]] }
            ])
        }
    });

    add({
        id: "ej-lateral-pase",
        name: "Drible lateral para abrir la línea de pase",
        concepts: ["drible-lateral"],
        works: ["Drible lateral", "Pase", "Lectura del defensor"],
        short: "Mover al defensor para poder pasar",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "aplicacion", tipo: "problema", opposition: true, block: "tactica",
        objective: "Usar el drible lateral para mover al defensor y abrir una línea de pase hacia el ala.",
        secondary: ["Mirada al compañero mientras se bota", "Pase en el momento justo", "No retroceder ni perder la posición"],
        players: "Grupos de tres (dos atacantes y un defensor)",
        organization: "Un atacante con balón arriba, otro en el ala derecha. El defensor del balón se ubica tapando la línea de pase hacia el ala.",
        development: "El defensor tapa el pase al ala. El atacante con balón bota de costado hacia la izquierda; el defensor lo acompaña y se abre la línea de pase. Pase al ala y el que recibe tira o ataca. Rotan.",
        rules: ["Prohibido pasar por encima del defensor", "Máximo cuatro botes laterales", "El que recibe tiene dos segundos para decidir"],
        cues: ["«¡Movelo para abrir!»", "«¡Mirá al ala mientras botás!»", "«¡Pase cuando se abre!»"],
        errors: ["Botar hacia adelante en lugar de al costado", "Pasar antes de que se abra la línea", "Mirar solo al defensor"],
        corrections: ["Desplazarse de costado sin acercarse al defensor", "Esperar a que la mano del defensor salga de la línea", "Mirada en el compañero, defensor en la visión periférica"],
        questions: ["¿Hacia qué lado tenés que botar para abrir el pase al ala derecha?"],
        variants: ["Con defensor también en el ala", "Pase picado obligatorio", "El defensor elige qué línea tapar"],
        progressions: ["2 contra 2 desde arriba"],
        regressions: ["Defensor pasivo que solo acompaña", "Sin defensor: drible lateral y pase al ala"],
        evaluation: ["Pases completados", "Momento del pase", "Pérdidas"],
        board: {
            id: "lateral-pase",
            title: "Drible lateral para abrir la línea de pase",
            intro: "El defensor del balón tapa el pase hacia el ala derecha. El drible lateral hacia la izquierda lo obliga a moverse.",
            spec: T.spec({ o1: O("1", 8.6, 7.5), o2: O("2", 5.6, 2.0), x1: D("1", 7.6, 6.4) }, [
                { name: "Organización", note: "Balón arriba. El defensor tapa la línea de pase hacia el ala derecha.", ball: "o1" },
                { name: "Línea de pase tapada", note: "Pasar ahora sería pasar a través del defensor.", zones: [T.zone(6.6, 3.4, 1.6, 3.4, "#dc2626")] },
                { name: "Drible lateral hacia la izquierda", note: "El atacante bota de costado, mirando al ala. El defensor lo acompaña y deja la línea.", zones: [], strokes: [["dribble", "o1", [8.6, 9.6]], ["move", "x1", [7.7, 8.8]]] },
                { name: "Pase al ala", note: "Con la línea abierta, pase al ala.", strokes: [["pass", "o1", "o2"]] },
                { name: "Lectura del que recibe", note: "El ala tira si está libre o ataca si el defensor llega.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-lateral-tiro",
        name: "Drible lateral y tiro",
        concepts: ["drible-lateral", "pull-up"],
        works: ["Drible lateral", "Tiro tras dribbling"],
        short: "Desplazarse de costado y tirar en equilibrio",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "transferencia", tipo: "situacion-real", opposition: true, block: "tiro",
        objective: "Salir del closeout con uno o dos botes laterales y tirar en equilibrio, de frente al aro.",
        secondary: ["Llegar al tiro con los hombros cuadrados", "Frenar el desplazamiento antes de subir", "Leer la distancia del defensor"],
        players: "Parejas por turnos en un aro",
        organization: "Atacante con balón en el ala derecha, por fuera de la línea de tres. Defensor en la pintura.",
        development: "El defensor sale con un closeout largo. El atacante hace uno o dos botes laterales hacia el centro, frena y tira. Si el defensor se recupera, ataca el aro. El pasador toma el rebote y cambian.",
        rules: ["Máximo dos botes laterales", "El tiro tiene que ser de frente al aro", "El defensor puede saltar a tapar"],
        cues: ["«¡De costado, no adelante!»", "«¡Frená y subí!»", "«¡Hombros al aro!»"],
        errors: ["Botar hacia adelante y quedar debajo del defensor", "Tirar en movimiento lateral", "Girar el cuerpo al tirar"],
        corrections: ["Los botes van paralelos a la línea de tres", "El último bote frena el cuerpo", "Pies y hombros apuntando al aro antes de subir"],
        questions: ["¿Cuánto espacio necesitás para tirar con el defensor que llega?"],
        variants: ["Hacia la línea de fondo", "Desde el lado izquierdo", "Tiro de tres desde la recepción si el defensor llega tarde"],
        progressions: ["1 contra 1 libre desde el ala"],
        regressions: ["Sin defensor", "Un solo bote lateral"],
        evaluation: ["Tiros en equilibrio", "Porcentaje de acierto", "Decisión de tirar o atacar"],
        board: {
            id: "lateral-tiro",
            title: "Drible lateral y tiro",
            intro: "El defensor sale con un closeout largo y el atacante se desplaza de costado para tirar en equilibrio.",
            spec: T.spec({ o1: O("1", 6.2, 2.0), x1: D("1", 3.2, 4.0) }, [
                { name: "Organización", note: "Atacante con balón en el ala derecha, por fuera de la línea de tres. Defensor en la pintura.", ball: "o1" },
                { name: "Closeout largo", note: "El defensor sale corriendo y llega con mucha velocidad.", strokes: [["move", "x1", [5.4, 2.6]]] },
                { name: "Dos botes laterales", note: "El atacante se desplaza de costado hacia el centro, sin acercarse al aro.", strokes: [["dribble", "o1", [6.6, 4.6], -0.3], ["move", "x1", [5.4, 3.4]]] },
                { name: "Frena y tira", note: "Frena con el último bote, cuadra los hombros y tira.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-retroceso-pareja",
        name: "Dos botes atrás para respirar",
        concepts: ["retreat", "escape"],
        works: ["Drible de retroceso", "Drible de escape", "Crossover"],
        short: "Retroceder para volver a atacar",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Inicial", min: 2, max: 12, minutes: [6, 8], hoops: 0,
        materials: ["Balones", "Conos"], materialsText: "Un balón por pareja y dos conos para la línea de llegada",
        etapa: "desarrollo", tipo: "oposicion-progresiva", opposition: true,
        objective: "Retroceder dos botes con la mirada arriba cuando el defensor avanza, y volver a atacar por el costado.",
        secondary: ["Retroceso de costado", "Cambio de mano después del retroceso", "Aceleración"],
        players: "Parejas, varias a la vez a lo ancho de la cancha",
        organization: "Atacante con balón y defensor de frente, a un metro. Dos conos marcan la línea de llegada unos 5 metros detrás del defensor.",
        development: "El defensor avanza hacia el atacante caminando rápido. El atacante retrocede dos botes de costado, cambia de mano y ataca por el costado hasta cruzar la línea de llegada. El defensor intenta tocar el balón. Cambian roles.",
        rules: ["El retroceso son dos botes, no más", "El atacante no puede darse vuelta", "El defensor avanza sin tocar al atacante"],
        cues: ["«¡Atrás de costado!»", "«¡Ojos arriba!»", "«¡Cambio y salí!»"],
        errors: ["Retroceder de espaldas", "Retroceder agarrando el balón", "Atacar de nuevo por el mismo lado"],
        corrections: ["Hombro adelante y bote al lado de la pierna de atrás", "El balón sigue botando en todo momento", "Después del retroceso, cambio de mano y salida por el otro lado"],
        questions: ["¿Qué ves mejor después de retroceder dos botes?"],
        variants: ["Retroceso y entre las piernas", "El defensor puede elegir avanzar o no", "Terminar con pase a un compañero"],
        progressions: ["Avance contra la presión en un carril", "Crear espacio con entre las piernas y retroceso"],
        regressions: ["Defensor que avanza despacio", "Sin defensor, a la señal"],
        evaluation: ["Retrocesos con la mirada arriba", "Cruces de la línea de llegada", "Balones tocados por el defensor"],
        board: {
            id: "retroceso-pareja",
            title: "Dos botes atrás para respirar",
            intro: "Una pareja con su línea de llegada (conos). En la práctica trabajan varias parejas a la vez a lo ancho de la cancha.",
            spec: T.spec({ o1: O("1", 9.4, 3.2), x1: D("1", 7.4, 3.2) }, [
                { name: "Organización", note: "Atacante con balón y defensor de frente a unos dos metros. La línea de llegada está detrás del defensor.", ball: "o1" },
                { name: "El defensor avanza", note: "El defensor avanza caminando rápido hacia el atacante.", strokes: [["move", "x1", [8.2, 3.2]]] },
                { name: "Dos botes de retroceso", note: "El atacante retrocede de costado, con la mirada arriba.", strokes: [["dribble", "o1", [11.0, 3.6]], ["move", "x1", [9.5, 3.4]]] },
                { name: "Cambio y ataque al costado", note: "Cambia de mano y ataca por el otro lado.", strokes: [["dribble", "o1", [7.8, 5.2], 0.4], ["move", "x1", [9.0, 4.2]]] },
                { name: "Cruza la línea", note: "Cruza la línea de llegada botando. Después cambian roles.", strokes: [["dribble", "o1", [4.6, 4.8]]] }
            ], { cones: [[5.2, 2.0], [5.2, 6.0]] })
        }
    });

    // ------------------------------------------------------------------
    // Artículo de la biblioteca
    // ------------------------------------------------------------------
    var boards = defs.map(function (c) { return { id: c.board.id, title: c.board.title, kind: "method", intro: c.board.intro, spec: c.board.spec }; });
    var exercises = defs.map(make);

    return {
        id: "biblioteca-dominio",
        libraryArea: "dominio-balon",
        title: "Biblioteca · Dominio del balón",
        subtitle: "Ejercicios para enseñar y entrenar los conceptos de dominio del balón, con su pizarra y su etapa metodológica.",
        crumbs: "Basket Lab · Fundamentos · Dominio del balón · Ejercicios",
        sectionLabel: "Fundamentos · Dominio del balón",
        playCategory: "Fundamentos",
        meta: ["Dominio del balón", exercises.length + " ejercicios", boards.length + " pizarras"],
        updated: "2026-11-28",
        tabs: {},
        boards: boards,
        exercises: exercises,
        sources: []
    };
});
