import { createShootingRoutine, getShootingRoutines } from "@/services/server/shooting-lab-service";
import { readJson, withLabUser } from "../_helpers";

export const dynamic = "force-dynamic";

/** Rutinas del entrenador (training_routines), modelos y entrenamientos de Training Lab. */
export async function GET() {
  return withLabUser((user) => getShootingRoutines(user.id));
}

export async function POST(req) {
  const body = await readJson(req);
  return withLabUser((user) => createShootingRoutine(user.id, body));
}
