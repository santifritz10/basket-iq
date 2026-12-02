import { updateShootingRoutine } from "@/services/server/shooting-lab-service";
import { readJson, withLabUser } from "../../_helpers";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { routineId } = await params;
  const body = await readJson(req);
  return withLabUser((user) => updateShootingRoutine(user.id, routineId, body));
}
