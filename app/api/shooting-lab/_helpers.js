import { NextResponse } from "next/server";
import { getAuthenticatedUserFromCookies } from "@/lib/server/auth";

export async function withLabUser(handler) {
  const user = await getAuthenticatedUserFromCookies();
  if (!user?.id) return NextResponse.json({ ok: false, error: "Iniciá sesión para continuar.", code: "unauthorized" }, { status: 401 });
  try {
    const data = await handler(user);
    return NextResponse.json({ ok: true, ...data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = Number(error?.status) || 500;
    // Mensajes pensados para mostrarse (migración sin correr, asistente sin configurar o sin respuesta).
    const expose = /_not_installed$/.test(String(error?.code || "")) || error?.expose === true;
    if (status >= 500 && !expose) console.error("[ShootingLab]", error);
    return NextResponse.json(
      {
        ok: false,
        error: status >= 500 && !expose ? "Error del servidor. Probá de nuevo." : error.message,
        code: error?.code || "server_error",
        details: error?.details
      },
      { status }
    );
  }
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
