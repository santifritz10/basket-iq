"use client";

import { useEffect } from "react";
import { sectionHref } from "@/lib/app-shell/sections";

/**
 * Conecta la barra lateral (marcado de la app principal) con una pantalla de Next.
 *
 * Los ítems del menú llaman a funciones globales de la app principal
 * (loadContent, loadBoard, toggleSidebarGroup). Fuera de esa app no existen:
 * acá se definen versiones que llevan a la app principal con la sección pedida
 * (/?seccion=…), que js/main.js abre al iniciar. No se duplica el menú ni la
 * navegación: solo se traduce el clic a una dirección.
 */
function toggleSidebarGroup(elm) {
  const groupId = elm.getAttribute("data-group");
  const sub = document.getElementById(groupId);
  const icon = elm.querySelector(".sidebar-toggle-icon");
  if (!sub) return;
  const isOpen = sub.classList.contains("open");
  sub.classList.toggle("open", !isOpen);
  elm.classList.toggle("open", !isOpen);
  if (icon) icon.textContent = isOpen ? "▶" : "▼";
}

function markActive(section) {
  const sidebar = document.querySelector(".bl-next-shell .sidebar");
  if (!sidebar || !section) return;
  const items = sidebar.querySelectorAll(".sidebar-submenu li[onclick]");
  items.forEach((li) => {
    const on = (li.getAttribute("onclick") || "").includes(`'${section}'`);
    li.classList.toggle("is-active", on);
    if (on) {
      li.setAttribute("aria-current", "page");
      const sub = li.closest(".sidebar-submenu");
      const toggle = sub && sidebar.querySelector(`.sidebar-toggle[data-group="${sub.id}"]`);
      if (sub && toggle && !sub.classList.contains("open")) toggleSidebarGroup(toggle);
    }
  });
}

export default function AppShellBridge({ section, playersHref = null }) {
  useEffect(() => {
    const go = (href) => {
      if (href === window.location.pathname) {
        // Misma pantalla (por ejemplo, Shooting Lab desde Shooting Lab): vuelve a su inicio.
        window.dispatchEvent(new CustomEvent("basketlab:section-home"));
        return;
      }
      window.location.assign(href);
    };
    const prev = { loadContent: window.loadContent, loadBoard: window.loadBoard, toggleSidebarGroup: window.toggleSidebarGroup };
    window.loadContent = (id) => go(sectionHref(id, { playersHref }));
    window.loadBoard = () => go("/?seccion=pizarra");
    window.toggleSidebarGroup = toggleSidebarGroup;
    markActive(section);

    // Celular: igual que en la app principal, la sección arranca en su contenido
    // (la barra lateral queda arriba, a un desplazamiento).
    if (window.matchMedia("(max-width: 980px)").matches && !window.location.hash) {
      const content = document.getElementById("content");
      if (content) window.scrollTo({ top: content.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }
    return () => {
      window.loadContent = prev.loadContent;
      window.loadBoard = prev.loadBoard;
      window.toggleSidebarGroup = prev.toggleSidebarGroup;
    };
  }, [section, playersHref]);
  return null;
}
