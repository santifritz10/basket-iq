import { getShootingAssessments } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Evaluaciones técnicas de lanzamiento (Jugadores Lab) de un jugador: solo lectura. */
export async function GET(req) {
  const playerId = new URL(req.url).searchParams.get("player") || "";
  return withLabUser((user) => getShootingAssessments(user.id, playerId));
}
