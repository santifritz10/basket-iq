import { getShootingLabHome } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Inicio de Shooting Lab: resumen liviano, sin registros individuales. */
export async function GET() {
  return withLabUser((user) => getShootingLabHome(user.id));
}
