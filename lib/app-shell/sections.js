/**
 * Traducción de los ítems de la barra lateral (que llaman a loadContent('<id>')
 * en la app principal) a direcciones, para las pantallas de Next que comparten
 * la estructura principal.
 */
const SECTION_PATTERN = /^[a-z0-9_-]{1,80}$/i;

/** Secciones que ya son páginas propias: se va directo, sin pasar por la app principal. */
function directHref(sectionId, { playersHref = null } = {}) {
  if (sectionId === "shooting_training" || sectionId === "shooting_heatmap") return "/shooting";
  if (sectionId === "player_tracking" && playersHref) return playersHref;
  return null;
}

export function sectionHref(sectionId, options = {}) {
  const id = String(sectionId || "");
  const direct = directHref(id, options);
  if (direct) return direct;
  if (!SECTION_PATTERN.test(id) || id === "dashboard") return "/";
  return `/?seccion=${encodeURIComponent(id)}`;
}
