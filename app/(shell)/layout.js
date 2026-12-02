import { requireUserOrRedirect } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/**
 * Pantallas de Next que viven dentro de la estructura principal de Basket Lab
 * (barra lateral + área de contenido). Cada página elige su sección activa con
 * <AppShell section="…">.
 */
export default async function ShellLayout({ children }) {
  await requireUserOrRedirect();
  return children;
}
