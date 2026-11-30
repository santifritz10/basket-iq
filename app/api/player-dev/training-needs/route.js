import { getTrainingNeeds } from "@/services/server/player-dev-service";
import { withLabUser } from "@/app/api/shooting-lab/_helpers";

export const dynamic = "force-dynamic";

/** Resumen agregado (sin nombres) de los objetivos activos de los jugadores, para Training Lab. */
export async function GET(req) {
  const categoria = (new URL(req.url).searchParams.get("categoria") || "").slice(0, 60);
  return withLabUser((user) => getTrainingNeeds(user.id, categoria));
}
