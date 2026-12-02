"use client";

import { useState } from "react";
import { PROVENANCE, pctLabel } from "@/lib/shooting/model";
import { STATUS_LABEL, formatDate, labApi } from "./api";
import { Notice, StatusBadge, cx, playerNames } from "./parts";
import styles from "./lab.module.css";

/**
 * Inicio de Shooting Lab. Solo muestra datos reales del resumen liviano
 * (/api/shooting-lab/home): nunca abre una sesión ni el registrador por su cuenta.
 */
export default function Home({ home, playersById, canCreate, onStart, onGo, onOpenSession, onChanged }) {
  const summary = home.summary;
  const t = summary?.totals;
  const hasPlayers = home.players.length > 0;
  const pending = summary?.pending || [];

  return (
    <div className={styles.homeStack}>
      <section className={styles.hero} aria-labelledby="sl-hero-title">
        <CourtArt />
        <div className={styles.heroBody}>
          <p className={styles.eyebrow}>Shooting Lab</p>
          <h1 id="sl-hero-title" className={styles.heroTitle}>
            Cada lanzamiento cuenta.
          </h1>
          <p className={styles.heroText}>Registrá, analizá y desarrollá el lanzamiento de tus jugadores.</p>
          <div className={styles.heroActions}>
            <button type="button" className={cx(styles.btn, styles.btnPrimary, styles.btnLarge)} disabled={!canCreate} onClick={() => onStart(null)}>
              <PlusIcon /> Iniciar sesión de tiro
            </button>
            {summary?.has_history ? (
              <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnLarge)} onClick={() => onGo("analisis")}>
                Ver análisis
              </button>
            ) : null}
          </div>
          <p className={styles.heroStatus} role="status">
            <span className={cx(styles.dot, pending.length ? styles.dotLive : styles.dotIdle)} aria-hidden="true" />
            {pending.length
              ? pending.length === 1
                ? "Hay 1 sesión sin finalizar. Vos decidís si continuarla o cerrarla."
                : `Hay ${pending.length} sesiones sin finalizar. Vos decidís si continuarlas o cerrarlas.`
              : "No hay ninguna sesión en curso. Podés empezar una nueva cuando quieras."}
          </p>
        </div>
      </section>

      {pending.length ? (
        <section aria-labelledby="sl-pending-title" className={styles.pendingWrap}>
          <h2 id="sl-pending-title" className={styles.sectionLabel}>
            {pending.length === 1 ? "Tenés una sesión de tiro pendiente" : `Tenés ${pending.length} sesiones de tiro pendientes`}
          </h2>
          <ul className={styles.pendingList}>
            {pending.map((s) => (
              <PendingCard key={s.id} session={s} playersById={playersById} onOpen={onOpenSession} onChanged={onChanged} />
            ))}
          </ul>
        </section>
      ) : null}

      {!hasPlayers ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Primero, tus jugadores</p>
          <p className={styles.emptyText}>
            Shooting Lab registra cada lanzamiento a nombre del jugador que lo tomó. Creá o vinculá jugadores en Jugadores Lab y volvé para tu primera sesión.
          </p>
          <a className={cx(styles.btn, styles.btnPrimary)} href="/players">
            Ir a Jugadores Lab
          </a>
        </div>
      ) : null}

      {hasPlayers ? (
        <section aria-labelledby="sl-access-title">
          <h2 id="sl-access-title" className={styles.sectionLabel}>
            ¿Qué querés hacer?
          </h2>
          <ul className={styles.accessGrid}>
            <Access icon={<PersonIcon />} title="Sesión individual" text="Un jugador, tiro por tiro o por series." disabled={!canCreate} onClick={() => onStart({ mode: "individual" })} />
            <Access icon={<GroupIcon />} title="Sesión grupal" text="Varios jugadores, cada uno con sus propios resultados." disabled={!canCreate} onClick={() => onStart({ mode: "group" })} />
            <Access icon={<ChartIcon />} title="Análisis de lanzamiento" text="Mapa, efectividad por zona y comparación de períodos." onClick={() => onGo("analisis")} />
            <Access icon={<TrendIcon />} title="Evolución de jugadores" text="Cómo cambia el lanzamiento de cada jugador en el tiempo." onClick={() => onGo("analisis")} />
            <Access icon={<ListIcon />} title="Rutinas y desafíos" text="Tus rutinas de lanzamiento guardadas." onClick={() => onGo("rutinas")} />
            <Access icon={<ClockIcon />} title="Historial" text="Todas las sesiones registradas, con su procedencia." onClick={() => onGo("historial")} />
          </ul>
        </section>
      ) : null}

      {hasPlayers && summary ? <Activity summary={summary} totals={t} playersById={playersById} onOpenSession={onOpenSession} onGo={onGo} canCreate={canCreate} onStart={onStart} /> : null}
    </div>
  );
}

function Activity({ summary, totals: t, playersById, onOpenSession, onGo, canCreate, onStart }) {
  if (!summary.has_history) {
    return (
      <section className={styles.empty} aria-labelledby="sl-empty-title">
        <p id="sl-empty-title" className={styles.emptyTitle}>
          Todavía no registraste lanzamientos
        </p>
        <p className={styles.emptyText}>Cuando registres tu primera sesión, acá vas a ver la actividad reciente: sesiones, lanzamientos y jugadores evaluados.</p>
        {canCreate ? (
          <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={() => onStart(null)}>
            Registrar la primera sesión
          </button>
        ) : null}
      </section>
    );
  }
  const last = summary.last;
  return (
    <section aria-labelledby="sl-activity-title">
      <div className={styles.sectionRow}>
        <h2 id="sl-activity-title" className={styles.sectionLabel}>
          Actividad registrada
        </h2>
        <button type="button" className={styles.linkBtn} onClick={() => onGo("historial")}>
          Ver historial
        </button>
      </div>
      <dl className={styles.statStrip}>
        <Stat label="Última sesión finalizada" value={last ? formatDate(last.fecha) : "—"} sub={last ? last.nombre : "Ninguna todavía"} />
        <Stat
          label="Tiros de campo registrados"
          value={t.field_attempts ? t.field_attempts.toLocaleString("es-AR") : "Sin datos"}
          sub={t.field_attempts ? `${t.field_made.toLocaleString("es-AR")} convertidos · ${pctLabel(t.field_made, t.field_attempts)}` : "Sin tiros de campo"}
        />
        <Stat label="Jugadores con sesiones" value={String(t.players_with_sessions)} sub={`de ${Object.keys(playersById).length} en tu plantel`} />
        <Stat label="Sesiones" value={String(t.completed)} sub={t.completed === 1 ? "finalizada o histórica" : "finalizadas o históricas"} />
        {t.active_goals ? <Stat label="Objetivos activos" value={String(t.active_goals)} sub="de tus jugadores" /> : null}
      </dl>
      <p className={styles.fineprint}>
        Los totales del inicio son de tiros de campo (dobles y triples): los tiros libres se ven aparte en Análisis. Incluyen los registros históricos, que se conservan como fueron cargados.
        {summary.truncated ? " Se muestran las sesiones más recientes." : ""}
      </p>
      {summary.recent.length ? (
        <>
          <h3 className={styles.subLabel}>Registros anteriores</h3>
          <ul className={styles.recentList}>
            {summary.recent.map((s) => (
              <li key={s.id}>
                <button type="button" className={styles.recentItem} onClick={() => onOpenSession(s.id)}>
                  <span className={styles.recentMain}>
                    <span className={styles.recentName}>{s.nombre}</span>
                    <span className={styles.recentMeta}>
                      {formatDate(s.fecha)} · {playerNames(s.player_ids, playersById)}
                      {s.hidden_participants ? ` · +${s.hidden_participants} sin acceso` : ""}
                    </span>
                  </span>
                  <span className={styles.recentTags}>
                    {s.recording_mode === "entries" ? (
                      <span className={styles.badge}>{STATUS_LABEL[s.status] || s.status}</span>
                    ) : (
                      <span className={cx(styles.badge, styles.badgeLegacy)} title={PROVENANCE[s.provenance]?.label}>
                        {PROVENANCE[s.provenance]?.short || "Histórico"}
                      </span>
                    )}
                  </span>
                  <span className={styles.recentStat}>
                    {s.field.attempts ? (
                      <>
                        <strong>{pctLabel(s.field.made, s.field.attempts)}</strong>
                        <span>
                          {s.field.made}/{s.field.attempts} campo{s.provenance === "legacy_group" ? " del grupo" : ""}
                        </span>
                      </>
                    ) : (
                      <span>Sin tiros de campo</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

function PendingCard({ session: s, playersById, onOpen, onChanged }) {
  const [details, setDetails] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function finish() {
    setBusy(true);
    setError(null);
    try {
      await labApi.update(s.id, { action: "finish" });
      await onChanged();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  const opened = s.days_open ? (s.days_open === 1 ? "Abierta desde ayer" : `Abierta hace ${s.days_open} días`) : "De hoy";
  return (
    <li className={styles.pendingCard}>
      <div className={styles.pendingHead}>
        <div className={styles.pendingInfo}>
          <span className={styles.pendingName}>{s.nombre}</span>
          <span className={styles.recentMeta}>
            <StatusBadge status={s.status} /> {formatDate(s.fecha)} · {opened} · {s.player_ids.length === 1 ? "1 jugador" : `${s.player_ids.length} jugadores`}
          </span>
        </div>
        <div className={styles.btnRow}>
          {s.can_edit ? (
            <button type="button" className={cx(styles.btn, styles.btnPrimary)} onClick={() => onOpen(s.id)}>
              {s.status === "draft" ? "Comenzar" : s.status === "paused" ? "Retomar sesión" : "Continuar sesión"}
            </button>
          ) : null}
          <button type="button" className={cx(styles.btn, styles.btnGhost)} aria-expanded={details} onClick={() => setDetails((d) => !d)}>
            {details ? "Ocultar detalles" : "Ver detalles"}
          </button>
          {s.can_edit && !confirming ? (
            <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={() => setConfirming(true)}>
              Finalizar
            </button>
          ) : null}
        </div>
      </div>
      {details ? (
        <dl className={styles.pendingDetails}>
          <div>
            <dt>Estado</dt>
            <dd>
              {s.status === "draft"
                ? "Borrador: creada, todavía sin lanzamientos registrados."
                : s.status === "paused"
                  ? "Pausada: los registros están guardados; se puede reanudar o finalizar."
                  : "En curso: tiene registros y no se finalizó."}
            </dd>
          </div>
          <div>
            <dt>Participantes</dt>
            <dd>
              {playerNames(s.player_ids, playersById, 6)}
              {s.hidden_participants ? ` (+${s.hidden_participants} sin acceso)` : ""}
            </dd>
          </div>
          <div>
            <dt>Registrado hasta ahora</dt>
            <dd>{s.field.attempts ? `${s.field.made}/${s.field.attempts} tiros de campo (${pctLabel(s.field.made, s.field.attempts)})` : "Sin tiros de campo"}</dd>
          </div>
          {s.notes ? (
            <div>
              <dt>Notas</dt>
              <dd>{s.notes}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      {confirming ? (
        <div className={styles.confirmRow} role="group" aria-label="Confirmar finalización">
          <span>¿Finalizar «{s.nombre}»? Los registros se conservan y, si hace falta, se puede reanudar desde la sesión.</span>
          <div className={styles.btnRow}>
            <button type="button" className={cx(styles.btn, styles.btnPrimary, styles.btnSmall)} disabled={busy} onClick={finish}>
              {busy ? "Finalizando…" : "Sí, finalizar"}
            </button>
            <button type="button" className={cx(styles.btn, styles.btnGhost, styles.btnSmall)} disabled={busy} onClick={() => setConfirming(false)}>
              No
            </button>
          </div>
        </div>
      ) : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
    </li>
  );
}

function Access({ icon, title, text, onClick, disabled = false }) {
  return (
    <li>
      <button type="button" className={styles.accessTile} onClick={onClick} disabled={disabled}>
        <span className={styles.accessIcon}>{icon}</span>
        <span className={styles.accessText}>
          <span className={styles.accessTitle}>{title}</span>
          <span className={styles.accessSub}>{text}</span>
        </span>
        <span className={styles.accessArrow} aria-hidden="true">
          →
        </span>
      </button>
    </li>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statLabel}>{label}</dt>
      <dd className={styles.statValue}>{value}</dd>
      <dd className={styles.statSub}>{sub}</dd>
    </div>
  );
}

/**
 * Composición gráfica liviana: media cancha FIBA a escala (15 m de ancho,
 * aro a 1,575 m de la línea de fondo, triple a 6,75 m y 0,90 m de las bandas,
 * zona de 4,90 m, tiro libre a 5,80 m). Decorativa: no representa datos.
 */
function CourtArt() {
  // 1 unidad = 1 cm. Media cancha: 1500 × 1400.
  const rimY = 157.5;
  const r3 = 675;
  const side = 90;
  const xL = side;
  const xR = 1500 - side;
  const dx = 750 - xL; // 660
  const yJoin = rimY + Math.sqrt(r3 * r3 - dx * dx); // donde el arco toca las rectas
  return (
    <svg className={styles.heroArt} viewBox="-40 -40 1580 1180" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <rect x="0" y="0" width="1500" height="1400" />
        <path d={`M${xL} 0 V${yJoin.toFixed(1)} A${r3} ${r3} 0 0 0 ${xR} ${yJoin.toFixed(1)} V0`} className={styles.heroArc} />
        <rect x={750 - 245} y="0" width="490" height="580" />
        <circle cx="750" cy="580" r="180" />
        <path d="M570 580 A180 180 0 0 0 930 580" strokeDasharray="22 22" />
        <path d={`M${750 - 125} ${rimY} A125 125 0 0 0 ${750 + 125} ${rimY}`} />
        <line x1="660" y1="120" x2="840" y2="120" strokeWidth="9" />
        <circle cx="750" cy={rimY} r="23" className={styles.heroRim} />
        <path d="M570 1400 A180 180 0 0 1 930 1400" />
      </g>
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
const iconProps = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
function PersonIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </svg>
  );
}
function GroupIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="9" cy="8.5" r="3" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M3.5 19.5c.6-3.1 2.8-4.8 5.5-4.8s4.9 1.7 5.5 4.8M15 14.9c2.6-.4 4.8 1 5.5 4.1" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}
function TrendIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg {...iconProps}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="18" r="1" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}
