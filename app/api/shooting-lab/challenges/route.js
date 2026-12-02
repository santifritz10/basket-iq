import { getShootingChallenges } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Desafíos de un jugador: sus objetivos de lanzamiento con el progreso calculado. */
export async function GET(req) {
  const playerId = new URL(req.url).searchParams.get("player") || "";
  return withLabUser((user) => getShootingChallenges(user.id, playerId));
}
