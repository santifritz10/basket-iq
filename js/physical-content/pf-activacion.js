/*
 * Basket Lab · Preparación física · Activación
 *
 * Ejercicios para encender el organismo y la atención al comienzo de la práctica: coordinación,
 * movilidad dinámica, activación de glúteos y core, y juegos de reacción. Propuestas de Basket Lab
 * (no citan bibliografía). Prioridad: sin materiales; los que usan material, solo el del club.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro en x = 1,575; y de 0 a 15).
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
    function S(players, phases, extra) {
        var s = { view: VIEW, players: players, phases: phases };
        if (extra && extra.cones) s.cones = extra.cones;
        if (extra && extra.gear) s.gear = extra.gear;
        return s;
    }

    var defs = [];
    function add(c) { defs.push(c); }

    add({
        id: "pfa-skipping-progresivo",
        name: "Skipping progresivo: bajo, medio y alto",
        short: "Encender pies y tobillos con ritmo creciente",
        caps: ["coordinacion", "velocidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo a la vez, en filas de 3 o 4 jugadores",
        space: "A lo ancho de la cancha (15 m)",
        objective: "Activar tobillos, pies y la coordinación brazo–pierna con un skipping que va de bajo y rápido a alto y amplio.",
        secondary: ["Apoyo en la parte delantera del pie", "Postura alta y tronco estable", "Coordinación de brazos opuestos a las piernas"],
        organization: "Filas de 3 o 4 jugadores detrás de la línea lateral. Cada fila sale cuando la anterior pasó la mitad del recorrido. Se vuelve caminando por el costado.",
        development: "Primer ancho: skipping bajo, apoyos cortos y muy rápidos, los talones apenas se despegan. Segundo ancho: skipping medio, rodillas a la altura de la cadera baja. Tercer ancho: skipping alto, rodilla a la altura de la cadera y brazos acompañando con fuerza. Cuarto ancho: los últimos 5 metros se convierten en una carrera suave.",
        dose: { t: "", r: "4 anchos de cancha", s: "1 a 2", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "3 anchos (bajo, medio, alto)", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Priorizar el ritmo: contar «1-2-1-2» en voz alta." },
            { a: "U13 U15", r: "4 anchos", s: "2", rec: "La vuelta caminando", i: "Moderada", n: "Exigir apoyo en metatarso y brazos coordinados." },
            { a: "U17 Mayores", r: "4 anchos con salida rápida final", s: "2", rec: "La vuelta caminando", i: "Moderada a alta", n: "Terminar cada ancho con 5 m de aceleración." }
        ],
        technique: ["Apoyar con la parte delantera del pie, sin golpear con el talón", "Tronco alto: la cabeza no se va hacia atrás", "Brazos a 90°, se mueven desde el hombro y en oposición a las piernas", "El pie sube recto debajo de la cadera, no hacia adelante"],
        errors: ["Inclinar el tronco hacia atrás en el skipping alto", "Apoyos ruidosos con todo el pie", "Brazos cruzando por delante del cuerpo", "Perder el ritmo y avanzar demasiado rápido"],
        corrections: ["Pedir «pecho al frente, mirada al horizonte»", "Consigna «pies silenciosos»: que no se escuche el apoyo", "Marcar con la mano el carril de los brazos: «de bolsillo a mentón»", "Avanzar menos: lo importante es la frecuencia, no la distancia"],
        variants: ["Skipping con un solo lado: la pierna derecha hace skipping y la izquierda apoya normal", "Skipping lateral cruzando la cancha de costado", "Skipping hacia atrás, mirando a la fila"],
        progressions: ["Al silbato: cambiar de skipping bajo a alto sin frenar", "Terminar cada ancho con 5 metros de aceleración"],
        regressions: ["Marcha de skipping: lo mismo pero caminando", "Solo skipping bajo, sin brazos, para aprender el apoyo"],
        noBoard: "Es un recorrido en línea recta de banda a banda: la organización se entiende con la descripción."
    });

    add({
        id: "pfa-talones-cola",
        name: "Talones a la cola con avance y cambio de ritmo",
        short: "Activar isquiotibiales y la frecuencia de pasos",
        caps: ["coordinacion", "movilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo, en filas de 3 o 4",
        space: "A lo ancho de la cancha",
        objective: "Activar la parte posterior del muslo y la frecuencia de pasos llevando los talones hacia los glúteos mientras se avanza.",
        organization: "Filas detrás de la línea lateral, salida escalonada. Ida con el ejercicio, vuelta caminando.",
        development: "Avanzar con pasos cortos llevando el talón hacia el glúteo en cada paso, con las rodillas apuntando al piso. En la mitad de la cancha, el entrenador dice «¡ritmo!» y durante 3 metros se aumenta la frecuencia al máximo. Después se vuelve al ritmo normal hasta la otra banda.",
        dose: { r: "4 anchos de cancha", s: "1", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "3 anchos", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Se permite tocarse los glúteos con las manos como blanco del talón." },
            { a: "U13 U15 U17 Mayores", r: "4 anchos con 2 cambios de ritmo", s: "1", rec: "La vuelta caminando", i: "Moderada" }
        ],
        technique: ["Rodillas apuntando hacia abajo: el muslo casi no se adelanta", "Apoyo en la parte delantera del pie", "Tronco erguido, levemente adelantado", "Brazos acompañan al ritmo de las piernas"],
        errors: ["Llevar la rodilla hacia adelante como en el skipping", "Inclinarse hacia atrás", "Pasos largos y lentos"],
        corrections: ["Pedir «rodillas al piso, talón arriba»", "Consigna «nariz delante de los pies»", "Avanzar apenas medio pie por paso"],
        variants: ["Alternar: 3 talones a la cola y 3 skipping", "Talones a la cola hacia atrás", "Solo con una pierna, la otra camina"],
        progressions: ["Cambio de ritmo a la señal visual (mano levantada)", "Terminar con aceleración de 5 m"],
        regressions: ["En el lugar, tomándose de un compañero o de la pared", "Caminando, un talón por vez"],
        noBoard: "Recorrido recto de banda a banda."
    });

    add({
        id: "pfa-reloj-desplazamientos",
        name: "El reloj: desplazamientos en todas las direcciones",
        short: "Activación multidireccional con frenos y giros",
        caps: ["agilidad", "coordinacion", "reaccion"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 4, max: 24, minutes: [4, 6],
        players: "De 4 a 24, repartidos sobre las líneas de la cancha",
        space: "Media cancha",
        objective: "Activar al grupo con desplazamientos en todas las direcciones (adelante, atrás, lateral, diagonal) y frenos controlados, como en el juego.",
        secondary: ["Atención a la consigna del entrenador", "Posición atlética al frenar"],
        organization: "Todos dispersos en media cancha, mirando al entrenador, que se ubica en la línea central. Cada jugador con 2 metros libres alrededor.",
        development: "El entrenador usa las horas del reloj: «¡12!» es adelante, «¡6!» atrás, «¡3!» desplazamiento lateral a la derecha, «¡9!» a la izquierda, y las diagonales con «¡1!», «¡5!», «¡7!», «¡11!». Cada orden dura 2 a 3 segundos de trote o desplazamiento; con el silbato todos frenan en posición atlética. A mitad del ejercicio se agrega «¡vuelta!»: giro completo en el lugar y seguir.",
        dose: { t: "20 s de trabajo", s: "4 a 5 bloques", rec: "20 s caminando", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "15 s", s: "4", rec: "20 s", i: "Baja a moderada", n: "Usar solo 12, 3, 6 y 9 y mostrar la dirección con el brazo." },
            { a: "U13 U15", t: "20 s", s: "5", rec: "20 s", i: "Moderada", n: "Agregar diagonales y el giro." },
            { a: "U17 Mayores", t: "20 s", s: "5", rec: "15 s", i: "Moderada a alta", n: "Órdenes solo con la voz, sin gesto: más reacción." }
        ],
        technique: ["Freno en dos tiempos: último paso más corto, cadera baja", "En el lateral, los pies no se cruzan ni se juntan", "Mirada al entrenador, no al piso", "Hacia atrás, apoyo en la parte delantera del pie"],
        errors: ["Frenar con las piernas rectas", "Juntar los pies en el desplazamiento lateral", "Esperar a ver qué hacen los demás antes de moverse"],
        corrections: ["Pedir «rodillas flexionadas y cola atrás» al frenar", "Consigna «pies anchos como la cadera, siempre»", "Penalización simpática: el último en moverse hace 2 saltitos en el lugar"],
        variants: ["Órdenes con gestos en vez de la voz (estímulo visual)", "Un jugador hace de reloj en lugar del entrenador", "Con número: «¡3 y 2!» = dos desplazamientos seguidos"],
        progressions: ["Orden contraria: «12» significa ir hacia atrás", "Terminar cada bloque con un sprint de 5 m hacia la dirección indicada"],
        regressions: ["Solo cuatro direcciones y caminando rápido", "El entrenador muestra la dirección con el brazo además de decirla"],
        board: {
            id: "pfa-reloj",
            title: "El reloj",
            intro: "Jugadores dispersos en media cancha mirando al entrenador (E), en la línea central.",
            spec: S({ c: T.coach(13.2, 7.5), o1: O("1", 9, 4), o2: O("2", 9, 11), o3: O("3", 6, 6), o4: O("4", 6, 9.5), o5: O("5", 3.5, 4.5), o6: O("6", 3.5, 10.5) }, [
                { name: "Organización", note: "Cada jugador con espacio libre alrededor, mirando al entrenador." },
                { name: "«¡12!»: adelante", note: "Todos avanzan hacia el entrenador 2 o 3 segundos.", strokes: [["move", "o1", [11, 4]], ["move", "o2", [11, 11]], ["move", "o3", [8, 6]], ["move", "o4", [8, 9.5]], ["move", "o5", [5.5, 4.5]], ["move", "o6", [5.5, 10.5]]] },
                { name: "«¡3!»: lateral a la derecha", note: "Desplazamiento lateral sin cruzar los pies. Silbato: freno en posición atlética.", strokes: [["move", "o1", [11, 5.5]], ["move", "o2", [11, 12.5]], ["move", "o3", [8, 7.5]], ["move", "o4", [8, 11]], ["move", "o5", [5.5, 6]], ["move", "o6", [5.5, 12]]] },
                { name: "«¡7!»: diagonal atrás", note: "Retroceso en diagonal hacia la izquierda, mirando siempre al entrenador.", strokes: [["move", "o1", [9.3, 4]], ["move", "o2", [9.3, 11]], ["move", "o3", [6.3, 6]], ["move", "o4", [6.3, 9.5]], ["move", "o5", [3.8, 4.5]], ["move", "o6", [3.8, 10.5]]] }
            ])
        }
    });

    add({
        id: "pfa-puente-gluteos-marcha",
        name: "Puente de glúteos con marcha",
        short: "Activar glúteos y estabilidad de la pelvis",
        caps: ["estabilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo a la vez, acostados en el piso",
        space: "Un sector de la cancha, 2 m² por jugador",
        objective: "Despertar los glúteos y la musculatura que estabiliza la pelvis antes de correr y saltar, para que la cadera trabaje y no solo la espalda baja.",
        organization: "Jugadores boca arriba, rodillas flexionadas, pies apoyados a la distancia de la cadera y brazos a los costados con las palmas en el piso.",
        development: "Subir la cadera hasta formar una línea recta entre hombros, cadera y rodillas, y sostener 2 segundos. Desde arriba, sin que la cadera baje ni gire, levantar un pie unos centímetros (marcha) y apoyarlo; luego el otro. Bajar la cadera con control. Eso es una repetición.",
        dose: { r: "8 a 10 (cada una con dos marchas)", s: "2", rec: "30 s", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "8 puentes simples (sin marcha)", s: "2", rec: "30 s", i: "Baja", n: "Primero dominar el puente quieto 3 segundos arriba." },
            { a: "U15 U17", r: "8 con marcha", s: "2", rec: "30 s", i: "Moderada" },
            { a: "Mayores", r: "10 con marcha y 3 s arriba", s: "2 a 3", rec: "30 s", i: "Moderada" }
        ],
        technique: ["Empujar el piso con los talones", "Apretar glúteos arriba: la espalda baja no se arquea", "La pelvis queda nivelada al levantar el pie", "Costillas abajo, abdomen firme"],
        errors: ["Arquear la zona lumbar para subir más", "La cadera cae hacia el lado del pie que se levanta", "Pies muy lejos: trabajan solo los isquiotibiales (calambre)"],
        corrections: ["Pedir que suba solo hasta la línea recta, no más", "Manos en la cadera para sentir si se inclina", "Acercar los pies hasta que los dedos de la mano rocen los talones"],
        variants: ["Puente con pausa de 5 s arriba", "Puente con las rodillas separadas el ancho de los hombros", "Puente a una pierna (ver Fuerza)"],
        progressions: ["Marcha lenta de 3 s por pierna", "Brazos cruzados sobre el pecho (menos apoyo)"],
        regressions: ["Puente simple sin marcha", "Subir y bajar sin pausa arriba"],
        noBoard: "Ejercicio individual en el lugar: la ficha alcanza."
    });

    add({
        id: "pfa-almeja-patada",
        name: "Secuencia de glúteo: almeja lateral y patada hacia atrás",
        short: "Activar glúteo medio y mayor sin materiales",
        caps: ["estabilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [4, 5],
        players: "Todo el grupo a la vez",
        space: "Un sector de la cancha, en el piso",
        objective: "Activar el glúteo medio (que controla que la rodilla no se vaya hacia adentro) y el glúteo mayor, antes de los trabajos de salto, frenado y cambio de dirección.",
        organization: "Cada jugador en el piso con espacio para acostarse de costado y luego ponerse en cuadrupedia.",
        development: "Parte 1, almeja: acostado de costado, cadera y rodillas flexionadas, pies juntos. Abrir la rodilla de arriba sin separar los pies y sin que la cadera ruede hacia atrás; bajar lento. Parte 2, en cuadrupedia (manos bajo los hombros, rodillas bajo la cadera): llevar una pierna flexionada a 90° hacia atrás y arriba, con la planta del pie mirando al techo, sin arquear la espalda. Se completan las dos partes de un lado y luego del otro.",
        dose: { r: "12 almejas + 10 patadas por lado", s: "1 a 2", rec: "20 s al cambiar de lado", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "10 + 8 por lado", s: "1", rec: "20 s", i: "Baja", n: "Hacerlo despacio y contando en voz alta." },
            { a: "U15 U17 Mayores", r: "15 + 12 por lado", s: "2", rec: "20 s", i: "Baja a moderada", n: "Pausa de 1 s arriba en cada repetición." }
        ],
        technique: ["En la almeja la cadera no rueda hacia atrás: se mueve solo la rodilla", "En la patada, el abdomen sostiene: la espalda queda plana", "Movimientos lentos y con pausa arriba"],
        errors: ["Girar todo el tronco para abrir más la rodilla", "Arquear la zona lumbar en la patada", "Hacerlo rápido y con impulso"],
        corrections: ["Apoyar la espalda contra una línea imaginaria (o la pared) para no rodar", "Pedir «ombligo adentro» antes de cada patada", "Contar «subo uno, arriba, bajo dos»"],
        variants: ["Almeja con la rodilla de arriba sostenida 10 s", "Patada con la pierna estirada hacia atrás"],
        progressions: ["Almeja con la pierna de abajo también despegada del piso", "Patada en cuadrupedia con las rodillas despegadas un poco del piso (posición de oso)"],
        regressions: ["Menos repeticiones, con pausa entre cada una", "Patada con la rodilla casi apoyada, rango corto"],
        noBoard: "Ejercicio individual en el piso."
    });

    add({
        id: "pfa-bicho-muerto",
        name: "Bicho muerto (dead bug) coordinado",
        short: "Activar el core y la coordinación brazo–pierna opuestos",
        caps: ["estabilidad", "coordinacion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo a la vez",
        space: "En el piso, 2 m² por jugador",
        objective: "Activar la musculatura profunda del abdomen manteniendo la zona lumbar quieta mientras se mueven brazos y piernas opuestos.",
        organization: "Boca arriba, brazos estirados hacia el techo y piernas con cadera y rodillas a 90° (rodillas sobre la cadera).",
        development: "Apoyar la zona lumbar contra el piso. Estirar el brazo derecho hacia atrás de la cabeza y, a la vez, la pierna izquierda hacia adelante, sin tocar el piso. Volver al centro y repetir con el otro par. El ejercicio vale mientras la espalda baja no se despegue del piso.",
        dose: { r: "8 por lado", s: "2", rec: "30 s", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "6 por lado", s: "2", rec: "30 s", i: "Baja", n: "Si cuesta coordinar, mover primero solo las piernas." },
            { a: "U15 U17 Mayores", r: "10 por lado con 2 s estirado", s: "2", rec: "30 s", i: "Moderada" }
        ],
        technique: ["Zona lumbar pegada al piso todo el tiempo", "Exhalar al estirar brazo y pierna", "Movimiento lento y controlado", "Brazo y pierna opuestos"],
        errors: ["Arquear la espalda al estirar la pierna", "Mover brazo y pierna del mismo lado", "Contener la respiración"],
        corrections: ["Mano del entrenador (o del propio jugador) bajo la lumbar: tiene que sentir presión", "Decir el lado en voz alta: «brazo derecho, pierna izquierda»", "Soplar como inflando un globo al estirar"],
        variants: ["Con pausa de 3 s estirado", "Solo piernas alternadas, brazos quietos arriba"],
        progressions: ["Estirar la pierna más cerca del piso", "Sumar una pelota de tenis entre mano y rodilla del mismo lado que se aprietan (si hay)"],
        regressions: ["Talón que toca el piso al estirar la pierna", "Solo brazos alternados"],
        noBoard: "Ejercicio individual en el piso."
    });

    add({
        id: "pfa-cuadrupedia-alcance",
        name: "Cuadrupedia con alcances cruzados (perro de caza)",
        short: "Estabilidad de tronco y control en cuatro apoyos",
        caps: ["estabilidad", "equilibrio", "coordinacion"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo",
        space: "En el piso",
        objective: "Activar los estabilizadores del tronco y los hombros manteniendo la espalda quieta mientras se estiran un brazo y la pierna contraria.",
        organization: "En cuadrupedia: manos bajo los hombros, rodillas bajo la cadera, espalda plana.",
        development: "Estirar a la vez el brazo derecho hacia adelante y la pierna izquierda hacia atrás hasta formar una línea con el tronco. Sostener 2 segundos. Volver juntando codo y rodilla debajo del cuerpo y volver a estirar. Completar las repeticiones de un lado y cambiar.",
        dose: { r: "8 por lado", s: "2", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "5 por lado sosteniendo 3 s", s: "2", rec: "20 s", i: "Baja", n: "Jugar a «la mesa»: el entrenador apoya suave una pelota de tenis en la espalda y no se tiene que caer." },
            { a: "U13 U15", r: "8 por lado", s: "2", rec: "20 s", i: "Baja" },
            { a: "U17 Mayores", r: "10 por lado con codo–rodilla", s: "2", rec: "20 s", i: "Moderada" }
        ],
        technique: ["Espalda plana como una mesa", "La cadera no gira al levantar la pierna", "Mirada al piso, cuello largo", "Estirar en largo, no en alto"],
        errors: ["Levantar la pierna demasiado y arquear la espalda", "Girar la cadera hacia afuera", "Apurarse y perder el equilibrio"],
        corrections: ["Pedir «estirá hacia la pared de atrás», no hacia el techo", "Imaginar un vaso de agua apoyado en la espalda", "Sostener 2 segundos antes de volver"],
        variants: ["Con pelota de tenis apoyada en la espalda baja (no se puede caer)", "Mismo lado: brazo y pierna del mismo lado (más difícil)"],
        progressions: ["Dibujar un cuadrado con la mano y el pie estirados", "Rodillas despegadas 2 cm del piso (posición de oso)"],
        regressions: ["Solo piernas, después solo brazos", "Menor recorrido"],
        noBoard: "Ejercicio individual en el piso."
    });

    add({
        id: "pfa-animales",
        name: "Recorrido de animales: oso, cangrejo y rana",
        short: "Activación global con desplazamientos en cuadrupedia",
        caps: ["coordinacion", "fuerza", "movilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "4 conos para marcar las zonas de cada animal",
        ages: "U9 U11 U13", level: "Inicial", min: 4, max: 24, minutes: [5, 7],
        players: "De 4 a 24, en 3 o 4 filas",
        space: "Media cancha",
        objective: "Activar todo el cuerpo con desplazamientos en cuadrupedia que piden coordinación, fuerza de hombros y control del tronco, de manera lúdica.",
        organization: "Filas detrás de una línea (por ejemplo, la central). Conos a 4, 8 y 12 metros marcan el cambio de animal. Cada fila sale cuando la anterior llega al primer cono.",
        development: "Del fondo al primer cono: oso (manos y pies, rodillas despegadas del piso, cadera baja). Del primer al segundo cono: cangrejo (boca arriba, manos atrás, cadera arriba, avanzando con los pies). Del segundo al tercero: saltos de rana (cuclillas, manos al piso, salto hacia adelante y aterrizaje suave). Desde el último cono, trote de vuelta por el costado.",
        dose: { r: "1 recorrido completo", s: "3", rec: "La vuelta trotando", i: "Moderada" },
        loads: [
            { a: "U9", r: "Recorrido de 3 tramos cortos (3 m)", s: "2 a 3", rec: "La vuelta caminando", i: "Baja a moderada", n: "Contarlo como un cuento: cada animal tiene su sonido." },
            { a: "U11 U13", r: "Recorrido de 4 m por tramo", s: "3", rec: "La vuelta trotando", i: "Moderada", n: "Agregar oso hacia atrás y cangrejo lateral." }
        ],
        technique: ["Oso: rodillas a un palmo del piso, espalda plana", "Cangrejo: cadera arriba, no arrastrar la cola", "Rana: aterrizar suave, con las rodillas apuntando a los pies"],
        errors: ["Oso con la cadera muy alta (pierde el trabajo de tronco)", "Cangrejo sentado en el piso", "Rana con rodillas hacia adentro al caer"],
        corrections: ["Pedir «espalda de mesa» en el oso", "«Panza al techo» en el cangrejo", "«Caé como un gato, sin ruido» en la rana"],
        variants: ["Animales hacia atrás", "Cangrejo lateral", "Carrera de relevos por filas con los tres animales"],
        progressions: ["Oso llevando una pelota de tenis: se empuja con una mano cada dos pasos", "Rana con salto más largo y frenada de 2 s"],
        regressions: ["Tramos más cortos", "Solo oso y rana"],
        board: {
            id: "pfa-animales",
            title: "Recorrido de animales",
            intro: "Tres filas desde la línea central hacia el fondo. Los conos marcan el cambio de animal cada 4 m.",
            spec: S({ o1: O("1", 13.2, 4), o2: O("2", 13.2, 7.5), o3: O("3", 13.2, 11), o4: O("4", 13.8, 4), o5: O("5", 13.8, 7.5), o6: O("6", 13.8, 11) }, [
                { name: "Organización", note: "Filas en la línea central. Los conos marcan los tramos.", texts: [{ x: 11, y: 13.7, text: "oso", size: "s" }, { x: 7, y: 13.7, text: "cangrejo", size: "s" }, { x: 3, y: 13.7, text: "rana", size: "s" }] },
                { name: "Oso", note: "Manos y pies, rodillas despegadas del piso, hasta el primer cono.", strokes: [["move", "o1", [9.4, 4]], ["move", "o2", [9.4, 7.5]], ["move", "o3", [9.4, 11]]] },
                { name: "Cangrejo", note: "Boca arriba, cadera alta, hasta el segundo cono.", strokes: [["move", "o1", [5.4, 4]], ["move", "o2", [5.4, 7.5]], ["move", "o3", [5.4, 11]]] },
                { name: "Rana y vuelta", note: "Saltos de rana hasta el último cono y vuelta trotando por afuera.", strokes: [["move", "o1", [2.4, 4]], ["move", "o2", [2.4, 7.5]], ["move", "o3", [2.4, 11]]] }
            ], { cones: [[9.2, 2.5], [5.2, 2.5], [2.2, 2.5], [9.2, 12.5], [5.2, 12.5], [2.2, 12.5]] })
        }
    });

    add({
        id: "pfa-espejo-parejas",
        name: "El espejo en parejas",
        short: "Coordinación y atención copiando al compañero",
        caps: ["coordinacion", "reaccion", "agilidad"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [3, 5],
        players: "De 2 a 30, en parejas enfrentadas",
        space: "Media cancha; cada pareja en un espacio de 3 × 3 m",
        objective: "Activar al jugador con movimientos variados mientras mantiene la atención en el compañero y lo copia como un espejo, sin pausas.",
        organization: "Parejas enfrentadas a un metro y medio. Uno es el líder y el otro el espejo.",
        development: "Durante 20 segundos el líder hace movimientos continuos: desplazamientos laterales cortos, sentadillas, saltitos, giros de brazos, tocar el piso, estocadas. El espejo copia en simultáneo, como en un espejo (si el líder va a su derecha, el espejo va a su izquierda). Al silbato cambian los roles. El líder cambia de movimiento cada 2 o 3 segundos.",
        dose: { t: "20 s por rol", s: "3 por rol", rec: "10 s al cambiar", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "15 s", s: "3 por rol", rec: "15 s", i: "Baja a moderada", n: "El entrenador sugiere movimientos en voz alta si el líder se queda sin ideas." },
            { a: "U13 U15 U17 Mayores", t: "20 s", s: "3 por rol", rec: "10 s", i: "Moderada", n: "El líder busca «despegar» al espejo con cambios rápidos." }
        ],
        technique: ["Posición atlética: pies a la distancia de los hombros, rodillas flexionadas", "Mirar el tronco del compañero, no los pies", "Movimientos amplios y claros del líder"],
        errors: ["El espejo copia con demora porque mira los pies", "El líder repite siempre lo mismo", "Quedarse erguido con las piernas rectas"],
        corrections: ["Consigna «mirá el pecho, no los pies»", "El entrenador da 3 movimientos obligatorios para cada ronda", "Pedir que en cada cambio de movimiento se vuelva a la posición atlética"],
        variants: ["Espejo con desplazamientos amplios entre dos líneas de la cancha", "Espejo de a tres: dos copian a uno"],
        progressions: ["El espejo hace el movimiento contrario (sube cuando el otro baja)", "Al silbato, el espejo tiene que tocar el hombro del líder"],
        regressions: ["Solo movimientos de brazos y tronco, en el lugar", "Movimientos lentos, como en cámara lenta"],
        noBoard: "Parejas libres en el espacio: no hay recorridos que dibujar."
    });

    add({
        id: "pfa-mancha-congelada",
        name: "Mancha congelada con tareas",
        short: "Juego de activación con fuerza y movilidad para liberar",
        caps: ["agilidad", "resistencia", "reaccion"], mode: "grupal", equip: ["conos"],
        materialsText: "4 conos para delimitar el espacio",
        ages: "U9 U11 U13 U15", level: "Inicial", min: 8, max: 24, minutes: [5, 8],
        players: "De 8 a 24 jugadores; 2 o 3 manchas cada 10 jugadores",
        space: "Media cancha delimitada con conos",
        objective: "Activar al grupo con un juego de persecución en el que los cambios de dirección y las aceleraciones aparecen solos, sumando tareas de fuerza para liberar a los congelados.",
        organization: "Espacio de media cancha. 2 o 3 manchas (por ejemplo, con la mano levantada para identificarlos) y el resto libre.",
        development: "Las manchas tocan a los jugadores; el tocado queda congelado con las piernas abiertas. Para liberarlo, un compañero libre se para enfrente, hacen juntos 3 sentadillas y chocan las manos. Cada 45 segundos se cambian las manchas.",
        dose: { t: "45 s por ronda", s: "4 a 5 rondas", rec: "30 s", i: "Moderada a alta" },
        loads: [
            { a: "U9 U11", t: "40 s", s: "4", rec: "30 s", i: "Moderada", n: "Liberación con 3 sentadillas y chocar las manos (más ordenado)." },
            { a: "U13 U15", t: "45 s", s: "5", rec: "30 s", i: "Moderada a alta", n: "Liberación con 3 estocadas alternadas o 3 flexiones de brazos." }
        ],
        technique: ["Cambios de dirección con apoyo exterior y cadera baja", "Mirar el espacio, no solo a la mancha", "Hacer bien la tarea de liberación aunque haya apuro"],
        errors: ["Correr siempre en línea recta hacia la misma zona", "Hacer las sentadillas incompletas para liberar rápido", "Tocar con empujones"],
        corrections: ["Achicar el espacio para que aparezcan más cambios de dirección", "La liberación no cuenta si la sentadilla no llega a muslos paralelos", "Toque suave con la mano en el hombro o la espalda"],
        variants: ["Las manchas solo pueden desplazarse lateralmente", "Liberar con una tarea de equilibrio: 5 s sobre un pie"],
        progressions: ["Espacio más chico y más manchas", "Los libres solo pueden correr hacia atrás o de costado"],
        regressions: ["Espacio más grande y una sola mancha", "Liberación con chocar las manos solamente"],
        board: {
            id: "pfa-mancha",
            title: "Mancha congelada",
            intro: "Media cancha delimitada. Las manchas en rojo, los libres en azul.",
            spec: S({ d1: D("M", 7, 7.5), d2: D("M", 4, 3), o1: O("1", 10, 3), o2: O("2", 11, 11), o3: O("3", 5, 11.5), o4: O("4", 2.5, 7.5), o5: O("5", 8.5, 12.5), o6: O("6", 12, 6.5) }, [
                { name: "Organización", note: "Dos manchas (M) y el resto libres dentro de la zona." },
                { name: "Persecución", note: "Las manchas persiguen; los libres cambian de dirección para escapar.", strokes: [["move", "d1", [9.5, 10.5]], ["move", "o2", [12.5, 13.5], 0.8], ["move", "d2", [6, 1.5]], ["move", "o1", [12, 1.5], -0.6]] },
                { name: "Congelado y liberación", note: "El 2 quedó congelado. El 5 lo libera con 3 sentadillas enfrentados y chocando las manos.", strokes: [["move", "o5", [12, 12.7]]], texts: [{ x: 13.3, y: 12.6, text: "3 sentadillas", size: "s", color: "#1d4ed8" }] }
            ], { cones: [[0.5, 0.5], [0.5, 14.5], [13.5, 0.5], [13.5, 14.5]] })
        }
    });

    add({
        id: "pfa-semaforo",
        name: "Semáforo: trote, skipping y freno",
        short: "Activación con respuesta a señales auditivas",
        caps: ["reaccion", "coordinacion", "agilidad"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15", level: "Inicial", min: 4, max: 30, minutes: [3, 5],
        players: "Todo el grupo",
        space: "Media o cancha completa",
        objective: "Activar al grupo con una tarea de atención: cada color pide una acción distinta y hay que responder rápido y con buena técnica.",
        organization: "Jugadores dispersos trotando libremente por la cancha.",
        development: "«¡Verde!»: trote libre. «¡Amarillo!»: skipping en el lugar o avanzando. «¡Rojo!»: freno en posición atlética, quietos 2 segundos. «¡Doble rojo!»: freno, tocar el piso con las dos manos y saltar arriba. El entrenador cambia el color cada 3 a 6 segundos y alterna el orden.",
        dose: { t: "45 s", s: "3", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "40 s", s: "3", rec: "20 s", i: "Baja a moderada", n: "Usar solo tres colores al principio." },
            { a: "U13 U15", t: "45 s", s: "3", rec: "20 s", i: "Moderada", n: "Agregar «azul»: desplazamiento lateral." }
        ],
        technique: ["Freno con cadera baja y pies a la distancia de los hombros", "Skipping con apoyo de la parte delantera del pie", "Mirar el espacio para no chocar"],
        errors: ["Frenar de golpe con las piernas rectas", "Seguir al compañero en vez de escuchar", "Correr todos en la misma dirección"],
        corrections: ["Pedir «frená como un portero»", "El entrenador da la consigna en voz más baja para obligar a escuchar", "Trote libre en distintas direcciones: «buscá espacios vacíos»"],
        variants: ["Señales visuales con la mano: arriba = verde, horizontal = amarillo, abajo = rojo", "Un jugador hace de semáforo"],
        progressions: ["Colores con significado cambiado a mitad de la ronda", "Combinar: «verde-rojo» = dos acciones encadenadas"],
        regressions: ["Solo verde y rojo", "Caminando rápido en vez de trotar"],
        noBoard: "Desplazamiento libre por la cancha."
    });

    add({
        id: "pfa-saltos-coordinacion",
        name: "Saltos de coordinación en el lugar",
        short: "Tobillos reactivos y coordinación de piernas y brazos",
        caps: ["coordinacion", "potencia"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 4],
        players: "Todo el grupo",
        space: "En el lugar, sobre una línea de la cancha",
        objective: "Activar tobillos y pies con saltos cortos y rápidos combinando patrones de piernas y brazos.",
        organization: "Cada jugador parado sobre una línea de la cancha, con un metro libre alrededor.",
        development: "Bloques de 15 segundos con un patrón distinto: 1) Pies juntos adelante y atrás de la línea. 2) Pies juntos a un lado y al otro de la línea. 3) Tijeras: un pie adelante y otro atrás, alternando. 4) Abrir y cerrar piernas (con brazos arriba al abrir). 5) Abrir piernas mientras los brazos se cierran (descoordinado a propósito). Entre bloques, 10 segundos caminando.",
        dose: { t: "15 s por patrón", r: "5 patrones", s: "1", rec: "10 s entre patrones", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "10 s por patrón", r: "4 patrones (sin el descoordinado)", s: "1", rec: "15 s", i: "Baja a moderada" },
            { a: "U13 U15", t: "15 s", r: "5 patrones", s: "1", rec: "10 s", i: "Moderada" },
            { a: "U17 Mayores", t: "15 s", r: "5 patrones", s: "2", rec: "10 s", i: "Moderada", n: "Buscar el menor tiempo de contacto con el piso." }
        ],
        technique: ["Saltos bajos, la parte delantera del pie apenas despega", "Rodillas levemente flexionadas, tobillos firmes", "Tronco quieto: saltan los pies, no los hombros"],
        errors: ["Saltar alto y caer con todo el pie", "Mirar los pies", "Perder el ritmo y quedarse quieto"],
        corrections: ["Pedir «saltos de 2 centímetros»", "Mirar a un punto en la pared de enfrente", "Marcar el ritmo con palmas"],
        variants: ["Patrones a una pierna", "Combinar dos patrones: 2 adelante–atrás + 2 laterales"],
        progressions: ["Patrones en una cuadrícula imaginaria (adelante, derecha, atrás, izquierda)", "El entrenador cambia de patrón con la voz sin aviso"],
        regressions: ["Solo adelante–atrás y lateral", "Saltos con pausa entre cada uno"],
        noBoard: "En el lugar, sobre una línea."
    });

    add({
        id: "pfa-toca-rodillas",
        name: "Duelo de toca-rodillas",
        short: "Agilidad y reacción en un duelo de parejas",
        caps: ["agilidad", "reaccion", "coordinacion"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [3, 5],
        players: "De 2 a 30, en parejas",
        space: "Cuadrado imaginario de 3 × 3 m por pareja",
        objective: "Activar con un duelo en el que hay que atacar y defenderse a la vez: desplazamientos cortos, fintas y cambios de ritmo en posición atlética.",
        organization: "Parejas enfrentadas en posición atlética dentro de su espacio.",
        development: "Durante 20 segundos cada jugador intenta tocar con la mano las rodillas del otro y, a la vez, evitar que le toquen las suyas, sin agarrar ni empujar. Cada toque es un punto. Gana quien suma más al final de la ronda. Se cambia de pareja entre rondas.",
        dose: { t: "20 s", s: "4 a 5 rondas", rec: "20 s", i: "Alta" },
        loads: [
            { a: "U9 U11", t: "15 s", s: "4", rec: "25 s", i: "Moderada a alta", n: "Se puede tocar también los hombros (blanco más grande)." },
            { a: "U13 U15 U17 Mayores", t: "20 s", s: "5", rec: "20 s", i: "Alta", n: "Solo vale tocar con la mano débil en la última ronda." }
        ],
        technique: ["Posición baja y pies activos", "Defender moviendo los pies, no solo bajando las manos", "Fintas con el tronco antes de atacar"],
        errors: ["Quedarse erguido", "Defender solo con las manos y no moverse", "Agarrar o empujar al compañero"],
        corrections: ["Consigna «cola abajo, pies vivos»", "Prohibir bajar las manos a las rodillas para defender: solo pies", "Toque de mano abierta y suave; el que empuja pierde el punto"],
        variants: ["Tocar los talones", "Toca-hombros"],
        progressions: ["Todos contra todos dentro de un cuadrado", "Si te tocan, 2 sentadillas y seguís"],
        regressions: ["El defensor solo puede desplazarse lateralmente", "Rondas de 10 s"],
        noBoard: "Duelo libre en un espacio pequeño."
    });

    add({
        id: "pfa-escalerita-basica",
        name: "Escalerita: un pie y dos pies por cuadro",
        short: "Primer contacto con la escalerita: ritmo y precisión de apoyos",
        caps: ["coordinacion", "velocidad"], mode: "grupal", equip: ["escaleritas"],
        materialsText: "Las 2 escaleritas de coordinación, en paralelo",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 16, minutes: [4, 6],
        players: "De 2 a 16, en dos filas (una por escalerita)",
        space: "Un costado de la cancha",
        objective: "Activar los pies con patrones simples en la escalerita: ritmo, precisión del apoyo y brazos coordinados.",
        organization: "Dos escaleritas en paralelo, separadas 3 metros. Una fila detrás de cada una. Vuelta trotando por afuera.",
        development: "Pasada 1: un pie en cada cuadro, corriendo. Pasada 2: dos pies en cada cuadro (derecho–izquierdo). Pasada 3: lateral, dos pies por cuadro, mirando hacia el costado. Pasada 4: saltos con pies juntos en cada cuadro. Al salir de la escalerita, 3 metros de aceleración.",
        dose: { r: "2 pasadas por patrón", s: "4 patrones", rec: "La vuelta trotando", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "2 por patrón", s: "3 patrones (sin saltos)", rec: "La vuelta caminando", i: "Baja a moderada", n: "Primero precisión, después velocidad." },
            { a: "U13 U15", r: "2 por patrón", s: "4 patrones", rec: "La vuelta trotando", i: "Moderada" },
            { a: "U17 Mayores", r: "3 por patrón", s: "4 patrones", rec: "La vuelta trotando", i: "Moderada a alta", n: "Salida con aceleración de 5 m." }
        ],
        technique: ["Apoyos en la parte delantera del pie", "Brazos activos, como al correr", "Mirada adelante; se mira la escalerita solo al principio", "No pisar los travesaños"],
        errors: ["Mirar los pies todo el tiempo", "Brazos quietos", "Pisar los travesaños y mover la escalerita"],
        corrections: ["Mirar un cono ubicado al final de la escalerita", "Pedir «brazos de velocista»", "Bajar la velocidad hasta que no se pise ningún travesaño"],
        variants: ["Hacia atrás", "Un pie adentro y uno afuera (zigzag)"],
        progressions: ["Patrón de dos pies con salida en diagonal", "Al final de la escalerita, el entrenador señala derecha o izquierda para la salida"],
        regressions: ["Caminando", "Solo un pie por cuadro"],
        board: {
            id: "pfa-escalerita-basica",
            title: "Escalerita: dos filas",
            intro: "Dos escaleritas en paralelo, una fila en cada una. Se vuelve trotando por afuera.",
            spec: S({ o1: O("1", 1.4, 5), o2: O("2", 0.6, 5), o3: O("3", 1.4, 10), o4: O("4", 0.6, 10) }, [
                { name: "Organización", note: "Una fila por escalerita. Sale el primero de cada fila." },
                { name: "Pasada", note: "Patrón indicado por el entrenador dentro de la escalerita.", strokes: [["move", "o1", [7.2, 5]], ["move", "o3", [7.2, 10]]] },
                { name: "Salida y vuelta", note: "3 m de aceleración al salir y vuelta trotando por afuera.", strokes: [["cut", "o1", [10, 5]], ["cut", "o3", [10, 10]], ["move", [10, 3.5], [1.6, 3.5], 0.4], ["move", [10, 11.5], [1.6, 11.5], -0.4]] }
            ], { gear: [G.ladder(4.6, 5, 4, "x"), G.ladder(4.6, 10, 4, "x")], cones: [[10, 5], [10, 10]] })
        }
    });

    add({
        id: "pfa-pelota-tenis-parejas",
        name: "Pases de pelota de tenis en movimiento",
        short: "Coordinación óculo-manual mientras se desplaza",
        caps: ["coordinacion", "reaccion"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por pareja",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 5],
        players: "De 2 a 30, en parejas",
        space: "A lo ancho o a lo largo de la cancha",
        objective: "Activar la atención y la coordinación ojo–mano pasando y recibiendo una pelota de tenis mientras la pareja se desplaza.",
        organization: "Parejas enfrentadas a 3 metros, en la línea lateral. Una pelota de tenis por pareja.",
        development: "La pareja cruza la cancha con desplazamiento lateral, pasándose la pelota con un pique en el medio. Vuelta: pases directos (sin pique). Segunda ida: el que recibe lo hace con la mano que indica el compañero al lanzar («¡derecha!» o «¡izquierda!»). Si la pelota cae, la pareja hace 2 sentadillas y sigue.",
        dose: { r: "4 cruces de cancha", s: "2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "4 cruces con pique", s: "2", rec: "30 s", i: "Baja a moderada", n: "Distancia de 2 metros; se recibe con dos manos." },
            { a: "U13 U15 U17 Mayores", r: "4 cruces combinados", s: "2", rec: "30 s", i: "Moderada", n: "Recepción con una mano, la que pide el compañero." }
        ],
        technique: ["Desplazamiento lateral sin cruzar los pies", "Mirar la pelota hasta que llegue a la mano", "Lanzamiento suave por debajo, con la mano extendida"],
        errors: ["Lanzar muy fuerte", "Frenar para recibir", "Juntar los pies en el desplazamiento"],
        corrections: ["Pedir que el pase llegue a la altura del pecho", "La pareja no se detiene: si hace falta, pases más cortos", "Consigna «pies anchos siempre»"],
        variants: ["Con dos pelotas a la vez (una por jugador)", "Recibir y tocar el piso antes de devolver"],
        progressions: ["Pases cruzados: el lanzamiento va a la mano contraria del receptor", "Avanzando de espaldas"],
        regressions: ["Pareja quieta, solo pases con pique", "Recepción con dos manos"],
        board: {
            id: "pfa-pelota-parejas",
            title: "Pelota de tenis en parejas",
            intro: "Parejas a 3 metros que cruzan la cancha de costado pasándose la pelota.",
            spec: S({ o1: O("1", 4, 0.8), o2: O("2", 7, 0.8), o3: O("3", 9.5, 0.8), o4: O("4", 12.5, 0.8) }, [
                { name: "Organización", note: "Parejas enfrentadas en la línea lateral, una pelota por pareja.", gear: [G.tball(4.3, 1.4), G.tball(9.8, 1.4)] },
                { name: "Pase con pique", note: "Cruzan la cancha de costado pasándose la pelota con un pique en el medio.", gear: [], strokes: [["move", "o1", [4, 7]], ["move", "o2", [7, 7]], ["pass", [4.3, 4], [6.7, 6]], ["move", "o3", [9.5, 7]], ["move", "o4", [12.5, 7]]] },
                { name: "Recepción a una mano", note: "En la vuelta, el que lanza dice con qué mano tiene que recibir el compañero.", strokes: [["move", "o1", [4, 14]], ["move", "o2", [7, 14]], ["pass", [6.7, 10], [4.3, 12]]] }
            ])
        }
    });

    add({
        id: "pfa-circuito-activacion",
        name: "Circuito de activación por estaciones",
        short: "Activación completa del grupo en 4 estaciones",
        caps: ["coordinacion", "estabilidad", "movilidad", "agilidad"], mode: "grupal", equip: ["conos", "escaleritas"],
        materialsText: "8 conos para las estaciones y 1 escalerita",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 8, max: 24, minutes: [6, 8],
        players: "De 8 a 24, en 4 grupos",
        space: "Media cancha, una estación en cada esquina",
        objective: "Activar a todo el grupo a la vez combinando coordinación, core, movilidad y desplazamientos en estaciones cortas y rotativas.",
        organization: "Cuatro estaciones en las esquinas de media cancha, un grupo en cada una. Al silbato rotan a la estación siguiente (1 → 2 → 3 → 4 → 1).",
        development: "Estación 1, escalerita: dos pies por cuadro y lateral. Estación 2, core: bicho muerto alternado. Estación 3, movilidad: estocada con rotación de tronco caminando entre dos conos. Estación 4, desplazamientos: lateral entre dos conos separados 4 metros, tocando cada cono. 40 segundos en cada estación y 20 segundos para rotar.",
        dose: { t: "40 s por estación", r: "4 estaciones", s: "1 vuelta", rec: "20 s para rotar", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "30 s", r: "4 estaciones", s: "1", rec: "25 s", i: "Baja a moderada", n: "Un compañero de cada grupo es el «capitán» que cuenta y corrige." },
            { a: "U15 U17 Mayores", t: "40 s", r: "4 estaciones", s: "1 a 2", rec: "20 s", i: "Moderada" }
        ],
        technique: ["Calidad antes que velocidad en cada estación", "Rotar trotando y sin perder tiempo", "Respetar la técnica explicada en cada ficha"],
        errors: ["Hacer todo apurado y mal", "Perder tiempo en la rotación", "Quedarse quietos esperando en la escalerita"],
        corrections: ["Bajar el tiempo si se pierde la técnica", "Marcar el recorrido de rotación con una flecha imaginaria (siempre a la derecha)", "En la escalerita, salida cuando el compañero va por la mitad"],
        variants: ["Cambiar la estación de core por plancha frontal", "Agregar una estación de pelotas de tenis (lanzar y atrapar)"],
        progressions: ["Dos vueltas al circuito", "Estación de desplazamientos con reacción a la voz"],
        regressions: ["Tres estaciones y más tiempo de rotación", "Solo ejercicios conocidos por el grupo"],
        board: {
            id: "pfa-circuito",
            title: "Circuito de activación",
            intro: "Cuatro estaciones en las esquinas de media cancha. Se rota en orden: 1 → 2 → 3 → 4.",
            spec: S({ o1: O("1", 2.5, 2), o2: O("2", 2.5, 12.5), o3: O("3", 11.5, 12.5), o4: O("4", 11.5, 2.5) }, [
                { name: "Estaciones", note: "1 escalerita · 2 core · 3 estocada con rotación · 4 desplazamiento lateral.", texts: [{ x: 4.5, y: 0.9, text: "1 escalerita", size: "s" }, { x: 4.5, y: 14.3, text: "2 core", size: "s" }, { x: 9.5, y: 14.3, text: "3 movilidad", size: "s" }, { x: 9.5, y: 0.9, text: "4 lateral", size: "s" }] },
                { name: "Trabajo", note: "40 s de trabajo en cada estación.", strokes: [["move", "o1", [6.2, 2]], ["move", "o3", [11.5, 9.5]], ["move", "o4", [11.5, 5.5]]] },
                { name: "Rotación", note: "Silbato: cada grupo trota a la estación siguiente.", strokes: [["arrow", [3, 3.5], [3, 11], 0.6], ["arrow", [4, 12.8], [10, 12.8], 0.6], ["arrow", [11, 11], [11, 4], 0.6], ["arrow", [10, 2.5], [6.5, 2.5], 0.6]] }
            ], { gear: [G.ladder(4.3, 2, 3, "x")], cones: [[11.5, 9.5], [11.5, 5.5], [9.5, 12.5], [13, 12.5]] })
        }
    });

    add({
        id: "pfa-pies-rapidos-salida",
        name: "Pies rápidos y salida a la señal",
        short: "Activación neuromuscular: frecuencia y primer paso",
        caps: ["velocidad", "reaccion", "coordinacion"], mode: "grupal", equip: ["conos"],
        materialsText: "Un cono a 5 metros de cada fila",
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 24, minutes: [4, 5],
        players: "De 2 a 24, en 3 o 4 filas",
        space: "Desde una línea de la cancha, 5 metros hacia adelante",
        objective: "Despertar el sistema nervioso con frecuencia de pies máxima y una salida explosiva corta, sin fatiga.",
        organization: "Filas en una línea de la cancha (por ejemplo, la central), con un cono a 5 metros frente a cada una. Salen los primeros de cada fila a la vez.",
        development: "Los primeros de cada fila hacen pies rápidos en el lugar (apoyos muy cortos y veloces, en posición atlética). A la palmada del entrenador, salen corriendo hasta el cono. Vuelven caminando al final de la fila. Cada pasada cambia la orden: una vez palmada, otra vez voz, otra vez un gesto de la mano.",
        dose: { t: "4 a 6 s de pies rápidos", r: "Salida de 5 m", s: "5 a 6 por jugador", rec: "La vuelta caminando (30 s)", i: "Alta" },
        loads: [
            { a: "U11 U13", t: "4 s", r: "5 m", s: "4 a 5", rec: "40 s", i: "Moderada a alta", n: "Salida de frente siempre." },
            { a: "U15 U17 Mayores", t: "5 s", r: "5 m", s: "6", rec: "30 s", i: "Alta", n: "Salidas de costado o de espaldas: giro y salida." }
        ],
        technique: ["Pies rápidos con la parte delantera del pie, a la distancia de los hombros", "Primer paso corto y empujando hacia atrás", "Tronco inclinado al salir, brazos potentes"],
        errors: ["Pies rápidos con saltitos altos", "Primer paso largo y erguido", "Anticiparse a la señal"],
        corrections: ["Pedir «pies de colibrí»", "«Empujá el piso hacia atrás» en la salida", "Señal a ritmo variable para que no puedan adivinar"],
        variants: ["Salida hacia el cono de la derecha o la izquierda según la orden", "Salida desde sentado"],
        progressions: ["Dos jugadores compiten hasta el cono", "Señal visual: cuando el entrenador baja la mano"],
        regressions: ["Sin pies rápidos: salida desde posición atlética quieta", "Salida a 3 metros"],
        board: {
            id: "pfa-pies-rapidos",
            title: "Pies rápidos y salida",
            intro: "Tres filas en la línea central, un cono a 5 metros frente a cada una.",
            spec: S({ o1: O("1", 13.3, 4), o2: O("2", 13.3, 7.5), o3: O("3", 13.3, 11), c: T.coach(10.5, 13.8) }, [
                { name: "Pies rápidos", note: "Los primeros de cada fila hacen pies rápidos esperando la señal." },
                { name: "Salida", note: "Palmada del entrenador: aceleración hasta el cono.", strokes: [["cut", "o1", [8.6, 4]], ["cut", "o2", [8.6, 7.5]], ["cut", "o3", [8.6, 11]]] },
                { name: "Vuelta", note: "Vuelven caminando al final de su fila.", strokes: [["move", "o1", [13.8, 4.6], 0.6], ["move", "o2", [13.8, 8.1], 0.6], ["move", "o3", [13.8, 11.6], 0.6]] }
            ], { cones: [[8.3, 4], [8.3, 7.5], [8.3, 11]] })
        }
    });

    add({
        id: "pfa-colores-tortugas",
        name: "Cuadrícula de colores: ir al cono que se nombra",
        short: "Activación con estímulo auditivo y cambios de dirección",
        caps: ["reaccion", "agilidad", "velocidad"], mode: "individual", equip: ["tortugas"],
        materialsText: "4 conos tortuga de colores distintos por grupo (o 4 conos marcados por posición: adelante, atrás, derecha, izquierda)",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 20, minutes: [4, 6],
        players: "De 1 a 20; grupos de 3 a 5 por cuadrícula",
        space: "Cuadrados de 4 × 4 m",
        objective: "Activar la reacción y los cambios de dirección: el jugador sale desde el centro hacia el cono que nombra el entrenador y vuelve.",
        organization: "Cuadrados de 4 × 4 m con un cono tortuga de distinto color en cada esquina. Un jugador en el centro de cada cuadrado; los demás del grupo esperan afuera.",
        development: "El entrenador dice un color; el jugador va a tocarlo con la mano y vuelve al centro en posición atlética. Se nombran 6 colores seguidos con ritmo variable. Después entra el siguiente del grupo. Si los conos no son de colores distintos, se usan números (1 a 4) asignados a cada esquina.",
        dose: { t: "6 a 8 s por serie", r: "6 colores", s: "3 a 4 por jugador", rec: "Lo que tarda el grupo en rotar (≈ 30 s)", i: "Alta" },
        loads: [
            { a: "U9 U11", r: "4 colores", s: "3", rec: "30 s", i: "Moderada", n: "El entrenador muestra el color además de decirlo." },
            { a: "U13 U15", r: "6 colores", s: "4", rec: "30 s", i: "Alta" },
            { a: "U17 Mayores", r: "6 colores, dos seguidos sin volver al centro", s: "4", rec: "30 s", i: "Alta", n: "Orden doble: «¡rojo-azul!»." }
        ],
        technique: ["Volver siempre al centro en posición atlética", "Desplazarse según la dirección: lateral, de frente o de espaldas sin girar el cuerpo", "Tocar el cono con la mano más cercana"],
        errors: ["Girar de espaldas para ir a los conos de atrás", "Salir antes de escuchar el color", "Llegar al centro erguido"],
        corrections: ["Pedir que mire siempre al entrenador: los conos de atrás se alcanzan retrocediendo", "Pausa de medio segundo variable antes de nombrar", "Consigna «llegá listo para salir»"],
        variants: ["El color lo dice un compañero", "Señal visual: el entrenador levanta un cono del color"],
        progressions: ["Orden contraria: ir al cono opuesto al nombrado", "Dos jugadores en la misma cuadrícula, compitiendo por llegar primero"],
        regressions: ["Solo dos conos (izquierda–derecha)", "Caminando rápido"],
        board: {
            id: "pfa-colores",
            title: "Cuadrícula de colores",
            intro: "Un jugador en el centro de un cuadrado de 4 × 4 m con conos tortuga de colores en las esquinas.",
            spec: S({ o1: O("1", 7, 7.5), o2: O("2", 11.5, 3), o3: O("3", 11.5, 4.3), c: T.coach(2.8, 7.5) }, [
                { name: "Organización", note: "El 1 en el centro mirando al entrenador; el 2 y el 3 esperan su turno." },
                { name: "«¡Verde!»", note: "Va al cono verde (adelante a la derecha), lo toca y vuelve al centro.", strokes: [["move", "o1", [5.2, 5.7]]] },
                { name: "Vuelta al centro", note: "Retrocede al centro de frente al entrenador, en posición atlética.", strokes: [["move", "o1", [7, 7.5]]] },
                { name: "«¡Rojo!»", note: "El rojo está atrás: se alcanza retrocediendo, sin girar de espaldas.", strokes: [["move", "o1", [8.8, 9.3]]] }
            ], { gear: [G.marker(5, 5.5, "verde"), G.marker(5, 9.5, "azul"), G.marker(9, 5.5, "amarillo"), G.marker(9, 9.5, "rojo")] })
        }
    });

    add({
        id: "pfa-trote-tareas-parejas",
        name: "Trote en parejas con tareas encadenadas",
        short: "Activación aeróbica suave con coordinación y comunicación",
        caps: ["resistencia", "coordinacion", "movilidad"], mode: "parejas", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 6],
        players: "De 2 a 30, en parejas",
        space: "Alrededor de la cancha",
        objective: "Elevar progresivamente la frecuencia cardíaca y la temperatura con un trote en parejas que incluye tareas de movilidad y coordinación.",
        organization: "Parejas trotando una al lado de la otra alrededor de la cancha, por fuera de las líneas.",
        development: "Trote suave en parejas. En cada esquina de la cancha cambia la tarea: esquina 1, rotar los brazos hacia adelante; esquina 2, trotar de costado mirándose; esquina 3, chocar las manos en un salto cada 5 pasos; esquina 4, el de afuera pasa adelante y luego vuelve al lado (cambio de líder). Dos o tres vueltas.",
        dose: { t: "3 a 5 min continuos", r: "2 a 3 vueltas a la cancha", s: "1", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "2 vueltas", s: "1", i: "Baja", n: "Las parejas pueden caminar en la tarea de costado." },
            { a: "U15 U17 Mayores", r: "3 vueltas", s: "1", i: "Moderada", n: "Última vuelta en progresión: cada lado un poco más rápido." }
        ],
        technique: ["Trote relajado: se puede conversar", "Apoyo suave y silencioso", "Coordinar el ritmo con el compañero"],
        errors: ["Ir demasiado rápido desde el principio", "Separarse de la pareja", "Saltar sin flexionar al caer en el choque de manos"],
        corrections: ["Prueba del habla: si no pueden hablar, van muy rápido", "La pareja va hombro con hombro", "Caer suave con rodillas flexionadas"],
        variants: ["Trote de espaldas en un lateral", "Tareas elegidas por las parejas"],
        progressions: ["Última vuelta en progresión", "Agregar skipping en un lateral"],
        regressions: ["Caminata rápida con las mismas tareas", "Una sola vuelta"],
        noBoard: "Trote alrededor de la cancha."
    });


    /* ---------- Ampliación (2026-12-17) ---------- */

    add({
        id: "pfa-opuestos",
        name: "Juego de los opuestos",
        short: "Atención y coordinación: hacer lo contrario de lo que se ve",
        caps: ["coordinacion", "reaccion"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 4, max: 40, minutes: [3, 5],
        players: "Todo el grupo, disperso frente al entrenador",
        space: "Media cancha",
        objective: "Encender la atención y la coordinación al comienzo de la práctica obligando a pensar antes de moverse: el cuerpo tiene que hacer lo contrario de lo que ve.",
        organization: "Jugadores dispersos en media cancha, mirando al entrenador, con dos metros libres alrededor.",
        development: "El entrenador muestra un movimiento y los jugadores hacen el opuesto: si señala adelante, van hacia atrás; si se agacha, saltan; si levanta el brazo derecho, levantan el izquierdo; si da un paso lateral a su derecha, ellos lo dan a la derecha propia (que es el mismo lado en espejo). Cada orden dura 2 o 3 segundos de trote suave, skipping o desplazamiento. El que se equivoca hace 3 saltitos en el lugar y sigue.",
        dose: { t: "30 s", s: "4 a 5", rec: "15 s", i: "Baja a moderada" },
        loads: [
            { a: "U9 U11", t: "20 s", s: "4", rec: "20 s", i: "Baja", n: "Solo cuatro opuestos: adelante/atrás y arriba/abajo." },
            { a: "U13 U15", t: "30 s", s: "5", rec: "15 s", i: "Moderada", n: "Agregar brazos y lados." },
            { a: "U17 Mayores", t: "30 s", s: "5", rec: "15 s", i: "Moderada", n: "Mezclar órdenes directas y opuestas con una palabra clave («¡espejo!» = copiar)." }
        ],
        technique: ["Posición atlética entre orden y orden", "Moverse en cuanto se entiende la orden, sin esperar a los demás", "Frenar con pasos cortos"],
        errors: ["Copiar al entrenador por reflejo", "Mirar a los compañeros antes de moverse", "Quedarse parado con las piernas rectas"],
        corrections: ["Bajar la velocidad de las órdenes hasta que el grupo acierte", "Ubicar a los jugadores sin nadie adelante", "«Rodillas flexionadas siempre»"],
        variants: ["Un jugador hace de líder", "En parejas: uno muestra, el otro hace el opuesto"],
        progressions: ["Órdenes más rápidas", "Mezclar con la palabra «¡espejo!» para copiar"],
        regressions: ["Solo dos opuestos", "Caminando"],
        noBoard: "Juego en el lugar frente al entrenador."
    });

    add({
        id: "pfa-sombra",
        name: "La sombra: seguir al compañero por la cancha",
        short: "Reacción y cambios de dirección siguiendo a un líder",
        caps: ["agilidad", "reaccion", "coordinacion"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [3, 5],
        players: "En parejas",
        space: "Media cancha",
        objective: "Activar al grupo con cambios de dirección y de ritmo no planificados: la sombra tiene que reaccionar a lo que hace el líder.",
        organization: "Parejas en fila, la sombra a un metro detrás del líder.",
        development: "El líder trota por la media cancha cambiando de dirección, de ritmo y de forma de desplazamiento (lateral, hacia atrás, skipping, frenar y salir). La sombra lo sigue a un metro sin perderlo. A la palmada del entrenador cambian los roles sin detenerse.",
        dose: { t: "30 s por rol", s: "3 a 4", rec: "15 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "20 s por rol", s: "3", rec: "20 s", i: "Baja a moderada", n: "Solo trote y caminata rápida, sin cambios bruscos." },
            { a: "U13 U15 U17 Mayores", t: "30 s por rol", s: "4", rec: "15 s", i: "Moderada", n: "El líder puede frenar en seco: la sombra no lo toca." }
        ],
        technique: ["Mirar la cadera del líder, no los pies", "Pasos cortos para poder cambiar de dirección", "Frenar bajando la cadera"],
        errors: ["Quedarse lejos del líder", "Chocar con otras parejas", "Líder que solo corre en línea recta"],
        corrections: ["Distancia de un brazo", "Mirar los espacios libres", "Pedirle al líder tres cambios distintos por turno"],
        variants: ["La sombra copia en espejo, de frente", "Con desplazamiento defensivo"],
        progressions: ["Agregar frenos y salidas", "Dos sombras por líder"],
        regressions: ["Caminando rápido", "Solo hacia adelante con cambios de ritmo"],
        noBoard: "Recorrido libre por la media cancha."
    });

    add({
        id: "pfa-hombros-cuadrupedia",
        name: "Activación de hombros en cuadrupedia",
        short: "Preparar hombros y escápulas para pases, rebotes y contacto",
        caps: ["estabilidad", "movilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Activar los músculos que estabilizan los hombros antes de trabajos con brazos, caídas o contacto.",
        organization: "Jugadores en cuadrupedia: manos debajo de los hombros, rodillas debajo de la cadera.",
        development: "Tres ejercicios seguidos: 1) con los brazos estirados, juntar y separar los omóplatos sin doblar los codos (8 veces); 2) levantar la rodilla un puño del piso y sostener (oso quieto) mientras se toca alternadamente el hombro contrario (8 toques); 3) desde el oso quieto, llevar la cadera atrás hacia los talones y volver (6 veces).",
        dose: { r: "8 - 8 - 6", s: "2", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U11 U13", r: "6 - 6 - 4", s: "1 a 2", rec: "20 s", i: "Baja", n: "Rodillas apoyadas en el segundo ejercicio si hace falta." },
            { a: "U15 U17 Mayores", r: "8 - 8 - 6", s: "2", rec: "20 s", i: "Baja a moderada" }
        ],
        technique: ["Codos estirados en el primer ejercicio", "Espalda plana", "Cadera quieta al tocar el hombro"],
        errors: ["Doblar los codos para mover los omóplatos", "Espalda arqueada", "Balancear la cadera en los toques"],
        corrections: ["«Empujá el piso lejos»", "Mirar al piso entre las manos", "Pies más separados"],
        variants: ["Oso quieto con elevación alternada de un pie", "En plancha alta en lugar de cuadrupedia"],
        progressions: ["Pasar a plancha alta", "Más tiempo en oso quieto"],
        regressions: ["Todo con rodillas apoyadas", "Solo el primer ejercicio"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pfa-escalerita-lateral",
        name: "Escalerita lateral: adentro-adentro, afuera-afuera",
        short: "Pies rápidos en desplazamiento lateral",
        caps: ["coordinacion", "agilidad"], mode: "grupal", equip: ["escaleritas"],
        materialsText: "Las dos escaleritas, en paralelo",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 16, minutes: [4, 6],
        players: "Dos filas, una por escalerita",
        space: "Dos carriles paralelos de 6 m",
        objective: "Coordinar los pies en desplazamiento lateral, el que más se usa en defensa, con apoyos rápidos y cortos.",
        organization: "Dos escaleritas paralelas. Los jugadores de costado al comienzo de cada una, mirando hacia afuera de la escalerita.",
        development: "De costado: pie de adelante adentro del primer cuadro, el otro también adentro; pie de adelante afuera del otro lado del cuadro siguiente... el patrón es «adentro-adentro, afuera-afuera» avanzando lateralmente cuadro por cuadro. Ida mirando a un lado y vuelta mirando al otro, para trabajar las dos direcciones. Al terminar, 3 m de desplazamiento defensivo.",
        dose: { r: "4 pasadas (2 por lado)", s: "1 a 2", rec: "La vuelta caminando", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "2 pasadas por lado, lento", s: "1", rec: "La vuelta caminando", i: "Baja a moderada", n: "Decir el patrón en voz alta: «adentro, adentro, afuera, afuera»." },
            { a: "U13 U15", r: "2 pasadas por lado", s: "2", rec: "La vuelta caminando", i: "Moderada" },
            { a: "U17 Mayores", r: "3 pasadas por lado, la última rápida", s: "2", rec: "La vuelta caminando", i: "Moderada a alta" }
        ],
        technique: ["Apoyos en la parte delantera del pie", "Cadera baja como en defensa", "Mirada al frente, no a los pies", "Brazos activos"],
        errors: ["Pisar los travesaños", "Cruzar los pies", "Pararse derecho"],
        corrections: ["Bajar la velocidad", "«Pies que no se tocan»", "Posición defensiva todo el recorrido"],
        variants: ["Patrón «afuera-adentro» de frente", "Con un compañero que señala el final: salida a la derecha o la izquierda"],
        progressions: ["Más rápido", "Salida a la señal al terminar"],
        regressions: ["Un pie por cuadro de costado", "Caminando"],
        board: {
            id: "pfa-escalerita-lateral",
            title: "Escalerita lateral",
            intro: "Dos escaleritas paralelas, los jugadores de costado.",
            spec: S({ o1: O("1", 9.6, 4.3), o2: O("2", 10.8, 4.3), o3: O("3", 9.6, 10.7), o4: O("4", 10.8, 10.7) }, [
                { name: "Organización", note: "Una fila de costado al comienzo de cada escalerita." },
                { name: "Adentro-adentro, afuera-afuera", note: "Avance lateral cuadro por cuadro.", strokes: [["move", "o1", [3.8, 4.3]], ["move", "o3", [3.8, 10.7]]] },
                { name: "Salida defensiva", note: "3 m de desplazamiento defensivo al terminar.", strokes: [["move", "o1", [3.8, 1.5]], ["move", "o3", [3.8, 13.5]]] }
            ], { gear: [G.ladder(6.6, 5, 4, "x"), G.ladder(6.6, 10, 4, "x")] })
        }
    });

    add({
        id: "pfa-mancha-cadena",
        name: "Mancha cadena",
        short: "Juego de persecución que crece",
        caps: ["agilidad", "velocidad", "reaccion"], mode: "grupal", equip: [],
        ages: "U9 U11 U13 U15", level: "Inicial", min: 8, max: 30, minutes: [4, 6],
        players: "Todo el grupo",
        space: "Media cancha (más chica si son pocos)",
        objective: "Activar con un juego de persecución donde hay que coordinarse con un compañero y cambiar de dirección sin parar.",
        organization: "Un jugador «manchado» en el centro; el resto disperso. Límites: las líneas de la media cancha.",
        development: "El manchado persigue; al tocar a alguien, se toman de la mano y siguen persiguiendo juntos. Cuando la cadena llega a cuatro, se divide en dos parejas. El juego termina cuando quedan dos libres, que empiezan la siguiente ronda como manchados. Salir de la cancha es quedar manchado.",
        dose: { t: "60 a 90 s por ronda", s: "3 a 4", rec: "30 s", i: "Moderada a alta" },
        loads: [
            { a: "U9 U11", t: "60 s", s: "3", rec: "30 s", i: "Moderada", n: "Espacio más chico para que las rondas sean cortas." },
            { a: "U13 U15", t: "90 s", s: "4", rec: "30 s", i: "Moderada a alta" }
        ],
        technique: ["Cambios de dirección bajando la cadera", "Mirar los espacios libres", "La cadena se coordina hablando"],
        errors: ["Soltarse de la mano para atrapar", "Empujar", "Correr mirando hacia atrás"],
        corrections: ["Si se sueltan, la mancha no vale", "Tocar con la mano abierta, en la espalda o el hombro", "Mirar adelante y de reojo"],
        variants: ["Desplazándose solo en desplazamiento defensivo", "Con dos manchados al inicio"],
        progressions: ["Espacio más grande", "Cadenas de hasta seis"],
        regressions: ["Mancha común", "Caminando rápido"],
        noBoard: "Juego libre en media cancha."
    });

    add({
        id: "pfa-pared-pelota-tenis",
        name: "Pelota de tenis contra la pared",
        short: "Coordinación ojo-mano y reacción con las dos manos",
        caps: ["coordinacion", "reaccion"], mode: "individual", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por jugador (o por pareja, alternando)",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo, repartido a lo largo de las paredes",
        space: "Una pared libre, 2 m por jugador",
        objective: "Activar la coordinación ojo-mano y la reacción, y que las dos manos trabajen por igual, como pide el manejo de pelota.",
        organization: "Cada jugador a 2 m de la pared, en posición atlética, con una pelota de tenis.",
        development: "Lanzar contra la pared y atrapar: 10 veces con la mano derecha, 10 con la izquierda, 10 lanzando con una y atrapando con la otra, y 10 con un pique en el piso antes de atrapar. Siempre en posición atlética, con pasos cortos para acomodarse.",
        dose: { r: "4 series de 10 lanzamientos", s: "1 a 2", rec: "15 s", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "4 × 8, a 1,5 m de la pared", s: "1", rec: "15 s", i: "Baja", n: "Vale atrapar con las dos manos al principio." },
            { a: "U13 U15", r: "4 × 10", s: "2", rec: "15 s", i: "Baja" },
            { a: "U17 Mayores", r: "4 × 10 más cerca de la pared", s: "2", rec: "15 s", i: "Baja a moderada", n: "Agregar un giro de 180° entre lanzamiento y recepción." }
        ],
        technique: ["Mirar la pelota hasta la mano", "Atrapar con la mano blanda, acompañando", "Posición atlética y pasos cortos"],
        errors: ["Lanzar muy fuerte", "Quedarse parado sin acomodar los pies", "Usar siempre la mano hábil"],
        corrections: ["Lanzamientos controlados", "«Los pies van a la pelota»", "Contar los aciertos con la mano débil"],
        variants: ["Con dos pelotas", "En parejas: uno lanza a la pared, el otro atrapa"],
        progressions: ["Más cerca de la pared", "Giro antes de atrapar"],
        regressions: ["Con pique siempre", "Más lejos de la pared"],
        noBoard: "Ejercicio frente a una pared."
    });

    add({
        id: "pfa-respiracion-90-90",
        name: "Respiración y zona media en 90/90",
        short: "Activar la zona media desde la respiración",
        caps: ["estabilidad", "movilidad"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador, cerca de una pared",
        objective: "Activar la zona media y acomodar la pelvis con la respiración, como paso previo a ejercicios de fuerza y saltos.",
        organization: "Boca arriba, cadera y rodillas a 90° con los talones apoyados en la pared (o sobre un compañero sentado).",
        development: "Apoyar la espalda baja en el piso. Inspirar por la nariz 4 segundos llenando las costillas hacia los costados, sin arquear la espalda. Exhalar por la boca 6 segundos como si se soplara un globo, sintiendo cómo se activa el abdomen. Pausa de 2 segundos sin aire. En las últimas respiraciones, despegar apenas los talones de la pared.",
        dose: { r: "5 respiraciones", s: "2", rec: "20 s", i: "Baja" },
        loads: [
            { a: "U13 U15", r: "4 respiraciones", s: "2", rec: "20 s", i: "Baja", n: "Una mano en el pecho y otra en el abdomen para sentir el movimiento." },
            { a: "U17 Mayores", r: "5 respiraciones, talones despegados", s: "2", rec: "20 s", i: "Baja" }
        ],
        technique: ["Espalda baja apoyada todo el tiempo", "Exhalación larga y completa", "Hombros relajados"],
        errors: ["Arquear la espalda al inspirar", "Exhalar rápido", "Tensar el cuello"],
        corrections: ["Mano debajo de la espalda baja: tiene que sentir presión", "Contar 6 al soltar el aire", "Mentón apenas hacia el pecho"],
        variants: ["Con los brazos estirados hacia el techo", "Sentado contra la pared"],
        progressions: ["Talones despegados", "Agregar bicho muerto lento al final"],
        regressions: ["Pies apoyados en el piso", "Menos respiraciones"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pfa-robar-tortugas",
        name: "Robar tortugas: juego por equipos",
        short: "Velocidad, decisión y cambios de dirección en un juego",
        caps: ["agilidad", "velocidad", "reaccion"], mode: "grupal", equip: ["tortugas"],
        materialsText: "Entre 10 y 16 conos tortuga",
        ages: "U9 U11 U13 U15", level: "Inicial", min: 6, max: 24, minutes: [5, 7],
        players: "Cuatro equipos",
        space: "Media cancha",
        objective: "Activar con un juego de equipos que pide aceleraciones cortas, frenadas y decisiones rápidas.",
        organization: "Cuatro equipos, cada uno en una esquina de la media cancha con su «casa» (un círculo imaginario). Todas las tortugas en el círculo de tiro libre.",
        development: "A la señal, de a un jugador por equipo, salen a buscar una tortuga y la llevan a su casa; vuelve y sale el siguiente. Cuando el centro queda vacío, se pueden robar tortugas de las casas de los otros equipos. Nadie puede defender su casa. Rondas de 90 segundos: gana el equipo con más tortugas.",
        dose: { t: "90 s por ronda", s: "3", rec: "45 s", i: "Moderada a alta" },
        loads: [
            { a: "U9 U11", t: "60 s", s: "3", rec: "45 s", i: "Moderada" },
            { a: "U13 U15", t: "90 s", s: "3 a 4", rec: "45 s", i: "Moderada a alta", n: "Llevar la tortuga solo con la mano débil." }
        ],
        technique: ["Frenar bajando la cadera para levantar la tortuga", "Mirar dónde quedan tortugas antes de salir", "Cambios de dirección cortos"],
        errors: ["Llevar más de una tortuga", "Tirarse al piso", "Chocar en el centro"],
        corrections: ["Una por viaje", "Bajar con las piernas", "Mirar adelante al correr"],
        variants: ["Moverse en desplazamiento defensivo al volver", "Dos jugadores por equipo a la vez"],
        progressions: ["Más distancia a las casas", "Tortugas de colores con distinto valor"],
        regressions: ["Solo la primera fase (sin robar)", "Caminando rápido"],
        board: {
            id: "pfa-robar-tortugas",
            title: "Robar tortugas",
            intro: "Cuatro casas en las esquinas de la media cancha y las tortugas en el centro.",
            spec: S({ o1: O("1", 1.5, 1.5), o2: O("2", 1.5, 13.5), o3: O("3", 12.8, 1.5), o4: O("4", 12.8, 13.5) }, [
                { name: "Organización", note: "Un equipo en cada esquina; tortugas en el círculo de tiro libre." },
                { name: "Buscar", note: "Sale uno por equipo, toma una tortuga y la lleva a su casa.", strokes: [["cut", "o1", [5.2, 6.8]], ["cut", "o2", [5.2, 8.2]], ["cut", "o3", [6.4, 6.8]], ["cut", "o4", [6.4, 8.2]]] },
                { name: "Volver a casa", note: "Vuelve a su casa y sale el siguiente.", strokes: [["move", "o1", [1.5, 1.5]], ["move", "o2", [1.5, 13.5]], ["move", "o3", [12.8, 1.5]], ["move", "o4", [12.8, 13.5]]] }
            ], { gear: [G.marker(5.4, 7, "naranja"), G.marker(5.8, 7.8, "verde"), G.marker(6.2, 7.1, "amarillo"), G.marker(5.6, 6.4, "azul"), G.marker(6.3, 8.1, "rojo"), G.marker(5.1, 7.9, "naranja")] })
        }
    });

    add({
        id: "pfa-pasos-laterales-pausa",
        name: "Pasos laterales con pausa en posición atlética",
        short: "Glúteo medio y control de rodilla antes de saltar y frenar",
        caps: ["estabilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo, en una línea",
        space: "A lo ancho de la cancha",
        objective: "Activar el glúteo medio, que mantiene la rodilla alineada con el pie, con pasos laterales lentos y una pausa en cada apoyo.",
        secondary: ["Rodillas alineadas con la punta del pie", "Tronco estable sin balanceo"],
        organization: "Jugadores en la línea lateral, en posición atlética (cadera atrás, rodillas flexionadas), mirando hacia el centro de la cancha.",
        development: "Paso lateral amplio y lento con el pie de adelante, juntar sin que los pies se toquen y sostener 1 segundo en posición atlética. Las rodillas empujan hacia afuera todo el tiempo. Cruzar la cancha hacia un lado y volver hacia el otro, sin subir la cadera entre paso y paso. Al llegar, 3 sentadillas lentas.",
        dose: { r: "1 ancho de ida y 1 de vuelta", s: "2", rec: "20 s", i: "Baja a moderada" },
        loads: [
            { a: "U11 U13", r: "Medio ancho de ida y medio de vuelta", s: "2", rec: "20 s", i: "Baja", n: "Pasos cortos; foco en que la rodilla no se vaya hacia adentro." },
            { a: "U15 U17 Mayores", r: "1 ancho de ida y 1 de vuelta", s: "2", rec: "20 s", i: "Moderada", n: "Pausa de 2 segundos en cada paso." }
        ],
        technique: ["Cadera baja y estable entre pasos", "Rodillas empujando hacia afuera", "Pies paralelos, apuntando adelante", "Pecho arriba"],
        errors: ["Subir y bajar la cadera en cada paso", "Rodillas que se van hacia adentro", "Balancear el tronco para dar el paso"],
        corrections: ["Imaginar un techo bajo encima de la cabeza", "«Rodillas afuera, como si separaras el piso»", "Paso más corto y más lento"],
        variants: ["Con desplazamiento en diagonal hacia adelante y atrás", "En parejas, enfrentados, uno copia los pasos del otro"],
        progressions: ["Pausa más larga", "Terminar con 3 saltos laterales cortos"],
        regressions: ["Menos flexión de rodillas", "Medio ancho"],
        noBoard: "Desplazamiento lateral a lo ancho de la cancha."
    });

    add({
        id: "pfa-vallas-movilidad",
        name: "Pasar las vallas caminando: de frente y de costado",
        short: "Movilidad y control de cadera para la entrada a la práctica",
        caps: ["movilidad", "equilibrio", "coordinacion"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas, separadas unos 70 cm",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 16, minutes: [3, 5],
        players: "Una fila",
        space: "Un carril de 5 m",
        objective: "Movilizar y activar la cadera levantando la rodilla por encima de las vallas con control, de frente y de costado.",
        organization: "Las dos vallas en línea, separadas unos 70 cm. Fila detrás de la primera.",
        development: "Pasada 1, de frente: levantar la rodilla alta, pasar el pie por encima de la valla y apoyar suave; la otra pierna hace lo mismo, sin tocar la valla. Pasada 2, de costado: la pierna de adelante pasa abriendo la cadera (rodilla hacia afuera) y la de atrás la sigue. Pasada 3, de costado hacia el otro lado. Siempre con el tronco alto y las manos en la cintura.",
        dose: { r: "6 pasadas (2 de frente, 2 por cada costado)", s: "1", rec: "La vuelta caminando", i: "Baja" },
        loads: [
            { a: "U9 U11", r: "4 pasadas, con los brazos abiertos para equilibrarse", s: "1", rec: "La vuelta caminando", i: "Baja", n: "Si cuesta, una sola valla." },
            { a: "U13 U15 U17 Mayores", r: "6 pasadas con pausa de 1 s con la rodilla arriba", s: "1 a 2", rec: "La vuelta caminando", i: "Baja" }
        ],
        technique: ["Tronco alto, sin inclinarse", "Rodilla arriba antes de pasar el pie", "Apoyo suave y controlado"],
        errors: ["Inclinarse hacia el costado para pasar", "Tocar la valla", "Pasar rápido sin control"],
        corrections: ["Manos en la cintura y mirada al frente", "Más tiempo con la rodilla arriba", "Pausa de un segundo arriba"],
        variants: ["Pasar hacia atrás", "Con un brazo arriba del lado de la pierna que pasa"],
        progressions: ["Pausa en un pie con la rodilla arriba", "Ojos al frente sin mirar la valla"],
        regressions: ["Una sola valla", "Tomado de la mano de un compañero"],
        board: {
            id: "pfa-vallas-movilidad",
            title: "Pasar las vallas caminando",
            intro: "Dos vallas en línea; pasadas de frente y de costado.",
            spec: S({ o1: O("1", 10.5, 7.5), o2: O("2", 11.7, 7.5), o3: O("3", 12.9, 7.5) }, [
                { name: "Organización", note: "Fila detrás de la primera valla." },
                { name: "De frente", note: "Rodilla alta, pasa un pie y después el otro.", strokes: [["move", "o1", [6.8, 7.5]]] },
                { name: "De costado", note: "Sale el siguiente de costado, abriendo la cadera.", strokes: [["move", "o2", [7.6, 7.5]]] }
            ], { gear: [G.hurdle(9.2, 7.5), G.hurdle(8.3, 7.5)] })
        }
    });

    return P.library({
        id: "pf-activacion",
        category: "activacion",
        updated: "2026-12-16",
        defs: defs
    });
});
