/**
 * Shooting Lab — plan de tiro sugerido (etapa 4). Lógica pura, sin React ni red.
 *
 * No es «la zona con menor porcentaje»: cada bloque sale de una regla explícita y lleva su porqué.
 * - Con pocos intentos no se corrige nada: primero se mide (evaluación o más muestra).
 * - Los objetivos activos del jugador tienen prioridad.
 * - Se compara el contexto del tiro (recepción / dribbling / oposición) solo con muestra suficiente.
 * - Los ejercicios salen del catálogo de la Academia y se filtran por nivel, jugadores y aros.
 * - El tiempo disponible limita los bloques; los intentos por jugador son una estimación.
 * La propuesta es editable y nunca se aplica sola: el entrenador decide.
 */
import { DEFAULT_MIN_SAMPLE, DEFAULT_THRESHOLDS, FIELD_ZONES, colorBand, pct, zoneById } from "./model.js";
import { SECONDS_PER_ATTEMPT } from "./routines.js";

/** Conceptos de la Academia que entrenan cada necesidad (claves de meta.fundamentos). */
const CONCEPTS = {
  rim: ["bandeja", "mano-finalizacion", "extension", "finger-roll", "reverse", "power-layup", "high-glass", "set-shot"],
  paint: ["floater", "power-layup", "pro-hop", "high-glass", "set-shot"],
  mid: ["tiro-suspension", "pull-up", "catch-shoot", "set-shot", "turnaround"],
  three: ["catch-shoot", "tiro-suspension", "set-shot", "step-back"],
  ft: ["tiro-libre"],
  catch: ["catch-shoot", "tiro-suspension"],
  off_dribble: ["pull-up", "step-back", "side-step", "step-in"],
  contested: ["step-in", "pull-up", "fadeaway", "floater"],
  moving: ["tiro-suspension", "catch-shoot"],
  off_screen: [],
  measure: ["set-shot", "catch-shoot"]
};

const LEVEL_RANK = { inicial: 1, intermedio: 2, avanzado: 3 };
const levelRank = (v) => LEVEL_RANK[String(v || "").toLowerCase()] || null;

const ZONE_GROUP = (id) => {
  const z = zoneById(id);
  if (!z) return null;
  if (id === "ft") return "ft";
  if (id === "rim") return "rim";
  if (id === "paint") return "paint";
  return z.points === 3 ? "three" : "mid";
};

const GUARD = /base|escolta|armador|guard/i;
const BIG = /p[ií]vot|ala.?p[ií]vot|center|poste|interno/i;

/** Rol (si está cargado) → qué tipo de tiro se prioriza ante un empate. */
export function roleFocus(position) {
  const p = String(position || "");
  if (BIG.test(p)) return { label: p, prefer: ["rim", "paint", "mid"] };
  if (GUARD.test(p)) return { label: p, prefer: ["three", "mid", "off_dribble"] };
  return p ? { label: p, prefer: [] } : null;
}

/**
 * Ejercicios candidatos para una necesidad, del más adecuado al menos:
 * mismo concepto, nivel que no supere al del jugador, que entre con los jugadores y aros.
 */
export function pickExercises(catalog, need, { level = null, players = null, hoops = null, opposition = null } = {}) {
  const wanted = CONCEPTS[need] || [];
  if (!wanted.length) return [];
  const max = levelRank(level);
  return (catalog || [])
    .map((ex) => {
      const hits = ex.concepts.filter((c) => wanted.includes(c));
      if (!hits.length) return null;
      if (players != null && ex.minPlayers > players) return null;
      if (hoops != null && ex.hoops > hoops) return null;
      const rank = levelRank(ex.level) || 2;
      if (max ? rank > max : rank > 2) return null;
      let score = 10 - wanted.indexOf(hits[0]);
      if (max) score -= Math.abs(max - rank);
      if (opposition === true && ex.opposition) score += 2;
      if (opposition === false && ex.opposition) score -= 2;
      return { ex, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.ex.name.localeCompare(b.ex.name, "es"))
    .map((x) => x.ex);
}

/** Intentos por jugador que entran en unos minutos, según jugadores por aro (estimación). */
export function attemptsFor(minutes, { players = 1, hoops = 1 } = {}) {
  const perHoop = Math.max(1, Math.ceil((players || 1) / Math.max(1, hoops || 1)));
  return Math.max(4, Math.floor((minutes * 60) / (SECONDS_PER_ATTEMPT * perHoop)));
}

function setsReps(total) {
  const sets = total >= 24 ? 3 : 2;
  return { sets, reps: Math.max(2, Math.round(total / sets)) };
}

/**
 * Plan sugerido para UN jugador.
 * input = {
 *   byZone,            // resumen por zona de lo realizado (ventana elegida)
 *   sessions,          // sesiones con datos en la ventana
 *   tagRows,           // tagBreakdown() de analysis.js (solo registros nuevos)
 *   goals,             // objetivos activos de lanzamiento (player_goals con metric_key shoot.*)
 *   player,            // { display_name, level, category, position }
 *   catalog,           // catálogo de Shooting Lab (lib/shooting/routines.js)
 *   conditions,        // { minutes, players, hoops }
 *   minSample, thresholds
 * }
 */
export function buildShootingPlan(input = {}) {
  const minSample = Math.max(1, Number(input.minSample) || DEFAULT_MIN_SAMPLE);
  const thresholds = input.thresholds || DEFAULT_THRESHOLDS;
  const c = input.conditions || {};
  const minutes = Math.max(10, Math.min(180, Number(c.minutes) || 30));
  const players = Math.max(1, Math.min(60, Number(c.players) || 1));
  const hoops = Math.max(1, Math.min(20, Number(c.hoops) || 1));
  const player = input.player || {};
  const byZone = input.byZone || {};
  const role = roleFocus(player.position);
  const level = levelRank(player.level) ? String(player.level).toLowerCase() : null;
  const pickOpts = { level, players, hoops };

  const field = FIELD_ZONES.map((z) => ({ zone: z, line: byZone[z.id] || { attempts: 0, made: 0 } }));
  const fieldAttempts = field.reduce((a, r) => a + r.line.attempts, 0);
  const ft = byZone.ft || { attempts: 0, made: 0 };

  const notes = [];
  const missing = [];
  if (!level) notes.push("El jugador no tiene nivel cargado: se eligieron ejercicios de nivel inicial e intermedio.");
  else notes.push(`Ejercicios hasta nivel ${level} (nivel del jugador).`);
  if (role) notes.push(`Rol cargado: ${role.label}. Se usa solo para desempatar prioridades.`);
  if (players / hoops > 3) notes.push(`Con ${players} jugadores y ${hoops} aro(s) cada uno tira menos: los intentos por jugador ya lo tienen en cuenta.`);

  const needs = [];
  const add = (n) => needs.push({ priority: 0, ...n });

  // 1) Datos insuficientes: medir antes de corregir.
  if (fieldAttempts < minSample * 3) {
    add({
      kind: "evaluation",
      need: "measure",
      priority: 100,
      title: "Evaluación inicial de lanzamiento",
      why: [
        fieldAttempts
          ? `Hay solo ${fieldAttempts} tiros de campo registrados en ${input.sessions || 0} sesión(es): con tan poca muestra cualquier conclusión por zona sería prematura.`
          : "No hay tiros de campo registrados en el período: primero hay que medir.",
        "Una evaluación en las mismas condiciones (mismas zonas, tipo de tiro y oposición) sirve de punto de partida para comparar después."
      ],
      zone_ids: ["paint", "mid_l", "mid_c", "mid_r", "t3_front"]
    });
  }

  // 2) Objetivos activos de lanzamiento.
  (input.goals || []).forEach((g) => {
    const key = String(g.metric_key || "");
    let need = null;
    let zone_ids = [];
    if (key.startsWith("shoot.zone_pct:") || key.startsWith("shoot.zone_made:")) {
      const id = key.split(":")[1];
      need = ZONE_GROUP(id);
      zone_ids = [id];
    } else if (key === "shoot.three_pct" || key === "shoot.three_made") {
      need = "three";
      zone_ids = ["t3_corner_l", "t3_left45", "t3_front", "t3_right45", "t3_corner_r"];
    } else if (key === "shoot.ft_pct") {
      need = "ft";
      zone_ids = ["ft"];
    } else if (key.startsWith("shoot.tag_pct:")) {
      need = key.split(":")[1];
    } else if (key === "shoot.two_pct") {
      need = "mid";
      zone_ids = ["mid_l", "mid_c", "mid_r"];
    } else if (key === "shoot.fg_pct" || key === "shoot.eval_fg_pct") {
      need = "mid";
      zone_ids = ["mid_c", "t3_front"];
    }
    if (!need) return;
    add({
      kind: "goal",
      need,
      priority: 90,
      title: `Objetivo: ${g.title || key}`,
      why: [`Está vinculado a un objetivo activo del jugador${g.due_on ? ` (hasta el ${g.due_on})` : ""}.`],
      zone_ids,
      goal_id: g.id
    });
  });

  // 3) Zonas: muestra chica → medir; suficiente y por debajo de la referencia → corregir.
  field.forEach(({ zone, line }) => {
    if (needs.some((n) => n.kind === "goal" && n.zone_ids.includes(zone.id))) return;
    if (line.attempts > 0 && line.attempts < minSample && fieldAttempts >= minSample * 3) {
      add({
        kind: "measure",
        need: ZONE_GROUP(zone.id),
        priority: 40,
        title: `Sumar muestra en ${zone.label.toLowerCase()}`,
        why: [`Solo ${line.attempts} intentos en esta zona (${line.made} convertidos): no alcanza para decir si hay que corregirla. Conviene medir más antes de concluir.`],
        zone_ids: [zone.id]
      });
    } else if (line.attempts >= minSample && colorBand(line.made, line.attempts, thresholds) === "low") {
      const roleBonus = role?.prefer.includes(ZONE_GROUP(zone.id)) ? 5 : 0;
      add({
        kind: "correct",
        need: ZONE_GROUP(zone.id),
        priority: 60 + roleBonus + Math.min(10, Math.round(line.attempts / 20)),
        title: `Trabajar ${zone.label.toLowerCase()}`,
        why: [
          `${zone.label}: ${pct(line.made, line.attempts)}% (${line.made}/${line.attempts}), por debajo de la referencia de ${thresholds.low}% con muestra suficiente.`,
          ...(roleBonus ? [`Prioridad mayor por el rol del jugador (${role.label}).`] : [])
        ],
        zone_ids: [zone.id]
      });
    }
  });

  // Zonas de bajo rendimiento parecidas: se agrupan en un solo bloque por tipo de tiro.
  const merged = [];
  needs.forEach((n) => {
    const twin = n.kind === "correct" && merged.find((m) => m.kind === "correct" && m.need === n.need);
    if (twin) {
      twin.zone_ids.push(...n.zone_ids);
      n.why.forEach((w) => !twin.why.includes(w) && twin.why.push(w));
      twin.title = `Trabajar ${n.need === "three" ? "triples" : n.need === "mid" ? "media distancia" : twin.title.replace(/^Trabajar /, "")}`;
      twin.priority = Math.max(twin.priority, n.priority);
    } else merged.push({ ...n, zone_ids: [...n.zone_ids], why: [...n.why] });
  });

  // 4) Contexto del tiro (solo registros nuevos con la característica marcada).
  const creation = (input.tagRows || []).find((g) => g.id === "creation");
  if (creation) {
    const catchRow = creation.rows.find((r) => r.id === "catch");
    const dribble = creation.rows.find((r) => r.id === "off_dribble");
    if (catchRow?.enough && dribble?.enough) {
      const pc = pct(catchRow.made, catchRow.attempts);
      const pd = pct(dribble.made, dribble.attempts);
      if (Math.abs(pc - pd) >= 10) {
        const weak = pc < pd ? catchRow : dribble;
        merged.push({
          kind: "context",
          need: weak.id,
          priority: 55,
          title: weak.id === "catch" ? "Tiro desde recepción" : "Tiro después de dribbling",
          why: [`${weak.label}: ${pct(weak.made, weak.attempts)}% (${weak.made}/${weak.attempts}) contra ${weak === catchRow ? pd : pc}% en el otro contexto, con muestra suficiente en los dos.`],
          zone_ids: []
        });
      }
    } else if ((catchRow?.attempts || 0) + (dribble?.attempts || 0) > 0) {
      notes.push("Todavía no hay muestra suficiente marcada como «desde recepción» y «después de dribbling» para compararlas.");
    }
  }

  // 5) Tiros libres.
  if (!merged.some((n) => n.need === "ft")) {
    if (ft.attempts >= minSample && colorBand(ft.made, ft.attempts, { low: 60, high: 75 }) === "low") {
      merged.push({ kind: "correct", need: "ft", priority: 50, title: "Tiros libres", why: [`${pct(ft.made, ft.attempts)}% (${ft.made}/${ft.attempts}) en tiros libres con muestra suficiente.`], zone_ids: ["ft"] });
    } else if (ft.attempts < minSample) {
      merged.push({ kind: "measure", need: "ft", priority: 20, title: "Tiros libres", why: [ft.attempts ? `Solo ${ft.attempts} tiros libres registrados: sumar muestra.` : "No hay tiros libres registrados: un bloque corto permite medirlos."], zone_ids: ["ft"] });
    }
  }

  // 6) Sin nada para corregir: mantenimiento en lo que más tira.
  if (!merged.some((n) => ["correct", "goal", "context", "evaluation"].includes(n.kind))) {
    const top = [...field].sort((a, b) => b.line.attempts - a.line.attempts).filter((r) => r.line.attempts >= minSample).slice(0, 2);
    if (top.length) {
      merged.push({
        kind: "maintain",
        need: ZONE_GROUP(top[0].zone.id),
        priority: 30,
        title: "Mantenimiento",
        why: [`Ninguna zona con muestra suficiente está por debajo de la referencia. Se mantiene el volumen donde más tira: ${top.map((r) => r.zone.label.toLowerCase()).join(" y ")}.`],
        zone_ids: top.map((r) => r.zone.id)
      });
    }
  }

  // Bloques con ejercicio, dentro del tiempo disponible.
  merged.sort((a, b) => b.priority - a.priority);
  let left = minutes;
  const blocks = [];
  merged.forEach((n, i) => {
    if (left < 5) return;
    const options = pickExercises(input.catalog, n.need, { ...pickOpts, opposition: n.need === "contested" ? true : null });
    if (!options.length) {
      if (n.need === "off_screen") missing.push("Tiro después de bloqueo indirecto: la Academia no tiene ese ejercicio todavía.");
      else if (CONCEPTS[n.need]?.length) missing.push(`No hay un ejercicio de la Academia para «${n.title}» que entre con ${players} jugador(es), ${hoops} aro(s) y nivel ${level || "inicial/intermedio"}.`);
      return;
    }
    const ex = options[0];
    const base = ex.minutes ? Number(ex.minutes[0]) : 8;
    const blockMinutes = Math.min(left, Math.max(5, base));
    left -= blockMinutes;
    const total = attemptsFor(blockMinutes, { players, hoops });
    const { sets, reps } = setsReps(total);
    blocks.push({
      id: `b${i + 1}`,
      kind: n.kind,
      title: n.title,
      why: [...n.why, `Ejercicio elegido: «${ex.name}» (${ex.level || "sin nivel"}, ${ex.minPlayers}+ jugadores, ${ex.hoops} aro(s)).`],
      zone_ids: n.zone_ids,
      goal_id: n.goal_id || null,
      exercise_key: ex.key,
      alternatives: options.slice(1, 4).map((x) => x.key),
      minutes: blockMinutes,
      sets,
      reps,
      rest_seconds: 45
    });
  });
  const skipped = merged.length - blocks.length - missing.length;
  if (skipped > 0) notes.push(`${skipped} necesidad(es) quedaron afuera por el tiempo disponible (${minutes} min).`);

  return {
    conditions: { minutes, players, hoops },
    data: { fieldAttempts, freeThrows: ft.attempts, sessions: input.sessions || 0, minSample },
    blocks,
    notes,
    missing,
    estimated: true
  };
}

/** Rutina (borrador) a partir de los bloques que el entrenador dejó en el plan. */
export function planToRoutine(plan, { playerName = "", date = "" } = {}) {
  return {
    name: `Plan de tiro${playerName ? ` · ${playerName}` : ""}${date ? ` ${date}` : ""}`.slice(0, 120),
    focus: "Lanzamiento",
    description: "Armada desde el plan de tiro sugerido de Shooting Lab y revisada por el entrenador.",
    template_key: "plan-sugerido",
    details: { players: plan.conditions.players, hoops: plan.conditions.hoops, planned_minutes: plan.conditions.minutes },
    items: plan.blocks.map((b) => ({
      exercise_key: b.exercise_key,
      sets: b.sets,
      reps: b.reps,
      rest_seconds: b.rest_seconds,
      zone_ids: b.zone_ids,
      goal: b.title
    }))
  };
}
