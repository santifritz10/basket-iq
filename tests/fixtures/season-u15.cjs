/*
 * Temporada de prueba U15 (sección 51 del pedido). Datos ficticios, solo para pruebas y desarrollo.
 * Del 1/3/2027 al 30/11/2027 · lunes 90', miércoles 75', viernes 90' · 12 jugadores, media cancha, un aro.
 * Modelo: planificación por objetivos de desarrollo.
 */
function saturdays(from, to, skip) {
  const out = [];
  let d = new Date(from + "T12:00:00Z");
  const end = new Date(to + "T12:00:00Z");
  let i = 0;
  while (d <= end) {
    const iso = d.toISOString().slice(0, 10);
    if (!skip(iso)) out.push({ id: "m" + (++i), tipo: "partido", fecha: iso, hora: "10:00", titulo: "Fecha " + i, competencia: "Liga U15", confirmado: i < 4, importancia: "normal" });
    d = new Date(d.getTime() + 7 * 86400000);
  }
  return out;
}

const RECESO = ["2027-07-12", "2027-07-23"];

function plan() {
  return {
    id: 1900000000001,
    version: 2,
    estado: "activa",
    nombre: "U15 · Temporada 2027 (prueba)",
    categoria: "U15",
    equipo: "U15 prueba",
    fecha_inicio: "2027-03-01",
    fecha_fin: "2027-11-30",
    temporada: 2027,
    modelo: "desarrollo",
    modo: "simple",
    nivel_competitivo: "Liga local",
    edad_min: 13,
    edad_max: 14,
    jugadores: 12,
    contexto: { cancha: "media", aros: 1, materiales: ["conos", "balones"], entrenadores: 1 },
    disponibilidad: {
      dias: [
        { id: "lun", dow: 1, hora: "18:30", minutos: 90, tipo: "entrenamiento" },
        { id: "mie", dow: 3, hora: "18:30", minutos: 75, tipo: "entrenamiento" },
        { id: "vie", dow: 5, hora: "18:30", minutos: 90, tipo: "entrenamiento" }
      ]
    },
    eventos: [
      { id: "receso", tipo: "receso", fecha: RECESO[0], fecha_fin: RECESO[1], titulo: "Receso de invierno", confirmado: true },
      { id: "fer1", tipo: "feriado", fecha: "2027-03-24", titulo: "Feriado", confirmado: true },
      { id: "susp", tipo: "suspension", fecha: "2027-05-05", titulo: "Cancha ocupada", confirmado: true },
      { id: "extra", tipo: "extra", fecha: "2027-03-20", hora: "10:00", minutos: 90, titulo: "Sesión extra de diagnóstico", confirmado: true },
      { id: "ev1", tipo: "evaluacion", fecha: "2027-03-03", titulo: "Evaluación inicial", confirmado: true },
      { id: "ev2", tipo: "evaluacion", fecha: "2027-07-07", titulo: "Evaluación intermedia", confirmado: true },
      { id: "ev3", tipo: "evaluacion", fecha: "2027-11-26", titulo: "Evaluación final", confirmado: true },
      { id: "copa", tipo: "torneo", fecha: "2027-08-20", titulo: "Copa (viernes)", reemplaza: true, confirmado: false, importancia: "alta" }
    ].concat(saturdays("2027-04-10", "2027-10-30", (d) => d >= RECESO[0] && d <= RECESO[1])),
    diagnostico: {},
    objetivos: [],
    periodos: [],
    ciclos: [],
    semanas: {}
  };
}

/** Lo que el test espera calcular "a mano", recorriendo fechas sin usar el motor. */
function expectedByHand() {
  const MIN = { 1: 90, 3: 75, 5: 90 };
  let sessions = 0, minutes = 0, theoretical = 0;
  let d = new Date("2027-03-01T12:00:00Z");
  const end = new Date("2027-11-30T12:00:00Z");
  while (d <= end) {
    const iso = d.toISOString().slice(0, 10);
    const w = d.getUTCDay();
    if (MIN[w]) {
      theoretical++;
      const blocked = (iso >= RECESO[0] && iso <= RECESO[1]) || iso === "2027-03-24" || iso === "2027-05-05" || iso === "2027-08-20";
      if (!blocked) { sessions++; minutes += MIN[w]; }
    }
    d = new Date(d.getTime() + 86400000);
  }
  // + sesión extraordinaria del sábado 20/3 (90')
  return { theoretical, sessions: sessions + 1, minutes: minutes + 90 };
}

module.exports = { plan, expectedByHand, RECESO };
