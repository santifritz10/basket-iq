import { NextResponse } from "next/server";
import { getAuthenticatedUserFromCookies, isSameOriginRequest } from "@/lib/server/auth";
import { createSupabaseServiceServerClient } from "@/lib/server/supabase";
import { isMissingFeedbackTable, parseFeedbackRequest } from "@/lib/feedback/validation";
import { isAdminEmail } from "@/lib/feedback/admin";

const NOT_READY = {
  ok: false,
  error: "not_ready",
  message: "Las opiniones todavía no están activadas: falta ejecutar docs/sql/021-app-feedback.sql en Supabase."
};

function storageError(error) {
  if (isMissingFeedbackTable(error)) return NextResponse.json(NOT_READY, { status: 503 });
  console.error("[feedback] storage error", { code: error?.code, message: String(error?.message || "").slice(0, 200) });
  return NextResponse.json({ ok: false, error: "No se pudo guardar tu opinión. Probá de nuevo en un rato." }, { status: 500 });
}

/** Devuelve la opinión que ya dejó el usuario (si existe). */
export async function GET() {
  const user = await getAuthenticatedUserFromCookies();
  if (!user?.id) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const supabase = createSupabaseServiceServerClient();
  const { data, error } = await supabase
    .from("app_feedback")
    .select("rating, comment, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();
  const isAdmin = isAdminEmail(user.email);
  if (error) {
    const res = storageError(error);
    if (!isAdmin) return res;
    const body = await res.json();
    return NextResponse.json({ ...body, isAdmin }, { status: res.status });
  }
  return NextResponse.json({ ok: true, feedback: data || null, isAdmin });
}

/** Guarda o actualiza la calificación y opinión del usuario (una por usuario). */
export async function POST(req) {
  if (!isSameOriginRequest(req)) return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  const user = await getAuthenticatedUserFromCookies();
  if (!user?.id) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Pedido inválido." }, { status: 400 });
  }
  const parsed = parseFeedbackRequest(body);
  if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });

  const supabase = createSupabaseServiceServerClient();
  const { data, error } = await supabase
    .from("app_feedback")
    .upsert(
      {
        user_id: user.id,
        user_email: user.email || null,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    )
    .select("rating, comment, updated_at")
    .single();
  if (error) return storageError(error);
  return NextResponse.json({ ok: true, feedback: data });
}
