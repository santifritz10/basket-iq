/*
 * Basket Lab · Biblioteca de ejercicios · Finalizaciones
 *
 * Ejercicios para los conceptos del área «Finalizaciones». Cada ejercicio declara los conceptos que
 * trabaja en meta.fundamentos, así aparece en la tarjeta de cada uno sin duplicarse.
 * Redacción original de Basket Lab: son propuestas metodológicas propias (no citan bibliografía
 * porque no se basan en una fuente concreta). La mano de finalización se nombra por su relación con
 * el defensor o con el aro («la mano lejos del defensor»), no como derecha o izquierda, para que la
 * consigna valga desde los dos lados.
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

    var defs = [];
    function add(c) { defs.push(c); }

    // ------------------------------------------------------------------
    // Finalizaciones con contacto: bandeja de potencia y pro hop
    // ------------------------------------------------------------------
    add({
        id: "ej-potencia-dos-pies",
        name: "Bandeja de potencia desde la parada a dos pies",
        concepts: ["power-layup"],
        works: ["Bandeja de potencia", "Parada en un tiempo", "Proteger el balón"],
        short: "Frenar a dos pies y subir fuerte",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Llegar al aro con un bote, frenar a dos pies, proteger el balón con el cuerpo y subir fuerte a la vez con las dos piernas.",
        secondary: ["Balón a la altura del pecho, lejos del defensor imaginario", "Hombros paralelos a la línea de fondo", "Terminar contra el tablero"],
        players: "De 1 a 12, de a dos o tres por aro",
        organization: "Un jugador en cada bloque bajo, con balón. Trabajan por turnos en el mismo aro.",
        development: "Un bote fuerte hacia el aro, parada a dos pies al lado del tablero, balón al pecho y subida a dos piernas para terminar contra el tablero. Toma su rebote, va al otro bloque y repite. Diez por lado.",
        rules: ["Siempre un solo bote", "La parada es con los dos pies a la vez", "El balón no baja de la altura del pecho"],
        cues: ["«¡Un bote, dos pies!»", "«¡Balón al pecho!»", "«¡Subí fuerte!»"],
        errors: ["Bajar el balón después de la parada", "Saltar hacia adelante en lugar de hacia arriba", "Parada tan cerca que queda debajo del aro"],
        corrections: ["Agarrar el balón con fuerza contra el pecho", "Flexionar y subir vertical", "Parar al costado del tablero, no debajo"],
        questions: ["¿Por qué conviene frenar a dos pies cerca del aro?", "¿Dónde llevás el balón para que no te lo saquen?"],
        variants: ["Con finta de tiro antes de subir", "Recibiendo un pase en lugar de botar", "Desde el poste medio"],
        progressions: ["Bandeja de potencia contra el escudo", "Penetración por la línea de fondo y potencia ante la ayuda"],
        regressions: ["Sin bote: parada desde dos pasos y subida"],
        evaluation: ["Parada a dos pies en 10 de 10", "Balón protegido sin bajarlo", "7 de 10 encestes"],
        board: {
            id: "potencia-dos-pies",
            title: "Potencia desde la parada a dos pies",
            intro: "El 1 en el bloque bajo derecho. Un bote, parada a dos pies y subida.",
            spec: T.spec({ o1: O("1", 3.6, 4.6) }, [
                { name: "Organización", note: "El 1 en el bloque bajo derecho con el balón.", ball: "o1" },
                { name: "Un bote", note: "Bote fuerte hacia el costado del tablero.", strokes: [["dribble", "o1", [2.4, 5.9]]] },
                { name: "Parada a dos pies", note: "Los dos pies a la vez, balón al pecho y hombros paralelos a la línea de fondo." },
                { name: "Subida", note: "Sube con las dos piernas y termina contra el tablero.", strokes: [["shot", "o1", HOOP]] },
                { name: "Al otro bloque", note: "Toma su rebote y repite desde el bloque izquierdo.", ball: "o1", strokes: [["move", "o1", [3.6, 10.4], 1.0]] }
            ])
        }
    });

    add({
        id: "ej-potencia-escudo",
        name: "Bandeja de potencia contra el escudo",
        concepts: ["power-layup"],
        works: ["Bandeja de potencia", "Finalizar con contacto", "Equilibrio"],
        short: "Terminar aunque haya choque",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto (o una colchoneta liviana)",
        etapa: "desarrollo", tipo: "restricciones",
        objective: "Mantener el balón y la línea de subida cuando el cuerpo recibe un empujón con el escudo.",
        secondary: ["Absorber el contacto con el hombro y la cadera", "No girar la cara ni los hombros", "Terminar con las dos manos protegiendo"],
        players: "De 2 a 12: un entrenador o compañero con escudo, el resto en fila",
        organization: "Fila en el ala derecha. El entrenador con el escudo, de pie al costado del aro.",
        development: "El jugador ataca el aro con dos botes, frena a dos pies y sube. Cuando sube, el entrenador lo empuja con el escudo a la altura del hombro, sin golpear los brazos. El jugador tiene que terminar igual. Diez por lado, con más fuerza en el contacto a medida que lo dominan.",
        rules: ["El contacto es con el escudo y en el tronco, nunca en los brazos ni en la cabeza", "Si el balón baja, la repetición no cuenta", "El contacto aumenta de a poco"],
        cues: ["«¡Hombro al contacto!»", "«¡Ojos al tablero!»", "«¡Terminá!»"],
        errors: ["Esquivar el contacto y perder la línea", "Soltar el balón con una mano al sentir el empujón", "Cerrar los ojos o mirar al escudo"],
        corrections: ["Ofrecer el hombro y mantener el tronco firme", "Las dos manos en el balón hasta arriba", "Fijar la vista en el cuadrado del tablero"],
        questions: ["¿Qué parte del cuerpo recibe el golpe?", "¿Qué pasa con tu tiro si girás los hombros?"],
        variants: ["Contacto antes del salto, en la parada", "Desde el lado contrario", "Con finta de tiro antes de subir"],
        progressions: ["Penetración por la línea de fondo y potencia ante la ayuda"],
        regressions: ["Contacto suave, solo un toque con el escudo"],
        evaluation: ["Termina con contacto en 8 de 10", "Balón protegido durante el empujón"],
        board: {
            id: "potencia-escudo",
            title: "Potencia contra el escudo",
            intro: "El 1 ataca desde el ala derecha; el entrenador espera con el escudo al costado del aro.",
            spec: T.spec({ o1: O("1", 5.8, 2.6), e: E(2.7, 7.4) }, [
                { name: "Organización", note: "El 1 con balón en el ala; el entrenador con el escudo al costado del aro.", ball: "o1" },
                { name: "Ataque", note: "Dos botes fuertes hacia el aro.", strokes: [["dribble", "o1", [2.5, 5.8], 0.6]] },
                { name: "Parada y contacto", note: "Frena a dos pies; el entrenador sale y lo empuja con el escudo a la altura del hombro.", strokes: [["move", "e", [2.7, 6.6]]] },
                { name: "Subida", note: "Absorbe el empujón y termina contra el tablero con las dos manos protegiendo.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-potencia-ayuda",
        name: "Penetración por la línea de fondo y potencia ante la ayuda",
        concepts: ["power-layup"],
        works: ["Bandeja de potencia", "Penetración por la línea de fondo", "Finalizar ante la ayuda"],
        short: "Frenar ante la ayuda y subir con contacto",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Terminar con una bandeja de potencia cuando la ayuda llega a cerrar la línea de fondo.",
        secondary: ["Frenar a dos pies antes de chocar", "Ganar la posición con el cuerpo", "Buscar la falta y la canasta"],
        players: "De 3 a 12: atacante, su defensor y un ayudante",
        organization: "Atacante con balón en el ala derecha; su defensor a un brazo. Ayudante en el bloque bajo del lado contrario.",
        development: "El atacante gana la línea de fondo. El ayudante sale a cerrar delante del aro. El atacante frena a dos pies, se mete entre el ayudante y el aro con el cuerpo y sube con potencia. Primero el ayudante solo se planta; después puede saltar a tapar.",
        rules: ["Máximo tres botes", "El ayudante empieza a salir cuando el balón pasa la línea de tiros libres extendida", "Canasta con falta (and one): 3 puntos"],
        cues: ["«¡Frená antes del choque!»", "«¡Cuerpo entre él y el aro!»", "«¡Arriba con todo!»"],
        errors: ["Seguir en carrera y cometer falta en ataque", "Subir con una mano lejos del cuerpo", "Frenar debajo del aro, sin ángulo"],
        corrections: ["Leer al ayudante y frenar un paso antes", "Las dos manos en el balón hasta soltarlo", "Frenar al costado del tablero"],
        questions: ["¿Cuándo te conviene frenar en lugar de seguir?", "¿Cómo usás el cuerpo para proteger el tiro?"],
        variants: ["Desde el ala izquierda", "Con pase atrás si el ayudante llega muy temprano", "El defensor del atacante también molesta desde atrás"],
        progressions: ["Pro hop para esquivar la ayuda", "Llevar la lectura al 3 contra 3"],
        regressions: ["El ayudante sale siempre al mismo lugar y no salta"],
        evaluation: ["Parada antes del contacto en 4 de 5", "Termina con potencia y sin falta en ataque"],
        board: {
            id: "potencia-ayuda",
            title: "Potencia ante la ayuda",
            intro: "El 1 en el ala derecha con X1. X5 ayuda desde el bloque del lado contrario.",
            spec: T.spec({ o1: O("1", 5.6, 2.0), x1: D("1", 4.9, 3.0), x5: D("5", 2.8, 9.4) }, [
                { name: "Organización", note: "El 1 con balón en el ala; X1 a un brazo. X5 en el bloque del lado contrario.", ball: "o1" },
                { name: "Línea de fondo", note: "El 1 gana la línea de fondo; X1 queda detrás.", strokes: [["dribble", "o1", [2.8, 3.4], 0.8], ["rotation", "x1", [3.9, 3.8]]] },
                { name: "Llega la ayuda", note: "X5 sale a cerrar delante del aro.", strokes: [["rotation", "x5", [2.3, 6.8]]] },
                { name: "Parada a dos pies", note: "El 1 frena a dos pies al costado del tablero, con el cuerpo entre X5 y el balón.", strokes: [["dribble", "o1", [2.0, 5.4]]] },
                { name: "Subida con potencia", note: "Sube con las dos piernas y termina contra el tablero, buscando la falta.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-prohop-conos",
        name: "Pro hop alrededor del cono",
        concepts: ["pro-hop"],
        works: ["Pro hop", "Recoger el balón en carrera", "Caída a dos pies"],
        short: "Saltar de costado y caer listo para subir",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; un cono en la zona",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Recoger el balón en carrera y dar un salto largo de costado, cayendo con los dos pies a la vez y el balón protegido, para subir a finalizar.",
        secondary: ["Recoger con un pie y caer con dos", "Salto hacia un costado, no solo hacia adelante", "Subida rápida después de la caída"],
        players: "De 1 a 12, en filas por aro",
        organization: "Fila arriba, en el centro. Un cono en la mitad de la zona simula al defensor.",
        development: "El jugador bota hacia el cono, recoge el balón antes de llegar y salta de costado para caer con los dos pies al lado del cono. Desde ahí sube y termina. Alterna el salto hacia uno y otro lado.",
        rules: ["Recoge el balón antes del cono", "Cae con los dos pies a la vez", "Sin bote después del salto"],
        cues: ["«¡Recogé y saltá!»", "«¡Dos pies juntos!»", "«¡Arriba rápido!»"],
        errors: ["Caer primero con un pie y después con el otro (pasos)", "Salto solo hacia adelante que no esquiva", "Balón bajo y suelto en el salto"],
        corrections: ["Pensar en aterrizar como en una parada en un tiempo", "Mirar el costado del cono antes de saltar", "Balón al pecho, con los codos afuera"],
        questions: ["¿Para qué sirve el salto de costado?", "¿Qué pasa con los pasos si caés primero con un pie?"],
        variants: ["Saltar hacia el lado de la mano débil", "Desde el ala", "Con finta de tiro después de la caída"],
        progressions: ["Pro hop hacia el lado que deja libre el entrenador"],
        regressions: ["Sin bote: dos pasos, recoger y saltar"],
        evaluation: ["Caída a dos pies en 10 de 10", "Sin pasos", "6 de 10 encestes"],
        board: {
            id: "prohop-conos",
            title: "Pro hop alrededor del cono",
            intro: "El 1 arriba, en el centro. El cono en la mitad de la zona.",
            spec: T.spec({ o1: O("1", 9.0, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con el balón; el cono hace de defensor.", ball: "o1" },
                { name: "Bote al cono", note: "Bota hacia el cono y recoge el balón antes de llegar.", strokes: [["dribble", "o1", [5.8, 7.5]]] },
                { name: "Salto de costado", note: "Salta largo hacia un costado y cae con los dos pies a la vez.", strokes: [["move", "o1", [3.9, 6.3], 0.5]] },
                { name: "Subida", note: "Sube desde los dos pies y termina contra el tablero.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[4.6, 7.5]] })
        }
    });

    add({
        id: "ej-prohop-senal",
        name: "Pro hop hacia el lado que deja libre el entrenador",
        concepts: ["pro-hop"],
        works: ["Pro hop", "Lectura de un obstáculo", "Caída a dos pies"],
        short: "Elegir el lado del salto mirando al defensor",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Decidir hacia qué lado saltar en el pro hop según dónde se planta el entrenador con el escudo.",
        secondary: ["Mirar al obstáculo mientras bota", "Salto largo hacia el lado libre", "Subir sin perder el equilibrio"],
        players: "De 2 a 12: entrenador con escudo y el resto en fila",
        organization: "Fila arriba. El entrenador con el escudo en la mitad de la zona.",
        development: "El jugador bota hacia el aro. Cuando recoge el balón, el entrenador da un paso hacia un lado. El jugador salta hacia el otro lado, cae a dos pies y termina. El entrenador elige el lado al azar.",
        rules: ["El entrenador se mueve cuando el jugador recoge el balón", "El salto es hacia el lado libre", "Sin pasos"],
        cues: ["«¡Mirá el escudo!»", "«¡Al lado libre!»", "«¡Dos pies y arriba!»"],
        errors: ["Decidir el lado antes de recoger", "Saltar hacia el escudo", "Salto corto que deja al jugador encima del obstáculo"],
        corrections: ["Recoger un poco antes para tener tiempo de leer", "Mirar los pies del entrenador", "Salto largo, de un metro o más"],
        questions: ["¿Cuándo tenés que mirar al obstáculo?", "¿Qué te dice el paso del entrenador?"],
        variants: ["El entrenador puede quedarse quieto: el jugador elige", "Desde el ala", "Con contacto suave del escudo en la subida"],
        progressions: ["Pro hop para esquivar la ayuda"],
        regressions: ["El entrenador anuncia el lado con la voz"],
        evaluation: ["Salta hacia el lado libre en 9 de 10", "Sin pasos"],
        board: {
            id: "prohop-senal",
            title: "Pro hop al lado libre",
            intro: "El 1 arriba; el entrenador con el escudo en la mitad de la zona.",
            spec: T.spec({ o1: O("1", 9.0, 7.5), e: E(3.8, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con balón; el entrenador con el escudo en la zona.", ball: "o1" },
                { name: "Bote y recogida", note: "El 1 bota hacia el aro y recoge el balón.", strokes: [["dribble", "o1", [5.8, 7.5]]] },
                { name: "Paso del entrenador", note: "El entrenador da un paso hacia un lado.", strokes: [["move", "e", [3.8, 8.4]]] },
                { name: "Pro hop al lado libre", note: "El 1 salta hacia el otro lado y cae con los dos pies.", strokes: [["move", "o1", [3.8, 6.2], 0.5]] },
                { name: "Subida", note: "Sube y termina contra el tablero.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-prohop-ayuda",
        name: "Pro hop para esquivar la ayuda",
        concepts: ["pro-hop", "power-layup"],
        works: ["Pro hop", "Bandeja de potencia", "Lectura de la ayuda"],
        short: "Saltar lejos del ayudante y subir con potencia",
        cats: ["U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Penetrar por el centro y, cuando un ayudante se planta para tomar la falta, esquivarlo con un pro hop y terminar con potencia.",
        secondary: ["Recoger lejos del ayudante", "Caer a dos pies listo para el contacto", "No cometer falta en ataque"],
        players: "De 3 a 12: atacante, su defensor y un ayudante",
        organization: "Atacante arriba con su defensor detrás. Ayudante en el bloque bajo izquierdo.",
        development: "El atacante penetra; su defensor persigue. El ayudante sale a plantarse en el camino. El atacante recoge, salta de costado lejos del ayudante y sube con las dos piernas. Si el ayudante no sale, bandeja normal.",
        rules: ["El defensor del atacante persigue desde atrás", "El ayudante elige si sale", "Falta en ataque: posesión perdida"],
        cues: ["«¡Si se planta, saltá!»", "«¡Lejos de la ayuda!»", "«¡Dos pies y potencia!»"],
        errors: ["Saltar hacia el defensor que persigue", "Recoger tan cerca que el salto choca con el ayudante", "Caer desequilibrado y tirar sin fuerza"],
        corrections: ["Mirar dónde está el que persigue antes de elegir el lado", "Recoger un paso antes del ayudante", "Flexionar en la caída y subir vertical"],
        questions: ["¿Hacia qué lado conviene saltar?", "¿Qué hacés si el ayudante no sale?"],
        variants: ["Ayudante desde el otro lado", "Con un tirador en la esquina (pase o finalización)", "Penetración desde el ala"],
        progressions: ["Llevar la lectura al 3 contra 3"],
        regressions: ["El ayudante sale siempre y no salta a tapar"],
        evaluation: ["Salta lejos del ayudante en 4 de 5", "Sin falta en ataque"],
        board: {
            id: "prohop-ayuda",
            title: "Pro hop ante la ayuda",
            intro: "El 1 penetra desde arriba con X1 persiguiendo. X4 ayuda desde el bloque izquierdo.",
            spec: T.spec({ o1: O("1", 9.4, 7.0), x1: D("1", 10.2, 7.6), x4: D("4", 2.8, 9.6) }, [
                { name: "Organización", note: "El 1 arriba con balón; X1 detrás. X4 en el bloque bajo izquierdo.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca el centro de la zona; X1 persigue.", strokes: [["dribble", "o1", [5.8, 7.6]], ["rotation", "x1", [7.2, 8.2]]] },
                { name: "Se planta la ayuda", note: "X4 sale y se planta en el camino para tomar la falta.", strokes: [["rotation", "x4", [3.6, 7.8]]] },
                { name: "Pro hop", note: "El 1 recoge y salta largo hacia el lado contrario a X4, cayendo con los dos pies.", strokes: [["move", "o1", [3.8, 6.0], 0.5]] },
                { name: "Potencia", note: "Sube con las dos piernas y termina contra el tablero.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Cambios de dirección cerca del aro: bandeja reversa y eurostep
    // ------------------------------------------------------------------
    add({
        id: "ej-reversa-fondo",
        name: "Bandeja reversa por la línea de fondo",
        concepts: ["reverse"],
        works: ["Bandeja reversa", "Penetración por la línea de fondo", "Efecto en el tablero"],
        short: "Pasar por debajo y terminar del otro lado",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Atacar por la línea de fondo, pasar por debajo del aro y terminar del otro lado usando el aro como protección.",
        secondary: ["Pasar debajo del tablero sin pisar la línea de fondo", "Mirar el tablero por encima del hombro", "Dar efecto al balón contra el tablero"],
        players: "De 1 a 12, en filas por aro",
        organization: "Fila en el ala derecha, cerca de la línea de fondo.",
        development: "El jugador bota pegado a la línea de fondo, pasa por debajo del aro y termina del otro lado con la mano más alejada del aro, dándole efecto al balón contra el tablero. Toma su rebote y va a la fila del otro lado.",
        rules: ["No se pisa la línea de fondo", "El balón se suelta del otro lado del aro", "Se alterna el lado de salida"],
        cues: ["«¡Pegado a la línea!»", "«¡Mirá el tablero!»", "«¡Efecto y suave!»"],
        errors: ["Soltar el balón debajo del aro, sin ángulo", "Pisar la línea de fondo", "Perder de vista el tablero al pasar por debajo"],
        corrections: ["Dar un paso más antes de soltar", "Bote pegado pero adentro de la cancha", "Girar la cabeza por encima del hombro al pasar"],
        questions: ["¿Qué te protege cuando terminás del otro lado?", "¿Cuándo soltás el balón?"],
        variants: ["Desde la esquina", "Recibiendo un pase en carrera", "Con un salto desde dos pies"],
        progressions: ["Reversas continuas debajo del aro", "Reversa para escapar del taponador"],
        regressions: ["Caminando, sin bote, solo el recorrido y la suelta"],
        evaluation: ["Suelta del otro lado del aro en 10 de 10", "6 de 10 encestes"],
        board: {
            id: "reversa-fondo",
            title: "Reversa por la línea de fondo",
            intro: "El 1 en el ala derecha, cerca de la línea de fondo.",
            spec: T.spec({ o1: O("1", 4.6, 1.6) }, [
                { name: "Organización", note: "El 1 con balón cerca de la línea de fondo.", ball: "o1" },
                { name: "Por la línea de fondo", note: "Bota pegado a la línea de fondo hacia el aro.", strokes: [["dribble", "o1", [1.7, 5.4], 0.4]] },
                { name: "Por debajo del aro", note: "Pasa por debajo del tablero mirándolo por encima del hombro.", strokes: [["move", "o1", [1.4, 8.7], -0.3]] },
                { name: "Reversa", note: "Termina del otro lado con la mano más alejada del aro, con efecto contra el tablero.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-reversa-continua",
        name: "Reversas continuas debajo del aro",
        concepts: ["reverse"],
        works: ["Bandeja reversa", "Coordinación de manos", "Juego de pies debajo del aro"],
        short: "Repetir la reversa a uno y otro lado",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [4, 6],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "desarrollo", tipo: "analitico", solo: true,
        objective: "Automatizar la reversa con las dos manos: pasar por debajo, soltar con efecto y recuperar sin que el balón toque el piso.",
        secondary: ["Uso de las dos manos", "Paso cruzado debajo del aro", "Ritmo continuo"],
        players: "De 1 a 12, uno o dos por aro",
        organization: "Un jugador por aro, debajo del tablero, con balón.",
        development: "Desde un costado del aro, pasa por debajo y termina una reversa del otro lado. Toma el balón antes de que pique, cruza de nuevo y termina del lado de partida con la otra mano. Series de 30 segundos contando encestes.",
        rules: ["El balón no toca el piso", "Se alterna mano y lado en cada tiro", "Series de 30 segundos"],
        cues: ["«¡Cruzá y soltá!»", "«¡Las dos manos!»", "«¡Sin que pique!»"],
        errors: ["Tirar siempre con la misma mano", "Soltar debajo del aro", "Esperar a que el balón pique"],
        corrections: ["Decir en voz alta la mano antes de soltar", "Un paso más hasta salir del aro", "Saltar a buscar el balón arriba"],
        questions: ["¿Con qué mano te cuesta más?", "¿Dónde ponés los pies para salir del otro lado?"],
        variants: ["Alternando bandeja normal y reversa", "Con salto a dos pies", "Contra reloj por parejas"],
        progressions: ["Reversa para escapar del taponador"],
        regressions: ["Sin salto, solo el paso y la suelta"],
        evaluation: ["12 encestes en 30 segundos", "Las dos manos en cada serie"],
        board: {
            id: "reversa-continua",
            title: "Reversas continuas",
            intro: "Un jugador debajo del aro, con balón.",
            spec: T.spec({ o1: O("1", 2.2, 5.8) }, [
                { name: "Organización", note: "El 1 al costado derecho del aro con el balón.", ball: "o1" },
                { name: "Cruce por debajo", note: "Pasa por debajo del tablero hacia el otro lado.", strokes: [["move", "o1", [1.3, 8.6], -0.4]] },
                { name: "Reversa", note: "Termina con efecto contra el tablero.", strokes: [["shot", "o1", HOOP]] },
                { name: "Sin que pique", note: "Toma el balón en el aire y cruza otra vez.", ball: "o1", strokes: [["move", "o1", [1.3, 6.4], -0.4]] },
                { name: "Reversa con la otra mano", note: "Termina del lado de partida con la otra mano.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-reversa-taponador",
        name: "Reversa para escapar del taponador",
        concepts: ["reverse"],
        works: ["Bandeja reversa", "Usar el aro como protección", "Lectura del taponador"],
        short: "Poner el aro entre el balón y el que tapa",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 3, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Atacar por la línea de fondo y, si el taponador espera del lado cercano, terminar con reversa del otro lado del aro.",
        secondary: ["Leer de qué lado está el taponador", "Seguir el recorrido sin frenar", "Soltar lejos de su mano"],
        players: "De 3 a 12: atacante, su defensor y un taponador",
        organization: "Atacante con balón en el ala derecha, su defensor a un brazo. Taponador en el bloque bajo derecho.",
        development: "El atacante gana la línea de fondo. Si el taponador lo espera del lado cercano, sigue por debajo y termina con reversa. Si el taponador sale tarde, bandeja directa. El defensor del atacante persigue.",
        rules: ["Máximo tres botes", "El taponador elige dónde esperar", "Tapón: punto para la defensa"],
        cues: ["«¡Si está acá, salí del otro lado!»", "«¡El aro te cubre!»", "«¡No frenes!»"],
        errors: ["Frenar debajo del aro y quedar sin opción", "Reversa con el taponador ya del otro lado", "Soltar con la mano cercana al taponador"],
        corrections: ["Mirar al taponador al pasar la línea de tiros libres extendida", "Elegir la bandeja directa si el lado cercano está libre", "Mano más alejada del taponador"],
        questions: ["¿Cómo te protege el aro?", "¿Qué te dice la posición del taponador?"],
        variants: ["Desde el ala izquierda", "El taponador puede cambiar de lado", "Con pase al compañero que corta"],
        progressions: ["Llevar la lectura al 2 contra 2 con ayuda"],
        regressions: ["El taponador espera siempre del lado cercano"],
        evaluation: ["Elige reversa o directa según el taponador en 4 de 5", "Suelta lejos de la mano del taponador"],
        board: {
            id: "reversa-taponador",
            title: "Reversa ante el taponador",
            intro: "El 1 en el ala derecha con X1. X5 espera en el bloque bajo derecho.",
            spec: T.spec({ o1: O("1", 5.4, 1.8), x1: D("1", 4.6, 2.4), x5: D("5", 3.0, 6.2) }, [
                { name: "Organización", note: "El 1 con balón; X1 a un brazo. X5 en el bloque bajo derecho.", ball: "o1" },
                { name: "Línea de fondo", note: "El 1 gana la línea de fondo; X1 persigue.", strokes: [["dribble", "o1", [2.0, 4.6], 0.5], ["rotation", "x1", [3.0, 3.6]]] },
                { name: "X5 espera del lado cercano", note: "X5 se para del lado de la penetración para tapar.", strokes: [["rotation", "x5", [2.5, 6.0]]] },
                { name: "Por debajo", note: "El 1 sigue por debajo del aro, sin frenar.", strokes: [["move", "o1", [1.4, 8.7], -0.3]] },
                { name: "Reversa", note: "Termina del otro lado: el aro queda entre el balón y la mano de X5.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-eurostep-conos",
        name: "Eurostep entre conos",
        concepts: ["eurostep"],
        works: ["Eurostep", "Recoger el balón en carrera", "Cambio de dirección en dos pasos"],
        short: "Un paso hacia un lado, el segundo hacia el otro",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones", "Conos"], materialsText: "Un balón por jugador; dos conos en la zona",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Aprender el ritmo del eurostep: recoger, primer paso hacia un lado y segundo paso largo hacia el otro, sin pasos.",
        secondary: ["Recoger el balón antes del primer paso", "Llevar el balón de lado a lado lejos del defensor", "Segundo paso largo y controlado"],
        players: "De 1 a 12, en filas por aro",
        organization: "Fila arriba, en el centro. Un cono a la altura de la línea de tiros libres y otro un metro más cerca del aro, corrido hacia un lado.",
        development: "El jugador bota hacia el primer cono y recoge el balón. Primer paso hacia un lado del cono; segundo paso largo hacia el otro lado, pasando el segundo cono. Termina con bandeja. Diez repeticiones empezando hacia cada lado.",
        rules: ["Solo dos pasos después de recoger", "El balón se mueve de un lado al otro con los pasos", "Primero lento, después en velocidad"],
        cues: ["«¡Recogé, uno, dos!»", "«¡Balón al otro lado!»", "«¡Segundo paso largo!»"],
        errors: ["Tres pasos después de recoger", "Segundo paso corto que no cambia de lado", "Balón quieto en el centro del cuerpo"],
        corrections: ["Contar en voz alta los pasos", "Marcar el lugar del segundo paso con el segundo cono", "Llevar el balón a la cadera del lado del segundo paso"],
        questions: ["¿Qué tiene que creer el defensor con tu primer paso?", "¿Dónde va el balón en el segundo paso?"],
        variants: ["Empezando desde el ala", "Con finalización a dos manos", "Sin bote: recibiendo un pase"],
        progressions: ["Eurostep según el paso del entrenador"],
        regressions: ["Caminando, sin balón, solo los dos pasos"],
        evaluation: ["Sin pasos en 10 de 10", "Segundo paso pasa el segundo cono", "6 de 10 encestes"],
        board: {
            id: "eurostep-conos",
            title: "Eurostep entre conos",
            intro: "El 1 arriba, en el centro. Dos conos marcan el primer y el segundo paso.",
            spec: T.spec({ o1: O("1", 9.4, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con el balón; dos conos en la zona.", ball: "o1" },
                { name: "Bote y recogida", note: "Bota hacia el primer cono y recoge el balón.", strokes: [["dribble", "o1", [6.6, 7.5]]] },
                { name: "Primer paso", note: "Primer paso hacia un lado del cono.", strokes: [["move", "o1", [5.2, 6.4]]] },
                { name: "Segundo paso", note: "Segundo paso largo hacia el otro lado, pasando el segundo cono, con el balón llevado a ese lado.", strokes: [["move", "o1", [3.6, 8.6]]] },
                { name: "Bandeja", note: "Termina contra el tablero.", strokes: [["shot", "o1", HOOP]] }
            ], { cones: [[5.8, 7.5], [4.4, 7.9]] })
        }
    });

    add({
        id: "ej-eurostep-senal",
        name: "Eurostep según el paso del entrenador",
        concepts: ["eurostep"],
        works: ["Eurostep", "Lectura del defensor", "Cambio de dirección cerca del aro"],
        short: "Llevar al defensor con el primer paso y salir con el segundo",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Avanzado", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto",
        etapa: "desarrollo", tipo: "descubrimiento",
        objective: "Usar el primer paso para mover al defensor y dar el segundo hacia el lado que deja libre.",
        secondary: ["Mirar al defensor durante el primer paso", "Decidir el segundo paso según su reacción", "Terminar lejos del escudo"],
        players: "De 2 a 12: entrenador con escudo y el resto en fila",
        organization: "Fila en el ala derecha. El entrenador con el escudo en la zona, cerca del aro.",
        development: "El jugador penetra, recoge y da el primer paso. Si el entrenador acompaña ese paso, el segundo va hacia el otro lado (eurostep). Si el entrenador no se mueve, el jugador sigue en línea y termina. El entrenador decide en cada repetición.",
        rules: ["El entrenador reacciona al primer paso", "Solo dos pasos después de recoger", "Se termina lejos del escudo"],
        cues: ["«¡Vendé el primer paso!»", "«¡Si te sigue, cambiá!»", "«¡Lejos del escudo!»"],
        errors: ["Hacer el eurostep aunque el defensor no se mueva", "Primer paso tímido que no engaña", "Mirar el aro y no al defensor"],
        corrections: ["Leer los pies del entrenador", "Primer paso con hombros y balón hacia ese lado", "Levantar la vista al recoger"],
        questions: ["¿Cuándo no hace falta el eurostep?", "¿Cómo hacés creíble el primer paso?"],
        variants: ["Desde el centro", "Con contacto suave en el segundo paso", "Terminando con la mano lejos del escudo"],
        progressions: ["2 contra 1: eurostep o pase"],
        regressions: ["El entrenador se mueve siempre con el primer paso"],
        evaluation: ["Eurostep solo cuando el entrenador acompaña, en 8 de 10", "Sin pasos"],
        board: {
            id: "eurostep-senal",
            title: "Eurostep según el entrenador",
            intro: "El 1 penetra desde el ala derecha; el entrenador espera con el escudo en la zona.",
            spec: T.spec({ o1: O("1", 7.0, 3.2), e: E(3.6, 7.0) }, [
                { name: "Organización", note: "El 1 con balón en el ala; el entrenador con el escudo en la zona.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca hacia el centro de la zona y recoge.", strokes: [["dribble", "o1", [5.4, 5.4]]] },
                { name: "Primer paso", note: "Primer paso hacia el centro; el entrenador lo acompaña.", strokes: [["move", "o1", [4.6, 6.6]], ["move", "e", [3.8, 7.6]]] },
                { name: "Segundo paso", note: "El entrenador se movió: segundo paso largo hacia el otro lado.", strokes: [["move", "o1", [3.4, 5.6]]] },
                { name: "Bandeja", note: "Termina lejos del escudo.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-eurostep-2c1",
        name: "2 contra 1: eurostep o pase",
        concepts: ["eurostep", "mano-finalizacion"],
        works: ["Eurostep", "Elección de mano al finalizar", "Contraataque 2 contra 1"],
        short: "Castigar al defensor que tapa el pase",
        cats: ["U17", "U19", "Mayores"], level: "Avanzado", min: 3, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo de tres",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En un 2 contra 1, pasar si el defensor ataca el balón y terminar con eurostep si se queda tapando el pase.",
        secondary: ["Atacar el aro para obligar al defensor", "Leer hacia dónde se inclina", "Terminar con la mano lejos del defensor"],
        players: "De 3 a 12: dos atacantes y un defensor; los demás esperan su turno",
        organization: "Dos atacantes salen desde la mitad de la cancha: uno con balón por el centro y otro por el carril izquierdo. Un defensor espera en la zona.",
        development: "El atacante con balón ataca el aro. Si el defensor sale a frenarlo, pasa al compañero. Si el defensor se queda en el medio o se inclina hacia el compañero, eurostep: primer paso hacia ese lado y segundo hacia el lado libre. Rotan los roles.",
        rules: ["Máximo dos botes dentro de la zona", "El defensor decide qué tapar", "Canasta tras eurostep: 2 puntos; tras pase: 1"],
        cues: ["«¡Atacá el aro!»", "«¡Si tapa el pase, terminá!»", "«¡Mano lejos de él!»"],
        errors: ["Decidir antes de ver al defensor", "Eurostep hacia el lado del defensor", "Soltar con la mano cercana al defensor"],
        corrections: ["Mirar al defensor al entrar en la zona", "Primer paso hacia él, segundo lejos", "Cambiar de mano si hace falta"],
        questions: ["¿Qué te dice el defensor cuando se inclina hacia tu compañero?", "¿Con qué mano terminás?"],
        variants: ["El defensor puede fintar", "Con un segundo defensor que llega desde atrás", "Desde los dos carriles"],
        progressions: ["Llevar la lectura al 3 contra 2"],
        regressions: ["El defensor se queda siempre en el medio"],
        evaluation: ["Decisión correcta en 4 de 5", "Termina con la mano lejos del defensor"],
        board: {
            id: "eurostep-2c1",
            title: "2 contra 1: eurostep o pase",
            intro: "El 1 con balón por el centro; el 2 por el carril izquierdo. X1 en la zona.",
            spec: T.spec({ o1: O("1", 12.6, 7.5), o2: O("2", 12.6, 12.4), x1: D("1", 4.4, 7.5) }, [
                { name: "Organización", note: "El 1 con balón por el centro y el 2 por el carril izquierdo. X1 espera en la zona.", ball: "o1" },
                { name: "Ataque", note: "El 1 ataca el aro; el 2 corre su carril.", strokes: [["dribble", "o1", [6.6, 7.5]], ["cut", "o2", [4.6, 12.0]]] },
                { name: "X1 tapa el pase", note: "X1 se inclina hacia el 2 para cortar el pase.", strokes: [["rotation", "x1", [4.2, 8.6]]] },
                { name: "Primer paso", note: "El 1 recoge y da el primer paso hacia X1, que se queda en esa línea.", strokes: [["move", "o1", [5.4, 8.2]]] },
                { name: "Segundo paso", note: "Segundo paso largo hacia el lado libre.", strokes: [["move", "o1", [3.6, 6.2]]] },
                { name: "Bandeja", note: "Termina con la mano más lejos de X1. Si X1 hubiera salido al balón, era pase al 2.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Cambios de mano: elegir la mano según el defensor
    // ------------------------------------------------------------------
    add({
        id: "ej-mano-escudo",
        name: "Bandeja con la mano lejos del escudo",
        concepts: ["mano-finalizacion"],
        works: ["Elección de mano al finalizar", "Mano interior y exterior", "Proteger el balón con el cuerpo"],
        short: "Terminar con la mano que el defensor no alcanza",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo de contacto",
        etapa: "desarrollo", tipo: "restricciones",
        objective: "Elegir la mano de la bandeja según el lado por el que acompaña el defensor: siempre la mano más lejos de él, con el cuerpo en medio.",
        secondary: ["Terminar con la mano interior (la más cercana al centro de la cancha)", "Terminar con la mano exterior (la más cercana a la banda)", "Cuerpo entre el defensor y el balón"],
        players: "De 2 a 12: entrenador con escudo y el resto en fila",
        organization: "Fila en el ala derecha. El entrenador con el escudo acompaña al jugador en la penetración.",
        development: "El jugador penetra hacia el aro. El entrenador lo acompaña con el escudo por un lado: por dentro (lado del centro) o por fuera (lado de la línea de fondo). El jugador termina con la mano del lado contrario al escudo. Se alternan los lados y las filas.",
        rules: ["La mano de la bandeja es la del lado contrario al escudo", "El entrenador elige el lado en cada repetición", "Si termina con la mano equivocada, no cuenta"],
        cues: ["«¡Mano lejos!»", "«¡Cuerpo en el medio!»", "«¡Mirá de qué lado viene!»"],
        errors: ["Terminar siempre con la misma mano", "Llevar el balón al lado del escudo", "Alejarse del aro para esquivar el escudo"],
        corrections: ["Decidir mirando el escudo antes de recoger", "Pasar el balón al lado libre en la recogida", "Mantener la línea al aro y usar el cuerpo"],
        questions: ["¿Por qué conviene la mano lejos del defensor?", "¿Cuándo terminás con la mano interior?"],
        variants: ["Desde el ala izquierda", "Con contacto suave del escudo", "Desde el centro"],
        progressions: ["1 contra 1 desde el ala: el lado del defensor decide la mano"],
        regressions: ["El entrenador avisa con la voz de qué lado va"],
        evaluation: ["Mano correcta en 9 de 10", "7 de 10 encestes"],
        board: {
            id: "mano-escudo",
            title: "Mano lejos del escudo",
            intro: "El 1 penetra desde el ala derecha; el entrenador lo acompaña con el escudo por dentro.",
            spec: T.spec({ o1: O("1", 6.4, 2.6), e: E(6.0, 3.6) }, [
                { name: "Organización", note: "El 1 con balón en el ala; el entrenador a su lado, por dentro, con el escudo.", ball: "o1" },
                { name: "Penetración acompañada", note: "El 1 ataca el aro; el entrenador lo acompaña por el lado del centro.", strokes: [["dribble", "o1", [3.2, 4.6]], ["move", "e", [3.0, 5.6]]] },
                { name: "Mano exterior", note: "El escudo está por dentro: el 1 termina con la mano exterior, con el cuerpo en el medio.", strokes: [["shot", "o1", HOOP]] },
                { name: "Siguiente repetición", note: "Si el entrenador acompaña por fuera, termina con la mano interior.", ball: "o1", strokes: [["move", "o1", [6.4, 2.6], 0.8], ["move", "e", [6.8, 1.8], -0.6]] }
            ])
        }
    });

    add({
        id: "ej-mano-1c1-ala",
        name: "1 contra 1 desde el ala: el lado del defensor decide la mano",
        concepts: ["mano-finalizacion"],
        works: ["Elección de mano al finalizar", "Finalizar con un defensor encima", "1 contra 1"],
        short: "Elegir la mano en un 1 contra 1 real",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Ganar la posición en el 1 contra 1 y terminar con la mano lejos del defensor según de qué lado quedó.",
        secondary: ["Ganar el hombro del defensor", "Leer si quedó por dentro o por fuera", "Cambiar de mano en la recogida si hace falta"],
        players: "De 2 a 12, en parejas",
        organization: "Atacante con balón en el ala; defensor a un brazo. Se juega hasta canasta o pérdida.",
        development: "1 contra 1 con un máximo de tres botes. Al llegar al aro, el atacante termina con la mano del lado contrario al defensor. Canasta con la mano correcta: 2 puntos. Se juega a 5 y cambian.",
        rules: ["Máximo tres botes", "Canasta con la mano lejos del defensor: 2 puntos", "Otras canastas: 1 punto"],
        cues: ["«¡Ganá el hombro!»", "«¡¿Dónde está?!»", "«¡Mano lejos!»"],
        errors: ["Terminar con la mano cercana al defensor", "No ganar el hombro y chocar de frente", "Mirar el aro y no al defensor"],
        corrections: ["Último bote para sacarle el hombro", "Elegir la mano al recoger", "Mirar al defensor con la visión periférica"],
        questions: ["¿De qué lado quedó tu defensor?", "¿Qué mano te protegía mejor?"],
        variants: ["Desde el centro", "Con un ayudante", "Con salida desde la esquina"],
        progressions: ["Llevar la lectura al 2 contra 2"],
        regressions: ["El defensor sigue una consigna (siempre por dentro)"],
        evaluation: ["Mano correcta en 4 de 5 finalizaciones", "Canasta en la mitad de las posesiones"],
        board: {
            id: "mano-1c1-ala",
            title: "1 contra 1 y elección de mano",
            intro: "El 1 en el ala derecha con X1. La pizarra muestra la penetración por fuera con X1 por dentro.",
            spec: T.spec({ o1: O("1", 6.6, 2.2), x1: D("1", 5.6, 3.3) }, [
                { name: "Organización", note: "El 1 con balón en el ala; X1 a un brazo.", ball: "o1" },
                { name: "Ganar el hombro", note: "El 1 ataca por fuera, hacia la línea de fondo.", strokes: [["dribble", "o1", [3.4, 3.4], 0.8]] },
                { name: "X1 persigue por dentro", note: "X1 queda del lado del centro, un paso atrás.", strokes: [["rotation", "x1", [3.6, 4.6]]] },
                { name: "Mano exterior", note: "Con X1 por dentro, el 1 termina con la mano exterior y el cuerpo en el medio.", strokes: [["dribble", "o1", [2.2, 5.2]], ["shot", "o1", HOOP]] }
            ])
        }
    });

    // ------------------------------------------------------------------
    // Finalizaciones por encima de defensores: tablero alto y floater
    // ------------------------------------------------------------------
    add({
        id: "ej-tablero-alto-angulos",
        name: "Tablero alto desde los dos ángulos",
        concepts: ["high-glass"],
        works: ["Finalización alta al tablero", "Extensión del brazo", "Ángulo de entrada"],
        short: "Soltar arriba, por encima del cuadrado",
        cats: ["U13", "U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 1, max: 12, minutes: [6, 8],
        materials: ["Balones"], materialsText: "Un balón por jugador",
        etapa: "iniciacion", tipo: "analitico", solo: true,
        objective: "Soltar la bandeja lo más alto posible y apoyarla en el tablero por encima del cuadrado, desde los dos costados.",
        secondary: ["Extender el brazo completo", "Elegir el punto del tablero según el ángulo", "Saltar hacia arriba, no hacia adelante"],
        players: "De 1 a 12, en filas por aro",
        organization: "Dos filas: una en cada ala, a la altura de la línea de tiros libres.",
        development: "El jugador ataca con dos botes hacia el costado del aro, salta vertical y apoya el balón arriba del cuadrado del tablero, con el brazo estirado. Cambia de fila. Diez de cada lado.",
        rules: ["El balón toca el tablero por encima del cuadrado", "Salto vertical", "Se alterna el lado"],
        cues: ["«¡Arriba del cuadrado!»", "«¡Brazo largo!»", "«¡Subí, no te tires!»"],
        errors: ["Soltar bajo, a la altura de la cabeza", "Saltar hacia adelante y pasar de largo", "Pegarle fuerte al tablero"],
        corrections: ["Llevar el balón por encima del hombro en la recogida", "Último paso más corto para subir", "Apoyar suave, como dejándolo"],
        questions: ["¿Por qué conviene soltar alto?", "¿Dónde apuntás según el ángulo?"],
        variants: ["Desde la línea de fondo", "Con salto a dos pies", "Con la mano débil"],
        progressions: ["Tablero alto contra el taponador"],
        regressions: ["Sin bote, desde dos pasos"],
        evaluation: ["Balón arriba del cuadrado en 8 de 10", "7 de 10 encestes"],
        board: {
            id: "tablero-alto-angulos",
            title: "Tablero alto desde los dos ángulos",
            intro: "Una fila en cada ala, a la altura de la línea de tiros libres.",
            spec: T.spec({ o1: O("1", 5.8, 2.6), o2: O("2", 5.8, 12.4) }, [
                { name: "Organización", note: "El 1 en el ala derecha con balón; el 2 en el ala izquierda.", ball: "o1" },
                { name: "Ataque", note: "Dos botes hacia el costado del aro.", strokes: [["dribble", "o1", [2.8, 5.2]]] },
                { name: "Tablero alto", note: "Salto vertical y balón apoyado por encima del cuadrado.", strokes: [["shot", "o1", HOOP]] },
                { name: "Desde el otro lado", note: "Sale el 2 desde el ala izquierda; el 1 cambia de fila.", ball: "o2", strokes: [["dribble", "o2", [2.8, 9.8]], ["move", "o1", [6.4, 13.2], 1.2]] },
                { name: "Tablero alto", note: "Mismo gesto desde el otro ángulo.", strokes: [["shot", "o2", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-tablero-alto-taponador",
        name: "Tablero alto contra el taponador",
        concepts: ["high-glass"],
        works: ["Finalización alta al tablero", "Finalizar ante un defensor alto", "Proteger el balón"],
        short: "Subir el punto de suelta por encima de la mano",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Terminar arriba en el tablero, lejos de la mano del taponador que espera cerca del aro.",
        secondary: ["Soltar antes de que llegue la mano", "Cuerpo entre el taponador y el balón", "Elegir el punto del tablero"],
        players: "De 2 a 12, en parejas: atacante y taponador",
        organization: "Atacante con balón en el ala derecha. Taponador (preferentemente alto) al costado del aro.",
        development: "El atacante ataca el aro y termina alto en el tablero. El taponador salta a tapar con los brazos arriba. Primero el taponador solo levanta los brazos; después salta; al final puede tocar el balón.",
        rules: ["El taponador empieza quieto al costado del aro", "Tapón limpio: punto para la defensa", "Máximo dos botes"],
        cues: ["«¡Arriba y lejos!»", "«¡Cuerpo en el medio!»", "«¡Soltá antes!»"],
        errors: ["Soltar bajo, al alcance de la mano", "Acercar el balón al taponador", "Bajar el balón antes de subir"],
        corrections: ["Brazo completo y muñeca arriba", "Ir con la mano del lado contrario al taponador", "Subir el balón directo desde la recogida"],
        questions: ["¿Dónde está la mano del taponador cuando soltás?", "¿Qué punto del tablero elegís?"],
        variants: ["Taponador del otro lado del aro", "Desde el centro", "Con salto a dos pies"],
        progressions: ["Penetración ante dos pívots: tablero alto o pase"],
        regressions: ["El taponador solo levanta los brazos"],
        evaluation: ["Termina sin ser tapado en 7 de 10", "Suelta por encima del cuadrado"],
        board: {
            id: "tablero-alto-taponador",
            title: "Tablero alto contra el taponador",
            intro: "El 1 en el ala derecha; X5 espera al costado del aro.",
            spec: T.spec({ o1: O("1", 5.8, 2.6), x5: D("5", 2.0, 7.9) }, [
                { name: "Organización", note: "El 1 con balón en el ala; X5 al costado del aro.", ball: "o1" },
                { name: "Ataque", note: "Dos botes hacia el costado derecho del aro.", strokes: [["dribble", "o1", [2.8, 5.0]]] },
                { name: "X5 sale a tapar", note: "X5 se acerca y salta con los brazos arriba.", strokes: [["rotation", "x5", [2.0, 6.9]]] },
                { name: "Tablero alto", note: "El 1 suelta arriba, por encima del cuadrado, con el cuerpo entre X5 y el balón.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-tablero-alto-lectura",
        name: "Penetración ante dos pívots: tablero alto o pase",
        concepts: ["high-glass"],
        works: ["Finalización alta al tablero", "Lectura de la ayuda", "Pase al pívot"],
        short: "Terminar arriba o dar el pase al que quedó libre",
        cats: ["U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "Penetrar con un defensor detrás y un pívot rival cerca del aro: si el pívot sale a ayudar, pase a su hombre; si se queda, terminar alto en el tablero.",
        secondary: ["Leer al pívot rival al entrar en la zona", "Terminar arriba con el defensor persiguiendo", "Pase picado o bombeado al pívot propio"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Atacante con balón en el ala derecha y su defensor. Pívot atacante en la base izquierda, cerca del aro, con su defensor.",
        development: "El atacante penetra. El defensor del pívot decide: si sale a cerrar, el atacante pasa al pívot; si se queda con su hombre, el atacante termina alto en el tablero. Juego hasta canasta.",
        rules: ["Máximo tres botes", "El pívot atacante no sale de la zona cercana al aro", "Rebote ofensivo vivo"],
        cues: ["«¡Mirá al pívot!»", "«¡Si sale, pasá!»", "«¡Si se queda, arriba!»"],
        errors: ["Forzar la finalización con el pívot rival encima", "Pase alto que intercepta el pívot rival", "Soltar bajo con el defensor persiguiendo"],
        corrections: ["Decidir al entrar en la zona", "Pase picado por debajo de los brazos", "Tablero alto, lejos de los dos defensores"],
        questions: ["¿Qué hizo el pívot rival?", "¿Cuál era la opción más fácil?"],
        variants: ["Desde el centro", "El defensor del atacante puede ayudar", "Con un tirador en la esquina"],
        progressions: ["Llevar la lectura al 3 contra 3"],
        regressions: ["El pívot rival sigue una consigna"],
        evaluation: ["Decisión correcta en 4 de 5", "Finalización alta sin tapón"],
        board: {
            id: "tablero-alto-lectura",
            title: "Tablero alto o pase al pívot",
            intro: "El 1 penetra desde el ala derecha con X1. El 5 cerca del aro, en la base izquierda, con X5.",
            spec: T.spec({ o1: O("1", 6.2, 2.4), x1: D("1", 5.4, 3.0), o5: O("5", 1.6, 10.6), x5: D("5", 2.4, 9.8) }, [
                { name: "Organización", note: "El 1 con balón y X1. El 5 en la base izquierda con X5.", ball: "o1" },
                { name: "Penetración", note: "El 1 gana el paso a X1 y ataca el costado del aro; X1 persigue.", strokes: [["dribble", "o1", [2.8, 5.0]], ["rotation", "x1", [3.8, 4.6]]] },
                { name: "Lectura: X5 se queda", note: "X5 no sale a ayudar: se queda con el 5." },
                { name: "Tablero alto", note: "El 1 termina arriba en el tablero, lejos de X1. Si X5 hubiera salido, era pase al 5.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-floater-escudo",
        name: "Floater por encima del escudo",
        concepts: ["floater"],
        works: ["Floater", "Suelta temprana", "Parábola alta"],
        short: "Soltar alto y antes del pívot",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [6, 8],
        materials: ["Balones", "Escudo de contacto"], materialsText: "Un balón por jugador; un escudo (o un palo) que el entrenador sostiene arriba",
        etapa: "iniciacion", tipo: "analitico",
        objective: "Lanzar el floater: soltar con una mano desde 3 o 4 metros, con una parábola alta que pasa por encima del brazo del pívot.",
        secondary: ["Despegar con un pie o con los dos", "Suelta suave con la yema de los dedos", "Parábola alta"],
        players: "De 2 a 12: entrenador con escudo y el resto en fila",
        organization: "Fila arriba. El entrenador delante del aro, con el escudo levantado como si fuera el brazo del pívot.",
        development: "El jugador bota hacia la zona y, a 3 o 4 metros del aro, despega y suelta el floater por encima del escudo. Primero desde un pie, después desde los dos. Cada jugador hace diez y rota.",
        rules: ["Se suelta antes de llegar al escudo", "El balón pasa por encima del escudo", "Una mano"],
        cues: ["«¡Soltá antes!»", "«¡Arriba y suave!»", "«¡Dedos!»"],
        errors: ["Llegar hasta el escudo y chocar", "Parábola plana que pega en el escudo", "Empujar con la palma"],
        corrections: ["Marcar el lugar de despegue con un cono", "Pensar en tirar por encima de un árbol", "Soltar con la yema de los dedos"],
        questions: ["¿Por qué soltás antes del pívot?", "¿Qué despegue te da más control?"],
        variants: ["Desde el ala", "Runner: sin frenar, en plena carrera", "Con el entrenador saltando"],
        progressions: ["Floater ante el pívot que espera"],
        regressions: ["Sin bote, desde parado a 2 metros"],
        evaluation: ["Pasa por encima del escudo en 9 de 10", "5 de 10 encestes"],
        board: {
            id: "floater-escudo",
            title: "Floater por encima del escudo",
            intro: "El 1 arriba; el entrenador delante del aro con el escudo levantado.",
            spec: T.spec({ o1: O("1", 9.0, 7.5), e: E(2.8, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con balón; el entrenador delante del aro con el escudo arriba.", ball: "o1" },
                { name: "Bote a la zona", note: "El 1 bota hasta 3 o 4 metros del aro.", strokes: [["dribble", "o1", [5.0, 7.5]]] },
                { name: "Floater", note: "Despega antes del escudo y suelta alto, con una mano.", strokes: [["shot", "o1", HOOP]] },
                { name: "Desde el ala", note: "Siguiente repetición desde el ala, despegando con los dos pies.", ball: "o1", strokes: [["move", "o1", [6.4, 3.4], 0.8]] }
            ])
        }
    });

    add({
        id: "ej-floater-pivot",
        name: "Floater ante el pívot que espera",
        concepts: ["floater"],
        works: ["Floater", "Lectura de la distancia", "Finalizar ante un defensor alto"],
        short: "Tirar antes de que el pívot llegue",
        cats: ["U15", "U17", "U19", "Mayores"], level: "Intermedio", min: 2, max: 12, minutes: [8, 10],
        materials: ["Balones"], materialsText: "Un balón por pareja",
        etapa: "oposicion", tipo: "oposicion-progresiva", opposition: true,
        objective: "Lanzar el floater cuando un pívot rival espera en el aro, desde la distancia en la que todavía no puede tapar.",
        secondary: ["Medir la distancia con el pívot", "Soltar sin frenar del todo", "Parábola que supera el brazo"],
        players: "De 2 a 12, en parejas: atacante y pívot",
        organization: "Atacante con balón arriba. Pívot rival delante del aro.",
        development: "El atacante penetra. El pívot espera y sale a tapar cuando el atacante entra en la zona. El atacante suelta el floater antes de que el pívot llegue. Primero el pívot solo levanta los brazos; después salta.",
        rules: ["El pívot no sale de la zona", "Tapón: punto para la defensa", "Máximo tres botes"],
        cues: ["«¡Medí al pívot!»", "«¡Antes de que llegue!»", "«¡Arriba!»"],
        errors: ["Entrar demasiado y quedar a su alcance", "Frenar del todo y dar tiempo", "Parábola baja"],
        corrections: ["Despegar a 3 o 4 metros", "Suelta en el ritmo del bote", "Muñeca alta"],
        questions: ["¿A qué distancia está el pívot cuando soltás?", "¿Qué pasa si entrás un paso más?"],
        variants: ["Desde el ala", "Con un defensor persiguiendo", "Floater desde dos pies"],
        progressions: ["Floater o pase según el pívot"],
        regressions: ["El pívot solo levanta los brazos"],
        evaluation: ["Floater sin tapón en 7 de 10", "Despegue a la distancia correcta"],
        board: {
            id: "floater-pivot",
            title: "Floater ante el pívot",
            intro: "El 1 arriba con balón; X5 espera delante del aro.",
            spec: T.spec({ o1: O("1", 9.2, 7.0), x5: D("5", 2.4, 7.5) }, [
                { name: "Organización", note: "El 1 arriba con balón; X5 delante del aro.", ball: "o1" },
                { name: "Penetración", note: "El 1 ataca la zona.", strokes: [["dribble", "o1", [5.2, 7.2]]] },
                { name: "X5 sale", note: "X5 da un paso para tapar.", strokes: [["rotation", "x5", [3.2, 7.4]]] },
                { name: "Floater", note: "El 1 suelta alto antes de que X5 llegue.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    add({
        id: "ej-floater-lectura",
        name: "Floater o pase según el pívot",
        concepts: ["floater"],
        works: ["Floater", "Lectura del pívot rival", "Pase al pívot propio"],
        short: "Elegir entre el floater y el pase",
        cats: ["U17", "U19", "Mayores"], level: "Intermedio", min: 4, max: 12, minutes: [10, 12],
        materials: ["Balones"], materialsText: "Un balón por grupo",
        etapa: "transferencia", tipo: "situacion-real", opposition: true,
        objective: "En la penetración, tirar el floater si el pívot rival se queda en el aro, o pasar a su hombre si sale a frenar el balón.",
        secondary: ["Leer al pívot rival a tiempo", "Pase bombeado o picado al pívot propio", "Floater sin frenar"],
        players: "De 4 a 12: dos atacantes y dos defensores",
        organization: "Atacante con balón arriba y su defensor. Pívot atacante en el bloque bajo con su defensor.",
        development: "El atacante penetra por el centro. Si el defensor del pívot se queda en el aro, floater. Si sale a frenar el balón, pase al pívot que queda libre. Juego hasta canasta. Rotan los roles.",
        rules: ["Máximo tres botes", "Canasta de floater: 2 puntos; tras pase: 2 puntos", "Pérdida por pase forzado: punto para la defensa"],
        cues: ["«¡Leé al grande!»", "«¡Si se queda, floater!»", "«¡Si sale, pasá!»"],
        errors: ["Tirar el floater con el pívot ya encima", "No ver al pívot propio libre", "Frenar y dar tiempo a la defensa"],
        corrections: ["Mirar al pívot rival al cruzar la línea de tiros libres", "Pase en el ritmo del bote", "Decidir antes de recoger"],
        questions: ["¿Qué te dio el pívot rival?", "¿Cuándo conviene el pase?"],
        variants: ["Desde el ala", "Con un tirador en la esquina", "El defensor del atacante puede ayudar"],
        progressions: ["Llevar la lectura al pick and roll"],
        regressions: ["El pívot rival sigue una consigna"],
        evaluation: ["Decisión correcta en 4 de 5", "Floater sin frenar"],
        board: {
            id: "floater-lectura",
            title: "Floater o pase",
            intro: "El 1 penetra desde arriba con X1. El 5 en el bloque bajo derecho con X5.",
            spec: T.spec({ o1: O("1", 9.4, 7.6), x1: D("1", 8.4, 6.8), o5: O("5", 2.6, 5.2), x5: D("5", 2.2, 6.0) }, [
                { name: "Organización", note: "El 1 con balón y X1. El 5 en el bloque bajo derecho con X5.", ball: "o1" },
                { name: "Penetración", note: "El 1 supera a X1 y ataca el centro de la zona.", strokes: [["dribble", "o1", [5.2, 7.8]], ["rotation", "x1", [6.8, 7.0]]] },
                { name: "Lectura: X5 se queda", note: "X5 se queda en el aro, con el 5." },
                { name: "Floater", note: "El 1 suelta el floater sin frenar. Si X5 hubiera salido al balón, era pase al 5.", strokes: [["shot", "o1", HOOP]] }
            ])
        }
    });

    return T.library({
        id: "biblioteca-finalizaciones",
        area: "finalizaciones",
        name: "Finalizaciones",
        subtitle: "Ejercicios para terminar cerca del aro: con contacto, cambiando de dirección, eligiendo la mano y por encima de los defensores, con su pizarra y su etapa metodológica.",
        updated: "2026-11-29",
        defs: defs
    });
});
