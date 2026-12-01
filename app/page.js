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

const playerTrackingNavAction = playerDomainPublicConfig.write
  ? "window.location.href='/players'"
  : "loadContent('player_tracking_hub')";

const sidebarUiEnhancerScript = `
(function setupSidebarUiEnhancements() {
  function decorateSidebar() {
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    var iconMap = {
      fundamentos: 'dribbble',
      ataques: 'swords',
      'defensas-zona': 'shield',
      presion: 'zap',
      planilla: 'clipboard-list',
      'planificacion-menu': 'calendar-range',
      'player-tracking-menu': 'users',
      jugadas: 'library',
      desafios: 'target',
      'mi-progreso': 'graduation-cap',
      'asistente-ia': 'bot'
    };

    var toggles = sidebar.querySelectorAll('.sidebar-toggle[data-group]');
    toggles.forEach(function (toggle) {
      if (toggle.querySelector('.sidebar-label-wrap')) return;
      var group = toggle.getAttribute('data-group');
      var iconName = iconMap[group] || 'circle';

      var iconEl = document.createElement('i');
      iconEl.setAttribute('data-lucide', iconName);
      iconEl.className = 'sidebar-lucide';

      var arrow = toggle.querySelector('.sidebar-toggle-icon');
      var textNode = null;
      for (var i = 0; i < toggle.childNodes.length; i++) {
        var n = toggle.childNodes[i];
        if (n.nodeType === 3 && n.textContent.trim()) {
          textNode = n;
          break;
        }
      }
      var textSpan = textNode ? null : toggle.querySelector('span:not(.sidebar-toggle-icon)');
      var labelText = textNode ? textNode.textContent.trim() : (textSpan ? textSpan.textContent.trim() : '');
      if (textSpan) textSpan.remove();
      if (textNode) textNode.remove();

      var labelWrap = document.createElement('span');
      labelWrap.className = 'sidebar-label-wrap';
      labelWrap.textContent = labelText;

      if (arrow) toggle.insertBefore(iconEl, arrow.nextSibling);
      else toggle.insertBefore(iconEl, toggle.firstChild);
      toggle.appendChild(labelWrap);
    });

    var nav = sidebar.querySelector('.sidebar-nav');
    if (nav && nav.dataset.flatNavApplied !== '1') {
      nav.dataset.flatNavApplied = '1';
      nav.innerHTML = [
        '<p class="sidebar-section-title">Fundamentos</p>',
        '<div class="sidebar-group">' +
        '  <div class="sidebar-toggle sidebar-toggle-flat sidebar-toggle-collapsible" data-group="fundamentos-flat" onclick="toggleSidebarGroup(this)"><span class="sidebar-toggle-icon">▶</span><span>Fundamentos</span></div>' +
        '  <ul class="sidebar-submenu" id="fundamentos-flat">' +
        '    <li onclick="loadContent(\\'fundamentos\\')">Academia de fundamentos</li>' +
        '    <li onclick="loadContent(\\'fund_cat_dribbling\\')">Dribbling</li>' +
        '    <li onclick="loadContent(\\'fund_cat_pase\\')">Pase</li>' +
        '    <li onclick="loadContent(\\'fund_cat_tiro\\')">Tiro</li>' +
        '    <li onclick="loadContent(\\'fund_cat_finalizaciones\\')">Finalizaciones</li>' +
        '    <li onclick="loadContent(\\'fund_cat_juego_pies\\')">Juego de pies</li>' +
        '    <li onclick="loadContent(\\'fund_cat_posteo\\')">Posteo</li>' +
        '    <li onclick="loadContent(\\'fund_cat_defensa\\')">Defensa individual</li>' +
        '    <li onclick="loadContent(\\'fund_cat_rebote\\')">Rebote</li>' +
        '  </ul>' +
        '</div>',
        '<p class="sidebar-section-title">Táctica</p>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="ataques" onclick="loadContent(\\'ataques_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Ataques</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="defensas-zona" onclick="loadContent(\\'defensas_zona_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Defensas en Zona</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="presion" onclick="loadContent(\\'presion_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Presión</span></div></div>',
        '<p class="sidebar-section-title">Aprendizaje</p>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="desafios" onclick="loadContent(\\'desafios_tacticos\\')"><span class="sidebar-toggle-icon">▶</span><span>Desafíos tácticos</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="mi-progreso" onclick="loadContent(\\'mi_progreso\\')"><span class="sidebar-toggle-icon">▶</span><span>Mi progreso</span></div></div>',
        '<p class="sidebar-section-title">Herramientas del coach</p>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="planilla" onclick="loadContent(\\'planilla_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Planilla</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="planificacion-menu" onclick="loadContent(\\'planificacion_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Planificación</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="player-tracking-menu" onclick="${playerTrackingNavAction}"><span class="sidebar-toggle-icon">▶</span><span>Seguimiento de Jugadores</span></div></div>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="jugadas" onclick="loadContent(\\'jugadas_hub\\')"><span class="sidebar-toggle-icon">▶</span><span>Jugadas Guardadas</span></div></div>',
        '<p class="sidebar-section-title">Inteligencia</p>',
        '<div class="sidebar-group"><div class="sidebar-toggle sidebar-toggle-flat" data-group="asistente-ia" onclick="window.location.href=\\'/assistant\\'"><span class="sidebar-toggle-icon">▶</span><span>Asistente IA</span></div></div>'
      ].join('');
    }

    if (nav && nav.dataset.flatNavApplied !== '1' && !nav.querySelector('.sidebar-section-title')) {
      var topGroups = Array.prototype.slice.call(nav.querySelectorAll(':scope > .sidebar-group'));
      var lastSectionTitle = null;
      topGroups.forEach(function (group) {
        var t = group.querySelector(':scope > .sidebar-toggle[data-group]');
        if (!t) return;
        var g = t.getAttribute('data-group');
        var title = null;
        if (g === 'fundamentos' || g === 'ataques' || g === 'defensas-zona' || g === 'presion') title = 'Fundamentos y juego';
        if (g === 'planilla' || g === 'planificacion-menu' || g === 'player-tracking-menu' || g === 'jugadas') title = 'Herramientas del coach';
        if (!title) return;
        if (lastSectionTitle === title) return;
        var heading = document.createElement('p');
        heading.className = 'sidebar-section-title';
        heading.textContent = title;
        nav.insertBefore(heading, group);
        lastSectionTitle = title;
      });
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ attrs: { width: '15', height: '15', stroke: '1.9' } });
    }
  }

  function bindActiveHighlight() {
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar || sidebar.dataset.activeBound === '1') return;
    sidebar.dataset.activeBound = '1';

    sidebar.addEventListener('click', function (ev) {
      var item = ev.target.closest('.sidebar-submenu li[onclick]');
      if (item) {
        sidebar.querySelectorAll('.sidebar-submenu li.is-active').forEach(function (el) {
          el.classList.remove('is-active');
        });
        item.classList.add('is-active');
        return;
      }
      var flatToggle = ev.target.closest('.sidebar-toggle-flat');
      if (flatToggle) {
        sidebar.querySelectorAll('.sidebar-toggle-flat.is-active').forEach(function (el) {
          el.classList.remove('is-active');
        });
        flatToggle.classList.add('is-active');
      }
    });
  }

  function boot() {
    decorateSidebar();
    bindActiveHighlight();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
`;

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
      <Script src="/assets/js/video-catalog.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/fundamentos-figures.js?v=20261129h" strategy="afterInteractive" />
      <Script src="/assets/js/player-domain-api.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/player-domain-realtime.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/shooting-zones-heatmap.js?v=20260714" strategy="afterInteractive" />
      <Script src="/assets/js/supabase-config.js" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-board.js?v=20261129x" strategy="afterInteractive" />
      <Script src="/assets/js/simulator.js?v=20261126i" strategy="afterInteractive" />
      <Script src="/assets/js/academy.js?v=20261128z" strategy="afterInteractive" />
      <Script src="/assets/js/drill-templates.js?v=20261129a" strategy="afterInteractive" />
      <Script src="/assets/js/modal-kit.js?v=20261201sc" strategy="afterInteractive" />
      <Script src="/assets/js/exercises.js?v=20261130e6" strategy="afterInteractive" />
      <Script src="/assets/js/training-lab-core.js?v=20261130s4" strategy="afterInteractive" />
      <Script src="/assets/js/training-pdf.js?v=20261130c" strategy="afterInteractive" />
      <Script src="/assets/js/training-lab.js?v=20261201sc" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab-core.js?v=20261130s4" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab-export.js?v=20261130s4" strategy="afterInteractive" />
      <Script src="/assets/js/season-lab.js?v=20261130s4" strategy="afterInteractive" />
      <Script src="/assets/js/exercise-ficha.js?v=20261128z" strategy="afterInteractive" />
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
      <Script src="/assets/js/fundamentos-academy.js?v=20261130e6" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-media.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-catalog.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/tactical-lab.js?v=20261128c" strategy="afterInteractive" />
      <Script src="/assets/js/main.js?v=20261201sc" strategy="afterInteractive" />
      <Script id="legacy-toggle-sidebar" strategy="afterInteractive">
        {toggleSidebarScript}
      </Script>
      <Script id="sidebar-ui-enhancer" strategy="afterInteractive">
        {sidebarUiEnhancerScript}
      </Script>
    </>
  );
}
