/**
 * Season Lab + Asistente (Gemini) · fase 6. Funciones puras, probadas desde Node.
 *
 * Reparto de tareas:
 * - El navegador calcula sin IA las fechas, sesiones, minutos y el balance, y manda un resumen
 *   de la temporada SIN datos de jugadores (ni nombres ni valoraciones individuales).
 * - Modo "revision": Gemini devuelve una lectura en texto (no cambia nada).
 * - Modo "focos": Gemini propone foco y contenidos para ciclos existentes, eligiendo SOLO
 *   contenidos de la lista enviada por su referencia. Acá se descarta lo que no sea un ciclo
 *   o un contenido real, y el entrenador decide qué aplicar.
 */

export const SEASON_PLAN_LIMITS = {
  pedidoChars: 1200,
  ciclos: 24,
  objetivos: 20,
  contenidosPorCiclo: 16,
  candidatos: 160,
  maxPropuestosPorCiclo: 6
};

const PRIORITIES = ["principal", "secundario", "introduccion", "mantenimiento", "evaluacion"];
const REF_RE = /^(fund|tl|fis|edu|concept):[a-z0-9][a-z0-9/_-]{0,80}$/i;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const int = (v, min, max) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};
const date = (v) => (DATE_RE.test(String(v || "")) ? String(v) : "");
const list = (v, n, max) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => str(x, max)).filter(Boolean);

/** Valida y recorta el pedido del navegador. Devuelve { ok, data } o { ok: false, error }. */
export function parseSeasonPlanRequest(body) {
  const b = body && typeof body === "object" ? body : {};
  const mode = b.mode === "focos" ? "focos" : "revision";
  const t = b.temporada && typeof b.temporada === "object" ? b.temporada : {};
  const temporada = {
    nombre: str(t.nombre, 120),
    categoria: str(t.categoria, 60),
    nivel: str(t.nivel, 60),
    modelo: str(t.modelo, 80),
    inicio: date(t.inicio),
    fin: date(t.fin),
    jugadores: int(t.jugadores, 1, 60),
    dias: list(t.dias, 7, 60),
    sesiones: int(t.sesiones, 0, 2000),
    horas: Number.isFinite(Number(t.horas)) ? Math.max(0, Math.min(5000, Math.round(Number(t.horas) * 10) / 10)) : null,
    competencias: int(t.competencias, 0, 500),
    contexto: list(t.contexto, 8, 160)
  };
  if (!temporada.inicio || !temporada.fin) return { ok: false, error: "La temporada no tiene fechas válidas." };
  const objetivos = (Array.isArray(b.objetivos) ? b.objetivos : []).slice(0, SEASON_PLAN_LIMITS.objetivos).map((o) => ({
    nombre: str(o?.nombre, 200),
    dimension: str(o?.dimension, 40),
    estado: str(o?.estado, 40),
    indicadores: list(o?.indicadores, 5, 160)
  })).filter((o) => o.nombre);
  const ciclos = (Array.isArray(b.ciclos) ? b.ciclos : []).slice(0, SEASON_PLAN_LIMITS.ciclos).map((c) => ({
    id: ID_RE.test(String(c?.id || "")) ? String(c.id) : "",
    nombre: str(c?.nombre, 120),
    inicio: date(c?.inicio),
    fin: date(c?.fin),
    sesiones: int(c?.sesiones, 0, 500),
    minutos: int(c?.minutos, 0, 100000),
    partidos: int(c?.partidos, 0, 200),
    foco: str(c?.foco, 160),
    contenidos: list(c?.contenidos, SEASON_PLAN_LIMITS.contenidosPorCiclo, 120),
    realizadas: int(c?.realizadas, 0, 500),
    decision: str(c?.decision, 80),
    logros: str(c?.logros, 400),
    dificultades: str(c?.dificultades, 400)
  })).filter((c) => c.id && c.nombre);
  if (!ciclos.length) return { ok: false, error: "La temporada todavía no tiene ciclos con fechas." };
  const seen = new Set();
  const candidatos = (Array.isArray(b.candidatos) ? b.candidatos : [])
    .filter((x) => x && REF_RE.test(String(x.ref || "")))
    .filter((x) => (seen.has(x.ref) ? false : seen.add(x.ref)))
    .slice(0, SEASON_PLAN_LIMITS.candidatos)
    .map((x) => ({ ref: String(x.ref), label: str(x.label, 120), grupo: str(x.grupo, 60) }));
  const pedidos = (Array.isArray(b.ciclosPedidos) ? b.ciclosPedidos : []).map(String).filter((id) => ciclos.some((c) => c.id === id));
  if (mode === "focos") {
    if (!candidatos.length) return { ok: false, error: "No se pudo armar la lista de contenidos de la app." };
    if (!pedidos.length) return { ok: false, error: "Elegí al menos un ciclo." };
  }
  return { ok: true, data: { mode, pedido: str(b.pedido, SEASON_PLAN_LIMITS.pedidoChars), temporada, objetivos, ciclos, candidatos, ciclosPedidos: pedidos } };
}

export const SEASON_PROPOSAL_SCHEMA = {
  type: "OBJECT",
  properties: {
    ciclos: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          foco: { type: "STRING" },
          contenidos: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: { ref: { type: "STRING" }, prioridad: { type: "STRING", enum: PRIORITIES } },
              required: ["ref", "prioridad"]
            }
          },
          motivo: { type: "STRING" }
        },
        required: ["id", "contenidos"]
      }
    },
    notas: { type: "STRING" }
  },
  required: ["ciclos"]
};

export const SEASON_REVIEW_INSTRUCTIONS = `Modo: REVISIÓN DE UNA PLANIFICACIÓN DE TEMPORADA (Season Lab).
Te paso el resumen de una temporada armada por el entrenador. Las fechas, sesiones, minutos y competencias los calculó la app con fechas reales: no los recalcules ni los cambies.
Ayudalo a revisarla: coherencia entre objetivos, ciclos y contenidos; progresión (qué se introduce, desarrolla, consolida o mantiene); contenidos que faltan o se repiten demasiado; ciclos sin foco; y qué evaluar en cada etapa. Si hay evaluaciones de ciclos, usalas para sugerir reajustes.
Reglas: no inventes fechas, cantidades, resultados, evaluaciones, ejercicios ni bibliografía. Un ciclo sin evaluación está "sin evaluar", no "mal". No impongas una metodología ni porcentajes ideales. Si faltan datos, decilo. No hay datos de jugadores y no los pidas.
Respondé en Markdown breve (títulos cortos y listas), en español rioplatense, en no más de 350 palabras.`;

export const SEASON_PROPOSAL_INSTRUCTIONS = `Modo: PROPUESTA DE FOCOS Y CONTENIDOS PARA SEASON LAB.
Para cada ciclo pedido, proponé un foco (una frase corta) y entre 2 y 6 contenidos elegidos SOLO de la lista de contenidos de la app, por su referencia exacta ("ref"). Para cada contenido indicá su prioridad: principal, secundario, introduccion, mantenimiento o evaluacion. Usá un solo "principal" por ciclo.
Respetá la progresión de la temporada (lo anterior y lo siguiente), los objetivos y las evaluaciones que existan. No cambies fechas ni la cantidad de sesiones. No inventes referencias: si algo que haría falta no está en la lista, decilo en "notas".
En "motivo" explicá en una o dos frases por qué. En "notas" (máximo 5 líneas) dejá supuestos o qué revisar. No uses datos de jugadores. Respondé en español rioplatense, solo con el JSON pedido.`;

function seasonText(d) {
  const t = d.temporada;
  const head = [
    t.nombre && `Temporada: ${t.nombre}`,
    t.categoria && `Categoría: ${t.categoria}`,
    t.nivel && `Nivel: ${t.nivel}`,
    t.modelo && `Modelo de planificación: ${t.modelo}`,
    `Fechas: ${t.inicio} a ${t.fin}`,
    t.jugadores && `Cantidad de jugadores: ${t.jugadores}`,
    t.dias.length && `Días de entrenamiento: ${t.dias.join(", ")}`,
    t.sesiones != null && `Sesiones disponibles (calculadas): ${t.sesiones}${t.horas != null ? ` (${t.horas} h)` : ""}`,
    t.competencias != null && `Competencias: ${t.competencias}`,
    t.contexto.length && `Contexto: ${t.contexto.join("; ")}`
  ].filter(Boolean);
  const objs = d.objetivos.map((o) => `- ${o.nombre}${o.dimension ? ` (${o.dimension})` : ""}${o.estado ? ` · estado: ${o.estado}` : ""}${o.indicadores.length ? ` · indicadores: ${o.indicadores.join("; ")}` : ""}`);
  const cyc = d.ciclos.map((c) =>
    [
      `- id: ${c.id} · ${c.nombre} · ${c.inicio} a ${c.fin}`,
      c.sesiones != null && `${c.sesiones} sesiones`,
      c.minutos != null && `${c.minutos} min`,
      c.partidos != null && `${c.partidos} partidos`,
      c.foco ? `foco: ${c.foco}` : "sin foco",
      c.contenidos.length ? `contenidos: ${c.contenidos.join(", ")}` : "sin contenidos",
      c.realizadas != null && `realizadas: ${c.realizadas}`,
      c.decision ? `evaluación: ${c.decision}` : "sin evaluar",
      c.logros && `logros: ${c.logros}`,
      c.dificultades && `dificultades: ${c.dificultades}`
    ].filter(Boolean).join(" | ")
  );
  return `${head.join("\n")}\n\nObjetivos:\n${objs.join("\n") || "Sin objetivos cargados."}\n\nCiclos (en orden):\n${cyc.join("\n")}`;
}

export function buildSeasonReviewPrompt(d) {
  return `${d.pedido ? `Pregunta del entrenador: ${d.pedido}\n\n` : ""}${seasonText(d)}`;
}

export function buildSeasonProposalPrompt(d) {
  const groups = {};
  d.candidatos.forEach((c) => { (groups[c.grupo || "Otros"] = groups[c.grupo || "Otros"] || []).push(`${c.ref} = ${c.label}`); });
  const cand = Object.keys(groups).map((g) => `${g}:\n${groups[g].map((x) => `- ${x}`).join("\n")}`).join("\n");
  const ask = d.ciclos.filter((c) => d.ciclosPedidos.includes(c.id)).map((c) => `${c.id} (${c.nombre})`).join(", ");
  return `${d.pedido ? `Pedido del entrenador: ${d.pedido}\n\n` : ""}Ciclos para proponer: ${ask}\n\n${seasonText(d)}\n\nContenidos de la app (usá solo estas referencias):\n${cand}`;
}

/** Deja solo ciclos pedidos y contenidos de la lista; sin duplicados y con un único principal. */
export function validateSeasonProposal(raw, d) {
  const allowed = new Map(d.candidatos.map((c) => [c.ref, c]));
  const asked = new Set(d.ciclosPedidos);
  const done = new Set();
  const descartados = [];
  const ciclos = (Array.isArray(raw?.ciclos) ? raw.ciclos : []).map((c) => {
    const id = String(c?.id || "");
    if (!asked.has(id) || done.has(id)) return null;
    done.add(id);
    const seen = new Set();
    let principal = false;
    const contenidos = [];
    (Array.isArray(c?.contenidos) ? c.contenidos : []).forEach((x) => {
      const ref = String(x?.ref || "").trim();
      if (!allowed.has(ref)) { if (ref) descartados.push(ref.slice(0, 120)); return; }
      if (seen.has(ref) || contenidos.length >= SEASON_PLAN_LIMITS.maxPropuestosPorCiclo) return;
      seen.add(ref);
      let prioridad = PRIORITIES.includes(x?.prioridad) ? x.prioridad : "secundario";
      if (prioridad === "principal") { if (principal) prioridad = "secundario"; else principal = true; }
      contenidos.push({ ref, label: allowed.get(ref).label, prioridad });
    });
    return { id, foco: str(c?.foco, 160), contenidos, motivo: str(c?.motivo, 400) };
  }).filter((c) => c && (c.contenidos.length || c.foco));
  return {
    ciclos,
    notas: String(raw?.notas == null ? "" : raw.notas).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ").trim().slice(0, 800),
    descartados
  };
}
