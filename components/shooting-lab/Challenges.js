"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FIELD_ZONES, pct } from "@/lib/shooting/model";
import { labApi, formatDate, todayISO } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";
import r from "./routines.module.css";

function plusDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Modelos de desafío. Todos se guardan como objetivos del sistema de Jugadores Lab
 * (player_goals): no hay un segundo sistema de objetivos.
 */
export const CHALLENGE_TEMPLATES = [
  {
    id: "made_zone",
    title: "Convertir lanzamientos desde una zona",
    text: "Por ejemplo, 30 convertidos desde la esquina en dos semanas.",
    build: ({ zone, today }) => ({ goal_type: "volume", metric_key: zone ? `shoot.zone_made:${zone}` : "shoot.three_made", target_value: 30, start_on: today, due_on: plusDays(today, 14) })
  },
  {
    id: "routine_volume",
    title: "Completar una rutina de 50 intentos",
    text: "Volumen en un período corto, contado con lo registrado.",
    build: ({ today }) => ({ goal_type: "volume", metric_key: "shoot.attempts", target_value: 50, start_on: today, due_on: plusDays(today, 7) })
  },
  {
    id: "beat_evaluation",
    title: "Mejorar respecto de la evaluación inicial",
    text: "Compara evaluaciones de lanzamiento entre sí, no con el entrenamiento libre.",
    build: ({ today, lastEvaluation }) => {
      const base = lastEvaluation?.attempts ? Math.round(pct(lastEvaluation.made, lastEvaluation.attempts)) : null;
      return { goal_type: "technical", metric_key: "shoot.eval_fg_pct", baseline_value: base, target_value: base != null ? Math.min(100, base + 5) : null, start_on: today, due_on: plusDays(today, 42) };
    }
  },
  {
    id: "weekly_sessions",
    title: "Sesiones por semana",
    text: "Constancia: una cantidad de sesiones en la semana.",
    build: ({ today }) => ({ goal_type: "consistency", metric_key: "shoot.sessions", target_value: 3, start_on: today, due_on: plusDays(today, 6) })
  },
  {
    id: "keep_pct",
    title: "Mantener una efectividad con muestra mínima",
    text: "Solo cuenta cuando hay suficientes intentos.",
    build: ({ today }) => ({ goal_type: "statistical", metric_key: "shoot.fg_pct", target_value: 45, min_sample: 100, start_on: today, due_on: plusDays(today, 30) })
  },
  {
    id: "catch",
    title: "Mejorar el lanzamiento desde recepción",
    text: "Usa los tiros marcados «desde recepción» (solo registros nuevos).",
    build: ({ today }) => ({ goal_type: "technical", metric_key: "shoot.tag_pct:catch", target_value: 45, start_on: today, due_on: plusDays(today, 30) })
  }
];

function fmt(value, unit) {
  if (value == null) return "—";
  const n = Number(value).toLocaleString("es-AR", { maximumFractionDigits: 1 });
  return unit === "%" ? `${n}%` : unit ? `${n} ${unit}` : n;
}

/**
 * Desafíos de UN jugador: sus objetivos de lanzamiento y el progreso con datos registrados.
 * Sin rankings: cada jugador se compara con su propio objetivo.
 */
export default function Challenges({ players, playerId, onPlayer }) {
  const [state, setState] = useState({ loading: false, data: null, error: null });
  const [creating, setCreating] = useState(false);
  const [busyGoal, setBusyGoal] = useState(null);
  const pid = playerId || players[0]?.id || "";

  const load = useCallback(async () => {
    if (!pid) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const d = await labApi.challenges(pid);
      setState({ loading: false, data: d, error: null });
    } catch (e) {
      setState({ loading: false, data: null, error: e.message });
    }
  }, [pid]);

  useEffect(() => {
    load();
  }, [load]);

  const data = state.data;
  const canEdit = data && (data.access_level === "editor" || data.access_level === "admin");
  const active = (data?.goals || []).filter((g) => g.status === "active");
  const done = (data?.goals || []).filter((g) => g.status !== "active");

  async function setStatus(goal, status) {
    setBusyGoal(goal.id);
    try {
      await labApi.updateGoal(pid, goal.id, { status, ...(status === "completed" && goal.measure?.value != null ? { achieved_value: goal.measure.value } : {}) });
      await load();
    } catch (e) {
      setState((s) => ({ ...s, error: e.message }));
    } finally {
      setBusyGoal(null);
    }
  }

  return (
    <div className={styles.homeStack}>
      <section className={styles.card} aria-labelledby="ch-title">
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle} id="ch-title">Desafíos y objetivos</h2>
            <p className={styles.cardHint}>
              Son los mismos objetivos de Jugadores Lab, con métricas de lanzamiento. El progreso se calcula solo con lo registrado y nunca se marca cumplido solo: lo confirmás vos. No hay rankings entre jugadores.
            </p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Jugador</span>
            <select className={styles.select} value={pid} onChange={(e) => onPlayer(e.target.value)} aria-label="Jugador de los desafíos">
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.display_name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {state.error ? <Notice kind="error">{state.error}</Notice> : null}
      {state.loading && !data ? <div className={styles.skeleton} style={{ height: 140 }} aria-busy="true" /> : null}
      {data && data.schema?.goals === false ? <Notice kind="warn">Los objetivos necesitan la migración docs/sql/013 en Supabase.</Notice> : null}

      {data ? (
        <>
          <div className={r.tabs}>
            <h2 className={styles.sectionLabel} style={{ margin: 0 }}>
              Activos de {data.player?.display_name}
            </h2>
            {canEdit && !creating ? (
              <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={() => setCreating(true)}>
                + Nuevo desafío
              </button>
            ) : null}
          </div>
          {creating ? (
            <ChallengeForm
              playerId={pid}
              metrics={data.metrics}
              lastEvaluation={data.lastEvaluation}
              onCancel={() => setCreating(false)}
              onCreated={async () => {
                setCreating(false);
                await load();
              }}
            />
          ) : null}
          {active.length ? (
            <ul className={r.cards}>
              {active.map((g) => (
                <ChallengeCard key={g.id} goal={g} metrics={data.metrics} canEdit={canEdit} busy={busyGoal === g.id} onStatus={(s) => setStatus(g, s)} />
              ))}
            </ul>
          ) : !creating ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Sin desafíos de lanzamiento activos</p>
              <p className={styles.emptyText}>{canEdit ? "Creá uno con un modelo y ajustalo al jugador." : "Solo quien edita al jugador puede crear desafíos."}</p>
            </div>
          ) : null}
          {done.length ? (
            <details>
              <summary className={styles.label} style={{ cursor: "pointer" }}>
                Cumplidos o archivados ({done.length})
              </summary>
              <ul className={r.cards} style={{ marginTop: 10 }}>
                {done.map((g) => (
                  <ChallengeCard key={g.id} goal={g} metrics={data.metrics} canEdit={canEdit} busy={busyGoal === g.id} onStatus={(s) => setStatus(g, s)} />
                ))}
              </ul>
            </details>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function ChallengeCard({ goal, metrics, canEdit, busy, onStatus }) {
  const metric = metrics.find((m) => m.key === goal.metric_key);
  const m = goal.measure || {};
  const unit = goal.unit || metric?.unit || "";
  const progress = m.progress == null ? 0 : Math.round(m.progress * 100);
  let state;
  if (goal.status === "completed") state = `Cumplido${goal.achieved_value != null ? ` con ${fmt(goal.achieved_value, unit)}` : ""}.`;
  else if (goal.status === "archived") state = "Archivado.";
  else if (m.reached) state = "La meta se alcanzó con muestra suficiente. Confirmalo si corresponde.";
  else if (m.meets && !m.enough) state = `El valor llega a la meta, pero con ${m.sample} ${m.sampleUnit} (mínimo ${m.minSample}): todavía no alcanza para darlo por cumplido.`;
  else if (m.value == null) state = "Todavía no hay registros en el período.";
  else state = m.overdue ? "Venció la fecha y no se alcanzó la meta." : "En curso.";

  return (
    <li className={r.rcard}>
      <div className={r.rcardHead}>
        <h3 className={r.rname}>{goal.title || metric?.label}</h3>
        {m.overdue && goal.status === "active" ? <span className={r.tag}>Vencido</span> : null}
      </div>
      <p className={r.rtext}>{metric?.label || goal.metric_key}</p>
      <ul className={r.facts}>
        <li>
          Actual <strong>{fmt(m.value, unit)}</strong>
        </li>
        <li>
          Meta <strong>{fmt(goal.target_value, unit)}</strong>
        </li>
        {goal.baseline_value != null ? (
          <li>
            Punto de partida <strong>{fmt(goal.baseline_value, unit)}</strong>
          </li>
        ) : null}
        <li>
          Período{" "}
          <strong>
            {formatDate(m.period?.from)}
            {goal.due_on ? ` al ${formatDate(goal.due_on)}` : ""}
          </strong>
        </li>
      </ul>
      <div className={r.progress} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={`Progreso de ${goal.title}`}>
        <div className={cx(r.progressBar, m.reached && r.progressDone)} style={{ width: `${progress}%` }} />
      </div>
      <p className={r.rtext}>{state}</p>
      {m.evidence?.length ? <p className={r.estimate}>{m.evidence.join(" · ")}</p> : null}
      {goal.observations ? <p className={r.rtext}>{goal.observations}</p> : null}
      {canEdit ? (
        <div className={r.actions}>
          {goal.status === "active" ? (
            <>
              <button type="button" className={cx(styles.btn, styles.btnSmall)} disabled={busy} onClick={() => onStatus("completed")}>
                Marcar cumplido
              </button>
              <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} disabled={busy} onClick={() => onStatus("archived")}>
                Archivar
              </button>
            </>
          ) : (
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} disabled={busy} onClick={() => onStatus("active")}>
              Volver a activar
            </button>
          )}
        </div>
      ) : null}
    </li>
  );
}

function ChallengeForm({ playerId, metrics, lastEvaluation, onCancel, onCreated }) {
  const today = todayISO();
  const [tpl, setTpl] = useState(null);
  const [zone, setZone] = useState("t3_corner_l");
  const [form, setForm] = useState({ title: "", metric_key: "", target_value: "", baseline_value: "", min_sample: "", start_on: today, due_on: "", observations: "", goal_type: "statistical" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const metric = metrics.find((m) => m.key === form.metric_key);
  const groups = useMemo(() => [...new Set(metrics.map((m) => m.group))], [metrics]);

  function apply(t, z = zone) {
    setTpl(t.id);
    const v = t.build({ today, zone: z, lastEvaluation });
    setForm((f) => ({
      ...f,
      title: t.id === "made_zone" ? `Convertir ${v.target_value} desde ${FIELD_ZONES.find((x) => x.id === z)?.label.toLowerCase() || "la zona"}` : t.title,
      goal_type: v.goal_type,
      metric_key: v.metric_key,
      target_value: v.target_value ?? "",
      baseline_value: v.baseline_value ?? "",
      min_sample: v.min_sample ?? "",
      start_on: v.start_on,
      due_on: v.due_on || ""
    }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await labApi.createGoal(playerId, {
        title: form.title,
        goal_type: form.goal_type,
        priority: "medium",
        metric_key: form.metric_key,
        target_value: form.target_value,
        baseline_value: form.baseline_value,
        min_sample: form.min_sample,
        start_on: form.start_on,
        due_on: form.due_on || null,
        observations: form.observations
      });
      await onCreated();
    } catch (err) {
      setError(err.details?.length ? err.details.join(" ") : err.message);
    } finally {
      setBusy(false);
    }
  }

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <form className={styles.card} onSubmit={submit} aria-labelledby="chf-title">
      <h3 className={styles.cardTitle} id="chf-title">
        Nuevo desafío
      </h3>
      <p className={styles.cardHint}>Elegí un modelo y ajustalo. Las metas son un punto de partida, no una prescripción.</p>
      <div className={r.templates} style={{ marginTop: 10 }}>
        {CHALLENGE_TEMPLATES.map((t) => (
          <button key={t.id} type="button" className={cx(r.template, tpl === t.id && r.templateOn)} aria-pressed={tpl === t.id} onClick={() => apply(t)}>
            <strong>{t.title}</strong>
            <span className={r.itemMeta}>{t.text}</span>
          </button>
        ))}
      </div>
      {tpl === "beat_evaluation" && !lastEvaluation ? (
        <Notice kind="warn">Este jugador todavía no tiene una evaluación de lanzamiento. Registrá una sesión en modalidad «Evaluación» para tener el punto de partida.</Notice>
      ) : null}
      {tpl === "beat_evaluation" && lastEvaluation ? (
        <p className={r.estimate}>
          Última evaluación: {formatDate(lastEvaluation.date)}, {lastEvaluation.made}/{lastEvaluation.attempts} ({Math.round(pct(lastEvaluation.made, lastEvaluation.attempts))}%).
        </p>
      ) : null}
      <div className={styles.formGrid} style={{ marginTop: 12 }}>
        {tpl === "made_zone" ? (
          <label className={styles.field}>
            <span className={styles.label}>Zona</span>
            <select
              className={styles.select}
              value={zone}
              onChange={(e) => {
                setZone(e.target.value);
                apply(CHALLENGE_TEMPLATES[0], e.target.value);
              }}
            >
              {FIELD_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
          <span className={styles.label}>Título</span>
          <input className={styles.input} value={form.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} required />
        </label>
        <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
          <span className={styles.label}>Criterio de cumplimiento (métrica)</span>
          <select className={styles.select} value={form.metric_key} onChange={(e) => set({ metric_key: e.target.value })} required>
            <option value="">Elegí una métrica</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {metrics
                  .filter((m) => m.group === g)
                  .map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Meta{metric?.unit ? ` (${metric.unit})` : ""}</span>
          <input className={styles.input} type="number" inputMode="decimal" value={form.target_value} onChange={(e) => set({ target_value: e.target.value })} required />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Punto de partida</span>
          <input className={styles.input} type="number" inputMode="decimal" value={form.baseline_value} onChange={(e) => set({ baseline_value: e.target.value })} />
        </label>
        {metric?.kind === "pct" ? (
          <label className={styles.field}>
            <span className={styles.label}>Muestra mínima (intentos)</span>
            <input className={styles.input} type="number" inputMode="numeric" min={0} value={form.min_sample} placeholder={String(metric.minSample)} onChange={(e) => set({ min_sample: e.target.value })} />
          </label>
        ) : null}
        <label className={styles.field}>
          <span className={styles.label}>Inicio</span>
          <input className={styles.input} type="date" value={form.start_on} onChange={(e) => set({ start_on: e.target.value })} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Fin</span>
          <input className={styles.input} type="date" value={form.due_on} min={form.start_on} onChange={(e) => set({ due_on: e.target.value })} />
        </label>
        <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
          <span className={styles.label}>Observaciones</span>
          <textarea className={styles.textarea} value={form.observations} maxLength={2000} onChange={(e) => set({ observations: e.target.value })} />
        </label>
      </div>
      {error ? <Notice kind="error">{error}</Notice> : null}
      <div className={styles.btnRow} style={{ marginTop: 12 }}>
        <button type="submit" className={cx(styles.btn, styles.btnPrimary)} disabled={busy || !form.metric_key || !form.title}>
          {busy ? "Guardando…" : "Crear desafío"}
        </button>
        <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
