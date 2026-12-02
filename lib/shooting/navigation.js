/**
 * Shooting Lab — vistas y direcciones (lógica pura, la usan la pantalla y los tests).
 *
 * Entrar a /shooting sin nada más SIEMPRE muestra el inicio: nunca se abre sola
 * una sesión ni el registrador. Excepción explícita: /shooting?player=… (enlace
 * «Ver el lanzamiento de este jugador» desde su perfil) abre el análisis de ese jugador.
 * /shooting?session=…&cancha=1 vuelve al modo cancha de esa sesión (por ejemplo,
 * al recargar la página en medio de un entrenamiento).
 */
export const AREAS = [
  { id: "inicio", label: "Inicio" },
  { id: "registrar", label: "Registrar" },
  { id: "analisis", label: "Análisis" },
  { id: "rutinas", label: "Rutinas" },
  { id: "historial", label: "Historial" }
];
const AREA_IDS = new Set(AREAS.map((a) => a.id));
/** Nombres anteriores de las vistas (enlaces guardados): siguen funcionando. */
const LEGACY_VIEWS = { history: "historial", new: "registrar", dashboard: "analisis" };

export function viewFromSearch(search) {
  const q = new URLSearchParams(search || "");
  if (q.get("session")) return { name: "session", id: q.get("session"), ...(q.get("cancha") === "1" ? { court: true } : {}) };
  const raw = q.get("view");
  const view = LEGACY_VIEWS[raw] || raw;
  if (view && AREA_IDS.has(view)) return { name: view };
  if (q.get("player")) return { name: "analisis" };
  return { name: "inicio" };
}

export function urlForView(view, playerId) {
  const q = new URLSearchParams();
  if (view.name === "session") {
    q.set("session", view.id);
    if (view.court) q.set("cancha", "1");
  }
  else if (view.name !== "inicio") q.set("view", view.name);
  if (playerId && (view.name === "analisis" || view.name === "registrar")) q.set("player", playerId);
  const s = q.toString();
  return `/shooting${s ? `?${s}` : ""}`;
}
