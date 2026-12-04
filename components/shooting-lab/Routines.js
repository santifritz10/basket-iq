"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ROUTINE_TABS } from "@/lib/shooting/navigation";
import { zoneById } from "@/lib/shooting/model";
import { draftFromModel, routineSummary } from "@/lib/shooting/routines";
import { formatDate, labApi, newClientId } from "./api";
import { Notice, Segment, cx } from "./parts";
import RoutineBuilder, { LEVEL_OF } from "./RoutineBuilder";
import AddToTraining from "./AddToTraining";
import Challenges from "./Challenges";
import ShootingPlan from "./ShootingPlan";
import styles from "./lab.module.css";
import r from "./routines.module.css";

/**
 * Rutinas y desafíos (etapa 4). Las rutinas son las de training_routines (las mismas que ven
 * Jugadores Lab y Training Lab); los ejercicios salen de la Academia; los desafíos son objetivos
 * de Jugadores Lab. No hay bibliotecas ni sistemas paralelos.
 */
export default function Routines({ tab = "rutinas", onTab, players = [], editablePlayers = [], playerId, onPlayer, onStartRoutine }) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [catalog, setCatalog] = useState({ loading: true, list: [], error: null });
  const [builder, setBuilder] = useState(null); // { initial } | null
  const [addTo, setAddTo] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await labApi.routines();
      setState({ loading: false, data: d, error: null });
    } catch (e) {
      setState({ loading: false, data: null, error: e.message });
    }
  }, []);

  useEffect(() => {
    load();
    labApi
      .catalog()
      .then((c) => setCatalog({ loading: false, list: c.exercises || [], error: null }))
      .catch((e) => setCatalog({ loading: false, list: [], error: e.message }));
  }, [load]);

  const index = useMemo(() => Object.fromEntries(catalog.list.map((x) => [x.key, x])), [catalog.list]);
  const data = state.data;
  const routines = (data?.routines || []).filter((x) => (showArchived ? x.archived_at : !x.archived_at));
  const archivedCount = (data?.routines || []).filter((x) => x.archived_at).length;
  const detailsInstalled = data?.schema?.details !== false;
  const canStart = editablePlayers.length > 0;

  async function duplicate(routine) {
    setBusyId(routine.id);
    setActionError(null);
    try {
      const res = await labApi.duplicateRoutine(routine.id, { client_request_id: newClientId() });
      await load();
      setBuilder({ initial: res.routine });
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function archive(routine, archived) {
    setBusyId(routine.id);
    setActionError(null);
    try {
      await labApi.updateRoutine(routine.id, { archived });
      await load();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  if (builder) {
    return (
      <>
        <RoutineBuilder
          key={builder.initial?.id || builder.initial?.template_key || "nueva"}
          initial={builder.initial}
          catalog={catalog.list}
          detailsInstalled={detailsInstalled}
          onSaved={() => load()}
          onCancel={() => {
            setBuilder(null);
            onTab("rutinas");
          }}
          onStart={(routine) => onStartRoutine(routine)}
          onAddToTraining={(routine) => setAddTo(routine)}
        />
        {addTo ? <AddToTraining routine={addTo} trainings={data?.trainings || []} onClose={() => setAddTo(null)} /> : null}
      </>
    );
  }

  return (
    <div className={styles.homeStack}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.h1}>Rutinas y desafíos</h1>
          <p className={styles.lede}>Rutinas de lanzamiento con ejercicios de la Academia, desafíos individuales y un plan sugerido con los datos de cada jugador.</p>
        </div>
      </div>

      <div className={r.tabs}>
        <Segment options={ROUTINE_TABS} value={tab} onChange={onTab} label="Secciones de rutinas" />
        {tab === "rutinas" ? (
          <button type="button" className={cx(styles.btn, styles.btnPrimary)} disabled={catalog.loading} onClick={() => setBuilder({ initial: null })}>
            + Nueva rutina
          </button>
        ) : null}
      </div>

      {catalog.error ? <Notice kind="error">No se pudo leer el catálogo de la Academia: {catalog.error}</Notice> : null}
      {actionError ? <Notice kind="error">{actionError}</Notice> : null}

      {tab === "rutinas" || tab === "modelos" ? (
        <>
          {state.loading ? <div className={styles.skeleton} style={{ height: 140 }} aria-busy="true" /> : null}
          {state.error ? <Notice kind="error">{state.error}</Notice> : null}
          {data && data.schema?.plan === false ? <Notice kind="warn">Las rutinas necesitan la migración docs/sql/014-player-plan.sql en Supabase.</Notice> : null}
          {data && data.schema?.plan !== false && !detailsInstalled ? (
            <Notice kind="warn">Para guardar nivel, jugadores, aros y criterios de cada rutina falta la migración docs/sql/019-shooting-lab-rutinas.sql. Mientras tanto se guardan el nombre y los ejercicios.</Notice>
          ) : null}
        </>
      ) : null}

      {tab === "rutinas" && data ? (
        <>
          {routines.length ? (
            <ul className={r.cards}>
              {routines.map((rt) => (
                <RoutineCard
                  key={rt.id}
                  routine={rt}
                  index={index}
                  busy={busyId === rt.id}
                  canStart={canStart}
                  onEdit={() => setBuilder({ initial: rt })}
                  onDuplicate={() => duplicate(rt)}
                  onStart={() => onStartRoutine(rt)}
                  onAdd={() => setAddTo(rt)}
                  onArchive={(v) => archive(rt, v)}
                />
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>{showArchived ? "No hay rutinas archivadas" : "Todavía no tenés rutinas"}</p>
              {!showArchived ? (
                <p className={styles.emptyText}>
                  Creá una desde cero o partí de un{" "}
                  <button type="button" className={styles.linkBtn} onClick={() => onTab("modelos")}>
                    modelo
                  </button>
                  .
                </p>
              ) : null}
            </div>
          )}
          {archivedCount || showArchived ? (
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} style={{ justifySelf: "start" }} onClick={() => setShowArchived((v) => !v)}>
              {showArchived ? "Ver rutinas activas" : `Ver archivadas (${archivedCount})`}
            </button>
          ) : null}
        </>
      ) : null}

      {tab === "modelos" && data ? (
        <>
          <p className={r.rtext}>Diez rutinas de ejemplo armadas con ejercicios de la Academia. Son un punto de partida: el volumen se ajusta a la categoría, los jugadores y los aros que tengas.</p>
          <ul className={r.cards}>
            {data.models.map((m) => {
              const s = routineSummary(m, index, { players: m.players, hoops: m.hoops });
              return (
                <li key={m.key} className={r.rcard}>
                  <div className={r.rcardHead}>
                    <h3 className={r.rname}>{m.name}</h3>
                    <span className={cx(r.tag, r.tagAccent)}>{LEVEL_OF[m.level] || m.level}</span>
                  </div>
                  <p className={r.rtext}>{m.objective}</p>
                  <ul className={r.facts}>
                    <li>
                      <strong>{m.players}</strong> jugadores
                    </li>
                    <li>
                      <strong>{m.hoops}</strong> aro(s)
                    </li>
                    <li>
                      <strong>~{s.minutes}</strong> min
                    </li>
                    <li>
                      <strong>{s.attemptsPerPlayer}</strong> intentos por jugador
                    </li>
                  </ul>
                  <ol className={r.exList}>
                    {m.items.map((it) => (
                      <li key={it.exercise_key}>{index[it.exercise_key]?.name || it.title}</li>
                    ))}
                  </ol>
                  {m.missing?.length ? (
                    <Notice kind="warn">
                      {m.missing.map((x) => (
                        <div key={x}>{x}</div>
                      ))}
                    </Notice>
                  ) : null}
                  <div className={r.actions}>
                    <button type="button" className={cx(styles.btn, styles.btnSmall)} disabled={catalog.loading} onClick={() => setBuilder({ initial: draftFromModel(m) })}>
                      Usar como base
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={r.estimate}>Minutos e intentos son estimaciones a partir de las series y repeticiones; no son datos registrados.</p>
        </>
      ) : null}

      {tab === "desafios" ? (
        players.length ? <Challenges players={players} playerId={playerId} onPlayer={onPlayer} /> : <NoPlayersHint />
      ) : null}

      {tab === "plan" ? (
        players.length ? (
          <ShootingPlan
            players={players}
            playerId={playerId}
            onPlayer={onPlayer}
            catalog={catalog.list}
            onOpenBuilder={async (routine) => {
              await load();
              setBuilder({ initial: routine });
            }}
          />
        ) : (
          <NoPlayersHint />
        )
      ) : null}

      {addTo ? <AddToTraining routine={addTo} trainings={data?.trainings || []} onClose={() => setAddTo(null)} /> : null}
    </div>
  );
}

function NoPlayersHint() {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>No hay jugadores</p>
      <p className={styles.emptyText}>Los desafíos y el plan sugerido son por jugador. Cargá jugadores en Jugadores Lab.</p>
      <a className={cx(styles.btn, styles.btnGhost)} href="/players">
        Ir a Jugadores Lab
      </a>
    </div>
  );
}

function RoutineCard({ routine, index, busy, canStart, onEdit, onDuplicate, onStart, onAdd, onArchive }) {
  const s = routineSummary(routine, index);
  const items = Array.isArray(routine.items) ? routine.items : [];
  const zones = [...new Set(items.flatMap((it) => it.zone_ids || (it.zone_id ? [it.zone_id] : [])))].map((z) => zoneById(z)?.short).filter(Boolean);
  const d = routine.details || {};
  return (
    <li className={r.rcard}>
      <div className={r.rcardHead}>
        <h3 className={r.rname}>{routine.name}</h3>
        {d.level ? <span className={cx(r.tag, r.tagAccent)}>{LEVEL_OF[d.level] || d.level}</span> : null}
        {routine.module !== "shooting" ? <span className={r.tag}>Jugadores Lab</span> : null}
      </div>
      {d.objective || routine.description ? <p className={r.rtext}>{d.objective || routine.description}</p> : null}
      <ul className={r.facts}>
        <li>
          <strong>{items.length}</strong> {items.length === 1 ? "ejercicio" : "ejercicios"}
        </li>
        <li>
          <strong>~{s.minutes}</strong> min
        </li>
        {s.attemptsPerPlayer ? (
          <li>
            <strong>{s.attemptsPerPlayer}</strong> intentos por jugador
          </li>
        ) : null}
        {d.players ? (
          <li>
            <strong>{d.players}</strong> jugadores · <strong>{d.hoops ?? "?"}</strong> aro(s)
          </li>
        ) : null}
        {zones.length ? <li>Zonas: {zones.join(", ")}</li> : null}
      </ul>
      {s.missing.length ? <p className={r.issue}>{s.missing.length} ejercicio(s) ya no están en la Academia.</p> : null}
      <p className={r.estimate}>Actualizada el {formatDate(String(routine.updated_at || routine.created_at || "").slice(0, 10))}</p>
      <div className={r.actions}>
        {routine.archived_at ? (
          <button type="button" className={cx(styles.btn, styles.btnSmall)} disabled={busy} onClick={() => onArchive(false)}>
            Restaurar
          </button>
        ) : (
          <>
            <button type="button" className={cx(styles.btn, styles.btnSmall)} onClick={onEdit}>
              Editar
            </button>
            {canStart ? (
              <button type="button" className={cx(styles.btn, styles.btnSmall)} onClick={onStart}>
                Iniciar sesión
              </button>
            ) : null}
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} onClick={onAdd}>
              Añadir al entrenamiento
            </button>
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} disabled={busy} onClick={onDuplicate}>
              Duplicar
            </button>
            <a className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} href={`/shooting/informe?tipo=rutina&routine=${routine.id}`} target="_blank" rel="noreferrer">
              PDF
            </a>
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} disabled={busy} onClick={() => onArchive(true)}>
              Archivar
            </button>
          </>
        )}
      </div>
    </li>
  );
}
