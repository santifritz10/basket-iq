/*
 * Basket Lab · Preparación física · Fuerza
 *
 * Fuerza con el peso del cuerpo, con un compañero o con el material del club (vallas, escaleritas,
 * conos, pelotas de tenis). Subdivisión: tren inferior, tren superior, zona media (core), general,
 * unilateral, isométrica, dinámica y explosiva. Propuestas de Basket Lab (no citan bibliografía).
 *
 * Criterio por edad: en U9 y U11 la fuerza es aprendizaje del movimiento con el propio peso y en
 * forma de juego; desde U13 se suma volumen; la potencia con rebote (pliometría) queda para U15 en
 * adelante, con pocas repeticiones y técnica de aterrizaje ya aprendida. Nunca cargas máximas.
 *
 * Pizarras: metros sobre media cancha FIBA girada (aro arriba, en x = 1,575; y de 0 a 15).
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

    /* ---------- Tren inferior ---------- */

    add({
        id: "pff-sentadilla",
        name: "Sentadilla con el peso del cuerpo",
        short: "El patrón de fuerza más importante de las piernas",
        subs: ["tren-inferior", "dinamica", "general"],
        caps: ["fuerza", "movilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo a la vez",
        space: "1,5 m libres por jugador",
        objective: "Aprender y fortalecer la sentadilla: flexionar cadera, rodillas y tobillos a la vez con la espalda firme. Es la base de la posición defensiva, del salto y del aterrizaje.",
        secondary: ["Movilidad de tobillo y cadera", "Control de la rodilla"],
        organization: "Jugadores dispersos mirando al entrenador, pies algo más abiertos que la cadera y puntas levemente hacia afuera.",
        development: "Bajar llevando la cadera hacia atrás y abajo, como para sentarse en una silla baja, con los brazos adelante para equilibrar. Bajar hasta que los muslos queden paralelos al piso (o hasta donde se mantenga la espalda recta), y subir empujando el piso con todo el pie. Bajada en 2 o 3 segundos y subida en 1.",
        dose: { r: "10 a 12", s: "3", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "8 a 10", s: "2", rec: "45 s", i: "Baja", n: "Aprender el movimiento: «sentarse en una silla invisible». Se puede usar un compañero sentado como referencia de altura." },
            { a: "U13 U15", r: "12", s: "3", rec: "60 s", i: "Moderada", n: "Bajada lenta de 3 segundos." },
            { a: "U17 Mayores", r: "15 con 2 s de pausa abajo", s: "3", rec: "60 s", i: "Moderada a alta" }
        ],
        technique: ["Peso repartido en todo el pie: el talón no se despega", "Rodillas en la dirección de las puntas de los pies", "Espalda recta y pecho al frente", "Subir empujando el piso, apretando glúteos al final"],
        errors: ["Rodillas que se juntan al subir", "Levantar los talones", "Redondear la espalda abajo", "Bajar muy poco o muy rápido"],
        corrections: ["Pedir «rodillas afuera» y marcar los dedos gordos", "Pies un poco más abiertos y puntas hacia afuera", "Bajar solo hasta donde la espalda se mantiene recta", "Contar la bajada en voz alta"],
        variants: ["Sentadilla con brazos arriba", "Sentadilla con salto suave al final (ver Salto vertical)", "Sentadilla sumo con pies bien abiertos"],
        progressions: ["Pausa de 3 segundos abajo", "Bajada de 4 segundos", "Pasar a la sentadilla a un pie asistida"],
        regressions: ["Sentarse y pararse de un banco o de la tribuna", "Tomarse de las manos con un compañero enfrentado"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-estocada-atras",
        name: "Estocada hacia atrás alternada",
        short: "Fuerza de piernas pierna por pierna, cuidando la rodilla",
        subs: ["tren-inferior", "unilateral", "dinamica"],
        caps: ["fuerza", "equilibrio", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo a la vez",
        space: "2 m libres por jugador, adelante y atrás",
        objective: "Fortalecer cada pierna por separado con un movimiento más amable para la rodilla que la estocada hacia adelante, y equilibrar diferencias entre lados.",
        organization: "Jugadores dispersos, de pie, pies a la distancia de la cadera.",
        development: "Dar un paso largo hacia atrás con la pierna izquierda y bajar hasta que la rodilla de atrás casi toque el piso; la rodilla de adelante queda sobre el tobillo. Subir empujando con el talón de la pierna de adelante y volver a juntar los pies. Alternar piernas.",
        dose: { r: "8 a 10 por pierna", s: "3", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "6 por pierna", s: "2", rec: "45 s", i: "Baja", n: "Se puede tocar una pared con la mano para el equilibrio." },
            { a: "U15 U17", r: "8 a 10 por pierna", s: "3", rec: "60 s", i: "Moderada" },
            { a: "Mayores", r: "10 por pierna, bajada en 3 s", s: "3", rec: "60 s", i: "Moderada a alta", n: "Todas seguidas con la misma pierna antes de cambiar." }
        ],
        technique: ["Tronco erguido", "La rodilla de adelante no se va hacia adentro", "Peso en la pierna de adelante", "Bajar en vertical, como un ascensor"],
        errors: ["Paso corto: la rodilla de adelante pasa mucho la punta del pie", "Golpear la rodilla de atrás contra el piso", "Inclinar el tronco hacia adelante", "Pies en la misma línea, como en una cuerda"],
        corrections: ["Paso más largo hacia atrás", "Bajar despacio y frenar a un puño del piso", "Manos en la cintura y pecho al frente", "Pies en dos rieles, separados a la altura de la cadera"],
        variants: ["Estocada lateral: paso al costado con la otra pierna estirada", "Estocada en el lugar (sin volver a juntar los pies)"],
        progressions: ["Volver con una subida de rodilla al pecho", "Estocada atrás con salto al subir (solo Mayores)"],
        regressions: ["Estocada estática con la mano en la pared", "Menos profundidad"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-sentadilla-un-pie-asistida",
        name: "Sentadilla a un pie asistida por el compañero",
        short: "Fuerza unilateral avanzada con ayuda",
        subs: ["tren-inferior", "unilateral", "dinamica"],
        caps: ["fuerza", "equilibrio", "estabilidad"], mode: "parejas", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 30, minutes: [5, 6],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Desarrollar fuerza en una sola pierna con control de rodilla y cadera, la exigencia real de los saltos y los cambios de dirección.",
        organization: "Parejas enfrentadas, tomadas de las manos (o de los antebrazos) con los brazos estirados.",
        development: "El que trabaja se para en un pie con la otra pierna estirada hacia adelante. Baja en 3 segundos hasta donde pueda controlar la rodilla, usando al compañero solo como apoyo para el equilibrio, y sube. El compañero no tira: acompaña. Todas las repeticiones de una pierna, luego la otra, y se cambian los roles.",
        dose: { r: "5 a 6 por pierna", s: "3", rec: "Cambio de rol", i: "Moderada a alta" },
        loads: [
            { a: "U15", r: "4 por pierna, profundidad media", s: "2", rec: "Cambio de rol", i: "Moderada", n: "Solo si la sentadilla y la estocada salen bien." },
            { a: "U17 Mayores", r: "6 por pierna, lo más profundo posible con control", s: "3", rec: "Cambio de rol", i: "Moderada a alta" }
        ],
        technique: ["Rodilla alineada con el pie durante toda la bajada", "Talón de apoyo pegado al piso", "Cadera atrás y tronco adelante para equilibrar", "El compañero es apoyo, no grúa"],
        errors: ["Tirar de los brazos del compañero para subir", "Rodilla que cae hacia adentro", "Caer de golpe en la parte baja"],
        corrections: ["El compañero afloja si siente que tiran", "Bajar menos", "Contar 3 en la bajada"],
        variants: ["Con la mano en la pared en lugar del compañero", "Pierna libre hacia atrás (sentadilla de patinador)"],
        progressions: ["Una sola mano de apoyo", "Sin apoyo, brazos adelante"],
        regressions: ["Estocada hacia atrás", "Profundidad corta"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pff-sentadilla-isometrica-pared",
        name: "Silla contra la pared",
        short: "Fuerza isométrica de cuádriceps",
        subs: ["tren-inferior", "isometrica"],
        caps: ["fuerza", "resistencia"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo, a lo largo de una pared",
        space: "Una pared libre, 1 m por jugador",
        objective: "Fortalecer los músculos del muslo sosteniendo una posición, sin impacto: útil para la posición defensiva y para cuidar la rodilla.",
        organization: "Jugadores con la espalda apoyada en la pared, uno al lado del otro.",
        development: "Bajar deslizando la espalda por la pared hasta que las rodillas queden a 90° (o algo más arriba), con los pies a la distancia de la cadera y las rodillas sobre los tobillos. Sostener el tiempo indicado respirando con normalidad. Subir deslizando y descansar.",
        dose: { t: "30 a 40 s", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "20 s, ángulo cómodo (rodillas a 120°)", s: "2", rec: "40 s", i: "Baja", n: "Competir en equipo: todo el grupo sostiene junto." },
            { a: "U15 U17", t: "30 s a 90°", s: "3", rec: "45 s", i: "Moderada" },
            { a: "Mayores", t: "40 s a 90°", s: "3", rec: "45 s", i: "Moderada a alta", n: "Variante con un pie levantado 10 s por lado al final." }
        ],
        technique: ["Espalda entera apoyada en la pared", "Rodillas sobre los tobillos, no por delante", "Respirar normalmente, sin trabar el aire", "Peso en los talones"],
        errors: ["Pies muy cerca de la pared", "Contener la respiración", "Apoyar las manos sobre los muslos"],
        corrections: ["Alejar los pies hasta que la rodilla quede sobre el tobillo", "Contar en voz alta para seguir respirando", "Brazos cruzados o estirados adelante"],
        variants: ["Con una pelota de tenis entre las rodillas (apretarla)", "En parejas, espalda con espalda sin pared"],
        progressions: ["Levantar un pie unos segundos", "Más tiempo o menor ángulo"],
        regressions: ["Ángulo más alto", "Menos tiempo"],
        noBoard: "Ejercicio contra la pared."
    });

    add({
        id: "pff-gemelos-un-pie",
        name: "Elevación de talones a un pie",
        short: "Pantorrilla y tobillo fuertes para correr y saltar",
        subs: ["tren-inferior", "unilateral", "dinamica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo, cerca de una pared",
        space: "Una pared libre",
        objective: "Fortalecer los gemelos y el tendón de Aquiles, protagonistas de cada salto y cada aceleración, y mejorar la estabilidad del tobillo.",
        organization: "Jugadores de frente a la pared, apoyando la punta de los dedos para el equilibrio.",
        development: "Parado en un pie, subir en puntas de pie lo más alto posible en 1 segundo, sostener 1 segundo arriba y bajar en 3 segundos hasta apoyar el talón. Todas las repeticiones de un pie y después el otro.",
        dose: { r: "12 a 15 por pierna", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "10 con los dos pies y 5 a un pie", s: "2", rec: "40 s", i: "Baja", n: "Empezar con los dos pies a la vez." },
            { a: "U15 U17", r: "12 por pierna", s: "3", rec: "45 s", i: "Moderada" },
            { a: "Mayores", r: "15 por pierna con 2 s arriba", s: "3", rec: "45 s", i: "Moderada a alta", n: "Con la rodilla apenas flexionada en la última serie." }
        ],
        technique: ["Subir bien alto, sobre el dedo gordo", "Bajada lenta y completa", "Rodilla extendida pero no trabada", "El tobillo no se va hacia afuera"],
        errors: ["Rebotar sin control", "Subir poco", "Apoyarse con fuerza en la pared"],
        corrections: ["Contar 3 en la bajada", "«Más alto que el compañero»", "Solo la punta de los dedos en la pared"],
        variants: ["Sobre la línea de la cancha con la punta del pie apuntando adelante", "Con rodilla flexionada (trabaja el sóleo)"],
        progressions: ["Más repeticiones o pausa arriba", "Saltitos a un pie al terminar (pogos)"],
        regressions: ["Con los dos pies", "Menos repeticiones"],
        noBoard: "Ejercicio contra la pared."
    });

    add({
        id: "pff-nordico-asistido",
        video: "pf-video-nordico",
        name: "Curl nórdico con el compañero",
        short: "Fuerza de la parte posterior del muslo",
        subs: ["tren-inferior", "dinamica"],
        caps: ["fuerza"], mode: "parejas", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 30, minutes: [5, 6],
        players: "En parejas",
        space: "2 m de largo por pareja, sobre una superficie que no lastime las rodillas (se puede doblar un buzo)",
        objective: "Fortalecer los isquiotibiales al frenar el movimiento, una de las formas más usadas para cuidar la parte posterior del muslo en deportes con carreras y frenadas.",
        organization: "El que trabaja arrodillado, tronco erguido. El compañero detrás, de rodillas, sujetando con firmeza sus tobillos contra el piso.",
        development: "Con el cuerpo recto de las rodillas a la cabeza, dejarse caer hacia adelante lo más lento posible, frenando con la parte de atrás de los muslos. Cuando ya no se puede frenar, poner las manos y caer suave en posición de flexión. Volver empujando con las manos y ayudando lo mínimo. Pocas repeticiones de buena calidad.",
        dose: { r: "4 a 6", s: "2 a 3", rec: "90 s", i: "Alta" },
        loads: [
            { a: "U15", r: "3 bajadas parciales (solo el primer tramo)", s: "2", rec: "90 s", i: "Moderada", n: "Solo con buena técnica y un adulto supervisando." },
            { a: "U17", r: "4 a 5", s: "2", rec: "90 s", i: "Moderada a alta" },
            { a: "Mayores", r: "5 a 6", s: "3", rec: "90 s", i: "Alta", n: "No hacerlo el día antes de un partido." }
        ],
        technique: ["Cuerpo recto: la cadera no se dobla", "Bajar lo más lento posible", "Manos listas para recibir el cuerpo", "El compañero sujeta los tobillos firme"],
        errors: ["Doblar la cadera para no caer", "Caer de golpe", "Hacer muchas repeticiones con mala técnica"],
        corrections: ["«Una tabla desde las rodillas»", "Contar 4 segundos de bajada", "Pocas repeticiones, todas buenas"],
        variants: ["Con los brazos cruzados (más difícil)", "Excéntrico puro: solo la bajada, se vuelve con las manos"],
        progressions: ["Bajar más antes de poner las manos", "Más repeticiones"],
        regressions: ["Puente de glúteos a una pierna", "Solo el primer tercio de la bajada"],
        safety: "Supervisión adulta. Pocas repeticiones; dolor muscular los días siguientes es esperable las primeras veces: empezar con una sola serie.",
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pff-copenhague-pareja",
        name: "Plancha lateral Copenhague con el compañero",
        short: "Aductores fuertes para los cambios de dirección",
        subs: ["tren-inferior", "isometrica", "core"],
        caps: ["fuerza", "estabilidad"], mode: "parejas", equip: [],
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 30, minutes: [4, 6],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Fortalecer la cara interna del muslo (aductores) y la zona media lateral, muy exigidas en los desplazamientos laterales y los cambios de dirección.",
        organization: "El que trabaja acostado de costado, apoyado en el antebrazo. El compañero de pie sostiene la pierna de arriba del que trabaja a la altura de su cadera.",
        development: "Versión corta: el compañero sostiene la rodilla (palanca corta). Versión larga: el compañero sostiene el tobillo. El que trabaja eleva la cadera hasta formar una línea recta y sostiene, con la pierna de abajo colgando o pegada a la de arriba. Después, el otro lado.",
        dose: { t: "15 a 20 s por lado", s: "3", rec: "Cambio de rol", i: "Moderada a alta" },
        loads: [
            { a: "U15", t: "10 a 15 s por lado, palanca corta (rodilla)", s: "2", rec: "Cambio de rol", i: "Moderada" },
            { a: "U17", t: "15 s por lado, palanca larga", s: "3", rec: "Cambio de rol", i: "Moderada a alta" },
            { a: "Mayores", t: "20 s por lado, palanca larga y pierna de abajo al aire", s: "3", rec: "Cambio de rol", i: "Alta" }
        ],
        technique: ["Línea recta desde la cabeza a los pies", "Codo debajo del hombro", "Cadera arriba, sin rotar hacia el piso", "El compañero sostiene firme y quieto"],
        errors: ["Cadera que cae", "Hombro hundido", "Compañero que se mueve o suelta"],
        corrections: ["«Empujá el piso con el antebrazo»", "Pasar a palanca corta", "Compañero con las dos manos y rodillas flexionadas"],
        variants: ["Con elevaciones lentas de cadera (subir y bajar)", "Pierna de abajo haciendo pequeños movimientos hacia arriba"],
        progressions: ["Palanca larga", "Más tiempo"],
        regressions: ["Plancha lateral simple", "Palanca corta con la pierna de abajo apoyada"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    /* ---------- Tren superior ---------- */

    add({
        id: "pff-flexiones",
        name: "Flexiones de brazos en progresión",
        short: "Empuje de brazos y estabilidad de hombros",
        subs: ["tren-superior", "dinamica", "general"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo a la vez",
        space: "2 m² por jugador",
        objective: "Fortalecer pecho, hombros y tríceps, y la estabilidad de la zona media, eligiendo la versión que cada jugador puede hacer bien.",
        organization: "Jugadores dispersos, cada uno con la versión que corresponda a su nivel.",
        development: "Tres niveles: 1) flexiones con las manos en la pared; 2) flexiones con las rodillas apoyadas; 3) flexiones completas. Manos un poco más abiertas que los hombros, codos a unos 45° del cuerpo, bajar el pecho hasta casi tocar el piso manteniendo el cuerpo recto y subir. Cada jugador hace el nivel más alto que pueda con buena técnica.",
        dose: { r: "8 a 12", s: "3", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "6 a 8 en la pared o con rodillas", s: "2", rec: "45 s", i: "Baja", n: "Lo importante es el cuerpo recto, «como una tabla»." },
            { a: "U13 U15", r: "8 a 10, el nivel que salga bien", s: "3", rec: "60 s", i: "Moderada" },
            { a: "U17 Mayores", r: "12 a 15 completas, bajada en 2 s", s: "3", rec: "60 s", i: "Moderada a alta" }
        ],
        technique: ["Cuerpo recto de la cabeza a los talones (o a las rodillas)", "Codos a 45°, no abiertos en cruz", "Bajar el pecho, no la cabeza", "Abdomen y glúteos apretados"],
        errors: ["Cadera que cae o que queda arriba", "Codos abiertos en cruz", "Recorrido corto", "Cabeza que se adelanta"],
        corrections: ["Pasar al nivel anterior", "«Flechas, no T»: codos hacia los costados del cuerpo y atrás", "Bajar hasta un puño del piso", "Mirada al piso un poco adelante de las manos"],
        variants: ["Manos juntas (más tríceps)", "Flexión con toque de hombro arriba"],
        progressions: ["Pausa de 2 s abajo", "Flexiones explosivas (ver ficha)"],
        regressions: ["Flexiones en la pared", "Solo la bajada lenta, y subir con rodillas"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-flexiones-explosivas",
        name: "Flexiones explosivas con despegue de manos",
        short: "Potencia de empuje para pases y contacto",
        subs: ["tren-superior", "explosiva"],
        caps: ["potencia", "fuerza"], mode: "individual", equip: [],
        ages: "U17 Mayores", level: "Avanzado", min: 1, max: 30, minutes: [4, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Desarrollar la potencia del tren superior, útil para pases largos y para sostener el contacto, con el propio peso.",
        organization: "Jugadores dispersos en posición de flexión.",
        development: "Bajar controlado y empujar el piso lo más rápido posible para que las manos se despeguen. Aterrizar con los codos apenas flexionados y encadenar la siguiente bajada. Si el despegue no sale, hacerlo con las rodillas apoyadas. Pocas repeticiones, todas a máxima velocidad de ejecución, con descanso completo.",
        dose: { r: "5 a 6", s: "3", rec: "90 s", i: "Alta" },
        loads: [
            { a: "U17", r: "4 a 5, con rodillas si hace falta", s: "3", rec: "90 s", i: "Alta" },
            { a: "Mayores", r: "6", s: "3 a 4", rec: "90 s", i: "Alta", n: "Variante con aplauso solo si el aterrizaje es controlado." }
        ],
        technique: ["Cuerpo recto también en el aire", "Aterrizar con codos flexionados", "Empuje explosivo, bajada controlada"],
        errors: ["Aterrizar con los brazos rígidos", "Cadera que se hunde", "Seguir haciendo repeticiones lentas por cansancio"],
        corrections: ["«Brazos resorte»", "Abdomen apretado antes de empujar", "Cortar la serie cuando baja la velocidad"],
        variants: ["Con rodillas apoyadas", "Desde la pared, empujándose hacia atrás"],
        progressions: ["Con aplauso", "Más repeticiones de calidad"],
        regressions: ["Flexiones normales rápidas sin despegue", "Con rodillas"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-tracciones-pareja",
        name: "Tracciones isométricas en parejas",
        short: "Fuerza de espalda sin aparatos",
        subs: ["tren-superior", "isometrica"],
        caps: ["fuerza", "estabilidad"], mode: "parejas", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas de peso parecido",
        space: "2 m² por pareja",
        objective: "Fortalecer la espalda y los hombros (músculos que tiran) sin barras ni gomas, equilibrando todo el trabajo de empuje.",
        organization: "Parejas enfrentadas en posición atlética, tomadas de las manos o de las muñecas.",
        development: "Tres posiciones de 15 segundos: 1) remo: los dos tiran hacia atrás con los codos pegados al cuerpo, sin que ninguno se mueva; 2) un brazo cada uno (derecho con derecho), tirando y con el tronco sin rotar; 3) brazos estirados arriba, tirando hacia abajo y atrás. Tensión progresiva, nunca tirones bruscos.",
        dose: { t: "15 s por posición", s: "2 a 3", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "10 s por posición", s: "2", rec: "30 s", i: "Baja", n: "Tensión media: el objetivo es la postura, no ganar." },
            { a: "U15 U17", t: "15 s por posición", s: "3", rec: "30 s", i: "Moderada" },
            { a: "Mayores", t: "20 s por posición", s: "3", rec: "30 s", i: "Moderada a alta" }
        ],
        technique: ["Omóplatos juntos y hacia abajo", "Espalda recta, cadera atrás", "Tensión que sube de a poco", "Pies firmes en el piso"],
        errors: ["Tirones bruscos", "Hombros que suben a las orejas", "Encorvar la espalda"],
        corrections: ["Contar «uno, dos, tres» para subir la tensión", "«Hombros en los bolsillos de atrás»", "Pecho afuera"],
        variants: ["Sentados en el piso, pies contra pies", "Uno tira y el otro resiste cediendo despacio (dinámico)"],
        progressions: ["Más tiempo", "Remo dinámico con resistencia del compañero"],
        regressions: ["Solo la posición de remo", "Menos tensión"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pff-fondos-piso",
        name: "Fondos de tríceps en el piso",
        short: "Fuerza de brazos con las manos atrás",
        subs: ["tren-superior", "dinamica"],
        caps: ["fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer la parte de atrás del brazo y los hombros con un ejercicio sencillo y sin materiales.",
        organization: "Sentados en el piso, manos apoyadas detrás de la cadera con los dedos hacia los pies, rodillas flexionadas.",
        development: "Elevar la cadera unos centímetros y, desde ahí, flexionar los codos hacia atrás para bajar el tronco y estirarlos para subir. La cadera no toca el piso durante la serie.",
        dose: { r: "10 a 12", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "8", s: "2", rec: "45 s", i: "Baja" },
            { a: "U15 U17", r: "10 a 12", s: "3", rec: "45 s", i: "Moderada" },
            { a: "Mayores", r: "12 a 15, piernas estiradas", s: "3", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Codos hacia atrás, no hacia los costados", "Hombros lejos de las orejas", "Movimiento solo de codos"],
        errors: ["Abrir los codos", "Subir y bajar la cadera en lugar de doblar los codos", "Hombros encogidos"],
        corrections: ["«Codos hacia la pared de atrás»", "Cadera quieta a un puño del piso", "Cuello largo"],
        variants: ["Con una pierna levantada", "Caminata de cangrejo hacia atrás"],
        progressions: ["Piernas estiradas", "Pausa abajo"],
        regressions: ["Recorrido más corto", "Cadera apoyada en el piso"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-carretilla",
        name: "Carretilla en parejas",
        short: "Fuerza de hombros y zona media jugando",
        subs: ["tren-superior", "core", "general"],
        caps: ["fuerza", "estabilidad", "coordinacion"], mode: "parejas", equip: [],
        ages: "U9 U11 U13 U15", level: "Inicial", min: 2, max: 30, minutes: [4, 6],
        players: "En parejas de tamaño parecido",
        space: "A lo ancho de la cancha",
        objective: "Fortalecer brazos, hombros y zona media de forma lúdica, cargando el propio peso sobre las manos.",
        organization: "Parejas detrás de la línea lateral. Uno apoya las manos en el piso y el compañero lo toma de los tobillos (o de las rodillas, más fácil).",
        development: "La carretilla avanza con las manos hasta la mitad de la cancha, con el cuerpo recto. En la mitad cambian roles y siguen hasta la otra banda. Sin apuro: gana la pareja que llega sin que la cadera se caiga.",
        dose: { r: "2 anchos de cancha (uno cada uno)", s: "2 a 3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "Medio ancho cada uno, tomado de las rodillas", s: "2", rec: "45 s", i: "Baja a moderada", n: "Si la cadera cae, se toma más cerca del cuerpo." },
            { a: "U13 U15", r: "Un ancho cada uno, tomado de los tobillos", s: "3", rec: "45 s", i: "Moderada", n: "Agregar 3 flexiones en la mitad." }
        ],
        technique: ["Cuerpo recto, abdomen apretado", "Manos debajo de los hombros", "El que sostiene camina al ritmo del compañero"],
        errors: ["Cadera hundida", "Empujar al compañero para ir más rápido", "Pasos de manos muy largos"],
        corrections: ["Tomar de las rodillas en vez de los tobillos", "El que sostiene sigue, no empuja", "Pasitos cortos con las manos"],
        variants: ["Hacia atrás", "Con flexiones cada 3 pasos"],
        progressions: ["Tomado de los tobillos", "Más distancia"],
        regressions: ["Tomado de la cadera", "Plancha quieta en lugar de avanzar"],
        noBoard: "Recorrido recto de banda a banda."
    });

    add({
        id: "pff-oso-desplazamientos",
        name: "Caminata de oso en todas las direcciones",
        short: "Fuerza de hombros y zona media en cuadrupedia",
        subs: ["tren-superior", "core", "general"],
        caps: ["fuerza", "coordinacion", "estabilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "Cuatro conos chicos por grupo, formando un cuadrado de 4 m",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 4, max: 24, minutes: [4, 6],
        players: "Grupos de 4 a 6, cada uno en un cuadrado",
        space: "Cuadrados de 4 × 4 m",
        objective: "Fortalecer hombros, brazos y zona media desplazándose en cuatro apoyos con las rodillas cerca del piso, coordinando brazos y piernas.",
        organization: "Cada grupo en un cuadrado de conos, jugadores en un vértice, en posición de oso: manos y pies en el piso, rodillas flexionadas a un puño del suelo.",
        development: "Recorrer el cuadrado en posición de oso: adelante en el primer lado, lateral en el segundo, hacia atrás en el tercero y lateral hacia el otro lado en el cuarto. Las rodillas no tocan el piso y la espalda queda plana como una mesa. Sale el siguiente cuando el anterior llegó al primer cono.",
        dose: { r: "2 vueltas al cuadrado", s: "2", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", r: "1 vuelta", s: "2", rec: "60 s", i: "Baja a moderada", n: "Juego: «el oso no hace ruido»." },
            { a: "U13 U15", r: "2 vueltas", s: "2", rec: "60 s", i: "Moderada" },
            { a: "U17 Mayores", r: "2 vueltas con 5 s de oso quieto en cada cono", s: "3", rec: "60 s", i: "Moderada a alta" }
        ],
        technique: ["Espalda plana: se podría apoyar un vaso", "Rodillas a un puño del piso", "Mano y pie contrarios se mueven juntos"],
        errors: ["Cola muy arriba", "Rodillas que tocan el piso", "Pasos largos que hacen balancear la cadera"],
        corrections: ["Pasos cortos", "Bajar la cadera a la altura de los hombros", "Apoyar una pelota de tenis en la espalda"],
        variants: ["Con una pelota de tenis en la espalda que no puede caerse", "Oso en parejas: espejo del compañero"],
        progressions: ["Pausas en cada cono", "Lados más largos"],
        regressions: ["Gateo con rodillas apoyadas", "Solo hacia adelante"],
        board: {
            id: "pff-oso",
            title: "Caminata de oso",
            intro: "Cuadrado de 4 × 4 m con un cono en cada vértice.",
            spec: S({ o1: O("1", 10, 5.5), o2: O("2", 11, 5.5), o3: O("3", 12, 5.5) }, [
                { name: "Organización", note: "Fila en el primer cono, todos en posición de oso." },
                { name: "Adelante", note: "Primer lado: oso hacia adelante.", strokes: [["move", "o1", [6, 5.5]]] },
                { name: "Lateral", note: "Segundo lado: oso lateral, sin girar el cuerpo.", strokes: [["move", "o1", [6, 9.5]]] },
                { name: "Hacia atrás", note: "Tercer lado: oso hacia atrás.", strokes: [["move", "o1", [10, 9.5]]] },
                { name: "Lateral y sale el siguiente", note: "Cuarto lado lateral para cerrar el cuadrado; cuando llega al primer cono sale el siguiente.", strokes: [["move", "o1", [10, 6.3]], ["move", "o2", [6, 5.5]]] }
            ], { cones: [[10, 5.5], [6, 5.5], [6, 9.5], [10, 9.5]] })
        }
    });

    /* ---------- Zona media (core) ---------- */

    add({
        id: "pff-plancha-frontal",
        video: "pf-video-plancha",
        name: "Plancha frontal con progresiones",
        short: "Zona media firme: la base de todo",
        subs: ["core", "isometrica"],
        caps: ["estabilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer la zona media para que el tronco transmita fuerza entre piernas y brazos y resista el contacto.",
        organization: "Jugadores boca abajo, apoyados en antebrazos y puntas de pie.",
        development: "Codos debajo de los hombros, cuerpo recto de la cabeza a los talones, abdomen y glúteos apretados. Sostener el tiempo indicado. Niveles: 1) con rodillas apoyadas; 2) plancha completa; 3) plancha levantando un pie 3 segundos y alternando; 4) plancha levantando brazo y pierna contrarios.",
        dose: { t: "20 a 40 s", s: "3", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "15 a 20 s, niveles 1 o 2", s: "2", rec: "30 s", i: "Baja", n: "Juego: «el puente»: un compañero pasa gateando por debajo." },
            { a: "U13 U15", t: "25 a 30 s, nivel 2 o 3", s: "3", rec: "30 s", i: "Moderada" },
            { a: "U17 Mayores", t: "40 s, nivel 3 o 4", s: "3", rec: "30 s", i: "Moderada a alta" }
        ],
        technique: ["Línea recta de la cabeza a los talones", "Codos debajo de los hombros", "Respirar normalmente", "Ombligo hacia adentro, glúteos apretados"],
        errors: ["Cadera hundida (duele la espalda baja)", "Cadera muy arriba", "Cabeza colgando", "Aguantar la respiración"],
        corrections: ["Pasar a la versión con rodillas", "Un compañero apoya una pelota de tenis en la espalda baja: no tiene que caer", "Mirar el piso entre las manos", "Hablar o contar durante la plancha"],
        variants: ["Plancha con brazos estirados", "Plancha con desplazamiento lateral de manos y pies"],
        progressions: ["Levantar un pie o un brazo", "Toques de hombro (ver ficha)"],
        regressions: ["Con rodillas", "Contra la pared, inclinado"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-plancha-lateral",
        video: "pf-video-plancha-lateral",
        name: "Plancha lateral",
        short: "Estabilidad lateral del tronco y la cadera",
        subs: ["core", "isometrica"],
        caps: ["estabilidad", "fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer los músculos laterales del tronco y de la cadera, que estabilizan en los desplazamientos laterales y en el contacto de costado.",
        organization: "Jugadores acostados de costado, apoyados sobre el antebrazo.",
        development: "Codo debajo del hombro, elevar la cadera hasta formar una línea recta y sostener. Después el otro lado. Niveles: 1) con las rodillas flexionadas y apoyadas; 2) con las piernas estiradas y pies uno sobre otro; 3) levantando la pierna de arriba.",
        dose: { t: "20 a 30 s por lado", s: "2 a 3", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "15 s por lado, rodillas apoyadas", s: "2", rec: "30 s", i: "Baja" },
            { a: "U15 U17", t: "25 s por lado, piernas estiradas", s: "3", rec: "30 s", i: "Moderada" },
            { a: "Mayores", t: "30 s por lado, pierna de arriba levantada", s: "3", rec: "30 s", i: "Moderada a alta" }
        ],
        technique: ["Codo debajo del hombro", "Cadera arriba y adelante, en línea", "Hombro de abajo lejos de la oreja"],
        errors: ["Cadera que cae", "Cadera que se va hacia atrás", "Hombro hundido"],
        corrections: ["«Empujá el piso con el codo»", "Apoyarse con la espalda contra una pared para sentir la línea", "Pasar a rodillas apoyadas"],
        variants: ["Con elevaciones de cadera", "Con rotación: pasar el brazo libre por debajo del cuerpo"],
        progressions: ["Pierna de arriba levantada", "Copenhague con el compañero"],
        regressions: ["Rodillas apoyadas", "Menos tiempo"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-plancha-toques",
        name: "Plancha alta con toques de hombro",
        short: "Que el tronco no rote mientras las manos se mueven",
        subs: ["core", "tren-superior", "dinamica"],
        caps: ["estabilidad", "fuerza", "coordinacion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Entrenar a la zona media a resistir la rotación: la cadera queda quieta mientras una mano se levanta.",
        organization: "Jugadores en plancha alta (brazos estirados), pies un poco separados.",
        development: "Levantar la mano derecha y tocar el hombro izquierdo, apoyar; luego la izquierda al hombro derecho. Lento y alternado, sin que la cadera se balancee de un lado al otro.",
        dose: { r: "10 a 16 toques", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "8 toques, pies bien separados", s: "2", rec: "45 s", i: "Baja a moderada", n: "Se puede hacer con rodillas apoyadas." },
            { a: "U15 U17", r: "12 toques", s: "3", rec: "45 s", i: "Moderada" },
            { a: "Mayores", r: "16 toques, pies juntos", s: "3", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Cadera quieta", "Manos debajo de los hombros", "Toque lento"],
        errors: ["Balancear la cadera", "Toques rápidos", "Cadera hundida"],
        corrections: ["Pelota de tenis en la espalda baja que no tiene que caer", "Separar más los pies", "Contar dos segundos por toque"],
        variants: ["Toque de rodilla contraria", "En parejas: chocar la mano del compañero enfrentado"],
        progressions: ["Pies juntos", "Choque de manos con el compañero"],
        regressions: ["Con rodillas", "Pies muy separados"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-canoa",
        name: "La canoa (posición hueca)",
        short: "Fuerza isométrica de la pared abdominal",
        subs: ["core", "isometrica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer la parte de adelante de la zona media manteniendo la espalda baja pegada al piso, la posición que protege la columna en saltos y contactos.",
        organization: "Jugadores boca arriba.",
        development: "Pegar la espalda baja al piso, despegar los hombros y las piernas unos centímetros y estirar los brazos hacia los pies (nivel 1) o por encima de la cabeza (nivel 2). Sostener sin que la espalda baja se despegue. Si se despega, flexionar las rodillas.",
        dose: { t: "15 a 30 s", s: "3", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "10 a 15 s, rodillas flexionadas", s: "2", rec: "30 s", i: "Baja" },
            { a: "U15 U17", t: "20 s, nivel 1", s: "3", rec: "30 s", i: "Moderada" },
            { a: "Mayores", t: "30 s, nivel 2", s: "3", rec: "30 s", i: "Moderada a alta", n: "Agregar balanceo suave al final." }
        ],
        technique: ["Espalda baja pegada al piso todo el tiempo", "Mentón levemente hacia el pecho", "Respirar con normalidad"],
        errors: ["Espalda baja que se arquea", "Tirar del cuello", "Piernas muy abajo"],
        corrections: ["Poner la mano debajo de la espalda baja: no tiene que pasar", "Mirada al techo, mentón cerca", "Subir las piernas o flexionar las rodillas"],
        variants: ["Bicho muerto (ver Activación) como versión dinámica", "Canoa boca abajo (superman) para la espalda"],
        progressions: ["Brazos sobre la cabeza", "Balanceo"],
        regressions: ["Rodillas flexionadas a 90°", "Solo los hombros despegados"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-antirotacion-pareja",
        name: "Resistir la rotación: empujes del compañero",
        short: "Zona media anti-rotación de pie, como en el juego",
        subs: ["core", "isometrica"],
        caps: ["estabilidad", "fuerza"], mode: "parejas", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Fortalecer la zona media de pie, resistiendo fuerzas que quieren hacer girar el tronco, como cuando un rival empuja al protegerse la pelota.",
        organization: "El que trabaja en posición atlética, brazos estirados al frente y manos juntas. El compañero a su costado.",
        development: "El compañero empuja las manos del que trabaja hacia un costado con presión progresiva durante 5 segundos; el que trabaja resiste sin dejar que los brazos ni el tronco giren. Pausa y otro empuje. Diez segundos de cada lado, y después se cambia de rol.",
        dose: { t: "5 empujes de 5 s por lado", s: "2", rec: "Cambio de rol", i: "Moderada" },
        loads: [
            { a: "U13 U15", t: "4 empujes de 4 s por lado", s: "2", rec: "Cambio de rol", i: "Baja a moderada", n: "Presión suave y progresiva." },
            { a: "U17 Mayores", t: "5 empujes de 5 s por lado, empujes sin aviso", s: "3", rec: "Cambio de rol", i: "Moderada a alta" }
        ],
        technique: ["Brazos estirados y firmes", "Cadera y hombros mirando al frente", "Rodillas flexionadas, base ancha"],
        errors: ["Dejar girar el tronco", "Doblar los codos", "Empujes bruscos del compañero"],
        corrections: ["«Ombligo al frente»", "Bloquear codos y apretar abdomen", "El compañero cuenta en voz alta y sube la presión de a poco"],
        variants: ["En posición de rodillas", "Sosteniendo una pelota de básquet con los brazos estirados"],
        progressions: ["Sobre un pie", "Empujes sin aviso desde distintos ángulos"],
        regressions: ["Brazos cerca del pecho (palanca corta)", "Presión suave"],
        noBoard: "Ejercicio en parejas en el lugar."
    });

    add({
        id: "pff-escaladores",
        name: "Escaladores",
        short: "Zona media en movimiento con ritmo",
        subs: ["core", "dinamica"],
        caps: ["fuerza", "resistencia", "coordinacion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer la zona media y los hombros mientras las piernas se mueven, sumando un componente de resistencia.",
        organization: "Jugadores en plancha alta.",
        development: "Llevar una rodilla hacia el pecho y volverla; luego la otra, en forma alternada. Primero lento y controlado; cuando la cadera se mantiene baja y quieta, se aumenta el ritmo.",
        dose: { t: "20 a 30 s", s: "3", rec: "30 s", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", t: "15 s lento", s: "2", rec: "30 s", i: "Moderada", n: "Contar 1-2 en voz alta, ritmo parejo." },
            { a: "U15 U17", t: "20 s", s: "3", rec: "30 s", i: "Moderada a alta" },
            { a: "Mayores", t: "30 s con 10 s finales rápidos", s: "3", rec: "30 s", i: "Alta" }
        ],
        technique: ["Cadera a la altura de los hombros", "Manos debajo de los hombros", "Rodilla hacia el pecho, sin rebotar la cadera"],
        errors: ["Cadera muy arriba", "Pasos cortos sin llevar la rodilla", "Hombros por detrás de las manos"],
        corrections: ["Bajar la cadera", "«Rodilla al codo»", "Hombros encima de las manos"],
        variants: ["Rodilla al codo contrario (cruzado)", "Con las manos sobre la línea de la cancha"],
        progressions: ["Más ritmo", "Cruzados"],
        regressions: ["Lento, pausa en cada rodilla", "Manos en la pared"],
        noBoard: "Ejercicio en el lugar."
    });

    /* ---------- Explosiva y potencia ---------- */

    add({
        id: "pff-salto-vertical",
        name: "Salto vertical con aterrizaje controlado",
        short: "Potencia de piernas con técnica de caída",
        subs: ["explosiva", "tren-inferior"],
        caps: ["potencia", "fuerza"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Desarrollar la potencia del salto (bajar rápido y subir explosivo) aterrizando siempre en forma segura.",
        organization: "Jugadores dispersos, pies a la distancia de la cadera.",
        development: "Bajar rápido a un cuarto de sentadilla con los brazos atrás y saltar lo más alto posible llevando los brazos arriba. Aterrizar congelado (como en «Aterrizaje congelado») y pararse. Cada salto es independiente: pausa de 3 a 5 segundos entre uno y otro.",
        dose: { r: "5 a 6", s: "3", rec: "90 s", i: "Alta" },
        loads: [
            { a: "U11 U13", r: "4 saltos, foco en la caída", s: "2", rec: "60 s", i: "Moderada", n: "Si el aterrizaje no es silencioso, saltar más bajo." },
            { a: "U15 U17", r: "5 saltos", s: "3", rec: "90 s", i: "Alta" },
            { a: "Mayores", r: "6 saltos tocando la tabla o la red", s: "3", rec: "90 s", i: "Alta", n: "Cada salto a máxima intención." }
        ],
        technique: ["Bajada rápida y corta", "Brazos atrás y luego arriba con fuerza", "Extender tobillos, rodillas y cadera juntos", "Aterrizaje silencioso con rodillas alineadas"],
        errors: ["Bajar demasiado y lento", "Brazos sin coordinación", "Aterrizar con piernas rectas o rodillas hacia adentro"],
        corrections: ["«Bajá rápido como un resorte»", "Practicar el balanceo de brazos solo", "Volver a «Aterrizaje congelado»"],
        variants: ["Salto a un pie (despegue a uno, aterrizaje a dos)", "Salto con media vuelta"],
        progressions: ["Tocar un objetivo alto (tabla, red)", "Salto con un paso de impulso"],
        regressions: ["Sentadilla con subida rápida en puntas de pie, sin despegar", "Saltos bajos"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-salto-largo",
        name: "Salto en largo a pies juntos",
        short: "Potencia horizontal para arrancar y atacar",
        subs: ["explosiva", "tren-inferior"],
        caps: ["potencia", "fuerza", "estabilidad"], mode: "parejas", equip: ["tortugas"],
        materialsText: "Un cono tortuga por pareja para marcar la marca de cada salto",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [5, 6],
        players: "En parejas",
        space: "A lo ancho de la cancha",
        objective: "Desarrollar la potencia horizontal de las piernas, la que se usa para arrancar y para el primer paso.",
        organization: "Parejas detrás de la línea lateral. Uno salta y el otro marca con la tortuga dónde cayó.",
        development: "Desde la línea, con los pies juntos, balanceo de brazos y salto lo más lejos posible, cayendo congelado. El compañero marca la caída con la tortuga. Se intenta superar la marca en cada salto. Cambian de rol después de cada salto, así se descansa entre intentos.",
        dose: { r: "5 saltos", s: "2", rec: "Cambio de rol", i: "Alta" },
        loads: [
            { a: "U11 U13", r: "4 saltos", s: "2", rec: "Cambio de rol", i: "Moderada", n: "Vale solo si la caída es congelada y sin manos." },
            { a: "U15 U17", r: "5 saltos", s: "2", rec: "Cambio de rol", i: "Alta" },
            { a: "Mayores", r: "3 saltos encadenados (triple) a pies juntos", s: "3", rec: "Cambio de rol", i: "Alta", n: "Solo con buena caída en el salto simple." }
        ],
        technique: ["Brazos atrás y luego adelante con fuerza", "Despegue con los dos pies a la vez", "Caída con rodillas flexionadas y alineadas", "Tronco adelante al caer, sin sentarse hacia atrás"],
        errors: ["Caer hacia atrás y apoyar las manos", "Despegar con un pie antes que el otro", "Rodillas hacia adentro al caer"],
        corrections: ["El salto vale solo si la caída es estable", "Pies juntos, como pegados", "«Rodillas afuera» al caer"],
        variants: ["Salto lateral en largo", "Salto en largo con caída en un pie"],
        progressions: ["Saltos encadenados (2 o 3)", "Salto y sprint de 5 m"],
        regressions: ["Saltos cortos con caída congelada", "Un pie adelante del otro (paso y salto)"],
        noBoard: "Saltos en línea recta desde la línea lateral."
    });

    add({
        id: "pff-patinador",
        video: "pf-video-saltos-laterales",
        name: "Saltos de patinador",
        short: "Potencia lateral sobre una pierna",
        subs: ["explosiva", "unilateral", "tren-inferior"],
        caps: ["potencia", "estabilidad", "agilidad"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 5],
        players: "Todo el grupo",
        space: "3 m de ancho por jugador",
        objective: "Desarrollar la potencia lateral de una pierna y la estabilidad al caer de costado, propias de los desplazamientos defensivos y las salidas laterales.",
        organization: "Jugadores dispersos, cada uno al lado de una línea de la cancha.",
        development: "Sobre la pierna derecha, saltar lateralmente hacia la izquierda y caer sobre la pierna izquierda, sosteniendo 2 segundos. Volver saltando hacia la derecha. Cuando la caída es estable, se acorta la pausa y se busca más distancia.",
        dose: { r: "6 a 8 por lado", s: "3", rec: "60 s", i: "Moderada a alta" },
        loads: [
            { a: "U13", r: "5 por lado con pausa de 2 s", s: "2", rec: "60 s", i: "Moderada" },
            { a: "U15 U17", r: "6 por lado, pausa de 1 s", s: "3", rec: "60 s", i: "Moderada a alta" },
            { a: "Mayores", r: "8 por lado, saltos encadenados", s: "3", rec: "60 s", i: "Alta" }
        ],
        technique: ["Empujar hacia el costado con toda la pierna", "Caer con la rodilla alineada y la cadera atrás", "Pierna libre detrás de la de apoyo", "Tronco firme"],
        errors: ["Rodilla que cae hacia adentro al aterrizar", "Distancia demasiado larga sin control", "Tronco que se inclina mucho"],
        corrections: ["Acortar la distancia", "Pausa de 2 segundos para controlar", "«Nariz encima de la rodilla»"],
        variants: ["Saltando sobre la línea", "Con un paso de carrera al final del último salto"],
        progressions: ["Sin pausa", "Más distancia"],
        regressions: ["Paso lateral grande con freno en un pie", "Saltos cortos"],
        noBoard: "Ejercicio en el lugar, de lado a lado de una línea."
    });

    add({
        id: "pff-vallas-rebote",
        name: "Saltos de vallas con rebote corto",
        short: "Pliometría con las dos vallas",
        subs: ["explosiva", "tren-inferior"],
        caps: ["potencia", "coordinacion"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas, una detrás de la otra a 1 m",
        ages: "U15 U17 Mayores", level: "Avanzado", min: 2, max: 16, minutes: [5, 6],
        players: "Una o dos filas",
        space: "Un carril de 8 m",
        objective: "Desarrollar la capacidad de saltar rápido después de caer (rebote corto), clave para el segundo salto del rebote.",
        organization: "Las dos vallas en línea, separadas 1 m. La fila detrás de la primera valla.",
        development: "Salto a pies juntos sobre la primera valla y, apenas los pies tocan el piso, salto sobre la segunda, con el menor tiempo de contacto posible. Aterrizaje final congelado. Se vuelve caminando. Pocas repeticiones con descanso completo: lo que importa es la calidad.",
        dose: { r: "5 pasadas", s: "2", rec: "El regreso caminando (60 s)", i: "Alta" },
        loads: [
            { a: "U15", r: "4 pasadas, vallas bajas y con pausa entre vallas", s: "2", rec: "60 s", i: "Moderada a alta", n: "Primero dominar «Pasar la valla y caer estable»." },
            { a: "U17", r: "5 pasadas, rebote corto", s: "2", rec: "60 s", i: "Alta" },
            { a: "Mayores", r: "6 pasadas, vallas más altas", s: "2 a 3", rec: "75 s", i: "Alta", n: "No hacerlo con fatiga ni el día antes de un partido." }
        ],
        technique: ["Contacto corto entre vallas, sobre la parte delantera del pie", "Rodillas arriba al pasar", "Brazos que acompañan el impulso", "Aterrizaje final estable"],
        errors: ["Contacto largo y hundido entre vallas", "Caer con talones", "Rodillas hacia adentro", "Hacerlo cansado"],
        corrections: ["«El piso quema»", "Bajar la altura de las vallas", "Pausa entre vallas hasta corregir", "Pocas pasadas y buen descanso"],
        variants: ["Saltos laterales sobre las vallas", "Valla y salto vertical final"],
        progressions: ["Vallas más altas", "Salto final con giro"],
        regressions: ["Pausa entre vallas", "Saltar líneas en lugar de vallas"],
        safety: "Solo con el aterrizaje ya aprendido. Pocas repeticiones y descanso completo; suspender ante dolor de rodilla o tendón.",
        board: {
            id: "pff-vallas-rebote",
            title: "Saltos de vallas con rebote corto",
            intro: "Dos vallas en línea a 1 m, fila detrás.",
            spec: S({ o1: O("1", 11, 7.5), o2: O("2", 12, 7.5), o3: O("3", 13, 7.5) }, [
                { name: "Organización", note: "Vallas en línea a 1 m una de otra." },
                { name: "Primer salto", note: "Salto a pies juntos sobre la primera valla.", strokes: [["move", "o1", [8.5, 7.5]]] },
                { name: "Rebote y segundo salto", note: "Contacto corto y salto sobre la segunda valla; aterrizaje congelado.", strokes: [["move", "o1", [6.6, 7.5]]] },
                { name: "Regreso", note: "Vuelve caminando por el costado; sale el siguiente.", strokes: [["move", "o1", [12, 9.5]], ["move", "o2", [10.5, 7.5]]] }
            ], { gear: [G.hurdle(9.5, 7.5, "y"), G.hurdle(7.5, 7.5, "y")] })
        }
    });

    /* ---------- Fuerza general ---------- */

    add({
        id: "pff-empuje-pareja",
        name: "Empuje de hombros en parejas",
        short: "Fuerza general de piernas con oposición",
        subs: ["general", "tren-inferior", "isometrica"],
        caps: ["fuerza", "estabilidad"], mode: "parejas", equip: ["conos"],
        materialsText: "Dos conos chicos por pareja para marcar la zona",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 30, minutes: [4, 5],
        players: "En parejas de peso y estatura parecidos",
        space: "Zona de 3 m por pareja, entre dos conos",
        objective: "Desarrollar la fuerza de piernas y la postura baja con un compañero que opone resistencia: la base de la lucha por la posición.",
        organization: "Parejas enfrentadas en el centro de una zona marcada por dos conos, apoyando el hombro derecho contra el hombro derecho del compañero, en posición baja.",
        development: "A la señal, cada uno empuja para llevar al compañero hasta su cono, con pasos cortos y la cadera baja, durante 8 segundos. Gana el que avanza. Se cambia el hombro y se repite. Siempre empujando con el hombro, sin agarrar.",
        dose: { t: "8 s", s: "6 (3 por hombro)", rec: "30 s", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", t: "6 s, empujando con las manos en los hombros", s: "4", rec: "30 s", i: "Moderada", n: "Parejas muy parejas; se cambia de pareja seguido." },
            { a: "U15 U17", t: "8 s, hombro con hombro", s: "6", rec: "30 s", i: "Moderada a alta" },
            { a: "Mayores", t: "10 s, hombro con hombro", s: "6", rec: "30 s", i: "Alta" }
        ],
        technique: ["Cadera más baja que la del compañero", "Pasos cortos y rápidos", "Espalda recta, cabeza al costado del compañero", "Empujar con todo el cuerpo"],
        errors: ["Cabeza adelante, chocando de frente", "Piernas rectas", "Agarrar la remera"],
        corrections: ["Cabeza siempre al costado", "«Más bajo gana»", "Brazos cruzados sobre el pecho"],
        variants: ["Espalda con espalda", "Empujar las manos del compañero con los brazos estirados"],
        progressions: ["Más tiempo", "Uno resiste en un lugar y el otro empuja"],
        regressions: ["Manos en los hombros del compañero", "Menos tiempo"],
        safety: "Parejas de peso parecido. Nunca empujar con la cabeza.",
        noBoard: "Ejercicio en parejas en un espacio reducido."
    });

    add({
        id: "pff-circuito-peso-corporal",
        name: "Circuito de fuerza con el peso del cuerpo",
        short: "Seis estaciones de fuerza general",
        subs: ["general", "tren-inferior", "tren-superior", "core"],
        caps: ["fuerza", "resistencia", "estabilidad"], mode: "grupal", equip: ["conos"],
        materialsText: "Conos chicos para marcar las seis estaciones",
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 6, max: 30, minutes: [12, 18],
        players: "Seis grupos de 1 a 5 jugadores",
        space: "Media cancha con seis estaciones marcadas con conos",
        objective: "Trabajar la fuerza de todo el cuerpo en un solo bloque, alternando piernas, brazos y zona media para que cada grupo muscular descanse mientras trabaja otro.",
        organization: "Seis estaciones: 1) sentadillas; 2) flexiones; 3) estocadas hacia atrás; 4) plancha frontal; 5) puente de glúteos; 6) plancha lateral. Un grupo por estación.",
        development: "Trabajo de 30 a 40 segundos en cada estación y 20 segundos para pasar a la siguiente, en orden de número. La calidad manda: si la técnica se pierde, se pasa a la versión más fácil de la estación. Al terminar las seis, 2 minutos de pausa y, según la edad, otra vuelta.",
        dose: { t: "40 s por estación", s: "2 vueltas", rec: "20 s entre estaciones y 2 min entre vueltas", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", t: "30 s por estación", s: "1 vuelta", rec: "30 s entre estaciones", i: "Moderada", n: "Versiones fáciles: flexiones en la pared, estocadas cortas. Se cuenta la calidad, no la cantidad." },
            { a: "U15 U17", t: "40 s por estación", s: "2 vueltas", rec: "20 s y 2 min", i: "Moderada a alta" },
            { a: "Mayores", t: "45 s por estación", s: "2 a 3 vueltas", rec: "15 s y 2 min", i: "Alta" }
        ],
        technique: ["Mismas claves técnicas de cada ejercicio por separado", "Respirar durante el esfuerzo", "Calidad antes que cantidad"],
        errors: ["Hacer rápido y mal para sumar repeticiones", "Rotaciones desordenadas", "Repetir siempre la versión más fácil sin intentar la siguiente"],
        corrections: ["Contar solo repeticiones bien hechas", "Silbato para trabajar y para rotar", "Anotar el nivel de cada jugador y subirlo de a poco"],
        variants: ["Circuito en parejas: uno trabaja, el otro cuenta y corrige", "Cambiar estaciones por tracciones en parejas o carretilla"],
        progressions: ["Más tiempo por estación", "Versiones más difíciles", "Tercera vuelta"],
        regressions: ["Cuatro estaciones", "Más pausa entre estaciones"],
        board: {
            id: "pff-circuito",
            title: "Circuito de fuerza",
            intro: "Seis estaciones en media cancha, un grupo en cada una.",
            spec: S({ o1: O("1", 4, 3), o2: O("2", 4, 7.5), o3: O("3", 4, 12), o4: O("4", 10, 12), o5: O("5", 10, 7.5), o6: O("6", 10, 3) }, [
                { name: "Estaciones", note: "1 sentadillas, 2 flexiones, 3 estocadas, 4 plancha frontal, 5 puente de glúteos, 6 plancha lateral." },
                { name: "Trabajo", note: "40 segundos de trabajo en cada estación." },
                { name: "Rotación", note: "20 segundos para pasar a la estación siguiente: 1 → 2 → 3 → 4 → 5 → 6 → 1.", strokes: [["move", "o1", [4, 6.5]], ["move", "o2", [4, 11]], ["move", "o3", [9, 12]], ["move", "o4", [10, 8.5]], ["move", "o5", [10, 4]], ["move", "o6", [5, 3]]] }
            ], { cones: [[4.8, 3], [4.8, 7.5], [4.8, 12], [10.8, 12], [10.8, 7.5], [10.8, 3]] })
        }
    });

    add({
        id: "pff-lucha-pelota-tenis",
        name: "Robar la pelota de tenis en plancha",
        short: "Fuerza de zona media en forma de juego",
        subs: ["core", "general", "isometrica"],
        caps: ["estabilidad", "fuerza", "reaccion"], mode: "parejas", equip: ["pelotas"],
        materialsText: "Una pelota de tenis por pareja",
        ages: "U9 U11 U13 U15 U17", level: "Inicial", min: 2, max: 30, minutes: [3, 5],
        players: "En parejas",
        space: "2 m² por pareja",
        objective: "Sostener la plancha con una sola mano de apoyo mientras se juega, para que el trabajo de zona media sea entretenido en las categorías formativas.",
        organization: "Parejas enfrentadas en plancha (con rodillas o completa), cabeza con cabeza a un metro. Una pelota de tenis en el piso entre los dos.",
        development: "A la señal, cada uno trata de robar la pelota con una mano y llevarla a su lado, sin apoyar las rodillas (o sin despegar las rodillas, en la versión fácil). El que la tiene la protege moviéndola con la mano. Rondas de 20 segundos; gana el que termina con la pelota.",
        dose: { t: "20 s", s: "4 a 6", rec: "20 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "15 s, plancha con rodillas", s: "4", rec: "20 s", i: "Baja a moderada" },
            { a: "U13 U15", t: "20 s, plancha completa", s: "5", rec: "20 s", i: "Moderada" },
            { a: "U17", t: "25 s, plancha completa con pies juntos", s: "6", rec: "20 s", i: "Moderada a alta" }
        ],
        technique: ["Cadera quieta al levantar la mano", "Mano de apoyo debajo del hombro", "Abdomen firme"],
        errors: ["Cadera muy arriba para tener equilibrio", "Apoyar las rodillas", "Tirarse encima de la pelota"],
        corrections: ["Pies más separados", "Si apoya rodillas, pierde la pelota", "Movimientos cortos y rápidos de la mano"],
        variants: ["Con dos pelotas", "En plancha lateral, robando con la mano de arriba"],
        progressions: ["Pies juntos", "Rondas más largas"],
        regressions: ["Con rodillas", "Pasarse la pelota en lugar de robarla"],
        noBoard: "Juego en parejas en el lugar."
    });

    /* ---------- Ampliación (2026-12-17) ---------- */

    add({
        id: "pff-puente-una-pierna",
        name: "Puente de glúteos a una pierna",
        short: "Glúteo fuerte para saltar, frenar y proteger la rodilla",
        subs: ["tren-inferior", "unilateral", "dinamica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer el glúteo mayor de cada pierna por separado y aprender a mantener la pelvis nivelada, base de los saltos y los frenos en un pie.",
        secondary: ["Control de la pelvis", "Fuerza de isquiotibiales"],
        organization: "Boca arriba, rodillas flexionadas y pies apoyados cerca de la cola. Brazos al costado del cuerpo.",
        development: "Levantar una pierna con la rodilla flexionada. Empujar el piso con el talón de la pierna de apoyo y subir la cadera hasta formar una línea recta de hombros a rodilla. Sostener 2 segundos arriba sin que la cadera se incline hacia el lado de la pierna levantada y bajar en 3 segundos. Completar un lado y cambiar.",
        dose: { r: "8 a 10 por pierna", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "6 por pierna", s: "2", rec: "45 s", i: "Baja a moderada", n: "Si la cadera se inclina, volver al puente a dos piernas con marcha." },
            { a: "U15", r: "8 por pierna", s: "3", rec: "45 s", i: "Moderada" },
            { a: "U17 Mayores", r: "10 por pierna con 3 s arriba", s: "3", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Empujar con el talón", "Cadera nivelada arriba", "Costillas abajo, sin arquear la espalda", "Bajada lenta"],
        errors: ["Arquear la zona lumbar para subir más", "Cadera que se cae hacia un costado", "Empujar con la punta del pie"],
        corrections: ["Subir solo hasta la línea hombro–rodilla", "Manos en la cadera para sentir que está nivelada", "Levantar las puntas de los pies"],
        variants: ["Con el pie de apoyo sobre un cono tortuga", "Con pausa abajo sin apoyar la cola"],
        progressions: ["Pausa de 3 s arriba", "Pie de apoyo más lejos de la cola"],
        regressions: ["Puente a dos piernas", "Puente con marcha alternada"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pff-caminata-puente",
        name: "Caminata de puente para isquiotibiales",
        short: "Fuerza de la parte de atrás del muslo sin materiales",
        subs: ["tren-inferior", "dinamica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 5],
        players: "Todo el grupo",
        space: "2 m de largo por jugador",
        objective: "Fortalecer los isquiotibiales, muy exigidos al acelerar y frenar, con un ejercicio progresivo y sin compañero, como paso previo al curl nórdico.",
        organization: "Boca arriba en posición de puente (cadera arriba, pies apoyados cerca de la cola).",
        development: "Con la cadera arriba, alejar los pies del cuerpo con pasitos cortos de talón (4 pasos), hasta que las piernas queden casi estiradas, sin dejar caer la cadera. Después volver con 4 pasitos hasta la posición inicial. Esa ida y vuelta es una repetición. Bajar la cadera al terminar la serie.",
        dose: { r: "5 idas y vueltas", s: "3", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U13 U15", r: "4 idas y vueltas, recorrido corto", s: "2", rec: "60 s", i: "Moderada", n: "Alejar los pies solo hasta donde la cadera se mantiene arriba." },
            { a: "U17 Mayores", r: "6 idas y vueltas", s: "3", rec: "60 s", i: "Moderada a alta" }
        ],
        technique: ["Cadera arriba todo el tiempo", "Pasitos cortos apoyando el talón", "Espalda sin arquear"],
        errors: ["Dejar caer la cadera al alejar los pies", "Pasos largos", "Arquear la zona lumbar"],
        corrections: ["Menos recorrido", "«Pasitos de hormiga»", "Costillas abajo"],
        variants: ["Con los brazos cruzados en el pecho", "Alejando un solo pie y volviendo"],
        progressions: ["Más pasos hacia afuera", "Brazos cruzados"],
        regressions: ["Puente a dos piernas con pausa", "Recorrido de 2 pasos"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pff-ytw",
        name: "Y, T y W boca abajo",
        short: "Espalda alta y hombros sanos para tirar y rebotear",
        subs: ["tren-superior", "isometrica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer los músculos de la espalda alta y los que estabilizan los omóplatos, que equilibran el trabajo de pecho y hombros del tiro y el pase.",
        organization: "Boca abajo, frente apoyada en una toalla o sobre el dorso de las manos al inicio, piernas estiradas.",
        development: "Tres posiciones con los pulgares hacia arriba: Y (brazos estirados en diagonal por encima de la cabeza), T (brazos abiertos a los costados) y W (codos flexionados, manos a la altura de los hombros). En cada una, despegar los brazos del piso juntando los omóplatos y sostener 3 segundos; bajar y repetir. La cabeza sigue mirando al piso.",
        dose: { r: "5 de cada letra con 3 s arriba", s: "2", rec: "45 s", i: "Baja a moderada" },
        loads: [
            { a: "U9 U11", r: "3 de cada letra con 2 s arriba", s: "2", rec: "30 s", i: "Baja", n: "Como juego: «dibujar letras con el cuerpo»." },
            { a: "U13 U15", r: "5 de cada letra con 3 s arriba", s: "2", rec: "45 s", i: "Baja a moderada" },
            { a: "U17 Mayores", r: "6 de cada letra con 4 s arriba", s: "3", rec: "45 s", i: "Moderada" }
        ],
        technique: ["Juntar los omóplatos antes de subir los brazos", "Mirada al piso, cuello largo", "Pulgares hacia el techo"],
        errors: ["Levantar la cabeza y el pecho", "Subir los hombros hacia las orejas", "Hacerlo rápido con impulso"],
        corrections: ["Frente cerca del piso", "«Hombros lejos de las orejas»", "Contar los segundos arriba"],
        variants: ["Solo una letra por serie", "Alternando brazos"],
        progressions: ["Más tiempo arriba", "Sumar la letra I (brazos pegados al cuerpo)"],
        regressions: ["Menos tiempo arriba", "Solo T y W"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pff-bajada-piernas",
        name: "Bajada lenta de piernas boca arriba",
        short: "Zona media que controla la pelvis",
        subs: ["core", "dinamica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer la zona media para que la espalda baja no se arquee cuando las piernas se mueven, como al saltar o al estirarse por un rebote.",
        organization: "Boca arriba, piernas hacia el techo con las rodillas apenas flexionadas, brazos al costado y espalda baja apoyada.",
        development: "Bajar una pierna lentamente (3 segundos) hacia el piso sin tocarlo, mientras la otra queda arriba y la espalda baja sigue pegada al piso. Volver y cambiar de pierna. Cuando se domina con una pierna, bajar las dos juntas solo hasta donde la espalda no se despega.",
        dose: { r: "8 por pierna", s: "2 a 3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "6 por pierna, rodillas flexionadas", s: "2", rec: "45 s", i: "Baja a moderada", n: "Una mano debajo de la espalda baja para sentir que no se despega." },
            { a: "U15", r: "8 por pierna", s: "3", rec: "45 s", i: "Moderada" },
            { a: "U17 Mayores", r: "8 por pierna + 6 con las dos piernas", s: "3", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Espalda baja pegada al piso todo el tiempo", "Bajada lenta y controlada", "Exhalar al bajar la pierna"],
        errors: ["Arquear la espalda al bajar", "Dejar caer la pierna", "Trabar la respiración"],
        corrections: ["Bajar menos", "Contar 3 segundos", "Soltar el aire al bajar"],
        variants: ["Con los brazos estirados hacia el techo", "Tocando el piso con el talón y volviendo"],
        progressions: ["Dos piernas juntas", "Brazos estirados por detrás de la cabeza"],
        regressions: ["Rodillas flexionadas a 90°, tocando el piso con el talón", "Menos recorrido"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pff-aductores-isometricos",
        name: "Aductores isométricos: apretar entre las rodillas",
        short: "Fuerza de la cara interna del muslo para frenar y cambiar de dirección",
        subs: ["tren-inferior", "isometrica"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: ["pelotas"],
        materialsText: "Opcional: una pelota de tenis por jugador (también se hace con el puño)",
        ages: "U9 U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 4],
        players: "Todo el grupo",
        space: "2 m² por jugador",
        objective: "Fortalecer los aductores, muy exigidos en los desplazamientos laterales y cambios de dirección, con un ejercicio seguro para todas las edades.",
        organization: "Boca arriba, rodillas flexionadas y pies apoyados. Los puños (uno encima del otro) o una pelota de tenis entre las rodillas.",
        development: "Apretar los puños o la pelota con las rodillas, aumentando la fuerza de a poco durante 2 segundos, sostener 5 segundos y aflojar. Después, versión en puente: subir la cadera y apretar arriba.",
        dose: { t: "5 s por apretón", r: "6 apretones", s: "2", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U9 U11", t: "3 s por apretón", r: "5 apretones", s: "2", rec: "30 s", i: "Baja", n: "Sin la versión en puente." },
            { a: "U13 U15", t: "5 s", r: "6 apretones (3 en puente)", s: "2", rec: "30 s", i: "Moderada" },
            { a: "U17 Mayores", t: "8 s", r: "6 apretones en puente", s: "3", rec: "30 s", i: "Moderada", n: "Paso previo a la plancha Copenhague." }
        ],
        technique: ["Aumentar la fuerza de a poco", "Respirar durante el apretón", "Espalda apoyada"],
        errors: ["Apretar de golpe", "Trabar la respiración", "Arquear la espalda en la versión en puente"],
        corrections: ["Contar 2 segundos para llegar a la fuerza", "Hablar o contar en voz alta", "Costillas abajo"],
        variants: ["Sentado contra la pared", "De costado, en la posición de la plancha lateral"],
        progressions: ["Versión en puente", "Plancha Copenhague con el compañero"],
        regressions: ["Menos tiempo", "Apretón suave"],
        noBoard: "Ejercicio en el piso."
    });

    add({
        id: "pff-estocada-freno",
        name: "Estocada hacia adelante con freno",
        short: "Fuerza para frenar sobre la pierna de adelante",
        subs: ["tren-inferior", "unilateral", "dinamica"],
        caps: ["fuerza", "estabilidad", "equilibrio"], mode: "individual", equip: [],
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo",
        space: "2 m libres adelante de cada jugador",
        objective: "Fortalecer la pierna para frenar el cuerpo, como en las paradas y los cambios de dirección, con un ejercicio que se puede dosificar bien.",
        organization: "Jugadores dispersos, de pie, con espacio libre adelante.",
        development: "Paso largo hacia adelante y bajar frenando el cuerpo con la pierna de adelante, hasta que la rodilla de atrás quede cerca del piso. Pausa de 1 segundo y volver a la posición inicial empujando con la pierna de adelante en un solo movimiento. Alternar piernas.",
        dose: { r: "6 a 8 por pierna", s: "3", rec: "60 s", i: "Moderada" },
        loads: [
            { a: "U13 U15", r: "6 por pierna, paso medio", s: "2 a 3", rec: "60 s", i: "Moderada", n: "Primero la estocada hacia atrás, que es más fácil de controlar." },
            { a: "U17 Mayores", r: "8 por pierna, paso largo y rápido", s: "3", rec: "60 s", i: "Moderada a alta", n: "Llegada más rápida, freno igual de limpio." }
        ],
        technique: ["Rodilla de adelante sobre el pie, sin irse hacia adentro", "Tronco vertical o apenas inclinado", "Volver en un solo empujón"],
        errors: ["Rodilla que se va hacia adentro", "Golpear la rodilla de atrás contra el piso", "Dar varios pasitos para volver"],
        corrections: ["Pie de adelante bien apoyado y rodilla mirando la punta", "Bajada controlada", "Paso un poco más corto"],
        variants: ["Estocada en diagonal", "Estocada lateral con freno"],
        progressions: ["Llegada más rápida", "En diagonal"],
        regressions: ["Estocada hacia atrás", "Estocada estática (sin paso)"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-estocada-isometrica",
        name: "Estocada sostenida con cambio de pierna",
        short: "Fuerza isométrica de piernas en posición de apoyo",
        subs: ["tren-inferior", "isometrica", "unilateral"],
        caps: ["fuerza", "estabilidad"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Inicial", min: 1, max: 40, minutes: [3, 5],
        players: "Todo el grupo",
        space: "1,5 m libres por jugador",
        objective: "Fortalecer las piernas sosteniendo la posición de estocada, una forma segura de sumar fuerza y aprender la alineación de la rodilla.",
        organization: "Jugadores dispersos en posición de estocada: un pie adelante y otro atrás, rodilla de atrás cerca del piso.",
        development: "Sostener la posición baja con el tronco vertical y el peso repartido entre las dos piernas. Al terminar el tiempo, subir, cambiar de pierna caminando y repetir. La rodilla de adelante se mantiene sobre el pie.",
        dose: { t: "20 a 30 s por pierna", s: "3", rec: "30 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", t: "15 s por pierna", s: "2", rec: "30 s", i: "Baja a moderada", n: "Posición menos profunda." },
            { a: "U15", t: "25 s por pierna", s: "3", rec: "30 s", i: "Moderada" },
            { a: "U17 Mayores", t: "30 s por pierna con 3 pulsos cortos al final", s: "3", rec: "30 s", i: "Moderada a alta" }
        ],
        technique: ["Tronco vertical", "Rodilla de adelante sobre el pie", "Glúteo de la pierna de atrás apretado"],
        errors: ["Inclinarse hacia adelante", "Rodilla de adelante hacia adentro", "Subir de a poco sin darse cuenta"],
        corrections: ["Manos en la cintura y pecho arriba", "«Rodilla mirando la punta del pie»", "Un compañero controla la altura"],
        variants: ["Con brazos arriba", "Con pelota de tenis pasándola por debajo de la pierna de adelante"],
        progressions: ["Más tiempo", "Pulsos cortos al final"],
        regressions: ["Menos profundidad", "Con apoyo de una mano en la pared"],
        noBoard: "Ejercicio en el lugar."
    });

    add({
        id: "pff-defensa-isometrica",
        name: "Posición defensiva sostenida con desplazamientos cortos",
        short: "Fuerza de piernas específica del básquet",
        subs: ["tren-inferior", "isometrica", "general"],
        caps: ["fuerza", "resistencia", "agilidad"], mode: "grupal", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 40, minutes: [4, 6],
        players: "Todo el grupo, mirando al entrenador",
        space: "Media cancha",
        objective: "Fortalecer las piernas en la posición defensiva real y sostenerla mientras se reacciona a señales, uniendo fuerza y técnica.",
        organization: "Jugadores dispersos en posición defensiva (pies más abiertos que los hombros, cadera baja, manos activas), mirando al entrenador.",
        development: "Mantener la posición defensiva durante todo el bloque. El entrenador señala: a un lado (dos pasos de desplazamiento y volver), atrás (paso de caída en diagonal), adelante (cierre corto con manos arriba). Entre señales se sostiene la posición baja, con los pies activos. Nadie se para hasta el final del bloque.",
        dose: { t: "20 a 30 s", s: "4 a 6", rec: "30 s", i: "Moderada a alta" },
        loads: [
            { a: "U11 U13", t: "15 s", s: "4", rec: "30 s", i: "Moderada", n: "Pocas señales, posición no tan baja." },
            { a: "U15", t: "20 s", s: "5", rec: "30 s", i: "Moderada a alta" },
            { a: "U17 Mayores", t: "30 s", s: "6", rec: "30 s", i: "Alta", n: "Señales rápidas, sin pausa entre ellas." }
        ],
        technique: ["Cadera baja, espalda recta", "Pies separados y activos", "Desplazarse sin cruzar ni juntar los pies"],
        errors: ["Pararse entre señales", "Bajar la cabeza", "Juntar los pies en el desplazamiento"],
        corrections: ["«Techo bajo»: la cabeza no sube", "Mirada al entrenador", "Pasos cortos y amplios"],
        variants: ["En parejas: uno da las señales", "Con una pelota de tenis en cada mano"],
        progressions: ["Más tiempo por bloque", "Señales más rápidas"],
        regressions: ["Menos tiempo", "Posición más alta"],
        noBoard: "Ejercicio en el lugar frente al entrenador."
    });

    add({
        id: "pff-plancha-lateral-desplazamiento",
        name: "Plancha alta con desplazamiento lateral",
        short: "Hombros y zona media fuertes en movimiento",
        subs: ["tren-superior", "core", "dinamica"],
        caps: ["fuerza", "estabilidad", "coordinacion"], mode: "individual", equip: [],
        ages: "U11 U13 U15 U17 Mayores", level: "Intermedio", min: 1, max: 30, minutes: [3, 5],
        players: "Todo el grupo, en una línea",
        space: "3 a 5 m de costado por jugador",
        objective: "Fortalecer hombros, brazos y zona media moviéndose en plancha, sin que la cadera se balancee.",
        organization: "Jugadores en plancha alta (brazos estirados, manos debajo de los hombros) sobre la línea de fondo, todos mirando hacia el mismo lado.",
        development: "Desplazarse de costado en plancha alta: mano y pie del mismo lado se separan y después se juntan la mano y el pie del otro lado. Avanzar 3 m hacia un lado y volver. La cadera queda a la altura de los hombros y no se balancea.",
        dose: { r: "3 m de ida y 3 m de vuelta", s: "3", rec: "45 s", i: "Moderada" },
        loads: [
            { a: "U11 U13", r: "2 m de ida y vuelta", s: "2", rec: "45 s", i: "Baja a moderada", n: "Si la cadera se cae, hacerlo con las rodillas apoyadas." },
            { a: "U15", r: "3 m de ida y vuelta", s: "3", rec: "45 s", i: "Moderada" },
            { a: "U17 Mayores", r: "5 m de ida y vuelta", s: "3", rec: "45 s", i: "Moderada a alta" }
        ],
        technique: ["Cadera quieta a la altura de los hombros", "Manos debajo de los hombros", "Pasos cortos de manos y pies"],
        errors: ["Cadera alta o caída", "Pasos muy grandes que hacen balancear el tronco", "Mirar hacia adelante con el cuello estirado"],
        corrections: ["Imaginar un vaso de agua en la espalda", "Pasos de una mano de ancho", "Mirar al piso entre las manos"],
        variants: ["Hacia adelante y atrás", "En parejas: espejo en plancha"],
        progressions: ["Más distancia", "Pausa con toque de hombro cada dos pasos"],
        regressions: ["Con rodillas apoyadas", "Plancha alta estática"],
        noBoard: "Desplazamiento en plancha sobre la línea de fondo."
    });

    add({
        id: "pff-valla-lateral",
        name: "Salto lateral sobre la valla con caída estable",
        short: "Potencia lateral y aterrizaje controlado",
        subs: ["tren-inferior", "explosiva"],
        caps: ["potencia", "estabilidad", "fuerza"], mode: "grupal", equip: ["vallas"],
        materialsText: "Las dos vallas",
        ages: "U13 U15 U17 Mayores", level: "Intermedio", min: 2, max: 10, minutes: [4, 6],
        players: "Grupos de 3 a 5 por valla",
        space: "1,5 m a cada lado de la valla",
        objective: "Desarrollar potencia lateral, la que se usa al cerrar un camino o al ir a un rebote cruzado, cuidando que cada caída sea estable.",
        organization: "Una fila al costado de cada valla. El jugador parado de costado a la valla, en posición atlética.",
        development: "Salto lateral a dos pies por encima de la valla y caída quieta 2 segundos en posición atlética. Vuelta con otro salto al lado inicial, otra vez con caída quieta. Se completan las repeticiones y pasa el siguiente. Calidad antes que cantidad: si la caída no es estable, se baja la dificultad.",
        dose: { r: "6 saltos (3 de ida y 3 de vuelta)", s: "3", rec: "60 s", i: "Moderada a alta" },
        loads: [
            { a: "U13 U15", r: "4 saltos con caída quieta", s: "2 a 3", rec: "60 s", i: "Moderada", n: "Primero sobre una línea de la cancha, después la valla." },
            { a: "U17 Mayores", r: "6 saltos; la última serie con rebote corto entre saltos", s: "3", rec: "60 s", i: "Alta", n: "Rebote solo si las caídas quietas salen limpias." }
        ],
        technique: ["Impulso con brazos y piernas", "Caída silenciosa con las rodillas alineadas", "Tronco firme, sin inclinarse hacia el costado"],
        errors: ["Caer con las rodillas juntas", "Tocar la valla", "Encadenar saltos sin control"],
        corrections: ["Pies separados al ancho de la cadera", "Salto más alto, no más largo", "Volver a la pausa de 2 segundos"],
        variants: ["Salto lateral a un pie sobre una línea", "Salto y desplazamiento defensivo al caer"],
        progressions: ["Rebote corto entre saltos", "Salto y salida en desplazamiento"],
        regressions: ["Salto sobre una línea", "Salto sobre un cono tortuga"],
        board: {
            id: "pff-valla-lateral",
            title: "Salto lateral sobre la valla",
            intro: "Una fila al costado de cada valla.",
            spec: S({ o1: O("1", 6, 6.3), o2: O("2", 6, 11.3) }, [
                { name: "Ida", note: "Salto lateral por encima de la valla y caída quieta.", strokes: [["move", "o1", [6, 3.7]], ["move", "o2", [6, 8.7]]] },
                { name: "Vuelta", note: "Salto de vuelta y caída quieta.", strokes: [["move", "o1", [6, 6.3]], ["move", "o2", [6, 11.3]]] }
            ], { gear: [G.hurdle(6, 5, "x"), G.hurdle(6, 10, "x")] })
        }
    });

    return P.library({
        id: "pf-fuerza",
        category: "fuerza",
        updated: "2026-12-16",
        defs: defs
    });
});
