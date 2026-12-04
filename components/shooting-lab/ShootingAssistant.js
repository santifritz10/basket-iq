"use client";

import { useState } from "react";
import { fichaHref } from "@/lib/shooting/routines";
import { labApi } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";
import r from "./routines.module.css";

const PRESETS = [
  { id: "adapt", label: "Adaptar a mis condiciones" },
  { id: "trend", label: "Interpretar la tendencia" },
  { id: "goal", label: "Formular un objetivo" },
  { id: "missing", label: "¿Qué información falta?" }
];

/** Texto con ### títulos, **negritas** y listas simples, sin HTML del modelo. */
function Answer({ text }) {
  const lines = String(text || "").split("\n");
  const out = [];
  let list = [];
  const flush = () => {
    if (list.length) out.push(<ul key={`l${out.length}`} className={r.why}>{list.map((x, i) => <li key={i}>{bold(x)}</li>)}</ul>);
    list = [];
  };
  const bold = (t) => t.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part));
  lines.forEach((line) => {
    const l = line.trim();
    if (/^[-*•]\s+/.test(l) || /^\d+[.)]\s+/.test(l)) return list.push(l.replace(/^([-*•]|\d+[.)])\s+/, ""));
    flush();
    if (!l) return;
    if (/^#{1,4}\s+/.test(l)) out.push(<h3 key={`h${out.length}`} className={styles.cardTitle} style={{ fontSize: 15, marginTop: 10 }}>{l.replace(/^#+\s+/, "")}</h3>);
    else out.push(<p key={`p${out.length}`} style={{ margin: "6px 0" }}>{bold(l)}</p>);
  });
  flush();
  return <div>{out}</div>;
}

/**
 * Asistente opcional del plan sugerido. Nunca se consulta solo: solo con el botón. La respuesta es una
 * sugerencia; para usarla hay que abrir el constructor y guardar la rutina a mano.
 */
export default function ShootingAssistant({ playerId, conditions, onOpenBuilder }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [preset, setPreset] = useState("adapt");
  const [withPlayer, setWithPlayer] = useState(true);
  const [state, setState] = useState({ loading: false, data: null, error: null });

  async function ask() {
    setState({ loading: true, data: null, error: null });
    try {
      const data = await labApi.assistant({
        question: question.trim() || undefined,
        preset: question.trim() ? undefined : preset,
        player_id: withPlayer ? playerId : undefined,
        conditions: { players: Number(conditions.players) || null, hoops: conditions.hoops === "" ? null : Number(conditions.hoops), minutes: Number(conditions.minutes) || null }
      });
      setState({ loading: false, data, error: null });
    } catch (e) {
      setState({ loading: false, data: null, error: e.message });
    }
  }

  function toBuilder() {
    const ex = state.data?.exercises || [];
    onOpenBuilder({
      name: "Rutina sugerida por el asistente",
      focus: "Lanzamiento",
      description: "Borrador a partir de una sugerencia del asistente. Revisalo antes de guardar.",
      details: { players: Number(conditions.players) || undefined, hoops: Number(conditions.hoops) || undefined, planned_minutes: Number(conditions.minutes) || undefined },
      items: ex.map((x) => ({ exercise_key: x.key, sets: 2, reps: 8 }))
    });
  }

  return (
    <section className={styles.card} aria-labelledby="ai-title">
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle} id="ai-title">
          Asistente (opcional)
        </h2>
        <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "Ocultar" : "Consultar al asistente"}
        </button>
      </div>
      <p className={styles.cardHint}>
        Para interpretar tendencias, adaptar el trabajo a tus condiciones reales o formular un objetivo. Solo se consulta cuando apretás el botón. No se envía el nombre del jugador: solo categoría, nivel, posición y los totales por zona.
      </p>
      {open ? (
        <div className={styles.homeStack} style={{ marginTop: 12 }}>
          <div className={styles.filters} role="radiogroup" aria-label="Consultas rápidas">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={!question && preset === p.id} className={cx(styles.btn, styles.btnSmall, !question && preset === p.id ? styles.btnPrimary : styles.btnGhost)} onClick={() => { setPreset(p.id); setQuestion(""); }}>
                {p.label}
              </button>
            ))}
          </div>
          <label className={styles.field}>
            <span className={styles.label}>O escribí tu pregunta</span>
            <textarea className={styles.input} rows={3} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ej.: tengo 13 jugadores, dos aros y 20 minutos para trabajar lanzamiento después de recepción." />
          </label>
          <label className={styles.subtle}>
            <input type="checkbox" checked={withPlayer} onChange={(e) => setWithPlayer(e.target.checked)} /> Incluir los datos de lanzamiento del jugador (anonimizados)
          </label>
          <p className={styles.subtle} style={{ margin: 0 }}>
            Condiciones que se envían: {conditions.players} jugador(es), {conditions.hoops} aro(s), {conditions.minutes} min (se cambian arriba).
          </p>
          <div className={styles.btnRow}>
            <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={ask} disabled={state.loading}>
              {state.loading ? "Consultando…" : "Consultar"}
            </button>
          </div>
          {state.error ? <Notice kind="error">{state.error}</Notice> : null}
          {state.data ? (
            <div className={styles.card} style={{ background: "transparent" }} aria-live="polite">
              <p className={r.tag} style={{ display: "inline-block" }}>Sugerencia del asistente</p>
              <Answer text={state.data.answer} />
              {state.data.truncated ? <p className={styles.subtle}>La respuesta se cortó por largo.</p> : null}
              {state.data.invalidRefs ? <p className={styles.subtle}>Se omitieron {state.data.invalidRefs} referencia(s) a ejercicios que no están en la Academia.</p> : null}
              {state.data.exercises?.length ? (
                <>
                  <h3 className={styles.cardTitle} style={{ fontSize: 15 }}>Ejercicios mencionados (de la Academia)</h3>
                  <ul className={r.why}>
                    {state.data.exercises.map((x) => (
                      <li key={x.key}>
                        {x.name}
                        {x.route ? (
                          <>
                            {" · "}
                            <a href={fichaHref(x)} target="_blank" rel="noreferrer">Ver ficha</a>
                          </>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <div className={styles.btnRow}>
                    <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={toBuilder}>
                      Abrir como borrador en el constructor
                    </button>
                  </div>
                </>
              ) : null}
              <p className={styles.subtle}>Es una sugerencia: no se cambió ningún entrenamiento ni objetivo. Revisala con tu criterio antes de usarla.</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
