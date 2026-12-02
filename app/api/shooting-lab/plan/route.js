import { getShootingPlan } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Plan de tiro sugerido para un jugador. Solo lectura: no guarda ni aplica nada. */
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const query = Object.fromEntries(["minutes", "players", "hoops", "days", "minSample"].map((k) => [k, q.get(k)]));
  return withLabUser((user) => getShootingPlan(user.id, q.get("player") || "", query));
}
