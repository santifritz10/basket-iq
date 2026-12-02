"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pctLabel, tagById, tagsForZone, toggleTag, validateEntryInput, zoneById } from "@/lib/shooting/model";
import { nextSeq } from "@/lib/shooting/offline-queue";
import { initialTagsFromConfig, participantProgress, zonesFor } from "@/lib/shooting/session-config";
import { newClientId, safeStorage } from "./api";
import { cx } from "./parts";
import styles from "./court.module.css";

const COLLECTIVE = "__collective__";
const stateKey = (sessionId) => `shootingLab.court.${sessionId}`;

function readState(sessionId) {
  try {
    const raw = safeStorage()?.getItem(stateKey(sessionId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function sumLine(entries) {
  return entries.reduce(
    (acc, e) => {
      acc.attempts += Number(e.attempts) || 0;
      acc.made += Math.min(Number(e.made) || 0, Number(e.attempts) || 0);
      return acc;
    },
    { attempts: 0, made: 0 }
  );
}

/** ¿El foco está en un campo de texto? Entonces los atajos no actúan. */
function typing(target) {
  const el = target instanceof Element ? target : null;
  if (!el) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}

/**
 * Modo cancha: pantalla completa de alto contraste para registrar durante el
 * entrenamiento. Tapa la barra lateral solo mientras está abierto (acción
 * explícita del entrenador) y se cierra con «Salir» o Escape.
 *
 * Flujo: jugador → zona → Convertido / Fallado → (sigue). Jugador, zona,
 * estación y características se mantienen hasta que el entrenador las cambie.
 */
export default function CourtMode({ session, recorder, playersById, features, onExit, onAction }) {
  const participants = session.player_ids;
  const config = session.config || {};
  const stations = config.stations || [];
  const saved = useMemo(() => readState(session.id), [session.id]);

  const [who, setWho] = useState(() => (saved?.who && (saved.who === COLLECTIVE || participants.includes(saved.who)) ? saved.who : participants[0] || COLLECTIVE));
  const [station, setStation] = useState(() => (saved?.station && stations.some((s) => s.key === saved.station) ? saved.station : stations[0]?.key || null));
  const stationObj = stations.find((s) => s.key === station) || null;
  const zoneChoices = zonesFor(config, stationObj);
  const [zone, setZone] = useState(() => (saved?.zone && zoneById(saved.zone) ? saved.zone : zoneChoices.length === 1 ? zoneChoices[0] : null));
  const [tags, setTags] = useState(() => (Array.isArray(saved?.tags) ? saved.tags : initialTagsFromConfig(config)));
  const [mode, setMode] = useState(saved?.mode === "series" ? "series" : "shot");
  const [series, setSeries] = useState({ attempts: stationObj?.target_attempts || config.target_attempts || 10, made: 0 });
  const [note, setNote] = useState(null);
  const [flash, setFlash] = useState(null);
  const [showGroup, setShowGroup] = useState(false);
  const [localPause, setLocalPause] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef(null);

  const paused = session.status === "paused" || localPause;

  // Se recuerda la selección en este dispositivo: una recarga vuelve al mismo punto.
  useEffect(() => {
    try {
      safeStorage()?.setItem(stateKey(session.id), JSON.stringify({ who, station, zone, tags, mode }));
    } catch {
      /* sin almacenamiento: igual funciona */
    }
  }, [session.id, who, station, zone, tags, mode]);

  // Al cambiar de estación, la zona sugerida pasa a ser la de la estación.
  const changeStation = useCallback(
    (key) => {
      setStation(key);
      const st = stations.find((s) => s.key === key);
      const choices = zonesFor(config, st);
      setZone((z) => (z && choices.includes(z) ? z : choices.length === 1 ? choices[0] : null));
      if (st?.target_attempts) setSeries((f) => ({ ...f, attempts: st.target_attempts }));
    },
    [stations, config]
  );

  const pickZone = useCallback((id) => {
    setZone(id);
    setTags((cur) => cur.filter((t) => tagsForZone(id).some((x) => x.id === t)));
    setNote(null);
  }, []);

  const progress = useMemo(() => participantProgress(recorder.live, participants, config), [recorder.live, participants, config]);
  const rowOf = (pid) => progress.rows.find((r) => r.player_id === pid);

  const mine = useMemo(
    () =>
      recorder.live.filter(
        (e) => (who === COLLECTIVE ? !e.player_id : e.player_id === who) && (!station || e.station_key === station)
      ),
    [recorder.live, who, station]
  );
  const line = sumLine(mine);
  const target = stationObj?.target_attempts ?? config.target_attempts ?? null;
  const lastFive = mine.filter((e) => e.entry_type === "shot").slice(-8);

  const baseEntry = useCallback(
    () => ({
      client_entry_id: newClientId(),
      session_id: session.id,
      scope: who === COLLECTIVE ? "collective" : "player",
      player_id: who === COLLECTIVE ? null : who,
      zone_id: zone,
      tags,
      x_m: null,
      y_m: null,
      recorded_at: new Date().toISOString(),
      ...(station ? { station_key: station } : {})
    }),
    [session.id, who, zone, tags, station]
  );

  const record = useCallback(
    (made) => {
      if (paused) return;
      if (!zone) {
        setNote("Elegí la zona del lanzamiento.");
        return;
      }
      const entry = { ...baseEntry(), entry_type: "shot", attempts: 1, made: made ? 1 : 0, seq: nextSeq(recorder.all) };
      const v = validateEntryInput(entry);
      if (!v.ok) {
        setNote(v.errors[0]);
        return;
      }
      setNote(null);
      recorder.add(entry);
      setFlash(made ? "made" : "miss");
      try {
        navigator.vibrate?.(made ? 18 : [10, 40, 10]);
      } catch {
        /* sin vibración */
      }
    },
    [paused, zone, baseEntry, recorder]
  );

  const addSeries = useCallback(() => {
    if (paused) return;
    if (!zone) {
      setNote("Elegí la zona de la serie.");
      return;
    }
    const entry = { ...baseEntry(), entry_type: "series", attempts: Number(series.attempts), made: Number(series.made), seq: null };
    const v = validateEntryInput(entry);
    if (!v.ok) {
      setNote(v.errors[0]);
      return;
    }
    setNote(null);
    recorder.add({ ...entry, attempts: v.value.attempts, made: v.value.made });
    setSeries((f) => ({ ...f, made: 0 }));
    setFlash("series");
  }, [paused, zone, baseEntry, series, recorder]);

  const undo = useCallback(async () => {
    const msg = await recorder.undo();
    setNote(msg);
  }, [recorder]);

  const cyclePlayer = useCallback(
    (dir) => {
      const list = [...participants, ...(session.hidden_participants ? [] : [COLLECTIVE])];
      const i = list.indexOf(who);
      setWho(list[(i + dir + list.length) % list.length]);
    },
    [participants, session.hidden_participants, who]
  );

  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => setFlash(null), 380);
    return () => clearTimeout(t);
  }, [flash]);

  // Atajos de teclado (computadora). No actúan mientras se escribe en un campo.
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || typing(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === "escape") return onExit();
      if (paused) return;
      if (mode === "shot" && (k === "c" || k === "arrowleft")) record(true);
      else if (mode === "shot" && (k === "f" || k === "arrowright")) record(false);
      else if (k === "z" || k === "backspace") undo();
      else if (k === "n" || k === "arrowdown") cyclePlayer(1);
      else if (k === "arrowup") cyclePlayer(-1);
      else if (/^[1-9]$/.test(k) && participants[Number(k) - 1]) setWho(participants[Number(k) - 1]);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, paused, record, undo, cyclePlayer, participants, onExit]);

  // Bloquea el desplazamiento de la página detrás del modo cancha.
  useEffect(() => {
    const targets = [document.documentElement, document.body, document.getElementById("content")].filter(Boolean);
    const prev = targets.map((el) => el.style.overflow);
    targets.forEach((el) => {
      el.style.overflow = "hidden";
    });
    rootRef.current?.focus();
    return () => targets.forEach((el, i) => {
      el.style.overflow = prev[i];
    });
  }, []);

  async function pause() {
    if (features?.registro === false) {
      setLocalPause(true);
      return;
    }
    setBusy(true);
    await onAction({ action: "pause" });
    setBusy(false);
  }
  async function resume() {
    if (localPause) {
      setLocalPause(false);
      return;
    }
    setBusy(true);
    await onAction({ action: "resume" });
    setBusy(false);
  }
  async function finish() {
    if (recorder.pending.length) {
      setNote(`Esperá a que se guarden los ${recorder.pending.length} registro(s) pendientes antes de finalizar.`);
      return;
    }
    setBusy(true);
    const ok = await onAction({ action: "finish" });
    setBusy(false);
    if (ok) onExit();
  }

  const whoName = who === COLLECTIVE ? "Grupo (sin atribuir)" : playersById[who]?.display_name || "Jugador";
  const level = recorder.status.level;

  return (
    <div ref={rootRef} className={cx(styles.court, flash && styles[`flash_${flash}`])} role="dialog" aria-modal="true" aria-label={`Modo cancha · ${session.nombre}`} tabIndex={-1}>
      <header className={styles.top}>
        <div className={styles.topInfo}>
          <span className={styles.topName}>{session.nombre}</span>
          <span className={cx(styles.save, styles[`save_${level}`])} aria-live="polite">
            <span className={styles.saveDot} aria-hidden="true" />
            {recorder.status.text}
          </span>
        </div>
        <div className={styles.topActions}>
          {participants.length > 1 || target ? (
            <button type="button" className={styles.topBtn} aria-expanded={showGroup} onClick={() => setShowGroup((v) => !v)}>
              Progreso{progress.incomplete.length ? ` · faltan ${progress.incomplete.length}` : ""}
            </button>
          ) : null}
          {paused ? null : (
            <button type="button" className={styles.topBtn} disabled={busy} onClick={pause}>
              Pausar
            </button>
          )}
          <button type="button" className={styles.topBtn} disabled={busy} onClick={finish}>
            Finalizar
          </button>
          <button type="button" className={cx(styles.topBtn, styles.topExit)} onClick={onExit} aria-label="Salir del modo cancha">
            Salir
          </button>
        </div>
      </header>

      {showGroup ? (
        <section className={styles.groupPanel} aria-label="Progreso del grupo">
          <ul className={styles.groupList}>
            {progress.rows.map((r) => (
              <li key={r.player_id}>
                <button type="button" className={cx(styles.groupRow, r.player_id === who && styles.groupRowActive)} onClick={() => { setWho(r.player_id); setShowGroup(false); }}>
                  <span className={styles.groupName}>{playersById[r.player_id]?.display_name || "Jugador"}</span>
                  {stations.length ? (
                    <span className={styles.groupStations}>
                      {stations.map((st) => {
                        const c = r.stations[st.key];
                        return (
                          <span key={st.key} className={cx(styles.stChip, c.done && styles.stDone)} title={st.name}>
                            {c.done ? "✓ " : ""}
                            {st.name.slice(0, 14)} {c.attempts}
                            {c.target ? `/${c.target}` : ""}
                          </span>
                        );
                      })}
                    </span>
                  ) : (
                    <span className={styles.groupStations}>
                      <span className={cx(styles.stChip, r.done && styles.stDone)}>
                        {r.done ? "✓ " : ""}
                        {r.total.attempts}
                        {r.target ? `/${r.target}` : ""} intentos
                      </span>
                    </span>
                  )}
                  <span className={styles.groupPct}>{r.total.attempts ? pctLabel(r.total.made, r.total.attempts) : "—"}</span>
                </button>
              </li>
            ))}
          </ul>
          {progress.incomplete.length ? (
            <p className={styles.hint}>Sin completar: {progress.incomplete.map((pid) => playersById[pid]?.display_name || "Jugador").join(", ")}.</p>
          ) : progress.rows.some((r) => r.done) ? (
            <p className={styles.hint}>Todos completaron el objetivo de intentos.</p>
          ) : null}
        </section>
      ) : null}

      <div className={styles.body}>
        <section className={styles.players} aria-label="Jugador activo">
          <div className={styles.scrollRow}>
            {participants.map((pid, i) => {
              const r = rowOf(pid);
              return (
                <button key={pid} type="button" className={cx(styles.player, who === pid && styles.playerActive, r?.done && styles.playerDone)} aria-pressed={who === pid} onClick={() => setWho(pid)}>
                  <span className={styles.playerKey} aria-hidden="true">{i < 9 ? i + 1 : ""}</span>
                  <span className={styles.playerName}>{playersById[pid]?.display_name || "Jugador"}</span>
                  <span className={styles.playerCount}>
                    {r?.done ? "✓ " : ""}
                    {r?.total.attempts || 0}
                  </span>
                </button>
              );
            })}
            {session.hidden_participants === 0 && participants.length > 1 ? (
              <button type="button" className={cx(styles.player, who === COLLECTIVE && styles.playerActive)} aria-pressed={who === COLLECTIVE} onClick={() => setWho(COLLECTIVE)} title="Cuando no se sabe quién tiró: cuenta solo en el total del grupo">
                <span className={styles.playerName}>Sin atribuir</span>
              </button>
            ) : null}
          </div>
        </section>

        {stations.length ? (
          <section aria-label="Estación">
            <div className={styles.scrollRow}>
              {stations.map((st) => (
                <button key={st.key} type="button" className={cx(styles.pill, station === st.key && styles.pillActive)} aria-pressed={station === st.key} onClick={() => changeStation(st.key)}>
                  {st.name}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section aria-label="Zona">
          <div className={styles.zoneGrid}>
            {zoneChoices.map((id) => {
              const z = zoneById(id);
              return (
                <button key={id} type="button" className={cx(styles.zoneBtn, zone === id && styles.zoneActive)} aria-pressed={zone === id} title={z.label} onClick={() => pickZone(id)}>
                  <span className={styles.zoneShort}>{z.short}</span>
                  <span className={styles.zoneLabel}>{z.label}</span>
                </button>
              );
            })}
          </div>
          <div className={styles.tagRow}>
            {(zone ? tagsForZone(zone) : tagsForZone("t3_front")).map((t) => (
              <button key={t.id} type="button" disabled={!zone} className={cx(styles.tag, tags.includes(t.id) && styles.tagActive)} aria-pressed={tags.includes(t.id)} onClick={() => setTags((cur) => toggleTag(cur, t.id))}>
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.scoreboard} aria-live="polite" aria-label="Marcador del jugador activo">
          <div className={styles.scoreWho}>
            <span className={styles.scoreName}>{whoName}</span>
            <span className={styles.scoreCtx}>
              {zone ? zoneById(zone).label : "Sin zona"}
              {stationObj ? ` · ${stationObj.name}` : ""}
              {tags.length ? ` · ${tags.map((t) => tagById(t)?.label).join(", ")}` : ""}
            </span>
          </div>
          <dl className={styles.scoreNums}>
            <div>
              <dt>Intentos</dt>
              <dd>{line.attempts}</dd>
            </div>
            <div>
              <dt>Convertidos</dt>
              <dd>{line.made}</dd>
            </div>
            <div>
              <dt>Efectividad</dt>
              <dd>{line.attempts ? pctLabel(line.made, line.attempts) : "—"}</dd>
            </div>
          </dl>
          {target ? (
            <div className={styles.progress}>
              <div className={styles.progressBar} role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(line.attempts, target)} aria-label="Objetivo de la serie">
                <span style={{ width: `${Math.min(100, (line.attempts / target) * 100)}%` }} />
              </div>
              <span className={styles.progressText}>
                {line.attempts >= target ? "✓ Objetivo cumplido" : `${line.attempts} de ${target} intentos`}
                {stationObj ? " en esta estación" : ""}
              </span>
            </div>
          ) : null}
          {lastFive.length ? (
            <ol className={styles.lastShots} aria-label="Últimos lanzamientos">
              {lastFive.map((e) => (
                <li key={e.client_entry_id} className={e.made ? styles.lastMade : styles.lastMiss} title={e.pending ? "Pendiente de guardar" : "Guardado"}>
                  {e.made ? "✓" : "✗"}
                </li>
              ))}
            </ol>
          ) : null}
        </section>

        {note ? (
          <p className={styles.note} role="alert">
            {note}
          </p>
        ) : null}
        {recorder.rejected.length ? (
          <p className={styles.note} role="alert">
            {recorder.rejected.length} registro(s) no se guardaron: {recorder.rejected[0].error}{" "}
            <button type="button" className={styles.linkBtn} onClick={() => recorder.setRejected([])}>
              Entendido
            </button>
          </p>
        ) : null}
      </div>

      <footer className={styles.actions}>
        <div className={styles.modeSwitch} role="radiogroup" aria-label="Forma de registro">
          <button type="button" role="radio" aria-checked={mode === "shot"} className={cx(styles.modeBtn, mode === "shot" && styles.modeActive)} onClick={() => setMode("shot")}>
            Tiro a tiro
          </button>
          <button type="button" role="radio" aria-checked={mode === "series"} className={cx(styles.modeBtn, mode === "series" && styles.modeActive)} onClick={() => setMode("series")}>
            Serie
          </button>
        </div>
        {mode === "shot" ? (
          <div className={styles.bigRow}>
            <button type="button" className={cx(styles.big, styles.bigMade)} disabled={!zone || paused} onClick={() => record(true)}>
              <span className={styles.bigIcon} aria-hidden="true">✓</span> Convertido
            </button>
            <button type="button" className={cx(styles.big, styles.bigMiss)} disabled={!zone || paused} onClick={() => record(false)}>
              <span className={styles.bigIcon} aria-hidden="true">✗</span> Fallado
            </button>
            <button type="button" className={cx(styles.big, styles.bigUndo)} disabled={!recorder.lastEntry || recorder.undoBusy || paused} onClick={undo} aria-label="Deshacer el último registro">
              <span className={styles.bigIcon} aria-hidden="true">↶</span>
              <span className={styles.undoText}>Deshacer</span>
            </button>
          </div>
        ) : (
          <div className={styles.seriesRow}>
            <Stepper label="Intentos" value={series.attempts} min={1} max={1000} onChange={(v) => setSeries((f) => ({ attempts: v, made: Math.min(f.made, v) }))} />
            <Stepper label="Convertidos" value={series.made} min={0} max={series.attempts} onChange={(v) => setSeries((f) => ({ ...f, made: v }))} />
            <button type="button" className={cx(styles.big, styles.bigSeries)} disabled={!zone || paused} onClick={addSeries}>
              Guardar serie · {series.made}/{series.attempts}
            </button>
            <button type="button" className={cx(styles.big, styles.bigUndo)} disabled={!recorder.lastEntry || recorder.undoBusy || paused} onClick={undo} aria-label="Deshacer el último registro">
              ↶
            </button>
          </div>
        )}
        <p className={styles.keys} aria-hidden="true">
          Teclado: C convertido · F fallado · Z deshacer · N siguiente jugador · 1–9 elegir jugador · Esc salir
        </p>
      </footer>

      {paused ? (
        <div className={styles.pauseLayer} role="alertdialog" aria-modal="true" aria-labelledby="court-paused">
          <p id="court-paused" className={styles.pauseTitle}>
            Sesión pausada
          </p>
          <p className={styles.pauseText}>
            {localPause
              ? "Pausa en este dispositivo (la base todavía no tiene el estado «pausada»: falta la migración 018)."
              : "Los registros quedan guardados. Podés retomarla cuando quieras, también desde el inicio de Shooting Lab."}
          </p>
          <div className={styles.pauseActions}>
            <button type="button" className={cx(styles.big, styles.bigMade)} disabled={busy} onClick={resume}>
              Reanudar
            </button>
            <button type="button" className={cx(styles.big, styles.bigUndo)} onClick={onExit}>
              Salir
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stepper({ label, value, min, max, onChange }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, Number.isFinite(v) ? v : min)));
  return (
    <div className={styles.stepper}>
      <span className={styles.stepperLabel}>{label}</span>
      <div className={styles.stepperRow}>
        <button type="button" className={styles.stepBtn} onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Restar ${label.toLowerCase()}`}>
          −
        </button>
        <input className={styles.stepInput} type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(e) => set(Math.floor(Number(e.target.value)))} aria-label={label} />
        <button type="button" className={styles.stepBtn} onClick={() => set(value + 1)} disabled={value >= max} aria-label={`Sumar ${label.toLowerCase()}`}>
          +
        </button>
      </div>
    </div>
  );
}
