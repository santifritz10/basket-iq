import { duplicateShootingRoutine } from "@/services/server/shooting-lab-service";
import { readJson, withLabUser } from "../../../_helpers";

export const dynamic = "force-dynamic";

export async function POST(req, { params }) {
  const { routineId } = await params;
  const body = await readJson(req);
  return withLabUser((user) => duplicateShootingRoutine(user.id, routineId, body));
}
