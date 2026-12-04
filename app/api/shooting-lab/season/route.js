import { getSeasonShooting } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/**
 * Lanzamiento de un ciclo de Season Lab: lo previsto (rutinas, objetivos, evaluaciones vinculadas) y lo
 * realizado en Shooting Lab. Solo lectura: no crea sesiones ni cambia objetivos.
 */
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const query = Object.fromEntries(["from", "to", "routines", "goals", "category", "team"].map((k) => [k, q.get(k) || ""]));
  return withLabUser((user) => getSeasonShooting(user.id, query));
}
