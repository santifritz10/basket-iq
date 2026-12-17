/*
 * Basket Lab · Preparación física · Propiocepción y estabilidad
 *
 * Equilibrio, control del aterrizaje y de la frenada, estabilidad de tobillo, rodilla y cadera.
 * Propuestas de Basket Lab (no citan bibliografía). Prioridad: sin materiales; los que usan material,
 * solo el del club (conos tortuga, pelotas de tenis, escaleritas y vallas).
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

    var O = T.O;
    var G = P.gear;
    var VIEW = { court: "half", rotation: 90 };
    function S(players, phases, extra) {
        var s = { view: VIEW, players: players, phases: phases };
        if (extra && extra.cones) s.cones = extra.cones;
        if (extra && extra.gear) s.gear = extra.gear;
        return s;
    }

    var defs = [];
    function add(c) { defs.push(c); }

    add({
        id: "pfp-equilibrio-un-pie",
        name: "Equilibrio a un pie: de ojos abiertos a ojos cerrados",
        short: "La base de la estabilidad del tobillo",
        caps: ["equilibrio", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo a la vez",
        space: "Cualquier sector de la cancha, 1 m libre alrededor de cada jugador",
        objective: "Mejorar el control del tobillo, la rodilla y la cadera sobre un solo apoyo, quitando de a poco la ayuda de la vista.",
        secondary: ["Rodilla alineada con el pie", "Pelvis nivelada"],
        organization: "Jugadores dispersos, descalzos o con zapatillas, mirando al entrenador.",
        development: "Parado sobre un pie, la rodilla de apoyo apenas flexionada y la otra pierna con la rodilla a la altura de la cadera. Cuatro niveles de 20 segundos por pierna: 1) ojos abiertos mirando un punto fijo; 2) girando la cabeza lentamente a un lado y al otro; 3) mirando hacia arriba; 4) ojos cerrados. Se pasa al nivel siguiente solo si el anterior salió sin apoyar el otro pie.",
        dose: { t: "20 s por nivel y pierna", s: "1 a 2", rec: "Cambio de pierna", i: "Baja" },
        loads: [
            { a: "U9 U11", t: "15 s", s: "1", rec: "Cambio de pierna", i: "Baja", n: "Niveles 1 y 2. Jugar a «la cigüeña»: quién aguanta sin bajar el pie." },
            { a: "U13 U15", t: "20 s", s: "2", rec: "Cambio de pierna", i: "Baja", n: "Hasta el nivel 3; el 4 solo si el 3 sale limpio." },
            { a: "U17 Mayores", t: "30 s", s: "2", rec: "Cambio de pierna", i: "Baja a moderada", n: "Los cuatro niveles; en el 4, en posición atlética más baja." }
        ],
        technique: ["Rodilla de apoyo apenas flexionada, nunca bloqueada", "La rodilla apunta al segundo dedo del pie", "Cadera nivelada: no cae del lado de la pierna levantada", "Correcciones pequeñas con el tobillo, no con los brazos"],
        errors: ["Bloquear la rodilla de apoyo", "Apoyar la pierna levantada contra la de apoyo", "Inclinar el tronco hacia un costado para compensar", "Pasar a ojos cerrados antes de dominar el nivel anterior"],
        corrections: ["Pedir «rodilla blanda»", "Separar la pierna libre: un puño entre las dos", "Manos en la cintura para ver si la cadera se mantiene pareja", "Volver al nivel anterior si apoya más de dos veces"],
        variants: ["Sobre la línea de la cancha, con el pie apuntando en su dirección", "Con los brazos cruzados sobre el pecho", "En parejas: uno cuenta los apoyos del otro"],
        progressions: ["Pasar una pelota de mano a mano alrededor de la cintura mientras se sostiene", "En posición de tiro: rodilla más flexionada y brazos arriba"],
        regressions: ["Tocar la pared con un dedo", "Apoyar la punta del pie libre en el piso"],
        noBoard: "Ejercicio en el lugar: la descripción de los niveles alcanza."
    });

    add({
        id: "pfp-estrella-lineas",
        name: "La estrella: alcances con el pie sobre las líneas",
        short: "Equilibrio dinámico en ocho direcciones",
        caps: ["equilibrio", "estabilidad", "movilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [4, 6],
        players: "Todo el grupo, cada uno en un cruce de líneas de la cancha",
        space: "Cruces de líneas (esquinas de la llave, línea central con lateral) o líneas imaginarias",
        objective: "Controlar la rodilla y la cadera sobre un pie mientras la otra pierna se estira lo más lejos posible en distintas direcciones: el gesto de frenar y cambiar de dirección.",
        secondary: ["Fuerza del glúteo medio", "Movilidad de tobillo con carga"],
        organization: "Cada jugador parado en un cruce de líneas. El pie de apoyo en el centro; las líneas marcan las direcciones de alcance.",
        development: "Sobre la pierna derecha, con la izquierda tocar con la punta del pie lo más lejos posible hacia adelante, volver al centro sin apoyar; después hacia el costado y después hacia atrás. Se completan tres direcciones (adelante, lateral, atrás en diagonal) y se cambia de pierna. Cada toque es suave, con la punta: el peso sigue en la pierna de apoyo.",
        dose: { r: "3 vueltas de 3 direcciones por pierna", s: "2", rec: "30 s", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "2 vueltas de 3 direcciones", s: "1", rec: "30 s", i: "Baja", n: "Alcance corto, lo importante es la rodilla alineada." },
            { a: "U15 U17", r: "3 vueltas de 3 direcciones", s: "2", rec: "30 s", i: "Moderada" },
            { a: "Mayores", r: "3 vueltas de 5 direcciones (agregar diagonales adelante)", s: "2", rec: "30 s", i: "Moderada", n: "Medir el alcance con la línea y tratar de superarlo." }
        ],
        technique: ["La rodilla de apoyo sigue la línea del pie: no se va hacia adentro", "El talón de apoyo no se despega", "Tocar con la punta, sin descargar peso", "Volver al centro antes de la siguiente dirección"],
        errors: ["Rodilla que cae hacia adentro", "Apoyar todo el peso en el pie que alcanza", "Levantar el talón de apoyo", "Rotar la cadera para llegar más lejos"],
        corrections: ["Imaginar una linterna en la rodilla que alumbra el dedo gordo", "«Tocar un huevo sin romperlo» con la punta del pie", "Acortar el alcance hasta que el talón quede quieto", "Ombligo mirando al frente todo el tiempo"],
        variants: ["Con los ojos en un compañero que muestra números con los dedos", "Alcances con la mano en lugar del pie (bisagra de cadera)"],
        progressions: ["Agregar diagonales y ampliar a cinco direcciones", "Una pausa de 2 segundos en cada alcance"],
        regressions: ["Solo adelante y al costado", "Con una mano apoyada en la pared"],
        noBoard: "Se hace en el lugar sobre un cruce de líneas."
    });

    add({
        id: "pfp-aterrizaje-congelado",
        name: "Aterrizaje congelado: saltar y caer sin moverse",
        short: "Aprender a caer bien, la base de todo salto",
        caps: ["estabilidad", "equilibrio", "potencia"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [4, 6],
        players: "Todo el grupo, en filas de 4 o 5",
        space: "A lo ancho de la cancha",
        objective: "Enseñar a amortiguar el aterrizaje con tobillos, rodillas y cadera, y quedarse quieto al instante: protege rodillas y tobillos en cada salto del partido.",
        secondary: ["Alineación de rodillas al caer", "Caída silenciosa"],
        organization: "Filas detrás de la línea lateral. Cada jugador avanza con saltos hacia la otra banda; la fila siguiente sale cuando el anterior está a mitad de recorrido.",
        development: "Salto hacia adelante con dos pies, de distancia moderada, y caer «congelado»: pies a la distancia de la cadera, rodillas flexionadas sobre los pies, cadera atrás, pecho al frente y brazos adelante. Sostener 2 segundos sin moverse y saltar de nuevo. Cuando la caída sale estable, se pasa a caer en un pie (despegue con dos, caída con uno), alternando derecho e izquierdo.",
        dose: { r: "5 saltos por ancho", s: "3 anchos", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "4 saltos por ancho, siempre caída en dos pies", s: "3", rec: "La vuelta caminando", i: "Baja", n: "Juego: «estatua»; el que se mueve al caer repite el salto." },
            { a: "U13 U15", r: "5 saltos: 3 a dos pies y 2 a un pie", s: "3", rec: "La vuelta caminando", i: "Moderada" },
            { a: "U17 Mayores", r: "5 saltos a un pie alternado", s: "3", rec: "La vuelta caminando", i: "Moderada", n: "Agregar salto lateral y en diagonal." }
        ],
        technique: ["Caer con la parte delantera del pie y bajar el talón", "Rodillas por encima de los pies, nunca hacia adentro", "Cadera atrás, como para sentarse", "Caída silenciosa"],
        errors: ["Caer con las piernas rectas", "Rodillas que se juntan", "Caer con el talón primero, ruidoso", "Dar un paso extra para no perder el equilibrio"],
        corrections: ["Pedir «aterrizar como un gato»", "Pies separados al ancho de la cadera y rodillas «afuera»", "Saltar menos lejos hasta que la caída sea silenciosa", "Contar «uno, dos» quieto antes de seguir"],
        variants: ["Saltos laterales con caída congelada", "Saltos en diagonal en zigzag", "Con media vuelta en el aire (90°)"],
        progressions: ["Despegue con dos pies y caída con uno", "Saltar sobre la línea y caer congelado del otro lado a la señal"],
        regressions: ["Saltos en el lugar, muy bajos", "Bajar a posición de aterrizaje desde parado, sin salto"],
        noBoard: "Saltos en línea recta de banda a banda."
    });

    add({
        id: "pfp-cruz-un-pie",
        name: "La cruz: saltos a un pie sobre las líneas",
        short: "Estabilidad del tobillo con saltos cortos",
        caps: ["estabilidad", "coordinacion", "equilibrio"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [4, 5],
        players: "Todo el grupo, cada uno en un cruce de líneas",
        space: "Un cruce de líneas (por ejemplo, línea de tres puntos con línea de fondo) o una cruz imaginaria",
        objective: "Fortalecer la estabilidad del tobillo con saltos cortos a un pie en cuatro direcciones, controlando cada aterrizaje.",
        organization: "Cada jugador frente a un cruce de líneas que divide el piso en cuatro cuadrantes.",
        development: "Sobre un pie, saltar adelante, a un costado, atrás y al otro costado, recorriendo los cuatro cuadrantes. En la primera serie se estabiliza 2 segundos en cada cuadrante; en la segunda, saltos seguidos sin pausa pero sin pisar las líneas. Después, la otra pierna y en el sentido contrario.",
        dose: { r: "2 vueltas a la cruz por pierna y sentido", s: "2", rec: "40 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "1 vuelta con pausa por pierna", s: "2", rec: "40 s", i: "Baja a moderada", n: "Primero a dos pies; a un pie cuando no pisa las líneas." },
            { a: "U15 U17", r: "2 vueltas por pierna", s: "2", rec: "40 s", i: "Moderada" },
            { a: "Mayores", r: "3 vueltas por pierna (la última sin pausa)", s: "2", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Saltos cortos y rápidos, sin buscar altura", "Rodilla alineada en cada caída", "Tronco quieto: lo que se mueve es la pierna", "Mirada al frente, no a las líneas"],
        errors: ["Saltos altos y lentos", "Pisar las líneas", "Rodilla que cae hacia adentro al caer de costado", "Apoyar el otro pie"],
        corrections: ["«Pies rápidos, saltos chiquitos»", "Reducir el tamaño de la cruz imaginaria", "Pausa de 2 segundos para corregir la rodilla", "Volver a dos pies si apoya más de dos veces"],
        variants: ["Recorrido en diagonal (adelante derecha, atrás izquierda)", "El compañero dice el cuadrante al que saltar"],
        progressions: ["Ojos en el entrenador, que indica dirección con la mano", "Terminar con una salida de 3 m en la dirección que indique el entrenador"],
        regressions: ["A dos pies", "Solo adelante y atrás"],
        noBoard: "Se hace en el lugar sobre un cruce de líneas."
    });

    add({
        id: "pfp-avion-alcance",
        name: "El avión: bisagra a un pie con alcance al piso",
        short: "Equilibrio y control de cadera en la cadena posterior",
        caps: ["equilibrio", "estabilidad", "movilidad"], mode: "individual", equip: ["tortugas"],
        materialsText: "Un cono tortuga por jugador (opcional: se puede tocar el piso o una línea)",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo, cada uno con su espacio",
        space: "1,5 m libres por jugador",
        objective: "Controlar la cadera y la rodilla sobre un pie mientras el tronco se inclina y la pierna libre se estira hacia atrás: equilibrio con la cadena posterior trabajando.",
        organization: "Cada jugador de pie, con un cono tortuga a medio metro adelante del pie de apoyo.",
        development: "Sobre la pierna derecha, con la rodilla apenas flexionada, inclinar el tronco hacia adelante mientras la pierna izquierda se estira hacia atrás, como un avión, hasta tocar la tortuga con la mano izquierda. Volver a la posición vertical llevando la rodilla izquierda al pecho, sin apoyar el pie. Todas las repeticiones de un lado y después del otro.",
        dose: { r: "6 a 8 por pierna", s: "2", rec: "30 s", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "5 por pierna", s: "2", rec: "30 s", i: "Baja", n: "Se puede tocar la rodilla en lugar del cono." },
            { a: "U15 U17", r: "6 a 8 por pierna", s: "2", rec: "30 s", i: "Baja a moderada" },
            { a: "Mayores", r: "8 por pierna con 2 s de pausa abajo", s: "3", rec: "30 s", i: "Moderada" }
        ],
        technique: ["Espalda recta de la cabeza al talón de la pierna libre", "Caderas paralelas al piso: no se abren", "La rodilla de apoyo apenas flexionada", "Subir apretando el glúteo de la pierna de apoyo"],
        errors: ["Redondear la espalda para llegar al cono", "Abrir la cadera de la pierna libre hacia el costado", "Bloquear la rodilla de apoyo", "Hacerlo rápido para no perder el equilibrio"],
        corrections: ["«Cuello largo, pecho orgulloso»", "El pie libre apunta al piso, no al costado", "Rodilla blanda siempre", "Contar 3 segundos para bajar"],
        variants: ["Tocar con la mano del mismo lado de la pierna de apoyo", "Tres tortugas: adelante, adelante a la derecha y adelante a la izquierda"],
        progressions: ["Sostener una pelota de tenis en la mano libre y apoyarla sobre la tortuga", "Ojos en un compañero que se mueve"],
        regressions: ["Sin tocar el piso: inclinación corta con las manos en la cintura", "Con la punta del pie libre apoyada atrás"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfp-pase-un-pie",
        video: "pf-video-pase-un-pie",
        name: "Pases de pelota de tenis parado en un pie",
        short: "Equilibrio mientras la atención está en la pelota",
        caps: ["equilibrio", "coordinacion", "reaccion"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por pareja",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas",
        space: "3 m entre los integrantes de cada pareja",
        objective: "Sostener el equilibrio en un pie mientras la atención se va a recibir y lanzar: como en el juego, donde nunca se piensa en el tobillo.",
        organization: "Parejas enfrentadas a 3 metros, cada uno parado en un pie. Una pelota de tenis por pareja.",
        development: "Se pasan la pelota de tenis con lanzamiento suave por arriba, sin apoyar el otro pie. Cada 10 pases se cambia de pierna. Segunda parte: el que lanza la tira un poco a los costados o más baja, para que el compañero tenga que estirarse y recuperar el equilibrio después de atraparla.",
        dose: { r: "10 pases por pierna", s: "3", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "8 pases por pierna", s: "2", rec: "20 s", i: "Baja", n: "Lanzamientos fáciles, al pecho. Si cae, se recoge y sigue." },
            { a: "U13 U15", r: "10 pases por pierna, los últimos a los costados", s: "3", rec: "20 s", i: "Baja" },
            { a: "U17 Mayores", r: "12 pases por pierna con lanzamientos difíciles", s: "3", rec: "20 s", i: "Baja a moderada", n: "Atrapar con una sola mano." }
        ],
        technique: ["Rodilla de apoyo apenas flexionada", "Atrapar con las manos adelante del cuerpo y amortiguar", "Volver a estabilizarse antes de lanzar", "Lanzamientos controlados al pecho del compañero"],
        errors: ["Apoyar el pie libre para atrapar", "Lanzar fuerte o lejos del compañero", "Bloquear la rodilla de apoyo"],
        corrections: ["Si apoya, se suma un pase más", "El lanzador es responsable del pase: «pases para que la atrape»", "«Rodilla blanda»"],
        variants: ["Con un pique en el piso antes de llegar al compañero", "Atrapar con la mano contraria a la pierna de apoyo", "Dos pelotas a la vez, una cada uno"],
        progressions: ["Lanzar a los costados y a distintas alturas", "Postura de tiro: rodilla más flexionada"],
        regressions: ["Con los dos pies, en posición atlética", "Distancia de 2 m y pases rodando"],
        noBoard: "Dos jugadores enfrentados: alcanza con la descripción."
    });

    add({
        id: "pfp-perturbaciones-pareja",
        name: "Empujes del compañero sobre un pie",
        short: "Reaccionar a desequilibrios inesperados",
        caps: ["estabilidad", "equilibrio", "reaccion"], mode: "parejas", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Entrenar la reacción de tobillo, rodilla y cadera ante desequilibrios que no se esperan, como un contacto en el juego.",
        organization: "Un jugador parado en un pie, rodilla apenas flexionada y brazos cruzados; el compañero a su lado.",
        development: "El compañero empuja con la palma, suave y en distintos lugares (hombro, cadera, espalda, pecho) y en distintos momentos. El que está en un pie resiste sin apoyar el otro pie y vuelve a la posición. 20 segundos y se cambia de pierna; después se invierten los roles.",
        dose: { t: "20 s por pierna", s: "2 a 3", rec: "Cambio de rol", i: "Baja a moderada" },
        loads: [
            { a: "U13 U15", t: "15 s por pierna", s: "2", rec: "Cambio de rol", i: "Baja", n: "Empujes muy suaves y anunciados («¡va!»)." },
            { a: "U17 Mayores", t: "20 s por pierna", s: "3", rec: "Cambio de rol", i: "Moderada", n: "Empujes sin aviso y en posición de tiro." }
        ],
        technique: ["Rodilla flexionada y activa", "Zona media firme: el tronco no se dobla", "Volver al centro después de cada empuje", "Empujes con la palma abierta, cortos y controlados"],
        errors: ["Empujar fuerte o con golpes", "Bloquear la rodilla", "Dejar que el tronco se doble y la cadera quede atrás"],
        corrections: ["Regla: el empuje tiene que poder resistirse", "«Rodilla blanda, abdomen duro»", "Si apoya más de dos veces, empujes más suaves"],
        variants: ["En posición defensiva sobre los dos pies", "Con los ojos cerrados (solo U17 y Mayores, empujes muy suaves)"],
        progressions: ["En posición de tiro con los brazos arriba", "El que resiste sostiene una pelota con las dos manos"],
        regressions: ["Sobre los dos pies", "Empujes solo en los hombros"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pfp-duelo-palmas",
        name: "Duelo de palmas",
        short: "Juego de equilibrio y reacción en parejas",
        caps: ["equilibrio", "reaccion", "estabilidad"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 40, minutes: [3, 5],
        players: "En parejas de estatura parecida",
        space: "2 m² por pareja",
        objective: "Mejorar el equilibrio y la base de apoyo jugando: desequilibrar al compañero empujando solo palma con palma, sin mover los pies.",
        organization: "Parejas enfrentadas a un brazo de distancia, pies juntos (o en posición atlética, según la variante), palmas a la altura del pecho.",
        development: "Solo se puede tocar palma con palma. Cada uno trata de que el otro mueva un pie: empujando, amagando o quitando las manos para que el otro se vaya de largo. El que mueve un pie le da un punto al compañero. Partidos a 5 puntos y se cambia de pareja.",
        dose: { r: "Partidos a 5 puntos", s: "2 a 3", rec: "Cambio de pareja", i: "Baja a moderada" },
        loads: [
            { a: "U9 U11", r: "Partidos a 3 puntos", s: "3", rec: "Cambio de pareja", i: "Baja", n: "Pies separados al ancho de la cadera: es más fácil." },
            { a: "U13 U15", r: "Partidos a 5 puntos", s: "3", rec: "Cambio de pareja", i: "Baja a moderada" },
            { a: "U17 Mayores", r: "Partidos a 5 puntos en un pie", s: "2", rec: "Cambio de pareja", i: "Moderada" }
        ],
        technique: ["Rodillas flexionadas y peso en la parte delantera del pie", "Abdomen firme", "Ceder cuando el otro empuja fuerte: no siempre gana el que empuja más"],
        errors: ["Empujar el cuerpo en lugar de las palmas", "Quedarse rígido con las piernas rectas", "Golpear en vez de empujar"],
        corrections: ["Regla estricta: solo palma con palma; si toca otra parte, punto para el otro", "«Rodillas blandas, como un resorte»", "Empujes sostenidos, no golpes"],
        variants: ["En cuclillas", "Pies en línea, uno delante del otro", "En un pie"],
        progressions: ["Pies en línea (base angosta)", "En un pie y con cambio de pierna a cada punto"],
        regressions: ["Pies separados al ancho de los hombros", "Empujar solo con una mano"],
        noBoard: "Juego en parejas en el lugar."
    });

    add({
        id: "pfp-caminata-linea",
        name: "Caminar por la cuerda floja",
        short: "Equilibrio sobre la línea para los más chicos",
        caps: ["equilibrio", "coordinacion"], mode: "individual", equip: [],
        ages: "U9 U11 U13", level: "Inicial", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo, repartido en las líneas de la cancha",
        space: "Líneas de la cancha (lateral, de fondo, de la llave)",
        objective: "Desarrollar el equilibrio y la conciencia del pie en las categorías formativas, caminando sobre una línea de distintas formas.",
        organization: "Cada jugador sobre una línea de la cancha, separado 2 m del siguiente.",
        development: "Recorrer la línea como si fuera una cuerda floja: 1) caminando talón con punta, brazos abiertos; 2) en puntas de pie; 3) hacia atrás, punta con talón; 4) parando cada tres pasos en un pie durante 3 segundos; 5) con los brazos cruzados. El que se cae de la línea vuelve al principio del tramo.",
        dose: { r: "5 tramos de 10 m (un tramo por forma)", s: "1", rec: "La vuelta caminando", i: "Baja" },
        loads: [
            { a: "U9", r: "3 tramos (formas 1, 2 y 4)", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Contarlo como un cuento: el río tiene cocodrilos." },
            { a: "U11 U13", r: "5 tramos", s: "1 a 2", rec: "La vuelta caminando", i: "Baja", n: "Agregar la mirada arriba en el último tramo." }
        ],
        technique: ["Mirada al frente, no a los pies", "Pasos lentos y controlados", "Brazos que ayudan, sin movimientos bruscos"],
        errors: ["Mirar los pies todo el tiempo", "Ir rápido para no caerse", "Pisar fuera de la línea y seguir"],
        corrections: ["Mirar al entrenador al final de la línea", "Contar los pasos en voz alta, despacio", "Si pisa afuera, vuelve 3 pasos"],
        variants: ["Llevar una pelota de tenis en la palma de la mano", "En parejas, de la mano, cada uno en su línea"],
        progressions: ["Pararse en un pie y mirar arriba cada 3 pasos", "Recorrer la línea de la llave con sus cambios de dirección"],
        regressions: ["Línea ancha: un pie a cada lado de la línea", "Tomado de la mano de un compañero"],
        noBoard: "Se recorre cualquier línea de la cancha."
    });

    add({
        id: "pfp-estatuas",
        name: "Estatuas: correr y congelarse en la pose pedida",
        short: "Juego de frenada y equilibrio para formativas",
        caps: ["equilibrio", "reaccion", "estabilidad"], mode: "grupal", equip: [],
        ages: "U9 U11 U13", level: "Inicial", min: 4, max: 30, minutes: [4, 6],
        players: "Todo el grupo",
        space: "Media cancha",
        objective: "Aprender a frenar desde la carrera y quedarse estable en distintas posturas, jugando.",
        secondary: ["Escuchar la consigna", "Frenada en dos tiempos"],
        organization: "Todos trotan libremente por la media cancha sin chocarse. El entrenador en el centro.",
        development: "Al silbato, el entrenador nombra una estatua y todos deben frenar y quedarse quietos en esa pose 3 segundos: «flamenco» (en un pie), «avión» (en un pie con el tronco adelante), «defensor» (posición defensiva baja), «tirador» (rodillas flexionadas y brazos arriba) o «sapo» (cuclillas con manos en el piso). El que se mueve hace un saltito y sigue jugando.",
        dose: { t: "40 s de juego", s: "4 a 5", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U9", t: "30 s", s: "4", rec: "20 s", i: "Baja a moderada", n: "Tres estatuas: flamenco, defensor y sapo." },
            { a: "U11 U13", t: "40 s", s: "5", rec: "20 s", i: "Moderada", n: "Las cinco estatuas y frenadas desde carrera más rápida." }
        ],
        technique: ["Frenar con pasos cortos antes de la pose", "Rodillas flexionadas en todas las estatuas", "Mirada al frente"],
        errors: ["Frenar de golpe con las piernas rectas", "Chocar con los compañeros", "Moverse en la pose"],
        corrections: ["«Dos pasitos y estatua»", "Correr mirando los espacios libres", "Contar 3 en voz alta todos juntos"],
        variants: ["Las estatuas se piden con gestos en lugar de palabras", "Un jugador elige la estatua"],
        progressions: ["Trotar con pelota y congelarse con ella", "Dos estatuas seguidas: «flamenco y avión»"],
        regressions: ["Caminar rápido en lugar de trotar", "Solo dos estatuas"],
        board: {
            id: "pfp-estatuas",
            title: "Estatuas",
            intro: "Todos trotan libres por media cancha; el entrenador (E) en el centro.",
            spec: S({ c: T.coach(7.5, 7.5), o1: O("1", 4, 3.5), o2: O("2", 10, 3), o3: O("3", 11.5, 10.5), o4: O("4", 4.5, 11.5), o5: O("5", 8, 12.5) }, [
                { name: "Trote libre", note: "Cada uno busca espacios libres, sin chocarse.", strokes: [["move", "o1", [6, 2.5]], ["move", "o2", [12, 5]], ["move", "o3", [9.5, 12]], ["move", "o4", [3.5, 9]], ["move", "o5", [10.5, 13]]] },
                { name: "Silbato: «¡flamenco!»", note: "Dos pasos cortos para frenar y quedarse en un pie 3 segundos." },
                { name: "Sigue el juego", note: "Vuelven a trotar hasta la próxima estatua.", strokes: [["move", "o1", [8.5, 4]], ["move", "o2", [12.5, 8]], ["move", "o3", [6.5, 12]], ["move", "o4", [3, 6]], ["move", "o5", [12, 11]]] }
            ])
        }
    });

    add({
        id: "pfp-escalerita-freno",
        name: "Escalerita a un pie con freno",
        short: "Estabilizar el tobillo después de cada salto",
        caps: ["estabilidad", "coordinacion", "equilibrio"], mode: "grupal", equip: ["escaleritas"],
        materialsText: "Las dos escaleritas, en paralelo",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [5, 6],
        players: "Dos filas, una en cada escalerita",
        space: "Las escaleritas tendidas en paralelo, a 3 m una de otra",
        objective: "Combinar saltos cortos a un pie con frenadas estables: el tobillo aprende a controlar el apoyo en cada cuadro.",
        organization: "Dos escaleritas en paralelo. Una fila de jugadores al comienzo de cada una; el siguiente sale cuando el anterior pasó la mitad. Regreso trotando por afuera.",
        development: "Primera pasada: a un pie, un salto en cada cuadro, y cada dos cuadros frenar y sostener 2 segundos. Segunda pasada con la otra pierna. Tercera: saltos laterales a un pie, entrando y saliendo de la escalerita, con freno al final de cada cuadro. Al terminar, se sale con 3 m de trote.",
        dose: { r: "4 pasadas (2 por pierna)", s: "2", rec: "El regreso trotando", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "2 pasadas por pierna, freno en cada cuadro", s: "1", rec: "El regreso caminando", i: "Baja a moderada", n: "Si no se sostiene, se hace a dos pies." },
            { a: "U15 U17", r: "2 pasadas por pierna, freno cada dos cuadros", s: "2", rec: "El regreso trotando", i: "Moderada" },
            { a: "Mayores", r: "3 pasadas por pierna con la lateral", s: "2", rec: "El regreso trotando", i: "Moderada a alta" }
        ],
        technique: ["Saltos cortos y bajos", "Caída sobre la parte delantera del pie con la rodilla alineada", "Brazos activos que ayudan a frenar", "Mirada al frente, la escalerita se ve de reojo"],
        errors: ["Pisar los travesaños", "Saltos altos y lentos", "Rodilla que se va hacia adentro en el freno", "Saltar sin pausa cuando toca frenar"],
        corrections: ["Cuadro por cuadro, sin apuro", "«Pies cerca del piso»", "Frenar y mirar la rodilla una vez para tomar conciencia", "El entrenador marca el freno con palmas"],
        variants: ["Salto hacia adelante y uno hacia atrás", "Zigzag a un pie por fuera de la escalerita"],
        progressions: ["Freno de 2 segundos con los ojos cerrados (solo Mayores)", "Salida rápida de 5 m al terminar"],
        regressions: ["A dos pies", "Caminando con pausa en un pie en cada cuadro"],
        board: {
            id: "pfp-escalerita-freno",
            title: "Escalerita a un pie con freno",
            intro: "Dos escaleritas paralelas, una fila en cada una.",
            spec: S({ o1: O("1", 10.6, 5), o2: O("2", 11.6, 5), o3: O("3", 10.6, 10), o4: O("4", 11.6, 10) }, [
                { name: "Organización", note: "Una fila detrás de cada escalerita." },
                { name: "Saltos a un pie", note: "Un salto por cuadro; cada dos cuadros, freno de 2 segundos.", strokes: [["move", "o1", [3.7, 5]], ["move", "o3", [3.7, 10]]] },
                { name: "Salida y regreso", note: "Al terminar, 3 m de trote y regreso por afuera.", strokes: [["move", "o1", [3, 3]], ["move", "o3", [3, 12]]] }
            ], { gear: [G.ladder(5.6, 5, 4, "x"), G.ladder(5.6, 10, 4, "x")] })
        }
    });

    add({
        id: "pfp-vallas-aterrizaje",
        name: "Pasar la valla y caer estable",
        short: "Aterrizaje controlado después de un obstáculo",
        caps: ["estabilidad", "potencia", "equilibrio"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas, una en cada carril",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [5, 6],
        players: "Dos filas, una por valla",
        space: "Dos carriles de 6 m",
        objective: "Practicar un aterrizaje estable después de saltar un obstáculo, la situación que más exige a rodillas y tobillos.",
        organization: "Una valla en cada carril, a 3 m de la salida. Una fila detrás de cada valla.",
        development: "Dos pasos de impulso, salto a dos pies por encima de la valla y caída congelada 2 segundos. Después: caer en un pie (el que indique el entrenador) y sostener. Tercera variante: saltar la valla de costado, con caída lateral estable. Se vuelve caminando por fuera.",
        dose: { r: "6 saltos", s: "2", rec: "El regreso caminando", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "5 saltos a dos pies, valla en la posición más baja", s: "2", rec: "El regreso caminando", i: "Baja a moderada", n: "Si la caída no es estable, saltar una línea en vez de la valla." },
            { a: "U15 U17", r: "6 saltos: 4 a dos pies y 2 cayendo en un pie", s: "2", rec: "El regreso caminando", i: "Moderada" },
            { a: "Mayores", r: "6 saltos con caída a un pie y lateral", s: "3", rec: "El regreso caminando", i: "Moderada a alta" }
        ],
        technique: ["Despegue con los dos pies a la vez", "Rodillas arriba al pasar la valla", "Caída silenciosa, rodillas sobre los pies", "Quedarse quieto 2 segundos"],
        errors: ["Saltar de un solo pie sin querer", "Caer con piernas rectas", "Rodillas hacia adentro", "Tocar la valla por saltar bajo"],
        corrections: ["Pararse cerca de la valla para despegar a dos pies", "«Aterrizar como un gato»", "Bajar la altura de la valla", "Pensar en subir las rodillas, no en estirarse"],
        variants: ["Despegue lateral", "Caída y salida en carrera hacia el lado que indique el entrenador"],
        progressions: ["Caer en un pie", "Caer y, sin pausa, hacer un salto vertical"],
        regressions: ["Saltar una línea de la cancha en lugar de la valla", "Paso por encima de la valla caminando, con pausa en un pie"],
        board: {
            id: "pfp-vallas-aterrizaje",
            title: "Pasar la valla y caer estable",
            intro: "Una valla por carril, una fila detrás de cada una.",
            spec: S({ o1: O("1", 11, 5), o2: O("2", 12.2, 5), o3: O("3", 11, 10), o4: O("4", 12.2, 10), c: T.coach(5, 7.5) }, [
                { name: "Organización", note: "Valla a 3 m de la salida; el entrenador (E) adelante." },
                { name: "Salto y caída congelada", note: "Dos pasos, salto a dos pies sobre la valla, caída quieta 2 segundos.", strokes: [["move", "o1", [7, 5]], ["move", "o3", [7, 10]]] },
                { name: "Regreso", note: "Vuelven caminando por fuera del carril.", strokes: [["move", "o1", [12.2, 3.5]], ["move", "o3", [12.2, 11.5]]] }
            ], { gear: [G.hurdle(8.5, 5, "y"), G.hurdle(8.5, 10, "y")] })
        }
    });

    add({
        id: "pfp-freno-un-pie",
        name: "Frenar en un pie desde el trote",
        short: "Desaceleración controlada como en el juego",
        caps: ["estabilidad", "agilidad", "fuerza"], mode: "grupal", equip: ["conos"],
        materialsText: "Cuatro conos chicos para marcar los puntos de freno",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 20, minutes: [5, 6],
        players: "Dos filas",
        space: "Dos carriles de 10 m",
        objective: "Aprender a frenar la carrera de manera estable sobre un pie: la acción del partido en la que más se lesionan rodillas y tobillos.",
        secondary: ["Bajar el centro de gravedad antes de frenar", "Rodilla alineada en el apoyo"],
        organization: "Dos carriles. En cada uno, un cono de salida y otro de freno a 8 m.",
        development: "Trote progresivo hacia el cono de freno. Al llegar, pasos más cortos, bajar la cadera y frenar sobre la pierna que indique el entrenador, sosteniendo 2 segundos en un pie. Volver trotando de espaldas a la fila. Cuando la frenada es estable, se aumenta la velocidad de llegada.",
        dose: { r: "6 frenadas (3 por pierna)", s: "2", rec: "El regreso", i: "Moderada" },
        loads: [
            { a: "U13 U15", r: "6 frenadas: primero a dos pies, después en un pie", s: "2", rec: "El regreso caminando", i: "Moderada", n: "Llegada al trote suave." },
            { a: "U17 Mayores", r: "8 frenadas (4 por pierna)", s: "2", rec: "El regreso trotando de espaldas", i: "Moderada a alta", n: "Llegada a 70-80 % de velocidad." }
        ],
        technique: ["Pasos más cortos en los últimos metros", "Cadera baja y tronco levemente adelante", "La rodilla del apoyo apunta al pie", "Brazos activos para equilibrar"],
        errors: ["Frenar con un solo paso largo y la pierna recta", "Tronco hacia atrás", "Rodilla hacia adentro", "Llegar demasiado rápido antes de dominar la técnica"],
        corrections: ["«Pasitos y sentate»", "Pecho sobre las rodillas", "Revisar la rodilla en el espejo del compañero", "Bajar la velocidad de llegada"],
        variants: ["Frenar y salir hacia atrás", "Frenar en el pie contrario al que dice el entrenador"],
        progressions: ["Freno y cambio de dirección de 90°", "Freno a la señal, sin saber en qué cono"],
        regressions: ["Frenar en dos pies en posición atlética", "Llegar caminando rápido"],
        board: {
            id: "pfp-freno-un-pie",
            title: "Frenar en un pie",
            intro: "Dos carriles con un cono de salida y uno de freno.",
            spec: S({ o1: O("1", 12.5, 5), o2: O("2", 13.5, 5), o3: O("3", 12.5, 10), o4: O("4", 13.5, 10), c: T.coach(3, 7.5) }, [
                { name: "Organización", note: "Cono de freno a 8 m de la salida." },
                { name: "Trote progresivo y freno", note: "Últimos pasos cortos, freno en un pie junto al cono y 2 segundos quieto.", strokes: [["move", "o1", [4.8, 5]], ["move", "o3", [4.8, 10]]] },
                { name: "Regreso de espaldas", note: "Vuelven trotando de espaldas a su fila.", strokes: [["move", "o1", [12.5, 3.8]], ["move", "o3", [12.5, 11.2]]] }
            ], { cones: [[12.2, 5], [4.5, 5], [12.2, 10], [4.5, 10]] })
        }
    });

    add({
        id: "pfp-contacto-aire",
        name: "Contacto en el aire y aterrizaje estable",
        short: "Absorber el choque y caer controlado",
        caps: ["estabilidad", "fuerza", "equilibrio"], mode: "parejas", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas de peso y estatura parecidos",
        space: "2 m² por pareja",
        objective: "Preparar el cuerpo para el contacto en el aire (rebote, bandeja con oposición) y para caer estable después de un choque.",
        organization: "Parejas lado a lado, hombro con hombro, a medio metro.",
        development: "A la señal, los dos saltan a la vez y se tocan suavemente con el hombro (o cadera con cadera) en el punto más alto. Aterrizan congelados, en posición atlética, sin dar pasos. Primero con contacto mínimo; cuando la caída es estable, contacto un poco más firme. Cambiar de lado para usar los dos hombros.",
        dose: { r: "6 saltos por lado", s: "2", rec: "40 s", i: "Moderada" },
        loads: [
            { a: "U15", r: "5 saltos por lado con contacto mínimo", s: "2", rec: "40 s", i: "Moderada", n: "Primero sin salto: apoyo de hombros parados." },
            { a: "U17 Mayores", r: "6 saltos por lado con contacto firme", s: "2", rec: "40 s", i: "Moderada a alta", n: "Agregar una pelota sostenida arriba como en el rebote." }
        ],
        technique: ["Zona media firme antes del contacto", "Contacto con el hombro, nunca con codos ni manos", "Aterrizaje con las dos piernas y rodillas alineadas", "Mirar al frente al caer"],
        errors: ["Empujar con los brazos", "Caer con las piernas rectas", "Contacto demasiado fuerte al principio", "Saltar en distinto momento"],
        corrections: ["Brazos arriba o cruzados durante el salto", "«Caer como un gato» aunque haya choque", "Empezar con contacto suave y subir de a poco", "Contar «uno, dos, ¡ya!» en voz alta"],
        variants: ["Contacto de frente, pecho con pecho, con brazos arriba", "Saltando con una pelota arriba entre los dos"],
        progressions: ["Contacto más firme", "Caer en un pie"],
        regressions: ["Sin salto: apoyo de hombros en posición atlética", "Salto sin contacto, solo coordinando el momento"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pfp-tortugas-reaccion",
        name: "Alcanzar el color en un pie",
        short: "Equilibrio con reacción al color que dice el compañero",
        caps: ["equilibrio", "reaccion", "estabilidad"], mode: "parejas", equip: ["tortugas"],
        materialsText: "Cinco conos tortuga de distintos colores por pareja",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 20, minutes: [4, 5],
        players: "En parejas",
        space: "Un semicírculo de 1 m de radio por pareja",
        objective: "Sostener el equilibrio en un pie mientras se reacciona a una consigna y se alcanza un objetivo bajo, en distintas direcciones.",
        organization: "Un jugador parado en un pie en el centro; cinco tortugas de colores en semicírculo adelante y a los costados, a un metro. El compañero detrás de las tortugas.",
        development: "El compañero dice un color y el que está en un pie se inclina y toca esa tortuga con la mano, sin apoyar el otro pie, y vuelve a la posición vertical. Diez alcances y se cambia de pierna. Después se invierten los roles.",
        dose: { r: "10 alcances por pierna", s: "2", rec: "Cambio de rol", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "6 alcances por pierna", s: "2", rec: "Cambio de rol", i: "Baja", n: "Tortugas cerca (70 cm) y colores dichos despacio." },
            { a: "U15 U17", r: "10 alcances por pierna", s: "2", rec: "Cambio de rol", i: "Baja a moderada" },
            { a: "Mayores", r: "12 alcances por pierna, colores seguidos", s: "3", rec: "Cambio de rol", i: "Moderada", n: "El compañero muestra la mano en vez de decir el color." }
        ],
        technique: ["La rodilla de apoyo sigue al pie en cada alcance", "Bajar flexionando cadera y rodilla", "Volver a la vertical antes del siguiente color"],
        errors: ["Apoyar el pie libre para llegar", "Doblar solo la espalda", "Rodilla que cae hacia adentro al alcanzar los colores del costado"],
        corrections: ["Acercar las tortugas", "«La cola atrás, como para sentarse»", "Pausa en la vertical antes del siguiente"],
        variants: ["Tocar con la mano contraria a la pierna de apoyo", "Dos colores seguidos"],
        progressions: ["Tortugas más lejos", "El compañero señala sin hablar"],
        regressions: ["Sobre los dos pies, en sentadilla", "Solo tres tortugas, adelante"],
        board: {
            id: "pfp-tortugas-reaccion",
            title: "Alcanzar el color en un pie",
            intro: "El jugador 1 en un pie, cinco tortugas en semicírculo y el compañero (2) que dice los colores.",
            spec: S({ o1: O("1", 9, 7.5), o2: O("2", 6.2, 7.5) }, [
                { name: "Organización", note: "Tortugas a un metro, adelante y a los costados del jugador en un pie." },
                { name: "«¡Verde!»", note: "Se inclina y toca la tortuga verde, a su derecha, sin apoyar el otro pie.", strokes: [["move", "o1", [8.8, 6.6]]] },
                { name: "Vuelta y «¡azul!»", note: "Vuelve a la vertical y alcanza la azul, adelante.", strokes: [["move", "o1", [8.3, 7.5]]] }
            ], { gear: [G.marker(9, 6.3, "verde"), G.marker(8.2, 6.6, "amarillo"), G.marker(7.9, 7.5, "azul"), G.marker(8.2, 8.4, "rojo"), G.marker(9, 8.7, "naranja")] })
        }
    });

    add({
        id: "pfp-circuito-estabilidad",
        name: "Circuito de estabilidad en cuatro estaciones",
        short: "Equilibrio, saltos y aterrizajes en rotación",
        caps: ["estabilidad", "equilibrio", "coordinacion"], mode: "grupal", equip: ["escaleritas", "vallas", "pelotas"],
        materialsText: "Una escalerita, una valla y pelotas de tenis (una por pareja en la estación 1)",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 8, max: 24, minutes: [10, 14],
        players: "Cuatro grupos de 2 a 6 jugadores",
        space: "Media cancha dividida en cuatro sectores",
        objective: "Reunir en un mismo bloque el trabajo de equilibrio estático, dinámico y de aterrizaje, con todo el grupo activo a la vez.",
        organization: "Cuatro estaciones en media cancha: 1) pases en un pie con pelota de tenis (parejas); 2) la cruz a un pie sobre las líneas; 3) escalerita a un pie con freno; 4) salto de la valla con caída congelada. Un grupo por estación.",
        development: "Cada estación dura 1 minuto y medio de trabajo; al silbato, 30 segundos para rotar a la estación siguiente en orden de número (de la 4 se pasa a la 1). En cada estación la consigna es la misma: calidad del apoyo antes que velocidad. Dos vueltas completas en las categorías mayores.",
        dose: { t: "90 s por estación", s: "1 a 2 vueltas", rec: "30 s para rotar", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "60 s por estación", s: "1 vuelta", rec: "30 s", i: "Baja a moderada", n: "Estación 4: saltar la línea en lugar de la valla si la caída no es estable." },
            { a: "U15 U17", t: "90 s por estación", s: "1 a 2 vueltas", rec: "30 s", i: "Moderada" },
            { a: "Mayores", t: "90 s por estación", s: "2 vueltas", rec: "30 s", i: "Moderada a alta", n: "En la segunda vuelta, versión más difícil de cada estación." }
        ],
        technique: ["En todas las estaciones: rodilla alineada y caída silenciosa", "Tronco firme", "Cada repetición con pausa de control"],
        errors: ["Acelerar en las estaciones para «hacer más»", "Rotar desordenado y perder tiempo", "Hacer siempre con la misma pierna"],
        corrections: ["Contar repeticiones bien hechas, no repeticiones totales", "Mostrar el sentido de rotación antes de empezar", "Cambiar de pierna a mitad de tiempo"],
        variants: ["Reemplazar una estación por el duelo de palmas", "Estaciones sin materiales: equilibrio, cruz, estrella y aterrizaje congelado"],
        progressions: ["Ojos cerrados en la estación 1 (sin pases)", "Segunda vuelta con la versión avanzada"],
        regressions: ["Solo tres estaciones y más tiempo de rotación", "Todo a dos pies"],
        board: {
            id: "pfp-circuito-estabilidad",
            title: "Circuito de estabilidad",
            intro: "Cuatro estaciones en media cancha: 1 pases en un pie, 2 la cruz, 3 escalerita, 4 valla.",
            spec: S({ o1: O("1", 4.5, 3), o2: O("2", 4.5, 5.5), o3: O("3", 4.5, 11.5), o4: O("4", 13, 10), o5: O("5", 10.5, 3.5) }, [
                { name: "Estaciones", note: "1 arriba a la derecha (pases), 2 arriba a la izquierda (cruz), 3 abajo a la izquierda (escalerita), 4 abajo a la derecha (valla).", gear: [G.ladder(10.5, 10, 4, "x"), G.hurdle(10.5, 4.8, "y"), G.tball(4.5, 4.3)] },
                { name: "Trabajo", note: "90 segundos en cada estación, con pausa de control en cada repetición.", gear: [G.ladder(10.5, 10, 4, "x"), G.hurdle(10.5, 4.8, "y")], strokes: [["move", "o4", [8.2, 10]], ["move", "o5", [12, 3.5]]] },
                { name: "Rotación", note: "Al silbato rotan a la estación siguiente: 1 → 2 → 3 → 4 → 1.", strokes: [["move", "o1", [5.5, 10.5]], ["move", "o2", [3.8, 12.5]], ["move", "o3", [13, 11]], ["move", "o4", [11.5, 4]], ["move", "o5", [5, 4]]] }
            ], { gear: [G.ladder(10.5, 10, 4, "x"), G.hurdle(10.5, 4.8, "y")] })
        }
    });

    add({
        id: "pfp-tiro-un-pie",
        name: "Postura de tiro sobre un pie",
        short: "Estabilidad con la técnica de lanzamiento",
        caps: ["equilibrio", "estabilidad", "coordinacion"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por pareja",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [3, 5],
        players: "En parejas",
        space: "4 m entre los integrantes de cada pareja",
        objective: "Vincular el equilibrio con el gesto del tiro: subir a la posición de lanzamiento y aterrizar estable, sin perder la alineación.",
        organization: "Parejas enfrentadas a 4 m. El que trabaja con una pelota de tenis en la mano de tiro.",
        development: "Desde posición de tiro (rodillas flexionadas, pelota arriba), hace un pequeño salto, suelta la pelota en una parábola alta hacia las manos del compañero y aterriza sobre un pie quedándose quieto 2 segundos. El compañero le devuelve la pelota rodando. Cinco lanzamientos aterrizando en el pie derecho y cinco en el izquierdo; luego cambian roles.",
        dose: { r: "5 lanzamientos por pierna", s: "2", rec: "Cambio de rol", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "5 por pierna, sin salto", s: "2", rec: "Cambio de rol", i: "Baja", n: "Lanzar desde puntas de pie y terminar en un pie." },
            { a: "U15 U17 Mayores", r: "6 por pierna con salto", s: "2", rec: "Cambio de rol", i: "Moderada", n: "Exigir la muñeca quieta arriba durante el aterrizaje." }
        ],
        technique: ["Lanzar con la mano de tiro, codo debajo de la pelota", "Aterrizar en el mismo lugar del despegue", "Rodilla de apoyo alineada", "Mantener el brazo de tiro arriba hasta estabilizar"],
        errors: ["Irse hacia adelante al lanzar", "Aterrizar con la rodilla hacia adentro", "Lanzar plano"],
        corrections: ["Marcar el punto de despegue con una línea: aterrizar ahí", "«Rodilla al dedo gordo»", "Pedir parábola alta, como el tiro"],
        variants: ["Aterrizar sobre los dos pies y después levantar uno", "Recibir de un pase antes de lanzar"],
        progressions: ["Salto más alto", "El compañero pide en qué pie aterrizar en el aire"],
        regressions: ["Sin salto y sin pelota: postura de tiro en un pie", "Aterrizar a dos pies"],
        noBoard: "Dos jugadores enfrentados."
    });

    /* ---------- Ampliación (2026-12-17) ---------- */

    add({
        id: "pfp-pies-caminata",
        name: "Caminata de pies: puntas, talones y bordes",
        short: "Fuerza y sensibilidad del pie y el tobillo",
        caps: ["equilibrio", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo, en filas",
        space: "A lo ancho de la cancha",
        objective: "Despertar los músculos del pie y del tobillo, que son la base de los apoyos, frenos y aterrizajes, caminando sobre distintas partes del pie.",
        secondary: ["Control del tobillo en todas las direcciones", "Postura alta"],
        organization: "Filas de 3 o 4 jugadores en la línea lateral.",
        development: "Cuatro tramos de medio ancho de cancha: 1) en puntas de pie, talones bien altos; 2) sobre los talones, puntas arriba; 3) sobre el borde externo de los pies; 4) sobre el borde interno, con cuidado y pasos cortos. Tronco alto y brazos libres para equilibrarse. Se vuelve caminando normal.",
        dose: { r: "4 tramos de medio ancho", s: "1 a 2", rec: "La vuelta caminando", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "Puntas y talones, medio ancho cada uno", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Como juego: «caminamos como gigantes y como pingüinos»." },
            { a: "U13 U15 U17 Mayores", r: "Los 4 tramos", s: "2", rec: "La vuelta caminando", i: "Baja", n: "Segunda serie hacia atrás." }
        ],
        technique: ["Pasos cortos y controlados", "Tronco alto", "En puntas, los talones bien altos todo el tramo"],
        errors: ["Bajar los talones en el tramo de puntas", "Inclinarse hacia adelante", "Pasos largos que hacen perder el control"],
        corrections: ["«Más alto que tu compañero»", "Mirada al frente", "Pasos de medio pie"],
        variants: ["Hacia atrás", "Con los ojos cerrados unos pasos (tomado del compañero)"],
        progressions: ["Hacia atrás", "Más distancia"],
        regressions: ["Solo puntas y talones", "Tomado de la mano de un compañero"],
        noBoard: "Caminata a lo ancho de la cancha."
    });

    add({
        id: "pfp-rayuela-tortugas",
        name: "Rayuela de tortugas: saltos a un pie con pausa",
        short: "Aterrizar a un pie con control en distintas direcciones",
        caps: ["equilibrio", "estabilidad", "potencia"], mode: "grupal", equip: ["tortugas"],
        materialsText: "6 conos tortuga por recorrido",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [4, 6],
        players: "Dos filas",
        space: "Dos carriles de 6 m",
        objective: "Aprender a caer sobre un pie y quedarse quieto después de saltos cortos hacia adelante y en diagonal, como en las recepciones y apoyos del juego.",
        organization: "Seis tortugas en zigzag por carril, separadas 60 a 80 cm. Fila al comienzo de cada carril.",
        development: "Saltar a un pie de tortuga en tortuga (al lado de cada una, no encima) y quedarse quieto 2 segundos en cada caída antes del siguiente salto. Ida con un pie y vuelta con el otro. La rodilla queda alineada con el pie y la cadera no se cae hacia el costado.",
        dose: { r: "2 pasadas por pie", s: "1 a 2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "1 pasada por pie, tortugas a 50 cm", s: "1 a 2", rec: "30 s", i: "Baja a moderada", n: "Si hace falta, apoyar el otro pie un instante entre saltos." },
            { a: "U15 U17 Mayores", r: "2 pasadas por pie, tortugas a 80 cm", s: "2", rec: "30 s", i: "Moderada", n: "Pausa de 3 segundos en cada caída." }
        ],
        technique: ["Caer sobre la parte delantera del pie y bajar el talón", "Rodilla flexionada y alineada con el pie", "Cadera nivelada"],
        errors: ["Rodilla que se va hacia adentro al caer", "Caer con la pierna recta", "No sostener la pausa"],
        corrections: ["Saltos más cortos hasta que la caída sea limpia", "«Caé como un resorte»", "Contar en voz alta la pausa"],
        variants: ["Saltos laterales a un pie", "Saltos hacia atrás (solo mayores, cortos)"],
        progressions: ["Tortugas más separadas", "Pausa más larga"],
        regressions: ["Saltos a dos pies con caída a un pie", "Tortugas más juntas"],
        board: {
            id: "pfp-rayuela-tortugas",
            title: "Rayuela de tortugas",
            intro: "Tortugas en zigzag; saltos a un pie con pausa en cada caída.",
            spec: S({ o1: O("1", 10.6, 4.5), o2: O("2", 10.6, 10.5) }, [
                { name: "Organización", note: "Una fila por carril." },
                { name: "Ida a un pie", note: "Salto, caída y pausa de 2 segundos en cada tortuga.", strokes: [["cut", "o1", [4.2, 4.5]], ["cut", "o2", [4.2, 10.5]]] },
                { name: "Vuelta con el otro pie", note: "Mismo recorrido con la otra pierna.", strokes: [["cut", "o1", [10.6, 4.5]], ["cut", "o2", [10.6, 10.5]]] }
            ], { gear: [G.marker(9.4, 4, "naranja"), G.marker(8.6, 5, "naranja"), G.marker(7.8, 4, "naranja"), G.marker(7, 5, "naranja"), G.marker(6.2, 4, "naranja"), G.marker(5.4, 5, "naranja"), G.marker(9.4, 10, "verde"), G.marker(8.6, 11, "verde"), G.marker(7.8, 10, "verde"), G.marker(7, 11, "verde"), G.marker(6.2, 10, "verde"), G.marker(5.4, 11, "verde")] })
        }
    });

    add({
        id: "pfp-pelota-alrededor",
        name: "Pelota de tenis alrededor del cuerpo sobre un pie",
        short: "Equilibrio mientras las manos y la mirada trabajan",
        caps: ["equilibrio", "coordinacion"], mode: "individual", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por jugador",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "1,5 m libres por jugador",
        objective: "Mantener el equilibrio sobre un pie mientras se mueve una pelota alrededor del cuerpo, como cuando hay que controlar el balón con el cuerpo en desequilibrio.",
        organization: "Jugadores dispersos, cada uno con una pelota de tenis, parados en un pie con la rodilla apenas flexionada.",
        development: "Pasar la pelota de una mano a la otra alrededor de la cintura (5 vueltas por sentido), después alrededor de la cabeza (5 vueltas) y por último por debajo de la rodilla levantada, en forma de ocho (5 veces). Cambiar de pierna. Si se apoya el otro pie, se sigue desde donde se estaba.",
        dose: { r: "5 vueltas por movimiento", s: "1 por pierna", rec: "Cambio de pierna", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "3 vueltas por movimiento, sin el ocho", s: "1 por pierna", rec: "Cambio de pierna", i: "Baja", n: "Vale tocar el piso con la punta del otro pie." },
            { a: "U13 U15", r: "5 vueltas por movimiento", s: "1 por pierna", rec: "Cambio de pierna", i: "Baja" },
            { a: "U17 Mayores", r: "5 vueltas por movimiento, en media sentadilla a un pie", s: "2 por pierna", rec: "Cambio de pierna", i: "Baja a moderada" }
        ],
        technique: ["Rodilla de apoyo apenas flexionada", "Tronco alto", "Manos rápidas y cadera quieta"],
        errors: ["Rodilla de apoyo bloqueada", "Mirar todo el tiempo la pelota", "Inclinar el tronco"],
        corrections: ["«Rodilla blanda»", "Mirar al frente y sentir la pelota", "Ir más lento"],
        variants: ["Con los ojos cerrados alrededor de la cintura", "Tirar la pelota hacia arriba y atraparla"],
        progressions: ["Media sentadilla a un pie", "Ojos cerrados"],
        regressions: ["Con la punta del otro pie apoyada", "Solo alrededor de la cintura"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfp-estocada-congelada",
        name: "Salto a estocada y caída congelada",
        short: "Controlar la caída con las piernas separadas",
        caps: ["estabilidad", "equilibrio", "potencia"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "1,5 m libres por jugador",
        objective: "Aprender a caer de un salto con una pierna adelante y otra atrás y quedar estable, cuidando la alineación de rodilla y cadera.",
        organization: "Jugadores dispersos en posición de estocada (un pie adelante y otro atrás, rodillas flexionadas).",
        development: "Desde la estocada, saltar bajo, cambiar las piernas en el aire y caer en estocada con la otra pierna adelante. Quedarse congelado 3 segundos. La rodilla de adelante cae sobre el pie y el tronco queda vertical. Recién después del congelado se hace el siguiente.",
        dose: { r: "6 caídas (3 por lado)", s: "2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U13 U15", r: "4 caídas (2 por lado), salto muy bajo", s: "2", rec: "30 s", i: "Baja a moderada", n: "Primero sin salto: cambio de piernas con un paso." },
            { a: "U17 Mayores", r: "6 caídas (3 por lado)", s: "2 a 3", rec: "30 s", i: "Moderada" }
        ],
        technique: ["Caída silenciosa", "Rodilla de adelante sobre el pie", "Tronco vertical y cadera nivelada"],
        errors: ["Rodilla de adelante hacia adentro", "Tronco que cae hacia adelante", "Encadenar saltos sin pausa"],
        corrections: ["Salto más bajo", "«Pecho arriba»", "Contar 3 antes de seguir"],
        variants: ["Con los brazos arriba", "Con un cuarto de giro en el aire (solo mayores)"],
        progressions: ["Pausa más corta y salto un poco más alto", "Cuarto de giro"],
        regressions: ["Cambio de piernas sin salto", "Estocada estática con pausa"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfp-valla-puerta",
        name: "Abrir la puerta sobre la valla, parado en un pie",
        short: "Equilibrio y control de cadera con la pierna en movimiento",
        caps: ["equilibrio", "movilidad", "estabilidad"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 8, minutes: [3, 5],
        players: "Grupos de 3 o 4 por valla",
        space: "Alrededor de cada valla",
        objective: "Mantener el equilibrio sobre una pierna mientras la otra pasa por encima de la valla hacia adelante y hacia atrás, controlando la cadera.",
        organization: "Un jugador parado al costado de la valla, sobre la pierna más alejada de ella; el resto espera su turno detrás.",
        development: "Levantar la rodilla de la pierna libre, pasar el pie por encima de la valla hacia afuera (abrir la puerta) y volver por encima hacia adentro (cerrar la puerta), sin apoyar el pie ni tocar la valla. Tronco alto y manos en la cintura. Después de las repeticiones, cambiar de pierna.",
        dose: { r: "5 aperturas y 5 cierres por pierna", s: "2", rec: "Turno de los compañeros", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "3 aperturas y 3 cierres por pierna", s: "1 a 2", rec: "Turno de los compañeros", i: "Baja", n: "Con la mano en el hombro de un compañero si hace falta." },
            { a: "U15 U17 Mayores", r: "5 y 5 por pierna, lento", s: "2", rec: "Turno de los compañeros", i: "Baja a moderada" }
        ],
        technique: ["Tronco alto, sin inclinarse", "Rodilla de apoyo apenas flexionada", "Movimiento lento y amplio"],
        errors: ["Tocar la valla", "Inclinarse hacia el lado contrario", "Apurarse"],
        corrections: ["Rodilla más alta antes de pasar", "Manos en la cintura y mirada al frente", "Contar 2 segundos por pasada"],
        variants: ["Con los brazos cruzados en el pecho", "Pasando hacia atrás (cerrar la puerta primero)"],
        progressions: ["Ojos fijos en un punto lejano", "Sumar una pausa arriba"],
        regressions: ["Con apoyo de un compañero", "Sin valla, el mismo movimiento"],
        noBoard: "Ejercicio alrededor de la valla."
    });

    add({
        id: "pfp-seguir-pelota",
        name: "Seguir la pelota con la mirada sobre un pie",
        short: "Equilibrio con la cabeza y los ojos en movimiento",
        caps: ["equilibrio", "reaccion"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por pareja",
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 40, minutes: [3, 4],
        players: "En parejas",
        space: "1,5 m entre compañeros",
        objective: "Mantener el equilibrio sobre un pie mientras la cabeza y los ojos siguen un objeto, como en el juego, donde siempre se mira la pelota y a los rivales.",
        organization: "Un jugador parado en un pie; el compañero enfrente, con una pelota de tenis a la altura de los ojos.",
        development: "El compañero mueve la pelota despacio: de lado a lado, arriba y abajo, en círculos y acercándola y alejándola. El que está en un pie la sigue solo con la mirada (primeros 20 s) y después con la cabeza y la mirada (20 s más). Al final, el compañero suelta la pelota y el jugador la atrapa sin apoyar el otro pie. Cambiar de pierna y de rol.",
        dose: { t: "40 s por pierna", s: "2", rec: "Cambio de rol", i: "Baja" },
        loads: [
            { a: "U11 U13", t: "20 s por pierna", s: "2", rec: "Cambio de rol", i: "Baja", n: "Movimientos lentos de la pelota." },
            { a: "U15 U17 Mayores", t: "40 s por pierna", s: "2", rec: "Cambio de rol", i: "Baja", n: "Terminar con la pelota soltada sin aviso." }
        ],
        technique: ["Rodilla de apoyo apenas flexionada", "Cadera quieta mientras se mueve la cabeza", "Respirar normal"],
        errors: ["Pie de apoyo que se mueve", "Compañero que mueve la pelota muy rápido", "Rodilla bloqueada"],
        corrections: ["«Pie pegado al piso»", "Movimientos lentos y amplios", "Rodilla blanda"],
        variants: ["En media sentadilla a un pie", "El compañero dice un color y el jugador mira a ese lugar"],
        progressions: ["Soltar la pelota sin aviso", "Más velocidad"],
        regressions: ["Con apoyo del otro pie en la punta", "Solo seguir con los ojos"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pfp-pie-a-pie",
        name: "Saltos de pie a pie hacia adelante con pausa",
        short: "Caer a un pie después de un impulso horizontal",
        caps: ["equilibrio", "potencia", "estabilidad"], mode: "grupal", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [3, 5],
        players: "Filas de 3 o 4 jugadores",
        space: "A lo ancho de la cancha",
        objective: "Frenar el cuerpo sobre una pierna después de un salto hacia adelante, una de las situaciones de más riesgo para la rodilla, con caídas controladas.",
        organization: "Filas en la línea lateral, con espacio entre jugadores.",
        development: "Salto hacia adelante de un pie al otro (como una zancada larga), caer sobre el pie contrario y quedarse quieto 2 segundos con la rodilla flexionada y alineada. Después el siguiente salto. Medio ancho de cancha de ida y vuelta caminando.",
        dose: { r: "6 a 8 saltos", s: "2", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "6 saltos cortos", s: "2", rec: "La vuelta caminando", i: "Baja a moderada", n: "Distancia corta: prioridad a la caída quieta." },
            { a: "U15 U17 Mayores", r: "8 saltos, distancia media", s: "2 a 3", rec: "La vuelta caminando", i: "Moderada" }
        ],
        technique: ["Caída sobre la parte delantera del pie, después todo el pie", "Rodilla sobre el pie y cadera atrás", "Brazos ayudando a equilibrar"],
        errors: ["Rodilla hacia adentro", "Saltos largos sin control", "Seguir sin quedarse quieto"],
        corrections: ["Saltos más cortos", "«Cadera atrás al caer»", "Contar 2 en voz alta"],
        variants: ["En diagonal (zigzag)", "Con una pelota de tenis en la mano: lanzarla y atraparla en cada pausa"],
        progressions: ["Diagonal", "Saltos un poco más largos"],
        regressions: ["Pasos largos sin vuelo", "Caer a dos pies"],
        board: {
            id: "pfp-pie-a-pie",
            title: "Saltos de pie a pie",
            intro: "Filas en la banda; saltos hacia adelante con pausa.",
            spec: S({ o1: O("1", 6, 0.6), o2: O("2", 9, 0.6) }, [
                { name: "Saltos con pausa", note: "Salto de un pie al otro y quedarse quieto 2 segundos.", strokes: [["cut", "o1", [6, 7.5]], ["cut", "o2", [9, 7.5]]] },
                { name: "Vuelta", note: "Vuelta caminando.", strokes: [["move", "o1", [6, 0.6]], ["move", "o2", [9, 0.6]]] }
            ])
        }
    });

    add({
        id: "pfp-giros-salto",
        name: "Saltos con giro de 90° y 180° y caída estable",
        short: "Orientarse en el aire y caer equilibrado",
        caps: ["equilibrio", "coordinacion", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "1,5 m libres por jugador",
        objective: "Controlar el cuerpo cuando gira en el aire y caer estable, como en los rebotes y las recepciones en movimiento.",
        organization: "Jugadores dispersos, parados sobre una línea de la cancha.",
        development: "Saltos bajos a dos pies con giro: un cuarto de giro (90°) a la derecha, caída quieta 2 segundos; vuelta a la posición; un cuarto a la izquierda. Después medio giro (180°) hacia cada lado. Las caídas son en posición atlética, con los pies separados al ancho de la cadera y las rodillas alineadas.",
        dose: { r: "4 giros de 90° y 4 de 180°", s: "2", rec: "20 s", i: "Baja a moderada" },
        loads: [
            { a: "U9 U11", r: "4 giros de 90°", s: "2", rec: "20 s", i: "Baja", n: "Medio giro solo si el cuarto sale estable." },
            { a: "U13 U15", r: "4 de 90° y 4 de 180°", s: "2", rec: "20 s", i: "Baja a moderada" },
            { a: "U17 Mayores", r: "4 de 90° y 4 de 180°, cayendo a un pie los de 90°", s: "2", rec: "20 s", i: "Moderada" }
        ],
        technique: ["Mirar hacia donde se va a caer antes de saltar", "Brazos ayudan al giro", "Caída silenciosa en posición atlética"],
        errors: ["Caer con las piernas rectas", "Seguir girando después de caer", "Rodillas juntas al caer"],
        corrections: ["Salto más bajo", "«Cabeza primero, cuerpo después»", "Pies separados al ancho de la cadera"],
        variants: ["Giro a la señal (el entrenador dice el lado)", "Caer a un pie (solo con buena técnica)"],
        progressions: ["Caída a un pie", "Giro a la señal"],
        regressions: ["Giro con pasitos sin salto", "Solo cuartos de giro"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfp-media-rodilla",
        name: "Equilibrio en media rodilla con empujes suaves",
        short: "Estabilidad de cadera y tronco con base angosta",
        caps: ["estabilidad", "equilibrio"], mode: "parejas", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 40, minutes: [3, 4],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Activar los estabilizadores de cadera y tronco en una base angosta, resistiendo pequeños desequilibrios del compañero.",
        organization: "Un jugador en media rodilla (una rodilla en el piso y el otro pie adelante) con los dos pies en la misma línea, como sobre una cuerda. El compañero, al lado.",
        development: "El jugador mantiene el tronco alto y los brazos al frente con las manos juntas. El compañero da empujes suaves y cortos en los hombros y en las manos, en distintas direcciones; el jugador no se deja mover. 20 segundos por lado y cambio de rodilla; después cambio de rol.",
        dose: { t: "20 s por lado", s: "2", rec: "Cambio de rol", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", t: "15 s por lado", s: "2", rec: "Cambio de rol", i: "Baja", n: "Pies separados (no en línea) y empujes muy suaves." },
            { a: "U15 U17 Mayores", t: "20 s por lado, pies en línea", s: "2", rec: "Cambio de rol", i: "Moderada" }
        ],
        technique: ["Tronco alto y glúteo de la pierna de atrás apretado", "Pies en la misma línea", "Respirar sin trabar el aire"],
        errors: ["Arquear la espalda", "Empujes fuertes o bruscos", "Dejar caer la cadera"],
        corrections: ["Costillas abajo", "«Empujes de un dedo»", "Apretar el glúteo de atrás"],
        variants: ["Con los ojos cerrados", "Brazos arriba en lugar de al frente"],
        progressions: ["Pies en línea y ojos cerrados", "Empujes un poco más rápidos"],
        regressions: ["Pies separados", "Sin empujes"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pfp-lateral-freno-pie",
        name: "Desplazamiento lateral y freno en un pie",
        short: "Frenar el movimiento lateral sobre una pierna",
        caps: ["estabilidad", "equilibrio", "agilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "2 conos chicos por carril",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 20, minutes: [4, 5],
        players: "Filas de a dos, enfrentadas en carriles",
        space: "Carriles de 4 m",
        objective: "Frenar un desplazamiento lateral sobre la pierna de afuera y quedar estable, como cuando el defensor corta una penetración.",
        organization: "Dos conos separados 4 m por carril. El jugador en posición defensiva al lado de uno de los conos.",
        development: "Desplazamiento defensivo hasta el otro cono; al llegar, frenar sobre la pierna de afuera, levantar la otra y quedarse quieto 2 segundos en posición baja. Volver hacia el primer cono y frenar sobre la otra pierna. Repetir sin apuro, priorizando el freno limpio.",
        dose: { r: "6 frenos (3 por pierna)", s: "2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U13 U15", r: "4 frenos (2 por pierna), carril de 3 m", s: "2", rec: "30 s", i: "Baja a moderada", n: "Ritmo de desplazamiento cómodo." },
            { a: "U17 Mayores", r: "6 frenos (3 por pierna), carril de 4 m", s: "2 a 3", rec: "30 s", i: "Moderada" }
        ],
        technique: ["Pie de freno apuntando adelante", "Rodilla sobre el pie, cadera atrás", "Tronco dentro de la base"],
        errors: ["Rodilla que se va hacia adentro al frenar", "Tronco que sigue de largo", "Desplazamiento muy rápido sin control"],
        corrections: ["Bajar la velocidad", "«Frená con la cadera, no con la rodilla»", "Pecho sobre la rodilla de apoyo"],
        variants: ["Freno a la señal en cualquier punto del carril", "Con pelota de tenis: atraparla al frenar"],
        progressions: ["Freno a la señal", "Carril más largo"],
        regressions: ["Freno en dos pies", "Caminando de costado"],
        board: {
            id: "pfp-lateral-freno-pie",
            title: "Lateral y freno en un pie",
            intro: "Carriles de 4 m entre dos conos.",
            spec: S({ o1: O("1", 5, 3.5), o2: O("2", 9, 3.5) }, [
                { name: "Desplazamiento", note: "Desplazamiento defensivo hasta el otro cono.", strokes: [["move", "o1", [5, 7.5]], ["move", "o2", [9, 7.5]]] },
                { name: "Freno y vuelta", note: "Freno sobre la pierna de afuera, 2 segundos, y vuelta.", strokes: [["move", "o1", [5, 3.5]], ["move", "o2", [9, 3.5]]] }
            ], { cones: [[5, 2.7], [5, 8.3], [9, 2.7], [9, 8.3]] })
        }
    });

    return P.library({
        id: "pf-propiocepcion",
        category: "propiocepcion",
        updated: "2026-12-16",
        defs: defs
    });
});
