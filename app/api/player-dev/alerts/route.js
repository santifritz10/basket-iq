import { getPlayerAlerts } from "@/services/server/player-dev-service";
import { withLabUser } from "@/app/api/shooting-lab/_helpers";

export const dynamic = "force-dynamic";

/** Avisos de jugadores para el panel principal (asistencia, objetivos, evaluaciones, borradores). Solo lectura. */
export async function GET(req) {
  const today = (new URL(req.url).searchParams.get("hoy") || "").slice(0, 10);
  return withLabUser((user) => getPlayerAlerts(user.id, today));
}
