"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_ZONES } from "@/lib/shooting/model";
import { ROUTINE_LEVELS, SHOOTING_AREAS, areaLabel, fichaHref, itemMinutes, routineSummary } from "@/lib/shooting/routines";
import { labApi, newClientId } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";
import r from "./routines.module.css";

const LEVEL_OF = Object.fromEntries(ROUTINE_LEVELS.map((l) => [l.id, l.label]));

/** Detalle de un ejercicio de la Academia (se pide una vez y queda en memoria). */
const detailCache = new Map();
function useExerciseDetail(key, open) {
  const [state, setState] = useState(() => (key && detailCache.has(key) ? { data: detailCache.get(key) } : { data: null }));
  useEffect(() => {
    if (!open || !key || detailCache.has(key)) return undefined;
    let alive = true;
    setState({ data: null, loading: true });
    labApi
      .exercise(key)
      .then((d) => {
        detailCache.set(key, d.exercise);
        if (alive) setState({ data: d.exercise });
      })
      .catch((e) => alive && setState({ data: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [key, open]);
  return key && detailCache.has(key) ? { data: detailCache.get(key) } : state;
}

function emptyItemFrom(entry) {
  return entry ? { exercise_key: entry.key, title: entry.name, sets: 2, reps: 8, rest_seconds: 45, zone_ids: [] } : { title: "", sets: 2, reps: 8, rest_seconds: 45, zone_ids: [] };
}

/**
 * Constructor de rutinas: datos generales, ejercicios de la Academia o propios, series, intentos,
 * descansos, zonas, estaciones, orden y variante (dificultad). El resumen se recalcula solo y
 * distingue lo estimado de lo real. Guarda en training_routines (la misma tabla de siempre).
 */
export default function RoutineBuilder({ initial, catalog, detailsInstalled, onSaved, onCancel, onStart, onAddToTraining }) {
  const index = useMemo(() => Object.fromEntries((catalog || []).map((x) => [x.key, x])), [catalog]);
  const [routine, setRoutine] = useState(() => ({
    id: initial?.id || null,
    name: initial?.name || "",
    description: initial?.description || "",
    details: { ...(initial?.details || {}) },
    items: (initial?.items || []).map((it, i) => ({ ...it, _k: `${i}-${it.exercise_key || it.title}` })),
    template_key: initial?.template_key || null,
    source_routine_id: initial?.source_routine_id || null
  }));
  const [open, setOpen] = useState(null);
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(initial?.id ? initial : null);
  const [warning, setWarning] = useState(null);
  const [dirty, setDirty] = useState(false);
  const requestId = useRef(newClientId());
  const k = useRef(1000);

  const summary = useMemo(() => routineSummary(routine, index), [routine, index]);
  const setD = (patch) => {
    setRoutine((x) => ({ ...x, details: { ...x.details, ...patch } }));
    setDirty(true);
  };
  const setItem = (i, patch) => {
    setRoutine((x) => ({ ...x, items: x.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
    setDirty(true);
  };
  const move = (i, d) => {
    setRoutine((x) => {
      const items = [...x.items];
      const [it] = items.splice(i, 1);
      items.splice(i + d, 0, it);
      return { ...x, items };
    });
    setDirty(true);
  };
  const remove = (i) => {
    setRoutine((x) => ({ ...x, items: x.items.filter((_, j) => j !== i) }));
    setDirty(true);
  };
  const addItem = (entry) => {
    k.current += 1;
    setRoutine((x) => ({ ...x, items: [...x.items, { ...emptyItemFrom(entry), _k: `n${k.current}` }] }));
    setOpen(`n${k.current}`);
    setDirty(true);
  };

  async function save() {
    setBusy(true);
    setError(null);
    setWarning(null);
    const body = {
      name: routine.name,
      description: routine.description || routine.details.objective || null,
      details: routine.details,
      items: routine.items.map(({ _k, ...it }) => it),
      ...(routine.template_key ? { template_key: routine.template_key } : {}),
      ...(routine.source_routine_id ? { source_routine_id: routine.source_routine_id } : {})
    };
    try {
      const res = routine.id ? await labApi.updateRoutine(routine.id, body) : await labApi.createRoutine({ ...body, client_request_id: requestId.current });
      setRoutine((x) => ({ ...x, id: res.routine.id }));
      setSaved(res.routine);
      setDirty(false);
      if (res.warnings?.includes("routine_details_not_installed")) {
        setWarning("Se guardaron el nombre y los ejercicios. Los datos generales (nivel, jugadores, aros, criterios…) necesitan la migración docs/sql/019-shooting-lab-rutinas.sql en Supabase.");
      }
      onSaved?.(res.routine);
    } catch (e) {
      setError(e.details?.length ? e.details.join(" ") : e.message);
    } finally {
      setBusy(false);
    }
  }

  const minutesText = summary.plannedMinutes ? `${summary.minutes} min estimados · ${summary.plannedMinutes} min previstos` : `${summary.minutes} min estimados`;

  return (
    <div className={styles.homeStack}>
      <div className={styles.pageHead}>
        <div>
          <button type="button" className={styles.backLink} onClick={onCancel}>
            ← Rutinas
          </button>
          <h1 className={styles.h1}>{routine.id ? "Editar rutina" : "Nueva rutina"}</h1>
          <p className={styles.lede}>
            Armala con ejercicios de la Academia o propios. La duración y los intentos se estiman solos; los datos reales salen de las sesiones registradas.
          </p>
        </div>
      </div>

      {detailsInstalled === false ? (
        <Notice kind="warn">
          Falta la migración <code>docs/sql/019-shooting-lab-rutinas.sql</code>: la rutina se guarda con sus ejercicios, pero sin los datos generales (nivel, jugadores, aros, criterios). No borra ni cambia nada.
        </Notice>
      ) : null}

      <div className={r.builder}>
        <div className={styles.homeStack}>
          <section className={styles.card} aria-labelledby="rb-general">
            <h2 className={styles.cardTitle} id="rb-general">Datos generales</h2>
            <div className={styles.formGrid} style={{ marginTop: 10 }}>
              <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
                <span className={styles.label}>Nombre</span>
                <input className={styles.input} value={routine.name} maxLength={120} onChange={(e) => (setRoutine((x) => ({ ...x, name: e.target.value })), setDirty(true))} placeholder="Ej.: Recepción y lanzamiento U15" />
              </label>
              <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
                <span className={styles.label}>Objetivo</span>
                <input className={styles.input} value={routine.details.objective || ""} maxLength={300} onChange={(e) => setD({ objective: e.target.value })} placeholder="Qué querés lograr con esta rutina" />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Nivel</span>
                <select className={styles.select} value={routine.details.level || ""} onChange={(e) => setD({ level: e.target.value || undefined })}>
                  <option value="">Sin definir</option>
                  {ROUTINE_LEVELS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Categoría</span>
                <input className={styles.input} value={routine.details.category || ""} maxLength={80} onChange={(e) => setD({ category: e.target.value })} placeholder="U15, Mayores…" />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Jugadores</span>
                <input className={styles.input} type="number" inputMode="numeric" min={1} max={60} value={routine.details.players ?? ""} onChange={(e) => setD({ players: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Aros</span>
                <input className={styles.input} type="number" inputMode="numeric" min={0} max={20} value={routine.details.hoops ?? ""} onChange={(e) => setD({ hoops: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Duración prevista (min)</span>
                <input className={styles.input} type="number" inputMode="numeric" min={1} max={240} value={routine.details.planned_minutes ?? ""} onChange={(e) => setD({ planned_minutes: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
              <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
                <span className={styles.label}>Material extra</span>
                <input className={styles.input} value={routine.details.materials || ""} maxLength={300} onChange={(e) => setD({ materials: e.target.value })} placeholder="Además del que pide cada ejercicio" />
              </label>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="rb-items">
            <div className={styles.cardHead}>
              <div>
                <h2 className={styles.cardTitle} id="rb-items">Ejercicios</h2>
                <p className={styles.cardHint}>Ordenalos, definí series, intentos, descansos, zonas y estación. La variante ajusta la dificultad.</p>
              </div>
            </div>
            {routine.items.length ? (
              <ol className={r.items}>
                {routine.items.map((it, i) => (
                  <ItemEditor
                    key={it._k}
                    item={it}
                    index={i}
                    count={routine.items.length}
                    entry={it.exercise_key ? index[it.exercise_key] : null}
                    open={open === it._k}
                    onToggle={() => setOpen(open === it._k ? null : it._k)}
                    onChange={(patch) => setItem(i, patch)}
                    onMove={(d) => move(i, d)}
                    onRemove={() => remove(i)}
                  />
                ))}
              </ol>
            ) : (
              <p className={styles.muted}>Todavía no hay ejercicios. Agregá uno de la Academia o uno propio.</p>
            )}
            <div className={styles.btnRow} style={{ marginTop: 12 }}>
              <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={() => setPicker((p) => !p)} aria-expanded={picker}>
                + Agregar de la Academia
              </button>
              <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={() => addItem(null)}>
                + Ejercicio propio
              </button>
            </div>
            {picker ? <ExercisePicker catalog={catalog} onPick={(entry) => addItem(entry)} onClose={() => setPicker(false)} players={routine.details.players} hoops={routine.details.hoops} /> : null}
          </section>

          <section className={styles.card} aria-labelledby="rb-texts">
            <h2 className={styles.cardTitle} id="rb-texts">Criterios, correcciones y explicación</h2>
            <div className={styles.homeStack} style={{ marginTop: 10, gap: 12 }}>
              {[
                ["evaluation", "Criterios de evaluación", "Cómo vas a saber si salió bien (por ejemplo: 7 de 10 desde cada lugar con el mismo pie de apoyo)."],
                ["corrections", "Puntos a corregir", "Lo que vas a mirar y corregir durante la rutina."],
                ["variants", "Variantes", "Cómo hacerla más fácil o más difícil según el grupo."],
                ["explanation", "Explicación para los jugadores", "Lo que les vas a decir antes de empezar."]
              ].map(([key, label, ph]) => (
                <label key={key} className={styles.field}>
                  <span className={styles.label}>{label}</span>
                  <textarea className={styles.textarea} value={routine.details[key] || ""} maxLength={key === "explanation" ? 3000 : 1500} onChange={(e) => setD({ [key]: e.target.value })} placeholder={ph} />
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className={r.side} aria-label="Resumen de la rutina">
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Resumen</h2>
            <dl className={r.summary} style={{ marginTop: 10 }}>
              <div className={r.summaryRow}>
                <dt>Duración</dt>
                <dd>{summary.exercises ? minutesText : "—"}</dd>
              </div>
              <div className={r.summaryRow}>
                <dt>Intentos previstos por jugador</dt>
                <dd>{summary.attemptsPerPlayer || "—"}</dd>
              </div>
              <div className={r.summaryRow}>
                <dt>Estaciones</dt>
                <dd>{summary.stations || "Todos juntos"}</dd>
              </div>
              <div className={r.summaryRow}>
                <dt>Material</dt>
                <dd>{[...summary.materials, summary.extraMaterials].filter(Boolean).join(", ") || "—"}</dd>
              </div>
            </dl>
            <p className={r.estimate} style={{ marginTop: 8 }}>
              Estimación, no un dato registrado: toma la duración de cada ejercicio de la Academia (o {6} s por lanzamiento más los descansos en los propios).
              {summary.withoutTime ? ` ${summary.withoutTime} ejercicio(s) sin datos para estimar.` : ""}
            </p>
            {summary.players != null || summary.hoops != null ? (
              <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
                <span className={styles.label}>
                  Compatibilidad con {summary.players ?? "?"} jugador(es) y {summary.hoops ?? "?"} aro(s)
                </span>
                {summary.issues.length ? (
                  summary.issues.map((x, i) => (
                    <p key={i} className={cx(r.issue, x.hard && r.issueHard)}>
                      {x.text}
                    </p>
                  ))
                ) : (
                  <p className={r.estimate}>Todos los ejercicios entran con esos jugadores y aros.</p>
                )}
              </div>
            ) : (
              <p className={r.estimate} style={{ marginTop: 8 }}>
                Cargá jugadores y aros para revisar la compatibilidad.
              </p>
            )}
            {summary.missing.length ? (
              <Notice kind="warn">
                {summary.missing.length} ejercicio(s) ya no están en la Academia: {summary.missing.map((m) => m.title).join(", ")}.
              </Notice>
            ) : null}
          </section>

          {error ? <Notice kind="error">{error}</Notice> : null}
          {warning ? <Notice kind="warn">{warning}</Notice> : null}
          <div className={styles.btnRow}>
            <button type="button" className={cx(styles.btn, styles.btnPrimary)} disabled={busy || !routine.name.trim() || !routine.items.length} onClick={save}>
              {busy ? "Guardando…" : routine.id ? "Guardar cambios" : "Guardar rutina"}
            </button>
            <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={onCancel}>
              {dirty ? "Descartar" : "Volver"}
            </button>
          </div>
          {saved && !dirty ? (
            <div className={styles.btnRow}>
              <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={() => onStart(saved)}>
                Iniciar sesión con esta rutina
              </button>
              <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={() => onAddToTraining(saved)}>
                Añadir a un entrenamiento
              </button>
            </div>
          ) : saved ? (
            <p className={r.estimate}>Guardá los cambios para iniciarla o añadirla a un entrenamiento.</p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function ItemEditor({ item, index, count, entry, open, onToggle, onChange, onMove, onRemove }) {
  const { data: detail, loading, error } = useExerciseDetail(item.exercise_key, open);
  const est = itemMinutes(item, entry);
  const attempts = item.sets && item.reps ? item.sets * item.reps : item.attempts || 0;
  const missing = item.exercise_key && !entry;
  const toggleZone = (z) => {
    const cur = item.zone_ids || (item.zone_id ? [item.zone_id] : []);
    onChange({ zone_ids: cur.includes(z) ? cur.filter((x) => x !== z) : [...cur, z], zone_id: undefined });
  };
  const zones = item.zone_ids || (item.zone_id ? [item.zone_id] : []);
  const num = (v) => (v === "" ? undefined : Number(v));
  const href = entry ? fichaHref(entry) : null;

  return (
    <li className={r.item}>
      <div className={r.itemHead}>
        <span className={r.itemNum}>{index + 1}</span>
        <div className={r.itemTitle}>
          {item.exercise_key ? (
            <span className={r.itemName}>{entry?.name || item.title}</span>
          ) : (
            <input className={styles.input} value={item.title || ""} maxLength={160} onChange={(e) => onChange({ title: e.target.value })} placeholder="Nombre del ejercicio propio" aria-label={`Nombre del ejercicio ${index + 1}`} />
          )}
          <span className={r.itemMeta}>
            {[
              entry ? `${areaLabel(entry.area)} · ${entry.level || "sin nivel"}` : item.exercise_key ? null : "Ejercicio propio",
              attempts ? `${item.sets && item.reps ? `${item.sets} × ${item.reps}` : attempts} lanzamientos` : null,
              est.minutes ? `~${est.minutes} min` : null,
              item.station ? `Estación: ${item.station}` : null,
              item.variant_label || null
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          {missing ? <span className={r.issue}>Este ejercicio ya no está en la Academia.</span> : null}
        </div>
        <div className={r.itemTools}>
          <button type="button" className={r.iconBtn} onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Subir el ejercicio ${index + 1}`}>
            ↑
          </button>
          <button type="button" className={r.iconBtn} onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Bajar el ejercicio ${index + 1}`}>
            ↓
          </button>
          <button type="button" className={r.iconBtn} onClick={onToggle} aria-expanded={open} aria-label={`${open ? "Cerrar" : "Editar"} el ejercicio ${index + 1}`}>
            {open ? "Cerrar" : "Editar"}
          </button>
          <button type="button" className={r.iconBtn} onClick={onRemove} aria-label={`Quitar el ejercicio ${index + 1}`}>
            ✕
          </button>
        </div>
      </div>

      {open ? (
        <>
          <div className={r.numGrid}>
            <label className={styles.field}>
              <span className={styles.label}>Series</span>
              <input className={styles.input} type="number" inputMode="numeric" min={1} max={50} value={item.sets ?? ""} onChange={(e) => onChange({ sets: num(e.target.value) })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Intentos por serie</span>
              <input className={styles.input} type="number" inputMode="numeric" min={1} max={200} value={item.reps ?? ""} onChange={(e) => onChange({ reps: num(e.target.value) })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Descanso (s)</span>
              <input className={styles.input} type="number" inputMode="numeric" min={0} max={900} step={15} value={item.rest_seconds ?? ""} onChange={(e) => onChange({ rest_seconds: num(e.target.value) })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Minutos (opcional)</span>
              <input className={styles.input} type="number" inputMode="numeric" min={1} max={240} value={item.minutes ?? ""} onChange={(e) => onChange({ minutes: num(e.target.value) })} placeholder={est.minutes ? `~${est.minutes}` : ""} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Estación</span>
              <input className={styles.input} value={item.station || ""} maxLength={40} onChange={(e) => onChange({ station: e.target.value })} placeholder="Ej.: Aro 1" />
            </label>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Zonas</span>
            <div className={r.zoneChips} role="group" aria-label={`Zonas del ejercicio ${index + 1}`}>
              {ALL_ZONES.map((z) => (
                <button key={z.id} type="button" className={cx(r.zoneChip, zones.includes(z.id) && r.zoneChipOn)} aria-pressed={zones.includes(z.id)} onClick={() => toggleZone(z.id)} title={z.label}>
                  {z.short}
                </button>
              ))}
            </div>
          </div>
          <label className={styles.field}>
            <span className={styles.label}>Objetivo del ejercicio en esta rutina</span>
            <input className={styles.input} value={item.goal || ""} maxLength={200} onChange={(e) => onChange({ goal: e.target.value })} />
          </label>
          {item.exercise_key ? (
            <div className={r.academy}>
              {loading ? <span>Cargando la ficha de la Academia…</span> : null}
              {error ? <span>{error}</span> : null}
              {detail ? (
                <>
                  <label className={styles.field}>
                    <span className={styles.label}>Dificultad (variante de la Academia)</span>
                    <select className={styles.select} value={item.variant_key || ""} onChange={(e) => {
                        const v = detail.variants.find((x) => x.key === e.target.value);
                        onChange({ variant_key: v ? v.key : undefined, variant_label: v ? `${v.group}: ${v.label}` : undefined });
                      }}>
                      <option value="">Versión base</option>
                      {["Regresión", "Variante", "Progresión", "Adaptación"].map((g) => {
                        const opts = detail.variants.filter((v) => v.group === g);
                        return opts.length ? (
                          <optgroup key={g} label={g === "Regresión" ? "Más fácil" : g === "Progresión" ? "Más difícil" : g}>
                            {opts.map((v) => (
                              <option key={v.key} value={v.key}>
                                {v.label}
                              </option>
                            ))}
                          </optgroup>
                        ) : null;
                      })}
                    </select>
                  </label>
                  {detail.objective ? (
                    <div>
                      <h4>Objetivo</h4>
                      <p style={{ margin: 0 }}>{detail.objective}</p>
                    </div>
                  ) : null}
                  {detail.corrections.length ? (
                    <div>
                      <h4>Puntos a corregir</h4>
                      <ul>
                        {detail.corrections.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {detail.evaluation.length ? (
                    <div>
                      <h4>Criterios de evaluación</h4>
                      <ul>
                        {detail.evaluation.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </>
              ) : null}
              {href ? (
                <a className={styles.linkBtn} href={href}>
                  Ver la ficha completa en la Academia (explicación, pizarra{entry?.visual === 3 ? ", simulación" : ""} y variantes)
                </a>
              ) : null}
            </div>
          ) : null}
          <label className={styles.field}>
            <span className={styles.label}>Observaciones</span>
            <input className={styles.input} value={item.notes || ""} maxLength={500} onChange={(e) => onChange({ notes: e.target.value })} />
          </label>
        </>
      ) : null}
    </li>
  );
}

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function ExercisePicker({ catalog, onPick, onClose, players, hoops }) {
  const [q, setQ] = useState("");
  const [area, setArea] = useState("lanzamiento");
  const [level, setLevel] = useState("");
  const [fits, setFits] = useState(false);
  const list = useMemo(() => {
    const needle = norm(q);
    return (catalog || []).filter((x) => {
      if (area && !x.areas.includes(area)) return false;
      if (level && String(x.level || "").toLowerCase() !== level) return false;
      if (fits && players != null && x.minPlayers > players) return false;
      if (fits && hoops != null && x.hoops > hoops) return false;
      return !needle || norm(x.name).includes(needle) || x.concepts.some((c) => c.includes(needle));
    });
  }, [catalog, q, area, level, fits, players, hoops]);

  return (
    <div className={r.picker} style={{ marginTop: 14 }} role="region" aria-label="Ejercicios de la Academia">
      <div className={styles.formGrid}>
        <label className={styles.field}>
          <span className={styles.label}>Buscar</span>
          <input className={styles.input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o concepto" />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Área</span>
          <select className={styles.select} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">Todas</option>
            {SHOOTING_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Nivel</span>
          <select className={styles.select} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Todos</option>
            {ROUTINE_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {players != null || hoops != null ? (
        <label className={styles.chip} style={{ cursor: "pointer", width: "fit-content" }}>
          <input type="checkbox" checked={fits} onChange={(e) => setFits(e.target.checked)} style={{ accentColor: "#ff8a1f" }} />
          Solo los que entran con {players ?? "?"} jugadores y {hoops ?? "?"} aros
        </label>
      ) : null}
      <p className={r.estimate} aria-live="polite">
        {list.length} ejercicio(s). Son los mismos de la Academia: se agregan como referencia, no se copian.
      </p>
      <ul className={r.pickList}>
        {list.slice(0, 80).map((x) => (
          <li key={x.key} className={r.pickItem}>
            <span className={r.pickText}>
              <span className={r.itemName}>{x.name}</span>
              <span className={r.itemMeta}>
                {[areaLabel(x.area), x.level, `${x.minPlayers}${x.maxPlayers ? `–${x.maxPlayers}` : "+"} jugadores`, `${x.hoops} aro(s)`, x.minutes ? `${x.minutes[0]}–${x.minutes[1]} min` : null, x.visual ? "con pizarra" : "sin pizarra"]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <button type="button" className={cx(styles.btn, styles.btnSmall)} onClick={() => onPick(x)} aria-label={`Agregar ${x.name}`}>
              Agregar
            </button>
          </li>
        ))}
      </ul>
      <div>
        <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} onClick={onClose}>
          Cerrar el buscador
        </button>
      </div>
    </div>
  );
}

export { LEVEL_OF };
