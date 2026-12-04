"use client";

import { useMemo, useState } from "react";
import { filterHistory, historyCsv, historyRow } from "@/lib/shooting/history";
import { SESSION_MODES } from "@/lib/shooting/session-config";
import { STATUS_LABEL, todayISO } from "./api";
import { SessionItem, cx, groupEntriesBySession } from "./parts";
import styles from "./lab.module.css";

const STATUS_FILTERS = [
  { id: "active", label: "Todas (sin archivadas)" },
  { id: "draft", label: STATUS_LABEL.draft },
  { id: "in_progress", label: STATUS_LABEL.in_progress },
  { id: "paused", label: STATUS_LABEL.paused },
  { id: "completed", label: STATUS_LABEL.completed },
  { id: "cancelled", label: "Canceladas" },
  { id: "archived", label: "Archivadas" },
  { id: "all", label: "Todas (incluye archivadas)" }
];

const SOURCE_FILTERS = [
  { id: "all", label: "Toda procedencia" },
  { id: "entries", label: "Registros individuales" },
  { id: "legacy", label: "Histórico" }
];

function rowDetails(row) {
  const d = [row.modeLabel];
  if (row.durationMin) d.push(`${row.durationMin} min`);
  if (row.routine) d.push(`Rutina: ${row.routine}`);
  if (row.goal) d.push(`Objetivo: ${row.goal}`);
  d.push(`${row.attempts} intentos · ${row.made} convertidos`);
  return d;
}

function download(name, content) {
  try {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export default function History({ data, playersById, onOpenSession }) {
  const [f, setF] = useState({ q: "", status: "active", source: "all", player: "", mode: "", from: "", to: "" });
  const [msg, setMsg] = useState("");
  const entriesBySession = useMemo(() => groupEntriesBySession(data.entries), [data.entries]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const list = useMemo(() => filterHistory(data.sessions, f, playersById), [data.sessions, f, playersById]);
  const rows = useMemo(() => list.map((s) => historyRow(s, entriesBySession[s.id], playersById)), [list, entriesBySession, playersById]);
  const filtered = Object.entries(f).some(([k, v]) => (k === "status" ? v !== "active" : k === "source" ? v !== "all" : !!v));

  function exportCsv() {
    const ok = download(`historial-lanzamiento-${todayISO()}.csv`, historyCsv(rows));
    setMsg(ok ? `Se exportaron ${rows.length} sesión(es) con los filtros actuales.` : "No se pudo generar el archivo en este navegador.");
  }

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.h1}>Historial</h1>
          <p className={styles.lede}>
            Las sesiones anteriores a Shooting Lab se muestran como «Histórico». Las grupales históricas no tienen datos por jugador y se conservan tal como se cargaron. Las sesiones en curso siguen en Inicio.
          </p>
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Filtros del historial">
        <input className={styles.input} style={{ maxWidth: 260 }} placeholder="Buscar sesión, rutina o jugador" value={f.q} onChange={set("q")} aria-label="Buscar" />
        <select className={styles.select} value={f.status} onChange={set("status")} aria-label="Estado">
          {STATUS_FILTERS.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
        <select className={styles.select} value={f.mode} onChange={set("mode")} aria-label="Modalidad">
          <option value="">Toda modalidad</option>
          {SESSION_MODES.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
        <select className={styles.select} value={f.source} onChange={set("source")} aria-label="Procedencia">
          {SOURCE_FILTERS.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
        <select className={styles.select} value={f.player} onChange={set("player")} aria-label="Jugador">
          <option value="">Todos los jugadores</option>
          {data.players.map((p) => (
            <option key={p.id} value={p.id}>{p.display_name}</option>
          ))}
        </select>
        <label className={styles.subtle}>
          Desde <input className={styles.input} style={{ width: 150 }} type="date" value={f.from} onChange={set("from")} aria-label="Desde" />
        </label>
        <label className={styles.subtle}>
          Hasta <input className={styles.input} style={{ width: 150 }} type="date" value={f.to} onChange={set("to")} aria-label="Hasta" />
        </label>
      </div>
      <div className={styles.btnRow} style={{ alignItems: "center" }}>
        <p className={styles.subtle} style={{ margin: 0 }}>{list.length} sesión(es)</p>
        {filtered ? (
          <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={() => setF({ q: "", status: "active", source: "all", player: "", mode: "", from: "", to: "" })}>
            Limpiar filtros
          </button>
        ) : null}
        <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={exportCsv} disabled={!rows.length}>
          Exportar CSV
        </button>
      </div>
      {msg ? <p className={styles.subtle} role="status">{msg}</p> : null}
      {list.length ? (
        <ul className={styles.list}>
          {list.map((s, i) => (
            <SessionItem key={s.id} session={s} entries={entriesBySession[s.id]} playersById={playersById} onOpen={onOpenSession} details={rowDetails(rows[i])} />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No hay sesiones con estos filtros</p>
        </div>
      )}
    </>
  );
}
