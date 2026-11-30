/**
 * Training Lab + Asistente (Gemini) · fase 8. Funciones puras, probadas desde Node.
 *
 * Reparto de tareas:
 * - El navegador elige los ejercicios candidatos de forma determinista (filtro de
 *   compatibilidad y búsqueda de la biblioteca) y manda solo sus datos de ficha.
 * - Gemini arma la propuesta eligiendo entre esos candidatos por su clave.
 * - Acá se descarta todo lo que no sea un candidato real (nada de claves ni
 *   pizarras inventadas) y los minutos se suman sin IA.
 * - El navegador vuelve a validar cada clave contra el catálogo antes de mostrarla
 *   y el entrenador decide si la aplica: nunca se sobrescribe una sesión.
 * No se aceptan datos de jugadores en el pedido.
 */

export const TRAINING_PLAN_LIMITS = {
  pedidoChars: 1500,
  candidates: 60,
  blocks: 6,
  perBlock: 8,
  sessions: 20,
  maxMinutes: 60
};

const SECTION_TYPES = ["calentamiento", "fundamentos", "ejercicio", "tiro", "tactica", "juego", "vuelta_calma"];
const KEY_RE = /^[a-z0-9][a-z0-9-]{0,80}:[a-z0-9][a-z0-9-]{0,80}$/i;

const str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const int = (v, min, max) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};
const pair = (v, min, max) => (Array.isArray(v) ? v.slice(0, 2).map((x) => int(x, min, max)).filter((x) => x != null) : []);

/** Valida y recorta el pedido del navegador. Devuelve { ok, data } o { ok: false, error }. */
export function parseTrainingPlanRequest(body) {
  const b = body && typeof body === "object" ? body : {};
  const mode = b.mode === "reflexion" ? "reflexion" : "propuesta";
  if (mode === "reflexion") {
    const sesiones = (Array.isArray(b.historial) ? b.historial : []).slice(0, TRAINING_PLAN_LIMITS.sessions).map((s) => ({
      fecha: str(s?.fecha, 10),
      nombre: str(s?.nombre, 120),
      objetivo: str(s?.objetivo, 240),
      minutos: int(s?.minutos, 0, 600),
      real: int(s?.real, 0, 600),
      valoracion: str(s?.valoracion, 30),
      resultados: (Array.isArray(s?.resultados) ? s.resultados : []).slice(0, 6).map((r) => str(r, 260)).filter(Boolean),
      retomar: str(s?.retomar, 400),
      temas: (Array.isArray(s?.temas) ? s.temas : []).slice(0, 8).map((t) => str(t, 60)).filter(Boolean)
    }));
    if (!sesiones.length) return { ok: false, error: "No hay sesiones para analizar en este período." };
    return { ok: true, data: { mode, pedido: str(b.pedido, TRAINING_PLAN_LIMITS.pedidoChars), categoria: str(b.categoria, 60), sesiones } };
  }
  const pedido = str(b.pedido, TRAINING_PLAN_LIMITS.pedidoChars);
  if (pedido.length < 8) return { ok: false, error: "Contá qué querés trabajar (por ejemplo, contenidos, edad y tiempo)." };
  const c = b.condiciones || {};
  const condiciones = {
    categoria: str(c.categoria, 60),
    jugadores: int(c.jugadores, 1, 60),
    espacio: str(c.espacio, 30),
    aros: int(c.aros, 0, 12),
    duracion: int(c.duracion, 10, 300),
    materiales: (Array.isArray(c.materiales) ? c.materiales : []).slice(0, 15).map((m) => str(m, 40)).filter(Boolean)
  };
  const seen = new Set();
  const candidatos = (Array.isArray(b.candidatos) ? b.candidatos : [])
    .filter((x) => x && KEY_RE.test(String(x.key || "")))
    .filter((x) => (seen.has(x.key) ? false : seen.add(x.key)))
    .slice(0, TRAINING_PLAN_LIMITS.candidates)
    .map((x) => ({
      key: String(x.key),
      nombre: str(x.nombre, 140),
      area: str(x.area, 60),
      objetivo: str(x.objetivo, 200),
      minutos: pair(x.minutos, 1, 120),
      tipo: str(x.tipo, 30),
      oposicion: typeof x.oposicion === "boolean" ? x.oposicion : null,
      jugadores: pair(x.jugadores, 1, 60),
      nivel: str(x.nivel, 20),
      compatible: x.compatible !== false
    }));
  if (!candidatos.length) return { ok: false, error: "No hay ejercicios de la Academia que encajen con esas condiciones." };
  const a = b.actual && typeof b.actual === "object" ? b.actual : null;
  const actual = a
    ? {
        nombre: str(a.nombre, 140),
        objetivo: str(a.objetivo, 300),
        bloques: (Array.isArray(a.bloques) ? a.bloques : []).slice(0, 40).map((x) => ({ titulo: str(x?.titulo, 140), minutos: int(x?.minutos, 0, 300), seccion: str(x?.seccion, 60) }))
      }
    : null;
  return { ok: true, data: { mode, pedido, condiciones, candidatos, actual } };
}

/** Esquema de respuesta JSON que se le pide a Gemini. */
export const PROPOSAL_SCHEMA = {
  type: "OBJECT",
  properties: {
    objetivo_principal: { type: "STRING" },
    objetivos_secundarios: { type: "ARRAY", items: { type: "STRING" } },
    bloques: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          nombre: { type: "STRING" },
          tipo: { type: "STRING", enum: SECTION_TYPES },
          ejercicios: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: { key: { type: "STRING" }, minutos: { type: "INTEGER" }, motivo: { type: "STRING" } },
              required: ["key", "minutos"]
            }
          }
        },
        required: ["nombre", "ejercicios"]
      }
    },
    notas: { type: "STRING" }
  },
  required: ["objetivo_principal", "bloques"]
};

export const PROPOSAL_INSTRUCTIONS = `Modo: PROPUESTA PARA TRAINING LAB.
Armá una sesión eligiendo SOLO ejercicios de la lista de candidatos, por su clave exacta ("key"). No inventes claves, nombres de ejercicios ni pizarras: si algo que haría falta no está en la lista, decilo en "notas".
Ordená la sesión en bloques (calentamiento, fundamentos, ejercicio, tiro, tactica, juego o vuelta_calma) con una progresión lógica, y asigná minutos dentro del rango de cada ejercicio cuando sea posible. Apuntá a la duración pedida, pero no hace falta que la suma sea exacta: la app suma los minutos y se los muestra al entrenador.
En "motivo" explicá en una frase por qué ese ejercicio sirve para lo pedido. En "notas" (máximo 5 líneas) dejá supuestos, riesgos o qué revisar. No uses datos de jugadores. Respondé en español rioplatense, solo con el JSON pedido.`;

export const REFLECTION_INSTRUCTIONS = `Modo: REFLEXIÓN SOBRE ENTRENAMIENTOS ANTERIORES.
Te paso un resumen de sesiones ya realizadas o planificadas por el entrenador, con lo que se evaluó cuando existe. Ayudalo a reflexionar: qué contenidos se repiten, qué quedó pendiente, qué objetivos no se evaluaron y qué podría priorizar en las próximas sesiones.
Reglas: no inventes datos; una sesión sin evaluación es "no evaluada", nunca "no lograda". No califiques la filosofía del entrenador ni impongas porcentajes ideales. Si los datos son pocos, decilo. Respondé en Markdown breve (títulos cortos y listas), en español rioplatense, en no más de 250 palabras.`;

/** Texto del pedido para Gemini (el contenido sale de datos validados). */
export function buildProposalPrompt(d) {
  const c = d.condiciones;
  const cond = [
    c.categoria && `Categoría: ${c.categoria}`,
    c.jugadores && `Jugadores: ${c.jugadores}`,
    c.espacio && `Espacio: ${c.espacio}`,
    c.aros != null && `Aros: ${c.aros}`,
    c.duracion && `Duración objetivo: ${c.duracion} min`,
    c.materiales.length && `Materiales: ${c.materiales.join(", ")}`
  ].filter(Boolean);
  const lines = d.candidatos.map((x) =>
    [
      `- key: ${x.key}`,
      `nombre: ${x.nombre}`,
      x.area && `área: ${x.area}`,
      x.objetivo && `objetivo: ${x.objetivo}`,
      x.minutos.length && `minutos: ${x.minutos.join("-")}`,
      x.tipo && `tipo: ${x.tipo}`,
      x.oposicion != null && `oposición: ${x.oposicion ? "sí" : "no"}`,
      x.jugadores.length && `jugadores: ${x.jugadores.join("-")}`,
      x.nivel && `nivel: ${x.nivel}`,
      !x.compatible && "(requiere adaptar las condiciones)"
    ]
      .filter(Boolean)
      .join(" | ")
  );
  const actual = d.actual && d.actual.bloques.length
    ? `\n\nSesión actual (para completarla o adaptarla, no se va a reemplazar):\n${d.actual.objetivo ? `Objetivo: ${d.actual.objetivo}\n` : ""}${d.actual.bloques.map((b) => `- ${b.seccion ? b.seccion + " · " : ""}${b.titulo} (${b.minutos ?? "?"} min)`).join("\n")}`
    : "";
  return `Pedido del entrenador: ${d.pedido}\n\nCondiciones:\n${cond.join("\n") || "Sin condiciones cargadas."}${actual}\n\nEjercicios candidatos de Basket Lab Academy (usá solo estas claves):\n${lines.join("\n")}`;
}

export function buildReflectionPrompt(d) {
  const rows = d.sesiones.map((s) =>
    [
      `- ${s.fecha || "sin fecha"} · ${s.nombre || "Sesión"}`,
      s.objetivo && `objetivo: ${s.objetivo}`,
      s.minutos != null && `planificado: ${s.minutos} min`,
      s.real != null && `real: ${s.real} min`,
      s.valoracion ? `valoración: ${s.valoracion}` : "no evaluada",
      s.resultados.length && `resultados: ${s.resultados.join("; ")}`,
      s.retomar && `a retomar: ${s.retomar}`,
      s.temas.length && `contenidos: ${s.temas.join(", ")}`
    ]
      .filter(Boolean)
      .join(" | ")
  );
  return `${d.categoria ? `Categoría: ${d.categoria}\n` : ""}${d.pedido ? `Pregunta del entrenador: ${d.pedido}\n` : ""}\nSesiones:\n${rows.join("\n")}`;
}

/** Extrae el primer objeto JSON de la respuesta (por si viene con ```json). */
export function parseJsonReply(text) {
  const raw = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(raw);
  } catch {
    const i = raw.indexOf("{");
    const j = raw.lastIndexOf("}");
    if (i >= 0 && j > i) {
      try {
        return JSON.parse(raw.slice(i, j + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Deja solo ejercicios que estén entre los candidatos y suma los minutos sin IA.
 * Devuelve { objetivo_principal, objetivos_secundarios, bloques, notas, descartados, total, objetivo_min }.
 */
export function validateProposal(raw, candidatos, duracion) {
  const byKey = new Map((candidatos || []).map((c) => [c.key, c]));
  const used = new Set();
  const descartados = [];
  const bloques = (Array.isArray(raw?.bloques) ? raw.bloques : []).slice(0, TRAINING_PLAN_LIMITS.blocks).map((b) => {
    const ejercicios = [];
    (Array.isArray(b?.ejercicios) ? b.ejercicios : []).slice(0, TRAINING_PLAN_LIMITS.perBlock).forEach((e) => {
      const key = String(e?.key || "").trim();
      const cand = byKey.get(key);
      if (!cand) {
        if (key) descartados.push(key.slice(0, 120));
        return;
      }
      if (used.has(key)) return;
      used.add(key);
      const fallback = cand.minutos && cand.minutos.length ? cand.minutos[cand.minutos.length - 1] : 10;
      ejercicios.push({ key, minutos: int(e?.minutos, 1, TRAINING_PLAN_LIMITS.maxMinutes) ?? fallback, motivo: str(e?.motivo, 240) });
    });
    const tipo = SECTION_TYPES.includes(b?.tipo) ? b.tipo : "ejercicio";
    return { nombre: str(b?.nombre, 60) || "Bloque", tipo, ejercicios };
  }).filter((b) => b.ejercicios.length);
  const total = bloques.reduce((s, b) => s + b.ejercicios.reduce((t, e) => t + e.minutos, 0), 0);
  return {
    objetivo_principal: str(raw?.objetivo_principal, 300),
    objetivos_secundarios: (Array.isArray(raw?.objetivos_secundarios) ? raw.objetivos_secundarios : []).slice(0, 3).map((o) => str(o, 200)).filter(Boolean),
    bloques,
    notas: String(raw?.notas == null ? "" : raw.notas).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ").trim().slice(0, 800),
    descartados,
    total,
    objetivo_min: duracion || null
  };
}
