import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/assistant/rate-limit";
import { buildSystemInstruction } from "@/lib/server/assistant/prompts";
import { generateAssistantReply } from "@/lib/server/assistant/gemini";
import { errorResponse, handleRouteError, readJson, requireUser, unauthorized } from "@/lib/server/assistant/http";
import {
  PROPOSAL_INSTRUCTIONS,
  PROPOSAL_SCHEMA,
  REFLECTION_INSTRUCTIONS,
  buildProposalPrompt,
  buildReflectionPrompt,
  parseJsonReply,
  parseTrainingPlanRequest,
  validateProposal
} from "@/lib/assistant/training-plan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Training Lab · Asistente (fase 8). Una sola llamada a Gemini por pedido del
 * entrenador, con el mismo control de frecuencia que el resto del asistente.
 * La propuesta se valida contra los candidatos enviados; nunca se guarda sola.
 */
export async function POST(req) {
  const user = await requireUser();
  if (!user) return unauthorized();
  try {
    const parsed = parseTrainingPlanRequest(await readJson(req, 60_000));
    if (!parsed.ok) return errorResponse(400, parsed.error, "invalid_request");
    const limit = checkRateLimit(user.id);
    if (!limit.allowed) {
      const message =
        limit.scope === "minute"
          ? "Estás enviando muchas consultas seguidas. Esperá un minuto y volvé a intentar."
          : "Llegaste al límite diario de consultas al asistente. Mañana vas a poder seguir.";
      return errorResponse(429, message, "rate_limited", {}, { "Retry-After": String(limit.retryAfterSeconds) });
    }
    const d = parsed.data;
    if (d.mode === "reflexion") {
      const systemInstruction = buildSystemInstruction("tecnico", [{ title: "Instrucciones para esta consulta", content: REFLECTION_INSTRUCTIONS }], { persistent: false });
      const reply = await generateAssistantReply({ systemInstruction, messages: [{ role: "user", text: buildReflectionPrompt(d) }] });
      return NextResponse.json({ ok: true, mode: d.mode, reply: reply.text, truncated: reply.truncated, model: reply.model });
    }
    const systemInstruction = buildSystemInstruction("planificador", [{ title: "Instrucciones para esta consulta", content: PROPOSAL_INSTRUCTIONS }], { persistent: false });
    const reply = await generateAssistantReply({ systemInstruction, messages: [{ role: "user", text: buildProposalPrompt(d) }], responseSchema: PROPOSAL_SCHEMA });
    const json = parseJsonReply(reply.text);
    if (!json) return errorResponse(502, "El asistente respondió en un formato que no se pudo leer. Probá de nuevo.", "bad_format");
    const proposal = validateProposal(json, d.candidatos, d.condiciones.duracion);
    if (!proposal.bloques.length) return errorResponse(422, "El asistente no eligió ningún ejercicio válido de la lista. Probá con otro pedido.", "empty_proposal", { descartados: proposal.descartados });
    return NextResponse.json({ ok: true, mode: d.mode, proposal, truncated: reply.truncated, model: reply.model });
  } catch (error) {
    return handleRouteError(error);
  }
}
