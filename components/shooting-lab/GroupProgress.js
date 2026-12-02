"use client";

import { useMemo } from "react";
import { pctLabel } from "@/lib/shooting/model";
import { participantProgress } from "@/lib/shooting/session-config";
import { cx } from "./parts";
import styles from "./lab.module.css";

/**
 * Progreso de cada participante frente al objetivo de intentos (total o por
 * estación). Solo usa registros reales de cada jugador: los tiros «sin
 * atribuir» nunca se reparten entre los jugadores.
 */
export default function GroupProgress({ entries, participants, config, playersById, onPick }) {
  const stations = config?.stations || [];
  const progress = useMemo(() => participantProgress(entries, participants, config || {}), [entries, participants, config]);
  const hasTargets = stations.some((st) => (st.target_attempts ?? config?.target_attempts) != null) || (!stations.length && config?.target_attempts);
  if (!stations.length && !hasTargets) return null;
  const name = (pid) => playersById[pid]?.display_name || "Jugador";

  return (
    <section className={styles.card} aria-labelledby="group-progress-title" style={{ marginBottom: 16 }}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle} id="group-progress-title">
          Progreso {stations.length ? "por estación" : "del objetivo"}
        </h2>
        {hasTargets ? (
          <span className={cx(styles.subtle)} role="status">
            {progress.incomplete.length ? `Faltan completar: ${progress.incomplete.length}` : "Todos completaron"}
          </span>
        ) : null}
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Jugador</th>
              {stations.map((st) => (
                <th key={st.key} className={styles.num}>
                  {st.name}
                </th>
              ))}
              <th className={styles.num}>Total</th>
              <th className={styles.num}>%</th>
            </tr>
          </thead>
          <tbody>
            {progress.rows.map((r) => (
              <tr key={r.player_id} className={onPick ? styles.clickRow : undefined} onClick={onPick ? () => onPick(r.player_id) : undefined}>
                <td>
                  {r.done ? "✓ " : r.done === false ? "○ " : ""}
                  {name(r.player_id)}
                </td>
                {stations.map((st) => {
                  const c = r.stations[st.key];
                  return (
                    <td key={st.key} className={styles.num} style={c.done ? { color: "var(--l-made)" } : undefined}>
                      {c.attempts ? `${c.made}/${c.attempts}` : "—"}
                      {c.target ? <span className={styles.subtle}> · obj. {c.target}</span> : null}
                    </td>
                  );
                })}
                <td className={styles.num}>
                  {r.total.attempts ? `${r.total.made}/${r.total.attempts}` : "—"}
                  {r.target ? <span className={styles.subtle}> · obj. {r.target}</span> : null}
                </td>
                <td className={styles.num}>{r.total.attempts ? pctLabel(r.total.made, r.total.attempts) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {progress.incomplete.length ? (
        <p className={styles.subtle}>Sin completar: {progress.incomplete.map(name).join(", ")}.</p>
      ) : null}
      <p className={styles.subtle}>Cada jugador suma solo sus propios registros; los tiros «sin atribuir» cuentan únicamente en el total del grupo.</p>
    </section>
  );
}
