"use client";

import { useEffect, useState } from "react";
import { zoneById } from "@/lib/shooting/model";
import { labApi } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";

/**
 * Rutinas: por ahora muestra las rutinas reales que el entrenador ya guardó
 * (tabla training_routines, las mismas que Training Lab puede agregar a un
 * entrenamiento). No crea una biblioteca paralela. La biblioteca, el
 * constructor y los desafíos de Shooting Lab son la etapa 4.
 */
export default function Routines() {
  const [state, setState] = useState({ loading: true, routines: [], error: null, installed: true });

  useEffect(() => {
    let alive = true;
    labApi
      .planning()
      .then((r) => {
        if (!alive) return;
        if (r?.ok === false) setState({ loading: false, routines: [], error: r.error || "No se pudieron leer las rutinas.", installed: true });
        else setState({ loading: false, routines: (r?.routines || []).filter((x) => !x.archived_at), error: null, installed: r?.schema?.plan !== false });
      })
      .catch(() => alive && setState({ loading: false, routines: [], error: "Sin conexión: las rutinas se leen del servidor.", installed: true }));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={styles.homeStack}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.h1}>Rutinas y desafíos</h1>
          <p className={styles.lede}>Tus rutinas de lanzamiento guardadas. Las mismas se pueden agregar a un entrenamiento desde Training Lab.</p>
        </div>
      </div>

      <Notice kind="info">
        <strong>En desarrollo.</strong> La biblioteca de rutinas con ejercicios de la Academia, el constructor visual y los desafíos llegan en una próxima etapa de Shooting Lab. Mientras tanto, las rutinas se crean en Jugadores Lab › Entrenamiento.
      </Notice>

      {state.loading ? <div className={styles.skeleton} style={{ height: 120 }} aria-busy="true" /> : null}
      {state.error ? <Notice kind="error">{state.error}</Notice> : null}
      {!state.loading && !state.error && !state.installed ? (
        <Notice kind="warn">Las rutinas necesitan la migración docs/sql/014-player-plan.sql en Supabase.</Notice>
      ) : null}

      {!state.loading && !state.error && state.installed && !state.routines.length ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Todavía no tenés rutinas guardadas</p>
          <p className={styles.emptyText}>Podés crear una, por ejemplo una rutina de lanzamiento por zonas, en Jugadores Lab › Entrenamiento.</p>
          <a className={cx(styles.btn, styles.btnGhost)} href="/players">
            Ir a Jugadores Lab
          </a>
        </div>
      ) : null}

      {state.routines.length ? (
        <ul className={styles.recentList}>
          {state.routines.map((r) => {
            const items = Array.isArray(r.items) ? r.items : [];
            const minutes = items.reduce((acc, it) => acc + (Number(it.minutes) || 0), 0);
            const attempts = items.reduce((acc, it) => acc + (Number(it.attempts) || 0), 0);
            const zones = [...new Set(items.map((it) => zoneById(it.zone_id)?.short).filter(Boolean))];
            return (
              <li key={r.id} className={styles.recentItem} style={{ cursor: "default" }}>
                <span className={styles.recentMain}>
                  <span className={styles.recentName}>{r.name}</span>
                  <span className={styles.recentMeta}>
                    {[r.focus, `${items.length} ${items.length === 1 ? "ejercicio" : "ejercicios"}`, minutes ? `${minutes} min estimados` : null, zones.length ? `Zonas: ${zones.join(", ")}` : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <span className={styles.recentStat}>{attempts ? <span>{attempts} lanzamientos previstos</span> : null}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
