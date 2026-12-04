/**
 * Shooting Lab — etapa 5: datos de los informes imprimibles (lógica pura).
 *
 * - Jugador: lo registrado del jugador en el período (mismo criterio que el perfil).
 * - Grupo: solo jugadores autorizados (los que devuelve el panel), con comparación contra el
 *   período anterior de igual duración. Las grupales históricas no se reparten entre jugadores.
 * Nada se inventa: lo que no tiene datos se informa como «sin datos».
 */
import { inPeriod, shootingDays } from "../player-dev/goals.js";
import { emptyZoneMap, legacyZonesToMap, summarizeEntries, summarizeZoneMap, timelineByDate } from "./model.js";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COUNTED = (s) => s.status !== "archived" && s.status !== "draft" && s.status !== "cancelled";

function addMap(target, map) {
  Object.keys(target).forEach((z) => {
    target[z].attempts += map[z]?.attempts || 0;
    target[z].made += map[z]?.made || 0;
  });
}

export function shiftDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Período del informe: desde/hasta válidos o los últimos 90 días. */
export function reportPeriod({ from, to } = {}, today) {
  const t = DATE.test(String(to || "")) ? to : today;
  const f = DATE.test(String(from || "")) && from <= t ? from : shiftDays(t, -89);
  return { from: f, to: t, days: Math.round((Date.parse(`${t}T00:00:00Z`) - Date.parse(`${f}T00:00:00Z`)) / 86400000) + 1 };
}

export function previousPeriod(period) {
  const to = shiftDays(period.from, -1);
  return { from: shiftDays(to, -(period.days - 1)), to, days: period.days };
}

/** Lanzamiento de un jugador en el período (perfil de Jugadores Lab). */
export function playerPeriodReport(profile, period) {
  const days = shootingDays(profile).filter((d) => inPeriod(d.date, period.from, period.to));
  const byZone = emptyZoneMap();
  days.forEach((d) => addMap(byZone, d.map));
  const points = days.map((d) => ({ fecha: d.date, ...summarizeZoneMap(d.map).fg })).filter((p) => p.attempts);
  const excludedGroup = (profile.sessions || []).filter((s) => COUNTED(s) && s.provenance === "legacy_group" && inPeriod(s.fecha, period.from, period.to)).length;
  return { sessions: days.length, byZone, totals: summarizeZoneMap(byZone), timeline: timelineByDate(points), excludedGroup };
}

/**
 * Informe grupal. overview = { players, sessions, entries } (ya filtrado por permisos).
 * filter: { team, category } (texto exacto, opcional).
 */
export function groupReport(overview, period, { team = "", category = "" } = {}) {
  const players = (overview.players || []).filter((p) => (!team || p.team === team) && (!category || p.category === category));
  const ids = new Set(players.map((p) => p.id));
  const entriesBySession = {};
  (overview.entries || []).forEach((e) => (entriesBySession[e.session_id] = entriesBySession[e.session_id] || []).push(e));

  function measure(range) {
    const byZone = emptyZoneMap();
    const perPlayer = Object.fromEntries(players.map((p) => [p.id, { sessions: 0, map: emptyZoneMap() }]));
    let sessions = 0;
    let unattributed = 0;
    (overview.sessions || [])
      .filter((s) => COUNTED(s) && inPeriod(s.fecha, range.from, range.to) && (s.player_ids || []).some((id) => ids.has(id)))
      .forEach((s) => {
        sessions += 1;
        if (s.recording_mode === "entries") {
          const own = (entriesBySession[s.id] || []).filter((e) => e.player_id && ids.has(e.player_id));
          addMap(byZone, summarizeEntries(own).byZone);
          (s.player_ids || []).filter((id) => ids.has(id)).forEach((pid) => {
            const m = summarizeEntries(own, { playerId: pid }).byZone;
            const t = summarizeZoneMap(m);
            if (t.fg.attempts || t.ft.attempts) perPlayer[pid].sessions += 1;
            addMap(perPlayer[pid].map, m);
          });
        } else if (s.provenance === "legacy_single" && ids.has(s.player_ids[0])) {
          const m = legacyZonesToMap(s.legacy_zones);
          addMap(byZone, m);
          perPlayer[s.player_ids[0]].sessions += 1;
          addMap(perPlayer[s.player_ids[0]].map, m);
        } else unattributed += 1;
      });
    return { sessions, unattributed, byZone, totals: summarizeZoneMap(byZone), perPlayer };
  }

  const cur = measure(period);
  const prev = measure(previousPeriod(period));
  const rows = players
    .map((p) => {
      const c = summarizeZoneMap(cur.perPlayer[p.id].map);
      const b = summarizeZoneMap(prev.perPlayer[p.id].map);
      return { id: p.id, name: p.display_name, sessions: cur.perPlayer[p.id].sessions, fg: c.fg, three: c.three, ft: c.ft, prevFg: b.fg };
    })
    .sort((a, b) => b.fg.attempts - a.fg.attempts || String(a.name).localeCompare(String(b.name), "es"));
  return {
    players: players.length,
    current: { sessions: cur.sessions, unattributed: cur.unattributed, byZone: cur.byZone, totals: cur.totals },
    previous: { sessions: prev.sessions, totals: prev.totals, range: previousPeriod(period) },
    rows
  };
}

/** Ejercicio + pizarra principal de un ítem de rutina (clave «artículo:ejercicio»). */
export function boardRef(exerciseKey) {
  const m = /^([a-z0-9-]{2,60}):([^:\s]{1,120})$/.exec(String(exerciseKey || ""));
  return m ? { articleId: m[1], exerciseId: m[2] } : null;
}
