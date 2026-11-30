import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/assistant/rate-limit";
import { buildSystemInstruction } from "@/lib/server/assistant/prompts";
import { generateAssistantReply } from "@/lib/server/assistant/gemini";
import { errorResponse, handleRouteError, readJson, requireUser, unauthorized } from "@/lib/server/assistant/http";
import { parseJsonReply } from "@/lib/assistant/training-plan";
import {
  SEASON_PROPOSAL_INSTRUCTIONS,
  SEASON_PROPOSAL_SCHEMA,
  SEASON_REVIEW_INSTRUCTIONS,
  buildSeasonProposalPrompt,
  buildSeasonReviewPrompt,
  parseSeasonPlanRequest,
  validateSeasonProposal
} from "@/lib/assistant/season-plan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Season Lab · Asistente (fase 6). Una sola llamada a Gemini por pedido del entrenador,
 * con el mismo control de frecuencia que el resto del asistente. Nada se guarda acá:
 * la propuesta se valida contra los ciclos y contenidos enviados y el entrenador decide.
 */
export async function POST(req) {
  const user = await requireUser();
  if (!user) return unauthorized();
  try {
    const parsed = parseSeasonPlanRequest(await readJson(req, 80_000));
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
    if (d.mode === "revision") {
      const systemInstruction = buildSystemInstruction("planificador", [{ title: "Instrucciones para esta consulta", content: SEASON_REVIEW_INSTRUCTIONS }], { persistent: false });
      const reply = await generateAssistantReply({ systemInstruction, messages: [{ role: "user", text: buildSeasonReviewPrompt(d) }] });
      return NextResponse.json({ ok: true, mode: d.mode, reply: reply.text, truncated: reply.truncated, model: reply.model });
    }
    const systemInstruction = buildSystemInstruction("planificador", [{ title: "Instrucciones para esta consulta", content: SEASON_PROPOSAL_INSTRUCTIONS }], { persistent: false });
    const reply = await generateAssistantReply({ systemInstruction, messages: [{ role: "user", text: buildSeasonProposalPrompt(d) }], responseSchema: SEASON_PROPOSAL_SCHEMA });
    const json = parseJsonReply(reply.text);
    if (!json) return errorResponse(502, "El asistente respondió en un formato que no se pudo leer. Probá de nuevo.", "bad_format");
    const proposal = validateSeasonProposal(json, d);
    if (!proposal.ciclos.length) return errorResponse(422, "El asistente no propuso contenidos válidos de la lista. Probá con otro pedido.", "empty_proposal", { descartados: proposal.descartados });
    return NextResponse.json({ ok: true, mode: d.mode, proposal, truncated: reply.truncated, model: reply.model });
  } catch (error) {
    return handleRouteError(error);
  }
}
