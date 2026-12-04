"use client";

import { useEffect, useMemo, useState } from "react";
import { planToRoutine } from "@/lib/shooting/plan";
import { zoneById } from "@/lib/shooting/model";
import { fichaHref } from "@/lib/shooting/routines";
import { labApi, newClientId, todayISO } from "./api";
import { Notice, cx } from "./parts";
import ShootingAssistant from "./ShootingAssistant";
import styles from "./lab.module.css";
import r from "./routines.module.css";

const KIND_LABEL = {
  evaluation: "Medir primero",
  goal: "Objetivo",
  measure: "Sumar muestra",
  correct: "Corregir",
  context: "Contexto del tiro",
  maintain: "Mantenimiento"
};

const WINDOWS = [
  { id: "30", label: "30 días" },
  { id: "90", label: "90 días" },
  { id: "180", label: "6 meses" },
  { id: "365", label: "1 año" }
];

/**
 * Plan de tiro sugerido: se calcula con lo registrado del jugador y los ejercicios de la Academia.
 * Cada bloque explica por qué está. Es editable y no se aplica solo: se guarda como rutina si el
 * entrenador quiere, y la rutina se revisa en el constructor.
 */
export default function ShootingPlan({ players, playerId, onPlayer, catalog, onOpenBuilder }) {
  const pid = playerId || players[0]?.id || "";
  const [cond, setCond] = useState({ minutes: 30, players: 1, hoops: 1, days: "90" });
  const [state, setState] = useState({ loading: false, data: null, error: null });
  const [blocks, setBlocks] = useState([]);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);
  const [requestId, setRequestId] = useState(() => newClientId());
  const byKey = useMemo(() => Object.fromEntries((catalog || []).map((x) => [x.key, x])), [catalog]);

  async function compute() {
    if (!pid) return;
    setState({ loading: true, data: null, error: null });
    setSaved(null);
    try {
      const d = await labApi.plan(pid, { minutes: String(cond.minutes), players: String(cond.players), hoops: String(cond.hoops), days: cond.days });
      setState({ loading: false, data: d, error: null });
      setBlocks(d.plan.blocks.map((b) => ({ ...b })));
      setRequestId(newClientId());
    } catch (e) {
      setState({ loading: false, data: null, error: e.message });
    }
  }

  useEffect(() => {
    compute();
    // Se recalcula al cambiar de jugador; las condiciones se aplican con el botón.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid]);

  const plan = state.data?.plan;
  const edited = plan ? { ...plan, blocks } : null;
  // Cualquier cambio después de guardar genera una rutina nueva (la guardada no se pisa).
  const edit = (fn) => {
    setBlocks(fn);
    if (saved) {
      setSaved(null);
      setRequestId(newClientId());
    }
  };
  const setBlock = (id, patch) => edit((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  async function save(openAfter) {
    if (!edited?.blocks.length) return;
    setBusy(true);
    try {
      const draft = planToRoutine(edited, { playerName: state.data.player?.display_name, date: todayISO() });
      const res = saved ? { routine: saved } : await labApi.createRoutine({ ...draft, client_request_id: requestId });
      setSaved(res.routine);
      if (openAfter) onOpenBuilder(res.routine);
    } catch (e) {
      setState((s) => ({ ...s, error: e.details?.length ? e.details.join(" ") : e.message }));
    } finally {
      setBusy(false);
    }
  }

  const num = (v, min, max) => Math.max(min, Math.min(max, Number(v) || min));

  return (
    <div className={styles.homeStack}>
      <section className={styles.card} aria-labelledby="plan-title">
        <h2 className={styles.cardTitle} id="plan-title">
          Plan de tiro sugerido
        </h2>
        <p className={styles.cardHint}>
          Una propuesta a partir de lo registrado, los objetivos activos y las condiciones del entrenamiento. Cada bloque dice por qué está. Podés cambiar ejercicios, series y repeticiones; nada se guarda ni se aplica hasta que lo decidas.
        </p>
        <div className={styles.formGrid} style={{ marginTop: 12 }}>
          <label className={styles.field}>
            <span className={styles.label}>Jugador</span>
            <select className={styles.select} value={pid} onChange={(e) => onPlayer(e.target.value)}>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.display_name}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Tiempo disponible (min)</span>
            <input className={styles.input} type="number" inputMode="numeric" min={10} max={180} value={cond.minutes} onChange={(e) => setCond({ ...cond, minutes: e.target.value })} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Jugadores en la sesión</span>
            <input className={styles.input} type="number" inputMode="numeric" min={1} max={60} value={cond.players} onChange={(e) => setCond({ ...cond, players: e.target.value })} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Aros disponibles</span>
            <input className={styles.input} type="number" inputMode="numeric" min={1} max={20} value={cond.hoops} onChange={(e) => setCond({ ...cond, hoops: e.target.value })} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Datos de los últimos</span>
            <select className={styles.select} value={cond.days} onChange={(e) => setCond({ ...cond, days: e.target.value })}>
              {WINDOWS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={styles.btnRow} style={{ marginTop: 12 }}>
          <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={compute} disabled={state.loading || !pid}>
            {state.loading ? "Calculando…" : "Calcular propuesta"}
          </button>
        </div>
      </section>

      {state.error ? <Notice kind="error">{state.error}</Notice> : null}
      {state.loading && !plan ? <div className={styles.skeleton} style={{ height: 160 }} aria-busy="true" /> : null}

      {plan ? (
        <>
          <section className={styles.card} aria-label="Base de la propuesta">
            <ul className={r.facts}>
              <li>
                Tiros de campo <strong>{plan.data.fieldAttempts}</strong>
              </li>
              <li>
                Tiros libres <strong>{plan.data.freeThrows}</strong>
              </li>
              <li>
                Sesiones <strong>{plan.data.sessions}</strong>
              </li>
              <li>
                Muestra mínima por zona <strong>{plan.data.minSample}</strong>
              </li>
            </ul>
            {plan.notes.length ? (
              <ul className={r.why} style={{ marginTop: 8 }}>
                {plan.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            ) : null}
            <p className={r.estimate} style={{ marginTop: 8 }}>
              Minutos e intentos por jugador son estimaciones; lo realizado se ve después en el análisis.
            </p>
          </section>

          {plan.missing.length ? (
            <Notice kind="warn">
              {plan.missing.map((m) => (
                <div key={m}>{m}</div>
              ))}
            </Notice>
          ) : null}

          {blocks.length ? (
            <ol className={r.items}>
              {blocks.map((b, i) => {
                const ex = byKey[b.exercise_key];
                const options = [b.exercise_key, ...b.alternatives.filter((k) => k !== b.exercise_key)];
                return (
                  <li key={b.id} className={r.item}>
                    <div className={r.itemHead}>
                      <span className={r.itemNum}>{i + 1}</span>
                      <div className={r.itemTitle}>
                        <span className={r.itemName}>{b.title}</span>
                        <span className={r.itemMeta}>
                          {KIND_LABEL[b.kind] || b.kind}
                          {b.zone_ids.length ? ` · ${b.zone_ids.map((z) => zoneById(z)?.label || z).join(", ")}` : ""}
                        </span>
                      </div>
                      <div className={r.itemTools}>
                        <button type="button" className={r.iconBtn} aria-label={`Quitar ${b.title}`} onClick={() => edit((bs) => bs.filter((x) => x.id !== b.id))}>
                          ✕
                        </button>
                      </div>
                    </div>
                    <ul className={r.why}>
                      {b.why.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                    <div className={r.numGrid}>
                      <label className={styles.field} style={{ gridColumn: "span 2" }}>
                        <span className={styles.label}>Ejercicio de la Academia</span>
                        <select className={styles.select} value={b.exercise_key} onChange={(e) => setBlock(b.id, { exercise_key: e.target.value })}>
                          {options.map((k) => (
                            <option key={k} value={k}>
                              {byKey[k]?.name || k}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className={styles.field}>
                        <span className={styles.label}>Series</span>
                        <input className={styles.input} type="number" inputMode="numeric" min={1} max={50} value={b.sets} onChange={(e) => setBlock(b.id, { sets: num(e.target.value, 1, 50) })} />
                      </label>
                      <label className={styles.field}>
                        <span className={styles.label}>Repeticiones</span>
                        <input className={styles.input} type="number" inputMode="numeric" min={1} max={200} value={b.reps} onChange={(e) => setBlock(b.id, { reps: num(e.target.value, 1, 200) })} />
                      </label>
                    </div>
                    <p className={r.estimate}>
                      {b.sets * b.reps} intentos por jugador (estimado) · {b.minutes} min
                      {ex?.route ? (
                        <>
                          {" · "}
                          <a href={fichaHref(ex)} target="_blank" rel="noreferrer">
                            Ver ficha en la Academia
                          </a>
                        </>
                      ) : null}
                    </p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Sin bloques</p>
              <p className={styles.emptyText}>No quedó ningún bloque. Recalculá la propuesta o armá una rutina desde cero.</p>
            </div>
          )}

          {blocks.length ? (
            <div className={styles.btnRow}>
              <button type="button" className={cx(styles.btn, styles.btnPrimary)} disabled={busy} onClick={() => save(true)}>
                {saved ? "Abrir en el constructor" : "Guardar como rutina y revisarla"}
              </button>
              {!saved ? (
                <button type="button" className={cx(styles.btn, styles.btnGhost)} disabled={busy} onClick={() => save(false)}>
                  Solo guardar como rutina
                </button>
              ) : (
                <span className={r.estimate}>Guardada como «{saved.name}» en Mis rutinas.</span>
              )}
            </div>
          ) : null}
        </>
      ) : null}

      {pid ? <ShootingAssistant playerId={pid} conditions={cond} onOpenBuilder={onOpenBuilder} /> : null}
    </div>
  );
}
