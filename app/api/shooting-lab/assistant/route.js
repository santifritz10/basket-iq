import { askShootingAssistant } from "@/services/server/shooting-lab-service";
import { readJson, withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Consulta opcional al asistente (Gemini del lado del servidor). Nunca se llama sola ni guarda cambios. */
export async function POST(req) {
  const body = await readJson(req);
  return withLabUser((user) => askShootingAssistant(user.id, body));
}
