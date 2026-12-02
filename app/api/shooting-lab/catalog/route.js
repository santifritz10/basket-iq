import { getShootingCatalogList, getShootingExercise } from "@/services/server/shooting-lab-service";
import { withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/**
 * Ejercicios de la Academia para armar rutinas (solo lectura).
 * Sin parámetros: la lista liviana. ?key=artículo:ejercicio: el detalle de uno.
 */
export async function GET(req) {
  const key = new URL(req.url).searchParams.get("key");
  return withLabUser(() => (key ? getShootingExercise(key) : getShootingCatalogList()));
}
