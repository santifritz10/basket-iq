"use client";

import { useEffect, useMemo, useState } from "react";
import { GRANULARITY, METRICS, comparePlayers, evaluationSeries, evolutionSeries, tagBreakdown, trendSummary } from "@/lib/shooting/analysis";
import { pctLabel } from "@/lib/shooting/model";
import { GOAL_LABEL } from "@/lib/shooting/session-config";
import { formatDate, labApi } from "./api";
import { Notice, Segment, cx } from "./parts";
import TrendCharts from "./TrendCharts";
import styles from "./lab.module.css";

const fmtDelta = (d) => `${d > 0 ? "+" : ""}${d.toLocaleString("es-AR")} pts`;
const line = (l) => (l.attempts ? `${l.made}/${l.attempts} · ${pctLabel(l.made, l.attempts)}` : "—");

// ---------------------------------------------------------------------------
// Evolución
// ---------------------------------------------------------------------------

export function EvolutionCard({ used, minSample }) {
  const [metric, setMetric] = useState("fg");
  const [granularity, setGranularity] = useState("session");
  const points = useMemo(() => evolutionSeries(used, { metric, granularity }), [used, metric, granularity]);
  const trend = useMemo(() => trendSummary(points, minSample), [points, minSample]);
  const metricLabel = METRICS.find((m) => m.id === metric).label.toLowerCase();

  return (
    <section className={styles.card} aria-labelledby="lab-trend-title">
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle} id="lab-trend-title">Evolución</h2>
          <p className={styles.cardHint}>Efectividad y volumen de {metricLabel}, {GRANULARITY.find((g) => g.id === granularity).label.toLowerCase()}.</p>
        </div>
      </div>
      <div className={styles.btnRow} style={{ marginBottom: 10 }}>
        <Segment label="Métrica" options={METRICS} value={metric} onChange={setMetric} />
        <Segment label="Agrupar" options={GRANULARITY} value={granularity} onChange={setGranularity} />
      </div>
      <TrendCharts points={points} minSample={minSample} label={metricLabel} />
      <p className={styles.subtle} style={{ marginBottom: 0 }} role="status">
        {trend.kind === "few_points"
          ? "Hacen falta al menos dos puntos para hablar de tendencia."
          : trend.kind === "small_sample"
            ? `Tendencia: muestra insuficiente (cada mitad del período necesita ${minSample} intentos o más).`
            : trend.kind === "flat"
              ? "Tendencia: sin cambios entre la primera y la segunda mitad del período."
              : `Tendencia: ${fmtDelta(trend.delta)} en la segunda mitad del período (${line(trend.second)}) frente a la primera (${line(trend.first)}).`}
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Por característica
// ---------------------------------------------------------------------------

export function TagCard({ entries, minSample, legacyUsed }) {
  const groups = useMemo(() => tagBreakdown(entries, minSample), [entries, minSample]);
  return (
    <section className={styles.card} aria-labelledby="lab-tags-title">
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle} id="lab-tags-title">Por característica</h2>
          <p className={styles.cardHint}>Tiros de campo según cómo se lanzaron. Solo registros nuevos{legacyUsed ? ": el histórico no tiene esta información" : ""}.</p>
        </div>
      </div>
      {groups.length ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Característica</th>
                <th className={styles.num}>Aciertos</th>
                <th className={styles.num}>Intentos</th>
                <th className={styles.num}>%</th>
              </tr>
            </thead>
            {groups.map((g) => (
              <tbody key={g.id}>
                <tr className={styles.rowGroup}>
                  <td colSpan={4}>{g.label}</td>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.id} className={r.none ? styles.rowMuted : undefined}>
                    <td>{r.label}</td>
                    <td className={styles.num}>{r.attempts ? r.made : "—"}</td>
                    <td className={styles.num}>{r.attempts || "—"}</td>
                    <td className={styles.num}>
                      {r.attempts ? pctLabel(r.made, r.attempts) : "sin datos"}
                      {r.attempts && !r.enough ? "*" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      ) : (
        <p className={styles.subtle}>Todavía no hay tiros con características marcadas en este período.</p>
      )}
      <p className={styles.subtle} style={{ marginBottom: 0 }}>
        * Menos de {minSample} intentos: no alcanza para sacar conclusiones. Un tiro puede tener varias características, por eso los grupos no suman lo mismo.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Comparar jugadores
// ---------------------------------------------------------------------------

export function ComparePlayersCard({ data, playerId, playersById, range, filters, minSample }) {
  const others = data.players.filter((p) => p.id !== playerId);
  const [other, setOther] = useState("");
  const result = useMemo(
    () => (other && playerId ? comparePlayers({ sessions: data.sessions, entries: data.entries, playerA: playerId, playerB: other, range, ...filters, minSample }) : null),
    [data, playerId, other, range, filters, minSample]
  );
  const nameA = playersById[playerId]?.display_name || "Jugador";
  const nameB = playersById[other]?.display_name || "Jugador";

  return (
    <section className={styles.card} aria-labelledby="lab-cmp-title">
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle} id="lab-cmp-title">Comparar con otro jugador</h2>
          <p className={styles.cardHint}>Mismo período y filtros. Cada uno con sus propios registros.</p>
        </div>
        <select className={styles.select} value={other} onChange={(e) => setOther(e.target.value)} aria-label="Jugador para comparar">
          <option value="">Elegí un jugador</option>
          {others.map((p) => (
            <option key={p.id} value={p.id}>{p.display_name}</option>
          ))}
        </select>
      </div>
      {result ? (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Zona</th>
                  <th className={styles.num}>{nameA}</th>
                  <th className={styles.num}>{nameB}</th>
                  <th className={styles.num}>Diferencia</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Campo", result.totals.fg],
                  ["Dobles", result.totals.two],
                  ["Triples", result.totals.three],
                  ["Libres", result.totals.ft]
                ].map(([label, t]) => (
                  <tr key={label} className={styles.rowTotal}>
                    <td>{label}</td>
                    <td className={styles.num}>{line(t.a)}</td>
                    <td className={styles.num}>{line(t.b)}</td>
                    <td className={styles.num}>{t.delta == null ? <span className={styles.subtle}>muestra chica</span> : fmtDelta(t.delta)}</td>
                  </tr>
                ))}
                {result.zones
                  .filter((z) => z.a.attempts || z.b.attempts)
                  .map((z) => (
                    <tr key={z.zone.id}>
                      <td>{z.zone.label}</td>
                      <td className={styles.num}>{line(z.a)}</td>
                      <td className={styles.num}>{line(z.b)}</td>
                      <td className={styles.num}>
                        {z.deltaPct == null ? <span className={styles.subtle}>muestra chica</span> : fmtDelta(Math.round(z.deltaPct * 10) / 10)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p className={styles.subtle} style={{ marginBottom: 0 }}>
            Diferencia = {nameB} menos {nameA}, en puntos porcentuales. Solo se calcula cuando los dos tienen {minSample} intentos o más.
            {result.a.excluded.groupLegacy || result.b.excluded.groupLegacy ? " Las sesiones grupales históricas no cuentan para ninguno." : ""}
          </p>
        </>
      ) : (
        <p className={styles.subtle} style={{ marginBottom: 0 }}>{others.length ? "Elegí un jugador para ver la comparación." : "No hay otros jugadores para comparar."}</p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Evaluación
// ---------------------------------------------------------------------------

export function EvaluationCard({ data, playerId, player, minSample, canCreate, onOpenSession, onNewEvaluation }) {
  const rows = useMemo(() => evaluationSeries(data.sessions, data.entries, playerId, minSample), [data, playerId, minSample]);
  const hasFt = rows.some((r) => r.ft.attempts);
  const hasTwo = rows.some((r) => r.two.attempts);
  const [tech, setTech] = useState({ loading: true });

  useEffect(() => {
    let alive = true;
    setTech({ loading: true });
    labApi
      .technical(playerId)
      .then((r) => alive && setTech({ loading: false, ...r }))
      .catch((e) => alive && setTech({ loading: false, error: e.message }));
    return () => {
      alive = false;
    };
  }, [playerId]);

  const latest = tech.batches?.[tech.batches.length - 1];
  const prevBatch = tech.batches?.[tech.batches.length - 2];

  return (
    <section className={styles.card} aria-labelledby="lab-eval-title">
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle} id="lab-eval-title">Evaluación del lanzamiento</h2>
          <p className={styles.cardHint}>Mediciones con la modalidad «Evaluación» y evaluación técnica de Jugadores Lab.</p>
        </div>
        {canCreate ? (
          <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} onClick={onNewEvaluation}>
            + Nueva evaluación
          </button>
        ) : null}
      </div>

      <h3 className={styles.subTitle}>Mediciones</h3>
      {rows.length ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Fecha</th>
                <th className={styles.num}>Campo</th>
                {hasTwo ? <th className={styles.num}>Triples</th> : null}
                {hasFt ? <th className={styles.num}>Libres</th> : null}
                <th className={styles.num}>vs. anterior</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.session.id} className={styles.clickRow} onClick={() => onOpenSession(r.session.id)}>
                  <td>
                    {formatDate(r.session.fecha)}
                    <div className={styles.subtle} style={{ margin: 0 }}>
                      {r.session.nombre}
                      {r.session.config?.goal && r.session.config.goal !== "free" ? ` · ${GOAL_LABEL[r.session.config.goal]}` : ""}
                    </div>
                  </td>
                  <td className={styles.num}>{line(r.fg)}</td>
                  {hasTwo ? <td className={styles.num}>{line(r.three)}</td> : null}
                  {hasFt ? <td className={styles.num}>{line(r.ft)}</td> : null}
                  <td className={styles.num}>
                    {!r.comparison ? (
                      <span className={styles.subtle}>primera</span>
                    ) : !r.comparison.same ? (
                      <span className={styles.subtle}>otras condiciones</span>
                    ) : !r.comparison.enough ? (
                      <span className={styles.subtle}>muestra chica</span>
                    ) : (
                      fmtDelta(r.comparison.delta)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.subtle}>
          {player?.display_name || "Este jugador"} todavía no tiene mediciones. Una evaluación es una sesión con las mismas condiciones (zonas, tipo de tiro,
          oposición) que se repite cada tanto para comparar.
        </p>
      )}
      <p className={styles.subtle}>Solo se compara con la medición anterior si las condiciones son las mismas y las dos tienen {minSample} intentos de campo o más.</p>

      <div className={styles.divider} />
      <h3 className={styles.subTitle}>Evaluación técnica</h3>
      {tech.loading ? <div className={styles.skeleton} style={{ height: 60 }} aria-busy="true" /> : null}
      {tech.error ? <Notice kind="error">{tech.error}</Notice> : null}
      {!tech.loading && !tech.error && tech.installed === false ? (
        <p className={styles.subtle}>Las evaluaciones técnicas necesitan la migración 012 de Jugadores Lab.</p>
      ) : null}
      {!tech.loading && !tech.error && tech.installed !== false && !latest ? (
        <p className={styles.subtle}>Sin evaluaciones técnicas de lanzamiento. Se cargan en Jugadores Lab, en el perfil del jugador.</p>
      ) : null}
      {latest ? (
        <>
          <p className={styles.subtle} style={{ marginTop: 0 }}>
            Última: {formatDate(latest.assessed_on)}
            {prevBatch ? ` · anterior: ${formatDate(prevBatch.assessed_on)}` : ""} · {tech.batches.length} evaluación(es)
          </p>
          <ul className={styles.techList}>
            {latest.items.map((it) => {
              const before = prevBatch?.items.find((x) => x.key === it.key);
              return (
                <li key={it.key} className={styles.techItem}>
                  <div className={styles.techHead}>
                    <span>{it.label}</span>
                    <span className={styles.techValue}>
                      {it.value}/{it.scale_max}
                      {before && before.scale_max === it.scale_max && before.value !== it.value ? (
                        <span className={styles.subtle}> (antes {before.value})</span>
                      ) : null}
                    </span>
                  </div>
                  <div className={styles.techBar} aria-hidden="true">
                    <span style={{ width: `${(it.value / it.scale_max) * 100}%` }} />
                  </div>
                  {it.notes ? <p className={styles.subtle} style={{ margin: "4px 0 0" }}>{it.notes}</p> : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      <a className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} href={`/players?player=${encodeURIComponent(playerId)}&tab=fundamentals`}>
        {latest ? "Ver o cargar en Jugadores Lab" : "Cargar en Jugadores Lab"}
      </a>
    </section>
  );
}

