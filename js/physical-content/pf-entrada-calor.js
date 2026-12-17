/*
 * Basket Lab · Preparación física · Entrada en calor
 *
 * Ejercicios generales y específicos para preparar músculos, articulaciones y los movimientos
 * propios del básquet: movilidad articular, carrera progresiva, desplazamientos y secuencias
 * combinadas. Propuestas de Basket Lab. Prioridad: sin materiales.
 *
 * Pizarras: media cancha girada. En la imagen el fondo queda arriba (x = 0) y la línea central
 * abajo (x = 14); y = 0 es la banda de la derecha y y = 15 la de la izquierda.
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

    add({
        id: "pfe-movilidad-articular",
        name: "Movilidad articular de pies a cabeza",
        short: "Recorrer todas las articulaciones en orden",
        caps: ["movilidad", "coordinacion"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [4, 5],
        players: "Todo el grupo, en semicírculo frente al entrenador",
        space: "Un sector de la cancha",
        objective: "Preparar tobillos, rodillas, cadera, columna, hombros y cuello con movimientos circulares y amplios, de abajo hacia arriba, antes de cualquier carrera intensa.",
        organization: "Semicírculo frente al entrenador, que hace los movimientos a la vez que el grupo.",
        development: "Ocho movimientos de 8 repeticiones cada uno, en orden: 1) círculos de tobillo apoyando la punta del pie (cada pie, en los dos sentidos); 2) flexión y extensión de rodillas con las manos sobre ellas; 3) círculos de cadera con las manos en la cintura; 4) «abrir la puerta»: rodilla al pecho y llevarla hacia afuera (cada pierna); 5) rotación de tronco con brazos sueltos; 6) inclinaciones laterales de tronco; 7) círculos de hombros adelante y atrás, después de brazos completos; 8) cuello: mirar a un lado y al otro y asentir suave (nunca círculos completos rápidos).",
        dose: { r: "8 por movimiento y lado", s: "1", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "6 por movimiento", s: "1", i: "Baja", n: "Ponerle nombre a cada movimiento («el limpiaparabrisas», «la puerta») y que el grupo cuente en voz alta." },
            { a: "U13 U15 U17 Mayores", r: "8 a 10 por movimiento", s: "1", i: "Baja", n: "Ampliar el rango en cada repetición." }
        ],
        technique: ["Movimientos lentos y cada vez más amplios", "Sin dolor: se busca el rango cómodo y se amplía de a poco", "Respiración tranquila", "Postura alta en los movimientos de pie"],
        errors: ["Movimientos rápidos y cortos", "Círculos de cuello bruscos", "Saltear articulaciones (casi siempre tobillos y cadera)"],
        corrections: ["Contar despacio «uno… y dos…»", "En el cuello, solo giros y asentir", "Seguir siempre el mismo orden de abajo hacia arriba"],
        variants: ["Mientras se camina en círculo", "En parejas: uno propone el movimiento y el otro lo sigue"],
        progressions: ["Combinar dos articulaciones a la vez (tobillo + círculos de brazos)", "Hacerlo apoyado en un solo pie (equilibrio)"],
        regressions: ["Menos movimientos (tobillo, cadera, tronco, hombros)", "Con apoyo en un compañero para los de pierna"],
        noBoard: "Ejercicio en el lugar, guiado por el entrenador."
    });

    add({
        id: "pfe-estocada-rotacion",
        name: "Estocada caminando con rotación de tronco",
        short: "Movilidad de cadera y columna torácica en movimiento",
        caps: ["movilidad", "estabilidad", "equilibrio"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Movilizar los flexores de la cadera y la columna torácica mientras se controla la rodilla en la estocada.",
        organization: "Filas detrás de la línea lateral; ida con el ejercicio y vuelta trotando.",
        development: "Paso largo hacia adelante bajando hasta que la rodilla de atrás quede a un palmo del piso. Abajo, girar el tronco hacia el lado de la pierna adelantada con los brazos extendidos al frente (como sosteniendo un volante). Volver al centro, subir y dar el siguiente paso con la otra pierna.",
        dose: { r: "8 a 10 estocadas (un ancho de cancha)", s: "2", rec: "La vuelta trotando", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "6 estocadas", s: "2", rec: "La vuelta caminando", i: "Baja", n: "Estocada más corta y rotación con las manos en el pecho." },
            { a: "U15 U17 Mayores", r: "10 estocadas", s: "2", rec: "La vuelta trotando", i: "Baja a moderada", n: "Pausa de 2 s en la rotación." }
        ],
        technique: ["Rodilla de adelante sobre el pie, apuntando al frente", "Tronco alto antes de girar", "Gira el pecho, no solo los brazos", "Subir empujando con el talón de adelante"],
        errors: ["Rodilla de adelante que se va hacia adentro", "Inclinar el tronco adelante", "Girar solo los hombros sin mover el pecho"],
        corrections: ["Pedir que la rodilla apunte al dedo gordo del pie", "Consigna «cabeza alta, mirá adelante antes de girar»", "Que el ombligo quede al frente y el esternón gire"],
        variants: ["Estocada con brazo arriba del mismo lado de la pierna de atrás (estira el flexor)", "Estocada hacia atrás con rotación"],
        progressions: ["Sumar alcance al piso con el codo por dentro del pie de adelante", "Pausa de 3 s abajo"],
        regressions: ["Estocada estática, sin avanzar", "Sin rotación"],
        noBoard: "Recorrido en línea recta."
    });

    add({
        id: "pfe-puerta-cadera",
        name: "Abrir y cerrar la puerta caminando",
        short: "Movilidad de cadera en rotación, en movimiento",
        caps: ["movilidad", "equilibrio"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Movilizar la cadera en rotación externa e interna, imprescindible para los cambios de dirección y los desplazamientos defensivos.",
        organization: "Filas en la línea lateral; ida con el ejercicio, vuelta con la variante.",
        development: "Ida, «abrir la puerta»: caminando, subir la rodilla al frente hasta la altura de la cadera y llevarla hacia afuera en un círculo amplio antes de apoyar. Vuelta, «cerrar la puerta»: subir la rodilla por el costado (hacia afuera) y traerla hacia el frente antes de apoyar.",
        dose: { r: "1 ancho de ida y 1 de vuelta", s: "2", rec: "Sin pausa", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "1 ida y 1 vuelta", s: "1 a 2", i: "Baja", n: "Se puede apoyar la mano en el hombro de un compañero que camina al lado." },
            { a: "U13 U15 U17 Mayores", r: "1 ida y 1 vuelta", s: "2", i: "Baja", n: "Sumar elevación de talón en el pie de apoyo." }
        ],
        technique: ["Tronco alto, no se inclina para compensar", "Círculo amplio y lento", "Pie de apoyo firme, rodilla apenas flexionada"],
        errors: ["Inclinar el tronco hacia el lado contrario", "Círculos pequeños y rápidos", "Perder el equilibrio y apoyar de golpe"],
        corrections: ["Mirar al frente, manos en la cintura", "Pedir que la rodilla dibuje un círculo «grande como una pelota de básquet»", "Bajar la velocidad de marcha"],
        variants: ["En el lugar, apoyado en un compañero", "Desplazándose hacia atrás"],
        progressions: ["En puntas de pie sobre la pierna de apoyo", "Con pausa de 2 s con la rodilla arriba"],
        regressions: ["En el lugar con apoyo", "Círculo solo hacia afuera"],
        noBoard: "Recorrido en línea recta."
    });

    add({
        id: "pfe-cadera-90-90",
        name: "Cadera 90/90 con cambio de lado",
        short: "Rotación de cadera sentado, controlada",
        caps: ["movilidad"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, sentados en el piso",
        space: "En el piso",
        objective: "Mejorar la rotación interna y externa de las dos caderas, una limitación frecuente en jugadores que pasan muchas horas sentados.",
        organization: "Sentados en el piso con una pierna adelante y otra al costado, las dos rodillas dobladas a 90° (forma de «Z»).",
        development: "Con el tronco alto y las manos apoyadas atrás, girar las dos rodillas hacia el otro lado como un limpiaparabrisas hasta quedar en la posición 90/90 contraria. Pausa de 2 s inclinando el pecho hacia la rodilla de adelante. Volver al otro lado. Cuando sale bien, se intenta sin apoyar las manos.",
        dose: { r: "8 cambios por lado", s: "2", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U13 U15", r: "6 cambios con manos apoyadas", s: "2", rec: "20 s", i: "Baja" },
            { a: "U17 Mayores", r: "8 cambios sin manos", s: "2", rec: "20 s", i: "Baja", n: "Sumar pausa de 3 s inclinado sobre la rodilla de adelante." }
        ],
        technique: ["Tronco alto y largo", "Las dos rodillas giran a la vez", "Pausa e inclinación con la espalda recta, no curvada"],
        errors: ["Redondear la espalda", "Levantar la cola del piso para girar", "Forzar con dolor en la rodilla"],
        corrections: ["Manos atrás y pecho abierto", "Reducir el giro hasta que la cola quede apoyada", "Separar más los pies si molesta la rodilla"],
        variants: ["Con los brazos cruzados", "Con elevación de la rodilla de atrás al final"],
        progressions: ["Sin manos y pasando a arrodillado desde la posición 90/90"],
        regressions: ["Con manos atrás y pies más separados", "Solo el giro, sin inclinación"],
        noBoard: "Ejercicio sentado en el piso."
    });

    add({
        id: "pfe-tobillo-estocada",
        name: "Movilidad de tobillo: rodilla adelante en media estocada",
        short: "Ganar flexión de tobillo para frenar y saltar mejor",
        caps: ["movilidad", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [2, 3],
        players: "Todo el grupo",
        space: "En el piso, junto a una línea de la cancha",
        objective: "Mejorar la flexión dorsal del tobillo (la rodilla que avanza sobre el pie), clave para aterrizar, frenar y defender en posición baja sin cargar la rodilla.",
        organization: "En media estocada (una rodilla en el piso), con el pie de adelante sobre una línea de la cancha.",
        development: "Sin despegar el talón de adelante, llevar la rodilla hacia adelante por encima del dedo gordo y volver. A las 5 repeticiones, sostener 5 segundos en la posición más adelantada. Después, la rodilla va hacia el dedo chico y hacia el dedo gordo alternando. Cambiar de pierna.",
        dose: { r: "10 por pierna + 2 sostenidas de 5 s", s: "2", rec: "Cambio de pierna", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "8 por pierna", s: "2", i: "Baja", n: "Dibujar con tiza o con la mirada «el camino de la rodilla»." },
            { a: "U15 U17 Mayores", r: "10 por pierna + sostenidas", s: "2", i: "Baja", n: "Medir la distancia pie–línea y tratar de mejorarla en el mes." }
        ],
        technique: ["Talón de adelante pegado al piso", "La rodilla avanza en línea con el pie", "Tronco alto"],
        errors: ["Despegar el talón", "Rodilla que cae hacia adentro", "Rebotar con fuerza"],
        corrections: ["Pedir «talón clavado»", "Apuntar la rodilla al segundo dedo del pie", "Movimiento lento y con pausa"],
        variants: ["De pie, con el pie a un palmo de la pared y la rodilla que la toca", "Con las manos empujando suave la rodilla hacia adelante"],
        progressions: ["Alejar el pie de la línea de referencia de a 1 cm"],
        regressions: ["Menos recorrido y apoyo de las manos en el piso"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfe-soldadito",
        name: "Soldadito: patada recta al frente caminando",
        short: "Estiramiento dinámico de isquiotibiales",
        caps: ["movilidad", "coordinacion", "equilibrio"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [2, 3],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Preparar la parte posterior del muslo con un estiramiento dinámico, controlado y sin rebotes.",
        organization: "Filas en la línea lateral; ida con el ejercicio y vuelta trotando.",
        development: "Caminando, elevar una pierna estirada al frente hasta donde llegue cómodamente mientras se estira el brazo contrario para tocar la punta del pie. Bajar, dar un paso y repetir con la otra pierna. La altura aumenta de a poco a lo largo del recorrido.",
        dose: { r: "1 ancho de cancha (10 a 12 patadas)", s: "2", rec: "La vuelta trotando", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "8 patadas", s: "2", i: "Baja", n: "Tocar la mano estirada a la altura de la cadera, no el pie." },
            { a: "U13 U15 U17 Mayores", r: "10 a 12 patadas", s: "2", i: "Baja a moderada", n: "Terminar con la pierna a la altura del hombro si la movilidad lo permite." }
        ],
        technique: ["Pierna que sube estirada, sin patear con impulso", "Tronco alto: no se dobla para alcanzar el pie", "Pie de apoyo firme, puede subir en punta"],
        errors: ["Patear rápido y con rebote", "Encorvar la espalda", "Doblar la rodilla de apoyo"],
        corrections: ["Subir en 1 segundo y bajar en 1 segundo", "Llevar la mano a la pierna, no la espalda a la mano", "Pierna de apoyo estirada"],
        variants: ["Patada hacia afuera cruzando la mano", "En el lugar alternando"],
        progressions: ["Con elevación en puntas del pie de apoyo", "Hacia atrás"],
        regressions: ["Altura de rodilla", "Caminata con mano en un compañero"],
        noBoard: "Recorrido en línea recta."
    });

    add({
        id: "pfe-gusano",
        name: "Gusano con flexión de brazos",
        short: "Movilidad de cadena posterior y activación de hombros",
        caps: ["movilidad", "fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha o 6 metros por jugador",
        objective: "Movilizar isquiotibiales y pantorrillas mientras se activan hombros y core al caminar con las manos hasta la plancha.",
        organization: "Filas en la línea lateral; cada jugador avanza a su ritmo.",
        development: "De pie, flexionar el tronco y apoyar las manos en el piso con las piernas lo más estiradas posible. Caminar con las manos hacia adelante hasta quedar en plancha alta. Hacer una flexión de brazos. Caminar con los pies (pasitos cortos, piernas estiradas) hasta acercarlos a las manos. Ponerse de pie y repetir.",
        dose: { r: "6 gusanos", s: "2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "4 gusanos sin flexión", s: "2", rec: "30 s", i: "Baja", n: "Se permite doblar las rodillas para apoyar las manos." },
            { a: "U15 U17", r: "6 con flexión", s: "2", rec: "30 s", i: "Moderada" },
            { a: "Mayores", r: "6 con flexión y elevación de un brazo en plancha", s: "2", rec: "30 s", i: "Moderada" }
        ],
        technique: ["En la plancha, cuerpo recto de cabeza a talones", "Pasitos cortos de pies con piernas estiradas", "Manos bajo los hombros al hacer la flexión"],
        errors: ["Cadera caída en la plancha", "Doblar mucho las rodillas al caminar con los pies", "Avanzar las manos demasiado lejos (se hunde la zona lumbar)"],
        corrections: ["Apretar glúteos y abdomen en la plancha", "Acercar los pies solo hasta donde se pueda con piernas estiradas", "Frenar las manos cuando los hombros están sobre ellas"],
        variants: ["Con rotación: en plancha, llevar un brazo al techo", "Gusano hacia atrás"],
        progressions: ["Flexión con palmada (solo adultos y con buena técnica)", "Dos flexiones por gusano"],
        regressions: ["Sin flexión", "Rodillas apoyadas en la plancha"],
        noBoard: "Recorrido individual en línea recta."
    });

    add({
        id: "pfe-mejor-estiramiento",
        name: "Secuencia «el mejor estiramiento»",
        short: "Cadera, isquios y torácica en un solo movimiento",
        caps: ["movilidad", "estabilidad"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo",
        space: "En el lugar o avanzando a lo ancho de la cancha",
        objective: "Movilizar en un solo patrón la cadera, la columna torácica y la parte posterior de las piernas, ideal cuando hay poco tiempo de entrada en calor.",
        organization: "Cada jugador con 3 metros libres adelante.",
        development: "1) Estocada larga hacia adelante con la pierna derecha y las dos manos al piso por dentro del pie. 2) Llevar el codo derecho hacia el empeine (pausa de 1 s). 3) Girar el tronco y estirar el brazo derecho hacia el techo, mirando la mano. 4) Volver la mano al piso, estirar la pierna de adelante levantando la punta del pie (cadera atrás). 5) Ponerse de pie y repetir con la otra pierna.",
        dose: { r: "4 a 5 por lado", s: "1", i: "Baja" },
        loads: [
            { a: "U13 U15", r: "3 por lado", s: "1", i: "Baja", n: "Enseñar cada paso por separado antes de encadenarlos." },
            { a: "U17 Mayores", r: "5 por lado", s: "1", i: "Baja", n: "Respiración profunda en el giro." }
        ],
        technique: ["Rodilla de atrás estirada en la estocada", "En el giro, el pecho se abre hacia el techo", "Al estirar la pierna de adelante, cadera hacia atrás y espalda recta"],
        errors: ["Estocada corta y apoyar la rodilla de atrás", "Girar solo el brazo", "Redondear la espalda al estirar la pierna"],
        corrections: ["Paso más largo", "Seguir la mano con la mirada", "Pedir «cola atrás, pecho largo»"],
        variants: ["Avanzando a lo ancho de la cancha", "Con la rodilla de atrás apoyada (más fácil)"],
        progressions: ["Pausa de 3 s en cada posición"],
        regressions: ["Solo pasos 1, 3 y 5", "Rodilla de atrás apoyada"],
        noBoard: "Secuencia individual en el lugar."
    });

    add({
        id: "pfe-carrera-progresiva",
        name: "Carrera progresiva por tramos (50 – 70 – 90 %)",
        short: "Elevar la intensidad de la carrera de forma escalonada",
        caps: ["velocidad", "resistencia"], mode: "grupal", equip: ["conos"],
        materialsText: "4 conos para marcar los tramos",
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 6],
        players: "Todo el grupo, en 3 o 4 olas",
        space: "Cancha completa a lo largo",
        objective: "Preparar al organismo para esfuerzos de velocidad subiendo la intensidad de carrera de a poco en tramos marcados.",
        organization: "Grupos (olas) de 4 a 6 jugadores en la línea de fondo. Conos en la línea de tiros libres, en la central y en el tiro libre contrario.",
        development: "Cada ola recorre la cancha a lo largo: del fondo al primer cono al 50 % (trote suave), del primer al segundo cono al 70 % (carrera fluida), del segundo al tercero al 90 % (rápido pero relajado), y desde el último cono, desaceleración progresiva hasta el fondo. Se vuelve caminando por la banda. Sale la ola siguiente cuando la anterior pasa la mitad.",
        dose: { r: "1 largo de cancha", s: "4 a 6", rec: "La vuelta caminando (≈ 40 s)", i: "Progresiva hasta alta" },
        loads: [
            { a: "U11 U13", r: "1 largo al 50–70 %", s: "3 a 4", rec: "La vuelta caminando", i: "Moderada", n: "No llegar al 90 %: se busca carrera relajada." },
            { a: "U15 U17 Mayores", r: "1 largo 50–70–90 %", s: "5 a 6", rec: "La vuelta caminando", i: "Progresiva hasta alta" }
        ],
        technique: ["Relajar hombros y cara al acelerar", "Brazos acompañan el aumento de velocidad", "Frenar en varios pasos, no de golpe"],
        errors: ["Ir al máximo desde el principio", "Frenar con un solo apoyo", "Tensión en hombros y cuello"],
        corrections: ["El entrenador marca el ritmo con la voz en cada cono", "Pedir 4 o 5 pasos de frenado", "«Velocidad con la cara floja»"],
        variants: ["Ida de frente y vuelta de espaldas al 50 %", "Último tramo con cambio de dirección"],
        progressions: ["Agregar un tramo al 95 % en las últimas series"],
        regressions: ["Solo 50 y 70 %", "Media cancha"],
        board: {
            id: "pfe-progresiva",
            title: "Carrera progresiva",
            intro: "Cancha completa. Los conos marcan los cambios de intensidad.",
            spec: S({ o1: O("1", 0.6, 4), o2: O("2", 0.6, 7.5), o3: O("3", 0.6, 11) }, [
                { name: "50 %", note: "Del fondo al primer cono: trote suave.", strokes: [["move", "o1", [5.8, 4]], ["move", "o2", [5.8, 7.5]], ["move", "o3", [5.8, 11]]], texts: [{ x: 3, y: 13.5, text: "50 %", size: "s" }] },
                { name: "70 %", note: "Hasta la mitad de la cancha: carrera fluida.", strokes: [["move", "o1", [14, 4]], ["move", "o2", [14, 7.5]], ["move", "o3", [14, 11]]], texts: [{ x: 10, y: 13.5, text: "70 %", size: "s" }] },
                { name: "90 %", note: "Hasta el tiro libre contrario: rápido y relajado.", strokes: [["cut", "o1", [22.2, 4]], ["cut", "o2", [22.2, 7.5]], ["cut", "o3", [22.2, 11]]], texts: [{ x: 18, y: 13.5, text: "90 %", size: "s" }] },
                { name: "Frenado y vuelta", note: "Desaceleración en varios pasos hasta el fondo y vuelta caminando por la banda.", strokes: [["move", "o1", [27.4, 4]], ["move", [27.4, 0.6], [1, 0.6]]], texts: [{ x: 25, y: 13.5, text: "frenar", size: "s" }] }
            ], { view: FULL, cones: [[5.8, 2], [14, 2], [22.2, 2], [5.8, 13], [14, 13], [22.2, 13]] })
        }
    });

    add({
        id: "pfe-lateral-banda",
        name: "Desplazamiento lateral defensivo con cambio de ritmo",
        short: "Preparar aductores y la posición defensiva",
        caps: ["agilidad", "coordinacion", "movilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "2 conos por fila",
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [3, 5],
        players: "Todo el grupo, en filas",
        space: "A lo largo de media cancha",
        objective: "Preparar la musculatura de la cadera y las piernas para el desplazamiento defensivo, con ritmo creciente y un cambio de ritmo marcado.",
        organization: "Filas en la línea de fondo, mirando hacia la banda. Un cono en la línea de tiros libres y otro en la central.",
        development: "Desplazamiento lateral en posición defensiva hasta el primer cono a ritmo suave; desde el primer cono hasta el segundo, a ritmo rápido. Vuelta mirando hacia el otro lado, así se trabajan los dos sentidos.",
        dose: { r: "Ida y vuelta", s: "3", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "Ida y vuelta, ritmo suave", s: "2", rec: "30 s", i: "Baja a moderada", n: "Contar «empujo–acerco»." },
            { a: "U15 U17 Mayores", r: "Ida y vuelta con cambio de ritmo", s: "3", rec: "20 s", i: "Moderada" }
        ],
        technique: ["Empujar con el pie de atrás, no tirar con el de adelante", "Pies a la distancia de los hombros: nunca se juntan", "Cadera baja y estable: la cabeza no sube y baja", "Manos activas, a la altura del pecho"],
        errors: ["Juntar o cruzar los pies", "Saltar en vez de desplazarse", "Erguirse al acelerar"],
        corrections: ["Pedir «pies de pato»: anchos todo el tiempo", "Mantener la cabeza a la misma altura, como debajo de un techo", "Bajar el ritmo si se pierde la posición"],
        variants: ["Con cambio de dirección cada 3 desplazamientos", "Con cierre de pasos en el último cono (closeout)"],
        progressions: ["Cambio de ritmo a la señal del entrenador", "Agregar un sprint de 3 m al final"],
        regressions: ["Ritmo suave todo el recorrido", "Caminando en posición baja"],
        board: {
            id: "pfe-lateral",
            title: "Lateral con cambio de ritmo",
            intro: "Filas en el fondo. Primer tramo suave, segundo tramo rápido.",
            spec: S({ o1: O("1", 0.6, 3), o2: O("2", 0.6, 12) }, [
                { name: "Tramo suave", note: "Lateral en posición defensiva hasta el primer cono.", strokes: [["move", "o1", [5.8, 3]], ["move", "o2", [5.8, 12]]], texts: [{ x: 3.2, y: 7.5, text: "suave", size: "s" }] },
                { name: "Tramo rápido", note: "Del primer cono a la línea central, ritmo rápido sin perder la posición.", strokes: [["cut", "o1", [13.5, 3]], ["cut", "o2", [13.5, 12]]], texts: [{ x: 9.8, y: 7.5, text: "rápido", size: "s" }] }
            ], { cones: [[5.8, 2], [13.5, 2], [5.8, 13], [13.5, 13]] })
        }
    });

    add({
        id: "pfe-carioca",
        name: "Carioca (paso cruzado lateral)",
        short: "Coordinación y rotación de cadera en desplazamiento",
        caps: ["coordinacion", "movilidad", "agilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [2, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Preparar la cadera para rotar con rapidez y entrenar la coordinación de piernas cruzadas sin perder el ritmo.",
        organization: "Filas en la línea lateral, mirando hacia el fondo.",
        development: "Desplazamiento lateral cruzando la pierna de atrás por delante y por detrás de la de adelante, alternando, mientras los hombros miran siempre al mismo lado. En la vuelta se cambia el sentido. Primera serie lenta y amplia; segunda serie con la rodilla que cruza por adelante subiendo rápido.",
        dose: { r: "Ida y vuelta", s: "2", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "Ida y vuelta, lento", s: "2", rec: "20 s", i: "Baja", n: "Enseñar primero solo el cruce por delante." },
            { a: "U15 U17 Mayores", r: "Ida y vuelta, rápido con rodilla alta", s: "2", rec: "20 s", i: "Moderada" }
        ],
        technique: ["Hombros quietos mirando al frente", "La cadera gira, el tronco no", "Apoyos en la parte delantera del pie"],
        errors: ["Girar todo el cuerpo con las piernas", "Pisar los propios pies", "Mirar al piso"],
        corrections: ["Brazos abiertos en cruz como referencia", "Ir más despacio y amplio", "Mirar un punto fijo al frente"],
        variants: ["Carioca corto y muy rápido", "Carioca con rodilla alta en el cruce delantero"],
        progressions: ["Cambio de sentido a la señal"],
        regressions: ["Solo cruce por delante (paso cruzado simple)"],
        noBoard: "Recorrido en línea recta."
    });

    add({
        id: "pfe-estocadas-brazos",
        name: "Estocadas caminando con elevación de brazos",
        short: "Activación de piernas y apertura de cadera",
        caps: ["movilidad", "fuerza", "equilibrio"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Preparar cuádriceps y glúteos estirando a la vez el flexor de la cadera de la pierna de atrás.",
        organization: "Filas en la línea lateral; ida con el ejercicio, vuelta trotando.",
        development: "Estocada hacia adelante y, al bajar, elevar los dos brazos por encima de la cabeza estirándose hacia el techo (sin arquear la zona lumbar). Bajar los brazos al subir y dar el paso siguiente con la otra pierna.",
        dose: { r: "10 estocadas", s: "2", rec: "La vuelta trotando", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "6 a 8 estocadas cortas", s: "2", i: "Baja" },
            { a: "U15 U17 Mayores", r: "10 estocadas", s: "2", i: "Moderada", n: "Pausa de 1 s abajo." }
        ],
        technique: ["Rodilla de adelante sobre el pie", "Abdomen firme al elevar los brazos", "Bajar en vertical, no hacia adelante"],
        errors: ["Arquear la espalda al subir los brazos", "Rodilla de adelante que pasa mucho la punta del pie con el talón despegado", "Pasos cortos"],
        corrections: ["Pedir «costillas adentro»", "Paso más largo y talón apoyado", "Marcar el largo del paso con la línea de la cancha"],
        variants: ["Brazos que suben hacia el lado de la pierna adelantada", "Estocada atrás"],
        progressions: ["Pausa de 3 s abajo"],
        regressions: ["Estocada estática con apoyo"],
        noBoard: "Recorrido en línea recta."
    });

    add({
        id: "pfe-sentadilla-alcance",
        name: "Sentadilla profunda con alcance",
        short: "Movilidad de tobillo, cadera y torácica en sentadilla",
        caps: ["movilidad", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 3],
        players: "Todo el grupo",
        space: "En el lugar",
        objective: "Recorrer el rango completo de la sentadilla con buena postura y abrir la columna torácica con alcances.",
        organization: "De pie, pies algo más anchos que la cadera, puntas levemente hacia afuera.",
        development: "Flexionar el tronco y tomarse las puntas de los pies. Sin soltarlas, bajar la cadera hasta quedar en sentadilla profunda con el pecho alto y los codos empujando las rodillas hacia afuera. Abajo, soltar una mano y llevarla hacia el techo girando el tronco; volver y hacer lo mismo con la otra. Subir la cadera estirando las piernas sin soltar los pies. Repetir.",
        dose: { r: "6 a 8", s: "1 a 2", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "5", s: "1", i: "Baja", n: "Si no llegan a los pies, tomarse los tobillos." },
            { a: "U13 U15 U17 Mayores", r: "8", s: "2", i: "Baja" }
        ],
        technique: ["Talones apoyados en la sentadilla", "Pecho alto abajo", "Rodillas hacia afuera, en línea con los pies"],
        errors: ["Despegar los talones", "Rodillas que se cierran", "Espalda redondeada abajo"],
        corrections: ["Separar más los pies o girar un poco las puntas", "Empujar las rodillas con los codos", "Mirar al frente y sacar pecho"],
        variants: ["Sin tomarse los pies, brazos al frente", "Con pausa de 5 s abajo"],
        progressions: ["Desde la sentadilla, alcance con las dos manos hacia arriba"],
        regressions: ["Sentadilla parcial tomándose de un compañero"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfe-secuencia-linea",
        name: "Secuencia combinada en la línea de fondo",
        short: "Encadenar movimientos del juego: carrera, freno, giro y lateral",
        caps: ["agilidad", "coordinacion"], mode: "grupal", equip: ["conos"],
        materialsText: "3 conos por fila",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 24, minutes: [4, 6],
        players: "Todo el grupo, en 3 o 4 filas",
        space: "Media cancha",
        objective: "Pasar de la entrada en calor general a la específica encadenando los movimientos del juego sin balón: aceleración, frenada, pivote, desplazamiento lateral y carrera hacia atrás.",
        organization: "Filas en la línea de fondo. Conos a 4, 8 y 12 metros frente a cada fila.",
        development: "Del fondo al primer cono: aceleración y freno en dos tiempos. Pivote de 180° sobre el pie de adelante. Del primer al segundo cono: carrera hacia atrás. En el segundo cono: giro y desplazamiento lateral hasta el tercer cono. Vuelta trotando por afuera. Cada pasada se invierte el lado del pivote y del lateral.",
        dose: { r: "1 recorrido", s: "4 a 6", rec: "La vuelta trotando", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", r: "1 recorrido sin pivote", s: "4", rec: "La vuelta caminando", i: "Moderada" },
            { a: "U15 U17 Mayores", r: "1 recorrido completo", s: "6", rec: "La vuelta trotando", i: "Moderada a alta" }
        ],
        technique: ["Freno en dos tiempos con la cadera baja", "Pivote sobre la parte delantera del pie", "Hacia atrás, el peso adelante (no sentarse)"],
        errors: ["Frenar con las piernas rectas", "Girar sobre el talón", "Correr hacia atrás con el tronco echado atrás"],
        corrections: ["Pedir «último paso corto y cola abajo»", "«Pivote en la punta, como bailarín»", "Nariz por delante de los pies también hacia atrás"],
        variants: ["Agregar salto con dos pies en el último cono", "La secuencia la elige el entrenador cada pasada"],
        progressions: ["Hacerlo de a dos, con un compañero imitando enfrente"],
        regressions: ["Solo aceleración–freno y lateral"],
        board: {
            id: "pfe-secuencia",
            title: "Secuencia combinada",
            intro: "Tres filas en el fondo, conos a 4, 8 y 12 m.",
            spec: S({ o1: O("1", 0.6, 4), o2: O("2", 0.6, 11) }, [
                { name: "Aceleración y freno", note: "Hasta el primer cono y freno en dos tiempos.", strokes: [["cut", "o1", [4, 4]], ["cut", "o2", [4, 11]]] },
                { name: "Pivote y hacia atrás", note: "Pivote de 180° y carrera hacia atrás hasta el segundo cono.", strokes: [["move", "o1", [8, 4]], ["move", "o2", [8, 11]]] },
                { name: "Lateral", note: "Giro y desplazamiento lateral hasta el tercer cono.", strokes: [["move", "o1", [12, 4]], ["move", "o2", [12, 11]]] },
                { name: "Vuelta", note: "Trote por afuera hasta la fila.", strokes: [["move", "o1", [1, 1.5], 1], ["move", "o2", [1, 13.5], -1]] }
            ], { cones: [[4, 5], [8, 5], [12, 5], [4, 10], [8, 10], [12, 10]] })
        }
    });

    add({
        id: "pfe-balanceos-pareja",
        name: "Balanceos de pierna con apoyo en el compañero",
        short: "Movilidad dinámica de cadera en parejas",
        caps: ["movilidad", "equilibrio"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [3, 4],
        players: "De 2 a 30, en parejas",
        space: "En el lugar",
        objective: "Movilizar la cadera hacia adelante, atrás y a los costados con balanceos amplios, usando al compañero como apoyo estable.",
        organization: "Parejas enfrentadas o de costado, uno apoya la mano en el hombro del otro.",
        development: "El que trabaja apoya una mano en el hombro del compañero y balancea la pierna de afuera adelante y atrás 10 veces, cada vez más alto. Después, enfrentados, con las dos manos en los hombros del compañero, balanceo lateral cruzando por delante del cuerpo, 10 veces. Cambian de pierna y luego de rol. El compañero que da apoyo se mantiene en posición atlética y firme.",
        dose: { r: "10 por dirección y pierna", s: "1", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "8 por dirección", s: "1", i: "Baja" },
            { a: "U13 U15 U17 Mayores", r: "10 a 12", s: "1", i: "Baja", n: "Terminar con 5 balanceos rápidos." }
        ],
        technique: ["Tronco quieto: se mueve la pierna, no el cuerpo", "Pierna de apoyo con la rodilla apenas flexionada", "Amplitud que crece de a poco"],
        errors: ["Inclinarse para subir más la pierna", "Colgarse del compañero", "Balanceos bruscos desde el principio"],
        corrections: ["Mirar al frente y cadera fija", "Apoyo suave, solo para el equilibrio", "Empezar a la altura de la rodilla"],
        variants: ["Sin apoyo (equilibrio)", "Con elevación en puntas del pie de apoyo"],
        progressions: ["Sin apoyo con los brazos cruzados"],
        regressions: ["Balanceos cortos con apoyo de las dos manos"],
        noBoard: "Parejas en el lugar."
    });

    add({
        id: "pfe-pogos",
        name: "Saltitos de tobillo (pogos) progresivos",
        short: "Preparar tobillos y tendones para saltar",
        caps: ["potencia", "coordinacion", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [2, 3],
        players: "Todo el grupo",
        space: "En el lugar o avanzando a lo ancho",
        objective: "Preparar tobillos y tendón de Aquiles para los saltos de la práctica con rebotes cortos, rígidos y elásticos.",
        organization: "Dispersos en la cancha o en filas en la línea lateral.",
        development: "Saltitos continuos con los dos pies, casi con las piernas estiradas: el rebote sale del tobillo, como una pelota. Serie 1: en el lugar, bajos. Serie 2: avanzando. Serie 3: lateral sobre una línea. Entre series, 20 segundos caminando.",
        dose: { r: "15 a 20 saltitos", s: "3", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "10 a 12 saltitos", s: "2", rec: "30 s", i: "Baja a moderada", n: "Primero aprender a caer en silencio." },
            { a: "U15 U17 Mayores", r: "20 saltitos", s: "3", rec: "20 s", i: "Moderada", n: "Buscar el menor tiempo de contacto." }
        ],
        technique: ["Contacto en la parte delantera del pie", "Rodillas casi estiradas, tobillo firme", "Brazos acompañan cortos"],
        errors: ["Saltar flexionando mucho las rodillas", "Caer con los talones", "Saltos altos y lentos"],
        corrections: ["«Rebotá como una pelota de tenis»", "Pedir que no se escuche el apoyo", "Bajar la altura y subir la frecuencia"],
        variants: ["A una pierna (solo con buena técnica)", "Con giro de 90° en cada salto"],
        progressions: ["Pogos a una pierna", "Pogos avanzando y cambiando de dirección a la señal"],
        regressions: ["Elevaciones de talón rápidas sin despegar del piso"],
        noBoard: "Ejercicio en el lugar o en línea recta."
    });

    add({
        id: "pfe-recorrido-especifico",
        name: "Entrada en calor específica: cortes y frenos sin balón",
        short: "Movimientos del juego a intensidad creciente",
        caps: ["agilidad", "velocidad", "coordinacion"], mode: "grupal", equip: ["conos"],
        materialsText: "5 conos",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 4, max: 20, minutes: [5, 7],
        players: "De 4 a 20, en una o dos filas",
        space: "Media cancha",
        objective: "Terminar la entrada en calor con los movimientos de juego sin balón: corte en V, salida, frenada, cambio de dirección y recuperación defensiva, cada vez más rápido.",
        organization: "Una fila en el centro de la línea central. Conos en los dos codos de la zona, en las dos esquinas y en la cabecera de la llave.",
        development: "El jugador sale trotando hasta el cono de la cabecera y hace un corte en V hacia el codo derecho (freno, cambio de dirección y salida). Desde el codo, carrera a la esquina derecha y freno en dos tiempos. Desde la esquina, desplazamiento defensivo lateral hacia el codo izquierdo y sprint de vuelta a la línea central. Tres pasadas al 60 %, 75 % y 90 %. Siguiente pasada, todo hacia el otro lado.",
        dose: { r: "1 recorrido", s: "3 a 4 por jugador", rec: "45 s", i: "Progresiva (60 a 90 %)" },
        loads: [
            { a: "U13 U15", r: "1 recorrido", s: "3", rec: "45 s", i: "Moderada", n: "Sin el último sprint." },
            { a: "U17 Mayores", r: "1 recorrido", s: "4", rec: "40 s", i: "Progresiva hasta alta" }
        ],
        technique: ["Corte en V: freno con el pie de afuera y salida en otra dirección", "Freno en dos tiempos en la esquina", "Desplazamiento lateral sin cruzar pies"],
        errors: ["Cortes redondeados, sin cambio de dirección real", "Frenar con las piernas rectas", "Hacer todo a la misma velocidad"],
        corrections: ["Pedir «ángulo, no curva»", "Cadera baja en el último paso", "El entrenador marca el porcentaje de cada pasada"],
        variants: ["Recorrido elegido por el entrenador en cada pasada", "Hacia el lado contrario"],
        progressions: ["Con un compañero que hace de defensor pasivo"],
        regressions: ["Solo el corte en V y la carrera a la esquina"],
        board: {
            id: "pfe-especifica",
            title: "Cortes y frenos sin balón",
            intro: "Una fila en la línea central y conos en la llave y en las esquinas.",
            spec: S({ o1: O("1", 13.5, 7.5) }, [
                { name: "Corte en V", note: "Trote hasta la cabecera y corte en V hacia el codo derecho.", strokes: [["move", "o1", [7.2, 7.5]], ["cut", [7.2, 7.5], [5.8, 5.1]]] },
                { name: "Esquina y freno", note: "Carrera hasta la esquina derecha y freno en dos tiempos.", move: { o1: [5.8, 5.1] }, strokes: [["cut", "o1", [1, 1]]] },
                { name: "Lateral defensivo", note: "Desde la esquina, desplazamiento lateral hacia el codo izquierdo.", strokes: [["move", "o1", [5.8, 9.9]]] },
                { name: "Sprint de vuelta", note: "Sprint a la línea central.", strokes: [["cut", "o1", [13.5, 9.9]]] }
            ], { cones: [[7.2, 7.5], [5.8, 5.1], [5.8, 9.9], [1, 1], [1, 14]] })
        }
    });

    add({
        id: "pfe-libro-abierto",
        name: "Libro abierto: rotación torácica de costado",
        short: "Movilidad de columna torácica y hombros",
        caps: ["movilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 3],
        players: "Todo el grupo",
        space: "En el piso",
        objective: "Recuperar la rotación de la parte alta de la espalda, necesaria para pasar, tirar y girar con el tronco sin compensar con la zona lumbar.",
        organization: "Acostados de costado, cadera y rodillas flexionadas a 90°, brazos estirados al frente con las palmas juntas.",
        development: "Sin despegar las rodillas una de otra, abrir el brazo de arriba describiendo un arco hasta llevarlo al otro lado, siguiendo la mano con la mirada. Pausa de 2 segundos con el pecho abierto, exhalando. Volver a cerrar el libro. Cambiar de lado.",
        dose: { r: "8 por lado", s: "1", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "6 por lado", s: "1", i: "Baja" },
            { a: "U15 U17 Mayores", r: "8 a 10 por lado", s: "1", i: "Baja", n: "Pausa de 3 s abierto." }
        ],
        technique: ["Rodillas juntas y quietas", "La mirada sigue a la mano", "Exhalar al abrir"],
        errors: ["Separar las rodillas al abrir", "Forzar el hombro hasta el piso con dolor"],
        corrections: ["Apoyar la mano de abajo sobre las rodillas", "Abrir solo hasta donde el pecho acompañe"],
        variants: ["En cuadrupedia: mano en la nuca y rotar el codo hacia el techo"],
        progressions: ["Dibujar un círculo completo con el brazo"],
        regressions: ["Menor recorrido"],
        noBoard: "Ejercicio en el piso."
    });

    /* ---------- Ampliación (2026-12-17) ---------- */

    add({
        id: "pfe-enhebrar-aguja",
        name: "Enhebrar la aguja: rotación de tronco en cuadrupedia",
        short: "Movilidad de la columna torácica y los hombros",
        caps: ["movilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Movilizar la parte alta de la espalda y los hombros, que se usan para tirar, pasar y rebotear, sin cargar la zona lumbar.",
        secondary: ["Separar el movimiento de hombros y cadera", "Respirar durante el estiramiento"],
        organization: "Jugadores en cuadrupedia, manos debajo de los hombros y rodillas debajo de la cadera.",
        development: "Abrir un brazo hacia el techo girando el pecho y siguiendo la mano con la mirada. Después pasar ese mismo brazo por debajo del cuerpo, entre la otra mano y la rodilla, hasta apoyar el hombro y la oreja cerca del piso. Exhalar en esa posición 2 segundos y volver a abrir hacia el techo. La cadera queda quieta encima de las rodillas todo el tiempo. Completar las repeticiones de un lado y cambiar.",
        dose: { r: "6 por lado", s: "1 a 2", rec: "Sin pausa entre lados", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "4 por lado", s: "1", rec: "Sin pausa", i: "Baja", n: "Primero solo la apertura hacia el techo." },
            { a: "U15 U17 Mayores", r: "6 por lado con 2 s abajo", s: "2", rec: "Sin pausa", i: "Baja" }
        ],
        technique: ["La cadera no se mueve", "La mirada sigue a la mano", "Exhalar al pasar el brazo por debajo"],
        errors: ["Sentarse sobre los talones o mover la cadera hacia el costado", "Girar solo el brazo sin rotar el pecho", "Hacerlo rápido"],
        corrections: ["Imaginar un vaso de agua sobre la espalda baja", "«El pecho mira a la pared y después al techo»", "Contar 2 segundos en cada extremo"],
        variants: ["Con la mano en la nuca, girando el codo", "Desde la posición de oso (rodillas despegadas)"],
        progressions: ["Pausa más larga en la apertura", "Sumar la extensión de la pierna contraria"],
        regressions: ["Menos recorrido", "Solo la apertura hacia el techo"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pfe-atras-giro",
        name: "Carrera hacia atrás, giro de cadera y salida",
        short: "Transición de defender a correr hacia adelante",
        caps: ["agilidad", "coordinacion", "velocidad"], mode: "grupal", equip: ["conos"],
        materialsText: "4 conos chicos para marcar los tramos",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 20, minutes: [3, 5],
        players: "Dos filas en la línea central",
        space: "Media cancha",
        objective: "Preparar el giro de cadera que se usa al pasar de correr hacia atrás a correr hacia adelante, como en el repliegue defensivo, con intensidad creciente.",
        organization: "Dos filas en la línea central, de espaldas a la línea de fondo. Un cono a 5 m y otro a 10 m de la línea central en cada carril.",
        development: "Carrera hacia atrás (pasos cortos, peso adelante) hasta el primer cono. Ahí, giro de cadera de 180° abriendo el pie hacia el lado elegido y carrera hacia adelante hasta el fondo a ritmo cómodo. Vuelta caminando por la banda. En cada pasada se alterna el lado del giro.",
        dose: { r: "6 pasadas (3 giros por lado)", s: "1", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "4 pasadas al 60 %", s: "1", rec: "La vuelta caminando", i: "Baja a moderada", n: "Giro caminando primero, después trotando." },
            { a: "U15 U17 Mayores", r: "6 pasadas: 2 al 60 %, 2 al 75 % y 2 al 85 %", s: "1", rec: "La vuelta caminando", i: "Moderada a alta" }
        ],
        technique: ["Peso sobre la parte delantera del pie al correr hacia atrás", "Giro con la cadera, no solo con los hombros", "Primer paso de la salida corto y potente"],
        errors: ["Correr hacia atrás con el tronco echado hacia atrás", "Frenar por completo para girar", "Cruzar las piernas en el giro"],
        corrections: ["«Nariz por delante de los pies»", "Girar sin detenerse: abrir el pie y salir", "Practicar el giro en el lugar"],
        variants: ["Giro a la señal del entrenador (izquierda o derecha)", "Desplazamiento defensivo en lugar de carrera hacia atrás"],
        progressions: ["Giro a la señal", "Más velocidad en el último tramo"],
        regressions: ["Caminando hacia atrás", "Giro en el lugar y trote"],
        board: {
            id: "pfe-atras-giro",
            title: "Hacia atrás, giro y salida",
            intro: "Filas en la línea central, de espaldas al aro.",
            spec: S({ o1: O("1", 13.6, 4), o2: O("2", 13.6, 11) }, [
                { name: "Hacia atrás", note: "Carrera hacia atrás hasta el primer cono.", strokes: [["move", "o1", [8.6, 4]], ["move", "o2", [8.6, 11]]] },
                { name: "Giro y salida", note: "Giro de cadera de 180° y carrera hacia adelante hasta el fondo.", strokes: [["cut", "o1", [1.2, 4]], ["cut", "o2", [1.2, 11]]] }
            ], { cones: [[8.6, 3], [8.6, 10], [3.6, 3], [3.6, 10]] })
        }
    });

    add({
        id: "pfe-cosaco",
        name: "Estocada lateral profunda alternada (cosaco)",
        short: "Movilidad de cadera y aductores para el desplazamiento lateral",
        caps: ["movilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m de ancho por jugador",
        objective: "Movilizar la cadera y la cara interna del muslo (aductores), muy exigidos en los desplazamientos laterales y los frenos, de forma progresiva.",
        organization: "Jugadores dispersos, pies bien separados (casi el doble del ancho de hombros), puntas levemente hacia afuera.",
        development: "Llevar el peso hacia un lado flexionando esa rodilla y dejando la otra pierna estirada, con la punta del pie hacia arriba si la movilidad lo permite. El talón de la pierna flexionada no se despega. Pasar al otro lado sin subir del todo, por abajo, de forma lenta. Las primeras repeticiones cortas, cada vez más profundas.",
        dose: { r: "6 por lado", s: "2", rec: "15 s", i: "Baja a moderada" },
        loads: [
            { a: "U13 U15", r: "5 por lado, recorrido corto", s: "1 a 2", rec: "15 s", i: "Baja", n: "Manos apoyadas en las rodillas para ayudarse." },
            { a: "U17 Mayores", r: "6 por lado con pausa de 2 s abajo", s: "2", rec: "15 s", i: "Moderada" }
        ],
        technique: ["Talón de la pierna flexionada apoyado", "Rodilla en la dirección del pie", "Pecho arriba y espalda larga"],
        errors: ["Rodilla que se cae hacia adentro", "Despegar el talón", "Redondear la espalda para bajar más"],
        corrections: ["Bajar solo hasta donde el talón quede apoyado", "«Rodilla mirando a la punta del pie»", "Brazos adelante como contrapeso"],
        variants: ["Caminando de costado: una estocada lateral en cada paso", "Con brazos estirados al frente"],
        progressions: ["Más profundidad", "Pausa abajo"],
        regressions: ["Estocada lateral corta", "Con la mano de un compañero como apoyo"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfe-rodilla-cuadriceps",
        name: "Abrazo de rodilla y tirón de cuádriceps caminando",
        short: "Movilidad de cadera y muslos con equilibrio",
        caps: ["movilidad", "equilibrio"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Movilizar la cadera, los glúteos y la parte delantera del muslo mientras se trabaja el equilibrio sobre una pierna.",
        organization: "Filas de 3 o 4 jugadores en la línea lateral.",
        development: "Paso adelante, llevar la otra rodilla al pecho abrazándola con las dos manos y subir en puntas de pie con la pierna de apoyo (1 segundo). Bajar, dar un paso, y ahora tomar el empeine del otro pie llevando el talón a la cola, con las rodillas juntas y el brazo libre arriba (1 segundo). Se alternan abrazo y tirón a lo ancho de la cancha.",
        dose: { r: "2 anchos de cancha", s: "1", rec: "La vuelta caminando", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "1 ancho, sin subir en puntas de pie", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Se puede apoyar una mano en el hombro de un compañero." },
            { a: "U13 U15 U17 Mayores", r: "2 anchos subiendo en puntas de pie", s: "1", rec: "La vuelta caminando", i: "Baja" }
        ],
        technique: ["Tronco alto en las dos posiciones", "Rodillas juntas en el tirón de cuádriceps", "Pierna de apoyo firme"],
        errors: ["Inclinarse hacia adelante para alcanzar la rodilla", "Abrir la rodilla hacia afuera en el tirón", "Apurarse y perder el equilibrio"],
        corrections: ["Llevar la rodilla al pecho, no el pecho a la rodilla", "«Rodillas pegadas»", "Contar 1 segundo en cada posición"],
        variants: ["Abrazo de tobillo (pierna en forma de 4)", "Hacia atrás"],
        progressions: ["Sostener 2 segundos en puntas de pie", "Ojos cerrados un instante"],
        regressions: ["En el lugar con apoyo en la pared", "Sin subir en puntas de pie"],
        noBoard: "Desplazamiento caminando a lo ancho de la cancha."
    });

    add({
        id: "pfe-escalerita-zigzag",
        name: "Escalerita en zigzag: adentro, adentro, afuera",
        short: "Pies coordinados y cambio de lado para entrar en calor",
        caps: ["coordinacion", "agilidad"], mode: "grupal", equip: ["escaleritas"],
        materialsText: "Las dos escaleritas",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [4, 6],
        players: "Dos filas, una por escalerita",
        space: "Dos carriles de 6 m",
        objective: "Elevar la temperatura con un patrón de pies que combina avance y cambio de lado, preparando los cambios de dirección.",
        organization: "Dos escaleritas paralelas. Una fila al comienzo de cada una, el primero parado al costado izquierdo del primer cuadro.",
        development: "Patrón de tres apoyos: pie derecho adentro, pie izquierdo adentro, pie derecho afuera a la derecha del cuadro siguiente. Desde ahí: izquierdo adentro, derecho adentro, izquierdo afuera a la izquierda. El cuerpo avanza en zigzag de un lado al otro de la escalerita. Primero caminando y diciendo el ritmo, después trotando.",
        dose: { r: "6 pasadas", s: "1", rec: "La vuelta trotando por afuera", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "4 pasadas, las dos primeras caminando", s: "1", rec: "La vuelta caminando", i: "Baja a moderada", n: "Decir en voz alta «adentro, adentro, afuera»." },
            { a: "U15 U17 Mayores", r: "6 pasadas, las dos últimas rápidas", s: "1 a 2", rec: "La vuelta trotando", i: "Moderada" }
        ],
        technique: ["Apoyos cortos en la parte delantera del pie", "Brazos coordinados", "Cabeza arriba"],
        errors: ["Pisar los travesaños", "Mirar los pies todo el tiempo", "Perder el ritmo de tres"],
        corrections: ["Ir más lento hasta que salga limpio", "Mirar el final de la escalerita", "Decir el ritmo en voz alta"],
        variants: ["Hacia atrás", "Con salida en diagonal al final"],
        progressions: ["Más velocidad", "Salida a la señal al final"],
        regressions: ["Un pie por cuadro", "Caminando"],
        board: {
            id: "pfe-escalerita-zigzag",
            title: "Escalerita en zigzag",
            intro: "Dos escaleritas paralelas; el jugador avanza en zigzag.",
            spec: S({ o1: O("1", 10.6, 4.5), o2: O("2", 10.6, 10.5) }, [
                { name: "Organización", note: "Una fila por escalerita." },
                { name: "Zigzag", note: "Adentro, adentro, afuera, cambiando de lado en cada cuadro.", strokes: [["cut", "o1", [3.6, 4.5]], ["cut", "o2", [3.6, 10.5]]] },
                { name: "Vuelta", note: "Trote por afuera hasta la fila.", strokes: [["move", "o1", [10.6, 2.6]], ["move", "o2", [10.6, 12.4]]] }
            ], { gear: [G.ladder(6.6, 5, 4, "x"), G.ladder(6.6, 10, 4, "x")] })
        }
    });

    add({
        id: "pfe-frenos-progresivos",
        name: "Aprender a frenar: frenos en 5, 3 y 2 pasos",
        short: "Desaceleración controlada antes de las tareas intensas",
        caps: ["agilidad", "estabilidad", "fuerza"], mode: "grupal", equip: ["conos"],
        materialsText: "6 conos chicos",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 24, minutes: [4, 6],
        players: "Tres filas en la línea de fondo",
        space: "Media cancha",
        objective: "Preparar el cuerpo para frenar, la acción en la que más se cargan rodillas y tobillos, enseñando a bajar la cadera y repartir el freno en varios pasos.",
        secondary: ["Cadera baja y tronco sobre los pies al frenar", "Rodillas alineadas con los pies"],
        organization: "Tres filas en la línea de fondo. Un cono a 8 m de cada fila (zona de freno).",
        development: "Trote progresivo hacia el cono. Pasada 1: frenar en 5 pasos al llegar al cono. Pasada 2: frenar en 3 pasos. Pasada 3: frenar en 2 pasos y quedar en posición atlética 2 segundos, sin que la rodilla pase hacia adentro. La velocidad sube de a poco solo si el freno sale bien.",
        dose: { r: "6 pasadas (2 de cada tipo)", s: "1", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "4 pasadas: 5 y 3 pasos, a ritmo de trote", s: "1", rec: "La vuelta caminando", i: "Baja a moderada", n: "Sin freno de 2 pasos." },
            { a: "U15 U17 Mayores", r: "6 pasadas: 5, 3 y 2 pasos, velocidad creciente", s: "1 a 2", rec: "La vuelta caminando", i: "Moderada a alta" }
        ],
        technique: ["Bajar la cadera y llevar el peso atrás en los últimos pasos", "Pasos cada vez más cortos", "Terminar en posición atlética estable"],
        errors: ["Frenar con las piernas rectas", "Rodilla que se va hacia adentro", "Tronco que se va hacia adelante"],
        corrections: ["«Sentate un poco al frenar»", "Rodillas apuntando a los pies", "Pecho arriba, mirada al frente"],
        variants: ["Frenar y salir hacia atrás", "Frenar en un pie (solo mayores con buena técnica)"],
        progressions: ["Más velocidad de llegada", "Freno a la señal en lugar de en el cono"],
        regressions: ["Caminata rápida y freno", "Solo freno de 5 pasos"],
        board: {
            id: "pfe-frenos-progresivos",
            title: "Frenos progresivos",
            intro: "Tres filas en el fondo; zona de freno marcada por un cono.",
            spec: S({ o1: O("1", 0.8, 3.5), o2: O("2", 0.8, 7.5), o3: O("3", 0.8, 11.5) }, [
                { name: "Llegada", note: "Trote progresivo hasta la zona de freno.", strokes: [["move", "o1", [7.6, 3.5]], ["move", "o2", [7.6, 7.5]], ["move", "o3", [7.6, 11.5]]] },
                { name: "Freno", note: "Freno en 5, 3 o 2 pasos y posición atlética 2 segundos.", strokes: [["move", "o1", [8.8, 3.5]], ["move", "o2", [8.8, 7.5]], ["move", "o3", [8.8, 11.5]]], texts: [{ x: 8.8, y: 13.6, text: "freno", size: "s" }] }
            ], { cones: [[8.8, 2.6], [8.8, 6.6], [8.8, 10.6], [8.8, 4.4], [8.8, 8.4], [8.8, 12.4]] })
        }
    });

    add({
        id: "pfe-cadera-cuadrupedia",
        name: "Círculos de cadera y balanceo de rana en cuadrupedia",
        short: "Movilidad de cadera antes de saltar y desplazarse",
        caps: ["movilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Movilizar la articulación de la cadera en todas sus direcciones de forma suave, preparando los desplazamientos defensivos y los saltos.",
        organization: "Jugadores en cuadrupedia, manos debajo de los hombros y rodillas debajo de la cadera.",
        development: "Parte 1: levantar una rodilla y dibujar círculos grandes con ella (hacia adelante, al costado y atrás), sin mover la espalda; 5 hacia un lado y 5 hacia el otro, después la otra pierna. Parte 2, rana: separar las rodillas todo lo cómodo posible, apoyar los antebrazos y llevar la cadera hacia atrás y hacia adelante lentamente, 8 veces.",
        dose: { r: "5 círculos por sentido y pierna + 8 balanceos", s: "1", rec: "Sin pausa", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "4 círculos por sentido y pierna + 6 balanceos", s: "1", rec: "Sin pausa", i: "Baja", n: "Círculos chicos al principio." },
            { a: "U15 U17 Mayores", r: "5 círculos por sentido y pierna + 8 balanceos con 2 s atrás", s: "1", rec: "Sin pausa", i: "Baja" }
        ],
        technique: ["Espalda quieta, solo se mueve la cadera", "Movimientos lentos y amplios", "Respirar sin trabar el aire"],
        errors: ["Mover la espalda y el tronco con la pierna", "Forzar la apertura en la rana", "Hacerlo rápido"],
        corrections: ["Imaginar una tabla sobre la espalda", "Abrir solo hasta donde es cómodo", "Contar despacio"],
        variants: ["Círculos de pie con apoyo en la pared", "Rana con manos en lugar de antebrazos"],
        progressions: ["Círculos más grandes", "Pausa en la parte de atrás de la rana"],
        regressions: ["Círculos chicos", "Sin la parte de rana"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pfe-trote-brazos",
        name: "Trote con movilidad de brazos y hombros",
        short: "Subir la temperatura moviendo hombros y escápulas",
        caps: ["movilidad", "coordinacion", "resistencia"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "Alrededor de la cancha",
        objective: "Aumentar la temperatura general mientras se movilizan los hombros en todas las direcciones, antes de tirar y pasar.",
        organization: "Todo el grupo trotando alrededor de la cancha, en fila de a dos.",
        development: "Un tramo por lado de la cancha: 1) círculos de brazos hacia adelante; 2) círculos hacia atrás; 3) abrazos: abrir los brazos y cruzarlos por delante del pecho alternando el de arriba; 4) un brazo hacia adelante y el otro hacia atrás (molino). Trote suave y conversando.",
        dose: { t: "2 a 3 vueltas", s: "1", rec: "-", i: "Baja a moderada" },
        loads: [
            { a: "U9 U11", t: "2 vueltas", s: "1", rec: "-", i: "Baja", n: "El entrenador o un jugador marca el cambio de brazos." },
            { a: "U13 U15 U17 Mayores", t: "3 vueltas", s: "1", rec: "-", i: "Baja a moderada", n: "Última vuelta con skipping en las bandas." }
        ],
        technique: ["Trote suave y relajado", "Brazos amplios, sin tensión en el cuello", "Respiración por la nariz"],
        errors: ["Trotar muy rápido", "Movimientos chicos de brazos", "Hombros elevados"],
        corrections: ["Poder hablar mientras se trota", "Brazos lo más largos posible", "«Hombros lejos de las orejas»"],
        variants: ["Trote lateral en las bandas cortas", "Trote hacia atrás en una banda"],
        progressions: ["Agregar skipping en las bandas", "Cambio de ritmo a la palmada"],
        regressions: ["Caminando", "Solo círculos hacia adelante y atrás"],
        noBoard: "Trote alrededor de la cancha."
    });

    add({
        id: "pfe-vuelta-desplazamientos",
        name: "Vuelta a la cancha con un desplazamiento por lado",
        short: "Entrada en calor general con todas las formas de moverse",
        caps: ["coordinacion", "resistencia", "agilidad"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 40, minutes: [4, 6],
        players: "Todo el grupo",
        space: "Perímetro de la cancha completa",
        objective: "Elevar la temperatura y repasar las formas de desplazarse del básquet en un recorrido continuo y fácil de organizar.",
        organization: "Todo el grupo en fila en una esquina de la cancha, con un metro entre jugadores.",
        development: "Cada lado de la cancha tiene su desplazamiento: banda larga 1, trote; línea de fondo, desplazamiento defensivo mirando hacia el centro; banda larga 2, trote con skipping cada 3 pasos; otra línea de fondo, carrera hacia atrás. Se cambia de sentido en cada vuelta para trabajar los dos lados.",
        dose: { t: "3 a 4 vueltas", s: "1", rec: "-", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "2 vueltas", s: "1", rec: "-", i: "Baja a moderada", n: "Media cancha si son muy chicos." },
            { a: "U13 U15", t: "3 vueltas", s: "1", rec: "-", i: "Moderada" },
            { a: "U17 Mayores", t: "4 vueltas, la última con aceleración en la banda", s: "1", rec: "-", i: "Moderada a alta" }
        ],
        technique: ["Posición defensiva baja en las líneas de fondo", "Mirar hacia atrás por encima del hombro en la carrera hacia atrás", "Cambios de desplazamiento sin frenar"],
        errors: ["Cortar camino por dentro de la cancha", "Pararse derecho en el desplazamiento defensivo", "Pegarse al de adelante"],
        corrections: ["Pisar las líneas", "«Cadera baja como en el partido»", "Un metro de distancia"],
        variants: ["Carioca en una de las bandas", "Con pelota de tenis en la mano débil"],
        progressions: ["Agregar aceleración en una banda", "Cambiar de desplazamiento a la palmada"],
        regressions: ["Solo trote y defensivo", "Media cancha"],
        board: {
            id: "pfe-vuelta-desplazamientos",
            title: "Vuelta con un desplazamiento por lado",
            intro: "Recorrido por el perímetro de la cancha completa.",
            spec: S({ o1: O("1", 0.6, 0.6) }, [
                { name: "Banda: trote", note: "Trote suave por la banda.", strokes: [["move", "o1", [27.4, 0.6]]] },
                { name: "Fondo: defensivo", note: "Desplazamiento defensivo mirando hacia el centro.", strokes: [["move", "o1", [27.4, 14.4]]] },
                { name: "Banda: skipping", note: "Trote con skipping cada 3 pasos.", strokes: [["move", "o1", [0.6, 14.4]]] },
                { name: "Fondo: hacia atrás", note: "Carrera hacia atrás hasta la esquina inicial.", strokes: [["move", "o1", [0.6, 0.6]]] }
            ], { view: FULL })
        }
    });

    add({
        id: "pfe-estocada-alcance-atras",
        name: "Estocada hacia atrás con alcance arriba",
        short: "Abrir la cadera y estirar la cadena anterior en movimiento",
        caps: ["movilidad", "fuerza", "equilibrio"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [2, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Movilizar la parte delantera de la cadera (flexores) y activar las piernas con estocadas hacia atrás, que cargan menos la rodilla que las estocadas hacia adelante.",
        organization: "Filas de 3 o 4 jugadores mirando hacia la línea lateral contraria, avanzando hacia atrás.",
        development: "Paso largo hacia atrás bajando hasta que la rodilla de atrás quede cerca del piso. Abajo, estirar los dos brazos arriba y apretar el glúteo de la pierna de atrás (1 segundo). Subir y repetir con la otra pierna, avanzando hacia atrás a lo ancho de la cancha.",
        dose: { r: "1 ancho de cancha (8 a 10 estocadas)", s: "1 a 2", rec: "La vuelta caminando", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "6 estocadas, recorrido corto", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Sin bajar del todo." },
            { a: "U15 U17 Mayores", r: "1 ancho completo", s: "2", rec: "La vuelta caminando", i: "Moderada" }
        ],
        technique: ["Tronco vertical", "Rodilla de adelante sobre el pie", "Glúteo de atrás apretado arriba"],
        errors: ["Arquear la espalda al estirar los brazos", "Paso corto que hace pasar la rodilla de adelante", "Perder el equilibrio hacia los costados"],
        corrections: ["Costillas abajo al subir los brazos", "Paso más largo", "Pies separados como sobre dos rieles"],
        variants: ["Con inclinación lateral del tronco hacia el lado de la pierna de adelante", "En el lugar, alternando"],
        progressions: ["Pausa de 2 s abajo", "Inclinación lateral"],
        regressions: ["Menos profundidad", "Sin brazos"],
        noBoard: "Desplazamiento hacia atrás a lo ancho de la cancha."
    });

    return P.library({
        id: "pf-entrada-calor",
        category: "entrada-calor",
        updated: "2026-12-16",
        defs: defs
    });
});
