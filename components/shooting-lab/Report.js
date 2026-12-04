"use client";

import { useEffect, useMemo, useState } from "react";
import { FIELD_ZONES, pctLabel, zoneById } from "@/lib/shooting/model";
import { boardRef, groupReport, playerPeriodReport, reportPeriod } from "@/lib/shooting/report";
import { playerShootingSummary } from "@/lib/shooting/player-summary";
import { ROUTINE_LEVELS, catalogIndex, routineSummary } from "@/lib/shooting/routines";
import { formatValue } from "@/lib/player-dev/goals";
import { devApi } from "@/components/player-dev/api";
import { formatDate, labApi, todayISO } from "./api";
import { cx } from "./parts";
import ShotChart from "./ShotChart";
import lab from "./lab.module.css";
import s from "./report.module.css";

const TYPES = { jugador: "Informe individual de lanzamiento", grupo: "Informe grupal de lanzamiento", rutina: "Rutina de lanzamiento" };

function readQuery() {
  const q = new URLSearchParams(window.location.search);
  return Object.fromEntries(["tipo", "player", "routine", "from", "to", "team", "category"].map((k) => [k, q.get(k) || ""]));
}

function Kpi({ label, made, attempts, value, sub }) {
  return (
    <div className={s.kpi}>
      <div className={s.kpiLabel}>{label}</div>
      <div className={s.kpiValue}>{value ?? (attempts ? pctLabel(made, attempts) : "—")}</div>
      <div className={s.kpiLabel}>{sub ?? (attempts ? `${made}/${attempts}` : "Sin intentos")}</div>
    </div>
  );
}

function ZoneTable({ byZone }) {
  const rows = [...FIELD_ZONES, zoneById("ft")].filter((z) => byZone[z.id]?.attempts);
  if (!rows.length) return <p className={s.muted}>Sin lanzamientos por zona en el período.</p>;
  return (
    <table className={s.table}>
      <thead>
        <tr>
          <th scope="col">Zona</th>
          <th scope="col" className={s.num}>Conv./Int.</th>
          <th scope="col" className={s.num}>%</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((z) => (
          <tr key={z.id}>
            <td>{z.label}</td>
            <td className={s.num}>
              {byZone[z.id].made}/{byZone[z.id].attempts}
            </td>
            <td className={s.num}>{pctLabel(byZone[z.id].made, byZone[z.id].attempts)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Observations({ label = "Observaciones del entrenador" }) {
  const [text, setText] = useState("");
  return (
    <section className={s.section}>
      <h2>{label}</h2>
      <textarea className={s.obsInput} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribí acá lo que quieras que salga en el informe (no se guarda)." aria-label={label} maxLength={2000} />
      <p className={s.obsPrint}>{text || "—"}</p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Jugador
// ---------------------------------------------------------------------------

function PlayerReport({ playerId, period, onTitle }) {
  const [state, setState] = useState({ data: null, error: null });
  const [withNotes, setWithNotes] = useState(true);
  useEffect(() => {
    let alive = true;
    Promise.all([devApi.profile(playerId), labApi.technical(playerId).catch(() => null), labApi.plan(playerId, { days: "90" }).catch(() => null)])
      .then(([profile, technical, plan]) => alive && setState({ data: { profile, technical, plan }, error: null }))
      .catch((e) => alive && setState({ data: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [playerId]);
  const d = state.data;
  const rep = useMemo(() => (d ? playerPeriodReport(d.profile, period) : null), [d, period]);
  const sum = useMemo(() => (d ? playerShootingSummary(d.profile, { today: period.to, criteria: d.profile.criteria || [] }) : null), [d, period]);
  useEffect(() => {
    if (d) onTitle(`Lanzamiento · ${d.profile.player.display_name}`);
  }, [d, onTitle]);
  if (state.error) return <p role="alert">{state.error}</p>;
  if (!d) return <div className={lab.skeleton} style={{ height: 240 }} aria-busy="true" />;
  const p = d.profile.player;
  const t = rep.totals;
  const inRange = (x) => x.date >= period.from && x.date <= period.to;
  const evals = sum.evaluations.filter(inRange);
  const routines = sum.sessions.filter(inRange).filter((x) => x.routine);
  const batches = (d.technical?.batches || []).filter((b) => b.assessed_on >= period.from && b.assessed_on <= period.to);
  const notes = (d.profile.notes || []).filter((n) => n.visibility !== "private" && String(n.created_at).slice(0, 10) >= period.from && String(n.created_at).slice(0, 10) <= period.to).slice(0, 6);
  const blocks = d.plan?.plan?.blocks || [];
  return (
    <>
      <div className={cx(s.toolbar)} style={{ margin: 0, padding: 0 }}>
        <label className={lab.subtle} style={{ color: "#5c5c5c" }}>
          <input type="checkbox" checked={withNotes} onChange={(e) => setWithNotes(e.target.checked)} /> Incluir observaciones compartidas
        </label>
      </div>
      <h1>{p.display_name}</h1>
      <p className={s.meta}>
        {[p.category, p.team, p.position].filter(Boolean).join(" · ") || "Sin categoría"} · Período {formatDate(period.from)} – {formatDate(period.to)}
      </p>

      <section className={s.section}>
        <h2>Resumen</h2>
        <div className={s.kpis}>
          <Kpi label="Sesiones con tiros propios" value={String(rep.sessions)} sub="en el período" />
          <Kpi label="Campo" made={t.fg.made} attempts={t.fg.attempts} />
          <Kpi label="Triples" made={t.three.made} attempts={t.three.attempts} />
          <Kpi label="Tiros libres" made={t.ft.made} attempts={t.ft.attempts} />
        </div>
        {rep.excludedGroup ? <p className={s.muted}>{rep.excludedGroup} sesión(es) grupales históricas no se incluyen: no tienen datos por jugador.</p> : null}
      </section>

      <section className={s.section}>
        <h2>Mapa de lanzamiento</h2>
        <div className={s.two}>
          <div className={s.court}>
            <ShotChart byZone={rep.byZone} mode="efficiency" title={`Mapa de ${p.display_name}`} />
          </div>
          <ZoneTable byZone={rep.byZone} />
        </div>
      </section>

      <section className={s.section}>
        <h2>Evolución</h2>
        {rep.timeline.length ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col" className={s.num}>Campo</th>
                <th scope="col" className={s.num}>%</th>
              </tr>
            </thead>
            <tbody>
              {rep.timeline.slice(-15).map((x) => (
                <tr key={x.fecha}>
                  <td>{formatDate(x.fecha)}</td>
                  <td className={s.num}>
                    {x.made}/{x.attempts}
                  </td>
                  <td className={s.num}>{pctLabel(x.made, x.attempts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={s.muted}>Sin sesiones con tiros de campo en el período.</p>
        )}
        {rep.timeline.length > 15 ? <p className={s.muted}>Se muestran las últimas 15 fechas de {rep.timeline.length}.</p> : null}
      </section>

      <section className={s.section}>
        <h2>Objetivos de lanzamiento</h2>
        {sum.goals.length ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Objetivo</th>
                <th scope="col">Estado</th>
                <th scope="col" className={s.num}>Medido</th>
                <th scope="col" className={s.num}>Meta</th>
              </tr>
            </thead>
            <tbody>
              {sum.goals.map(({ goal, measure }) => (
                <tr key={goal.id}>
                  <td>{goal.title || goal.body}</td>
                  <td>{goal.status === "completed" ? "Cumplido (confirmado)" : !measure.enough ? "Muestra insuficiente" : measure.reached ? "Alcanza la meta (sin confirmar)" : "En progreso"}</td>
                  <td className={s.num}>{formatValue(measure.value, measure.metric?.unit)}</td>
                  <td className={s.num}>{formatValue(goal.target_value, measure.metric?.unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={s.muted}>Sin objetivos medidos con datos de lanzamiento.</p>
        )}
      </section>

      <section className={s.section}>
        <h2>Evaluaciones</h2>
        {evals.length ? (
          <ul className={s.list}>
            {evals.map((e) => (
              <li key={e.id}>
                {formatDate(e.date)} · {e.name} · campo {e.fg?.attempts ? `${pctLabel(e.fg.made, e.fg.attempts)} (${e.fg.made}/${e.fg.attempts})` : "sin tiros de campo"}
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>Sin evaluaciones de lanzamiento registradas en el período.</p>
        )}
        {batches.length ? (
          <>
            <h3>Evaluación técnica (Jugadores Lab)</h3>
            {batches.slice(-2).map((b) => (
              <p key={b.batch_id} style={{ margin: "2px 0" }}>
                <strong>{formatDate(b.assessed_on)}:</strong> {b.items.map((i) => `${i.label} ${i.value}/${i.scale_max}`).join(" · ")}
              </p>
            ))}
            <p className={s.muted}>Las valoraciones técnicas son del entrenador (subjetivas).</p>
          </>
        ) : null}
      </section>

      <section className={s.section}>
        <h2>Rutinas realizadas</h2>
        {routines.length ? (
          <ul className={s.list}>
            {routines.map((r) => (
              <li key={r.id}>
                {formatDate(r.date)} · {r.routine.name}
                {r.fg?.attempts ? ` · ${pctLabel(r.fg.made, r.fg.attempts)} (${r.fg.made}/${r.fg.attempts})` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>Ninguna sesión del período usó una rutina guardada.</p>
        )}
      </section>

      {withNotes ? (
        <section className={s.section}>
          <h2>Observaciones registradas</h2>
          {notes.length ? (
            notes.map((n) => (
              <p key={n.id} className={s.notes}>
                <strong>{formatDate(String(n.created_at).slice(0, 10))}:</strong> {n.body}
              </p>
            ))
          ) : (
            <p className={s.muted}>Sin observaciones compartidas en el período.</p>
          )}
        </section>
      ) : null}

      <section className={s.section}>
        <h2>Rutina sugerida</h2>
        {blocks.length ? (
          <>
            <ol className={s.list}>
              {blocks.map((b) => (
                <li key={b.id}>
                  <strong>{b.title}</strong> · {b.sets}×{b.reps} · {b.minutes} min
                  {b.why?.length ? <div className={s.muted}>{b.why[0]}</div> : null}
                </li>
              ))}
            </ol>
            <p className={s.muted}>Propuesta calculada con lo registrado de los últimos 90 días; es una sugerencia para revisar con criterio.</p>
          </>
        ) : (
          <p className={s.muted}>No hay datos suficientes para sugerir una rutina.</p>
        )}
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// Grupo
// ---------------------------------------------------------------------------

function GroupReport({ period, team, category, onFilter, onTitle }) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    labApi
      .overview()
      .then((data) => setState({ data, error: null }))
      .catch((e) => setState({ data: null, error: e.message }));
  }, []);
  const rep = useMemo(() => (state.data ? groupReport(state.data, period, { team, category }) : null), [state.data, period, team, category]);
  useEffect(() => {
    onTitle(`Lanzamiento grupal${team ? ` · ${team}` : category ? ` · ${category}` : ""}`);
  }, [team, category, onTitle]);
  if (state.error) return <p role="alert">{state.error}</p>;
  if (!rep) return <div className={lab.skeleton} style={{ height: 240 }} aria-busy="true" />;
  const teams = [...new Set(state.data.players.map((p) => p.team).filter(Boolean))].sort();
  const cats = [...new Set(state.data.players.map((p) => p.category).filter(Boolean))].sort();
  const t = rep.current.totals;
  const pt = rep.previous.totals;
  const diff = t.fg.attempts && pt.fg.attempts ? Math.round(((t.fg.made / t.fg.attempts) * 100 - (pt.fg.made / pt.fg.attempts) * 100) * 10) / 10 : null;
  return (
    <>
      <div className={s.toolbar} style={{ margin: 0, padding: 0 }} data-noprint>
        <select className={lab.select} value={team} onChange={(e) => onFilter({ team: e.target.value, category: "" })} aria-label="Equipo">
          <option value="">Todos los equipos</option>
          {teams.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
        <select className={lab.select} value={category} onChange={(e) => onFilter({ category: e.target.value, team: "" })} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {cats.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      </div>
      <h1>{team || category || "Todos los jugadores"}</h1>
      <p className={s.meta}>
        {rep.players} jugador(es) con acceso · Período {formatDate(period.from)} – {formatDate(period.to)}
      </p>

      <section className={s.section}>
        <h2>Volumen colectivo</h2>
        <div className={s.kpis}>
          <Kpi label="Sesiones" value={String(rep.current.sessions)} sub="sin archivadas ni canceladas" />
          <Kpi label="Campo" made={t.fg.made} attempts={t.fg.attempts} />
          <Kpi label="Triples" made={t.three.made} attempts={t.three.attempts} />
          <Kpi label="Tiros libres" made={t.ft.made} attempts={t.ft.attempts} />
        </div>
        {rep.current.unattributed ? <p className={s.muted}>{rep.current.unattributed} sesión(es) grupales históricas no se reparten entre jugadores ni suman al total.</p> : null}
      </section>

      <section className={s.section}>
        <h2>Comparación con el período anterior</h2>
        <p style={{ margin: 0 }}>
          {formatDate(rep.previous.range.from)} – {formatDate(rep.previous.range.to)}: {rep.previous.sessions} sesión(es), campo {pt.fg.attempts ? `${pctLabel(pt.fg.made, pt.fg.attempts)} (${pt.fg.made}/${pt.fg.attempts})` : "sin datos"}.
          {diff != null ? ` Diferencia de efectividad: ${diff > 0 ? "+" : ""}${diff.toLocaleString("es-AR")} puntos.` : " No hay datos en los dos períodos para comparar la efectividad."}
        </p>
      </section>

      <section className={s.section}>
        <h2>Distribución por zona</h2>
        <div className={s.two}>
          <div className={s.court}>
            <ShotChart byZone={rep.current.byZone} mode="volume" title="Volumen del grupo por zona" />
          </div>
          <ZoneTable byZone={rep.current.byZone} />
        </div>
      </section>

      <section className={s.section}>
        <h2>Resultados individuales</h2>
        {rep.rows.length ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Jugador</th>
                <th scope="col" className={s.num}>Sesiones</th>
                <th scope="col" className={s.num}>Campo</th>
                <th scope="col" className={s.num}>Triples</th>
                <th scope="col" className={s.num}>TL</th>
                <th scope="col" className={s.num}>Período anterior</th>
              </tr>
            </thead>
            <tbody>
              {rep.rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td className={s.num}>{r.sessions}</td>
                  <td className={s.num}>{r.fg.attempts ? `${pctLabel(r.fg.made, r.fg.attempts)} (${r.fg.made}/${r.fg.attempts})` : "—"}</td>
                  <td className={s.num}>{r.three.attempts ? `${r.three.made}/${r.three.attempts}` : "—"}</td>
                  <td className={s.num}>{r.ft.attempts ? `${r.ft.made}/${r.ft.attempts}` : "—"}</td>
                  <td className={s.num}>{r.prevFg.attempts ? pctLabel(r.prevFg.made, r.prevFg.attempts) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={s.muted}>No hay jugadores con estos filtros.</p>
        )}
        <p className={s.muted}>Solo se incluyen los jugadores a los que tenés acceso.</p>
      </section>
      <Observations />
    </>
  );
}

// ---------------------------------------------------------------------------
// Rutina (con pizarras de la Academia)
// ---------------------------------------------------------------------------

// Mismas dependencias que carga la app (app/page.js) para los contenidos de la Academia.
const BOARD_SCRIPTS = ["/assets/js/tactical-board.js", "/assets/js/fundamentos-catalog.js", "/assets/js/drill-templates.js", "/assets/js/academy.js"];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-report-src="${src}"]`)) return resolve();
    const el = document.createElement("script");
    el.src = src;
    el.async = false;
    el.dataset.reportSrc = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(src));
    document.head.appendChild(el);
  });
}

/** Imágenes de la pizarra principal de cada ejercicio, con el motor de la app. Si falla, queda sin imagen. */
async function renderBoards(keys) {
  const out = {};
  const refs = keys.map(boardRef).filter(Boolean);
  if (!refs.length) return out;
  try {
    for (const src of BOARD_SCRIPTS) await loadScript(src);
    for (const id of [...new Set(refs.map((r) => r.articleId))]) await loadScript(`/assets/js/academy-content/${id}.js`).catch(() => null);
  } catch {
    return out;
  }
  const A = window.BasketAcademy;
  const B = window.BasketBoard;
  if (!A || !B) return out;
  refs.forEach((r) => {
    try {
      const art = A.get(r.articleId);
      const ex = (art?.exercises || []).find((x) => x.id === r.exerciseId);
      const def = ex?.board ? (art.boards || []).find((b) => b.id === ex.board) : null;
      if (!def) return;
      const doc = A.boardFromSpec(def.spec, B);
      out[`${r.articleId}:${r.exerciseId}`] = { src: B.renderPhaseImage(doc, 0, { width: 640 }), title: def.title || "" };
    } catch {
      /* sin pizarra */
    }
  });
  return out;
}

function RoutineReport({ routineId, onTitle }) {
  const [state, setState] = useState({ data: null, error: null });
  const [boards, setBoards] = useState({});
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [list, catalog] = await Promise.all([labApi.routines(), labApi.catalog()]);
        const routine = (list.routines || []).find((r) => r.id === routineId);
        if (!routine) throw new Error("No encontramos la rutina o no tenés acceso.");
        const keys = [...new Set((routine.items || []).map((it) => it.exercise_key).filter(Boolean))].slice(0, 20);
        const details = await Promise.all(keys.map((k) => labApi.exercise(k).then((x) => x.exercise).catch(() => null)));
        if (!alive) return;
        setState({ data: { routine, catalog: catalog.exercises || [], details: Object.fromEntries(details.filter(Boolean).map((x) => [x.key, x])) }, error: null });
        const b = await renderBoards(keys);
        if (alive) setBoards(b);
      } catch (e) {
        if (alive) setState({ data: null, error: e.message });
      }
    })();
    return () => {
      alive = false;
    };
  }, [routineId]);
  const d = state.data;
  useEffect(() => {
    if (d) onTitle(d.routine.name);
  }, [d, onTitle]);
  if (state.error) return <p role="alert">{state.error}</p>;
  if (!d) return <div className={lab.skeleton} style={{ height: 240 }} aria-busy="true" />;
  const r = d.routine;
  const det = r.details || {};
  const sum = routineSummary(r, catalogIndex(d.catalog));
  const level = ROUTINE_LEVELS.find((l) => l.id === det.level)?.label;
  const materials = [...sum.materials, ...(sum.extraMaterials ? [sum.extraMaterials] : [])];
  return (
    <>
      <h1>{r.name}</h1>
      <p className={s.meta}>
        {[level, det.players ? `${det.players} jugadores` : null, det.hoops != null ? `${det.hoops} aro(s)` : null, `${sum.minutes || det.planned_minutes || "—"} min estimados`, `${sum.attemptsPerPlayer} intentos por jugador`].filter(Boolean).join(" · ")}
      </p>
      <section className={s.section}>
        <h2>Objetivo</h2>
        <p style={{ margin: 0 }}>{det.objective || r.description || "Sin objetivo escrito."}</p>
      </section>
      <section className={s.section}>
        <h2>Organización y material</h2>
        <p style={{ margin: 0 }}>
          {sum.stations ? `Estaciones: ${sum.stationNames.join(", ")}. ` : "Sin estaciones: los ejercicios se hacen en orden. "}
          {materials.length ? `Material: ${materials.join(", ")}.` : "Material: balones y aro."}
        </p>
        {sum.issues.length ? (
          <ul className={s.list}>
            {sum.issues.map((i) => (
              <li key={i.text}>{i.text}</li>
            ))}
          </ul>
        ) : null}
      </section>
      <section>
        <h2>Ejercicios</h2>
        {(r.items || []).map((it, i) => {
          const ex = it.exercise_key ? d.details[it.exercise_key] : null;
          const board = it.exercise_key ? boards[it.exercise_key] : null;
          const zones = (it.zone_ids || (it.zone_id ? [it.zone_id] : [])).map((z) => zoneById(z)?.label).filter(Boolean);
          const corrections = [...(ex?.corrections || []).slice(0, 3), ...(it.notes ? [it.notes] : [])];
          return (
            <div key={i} className={s.item}>
              <h3 style={{ marginTop: 0 }}>
                {i + 1}. {it.title || ex?.name || "Ejercicio"}
                {it.station ? <span className={s.muted}> · {it.station}</span> : null}
              </h3>
              <p style={{ margin: "2px 0" }}>
                {it.sets && it.reps ? `${it.sets} series × ${it.reps} repeticiones` : it.attempts ? `${it.attempts} lanzamientos` : "Sin series definidas"}
                {it.rest_seconds ? ` · pausa ${it.rest_seconds} s` : ""}
                {it.minutes ? ` · ${it.minutes} min` : ""}
                {zones.length ? ` · ${zones.join(", ")}` : ""}
              </p>
              {ex?.objective ? <p className={s.muted} style={{ margin: "2px 0" }}>{ex.objective}</p> : null}
              {board ? (
                <figure className={s.board}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={board.src} alt={`Pizarra: ${board.title || ex?.name || "ejercicio"}`} />
                </figure>
              ) : null}
              {corrections.length ? (
                <>
                  <strong>Puntos a corregir</strong>
                  <ul className={s.list}>
                    {corrections.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              {ex?.source ? <p className={s.muted} style={{ margin: 0 }}>Fuente: Academia de Basket Lab · {ex.source}</p> : null}
            </div>
          );
        })}
        {!(r.items || []).length ? <p className={s.muted}>La rutina no tiene ejercicios.</p> : null}
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------

export default function Report() {
  const [q, setQ] = useState(null);
  const [title, setTitle] = useState("");
  useEffect(() => setQ(readQuery()), []);
  const period = useMemo(() => (q ? reportPeriod(q, todayISO()) : null), [q]);
  useEffect(() => {
    if (title) document.title = `${title} · Basket Lab`;
  }, [title]);
  if (!q) return <div className={cx(lab.root, s.page)} />;
  const set = (patch) => {
    const next = { ...q, ...patch };
    setQ(next);
    const u = new URLSearchParams(Object.entries(next).filter(([, v]) => v));
    window.history.replaceState(null, "", `?${u.toString()}`);
  };
  const type = TYPES[q.tipo] ? q.tipo : null;
  return (
    <div className={cx(lab.root, s.page)} data-report-page>
      {/* La app no desplaza el documento en escritorio: para imprimir, la hoja entera tiene que fluir. */}
      <style>{"@media print{:root{color-scheme:light!important}html,body,body.app-body{height:auto!important;overflow:visible!important;background:#fff!important}body.app-body::before,body.app-body::after{display:none!important}[data-report-page]{background:#fff!important}}"}</style>
      <div className={s.toolbar}>
        <a className={cx(lab.btn, lab.btnGhost)} href="/shooting">
          Volver a Shooting Lab
        </a>
        {type && type !== "rutina" ? (
          <>
            <label className={lab.field}>
              <span className={lab.label}>Desde</span>
              <input className={lab.input} type="date" value={period.from} onChange={(e) => set({ from: e.target.value })} />
            </label>
            <label className={lab.field}>
              <span className={lab.label}>Hasta</span>
              <input className={lab.input} type="date" value={period.to} onChange={(e) => set({ to: e.target.value })} />
            </label>
          </>
        ) : null}
        <button type="button" className={cx(lab.btn, lab.btnPrimary)} onClick={() => window.print()} disabled={!type}>
          Imprimir o guardar PDF
        </button>
      </div>
      <article className={s.sheet}>
        <div className={s.brand}>
          <span className={s.brandName}>Basket Lab · Shooting Lab</span>
          <span className={s.brandType}>
            {type ? TYPES[type] : "Informe"} · generado el {formatDate(todayISO())}
          </span>
        </div>
        {type === "jugador" && q.player ? <PlayerReport playerId={q.player} period={period} onTitle={setTitle} /> : null}
        {type === "grupo" ? <GroupReport period={period} team={q.team} category={q.category} onFilter={set} onTitle={setTitle} /> : null}
        {type === "rutina" && q.routine ? <RoutineReport routineId={q.routine} onTitle={setTitle} /> : null}
        {!type || (type === "jugador" && !q.player) || (type === "rutina" && !q.routine) ? <p>Elegí un informe desde Shooting Lab (perfil del jugador, análisis o rutinas).</p> : null}
        <p className={s.foot}>
          Datos registrados en Basket Lab. Los porcentajes se calculan con los lanzamientos cargados; las sesiones archivadas, en borrador o canceladas no cuentan. Solo se incluyen jugadores a los que tenés acceso.
        </p>
      </article>
    </div>
  );
}
