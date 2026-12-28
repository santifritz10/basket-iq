import Script from "next/script";
import { getLegacyBodyMarkup } from "@/lib/server/legacy-markup";

const toggleSidebarScript = `
function toggleSidebarGroup(elm) {
  var groupId = elm.getAttribute('data-group');
  var sub = document.getElementById(groupId);
  var icon = elm.querySelector('.sidebar-toggle-icon');
  if (!sub) return;
  var isOpen = sub.classList.contains('open');
  sub.classList.toggle('open', !isOpen);
  elm.classList.toggle('open', !isOpen);
  if (icon) icon.textContent = isOpen ? '▶' : '▼';
}
`;

const playerDomainPublicConfig = {
  enabled: process.env.NEXT_PUBLIC_PLAYER_CENTRIC_ENABLED === "true",
  read: process.env.NEXT_PUBLIC_PLAYER_CENTRIC_ENABLED === "true" || process.env.NEXT_PUBLIC_PLAYER_CENTRIC_READ === "true",
  write: process.env.NEXT_PUBLIC_PLAYER_CENTRIC_ENABLED === "true" || process.env.NEXT_PUBLIC_PLAYER_CENTRIC_WRITE === "true",
  realtime: process.env.NEXT_PUBLIC_PLAYER_CENTRIC_ENABLED === "true" || process.env.NEXT_PUBLIC_PLAYER_CENTRIC_REALTIME === "true"
};

const playerDomainConfigScript = `
window.BasketLabPlayerDomainConfig = ${JSON.stringify(playerDomainPublicConfig)};
`;

export default async function HomePage() {
  const legacyBodyMarkup = await getLegacyBodyMarkup();

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: legacyBodyMarkup }} />
      <Script src="https://unpkg.com/lucide@1.70.0" strategy="afterInteractive" />
      <Script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.100.1/dist/umd/supabase.js" strategy="beforeInteractive" />
      <Script id="player-domain-config" strategy="beforeInteractive">
        {playerDomainConfigScript}
      </Script>
      <Script src="/assets/js/fundamentos-data.js?v=20260702" strategy="afterInteractive" />
      <Script src="/assets/js/fundamentos-catalog.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/fundamentos-media.js?v=20261128b" strategy="afterInteractive" />
      <Script src="/assets/js/video-catalog.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/fundamentos-figures.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/player-domain-api.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/player-domain-realtime.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/shooting-zones-heatmap.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/supabase-config.js" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-board.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/simulator.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/drill-templates.js?v=20261129a" strategy="afterInteractive" />
      <Script src="/assets/js/modal-kit.js?v=20261201sc" strategy="afterInteractive" />
      <Script src="/assets/js/print-doc.js?v=20261228a" strategy="afterInteractive" />
      <Script src="/assets/js/exercises.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/training-lab-core.js?v=20261217pf3" strategy="afterInteractive" />
      <Script src="/assets/js/training-pdf.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/training-lab.js?v=20261228a" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab-core.js?v=20261204e5" strategy="afterInteractive" />
      <Script src="/assets/js/dashboard-core.js?v=20261207a1" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab-export.js?v=20261204e5" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab.js?v=20261228a" strategy="afterInteractive" />
      <Script src="/assets/js/exercise-ficha.js?v=20261217pf3" strategy="afterInteractive" />
      <Script src="/assets/js/assistant-bridge.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/challenges.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/zona-2-3.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/zona-3-2.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/zona-1-3-1.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/pick-and-roll.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/superioridades.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/spacing.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/presion.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/desafios.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-crossover.js?v=20261128z" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-catch-shoot.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-bandeja.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-closeout.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-extension.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-finger-roll.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-lectura-poste.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-pase-poste.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/fund-trayectoria.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/tl-ventajas.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/tl-5-out.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/tl-ataque-zona-2-3.js?v=20261128y" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/tl-drop.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/tl-balance-defensivo.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-dominio.js?v=20261129a" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-pase.js?v=20261129a" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-lanzamiento.js?v=20261129b" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-finalizaciones.js?v=20261129c" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-pies.js?v=20261129d" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-poste.js?v=20261129e" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-defensa.js?v=20261129f" strategy="afterInteractive" />
      <Script src="/assets/js/academy-content/biblioteca-rebote.js?v=20261129g" strategy="afterInteractive" />
      <Script src="/assets/js/physical-core.js?v=20261217pf3" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-activacion.js?v=20261217pf4" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-entrada-calor.js?v=20261217pf4" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-propiocepcion.js?v=20261217pf4" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-fuerza.js?v=20261217pf4" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-velocidad.js?v=20261217pf4" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-evaluacion.js?v=20261217pf5" strategy="afterInteractive" />
      <Script src="/assets/js/physical-content/pf-videos.js?v=20261216pf1" strategy="afterInteractive" />
      <Script src="/assets/js/physical-library.js?v=20261217pf3" strategy="afterInteractive" />
      <Script src="/assets/js/physical-tests.js?v=20261217pf5" strategy="afterInteractive" />
      <Script src="/assets/js/fundamentos-academy.js?v=20261130e6" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-media.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-catalog.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-lab.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/main.js?v=20261228a" strategy="afterInteractive" />
      <Script id="legacy-toggle-sidebar" strategy="afterInteractive">
        {toggleSidebarScript}
      </Script>
    </>
  );
}
