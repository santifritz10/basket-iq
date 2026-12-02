import { getLegacySidebarMarkup } from "@/lib/server/legacy-markup";
import { playerDomainFlags } from "@/lib/server/player-domain-flags";
import AppShellBridge from "./AppShellBridge";

/**
 * Estructura principal de Basket Lab para las pantallas de Next.
 *
 * Usa exactamente el mismo marcado de la barra lateral que la app principal
 * (se lee de index.html, no se copia) y las mismas clases de estructura
 * (.container / .sidebar / #content) que define css/app-shell.css. Así la
 * pantalla hereda el logo, el menú, el responsive y el sistema de
 * desplazamiento global sin duplicar nada.
 *
 * `section` es el id de la sección del menú que queda marcada como activa.
 */
export default async function AppShell({ section, children }) {
  const sidebar = await getLegacySidebarMarkup();
  return (
    <div id="app-container" className="container bl-next-shell">
      {/* display: contents → el <aside> queda como hijo directo del contenedor flex. */}
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: sidebar }} />
      <main className="content bl-next-content" id="content">
        {children}
      </main>
      <AppShellBridge section={section} playersHref={playerDomainFlags.write ? "/players" : null} />
    </div>
  );
}
