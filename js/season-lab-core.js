/*
 * Basket Lab · Season Lab — motor de planificación de temporada (window.BasketSeasonLabCore)
 *
 * Funciones puras (sin DOM) que se prueban desde Node: tests/season-lab.test.mjs.
 *
 * La temporada es la MISMA planificación anual de siempre, guardada en el blob user_app_data
 * "annual_plans" (un array por usuario). Season Lab solo AGREGA campos opcionales; una
 * planificación anterior (bimestral o flexible) se adapta al vuelo y no se reescribe hasta que
 * el entrenador guarda un cambio:
 *
 *   plan = {
 *     id, nombre, categoria, temporada, metodo_planificacion, fecha_inicio, fecha_fin,
 *     usuario_id, ciclos[]                                              ← existentes
 *     version?        2                                                (sin version = formato anterior)
 *     estado?         "borrador" | "activa" | "finalizada" | "archivada"
 *     asistente_paso? número del paso del asistente (borradores)
 *     modelo?         id de MODELS (para los anteriores: metodo_planificacion)
 *     modo?           "simple" | "avanzado"   (misma estructura, distintas etiquetas)
 *     equipo?, nivel_competitivo?, edad_min?, edad_max?, jugadores?
 *     contexto?       { experiencia, nivel_tecnico, nivel_tactico, entrenadores, cancha, aros,
 *                       materiales, recursos, competencia, institucionales }
 *     disponibilidad? { dias: [{ id, dow (1=lunes … 7=domingo), hora, minutos, tipo, lugar }] }
 *     eventos?        [{ id, tipo, fecha, fecha_fin?, hora?, titulo, rival?, lugar?, competencia?,
 *                        importancia?, confirmado, reemplaza?, minutos?, notas?, resultado? }]
 *     diagnostico?    { "<item>": { estado, nota } }
 *     objetivos?      [{ id, nombre, dimension, alcance, descripcion, inicial, esperado, prioridad,
 *                        fecha, indicadores[], metodo, ciclos[], estado, notas }]
 *     periodos?       [{ id, nombre, nivel ("macro" | "periodo"), parent_id?, fecha_inicio,
 *                        fecha_fin, proposito, color, dias?, notas }]
 *     ciclos[i]      + { periodo_id?, foco?, focos_secundarios?, objetivo_ids?, contenidos?
 *                        [{ ref, prioridad, fase, nota }], recursos? [clave de ejercicio],
 *                        progresion? [{ id, nombre, criterio, ejercicios[] }], presupuesto?
 *                        { categoria: minutos }, estado?, color?, dias?, criterios?, evidencias? }
 *     semanas?        { "<lunes AAAA-MM-DD>": { foco, objetivos, contenidos[], notas, dias: { "<fecha>": texto } } }
 *     created_at?, updated_at?, deleted?/deleted_at?
 *   }
 *
 * Los entrenamientos siguen viviendo en Training Lab (blob "trainings"). El vínculo es aditivo:
 *   entrenamiento.ciclo_id   (el campo que ya existía)
 *   entrenamiento.season_ref { plan_id, ciclo_id, slot, semana }
 * Los espacios de entrenamiento (fechas disponibles) NO se guardan: se calculan con fechas reales
 * a partir de la disponibilidad y los eventos, así nunca se crean cientos de registros vacíos.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketSeasonLabCore = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    // ------------------------------------------------------------------
    // Fechas (siempre AAAA-MM-DD locales; la aritmética se hace en UTC para evitar horario de verano)
    // ------------------------------------------------------------------
    var ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
    function isDate(s) {
        var m = ISO.exec(String(s || ""));
        if (!m) return false;
        var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
        return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
    }
    function toUTC(s) { var m = ISO.exec(s); return Date.UTC(+m[1], +m[2] - 1, +m[3]); }
    function fromUTC(ms) {
        var d = new Date(ms);
        return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
    }
    var DAY = 86400000;
    function addDays(s, n) { return fromUTC(toUTC(s) + n * DAY); }
    function diffDays(a, b) { return Math.round((toUTC(b) - toUTC(a)) / DAY); }
    /** 1 = lunes … 7 = domingo. */
    function dow(s) { var d = new Date(toUTC(s)).getUTCDay(); return d === 0 ? 7 : d; }
    function weekStart(s) { return addDays(s, 1 - dow(s)); }
    function monthKey(s) { return String(s).slice(0, 7); }
    function todayISO(now) {
        var d = now ? new Date(now) : new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function inRange(s, a, b) { return s >= a && s <= b; }
    function overlap(a1, b1, a2, b2) { return a1 <= b2 && a2 <= b1; }
    function maxD(a, b) { return a > b ? a : b; }
    function minD(a, b) { return a < b ? a : b; }

    var DOW_NAMES = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
    var DOW_SHORT = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

    function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
    function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
    function str(v, max) { return String(v == null ? "" : v).slice(0, max || 500); }
    var idSeq = 0;
    function newId(prefix) { idSeq = (idSeq + 1) % 1000; return (prefix || "x") + Date.now().toString(36) + idSeq.toString(36) + Math.floor(Math.random() * 1296).toString(36); }

    // ------------------------------------------------------------------
    // Vocabulario
    // ------------------------------------------------------------------
    /** Tipos de sesión y de evento del calendario. `bloquea`: excluye los entrenamientos de esas fechas. */
    var EVENT_TYPES = [
        { id: "partido", label: "Partido oficial", grupo: "competencia", color: "#ff8b2b" },
        { id: "amistoso", label: "Amistoso", grupo: "competencia", color: "#ffb067" },
        { id: "torneo", label: "Torneo", grupo: "competencia", color: "#ff5d6c" },
        { id: "playoff", label: "Playoffs", grupo: "competencia", color: "#ff5d6c" },
        { id: "evaluacion", label: "Evaluación", grupo: "evaluacion", color: "#a678ff" },
        { id: "vacaciones", label: "Vacaciones", grupo: "receso", bloquea: true, color: "#8a97b1" },
        { id: "receso", label: "Receso", grupo: "receso", bloquea: true, color: "#8a97b1" },
        { id: "feriado", label: "Feriado", grupo: "receso", bloquea: true, color: "#8a97b1" },
        { id: "suspension", label: "Suspensión programada", grupo: "receso", bloquea: true, color: "#8a97b1" },
        { id: "extra", label: "Sesión extraordinaria", grupo: "sesion", color: "#34c38f" },
        { id: "cambio_horario", label: "Cambio de horario o duración", grupo: "sesion", color: "#38c6e8" },
        { id: "viaje", label: "Viaje", grupo: "otro", color: "#4f8cff" },
        { id: "otro", label: "Otra actividad", grupo: "otro", color: "#4f8cff" }
    ];
    var EVENT_BY_ID = {};
    EVENT_TYPES.forEach(function (e) { EVENT_BY_ID[e.id] = e; });
    function isCompetition(ev) { var t = EVENT_BY_ID[ev && ev.tipo]; return !!t && t.grupo === "competencia"; }

    var SESSION_TYPES = [["entrenamiento", "Entrenamiento"], ["tecnico", "Sesión técnica"], ["fisico", "Preparación física"], ["video", "Video o charla"], ["otro", "Otra"]];

    /** Prioridad dentro de un ciclo o semana (sección 16). */
    var PRIORITIES = [
        ["principal", "Foco principal", "#ff8b2b"],
        ["secundario", "Foco secundario", "#4f8cff"],
        ["mantenimiento", "Mantenimiento", "#34c38f"],
        ["introduccion", "Introducción", "#f5c542"],
        ["evaluacion", "Evaluación", "#a678ff"]
    ];
    /** Momento del aprendizaje en la matriz (sección 17). Ícono + texto: el color nunca es la única señal. */
    var PHASES = [
        ["introduccion", "Introducción", "I", "#f5c542"],
        ["desarrollo", "Desarrollo", "D", "#ff8b2b"],
        ["consolidacion", "Consolidación", "C", "#4f8cff"],
        ["mantenimiento", "Mantenimiento", "M", "#34c38f"],
        ["evaluacion", "Evaluación", "E", "#a678ff"]
    ];
    var PHASE_BY_ID = {};
    PHASES.forEach(function (p) { PHASE_BY_ID[p[0]] = p; });
    var PRIORITY_BY_ID = {};
    PRIORITIES.forEach(function (p) { PRIORITY_BY_ID[p[0]] = p; });

    /** Estados orientativos del diagnóstico (sección 9). No son diagnósticos científicos. */
    var DIAG_STATES = [
        ["", "No evaluado"],
        ["iniciacion", "En iniciación"],
        ["desarrollo", "En desarrollo"],
        ["consolidacion", "En consolidación"],
        ["consistente", "Aplicación consistente"]
    ];

    /** Dimensiones del diagnóstico. La técnica individual usa las 8 áreas del catálogo de Fundamentos. */
    var TACTICAL_ITEMS = [["espaciado", "Espaciado"], ["ocupacion", "Ocupación de espacios"], ["sin-balon", "Juego sin balón"], ["crear-ventajas", "Creación de ventajas"], ["aprovechar-ventajas", "Aprovechamiento de ventajas"], ["transicion-of", "Transición ofensiva"], ["transicion-def", "Transición defensiva"], ["ayudas", "Ayudas defensivas"], ["rotaciones", "Rotaciones"], ["comunicacion-tac", "Comunicación"], ["juego-colectivo", "Juego colectivo"]];
    var PHYSICAL_ITEMS = [["coordinacion", "Coordinación"], ["movilidad", "Movilidad"], ["agilidad", "Agilidad"], ["aceleracion", "Aceleración"], ["desaceleracion", "Desaceleración"], ["fuerza", "Fuerza"], ["resistencia", "Resistencia"]];
    var EDU_ITEMS = [["cooperacion", "Cooperación"], ["autonomia", "Autonomía"], ["habitos", "Hábitos"], ["comunicacion", "Comunicación"], ["participacion", "Participación"], ["comprension", "Comprensión del juego"]];

    var OBJECTIVE_DIMENSIONS = [["tecnico", "Técnico"], ["tactico", "Táctico"], ["fisico", "Físico"], ["educativo", "Educativo"], ["competitivo", "Competitivo"], ["entrenador", "Del entrenador"]];
    var OBJECTIVE_STATES = [["no_evaluado", "No evaluado"], ["en_progreso", "En progreso"], ["parcial", "Parcialmente alcanzado"], ["alcanzado", "Alcanzado"], ["revision", "Requiere revisión"]];

    /** Categorías del presupuesto de tiempo (sección 19). Ninguna tiene un porcentaje predefinido. */
    var BUDGET_CATEGORIES = [["tecnica-ind", "Técnica individual"], ["tactica-ind", "Táctica individual"], ["tactica-col", "Táctica colectiva"], ["fisica", "Preparación física"], ["juego-reducido", "Juego reducido"], ["juego-global", "Juego global"], ["evaluacion", "Evaluación"]];

    var PLAN_STATES = [["borrador", "Borrador"], ["activa", "En curso"], ["finalizada", "Finalizada"], ["archivada", "Archivada"]];
    var CYCLE_STATES = [["planificado", "Planificado"], ["en_curso", "En curso"], ["cerrado", "Cerrado"]];

    var COLORS = ["#ff8b2b", "#4f8cff", "#34c38f", "#a678ff", "#f5c542", "#38c6e8", "#ff5d6c", "#8a97b1"];

    // ------------------------------------------------------------------
    // Modelos de planificación (sección 6): plantillas sobre un motor común
    // ------------------------------------------------------------------
    /*
     * evidencia: "revision"   → descripto en revisiones científicas (con sus límites)
     *            "modelo"     → modelo teórico con evidencia limitada o discutida
     *            "practica"   → práctica habitual, sin validación específica
     *            "basketlab"  → propuesta de organización de Basket Lab
     * terms: etiquetas del nivel "período" que usa cada modelo al generar la propuesta.
     */
    var MODELS = [
        {
            id: "tradicional", label: "Periodización tradicional", evidencia: "revision",
            resumen: "Grandes períodos: preparatorio, competitivo y transición, con ciclos dentro de cada uno.",
            consiste: "Divide la temporada en un período preparatorio, uno competitivo y uno de transición. Cada período se subdivide en ciclos con objetivos propios.",
            util: "Temporadas con una pretemporada clara y un único tramo competitivo principal.",
            ventajas: ["Estructura fácil de comunicar al club y al cuerpo técnico.", "Ordena la temporada alrededor del calendario competitivo."],
            limitaciones: ["Fue pensada para preparar pocas competencias principales; en deportes de equipo el período competitivo es largo y con partidos cada semana (Lyakh y otros, 2016).", "No significa que la técnica o la táctica se trabajen solo en un período: en Season Lab pueden aparecer en toda la temporada."],
            ejemplo: "Preparatorio de marzo a abril, competitivo de mayo a octubre y transición en noviembre.",
            fuentes: ["lyakh2016"],
            terms: ["Preparatorio", "Competitivo", "Transición"]
        },
        {
            id: "bloques", label: "Periodización por bloques", evidencia: "modelo",
            resumen: "Etapas con un objetivo prioritario y contenidos secundarios de mantenimiento.",
            consiste: "Organiza la temporada en bloques de pocas semanas, cada uno con una prioridad clara. El resto de los contenidos sigue presente como mantenimiento.",
            util: "Cuando querés concentrar la atención en pocos contenidos por vez sin abandonar los demás.",
            ventajas: ["Da claridad sobre qué es prioridad en cada momento.", "Permite reajustar bloque a bloque."],
            limitaciones: ["Su desarrollo teórico viene sobre todo de la preparación física de deportes individuales (Issurin, citado por Lyakh y otros, 2016).", "Priorizar un fundamento no implica dejar de entrenar los otros."],
            ejemplo: "Bloque de dominio del balón (4 semanas) con pase y defensa como mantenimiento.",
            fuentes: ["lyakh2016"],
            terms: ["Bloque"]
        },
        {
            id: "atr", label: "Modelo ATR", evidencia: "modelo", avanzado: true,
            resumen: "Acumulación, transformación y realización. Alternativa avanzada centrada en la organización de cargas.",
            consiste: "Encadena mesociclos de acumulación (base de trabajo), transformación (trabajo más específico) y realización (puesta a punto para competir).",
            util: "Equipos de competencia con cuerpo técnico que organiza cargas físicas y fechas clave definidas.",
            ventajas: ["Ordena la carga alrededor de competencias importantes.", "Ciclos cortos que se repiten durante la temporada."],
            limitaciones: ["Es un modelo de organización de cargas pensado originalmente para deportes individuales; no hay evidencia suficiente para presentarlo como superior en básquet.", "No conviene trasladarlo de forma automática a categorías formativas."],
            ejemplo: "Tres semanas de acumulación, dos de transformación y una de realización antes de un torneo.",
            fuentes: ["lyakh2016"],
            terms: ["Acumulación", "Transformación", "Realización"]
        },
        {
            id: "multiciclico", label: "Planificación multicíclica", evidencia: "practica",
            resumen: "Varios momentos competitivos importantes, cada uno con su propio ciclo.",
            consiste: "La temporada se arma alrededor de varias competencias (apertura, clausura, torneos, playoffs), cada una con sus objetivos.",
            util: "Ligas con apertura y clausura, torneos regionales o competencias paralelas.",
            ventajas: ["Refleja el calendario real de muchas ligas.", "Cada tramo puede tener objetivos propios."],
            limitaciones: ["Si hay muchas competencias seguidas queda poco espacio para desarrollar contenidos nuevos."],
            ejemplo: "Apertura de abril a julio y clausura de agosto a noviembre, con un receso entre ambos.",
            fuentes: ["lyakh2016"],
            terms: ["Tramo competitivo"]
        },
        {
            id: "flexible", label: "Planificación flexible competitiva", evidencia: "practica",
            resumen: "Ciclos cortos que se adaptan a partidos, disponibilidad y cambios imprevistos.",
            consiste: "Ciclos de pocas semanas que se reajustan según el calendario, la recuperación y las necesidades del equipo, sin perder el plan original.",
            util: "Calendarios cambiantes o con muchos imprevistos.",
            ventajas: ["Se adapta rápido.", "Conserva el plan original para comparar."],
            limitaciones: ["Exige revisar el plan con frecuencia para no perder la dirección de la temporada."],
            ejemplo: "Ciclos de 3 o 4 semanas revisados al final de cada uno.",
            fuentes: [],
            terms: ["Etapa"]
        },
        {
            id: "desarrollo", label: "Planificación por objetivos de desarrollo", evidencia: "basketlab",
            resumen: "Ciclos organizados según necesidades técnicas, tácticas, motrices y educativas.",
            consiste: "Cada ciclo se dedica a una necesidad de desarrollo (por ejemplo dominio del balón, finalizaciones o toma de decisiones). El avance se valora por evidencias de aprendizaje, no solo por completar semanas.",
            util: "Categorías formativas.",
            ventajas: ["Pone el aprendizaje en el centro.", "Los contenidos pueden volver en ciclos posteriores con más complejidad."],
            limitaciones: ["Es una forma de organizar propuesta por Basket Lab, no un modelo validado científicamente.", "Requiere observar y registrar evidencias para saber si conviene avanzar."],
            ejemplo: "Diagnóstico, dominio del balón, pase y recepción, finalizaciones, defensa individual, creación de ventajas, juego colectivo y consolidación.",
            fuentes: [],
            terms: ["Etapa de desarrollo"]
        },
        {
            id: "bimestral", label: "Planificación bimestral", evidencia: "practica",
            resumen: "Ciclos de aproximadamente dos meses (el sistema anterior de Basket Lab).",
            consiste: "Divide la temporada en ciclos de unos dos meses. Las fechas se pueden ajustar.",
            util: "Si te sirve una estructura estable con revisiones cada dos meses.",
            ventajas: ["Simple y conocida.", "Las planificaciones bimestrales anteriores siguen funcionando igual."],
            limitaciones: ["Los cortes cada dos meses no siempre coinciden con el calendario competitivo."],
            ejemplo: "Marzo-abril, mayo-junio, julio-agosto, septiembre-octubre y noviembre.",
            fuentes: [],
            terms: ["Bimestre"]
        },
        {
            id: "personalizado", label: "Planificación personalizada", evidencia: "basketlab",
            resumen: "Armás tu propia estructura sin un modelo predeterminado.",
            consiste: "Empezás con la temporada vacía y creás las etapas y ciclos que necesites.",
            util: "Si ya tenés tu propia forma de planificar.",
            ventajas: ["Control total."],
            limitaciones: ["No trae ninguna propuesta inicial."],
            ejemplo: "Una única etapa con los ciclos que vayas creando.",
            fuentes: [],
            terms: ["Etapa"]
        }
    ];
    var MODEL_BY_ID = {};
    MODELS.forEach(function (m) { MODEL_BY_ID[m.id] = m; });
    var EVIDENCE = {
        revision: "Descripto en una revisión científica",
        modelo: "Modelo teórico con evidencia limitada",
        practica: "Práctica habitual, sin validación específica",
        basketlab: "Propuesta de organización de Basket Lab"
    };

    /*
     * Bibliografía. `verificado`: qué se leyó realmente. Lo que no se pudo abrir queda marcado y no
     * se usa para afirmar contenidos.
     */
    var SOURCES = {
        lyakh2016: {
            cita: "Lyakh V, Mikołajec K, Bujas P, Witkowski Z, Zając T, Litkowycz R, Banyś D. Periodization in Team Sport Games – A Review of Current Knowledge and Modern Trends in Competitive Sports. Journal of Human Kinetics. 2016;54:173–180. doi:10.1515/hukin-2016-0053",
            url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5187976/",
            tipo: "Revisión de la literatura (deportistas de élite)",
            verificado: "Resumen, introducción y conclusiones leídos el 30/11/2026."
        },
        vretaros2024: {
            cita: "Vretaros A. Periodização dos conteúdos nos microciclos das diferentes fases da temporada competitiva no basquetebol. RECIMA21 – Revista Científica Multidisciplinar. 2024;5(9):e595706. doi:10.47820/recima21.v5i9.5706",
            url: "https://doi.org/10.47820/RECIMA21.V5I9.5706",
            tipo: "Revisión narrativa",
            verificado: "Solo el resumen (30/11/2026)."
        },
        wabc3: {
            cita: "FIBA / WABC. Manual para entrenadores, nivel 3. Sección 2.2.1, «Planificación para el año».",
            url: "https://assets.fiba.basketball/image/upload/documents-corporate-wabc-coaching-manual-level-3-esp.pdf",
            tipo: "Material oficial de formación de entrenadores",
            verificado: "Pendiente: el índice muestra el capítulo 2, pero el texto de la sección 2.2.1 no se pudo leer todavía.",
            pendiente: true
        },
        wabc2: {
            cita: "FIBA / WABC. Coaching Manual, level 2. Sección 2.1.4, «Season Plans».",
            url: "https://assets.fiba.basketball/image/upload/documents-corporate-wabc-coaching-manual-level-2-eng.pdf",
            tipo: "Material oficial de formación de entrenadores",
            verificado: "Pendiente: el documento no se pudo abrir desde las herramientas de esta intervención.",
            pendiente: true
        },
        wabc1: {
            cita: "FIBA / WABC. Coaching Manual, level 1. Sección 2.1, «Planning».",
            url: "https://assets.fiba.basketball/image/upload/documents-corporate-wabc-coaching-level-manuals-level-1-eng.pdf",
            tipo: "Material oficial de formación de entrenadores",
            verificado: "Pendiente: el documento no se pudo abrir desde las herramientas de esta intervención.",
            pendiente: true
        },
        usab: {
            cita: "USA Basketball. Youth Basketball Guidelines.",
            url: "https://www.usab.com/play/youth-basketball-guidelines",
            tipo: "Recomendación oficial (Estados Unidos)",
            verificado: "Pendiente: la página carga su contenido con scripts y no se pudo leer. No se muestran cifras hasta verificarlas.",
            pendiente: true
        }
    };

    // ------------------------------------------------------------------
    // Normalización (adaptador de planificaciones anteriores)
    // ------------------------------------------------------------------
    function isLegacy(plan) { return !plan || !plan.version; }

    /** Devuelve una copia lista para Season Lab. No inventa datos: lo que falta queda vacío/no definido. */
    function normalizePlan(raw) {
        var p = clone(raw) || {};
        var legacy = isLegacy(raw);
        p.legacy = legacy;
        p.nombre = p.nombre || (p.temporada ? "Planificación " + p.temporada : "Planificación");
        if (!isDate(p.fecha_inicio) && p.temporada) p.fecha_inicio = p.temporada + "-01-01";
        if (!isDate(p.fecha_fin) && p.temporada) p.fecha_fin = p.temporada + "-12-31";
        p.modelo = p.modelo || (p.metodo_planificacion === "flexible" ? "flexible" : p.metodo_planificacion === "bimestral" || legacy ? "bimestral" : "personalizado");
        p.modo = p.modo === "avanzado" ? "avanzado" : "simple";
        p.estado = p.estado || "activa";
        p.contexto = p.contexto || {};
        p.disponibilidad = p.disponibilidad || { dias: [] };
        p.disponibilidad.dias = Array.isArray(p.disponibilidad.dias) ? p.disponibilidad.dias : [];
        p.eventos = Array.isArray(p.eventos) ? p.eventos : [];
        p.diagnostico = p.diagnostico || {};
        p.objetivos = Array.isArray(p.objetivos) ? p.objetivos : [];
        p.periodos = Array.isArray(p.periodos) ? p.periodos : [];
        p.semanas = p.semanas || {};
        p.ciclos = (Array.isArray(p.ciclos) ? p.ciclos : []).map(function (c, i) {
            var x = c || {};
            x.nombre = x.nombre || "Ciclo " + (i + 1);
            // Los campos anteriores se muestran, no se convierten: "objetivo_principal" funciona como foco
            // y "fundamentos_trabajados" (texto libre) se conserva como nota de contenidos.
            if (x.foco == null && x.objetivo_principal) x.foco_anterior = x.objetivo_principal;
            x.contenidos = Array.isArray(x.contenidos) ? x.contenidos : [];
            x.recursos = Array.isArray(x.recursos) ? x.recursos : [];
            x.progresion = Array.isArray(x.progresion) ? x.progresion : [];
            x.objetivo_ids = Array.isArray(x.objetivo_ids) ? x.objetivo_ids : [];
            x.presupuesto = x.presupuesto || {};
            if (x.lanzamiento != null) x.lanzamiento = normalizeShooting(x.lanzamiento);
            x.color = x.color || COLORS[i % COLORS.length];
            return x;
        });
        return p;
    }

    /** Lo que se guarda: quita los campos calculados. Marca version 2 y la fecha de edición. */
    function toStored(plan, now) {
        var p = clone(plan);
        delete p.legacy;
        (p.ciclos || []).forEach(function (c) { delete c.foco_anterior; });
        p.version = 2;
        p.updated_at = now || new Date().toISOString();
        if (!p.created_at) p.created_at = p.updated_at;
        if (isDate(p.fecha_inicio)) p.temporada = p.temporada || Number(p.fecha_inicio.slice(0, 4));
        p.metodo_planificacion = p.modelo;
        return p;
    }

    function cycleFocus(c) { return (c && (c.foco || c.foco_anterior)) || ""; }

    // ------------------------------------------------------------------
    // Etiquetas (modo simple / avanzado sobre la misma estructura)
    // ------------------------------------------------------------------
    function labels(plan) {
        if (plan && plan.modo === "avanzado") return { periodo: "Período", periodos: "Períodos", macro: "Macrociclo", ciclo: "Mesociclo", ciclos: "Mesociclos", semana: "Microciclo", semanas: "Microciclos", sesion: "Sesión", sesiones: "Sesiones" };
        return { periodo: "Etapa", periodos: "Etapas", macro: "Gran etapa", ciclo: "Ciclo", ciclos: "Ciclos", semana: "Semana", semanas: "Semanas", sesion: "Entrenamiento", sesiones: "Entrenamientos" };
    }

    // ------------------------------------------------------------------
    // Motor de disponibilidad real (sección 8)
    // ------------------------------------------------------------------
    function sortedDias(dias) {
        return (dias || []).filter(function (d) { return d && num(d.dow) >= 1 && num(d.dow) <= 7; }).slice().sort(function (a, b) {
            return num(a.dow) - num(b.dow) || String(a.hora || "").localeCompare(String(b.hora || ""));
        });
    }

    /** Patrón semanal vigente en una fecha: ciclo con frecuencia propia → período (el más específico) → temporada. */
    function patternFor(plan, fecha) {
        var c = (plan.ciclos || []).filter(function (x) { return Array.isArray(x.dias) && isDate(x.fecha_inicio) && isDate(x.fecha_fin) && inRange(fecha, x.fecha_inicio, x.fecha_fin); })[0];
        if (c) return { dias: c.dias, origen: "ciclo", id: c.id };
        var ps = (plan.periodos || []).filter(function (x) { return Array.isArray(x.dias) && isDate(x.fecha_inicio) && isDate(x.fecha_fin) && inRange(fecha, x.fecha_inicio, x.fecha_fin); });
        // El más corto es el más específico (un período dentro de un macrociclo).
        ps.sort(function (a, b) { return diffDays(a.fecha_inicio, a.fecha_fin) - diffDays(b.fecha_inicio, b.fecha_fin); });
        if (ps[0]) return { dias: ps[0].dias, origen: "periodo", id: ps[0].id };
        return { dias: (plan.disponibilidad && plan.disponibilidad.dias) || [], origen: "temporada", id: null };
    }

    function eventEnd(ev) { return isDate(ev.fecha_fin) && ev.fecha_fin >= ev.fecha ? ev.fecha_fin : ev.fecha; }
    function eventCovers(ev, fecha) { return isDate(ev.fecha) && inRange(fecha, ev.fecha, eventEnd(ev)); }

    function cycleAt(plan, fecha) {
        return (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin) && inRange(fecha, c.fecha_inicio, c.fecha_fin); });
    }
    function periodsAt(plan, fecha) {
        return (plan.periodos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin) && inRange(fecha, c.fecha_inicio, c.fecha_fin); });
    }

    /**
     * Calcula los espacios de entrenamiento con fechas concretas.
     * Devuelve { ok, error?, slots[], competitions[], days, stats }.
     * slot = { id, fecha, dow, hora, minutos, tipo, origen ("recurrente"|"extra"), patron, excluido: null | { tipo, evento_id, motivo }, cambio?, ciclo_ids[], semana }
     */
    function computeAvailability(plan) {
        var out = { ok: false, slots: [], competitions: [], stats: null };
        if (!plan || !isDate(plan.fecha_inicio) || !isDate(plan.fecha_fin)) { out.error = "La temporada no tiene fechas válidas."; return out; }
        if (plan.fecha_fin < plan.fecha_inicio) { out.error = "La fecha de finalización es anterior a la de inicio."; return out; }
        var a = plan.fecha_inicio, b = plan.fecha_fin;
        if (diffDays(a, b) > 800) { out.error = "La temporada supera los dos años; revisá las fechas."; return out; }
        var evs = (plan.eventos || []).filter(function (e) { return e && isDate(e.fecha); });
        var blocking = evs.filter(function (e) { return EVENT_BY_ID[e.tipo] && EVENT_BY_ID[e.tipo].bloquea; });
        var comps = evs.filter(isCompetition);
        var changes = evs.filter(function (e) { return e.tipo === "cambio_horario"; });
        var extras = evs.filter(function (e) { return e.tipo === "extra"; });
        var weeks = {};
        var activeWeeks = {};
        var restDays = 0;
        var slots = [];
        for (var d = a; d <= b; d = addDays(d, 1)) {
            var wk = weekStart(d);
            weeks[wk] = true;
            var pat = patternFor(plan, d);
            var dayDow = dow(d);
            var cids = cycleAt(plan, d).map(function (c) { return c.id; });
            var block = blocking.filter(function (e) { return eventCovers(e, d); })[0] || null;
            var compToday = comps.filter(function (e) { return eventCovers(e, d); });
            var replacing = compToday.filter(function (e) { return e.reemplaza; })[0] || null;
            var change = changes.filter(function (e) { return e.fecha === d; })[0] || null;
            var dayAvailable = 0;
            sortedDias(pat.dias).forEach(function (dd) {
                if (num(dd.dow) !== dayDow) return;
                var s = {
                    id: d + "#" + (dd.id || dd.dow + "-" + (dd.hora || "")),
                    fecha: d, dow: dayDow, hora: dd.hora || "", minutos: Math.max(0, Math.round(num(dd.minutos))),
                    tipo: dd.tipo || "entrenamiento", lugar: dd.lugar || "", origen: "recurrente", patron: pat.origen,
                    excluido: null, ciclo_ids: cids, semana: wk
                };
                if (change) {
                    s.cambio = { evento_id: change.id };
                    if (num(change.minutos) > 0) s.minutos = Math.round(num(change.minutos));
                    if (/^\d{2}:\d{2}$/.test(String(change.hora || ""))) s.hora = change.hora;
                }
                if (block) s.excluido = { tipo: block.tipo, evento_id: block.id, motivo: (EVENT_BY_ID[block.tipo] || {}).label + (block.titulo ? ": " + block.titulo : "") };
                else if (replacing) s.excluido = { tipo: "partido", evento_id: replacing.id, motivo: "Lo reemplaza: " + (replacing.titulo || (EVENT_BY_ID[replacing.tipo] || {}).label) };
                if (!s.excluido) dayAvailable++;
                slots.push(s);
            });
            extras.filter(function (e) { return e.fecha === d; }).forEach(function (e) {
                var s = { id: d + "#x" + e.id, fecha: d, dow: dayDow, hora: e.hora || "", minutos: Math.max(0, Math.round(num(e.minutos))), tipo: "entrenamiento", lugar: e.lugar || "", origen: "extra", evento_id: e.id, titulo: e.titulo || "", patron: "evento", excluido: null, ciclo_ids: cids, semana: wk };
                // Una sesión extraordinaria dentro de un receso se respeta: el entrenador la cargó a propósito.
                dayAvailable++;
                slots.push(s);
            });
            if (dayAvailable) activeWeeks[wk] = true;
            if (!dayAvailable && !compToday.length) restDays++;
        }
        var avail = slots.filter(function (s) { return !s.excluido; });
        var theoretical = slots.filter(function (s) { return s.origen === "recurrente"; });
        var minutes = avail.reduce(function (t, s) { return t + s.minutos; }, 0);
        var compsIn = comps.filter(function (e) { return overlap(e.fecha, eventEnd(e), a, b); }).sort(function (x, y) { return x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : 0; });
        out.ok = true;
        out.slots = slots;
        out.competitions = compsIn;
        out.stats = {
            dias: diffDays(a, b) + 1,
            semanasCalendario: Object.keys(weeks).length,
            semanasActivas: Object.keys(activeWeeks).length,
            teoricas: theoretical.length,
            excluidas: slots.filter(function (s) { return s.excluido; }).length,
            extra: slots.filter(function (s) { return s.origen === "extra"; }).length,
            disponibles: avail.length,
            minutos: minutes,
            horas: Math.round(minutes / 6) / 10,
            partidos: compsIn.length,
            descanso: restDays,
            sinPatron: !((plan.disponibilidad && plan.disponibilidad.dias) || []).length && !(plan.periodos || []).some(function (p) { return Array.isArray(p.dias) && p.dias.length; }) && !(plan.ciclos || []).some(function (c) { return Array.isArray(c.dias) && c.dias.length; })
        };
        return out;
    }

    /** Resumen de un rango de fechas (ciclo, semana, período) a partir de los espacios ya calculados. */
    function rangeStats(avail, a, b) {
        var s = (avail.slots || []).filter(function (x) { return inRange(x.fecha, a, b); });
        var ok = s.filter(function (x) { return !x.excluido; });
        var min = ok.reduce(function (t, x) { return t + x.minutos; }, 0);
        var comps = (avail.competitions || []).filter(function (e) { return overlap(e.fecha, eventEnd(e), a, b); });
        var weeks = {};
        for (var d = a; d <= b; d = addDays(d, 1)) weeks[weekStart(d)] = true;
        return { sesiones: ok.length, excluidas: s.length - ok.length, minutos: min, horas: Math.round(min / 6) / 10, partidos: comps.length, semanas: Object.keys(weeks).length, slots: s };
    }

    /**
     * Impacto de un cambio (disponibilidad, eventos o fechas) antes de aplicarlo (secciones 8 y 26).
     * Compara espacios por id y por fecha. Los entrenamientos vinculados nunca se borran: se informan.
     */
    function diffAvailability(before, after, linked, fromDate) {
        var A = computeAvailability(before), B = computeAvailability(after);
        var ida = {}, idb = {};
        (A.slots || []).forEach(function (s) { if (!s.excluido) ida[s.id] = s; });
        (B.slots || []).forEach(function (s) { if (!s.excluido) idb[s.id] = s; });
        var removed = Object.keys(ida).filter(function (k) { return !idb[k]; }).map(function (k) { return ida[k]; });
        var added = Object.keys(idb).filter(function (k) { return !ida[k]; }).map(function (k) { return idb[k]; });
        var changed = Object.keys(idb).filter(function (k) { return ida[k] && (ida[k].minutos !== idb[k].minutos || ida[k].hora !== idb[k].hora); }).map(function (k) { return { antes: ida[k], despues: idb[k] }; });
        var cut = fromDate || "";
        var affected = (linked || []).filter(function (t) {
            var slot = t.season_ref && t.season_ref.slot;
            return slot && ida[slot] && !idb[slot];
        });
        return {
            antes: A.stats, despues: B.stats,
            quitados: removed, agregados: added, modificados: changed,
            pasados: removed.filter(function (s) { return cut && s.fecha < cut; }).length + added.filter(function (s) { return cut && s.fecha < cut; }).length,
            entrenamientosAfectados: affected,
            minutos: (B.stats ? B.stats.minutos : 0) - (A.stats ? A.stats.minutos : 0),
            sesiones: (B.stats ? B.stats.disponibles : 0) - (A.stats ? A.stats.disponibles : 0)
        };
    }

    // ------------------------------------------------------------------
    // Semanas y microciclos (sección 15)
    // ------------------------------------------------------------------
    function weeksOf(plan, avail) {
        if (!isDate(plan.fecha_inicio) || !isDate(plan.fecha_fin) || plan.fecha_fin < plan.fecha_inicio) return [];
        var out = [];
        for (var w = weekStart(plan.fecha_inicio); w <= plan.fecha_fin; w = addDays(w, 7)) {
            var ini = maxD(w, plan.fecha_inicio), fin = minD(addDays(w, 6), plan.fecha_fin);
            var st = rangeStats(avail, ini, fin);
            out.push({
                id: w, inicio: ini, fin: fin, numero: out.length + 1,
                ciclos: (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin) && overlap(c.fecha_inicio, c.fecha_fin, ini, fin); }).map(function (c) { return c.id; }),
                sesiones: st.sesiones, minutos: st.minutos, partidos: st.partidos, excluidas: st.excluidas, slots: st.slots,
                data: (plan.semanas || {})[w] || null
            });
        }
        return out;
    }

    /** Microciclos de un ciclo: las semanas calendario recortadas a sus fechas, numeradas desde 1. */
    function microcycles(plan, ciclo, avail) {
        if (!ciclo || !isDate(ciclo.fecha_inicio) || !isDate(ciclo.fecha_fin) || ciclo.fecha_fin < ciclo.fecha_inicio) return [];
        var out = [];
        for (var w = weekStart(ciclo.fecha_inicio); w <= ciclo.fecha_fin; w = addDays(w, 7)) {
            var ini = maxD(w, ciclo.fecha_inicio), fin = minD(addDays(w, 6), ciclo.fecha_fin);
            var st = rangeStats(avail, ini, fin);
            var days = [];
            for (var d = ini; d <= fin; d = addDays(d, 1)) days.push(d);
            out.push({ id: w, numero: out.length + 1, inicio: ini, fin: fin, dias: days, sesiones: st.sesiones, minutos: st.minutos, partidos: st.partidos, excluidas: st.excluidas, slots: st.slots, data: (plan.semanas || {})[w] || null });
        }
        return out;
    }

    // ------------------------------------------------------------------
    // Generación de la propuesta (paso 8): determinista, editable, sin IA
    // ------------------------------------------------------------------
    /** Corta [a, b] en tramos de ~n semanas alineados a lunes (el primero y el último pueden ser parciales). */
    function splitWeeks(a, b, n) {
        var out = [];
        if (!isDate(a) || !isDate(b) || b < a) return out;
        var cur = a;
        while (cur <= b) {
            var end = addDays(weekStart(cur), 7 * n - 1);
            if (end > b) end = b;
            // Evita un último tramo de menos de una semana: se suma al anterior.
            if (diffDays(end, b) > 0 && diffDays(end, b) < 7) end = b;
            out.push([cur, end]);
            cur = addDays(end, 1);
        }
        return out;
    }
    function splitMonths(a, b, months) {
        var out = [];
        var cur = a;
        while (cur <= b) {
            var y = +cur.slice(0, 4), m = +cur.slice(5, 7) - 1 + months;
            var next = fromUTC(Date.UTC(y + Math.floor(m / 12), m % 12, 1));
            var end = addDays(next, -1);
            if (end > b) end = b;
            if (diffDays(end, b) > 0 && diffDays(end, b) < 21) end = b;
            out.push([cur, end]);
            cur = addDays(end, 1);
        }
        return out;
    }

    function competitionRange(plan) {
        var comps = (plan.eventos || []).filter(function (e) { return isCompetition(e) && e.tipo !== "amistoso" && isDate(e.fecha) && inRange(e.fecha, plan.fecha_inicio, plan.fecha_fin); });
        var ini = plan.competencia_inicio && isDate(plan.competencia_inicio) ? plan.competencia_inicio : null;
        var fin = plan.competencia_fin && isDate(plan.competencia_fin) ? plan.competencia_fin : null;
        if (!ini && comps.length) ini = comps.map(function (e) { return e.fecha; }).sort()[0];
        if (!fin && comps.length) fin = comps.map(eventEnd).sort().slice(-1)[0];
        return { ini: ini, fin: fin };
    }

    /**
     * Propuesta de períodos y ciclos según el modelo. Devuelve { periodos, ciclos, notas[] }.
     * Nada se aplica hasta que el entrenador confirma. Los nombres son genéricos: el foco lo define el entrenador
     * (o lo toma de sus objetivos en el modelo por objetivos de desarrollo).
     */
    function proposeStructure(plan, opts) {
        opts = opts || {};
        var a = plan.fecha_inicio, b = plan.fecha_fin;
        var res = { periodos: [], ciclos: [], notas: [] };
        if (!isDate(a) || !isDate(b) || b < a) { res.notas.push("Definí fechas válidas para generar la propuesta."); return res; }
        var model = plan.modelo || "personalizado";
        var weeksLen = Math.max(1, Math.round(num(opts.semanasPorCiclo) || 4));
        function period(nombre, ini, fin, proposito, i) {
            var p = { id: newId("p"), nombre: nombre, nivel: "periodo", fecha_inicio: ini, fecha_fin: fin, proposito: proposito || "", color: COLORS[(i || 0) % COLORS.length], notas: "" };
            res.periodos.push(p);
            return p;
        }
        function cycles(ranges, pid, namer) {
            ranges.forEach(function (r, i) {
                var n = res.ciclos.length;
                res.ciclos.push({ id: newId("c"), nombre: namer(i, n), fecha_inicio: r[0], fecha_fin: r[1], periodo_id: pid || null, foco: "", contenidos: [], recursos: [], progresion: [], objetivo_ids: [], presupuesto: {}, estado: "planificado", color: COLORS[n % COLORS.length] });
            });
        }
        if (model === "tradicional") {
            var cr = competitionRange(plan);
            var compIni = cr.ini && cr.ini > a ? cr.ini : null;
            var compFin = cr.fin && cr.fin < b ? cr.fin : null;
            if (!compIni) { compIni = addDays(weekStart(addDays(a, Math.round(diffDays(a, b) * 0.15))), 0); if (compIni <= a) compIni = addDays(a, 28); res.notas.push("No cargaste el inicio de la competencia: el período preparatorio se estimó en el primer 15 % de la temporada. Ajustalo."); }
            if (!compFin) { compFin = addDays(b, -Math.max(7, Math.round(diffDays(a, b) * 0.08))); if (!cr.fin) res.notas.push("No cargaste el final de la competencia: la transición se estimó en las últimas semanas. Ajustala."); }
            if (compFin <= compIni) compFin = addDays(b, -7);
            var p1 = period("Período preparatorio", a, addDays(compIni, -1), "Preparación general", 0);
            var p2 = period("Período competitivo", compIni, compFin, "Preparación competitiva", 1);
            var p3 = compFin < b ? period("Período de transición", addDays(compFin, 1), b, "Transición", 2) : null;
            cycles(splitWeeks(p1.fecha_inicio, p1.fecha_fin, weeksLen), p1.id, function (i) { return "Preparatorio " + (i + 1); });
            cycles(splitWeeks(p2.fecha_inicio, p2.fecha_fin, weeksLen), p2.id, function (i) { return "Competitivo " + (i + 1); });
            if (p3) cycles([[p3.fecha_inicio, p3.fecha_fin]], p3.id, function () { return "Transición"; });
        } else if (model === "atr") {
            var pa = period("Temporada", a, b, "", 0);
            var cur = a, k = 0;
            var pattern = [["Acumulación", 3], ["Transformación", 2], ["Realización", 1]];
            while (cur <= b) {
                var ph = pattern[k % 3];
                var end = addDays(weekStart(cur), 7 * ph[1] - 1);
                if (end > b) end = b;
                res.ciclos.push({ id: newId("c"), nombre: ph[0] + " " + (Math.floor(k / 3) + 1), fecha_inicio: cur, fecha_fin: end, periodo_id: pa.id, foco: "", contenidos: [], recursos: [], progresion: [], objetivo_ids: [], presupuesto: {}, estado: "planificado", color: COLORS[k % 3] });
                cur = addDays(end, 1);
                k++;
            }
            res.notas.push("ATR es una alternativa avanzada de organización de cargas. Revisá si tiene sentido para la categoría.");
        } else if (model === "multiciclico") {
            var recesos = (plan.eventos || []).filter(function (e) { return (e.tipo === "receso" || e.tipo === "vacaciones") && isDate(e.fecha) && inRange(e.fecha, a, b) && diffDays(e.fecha, eventEnd(e)) >= 6; }).sort(function (x, y) { return x.fecha < y.fecha ? -1 : 1; });
            var cuts = [];
            if (recesos.length) {
                var s0 = a;
                recesos.forEach(function (r) {
                    if (r.fecha > s0) cuts.push([s0, addDays(r.fecha, -1)]);
                    cuts.push([maxD(r.fecha, s0), minD(eventEnd(r), b), "receso"]);
                    s0 = addDays(eventEnd(r), 1);
                });
                if (s0 <= b) cuts.push([s0, b]);
            } else {
                var mid = addDays(a, Math.floor(diffDays(a, b) / 2));
                cuts = [[a, mid], [addDays(mid, 1), b]];
                res.notas.push("No hay recesos largos cargados: la temporada se dividió en dos tramos (por ejemplo apertura y clausura). Ajustá las fechas.");
            }
            var comp = cuts.filter(function (r) { return !r[2]; });
            cuts.forEach(function (r, i) {
                if (r[2]) {
                    var pr = period("Receso", r[0], r[1], "Recuperación", 7);
                    cycles([[r[0], r[1]]], pr.id, function () { return "Receso"; });
                    return;
                }
                var ci = comp.indexOf(r);
                var p = period(comp.length === 2 ? (ci === 0 ? "Apertura" : "Clausura") : "Tramo competitivo " + (ci + 1), r[0], r[1], "Preparación competitiva", ci);
                p.nivel = "macro";
                cycles(splitWeeks(r[0], r[1], weeksLen), p.id, function (j) { return p.nombre + " · ciclo " + (j + 1); });
            });
        } else if (model === "bimestral") {
            var pb = period("Temporada", a, b, "", 0);
            cycles(splitMonths(a, b, 2), pb.id, function (i, n) {
                var r = splitMonths(a, b, 2)[i];
                return cap(MONTHS[+r[0].slice(5, 7) - 1]) + "-" + MONTHS[+r[1].slice(5, 7) - 1];
            });
        } else if (model === "desarrollo") {
            var pd = period("Temporada", a, b, "Desarrollo de fundamentos", 0);
            var objs = (plan.objetivos || []).filter(function (o) { return o && o.nombre; });
            var ranges = splitWeeks(a, b, weeksLen);
            cycles(ranges, pd.id, function (i) { return i === 0 ? "Diagnóstico y adaptación" : i === ranges.length - 1 ? "Consolidación y evaluación" : "Ciclo de desarrollo " + (i + 1); });
            if (objs.length) res.notas.push("Asigná tus objetivos a cada ciclo desde su ficha. La secuencia es una propuesta, no una prescripción.");
        } else if (model === "personalizado") {
            period("Temporada", a, b, "", 0);
        } else {
            var pf = period("Temporada", a, b, "", 0);
            cycles(splitWeeks(a, b, weeksLen), pf.id, function (i) { return "Etapa " + (i + 1); });
        }
        return res;
    }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }

    // ------------------------------------------------------------------
    // Validaciones (sección 47): errores estructurales vs. advertencias metodológicas
    // ------------------------------------------------------------------
    function validatePlan(plan, ctx) {
        ctx = ctx || {};
        var errores = [], avisos = [];
        function E(msg, ref) { errores.push({ msg: msg, ref: ref || null }); }
        function W(msg, ref) { avisos.push({ msg: msg, ref: ref || null }); }
        if (!String(plan.nombre || "").trim()) E("La planificación no tiene nombre.");
        if (!isDate(plan.fecha_inicio) || !isDate(plan.fecha_fin)) E("Faltan las fechas de inicio o finalización de la temporada.");
        else if (plan.fecha_fin < plan.fecha_inicio) E("La temporada termina antes de empezar.");
        var a = plan.fecha_inicio, b = plan.fecha_fin;
        var seen = {};
        sortedDias((plan.disponibilidad || {}).dias).forEach(function (d) {
            if (!(num(d.minutos) > 0)) E("El " + DOW_NAMES[d.dow].toLowerCase() + " tiene una duración de " + num(d.minutos) + " minutos.", { dia: d.id });
            var k = d.dow + "|" + (d.hora || "");
            if (seen[k]) E("Hay dos entrenamientos el " + DOW_NAMES[d.dow].toLowerCase() + (d.hora ? " a las " + d.hora : "") + ".", { dia: d.id });
            seen[k] = true;
        });
        (plan.periodos || []).forEach(function (p) {
            if (!isDate(p.fecha_inicio) || !isDate(p.fecha_fin)) { E("«" + (p.nombre || "Etapa") + "» no tiene fechas válidas.", { periodo: p.id }); return; }
            if (p.fecha_fin < p.fecha_inicio) E("«" + p.nombre + "» termina antes de empezar.", { periodo: p.id });
            if (isDate(a) && isDate(b) && (p.fecha_inicio < a || p.fecha_fin > b)) E("«" + p.nombre + "» queda fuera de la temporada.", { periodo: p.id });
            if (p.parent_id && !(plan.periodos || []).some(function (x) { return x.id === p.parent_id; })) E("«" + p.nombre + "» depende de una etapa que ya no existe.", { periodo: p.id });
        });
        var ps = (plan.periodos || []).filter(function (p) { return isDate(p.fecha_inicio) && isDate(p.fecha_fin); });
        for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
            if ((ps[i].nivel || "periodo") === (ps[j].nivel || "periodo") && (ps[i].parent_id || null) === (ps[j].parent_id || null) && overlap(ps[i].fecha_inicio, ps[i].fecha_fin, ps[j].fecha_inicio, ps[j].fecha_fin)) {
                W("«" + ps[i].nombre + "» y «" + ps[j].nombre + "» se superponen.", { periodo: ps[j].id });
            }
        }
        var cs = plan.ciclos || [];
        cs.forEach(function (c) {
            if (!isDate(c.fecha_inicio) || !isDate(c.fecha_fin)) { E("«" + (c.nombre || "Ciclo") + "» no tiene fechas válidas.", { ciclo: c.id }); return; }
            if (c.fecha_fin < c.fecha_inicio) E("«" + c.nombre + "» termina antes de empezar.", { ciclo: c.id });
            if (isDate(a) && isDate(b) && (c.fecha_inicio < a || c.fecha_fin > b)) E("«" + c.nombre + "» queda fuera de la temporada.", { ciclo: c.id });
            if (c.periodo_id) {
                var p = (plan.periodos || []).filter(function (x) { return x.id === c.periodo_id; })[0];
                if (!p) E("«" + c.nombre + "» pertenece a una etapa que ya no existe.", { ciclo: c.id });
                else if (isDate(p.fecha_inicio) && isDate(p.fecha_fin) && (c.fecha_inicio < p.fecha_inicio || c.fecha_fin > p.fecha_fin)) W("«" + c.nombre + "» se sale de las fechas de «" + p.nombre + "».", { ciclo: c.id });
            }
            if (!cycleFocus(c) && !(c.contenidos || []).length && !plan.legacy) W("«" + c.nombre + "» todavía no tiene foco ni contenidos.", { ciclo: c.id });
            (c.objetivo_ids || []).forEach(function (oid) {
                if (!(plan.objetivos || []).some(function (o) { return o.id === oid; })) E("«" + c.nombre + "» apunta a un objetivo que ya no existe.", { ciclo: c.id });
            });
        });
        var vc = cs.filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        for (var k = 1; k < vc.length; k++) {
            if (vc[k].fecha_inicio <= vc[k - 1].fecha_fin) W("«" + vc[k - 1].nombre + "» y «" + vc[k].nombre + "» se superponen.", { ciclo: vc[k].id });
        }
        if (vc.length && isDate(a) && isDate(b)) {
            var cur = a;
            vc.forEach(function (c) { if (c.fecha_inicio > addDays(cur, 7)) W("Hay semanas sin ciclo asignado entre el " + cur + " y el " + addDays(c.fecha_inicio, -1) + ".", null); if (c.fecha_fin >= cur) cur = addDays(c.fecha_fin, 1); });
        }
        (plan.eventos || []).forEach(function (e) {
            if (!isDate(e.fecha)) { E("Un evento del calendario no tiene fecha.", { evento: e.id }); return; }
            if (e.fecha_fin && isDate(e.fecha_fin) && e.fecha_fin < e.fecha) E("«" + (e.titulo || (EVENT_BY_ID[e.tipo] || {}).label) + "» termina antes de empezar.", { evento: e.id });
            if (isDate(a) && isDate(b) && !overlap(e.fecha, eventEnd(e), a, b)) W("«" + (e.titulo || (EVENT_BY_ID[e.tipo] || {}).label) + "» está fuera de la temporada.", { evento: e.id });
            if (e.tipo === "extra" && !(num(e.minutos) > 0)) E("La sesión extraordinaria del " + e.fecha + " no tiene duración.", { evento: e.id });
        });
        (plan.objetivos || []).forEach(function (o) {
            if (!String(o.nombre || "").trim()) W("Hay un objetivo sin nombre.", { objetivo: o.id });
        });
        if (ctx.avail && ctx.avail.ok) {
            var st = ctx.avail.stats;
            if (st.sinPatron) W("Todavía no cargaste días de entrenamiento: no hay sesiones disponibles para calcular.");
            cs.forEach(function (c) {
                if (!isDate(c.fecha_inicio) || !isDate(c.fecha_fin)) return;
                var r = rangeStats(ctx.avail, c.fecha_inicio, c.fecha_fin);
                var used = budgetTotal(c);
                if (used > r.minutos && r.minutos > 0) W("En «" + c.nombre + "» asignaste " + used + " min y hay " + r.minutos + " disponibles.", { ciclo: c.id });
                if (!r.sesiones && st.disponibles) W("«" + c.nombre + "» no tiene sesiones disponibles (receso o sin días de entrenamiento).", { ciclo: c.id });
            });
            // Varias competencias en días seguidos (aviso organizativo, nunca una predicción de lesión).
            var comps = ctx.avail.competitions || [];
            for (var q = 1; q < comps.length; q++) {
                if (diffDays(comps[q - 1].fecha, comps[q].fecha) === 1) W("Hay competencias en días consecutivos (" + comps[q - 1].fecha + " y " + comps[q].fecha + "). Revisá la organización de esa semana.", { evento: comps[q].id });
            }
        }
        if (ctx.trainings) {
            ctx.trainings.forEach(function (t) {
                var r = t.season_ref;
                if (!r || String(r.plan_id) !== String(plan.id)) return;
                if (r.ciclo_id != null && !cs.some(function (c) { return String(c.id) === String(r.ciclo_id); })) W("«" + (t.nombre || "Entrenamiento") + "» está vinculado a un ciclo que ya no existe. El entrenamiento se conserva.", { training: t.id });
                if (t.fecha && isDate(a) && isDate(b) && !inRange(t.fecha, a, b)) W("«" + (t.nombre || "Entrenamiento") + "» tiene fecha fuera de la temporada.", { training: t.id });
            });
        }
        return { errores: errores, avisos: avisos };
    }

    // ------------------------------------------------------------------
    // Presupuesto de tiempo (sección 19)
    // ------------------------------------------------------------------
    function budgetTotal(c) {
        var b = (c && c.presupuesto) || {};
        return Object.keys(b).reduce(function (t, k) { return t + Math.max(0, Math.round(num(b[k]))); }, 0);
    }
    function budgetSummary(c, available) {
        var b = (c && c.presupuesto) || {};
        var rows = BUDGET_CATEGORIES.map(function (cat) {
            var m = Math.max(0, Math.round(num(b[cat[0]])));
            return { id: cat[0], label: cat[1], minutos: m, pct: available > 0 ? Math.round(m * 1000 / available) / 10 : 0, sesiones: 0 };
        });
        var used = rows.reduce(function (t, r) { return t + r.minutos; }, 0);
        return { rows: rows, asignado: used, disponible: available, restante: available - used, excedido: used > available };
    }
    /** Convierte un porcentaje en minutos sobre lo disponible (sin decimales). */
    function pctToMinutes(pct, available) { return Math.round(Math.max(0, num(pct)) * Math.max(0, num(available)) / 100); }

    // ------------------------------------------------------------------
    // Matriz de contenidos (sección 17) sobre los catálogos existentes
    // ------------------------------------------------------------------
    /**
     * Filas: las 8 áreas y sus subáreas de Fundamentos, las áreas y conceptos de Tactical Lab, capacidades físicas
     * y objetivos educativos. ref: "fund:<area>", "fund:<area>/<sub>", "tl:<area>", "tl:<entry>", "fis:<id>", "edu:<id>".
     */
    function contentRows(deps) {
        deps = deps || {};
        var rows = [];
        var F = deps.fund, T = deps.tactical;
        if (F && F.AREAS) {
            rows.push({ group: "fund", label: "Fundamentos individuales", header: true });
            F.AREAS.forEach(function (a) {
                rows.push({ ref: "fund:" + a.id, label: a.name, level: 1, group: "fund", area: a.id });
                (a.subs || []).forEach(function (s) { rows.push({ ref: "fund:" + a.id + "/" + s[0], label: s[1], level: 2, group: "fund", area: a.id, sub: s[0], parent: "fund:" + a.id }); });
            });
        }
        if (T && T.AREAS) {
            rows.push({ group: "tl", label: "Conceptos tácticos (Tactical Lab)", header: true });
            T.AREAS.forEach(function (a) {
                var entries = (T.ENTRIES || []).filter(function (e) { return e.area === a.id; });
                rows.push({ ref: "tl:" + a.id, label: a.name, level: 1, group: "tl", area: a.id });
                entries.forEach(function (e) { rows.push({ ref: "tl:" + e.id, label: e.name, level: 2, group: "tl", entry: e.id, area: a.id, parent: "tl:" + a.id }); });
            });
        }
        rows.push({ group: "fis", label: "Capacidades físicas", header: true });
        PHYSICAL_ITEMS.forEach(function (x) { rows.push({ ref: "fis:" + x[0], label: x[1], level: 1, group: "fis" }); });
        rows.push({ group: "edu", label: "Objetivos educativos", header: true });
        EDU_ITEMS.forEach(function (x) { rows.push({ ref: "edu:" + x[0], label: x[1], level: 1, group: "edu" }); });
        return rows;
    }

    function refLabel(ref, deps) {
        deps = deps || {};
        var p = String(ref || "").split(":");
        var kind = p[0], v = p.slice(1).join(":");
        if (kind === "fund" && deps.fund) {
            var ap = v.split("/");
            var a = deps.fund.getArea(ap[0]);
            if (!a) return ref;
            return ap[1] ? (deps.fund.subName(ap[0], ap[1]) || ap[1]) + " (" + a.name + ")" : a.name;
        }
        if (kind === "concept" && deps.fund) { var c = deps.fund.getConcept(v); return c ? c.name : ref; }
        if (kind === "tl" && deps.tactical) {
            var ar = deps.tactical.getArea && deps.tactical.getArea(v);
            if (ar) return ar.name;
            var e = deps.tactical.getEntry && deps.tactical.getEntry(v);
            return e ? e.name : ref;
        }
        var list = kind === "fis" ? PHYSICAL_ITEMS : kind === "edu" ? EDU_ITEMS : [];
        var f = list.filter(function (x) { return x[0] === v; })[0];
        return f ? f[1] : ref;
    }

    /** Un concepto de Fundamentos se ubica en su subárea; un área cubre sus subáreas solo como "área". */
    function refMatchesRow(ref, row, deps) {
        if (!ref || !row || !row.ref) return false;
        if (ref === row.ref) return true;
        if (ref.indexOf("concept:") === 0 && row.group === "fund" && deps && deps.fund) {
            var c = deps.fund.getConcept(ref.slice(8));
            if (!c) return false;
            if (row.level === 2) return c.area === row.area && c.sub === row.sub;
            return c.area === row.area;
        }
        // Una subárea marcada también se ve (atenuada) en la fila del área.
        if (row.level === 1 && ref.indexOf(row.ref + "/") === 0) return true;
        if (row.level === 1 && row.group === "tl" && deps && deps.tactical && deps.tactical.getEntry) {
            var e = deps.tactical.getEntry(ref.slice(3));
            return !!e && ref.indexOf("tl:") === 0 && e.area === row.area;
        }
        return false;
    }

    /** Orden para elegir lo "más fuerte" cuando varios contenidos caen en la misma celda. */
    var PRIORITY_RANK = { principal: 5, secundario: 4, introduccion: 3, evaluacion: 3, mantenimiento: 2 };

    function cellFrom(items, row, deps) {
        var hits = items.filter(function (x) { return refMatchesRow(x.ref, row, deps); });
        if (!hits.length) return null;
        hits.sort(function (x, y) { return (PRIORITY_RANK[y.prioridad] || 0) - (PRIORITY_RANK[x.prioridad] || 0); });
        var h = hits[0];
        return { fase: h.fase || "", prioridad: h.prioridad || "", nota: h.nota || "", inherited: h.ref !== row.ref, items: hits };
    }

    /**
     * Columnas: "ciclos" (uno por ciclo), "meses" o "semanas". Cada celda toma los contenidos del ciclo
     * (o de la semana, si se definieron aparte) que caen en esa fila.
     */
    function buildMatrix(plan, deps, opts) {
        opts = opts || {};
        var by = opts.by || "ciclos";
        var cs = (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var cols = [];
        if (by === "ciclos") {
            cols = cs.map(function (c) { return { id: c.id, label: c.nombre, ini: c.fecha_inicio, fin: c.fecha_fin, items: c.contenidos || [] }; });
        } else if (by === "meses" && isDate(plan.fecha_inicio) && isDate(plan.fecha_fin)) {
            for (var m = plan.fecha_inicio.slice(0, 7) + "-01"; m <= plan.fecha_fin; m = fromUTC(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 1))) {
                var mi = maxD(m, plan.fecha_inicio), mf = minD(addDays(fromUTC(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 1)), -1), plan.fecha_fin);
                // El mes toma los contenidos del ciclo con más días dentro de ese mes.
                var best = null, bestDays = 0;
                cs.forEach(function (c) {
                    if (!overlap(c.fecha_inicio, c.fecha_fin, mi, mf)) return;
                    var dd = diffDays(maxD(c.fecha_inicio, mi), minD(c.fecha_fin, mf)) + 1;
                    if (dd > bestDays) { best = c; bestDays = dd; }
                });
                cols.push({ id: m.slice(0, 7), label: cap(MONTHS[+m.slice(5, 7) - 1]).slice(0, 3) + " " + m.slice(2, 4), ini: mi, fin: mf, items: best ? best.contenidos || [] : [], ciclo: best ? best.id : null });
            }
        } else if (by === "semanas") {
            weeksOf(plan, { slots: [], competitions: [] }).forEach(function (w) {
                var c = cs.filter(function (x) { return overlap(x.fecha_inicio, x.fecha_fin, w.inicio, w.fin); })[0];
                var own = w.data && Array.isArray(w.data.contenidos) && w.data.contenidos.length ? w.data.contenidos : null;
                cols.push({ id: w.id, label: "S" + w.numero, ini: w.inicio, fin: w.fin, items: own || (c ? c.contenidos || [] : []), ciclo: c ? c.id : null, propia: !!own });
            });
        }
        var rows = contentRows(deps);
        var cells = {};
        rows.forEach(function (r) {
            if (r.header) return;
            cols.forEach(function (col) {
                var cell = cellFrom(col.items, r, deps);
                if (cell) cells[r.ref + "|" + col.id] = cell;
            });
        });
        return { by: by, rows: rows, cols: cols, cells: cells };
    }

    /** Trayectoria de un contenido en la temporada (planificación en espiral, sección 18). */
    function spiral(plan, ref, deps) {
        return (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; }).map(function (c) {
            var hit = (c.contenidos || []).filter(function (x) { return x.ref === ref || refMatchesRow(x.ref, { ref: ref, level: ref.indexOf("/") > 0 ? 2 : 1, group: ref.split(":")[0], area: ref.split(":")[1] ? ref.split(":")[1].split("/")[0] : "", sub: ref.split("/")[1] }, deps); })[0];
            return hit ? { ciclo: c.id, nombre: c.nombre, fase: hit.fase, prioridad: hit.prioridad, nota: hit.nota || "" } : null;
        }).filter(Boolean);
    }

    // ------------------------------------------------------------------
    // Ejercicios relacionados (sección 23): catálogo canónico, sin IA
    // ------------------------------------------------------------------
    /**
     * items: BasketExercises.collect(articles). Ex: BasketExercises. Devuelve [{ item, motivo, prioridad }]
     * ordenado por prioridad del contenido en el ciclo. Filtra por las condiciones del equipo cuando se piden.
     */
    function recommendExercises(ciclo, items, Ex, deps, opts) {
        opts = opts || {};
        if (!Ex || !ciclo) return [];
        var out = [], seen = {};
        var conts = (ciclo.contenidos || []).slice().sort(function (x, y) { return (PRIORITY_RANK[y.prioridad] || 0) - (PRIORITY_RANK[x.prioridad] || 0); });
        conts.forEach(function (ct) {
            var p = String(ct.ref || "").split(":");
            var f = {};
            if (p[0] === "fund") { var ap = p[1].split("/"); if (ap[1]) f.subarea = ap[0] + "/" + ap[1]; else f.area = ap[0]; }
            else if (p[0] === "concept") f.concepto = p[1];
            else if (p[0] === "tl") {
                var T = deps && deps.tactical;
                var e = T && T.getEntry && T.getEntry(p[1]);
                var arts = e && e.article ? [e.article] : T && T.getArea && T.getArea(p[1]) ? (T.ENTRIES || []).filter(function (x) { return x.area === p[1] && x.article; }).map(function (x) { return x.article; }) : [];
                items.filter(function (it) { return arts.indexOf(it.article.id) >= 0; }).forEach(function (it) { add(it, ct); });
                return;
            } else return;
            if (opts.jugadores) f.jugadores = opts.jugadores;
            if (opts.cancha) f.cancha = opts.cancha;
            if (opts.aros) f.aros = opts.aros;
            Ex.filterList(items, f).forEach(function (it) { add(it, ct); });
        });
        function add(it, ct) {
            if (seen[it.key]) return;
            seen[it.key] = true;
            out.push({ item: it, ref: ct.ref, prioridad: ct.prioridad || "", motivo: refLabel(ct.ref, deps) });
        }
        return out;
    }

    // ------------------------------------------------------------------
    // Vínculo con Training Lab (secciones 21 y 22)
    // ------------------------------------------------------------------
    function isLinked(t, plan) {
        if (!t || t.deleted || t.deleted_at) return false;
        if (t.season_ref && String(t.season_ref.plan_id) === String(plan.id)) return true;
        // Vínculo anterior: el entrenamiento se asoció a un ciclo de esta planificación desde el editor.
        return t.ciclo_id != null && (plan.ciclos || []).some(function (c) { return String(c.id) === String(t.ciclo_id); });
    }
    function linkedTrainings(plan, trainings) {
        return (trainings || []).filter(function (t) { return isLinked(t, plan); });
    }

    /**
     * Ubica cada entrenamiento vinculado en un espacio: primero por season_ref.slot (si la fecha sigue
     * coincidiendo), después por fecha libre. Lo que queda afuera se informa como "fuera de los espacios".
     * Devuelve { bySlot: { slotId: training }, unplaced: [training], placedIds: {} }.
     */
    function mapTrainingsToSlots(plan, avail, trainings) {
        var linked = linkedTrainings(plan, trainings);
        var slots = (avail.slots || []);
        var byId = {};
        slots.forEach(function (s) { byId[s.id] = s; });
        var bySlot = {}, placed = {};
        linked.forEach(function (t) {
            var sid = t.season_ref && t.season_ref.slot;
            if (sid && byId[sid] && byId[sid].fecha === t.fecha && !bySlot[sid]) { bySlot[sid] = t; placed[t.id] = sid; }
        });
        linked.forEach(function (t) {
            if (placed[t.id] || !t.fecha) return;
            var s = slots.filter(function (x) { return x.fecha === t.fecha && !bySlot[x.id] && !x.excluido; })[0];
            if (s) { bySlot[s.id] = t; placed[t.id] = s.id; }
        });
        return { bySlot: bySlot, unplaced: linked.filter(function (t) { return !placed[t.id]; }), placed: placed, linked: linked };
    }

    function contentLabels(items, deps, max) {
        return (items || []).slice().sort(function (x, y) { return (PRIORITY_RANK[y.prioridad] || 0) - (PRIORITY_RANK[x.prioridad] || 0); }).slice(0, max || 8).map(function (x) {
            var pr = PRIORITY_BY_ID[x.prioridad];
            return refLabel(x.ref, deps) + (pr ? " (" + pr[1].toLowerCase() + ")" : "");
        });
    }

    /**
     * Datos para crear un entrenamiento en Training Lab desde un espacio. Todo queda editable allá.
     * Devuelve { data (para newTraining), extra (campos que se agregan después) }.
     */
    function trainingSeed(plan, slot, ciclo, deps) {
        var w = (plan.semanas || {})[slot.semana] || {};
        var dayFocus = w.dias && w.dias[slot.fecha] ? String(w.dias[slot.fecha]) : "";
        var focus = dayFocus || (w.foco ? String(w.foco) : "") || cycleFocus(ciclo) || "";
        var conts = contentLabels((w.contenidos && w.contenidos.length ? w.contenidos : (ciclo && ciclo.contenidos)) || [], deps, 8);
        if (!focus && ciclo) {
            // Sin foco escrito: se usa el contenido marcado como foco principal del ciclo (si hay).
            var mainC = (ciclo.contenidos || []).filter(function (x) { return x && x.prioridad === "principal"; })[0];
            if (mainC) focus = refLabel(mainC.ref, deps) || "";
        }
        var objs = [];
        if (w.objetivos) objs.push(String(w.objetivos));
        (ciclo && ciclo.objetivo_ids || []).forEach(function (oid) {
            var o = (plan.objetivos || []).filter(function (x) { return x.id === oid; })[0];
            if (o && o.nombre) objs.push(o.nombre);
        });
        var ctx = plan.contexto || {};
        var cond = {};
        if (num(plan.jugadores) > 0) cond.jugadores = Math.round(num(plan.jugadores));
        if (ctx.cancha === "completa" || ctx.cancha === "media") cond.espacio = ctx.cancha === "completa" ? "full" : "half";
        if (num(ctx.aros) > 0) cond.aros = Math.round(num(ctx.aros));
        if (Array.isArray(ctx.materiales) && ctx.materiales.length) cond.materiales = ctx.materiales.slice();
        var fechaTxt = DOW_NAMES[slot.dow] + " " + +slot.fecha.slice(8, 10) + "/" + +slot.fecha.slice(5, 7);
        return {
            data: {
                nombre: (plan.categoria || plan.equipo || "Entrenamiento") + " · " + fechaTxt + (focus ? " · " + focus : ""),
                fecha: slot.fecha,
                hora: slot.hora || "",
                categoria: plan.categoria || plan.equipo || "",
                duracion_objetivo: slot.minutos || null,
                objetivo: focus,
                condiciones: Object.keys(cond).length ? cond : null
            },
            extra: {
                ciclo_id: ciclo ? ciclo.id : null,
                season_ref: { plan_id: plan.id, ciclo_id: ciclo ? ciclo.id : null, slot: slot.id, semana: slot.semana },
                secundarios: objs.slice(0, 6),
                contenidos: conts
            }
        };
    }

    /** Vista previa de una creación en grupo: qué espacios reciben borrador y cuáles se saltean (sin duplicar). */
    function bulkPreview(slots, mapping) {
        var crear = [], saltear = [];
        (slots || []).forEach(function (s) {
            if (s.excluido) { saltear.push({ slot: s, motivo: s.excluido.motivo }); return; }
            if (mapping.bySlot[s.id]) { saltear.push({ slot: s, motivo: "Ya tiene entrenamiento" }); return; }
            crear.push(s);
        });
        return { crear: crear, saltear: saltear };
    }

    // ------------------------------------------------------------------
    // Seguimiento básico: previsto vs. vinculado (la comparación completa es de la fase 4)
    // ------------------------------------------------------------------
    function execution(plan, avail, trainings, today) {
        var map = mapTrainingsToSlots(plan, avail, trainings);
        var linked = map.linked;
        var t0 = today || todayISO();
        var past = (avail.slots || []).filter(function (s) { return !s.excluido && s.fecha < t0; });
        var done = linked.filter(function (t) { return t.estado === "realizado"; });
        var cancelled = linked.filter(function (t) { return t.estado === "cancelado"; });
        var remaining = (avail.slots || []).filter(function (s) { return !s.excluido && s.fecha >= t0; });
        return {
            previstas: (avail.stats || {}).disponibles || 0,
            vinculadas: linked.length,
            realizadas: done.length,
            canceladas: cancelled.length,
            pasadas: past.length,
            restantes: remaining.length,
            minutosRestantes: remaining.reduce(function (t, s) { return t + s.minutos; }, 0),
            mapping: map
        };
    }

    /** ¿Dónde estamos? (sección 12): ciclo actual, siguiente, próximas competencias y evaluaciones. */
    function nowInfo(plan, avail, today) {
        var t = today || todayISO();
        var cs = (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var current = cs.filter(function (c) { return inRange(t, c.fecha_inicio, c.fecha_fin); })[0] || null;
        var next = cs.filter(function (c) { return c.fecha_inicio > t; })[0] || null;
        var evs = (plan.eventos || []).filter(function (e) { return isDate(e.fecha) && eventEnd(e) >= t; }).sort(function (x, y) { return x.fecha < y.fecha ? -1 : 1; });
        var state = !isDate(plan.fecha_inicio) ? "sin_fechas" : t < plan.fecha_inicio ? "antes" : t > plan.fecha_fin ? "despues" : "durante";
        var week = state === "durante" ? Math.floor(diffDays(weekStart(plan.fecha_inicio), t) / 7) + 1 : null;
        return {
            estado: state, semana: week, hoy: t,
            actual: current, siguiente: next,
            competencias: evs.filter(isCompetition).slice(0, 5),
            evaluaciones: evs.filter(function (e) { return e.tipo === "evaluacion"; }).slice(0, 3)
        };
    }

    // ------------------------------------------------------------------
    // Fase 4 · Planificado, practicado y observado
    // ------------------------------------------------------------------
    function normTxt(v) { return String(v || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }

    /** Ciclo al que pertenece un entrenamiento vinculado: el de su vínculo o, si no tiene, el de su fecha. */
    function cycleOfTraining(plan, t) {
        var id = t.season_ref && t.season_ref.ciclo_id != null ? t.season_ref.ciclo_id : t.ciclo_id;
        var c = id != null ? (plan.ciclos || []).filter(function (x) { return String(x.id) === String(id); })[0] : null;
        if (c) return c;
        return t.fecha ? (plan.ciclos || []).filter(function (x) { return isDate(x.fecha_inicio) && inRange(t.fecha, x.fecha_inicio, x.fecha_fin); })[0] || null : null;
    }

    /**
     * Mapa de claves de ejercicio → contenidos (refs) a los que pertenece, para los contenidos pedidos.
     * Usa el mismo filtro del catálogo que las recomendaciones: un ejercicio "practica" un contenido si la
     * biblioteca lo clasifica en esa área, subárea o concepto.
     */
    function exerciseRefIndex(refs, items, Ex, deps) {
        var idx = {};
        if (!Ex || !items) return idx;
        (refs || []).forEach(function (ref) {
            recommendExercises({ contenidos: [{ ref: ref, prioridad: "principal" }] }, items, Ex, deps, {}).forEach(function (r) {
                (idx[r.item.key] = idx[r.item.key] || []).push(ref);
            });
        });
        return idx;
    }

    /**
     * Contenidos practicados en un entrenamiento (solo cuenta si está "realizado"): los que figuran en sus
     * contenidos de trabajo (texto que empieza con el nombre del contenido) o en las actividades que vienen
     * de la biblioteca. Devuelve [refs]. No dice nada del aprendizaje.
     */
    function practicedRefs(t, refs, deps, exIndex) {
        if (!t || t.estado !== "realizado") return [];
        var out = {};
        var texts = (t.objetivos && Array.isArray(t.objetivos.contenidos) ? t.objetivos.contenidos : []).map(normTxt);
        (refs || []).forEach(function (ref) {
            var lab = normTxt(refLabel(ref, deps));
            if (lab && texts.some(function (x) { return x === lab || x.indexOf(lab + " (") === 0; })) out[ref] = true;
        });
        var skipped = t.evaluacion && Array.isArray(t.evaluacion.omitidos) ? t.evaluacion.omitidos.map(String) : [];
        (t.bloques || []).forEach(function (b) {
            if (skipped.indexOf(String(b.id)) >= 0) return;
            var r = b.academy_ref;
            var key = r && (r.exercise_key || (r.article_id && r.exercise_id ? r.article_id + ":" + r.exercise_id : null));
            (key && exIndex && exIndex[key] || []).forEach(function (ref) { out[ref] = true; });
        });
        return Object.keys(out);
    }

    /**
     * Balance de un ciclo: lo previsto (espacios), lo vinculado, lo realizado, los minutos y cada contenido
     * planificado con cuántas sesiones realizadas lo practicaron y lo observado en la evaluación del ciclo.
     * TL: BasketTrainingLabCore (para la duración real). Ex/items: biblioteca (opcional).
     */
    function cycleReport(plan, ciclo, avail, trainings, opts) {
        opts = opts || {};
        var deps = opts.deps, TL = opts.TL;
        var today = opts.today || todayISO();
        var ok = avail && avail.ok && isDate(ciclo.fecha_inicio) && isDate(ciclo.fecha_fin);
        var st = ok ? rangeStats(avail, ciclo.fecha_inicio, ciclo.fecha_fin) : { sesiones: 0, minutos: 0, semanas: 0, partidos: 0 };
        var linked = linkedTrainings(plan, trainings).filter(function (t) { var c = cycleOfTraining(plan, t); return c && String(c.id) === String(ciclo.id); });
        var done = linked.filter(function (t) { return t.estado === "realizado"; });
        var cancelled = linked.filter(function (t) { return t.estado === "cancelado"; });
        var pastSlots = ok ? avail.slots.filter(function (s) { return !s.excluido && s.fecha < today && inRange(s.fecha, ciclo.fecha_inicio, ciclo.fecha_fin); }) : [];
        var map = ok ? mapTrainingsToSlots(plan, avail, trainings) : { bySlot: {} };
        var sinRegistro = pastSlots.filter(function (s) { var t = map.bySlot[s.id]; return !t || (t.estado !== "realizado" && t.estado !== "cancelado"); }).length;
        var planned = 0, real = 0, realKnown = 0;
        linked.forEach(function (t) { if (t.estado !== "cancelado") planned += num(t.duracion_objetivo); });
        done.forEach(function (t) { var m = TL && TL.realMinutesOf ? TL.realMinutesOf(t) : null; if (m != null) { real += m; realKnown++; } });
        var refs = (ciclo.contenidos || []).map(function (x) { return x.ref; });
        var exIndex = opts.Ex && opts.items ? exerciseRefIndex(refs, opts.items, opts.Ex, deps) : null;
        var count = {};
        done.forEach(function (t) { practicedRefs(t, refs, deps, exIndex).forEach(function (r) { count[r] = (count[r] || 0) + 1; }); });
        var ev = ciclo.evaluacion || null;
        var contenidos = (ciclo.contenidos || []).map(function (x) {
            return { ref: x.ref, label: refLabel(x.ref, deps), prioridad: x.prioridad, fase: x.fase, practicado: count[x.ref] || 0, observado: ev && ev.contenidos ? ev.contenidos[x.ref] || "" : "" };
        });
        var res = TL && TL.objectiveResults ? TL.objectiveResults(done) : null;
        return {
            previstas: st.sesiones, minutosPrevistos: st.minutos, semanas: st.semanas, partidos: st.partidos,
            vinculadas: linked.length, realizadas: done.length, canceladas: cancelled.length,
            pasadas: pastSlots.length, sinRegistro: sinRegistro,
            minutosPlanificados: planned, minutosReales: real, sesionesConDuracionReal: realKnown,
            contenidos: contenidos, objetivosSesion: res, evaluacion: ev
        };
    }

    var CYCLE_DECISIONS = [["avanzar", "Avanzar según lo previsto"], ["consolidar", "Consolidar antes de avanzar"], ["repetir", "Repetir contenidos en el próximo ciclo"], ["ajustar", "Ajustar la planificación"]];

    /**
     * Guarda la evaluación de un ciclo. ev = { fecha, decision, contenidos: { ref: estado (DIAG_STATES) },
     * objetivos: { id: estado (OBJECTIVE_STATES) }, logros, dificultades, ajustes, notas, cerrar }.
     * El estado de cada objetivo de la temporada se actualiza con lo que el entrenador marcó y queda en su
     * historial (fecha, ciclo, estado). Nada se deduce de forma automática.
     */
    function applyCycleEvaluation(plan, cid, ev, now) {
        var p = clone(plan);
        var c = (p.ciclos || []).filter(function (x) { return String(x.id) === String(cid); })[0];
        if (!c) return p;
        var when = now || new Date().toISOString();
        var validDiag = DIAG_STATES.map(function (x) { return x[0]; });
        var validObj = OBJECTIVE_STATES.map(function (x) { return x[0]; });
        var conts = {};
        Object.keys(ev.contenidos || {}).forEach(function (k) { if (validDiag.indexOf(ev.contenidos[k]) >= 0 && ev.contenidos[k]) conts[k] = ev.contenidos[k]; });
        var objs = {};
        Object.keys(ev.objetivos || {}).forEach(function (k) { if (validObj.indexOf(ev.objetivos[k]) >= 0) objs[k] = ev.objetivos[k]; });
        var txt = function (v) { return String(v || "").trim().slice(0, 2000); };
        c.evaluacion = {
            fecha: isDate(ev.fecha) ? ev.fecha : when.slice(0, 10),
            decision: CYCLE_DECISIONS.some(function (d) { return d[0] === ev.decision; }) ? ev.decision : "",
            contenidos: conts, objetivos: objs,
            logros: txt(ev.logros), dificultades: txt(ev.dificultades), ajustes: txt(ev.ajustes), notas: txt(ev.notas),
            actualizado: when
        };
        if (ev.cerrar) c.estado = "cerrado";
        (p.objetivos || []).forEach(function (o) {
            if (!objs.hasOwnProperty(String(o.id)) && !objs.hasOwnProperty(o.id)) return;
            var st = objs[o.id] != null ? objs[o.id] : objs[String(o.id)];
            o.historial = (Array.isArray(o.historial) ? o.historial : []).filter(function (h) { return String(h.ciclo) !== String(c.id); });
            o.historial.push({ fecha: c.evaluacion.fecha, ciclo: c.id, estado: st });
            o.historial.sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0; });
            o.estado = o.historial[o.historial.length - 1].estado;
        });
        return p;
    }

    /**
     * Capas de la matriz (sección 17): "planificado" (exposición prevista, buildMatrix), "practicado"
     * (sesiones realizadas que trabajaron el contenido) y "observado" (estado marcado en la evaluación del
     * ciclo). Devuelve { cells: { "ref|colId": { practicado, observado } } } para las mismas columnas.
     */
    function matrixLayers(plan, mx, avail, trainings, opts) {
        opts = opts || {};
        var deps = opts.deps;
        var cells = {};
        var allRefs = [];
        (plan.ciclos || []).forEach(function (c) { (c.contenidos || []).forEach(function (x) { if (allRefs.indexOf(x.ref) < 0) allRefs.push(x.ref); }); });
        var exIndex = opts.Ex && opts.items ? exerciseRefIndex(allRefs, opts.items, opts.Ex, deps) : null;
        var done = linkedTrainings(plan, trainings).filter(function (t) { return t.estado === "realizado" && isDate(t.fecha); });
        var rowsByRef = {};
        mx.rows.forEach(function (r) { if (!r.header) rowsByRef[r.ref] = r; });
        done.forEach(function (t) {
            var col = mx.cols.filter(function (c) { return inRange(t.fecha, c.ini, c.fin); })[0];
            if (!col) return;
            practicedRefs(t, allRefs, deps, exIndex).forEach(function (ref) {
                mx.rows.forEach(function (r) {
                    if (r.header) return;
                    if (r.ref !== ref && !refMatchesRow(ref, r, deps)) return;
                    var k = r.ref + "|" + col.id;
                    var cell = cells[k] || (cells[k] = { practicado: 0, observado: "", sesiones: {} });
                    if (!cell.sesiones[t.id]) { cell.sesiones[t.id] = true; cell.practicado++; }
                });
            });
        });
        (plan.ciclos || []).forEach(function (c) {
            var ev = c.evaluacion;
            if (!ev || !ev.contenidos) return;
            mx.cols.forEach(function (col) {
                var cid = mx.by === "ciclos" ? col.id : col.ciclo;
                if (String(cid) !== String(c.id)) return;
                Object.keys(ev.contenidos).forEach(function (ref) {
                    mx.rows.forEach(function (r) {
                        if (r.header || (r.ref !== ref && !refMatchesRow(ref, r, deps))) return;
                        var k = r.ref + "|" + col.id;
                        var cell = cells[k] || (cells[k] = { practicado: 0, observado: "", sesiones: {} });
                        if (r.ref === ref || !cell.observado) cell.observado = ev.contenidos[ref];
                    });
                });
            });
        });
        Object.keys(cells).forEach(function (k) { delete cells[k].sesiones; });
        return { cells: cells };
    }

    // ------------------------------------------------------------------
    // Fase 4 · Versiones y cierre
    // ------------------------------------------------------------------
    var MAX_VERSIONS = 10;

    /** Guarda una versión (copia sin las versiones anteriores). Se conservan las últimas 10. */
    function snapshot(plan, label, now) {
        var p = clone(plan);
        var when = now || new Date().toISOString();
        var copy = clone(plan);
        delete copy.versiones;
        delete copy.legacy;
        p.versiones = (Array.isArray(p.versiones) ? p.versiones : []).concat([{ id: "v" + Date.parse(when).toString(36) + (p.versiones || []).length, fecha: when, nombre: String(label || "Versión").slice(0, 120), datos: copy }]);
        if (p.versiones.length > MAX_VERSIONS) p.versiones = p.versiones.slice(p.versiones.length - MAX_VERSIONS);
        return p;
    }

    /**
     * Vuelve a una versión. Antes guarda el estado actual como versión ("Antes de restaurar…"), así que
     * restaurar también se puede deshacer. Los entrenamientos no se tocan.
     */
    function restoreVersion(plan, vid, now) {
        var v = (plan.versiones || []).filter(function (x) { return x.id === vid; })[0];
        if (!v) return null;
        var withBackup = snapshot(plan, "Antes de restaurar «" + v.nombre + "»", now);
        var restored = clone(v.datos);
        restored.id = plan.id;
        restored.versiones = withBackup.versiones;
        return restored;
    }

    /** Diferencias principales entre una versión y el plan actual (para mostrar antes de restaurar). */
    function versionDiff(a, b) {
        var ids = function (l) { return (l || []).map(function (x) { return String(x.id); }); };
        var ca = ids(a.ciclos), cb = ids(b.ciclos);
        var changedDates = (b.ciclos || []).filter(function (c) { var o = (a.ciclos || []).filter(function (x) { return String(x.id) === String(c.id); })[0]; return o && (o.fecha_inicio !== c.fecha_inicio || o.fecha_fin !== c.fecha_fin); }).length;
        return {
            ciclosAgregados: cb.filter(function (x) { return ca.indexOf(x) < 0; }).length,
            ciclosQuitados: ca.filter(function (x) { return cb.indexOf(x) < 0; }).length,
            ciclosConOtrasFechas: changedDates,
            eventos: (b.eventos || []).length - (a.eventos || []).length,
            objetivos: (b.objetivos || []).length - (a.objetivos || []).length,
            fechas: a.fecha_inicio !== b.fecha_inicio || a.fecha_fin !== b.fecha_fin
        };
    }

    /** Balance de la temporada completa (cierre): totales, ciclos, objetivos y contenidos. */
    function seasonReport(plan, avail, trainings, opts) {
        opts = opts || {};
        var cs = (plan.ciclos || []).filter(function (c) { return isDate(c.fecha_inicio) && isDate(c.fecha_fin); }).slice().sort(function (x, y) { return x.fecha_inicio < y.fecha_inicio ? -1 : 1; });
        var ciclos = cs.map(function (c) { return { ciclo: c, rep: cycleReport(plan, c, avail, trainings, opts) }; });
        var ex = avail && avail.ok ? execution(plan, avail, trainings, opts.today) : null;
        var tot = { previstas: avail && avail.ok ? avail.stats.disponibles : 0, minutosPrevistos: avail && avail.ok ? avail.stats.minutos : 0, vinculadas: ex ? ex.vinculadas : 0, realizadas: ex ? ex.realizadas : 0, canceladas: ex ? ex.canceladas : 0, minutosReales: 0, sesionesConDuracionReal: 0, ciclosEvaluados: 0, sinRegistro: 0 };
        ciclos.forEach(function (x) { tot.minutosReales += x.rep.minutosReales; tot.sesionesConDuracionReal += x.rep.sesionesConDuracionReal; tot.sinRegistro += x.rep.sinRegistro; if (x.ciclo.evaluacion) tot.ciclosEvaluados++; });
        var objetivos = (plan.objetivos || []).map(function (o) { return { objetivo: o, estado: o.estado || "no_evaluado", historial: o.historial || [] }; });
        var porEstado = {};
        OBJECTIVE_STATES.forEach(function (s) { porEstado[s[0]] = 0; });
        objetivos.forEach(function (x) { porEstado[x.estado] = (porEstado[x.estado] || 0) + 1; });
        var comps = (plan.eventos || []).filter(isCompetition);
        return {
            totales: tot, ciclos: ciclos, objetivos: objetivos, objetivosPorEstado: porEstado,
            competencias: comps.length, competenciasConResultado: comps.filter(function (e) { return String(e.resultado || "").trim(); }).length,
            evaluacionesProgramadas: (plan.eventos || []).filter(function (e) { return e.tipo === "evaluacion"; }).length
        };
    }

    /** Cierre de temporada: la marca como finalizada con las conclusiones del entrenador y guarda una versión. */
    function closeSeason(plan, data, now) {
        var when = now || new Date().toISOString();
        var p = snapshot(plan, "Cierre de temporada", when);
        var txt = function (v) { return String(v || "").trim().slice(0, 3000); };
        p.cierre = { fecha: when.slice(0, 10), logros: txt(data.logros), pendientes: txt(data.pendientes), recomendaciones: txt(data.recomendaciones), notas: txt(data.notas) };
        p.estado = "finalizada";
        return p;
    }

    // ------------------------------------------------------------------
    // Fase 3 · Plantillas de temporada
    // ------------------------------------------------------------------
    /**
     * Plantilla reutilizable a partir de una temporada: estructura (etapas, ciclos, contenidos, recursos,
     * progresión, presupuesto), días de entrenamiento y objetivos, con fechas relativas al inicio.
     * No copia calendario, diagnóstico, evaluaciones, versiones ni vínculos con entrenamientos.
     */
    function templateFromPlan(plan, opts) {
        opts = opts || {};
        var A = plan.fecha_inicio;
        var rel = function (d) { return isDate(d) && isDate(A) ? diffDays(A, d) : null; };
        var oid = {};
        var objetivos = (plan.objetivos || []).map(function (o, i) { var id = "o" + (i + 1); oid[String(o.id)] = id; var x = clone(o); x.id = id; x.estado = "no_evaluado"; delete x.historial; x.ciclos = []; return x; });
        var pid = {};
        var periodos = (plan.periodos || []).map(function (p, i) { var id = "p" + (i + 1); pid[String(p.id)] = id; var x = clone(p); x.id = id; x.ini = rel(p.fecha_inicio); x.fin = rel(p.fecha_fin); delete x.fecha_inicio; delete x.fecha_fin; return x; });
        periodos.forEach(function (x) { if (x.parent_id != null) x.parent_id = pid[String(x.parent_id)] || null; });
        var ciclos = (plan.ciclos || []).map(function (c, i) {
            var x = clone(c);
            x.id = "c" + (i + 1);
            x.ini = rel(c.fecha_inicio); x.fin = rel(c.fecha_fin);
            delete x.fecha_inicio; delete x.fecha_fin; delete x.evaluacion; delete x.foco_anterior;
            x.estado = "planificado";
            x.periodo_id = c.periodo_id != null ? pid[String(c.periodo_id)] || null : null;
            x.objetivo_ids = (c.objetivo_ids || []).map(function (id) { return oid[String(id)]; }).filter(Boolean);
            return x;
        });
        ciclos.forEach(function (c) { c.objetivo_ids.forEach(function (id) { var o = objetivos.filter(function (y) { return y.id === id; })[0]; if (o) o.ciclos.push(c.id); }); });
        return {
            id: opts.id, es_plantilla: true, estado: "plantilla", version: 2,
            nombre: String(opts.nombre || ("Plantilla · " + (plan.nombre || "temporada"))).slice(0, 140),
            descripcion: String(opts.descripcion || "").slice(0, 600),
            categoria: plan.categoria || "", modelo: plan.modelo, modo: plan.modo, semanas_ciclo: plan.semanas_ciclo,
            duracion_dias: isDate(plan.fecha_inicio) && isDate(plan.fecha_fin) ? diffDays(plan.fecha_inicio, plan.fecha_fin) + 1 : null,
            contexto: clone(plan.contexto || {}), disponibilidad: clone(plan.disponibilidad || { dias: [] }),
            objetivos: objetivos, periodos: periodos, ciclos: ciclos,
            origen: { plan_id: plan.id, nombre: plan.nombre || "" },
            created_at: opts.now, updated_at: opts.now
        };
    }

    function isTemplate(p) { return !!(p && (p.es_plantilla || p.estado === "plantilla")); }

    /**
     * Nueva temporada (borrador) desde una plantilla, con fechas nuevas. Las etapas y ciclos se ubican con
     * sus días relativos; lo que queda fuera de la temporada nueva se recorta o se omite y se informa.
     * Devuelve { plan, notas: [texto] }.
     */
    function planFromTemplate(tpl, data, opts) {
        opts = opts || {};
        var A = data.fecha_inicio, B = data.fecha_fin;
        var notas = [];
        var ids = {};
        var nid = opts.newId || newId;
        var place = function (x, label) {
            if (x.ini == null || x.fin == null) return null;
            var a = addDays(A, x.ini), b = addDays(A, x.fin);
            if (a > B) { notas.push("«" + label + "» quedó fuera de la nueva temporada y no se incluyó."); return null; }
            if (b > B) { notas.push("«" + label + "» se recortó al " + B + "."); b = B; }
            return [a, b];
        };
        var periodos = [];
        (tpl.periodos || []).forEach(function (p) {
            var r = place(p, p.nombre);
            if (!r) return;
            var x = clone(p); delete x.ini; delete x.fin;
            x.id = ids[p.id] = nid("p"); x.fecha_inicio = r[0]; x.fecha_fin = r[1];
            periodos.push(x);
        });
        periodos.forEach(function (x) { if (x.parent_id != null) x.parent_id = ids[x.parent_id] || null; });
        var objetivos = (tpl.objetivos || []).map(function (o) { var x = clone(o); x.id = ids[o.id] = nid("o"); x.ciclos = []; x.estado = "no_evaluado"; return x; });
        var ciclos = [];
        (tpl.ciclos || []).forEach(function (c) {
            var r = place(c, c.nombre);
            if (!r) return;
            var x = clone(c); delete x.ini; delete x.fin;
            x.id = ids[c.id] = nid("c"); x.fecha_inicio = r[0]; x.fecha_fin = r[1];
            x.periodo_id = c.periodo_id != null ? ids[c.periodo_id] || null : null;
            x.objetivo_ids = (c.objetivo_ids || []).map(function (id) { return ids[id]; }).filter(Boolean);
            ciclos.push(x);
        });
        ciclos.forEach(function (c) { c.objetivo_ids.forEach(function (id) { var o = objetivos.filter(function (y) { return y.id === id; })[0]; if (o) o.ciclos.push(c.id); }); });
        if (tpl.duracion_dias && isDate(A) && isDate(B) && diffDays(A, B) + 1 > tpl.duracion_dias) notas.push("La temporada nueva es más larga que la plantilla: el final queda sin ciclos para que lo completes.");
        var p = newPlan({
            nombre: data.nombre || tpl.nombre.replace(/^Plantilla · /, ""), categoria: data.categoria != null ? data.categoria : tpl.categoria,
            fecha_inicio: A, fecha_fin: B, modelo: tpl.modelo, modo: tpl.modo
        }, { id: opts.id });
        p.semanas_ciclo = tpl.semanas_ciclo;
        p.modo = tpl.modo === "avanzado" ? "avanzado" : "simple";
        p.contexto = clone(tpl.contexto || {});
        p.disponibilidad = clone(tpl.disponibilidad || { dias: [] });
        p.periodos = periodos; p.ciclos = ciclos; p.objetivos = objetivos;
        p.plantilla_origen = { id: tpl.id, nombre: tpl.nombre };
        p.estado = "borrador";
        p.asistente_paso = 1;
        return { plan: p, notas: notas };
    }

    // ------------------------------------------------------------------
    // Fase 6 · Volumen y carga (secciones 27 y 28). Descriptivo: sin umbrales de riesgo ni diagnósticos.
    // ------------------------------------------------------------------
    var LOAD_CHANGE_NOTICE = 30; // % de cambio en minutos previstos entre semanas que se señala como aviso organizativo

    function intensityValue(v) {
        if (v == null || String(v).trim() === "") return null;
        var n = Number(String(v).replace(",", "."));
        if (!isFinite(n) || n < 0 || n > 10) return null;
        return Math.round(n * 2) / 2;
    }

    /** Intensidad prevista de una semana: la propia de la semana o, si no tiene, la del ciclo. Nunca un valor inventado. */
    function plannedIntensity(plan, weekId, fecha) {
        var w = (plan.semanas || {})[weekId];
        var v = w ? intensityValue(w.intensidad) : null;
        if (v != null) return { valor: v, origen: "semana" };
        var c = cycleAt(plan, fecha)[0];
        var cv = c ? intensityValue(c.intensidad) : null;
        return cv != null ? { valor: cv, origen: "ciclo", ciclo: c.id } : { valor: null, origen: null };
    }

    /** Guarda (o borra con null) la intensidad prevista de una semana o de un ciclo. Devuelve una copia. */
    // ------------------------------------------------------------------
    // Shooting Lab (etapa 5): rutinas, objetivos y evaluaciones de lanzamiento vinculados a un ciclo.
    // Solo referencias: los resultados se leen de Shooting Lab y nunca se generan sesiones solas.
    // ------------------------------------------------------------------
    var SHOOTING_EVAL_TYPES = [["inicial", "Evaluación inicial"], ["seguimiento", "Evaluación de seguimiento"], ["final", "Evaluación final"]];

    function normalizeShooting(raw) {
        var x = raw && typeof raw === "object" ? raw : {};
        var ids = function (a) {
            var seen = {};
            return (Array.isArray(a) ? a : []).map(function (v) { return String(v || "").slice(0, 64); }).filter(function (v) {
                if (!v || seen[v]) return false;
                seen[v] = true;
                return true;
            }).slice(0, 40);
        };
        var tipos = SHOOTING_EVAL_TYPES.map(function (t) { return t[0]; });
        var evals = (Array.isArray(x.evaluaciones) ? x.evaluaciones : []).filter(function (e) {
            return e && tipos.indexOf(e.tipo) >= 0 && isDate(e.fecha);
        }).map(function (e) { return { tipo: e.tipo, fecha: e.fecha }; }).slice(0, 12);
        evals.sort(function (a, b) { return a.fecha.localeCompare(b.fecha); });
        return { rutina_ids: ids(x.rutina_ids), goal_ids: ids(x.goal_ids), evaluaciones: evals };
    }

    /** Devuelve una copia del plan con el vínculo de lanzamiento del ciclo actualizado (null lo quita). */
    function setCycleShooting(plan, cycleId, link) {
        var p = clone(plan);
        var c = (p.ciclos || []).filter(function (x) { return String(x.id) === String(cycleId); })[0];
        if (!c) return p;
        var n = link == null ? null : normalizeShooting(link);
        if (!n || (!n.rutina_ids.length && !n.goal_ids.length && !n.evaluaciones.length)) delete c.lanzamiento;
        else c.lanzamiento = n;
        return p;
    }

    function setIntensity(plan, target, id, value) {
        var p = clone(plan);
        var v = intensityValue(value);
        if (target === "ciclo") {
            var c = (p.ciclos || []).filter(function (x) { return String(x.id) === String(id); })[0];
            if (c) { if (v == null) delete c.intensidad; else c.intensidad = v; }
            return p;
        }
        p.semanas = p.semanas || {};
        var w = p.semanas[id] = p.semanas[id] || {};
        if (v == null) delete w.intensidad; else w.intensidad = v;
        return p;
    }

    /**
     * Informe semanal de volumen y carga. opts = { TL, today }.
     * Volumen previsto: espacios disponibles y sus minutos. Carga prevista: minutos previstos × intensidad prevista
     * (estimación del entrenador; null si no la cargó). Carga registrada: suma de session-RPE (minutos reales × RPE)
     * de los entrenamientos vinculados con ambos datos, separando lo informado por jugadores de la estimación del
     * entrenador. Días de descanso: días de la semana (dentro de la temporada) sin sesión disponible ni competencia.
     */
    function loadReport(plan, avail, trainings, opts) {
        opts = opts || {};
        var TL = opts.TL;
        if (!avail || !avail.ok) return { ok: false, semanas: [], meses: [], avisos: [], totales: null };
        var map = mapTrainingsToSlots(plan, avail, trainings || []);
        var comps = (avail.competitions || []);
        var weeks = weeksOf(plan, avail).map(function (w) {
            var slots = avail.slots.filter(function (s) { return !s.excluido && inRange(s.fecha, w.inicio, w.fin); });
            var busy = {};
            slots.forEach(function (s) { busy[s.fecha] = true; });
            var compDays = 0;
            for (var d = w.inicio; d <= w.fin; d = addDays(d, 1)) {
                if (comps.some(function (e) { return eventCovers(e, d); })) { busy[d] = true; compDays++; }
            }
            var days = diffDays(w.inicio, w.fin) + 1;
            var it = plannedIntensity(plan, w.id, w.inicio);
            var done = 0, realMin = 0, realKnown = 0, ua = { jugadores: 0, entrenador: 0 }, withRpe = { jugadores: 0, entrenador: 0 };
            var linked = map.linked.filter(function (t) { return t.fecha && inRange(t.fecha, w.inicio, w.fin); });
            linked.forEach(function (t) {
                if (t.estado !== "realizado") return;
                done++;
                var m = TL && TL.realMinutesOf ? TL.realMinutesOf(t) : null;
                if (m != null) { realMin += m; realKnown++; }
                var l = TL && TL.sessionLoad ? TL.sessionLoad(t) : null;
                if (l) { ua[l.fuente] += l.ua; withRpe[l.fuente]++; }
            });
            return {
                id: w.id, numero: w.numero, inicio: w.inicio, fin: w.fin, ciclos: w.ciclos,
                sesiones: w.sesiones, minutosPrevistos: w.minutos, partidos: w.partidos, diasCompetencia: compDays,
                descanso: days - Object.keys(busy).length, dias: days,
                intensidad: it.valor, intensidadOrigen: it.origen,
                cargaPrevista: it.valor != null ? Math.round(w.minutos * it.valor) : null,
                realizadas: done, minutosReales: realKnown ? realMin : null, sesionesConDuracionReal: realKnown,
                cargaJugadores: withRpe.jugadores ? ua.jugadores : null, sesionesRpeJugadores: withRpe.jugadores,
                cargaEntrenador: withRpe.entrenador ? ua.entrenador : null, sesionesRpeEntrenador: withRpe.entrenador,
                cambioMinutos: null
            };
        });
        var avisos = [];
        for (var i = 1; i < weeks.length; i++) {
            var a = weeks[i - 1], b = weeks[i];
            // Solo semanas completas con actividad prevista: una semana partida al inicio o al final no se compara.
            if (a.dias === 7 && b.dias === 7 && a.minutosPrevistos > 0 && b.minutosPrevistos > 0) {
                b.cambioMinutos = Math.round((b.minutosPrevistos - a.minutosPrevistos) * 100 / a.minutosPrevistos);
                if (Math.abs(b.cambioMinutos) >= LOAD_CHANGE_NOTICE) avisos.push({ tipo: "cambio", semana: b.id, texto: "La semana del " + b.inicio + " tiene " + Math.abs(b.cambioMinutos) + " % " + (b.cambioMinutos > 0 ? "más" : "menos") + " minutos previstos que la anterior (" + a.minutosPrevistos + " → " + b.minutosPrevistos + " min)." });
            }
        }
        weeks.forEach(function (w) {
            if (w.dias === 7 && w.descanso === 0) avisos.push({ tipo: "descanso", semana: w.id, texto: "La semana del " + w.inicio + " no tiene ningún día sin entrenamiento ni competencia." });
            if (w.diasCompetencia >= 2) {
                var cd = comps.filter(function (e) { return overlap(e.fecha, eventEnd(e), w.inicio, w.fin); }).map(function (e) { return e.fecha; }).sort();
                for (var k = 1; k < cd.length; k++) if (diffDays(cd[k - 1], cd[k]) === 1) { avisos.push({ tipo: "competencias", semana: w.id, texto: "Competencias en días consecutivos: " + cd[k - 1] + " y " + cd[k] + "." }); break; }
            }
        });
        var months = {};
        weeks.forEach(function (w) {
            // Cada día cuenta en su mes: se reparte la semana por fechas, no por su lunes.
            avail.slots.filter(function (s) { return !s.excluido && inRange(s.fecha, w.inicio, w.fin); }).forEach(function (s) {
                var mk = monthKey(s.fecha);
                var m = months[mk] = months[mk] || { id: mk, sesiones: 0, minutosPrevistos: 0, cargaPrevista: 0, cargaPrevistaParcial: false, partidos: 0, realizadas: 0, minutosReales: 0, sesionesConDuracionReal: 0, cargaJugadores: 0, sesionesRpeJugadores: 0, cargaEntrenador: 0, sesionesRpeEntrenador: 0 };
                m.sesiones++; m.minutosPrevistos += s.minutos;
                var it = plannedIntensity(plan, w.id, s.fecha);
                if (it.valor != null) m.cargaPrevista += Math.round(s.minutos * it.valor); else m.cargaPrevistaParcial = true;
            });
        });
        comps.forEach(function (e) { var mk = monthKey(e.fecha); if (months[mk]) months[mk].partidos++; });
        map.linked.forEach(function (t) {
            if (t.estado !== "realizado" || !t.fecha || !months[monthKey(t.fecha)]) return;
            var m = months[monthKey(t.fecha)];
            m.realizadas++;
            var rm = TL && TL.realMinutesOf ? TL.realMinutesOf(t) : null;
            if (rm != null) { m.minutosReales += rm; m.sesionesConDuracionReal++; }
            var l = TL && TL.sessionLoad ? TL.sessionLoad(t) : null;
            if (l) { if (l.fuente === "jugadores") { m.cargaJugadores += l.ua; m.sesionesRpeJugadores++; } else { m.cargaEntrenador += l.ua; m.sesionesRpeEntrenador++; } }
        });
        var meses = Object.keys(months).sort().map(function (k) { return months[k]; });
        var sum = function (k) { return weeks.reduce(function (t, w) { return t + (w[k] || 0); }, 0); };
        return {
            ok: true, semanas: weeks, meses: meses, avisos: avisos,
            totales: {
                sesiones: sum("sesiones"), minutosPrevistos: sum("minutosPrevistos"), realizadas: sum("realizadas"),
                minutosReales: sum("minutosReales"), sesionesConDuracionReal: sum("sesionesConDuracionReal"),
                sesionesRpeJugadores: sum("sesionesRpeJugadores"), sesionesRpeEntrenador: sum("sesionesRpeEntrenador"),
                semanasConIntensidad: weeks.filter(function (w) { return w.intensidad != null; }).length
            }
        };
    }

    // ------------------------------------------------------------------
    // Edición segura
    // ------------------------------------------------------------------
    /** Quitar un ciclo nunca borra entrenamientos: devuelve el plan nuevo y los entrenamientos a desvincular. */
    function removeCycle(plan, cicloId, trainings) {
        var p = clone(plan);
        p.ciclos = (p.ciclos || []).filter(function (c) { return String(c.id) !== String(cicloId); });
        (p.objetivos || []).forEach(function (o) { o.ciclos = (o.ciclos || []).filter(function (x) { return String(x) !== String(cicloId); }); });
        var affected = (trainings || []).filter(function (t) {
            return t && !t.deleted && ((t.season_ref && String(t.season_ref.ciclo_id) === String(cicloId)) || String(t.ciclo_id) === String(cicloId));
        });
        return { plan: p, entrenamientos: affected };
    }
    /** Desvincula un entrenamiento del ciclo/temporada sin tocar el resto del entrenamiento. */
    function unlinkTraining(t) {
        var c = clone(t);
        delete c.season_ref;
        c.ciclo_id = null;
        return c;
    }
    function linkTraining(t, plan, slot, ciclo) {
        var c = clone(t);
        c.ciclo_id = ciclo ? ciclo.id : c.ciclo_id || null;
        c.season_ref = { plan_id: plan.id, ciclo_id: ciclo ? ciclo.id : null, slot: slot ? slot.id : null, semana: slot ? slot.semana : (c.fecha && isDate(c.fecha) ? weekStart(c.fecha) : null) };
        return c;
    }

    /** Nueva temporada vacía (borrador del asistente). */
    function newPlan(data, ctx) {
        data = data || {};
        ctx = ctx || {};
        var now = ctx.now || new Date().toISOString();
        return {
            id: ctx.id || Date.now(),
            version: 2,
            estado: "borrador",
            asistente_paso: 1,
            nombre: str(data.nombre, 140),
            categoria: str(data.categoria, 60),
            equipo: str(data.equipo, 80),
            temporada: data.fecha_inicio && isDate(data.fecha_inicio) ? Number(data.fecha_inicio.slice(0, 4)) : null,
            fecha_inicio: isDate(data.fecha_inicio) ? data.fecha_inicio : "",
            fecha_fin: isDate(data.fecha_fin) ? data.fecha_fin : "",
            modelo: data.modelo || "",
            modo: "simple",
            contexto: {}, disponibilidad: { dias: [] }, eventos: [], diagnostico: {}, objetivos: [], periodos: [], ciclos: [], semanas: {},
            created_at: now, updated_at: now
        };
    }

    function diagnosisItems(deps) {
        var groups = [];
        var F = deps && deps.fund;
        groups.push({ id: "tecnica", label: "Técnica individual", items: F && F.AREAS ? F.AREAS.map(function (a) { return ["fund:" + a.id, a.name]; }) : [] });
        groups.push({ id: "tactica", label: "Táctica colectiva", items: TACTICAL_ITEMS.map(function (x) { return ["tac:" + x[0], x[1]]; }) });
        groups.push({ id: "fisica", label: "Capacidades físicas", items: PHYSICAL_ITEMS.map(function (x) { return ["fis:" + x[0], x[1]]; }) });
        groups.push({ id: "educativa", label: "Dimensión educativa y psicosocial", items: EDU_ITEMS.map(function (x) { return ["edu:" + x[0], x[1]]; }) });
        return groups;
    }

    return {
        // fechas
        isDate: isDate, addDays: addDays, diffDays: diffDays, dow: dow, weekStart: weekStart, monthKey: monthKey, todayISO: todayISO, overlap: overlap, inRange: inRange,
        DOW_NAMES: DOW_NAMES, DOW_SHORT: DOW_SHORT, MONTHS: MONTHS, cap: cap,
        // vocabulario
        EVENT_TYPES: EVENT_TYPES, EVENT_BY_ID: EVENT_BY_ID, SESSION_TYPES: SESSION_TYPES, PRIORITIES: PRIORITIES, PRIORITY_BY_ID: PRIORITY_BY_ID, PHASES: PHASES, PHASE_BY_ID: PHASE_BY_ID,
        DIAG_STATES: DIAG_STATES, OBJECTIVE_DIMENSIONS: OBJECTIVE_DIMENSIONS, OBJECTIVE_STATES: OBJECTIVE_STATES, BUDGET_CATEGORIES: BUDGET_CATEGORIES,
        PLAN_STATES: PLAN_STATES, CYCLE_STATES: CYCLE_STATES, COLORS: COLORS, PHYSICAL_ITEMS: PHYSICAL_ITEMS, EDU_ITEMS: EDU_ITEMS, TACTICAL_ITEMS: TACTICAL_ITEMS,
        MODELS: MODELS, MODEL_BY_ID: MODEL_BY_ID, EVIDENCE: EVIDENCE, SOURCES: SOURCES,
        isCompetition: isCompetition, eventEnd: eventEnd,
        // modelo
        isLegacy: isLegacy, normalizePlan: normalizePlan, toStored: toStored, newPlan: newPlan, cycleFocus: cycleFocus, labels: labels, newId: newId, diagnosisItems: diagnosisItems,
        // motor
        computeAvailability: computeAvailability, rangeStats: rangeStats, diffAvailability: diffAvailability, patternFor: patternFor,
        weeksOf: weeksOf, microcycles: microcycles, proposeStructure: proposeStructure, splitWeeks: splitWeeks, splitMonths: splitMonths,
        validatePlan: validatePlan, budgetTotal: budgetTotal, budgetSummary: budgetSummary, pctToMinutes: pctToMinutes,
        contentRows: contentRows, refLabel: refLabel, refMatchesRow: refMatchesRow, buildMatrix: buildMatrix, spiral: spiral,
        recommendExercises: recommendExercises, contentLabels: contentLabels,
        // Training Lab
        isLinked: isLinked, linkedTrainings: linkedTrainings, mapTrainingsToSlots: mapTrainingsToSlots, trainingSeed: trainingSeed, bulkPreview: bulkPreview,
        execution: execution, nowInfo: nowInfo, removeCycle: removeCycle, unlinkTraining: unlinkTraining, linkTraining: linkTraining,
        // fase 4
        cycleOfTraining: cycleOfTraining, practicedRefs: practicedRefs, exerciseRefIndex: exerciseRefIndex, cycleReport: cycleReport,
        CYCLE_DECISIONS: CYCLE_DECISIONS, applyCycleEvaluation: applyCycleEvaluation, matrixLayers: matrixLayers,
        snapshot: snapshot, restoreVersion: restoreVersion, versionDiff: versionDiff, seasonReport: seasonReport, closeSeason: closeSeason, MAX_VERSIONS: MAX_VERSIONS,
        // plantillas
        templateFromPlan: templateFromPlan, planFromTemplate: planFromTemplate, isTemplate: isTemplate,
        // fase 6
        intensityValue: intensityValue, plannedIntensity: plannedIntensity, setIntensity: setIntensity, loadReport: loadReport, LOAD_CHANGE_NOTICE: LOAD_CHANGE_NOTICE,
        // Shooting Lab
        SHOOTING_EVAL_TYPES: SHOOTING_EVAL_TYPES, normalizeShooting: normalizeShooting, setCycleShooting: setCycleShooting
    };
});
