"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FIELD_ZONES, zoneById } from "@/lib/shooting/model";
import { OPPOSITION, SESSION_GOALS, SESSION_MODES, SHOT_TYPES, stationsFromRoutine, validateSessionConfig } from "@/lib/shooting/session-config";
import { labApi, newClientId, todayISO } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";

const STEPS = [
  { id: "mode", label: "Modalidad" },
  { id: "players", label: "Participantes" },
  { id: "goal", label: "Objetivo" },
  { id: "config", label: "Configuración" }
];

const ZONE_CHOICES = [...FIELD_ZONES.map((z) => z.id), "ft"];

function defaultName(fecha, mode) {
  const [, m, d] = fecha.split("-");
  const base = mode === "stations" ? "Estaciones de tiro" : mode === "evaluation" ? "Evaluación de tiro" : "Sesión de tiro";
  return `${base} ${Number(d)}/${Number(m)}`;
}

/**
 * Asistente para crear una sesión: modalidad → participantes → objetivo →
 * configuración (opcional). «Inicio rápido» crea la sesión en un paso.
 *
 * Una sola sesión por asistente: el client_request_id se genera una vez y el
 * servidor devuelve la misma sesión si el pedido se repite (doble toque, ida y
 * vuelta con el botón «atrás», reintento por mala señal).
 */
export default function SessionWizard({ players, preset, features, onCancel, onCreated }) {
  const registro = features?.registro !== false;
  const today = todayISO();
  const allowed = useMemo(() => new Set(players.map((p) => p.id)), [players]);
  const requestId = useRef(newClientId());

  const [step, setStep] = useState(preset?.mode ? 1 : 0);
  const [mode, setMode] = useState(preset?.mode || "individual");
  const [selected, setSelected] = useState(() => (preset?.player_ids || []).filter((id) => allowed.has(id)));
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("");
  const [nombre, setNombre] = useState(() => (preset?.routine?.name ? `${preset.routine.name} ${defaultName(today, "routine").split(" ").pop()}`.slice(0, 120) : ""));
  const [fecha, setFecha] = useState(today);
  const [notes, setNotes] = useState(preset?.notes || "");
  const [config, setConfig] = useState(() => {
    // Desde Rutinas › «Iniciar sesión»: la rutina ya viene elegida (con sus estaciones).
    if (preset?.routine?.id) {
      const stations = stationsFromRoutine(preset.routine);
      return { goal: "routine", routine_ref: { id: preset.routine.id, name: preset.routine.name }, ...(stations.length ? { stations } : {}) };
    }
    return { goal: preset?.mode === "evaluation" ? "technical" : "free" };
  });
  const [routines, setRoutines] = useState({ loading: false, list: [], error: null, loaded: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const single = mode === "individual" || mode === "evaluation";
  const name = nombre || defaultName(fecha, mode);

  // Agrupación por categoría o equipo para elegir rápido a todo un grupo.
  const groups = useMemo(() => {
    const map = new Map();
    players.forEach((p) => {
      [p.category, p.team].filter(Boolean).forEach((g) => {
        if (!map.has(g)) map.set(g, []);
        map.get(g).push(p.id);
      });
    });
    return [...map.entries()].filter(([, ids]) => ids.length > 1).sort((a, b) => a[0].localeCompare(b[0]));
  }, [players]);

  const visible = players.filter((p) => {
    if (group && p.category !== group && p.team !== group) return false;
    return !filter || String(p.display_name).toLowerCase().includes(filter.toLowerCase());
  });

  // Las rutinas se leen solo si se eligen (no hay una biblioteca paralela).
  useEffect(() => {
    if (mode !== "routine" || routines.loaded || routines.loading) return;
    setRoutines((r) => ({ ...r, loading: true }));
    labApi
      .planning()
      .then((r) =>
        setRoutines({
          loading: false,
          loaded: true,
          error: r?.ok === false ? r.error || "No se pudieron leer las rutinas." : null,
          list: (r?.routines || []).filter((x) => !x.archived_at)
        })
      )
      .catch(() => setRoutines({ loading: false, loaded: true, error: "Sin conexión: las rutinas se leen del servidor.", list: [] }));
  }, [mode, routines.loaded, routines.loading]);

  function pickMode(id) {
    setMode(id);
    if ((id === "individual" || id === "evaluation") && selected.length > 1) setSelected(selected.slice(0, 1));
    setConfig((c) => {
      const next = { ...c };
      if (id === "evaluation" && next.goal === "free") next.goal = "technical";
      if (id === "routine") next.goal = "routine";
      if (id !== "routine") delete next.routine_ref;
      if (id === "stations" && !next.stations?.length) next.stations = [{ name: "Estación 1" }, { name: "Estación 2" }];
      if (id !== "stations" && id !== "routine") delete next.stations;
      return next;
    });
  }

  function toggle(id) {
    setSelected((cur) => (single ? (cur.includes(id) ? [] : [id]) : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  function selectGroup(ids) {
    setSelected((cur) => [...new Set([...cur, ...ids.filter((id) => allowed.has(id))])]);
  }

  function pickRoutine(r) {
    const stations = stationsFromRoutine(r);
    setConfig((c) => ({ ...c, goal: "routine", routine_ref: { id: r.id, name: r.name }, ...(stations.length ? { stations } : {}) }));
    if (!nombre) setNombre(`${r.name} ${defaultName(fecha, mode).split(" ").pop()}`);
  }

  const set = (patch) => setConfig((c) => ({ ...c, ...patch }));
  const setStation = (i, patch) => setConfig((c) => ({ ...c, stations: c.stations.map((st, j) => (j === i ? { ...st, ...patch } : st)) }));

  function stepError(i) {
    if (i >= 1 && !selected.length) return single ? "Elegí al jugador." : "Elegí al menos un jugador.";
    if (i >= 1 && single && selected.length > 1) return "Esta modalidad es para un solo jugador.";
    if (i >= 2 && mode === "routine" && !config.routine_ref) return "Elegí una rutina.";
    if (i >= 3) {
      const v = validateSessionConfig(config);
      if (!v.ok) return v.errors[0];
    }
    return null;
  }

  function next() {
    const err = stepError(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function submit({ court, draft = false }) {
    const err = stepError(Math.max(step, 1)) || stepError(3);
    if (err) {
      setError(err);
      if (!selected.length) setStep(1);
      return;
    }
    setBusy(true);
    setError(null);
    const v = validateSessionConfig(config);
    const body = {
      nombre: name,
      fecha,
      player_ids: selected,
      notes,
      status: draft ? "draft" : "in_progress",
      ...(registro ? { session_mode: mode, config: v.value, client_request_id: requestId.current } : {})
    };
    try {
      const res = await labApi.create(body);
      await onCreated(res.session, { court: Boolean(court) && !draft });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  const playersStep = (
    <>
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle}>
            {single ? "Jugador" : "Participantes"} ({selected.length})
          </h2>
          <p className={styles.cardHint}>
            {single ? "Un solo jugador." : "Cada participante conserva sus propios resultados."} Solo aparecen los jugadores que podés editar.
          </p>
        </div>
        {players.length > 8 ? (
          <input className={styles.input} style={{ maxWidth: 220 }} placeholder="Buscar jugador" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Buscar jugador" />
        ) : null}
      </div>
      {groups.length ? (
        <div className={styles.chipsWrap} style={{ marginBottom: 10 }} aria-label="Filtrar por categoría o equipo">
          <button type="button" className={cx(styles.chip, !group && styles.chipActive)} aria-pressed={!group} onClick={() => setGroup("")}>
            Todos
          </button>
          {groups.map(([g, ids]) => (
            <button key={g} type="button" className={cx(styles.chip, group === g && styles.chipActive)} aria-pressed={group === g} onClick={() => setGroup(g)}>
              {g}
              <span className={styles.chipCount}>{ids.length}</span>
            </button>
          ))}
        </div>
      ) : null}
      <div className={styles.chipsWrap}>
        {visible.map((p) => (
          <button key={p.id} type="button" className={cx(styles.chip, selected.includes(p.id) && styles.chipActive)} aria-pressed={selected.includes(p.id)} onClick={() => toggle(p.id)}>
            {p.display_name}
            {p.category ? <span className={styles.chipCount}>{p.category}</span> : null}
          </button>
        ))}
      </div>
      {!single && group ? (
        <button type="button" className={cx(styles.btn, styles.btnSmall, styles.btnGhost)} style={{ marginTop: 10 }} onClick={() => selectGroup(visible.map((p) => p.id))}>
          Agregar a todos los de «{group}»
        </button>
      ) : null}
      <p className={styles.subtle}>Los participantes tienen que estar cargados en Jugadores Lab: por ahora no se pueden sumar invitados temporales a una sesión.</p>
    </>
  );

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.h1}>Nueva sesión de tiro</h1>
          <p className={styles.lede}>Configurá lo necesario y empezá a registrar. Todo lo que no completes queda como «registro libre».</p>
        </div>
      </div>

      {!registro ? (
        <Notice kind="warn">
          Falta la migración <code>docs/sql/018-shooting-lab-registro.sql</code> en Supabase: la sesión se crea igual, pero sin guardar modalidad, objetivo ni
          estaciones, y sin poder pausarla.
        </Notice>
      ) : null}

      <section className={styles.card} style={{ maxWidth: 860 }}>
        <ol className={styles.wizSteps} aria-label="Pasos">
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                className={cx(styles.wizStep, i === step && styles.wizStepActive, i < step && styles.wizStepDone)}
                aria-current={i === step ? "step" : undefined}
                onClick={() => {
                  const err = i > step ? stepError(i - 1) : null;
                  setError(err);
                  if (!err) setStep(i);
                }}
              >
                <span className={styles.stepNum}>{i < step ? "✓" : i + 1}</span>
                {s.label}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 ? (
          <div className={styles.wizModes} role="radiogroup" aria-label="Modalidad">
            {SESSION_MODES.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={cx(styles.wizMode, mode === m.id && styles.wizModeActive)} onClick={() => pickMode(m.id)}>
                <strong>{m.label}</strong>
                <span>{m.text}</span>
              </button>
            ))}
          </div>
        ) : null}

        {step === 1 ? playersStep : null}

        {step === 2 ? (
          <>
            {mode === "routine" ? (
              <>
                <h2 className={styles.cardTitle}>Rutina</h2>
                {routines.loading ? <div className={styles.skeleton} style={{ height: 80 }} aria-busy="true" /> : null}
                {routines.error ? <Notice kind="error">{routines.error}</Notice> : null}
                {routines.loaded && !routines.error && !routines.list.length ? (
                  <Notice kind="info">Todavía no tenés rutinas guardadas. Se crean en Jugadores Lab › Entrenamiento; mientras tanto elegí otra modalidad.</Notice>
                ) : null}
                <div className={styles.wizModes}>
                  {routines.list.map((r) => (
                    <button key={r.id} type="button" role="radio" aria-checked={config.routine_ref?.id === r.id} className={cx(styles.wizMode, config.routine_ref?.id === r.id && styles.wizModeActive)} onClick={() => pickRoutine(r)}>
                      <strong>{r.name}</strong>
                      <span>
                        {(r.items || []).length} ejercicio(s)
                        {(r.items || []).some((it) => it.zone_id) ? ` · ${[...new Set(r.items.filter((it) => it.zone_id).map((it) => zoneById(it.zone_id)?.short))].join(", ")}` : ""}
                      </span>
                    </button>
                  ))}
                </div>
                <div className={styles.divider} />
              </>
            ) : null}
            <h2 className={styles.cardTitle}>Objetivo</h2>
            <div className={styles.chipsWrap} role="radiogroup" aria-label="Objetivo de la sesión">
              {SESSION_GOALS.map((g) => (
                <button key={g.id} type="button" role="radio" aria-checked={config.goal === g.id} className={cx(styles.chip, config.goal === g.id && styles.chipActive)} onClick={() => set({ goal: g.id })}>
                  {g.label}
                </button>
              ))}
            </div>
            <div className={styles.formGrid} style={{ marginTop: 14 }}>
              <label className={styles.field}>
                <span className={styles.label}>Intentos objetivo por jugador (opcional)</span>
                <input className={styles.input} type="number" inputMode="numeric" min={1} max={1000} value={config.target_attempts ?? ""} onChange={(e) => set({ target_attempts: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Duración estimada en minutos (opcional)</span>
                <input className={styles.input} type="number" inputMode="numeric" min={1} max={300} value={config.duration_min ?? ""} onChange={(e) => set({ duration_min: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <div className={styles.formGrid}>
              <label className={styles.field}>
                <span className={styles.label}>Nombre</span>
                <input className={styles.input} value={nombre} placeholder={defaultName(fecha, mode)} maxLength={120} onChange={(e) => setNombre(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Fecha</span>
                <input className={styles.input} type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Tipo de lanzamiento</span>
                <select className={styles.select} value={config.shot_type || ""} onChange={(e) => set({ shot_type: e.target.value || undefined })}>
                  {SHOT_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Oposición</span>
                <select className={styles.select} value={config.opposition || ""} onChange={(e) => set({ opposition: e.target.value || undefined })}>
                  {OPPOSITION.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Aros disponibles</span>
                <input className={styles.input} type="number" inputMode="numeric" min={1} max={12} value={config.hoops ?? ""} onChange={(e) => set({ hoops: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Material</span>
                <input className={styles.input} maxLength={200} value={config.material || ""} placeholder="Pelotas, conos, máquina…" onChange={(e) => set({ material: e.target.value })} />
              </label>
            </div>

            {mode !== "stations" ? (
              <>
                <div className={styles.divider} />
                <p className={styles.stepLabel}>Zonas a trabajar (opcional: el modo cancha muestra solo estas)</p>
                <ZonePicker value={config.zones || []} onChange={(zones) => set({ zones })} />
              </>
            ) : null}

            {mode === "stations" || config.stations?.length ? (
              <>
                <div className={styles.divider} />
                <div className={styles.cardHead}>
                  <h2 className={styles.cardTitle}>Estaciones</h2>
                  {registro ? (
                    <button type="button" className={cx(styles.btn, styles.btnSmall, styles.btnGhost)} disabled={(config.stations || []).length >= 8} onClick={() => set({ stations: [...(config.stations || []), { name: `Estación ${(config.stations || []).length + 1}` }] })}>
                      + Estación
                    </button>
                  ) : null}
                </div>
                {!registro ? <Notice kind="warn">Las estaciones necesitan la migración 018.</Notice> : null}
                {(config.stations || []).map((st, i) => (
                  <div key={i} className={styles.wizStation}>
                    <div className={styles.formGrid}>
                      <label className={styles.field}>
                        <span className={styles.label}>Nombre de la estación {i + 1}</span>
                        <input className={styles.input} maxLength={60} value={st.name || ""} disabled={!registro} onChange={(e) => setStation(i, { name: e.target.value })} />
                      </label>
                      <label className={styles.field}>
                        <span className={styles.label}>Intentos por jugador</span>
                        <input className={styles.input} type="number" inputMode="numeric" min={1} max={1000} disabled={!registro} value={st.target_attempts ?? ""} onChange={(e) => setStation(i, { target_attempts: e.target.value === "" ? undefined : Number(e.target.value) })} />
                      </label>
                    </div>
                    <ZonePicker value={st.zones || []} disabled={!registro} onChange={(zones) => setStation(i, { zones })} />
                    <button type="button" className={cx(styles.btn, styles.btnSmall, styles.btnGhost)} disabled={!registro} onClick={() => set({ stations: config.stations.filter((_, j) => j !== i) })}>
                      Quitar estación
                    </button>
                  </div>
                ))}
              </>
            ) : null}

            <div className={styles.divider} />
            <label className={styles.field}>
              <span className={styles.label}>Notas (opcional)</span>
              <textarea className={styles.textarea} rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Consignas, ejercicio, observaciones…" />
            </label>
          </>
        ) : null}

        {error ? <Notice kind="error">{error}</Notice> : null}

        <div className={styles.btnRow} style={{ marginTop: 16 }}>
          {step > 0 ? (
            <button type="button" className={cx(styles.btn, styles.btnGhost)} disabled={busy} onClick={() => { setError(null); setStep(step - 1); }}>
              ← Atrás
            </button>
          ) : null}
          {step < STEPS.length - 1 ? (
            <button type="button" className={cx(styles.btn, styles.btnPrimary)} disabled={busy} onClick={next}>
              Siguiente
            </button>
          ) : null}
          {step >= 1 ? (
            <button type="button" className={cx(styles.btn, step === STEPS.length - 1 ? styles.btnPrimary : styles.btnGhost)} disabled={busy} onClick={() => submit({ court: true })}>
              {busy ? "Creando…" : step < STEPS.length - 1 ? "Inicio rápido: abrir modo cancha" : "Crear y abrir modo cancha"}
            </button>
          ) : null}
          {step >= 1 ? (
            <button type="button" className={cx(styles.btn, styles.btnGhost)} disabled={busy} onClick={() => submit({ court: false })}>
              Crear y registrar acá
            </button>
          ) : null}
          {step >= 1 ? (
            <button type="button" className={cx(styles.btn, styles.btnGhost)} disabled={busy} onClick={() => submit({ draft: true })}>
              Guardar como borrador
            </button>
          ) : null}
          <button type="button" className={cx(styles.btn, styles.btnGhost)} disabled={busy} onClick={onCancel}>
            Cancelar
          </button>
        </div>
        <p className={styles.subtle}>
          {name} · {selected.length} jugador(es)
        </p>
      </section>
    </>
  );
}

function ZonePicker({ value, onChange, disabled }) {
  return (
    <div className={styles.chipsWrap}>
      {ZONE_CHOICES.map((id) => (
        <button key={id} type="button" disabled={disabled} className={cx(styles.chip, value.includes(id) && styles.chipActive)} aria-pressed={value.includes(id)} onClick={() => onChange(value.includes(id) ? value.filter((z) => z !== id) : [...value, id])}>
          {zoneById(id)?.short || id}
        </button>
      ))}
    </div>
  );
}
