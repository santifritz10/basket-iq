/**
 * Shooting Lab — etapa 5: asistente opcional (Gemini, del lado del servidor).
 *
 * Solo se usa cuando el entrenador lo pide con el botón. No calcula porcentajes ni guarda nada:
 * interpreta lo que la app ya calculó, adapta propuestas a condiciones reales y sugiere ejercicios
 * EXISTENTES de la Academia (se validan después: una clave inventada no llega a la pantalla).
 * Datos mínimos: sin nombres de jugadores, solo nivel, posición, categoría y agregados por zona.
 */
import { DevError } from "../player-dev/core.js";
import { FIELD_ZONES, pctLabel, zoneById } from "./model.js";

export const SHOOTING_ASSISTANT_PRESETS = [
  { id: "adapt", label: "Adaptar a mis condiciones", text: "Adaptá una rutina de lanzamiento a las condiciones que indiqué (jugadores, aros y minutos). Usá ejercicios de la lista." },
  { id: "trend", label: "Interpretar la tendencia", text: "¿Qué muestran los datos de lanzamiento de este jugador? ¿Qué zonas conviene priorizar y por qué?" },
  { id: "goal", label: "Formular un objetivo", text: "Ayudame a formular un objetivo de lanzamiento medible y realista para las próximas semanas." },
  { id: "missing", label: "¿Qué información falta?", text: "¿Qué información falta registrar para sacar conclusiones confiables sobre el lanzamiento de este jugador?" }
];

export const SHOOTING_ASSISTANT_RULES = `Asistente de Shooting Lab (pedido expresamente por el entrenador).
Tu tarea: interpretar los datos que ya calculó la app, adaptar trabajo de lanzamiento a condiciones reales, sugerir ejercicios de la Academia de Basket Lab y ayudar a formular objetivos.
Reglas:
- No calcules ni inventes porcentajes ni datos: usá solo los números del resumen y citá la muestra (por ejemplo «41/120»). Si la muestra es chica, decilo.
- Para sugerir un ejercicio usá SOLO los de la lista «Ejercicios disponibles» y escribí su clave entre dobles corchetes, por ejemplo [[biblioteca-lanzamiento:ej-tiro-una-mano]]. No inventes claves ni ejercicios. Si ninguno sirve, decilo.
- Respetá las condiciones indicadas (jugadores, aros, minutos): no propongas ejercicios que necesiten más aros o más jugadores.
- Todo lo que propongas es una sugerencia: el entrenador decide. No digas que cambiaste o guardaste nada.
- Si falta información para responder bien, decí qué falta.
- Respondé en español rioplatense, breve y concreto, con títulos cortos (###) si ayudan. Si el jugador es menor, priorizá el desarrollo y el disfrute.`;

function intIn(v, min, max) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

export function validateAssistantInput(body = {}) {
  const preset = SHOOTING_ASSISTANT_PRESETS.find((p) => p.id === body?.preset);
  const question = String(body?.question || preset?.text || "").trim();
  if (!question) throw new DevError("Escribí una pregunta o elegí una consulta.", 400, "invalid_question");
  if (question.length > 1000) throw new DevError("La pregunta puede tener hasta 1000 caracteres.", 400, "invalid_question");
  const c = body?.conditions || {};
  const conditions = { players: intIn(c.players, 1, 60), hoops: intIn(c.hoops, 0, 20), minutes: intIn(c.minutes, 5, 180) };
  if (Object.values(conditions).some((v) => v === undefined)) throw new DevError("Revisá las condiciones: jugadores 1–60, aros 0–20 y minutos 5–180.", 400, "invalid_conditions");
  const playerId = body?.player_id ? String(body.player_id) : null;
  return { question, conditions, playerId };
}

/** Ejercicios compatibles con las condiciones (los que el modelo puede nombrar). */
export function candidateExercises(catalog, { players = null, hoops = null } = {}, max = 40) {
  return (catalog || [])
    // Con más jugadores que el máximo del ejercicio se arman grupos que rotan: solo se exige el mínimo.
    .filter((x) => (players == null || players >= (x.minPlayers || 1)) && (hoops == null || (x.hoops || 0) <= hoops))
    .slice(0, max)
    .map((x) => ({
      key: x.key,
      name: x.name,
      area: x.area,
      level: x.level,
      minPlayers: x.minPlayers,
      maxPlayers: x.maxPlayers,
      hoops: x.hoops,
      minutes: x.minutes,
      concepts: (x.concepts || []).slice(0, 4),
      route: x.route || null
    }));
}

/** Resumen ANONIMIZADO del jugador: sin nombre ni identificadores, solo lo que ya calculó la app. */
export function anonymizedPlayerSummary(planResult) {
  if (!planResult) return null;
  const p = planResult.player || {};
  const lines = [];
  lines.push(`Perfil: ${[p.category ? `categoría ${p.category}` : null, p.level ? `nivel ${p.level}` : null, p.position ? `posición ${p.position}` : null].filter(Boolean).join(", ") || "sin datos de categoría, nivel ni posición"}.`);
  lines.push(`Período: últimos ${planResult.window?.days || 90} días (${planResult.plan?.data?.sessions ?? 0} sesiones con tiros propios).`);
  const z = planResult.byZone || {};
  const zones = [...FIELD_ZONES, zoneById("ft")].filter((x) => z[x.id]?.attempts).map((x) => `${x.label}: ${z[x.id].made}/${z[x.id].attempts} (${pctLabel(z[x.id].made, z[x.id].attempts)})`);
  lines.push(zones.length ? `Por zona: ${zones.join("; ")}.` : "Sin lanzamientos registrados en el período.");
  const blocks = planResult.plan?.blocks || [];
  if (blocks.length) lines.push(`Propuesta calculada por la app: ${blocks.map((b) => `${b.title} (${b.sets}×${b.reps})`).join("; ")}.`);
  (planResult.plan?.missing || []).forEach((m) => lines.push(`Falta: ${m}`));
  return lines.join("\n");
}

function describeConditions(c) {
  const parts = [];
  if (c.players != null) parts.push(`${c.players} jugadores`);
  if (c.hoops != null) parts.push(`${c.hoops} aro(s)`);
  if (c.minutes != null) parts.push(`${c.minutes} minutos`);
  return parts.length ? parts.join(", ") : "no indicadas";
}

/** Reemplaza [[clave]] por el nombre del ejercicio; las claves que no están en la lista se quitan. */
export function resolveExerciseRefs(text, candidates) {
  const byKey = Object.fromEntries((candidates || []).map((x) => [x.key, x]));
  const used = [];
  let invalid = 0;
  const out = String(text || "").replace(/\[\[([^\]\n]{1,140})\]\]/g, (_, key) => {
    const ex = byKey[key.trim()];
    if (!ex) {
      invalid += 1;
      return "(ejercicio no disponible)";
    }
    if (!used.some((u) => u.key === ex.key)) used.push(ex);
    return `«${ex.name}»`;
  });
  return { text: out, exercises: used, invalid };
}

/**
 * deps: { generate, rateLimit, buildInstruction, catalog, loadPlan(playerId, conditions) }
 * loadPlan valida el acceso al jugador (es el mismo cálculo del plan sugerido).
 */
export async function askShootingAssistant(userId, body, { generate, rateLimit, buildInstruction, catalog = [], loadPlan }) {
  const input = validateAssistantInput(body);
  const planResult = input.playerId ? await loadPlan(input.playerId, input.conditions) : null;
  const candidates = candidateExercises(catalog, input.conditions);
  const limit = rateLimit(userId);
  if (!limit.allowed) {
    throw new DevError(
      limit.scope === "minute" ? "Estás enviando muchas consultas seguidas. Esperá un minuto y volvé a intentar." : "Llegaste al límite diario de consultas al asistente.",
      429,
      "rate_limited"
    );
  }
  const summary = anonymizedPlayerSummary(planResult);
  const exerciseList = candidates.length
    ? candidates.map((x) => `[[${x.key}]] ${x.name} · ${x.area}${x.level ? ` · ${x.level}` : ""} · ${x.minPlayers}${x.maxPlayers ? `–${x.maxPlayers}` : "+"} jugadores · ${x.hoops} aro(s)${x.minutes ? ` · ${x.minutes.join("–")} min` : ""}`).join("\n")
    : "Ninguno compatible con las condiciones.";
  const systemInstruction = buildInstruction([
    { title: "Shooting Lab", content: SHOOTING_ASSISTANT_RULES },
    { title: "Condiciones del entrenamiento", content: describeConditions(input.conditions) },
    ...(summary ? [{ title: "Resumen del jugador (anonimizado)", content: summary }] : []),
    { title: "Ejercicios disponibles (Academia de Basket Lab)", content: exerciseList }
  ]);
  let reply;
  try {
    reply = await generate({ systemInstruction, messages: [{ role: "user", text: input.question }] });
  } catch (error) {
    const status = Number(error?.httpStatus || error?.status) || 502;
    const err = new DevError(error?.message || "El asistente no respondió. Probá de nuevo.", status >= 500 ? (status === 503 ? 503 : 502) : status, error?.code || "assistant_error");
    err.expose = true; // los mensajes del asistente ya están redactados para el entrenador
    throw err;
  }
  const resolved = resolveExerciseRefs(reply.text, candidates);
  return {
    question: input.question,
    answer: resolved.text,
    exercises: resolved.exercises.map(({ key, name, area, route, minutes }) => ({ key, name, area, route, minutes })),
    invalidRefs: resolved.invalid,
    truncated: Boolean(reply.truncated),
    model: reply.model || null,
    // Transparencia: qué se envió (sin nombres).
    sent: { conditions: input.conditions, playerSummary: summary, exercises: candidates.length }
  };
}
