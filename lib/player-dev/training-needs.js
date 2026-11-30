/**
 * Training Lab ← Seguimiento de jugadores y Shooting Lab (fase 8).
 *
 * Devuelve SOLO un resumen agregado de los objetivos activos que el propio
 * entrenador cargó a sus jugadores: cuántos jugadores tienen un objetivo de
 * cada foco, sin nombres, ids ni valores. Sirve para orientar la búsqueda de
 * ejercicios; no es un diagnóstico ni modifica nada.
 *
 * Reglas:
 * - Solo jugadores a los que el usuario tiene acceso (player_members activo).
 * - Solo objetivos activos con métrica conocida. Los objetivos de texto libre
 *   o de partido no se interpretan: se informan como "sin relación directa".
 * - Nunca escribe: planificar un ejercicio no cambia objetivos ni evaluaciones.
 */
import { accessMap } from "../shooting/lab-core.js";

/** Foco de entrenamiento de cada métrica. q = búsqueda en la biblioteca de Training Lab. */
const ASSESS_FOCUS = {
  drib_weak_hand: { id: "mano-debil", label: "Mano menos hábil", q: "mano débil" },
  drib_control: { id: "dominio", label: "Dominio del balón", q: "dominio del balón" },
  shot_mechanics: { id: "lanzamiento", label: "Lanzamiento", q: "lanzamiento" },
  shot_consistency: { id: "lanzamiento", label: "Lanzamiento", q: "lanzamiento" },
  pass_accuracy: { id: "pase", label: "Pase", q: "pase" },
  pass_decisions: { id: "decisiones", label: "Toma de decisiones", q: "lectura" },
  finish_definition: { id: "finalizaciones", label: "Finalizaciones", q: "finalización" },
  finish_both_hands: { id: "finalizar-ambas", label: "Finalizar con las dos manos", q: "elección de mano" },
  def_on_ball: { id: "defensa-individual", label: "Defensa individual", q: "defensa individual" },
  def_help: { id: "ayudas", label: "Ayudas y rotaciones", q: "ayuda" },
  offball_spacing: { id: "espaciado", label: "Espaciado y cortes", q: "spacing" },
  reb_boxout: { id: "rebote", label: "Rebote", q: "rebote" },
  reb_pursuit: { id: "rebote", label: "Rebote", q: "rebote" },
  dec_general: { id: "decisiones", label: "Toma de decisiones", q: "lectura" },
  tac_concepts: { id: "lectura-tactica", label: "Lectura táctica", q: "lectura" }
};

const SHOOT_FOCUS = {
  "shoot.ft_pct": { id: "tiro-libre", label: "Tiro libre (Shooting Lab)", q: "tiro libre" },
  "shoot.three_pct": { id: "triple", label: "Triples (Shooting Lab)", q: "triple" }
};
const SHOOT_GENERIC = { id: "lanzamiento-sl", label: "Lanzamiento (Shooting Lab)", q: "lanzamiento" };

/** Foco de un objetivo, o null si su métrica no se relaciona directamente con ejercicios. */
export function goalFocus(goal) {
  const key = String(goal?.metric_key || "");
  if (key.startsWith("assess:")) return ASSESS_FOCUS[key.slice(7)] || null;
  if (SHOOT_FOCUS[key]) return SHOOT_FOCUS[key];
  if (/^shoot\.(fg_pct|two_pct|zone_pct:)/.test(key) || key.startsWith("shoot.zone_pct")) return SHOOT_GENERIC;
  return null; // partidos, volumen, manual o texto libre: no se interpretan
}

const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/**
 * Agrega objetivos activos por foco. players: [{ id, category, team }]; goals: [{ player_id, metric_key }].
 * categoria: si se indica y hay jugadores de esa categoría, se usan solo esos.
 */
export function aggregateNeeds(players, goals, categoria) {
  const cat = norm(categoria);
  const inCat = cat ? players.filter((p) => norm(p.category) === cat || norm(p.team) === cat) : [];
  const scoped = cat && inCat.length ? inCat : players;
  const ids = new Set(scoped.map((p) => p.id));
  const byFocus = {};
  let unmapped = 0;
  let total = 0;
  goals.forEach((g) => {
    if (!ids.has(g.player_id)) return;
    total += 1;
    const f = goalFocus(g);
    if (!f) {
      unmapped += 1;
      return;
    }
    const e = byFocus[f.id] || (byFocus[f.id] = { id: f.id, label: f.label, q: f.q, players: new Set(), goals: 0 });
    e.players.add(g.player_id);
    e.goals += 1;
  });
  return {
    scope: cat && inCat.length ? "categoria" : "todos",
    categoria: cat && inCat.length ? String(categoria).trim() : null,
    players: scoped.length,
    goals: total,
    unmapped,
    focuses: Object.values(byFocus)
      .map((e) => ({ id: e.id, label: e.label, q: e.q, players: e.players.size, goals: e.goals }))
      .sort((a, b) => b.players - a.players || a.label.localeCompare(b.label))
  };
}

function missingTable(error) {
  const code = String(error?.code || "");
  return code === "42P01" || code === "PGRST205" || code === "PGRST204" || code === "42703";
}

/** Lectura con permisos: solo jugadores con acceso activo del usuario. */
export async function loadTrainingNeeds(db, userId, { categoria = "" } = {}) {
  const access = await accessMap(db, userId);
  const ids = Object.keys(access);
  if (!ids.length) return { installed: true, ...aggregateNeeds([], [], categoria) };
  const pr = await db.from("players").select("id, category, team, status").in("id", ids);
  if (pr.error) throw pr.error;
  const players = (pr.data || []).filter((p) => p.status !== "archived");
  const gr = await db.from("player_goals").select("player_id, metric_key, status").in("player_id", players.map((p) => p.id)).eq("status", "active");
  if (gr.error) {
    if (missingTable(gr.error)) return { installed: false, ...aggregateNeeds(players, [], categoria) };
    throw gr.error;
  }
  return { installed: true, ...aggregateNeeds(players, gr.data || [], categoria) };
}
