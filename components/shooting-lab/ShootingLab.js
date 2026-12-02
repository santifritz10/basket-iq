"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_MIN_SAMPLE, DEFAULT_THRESHOLDS } from "@/lib/shooting/model";
import { AREAS, urlForView, viewFromSearch } from "@/lib/shooting/navigation";
import { labApi, safeStorage } from "./api";
import Dashboard from "./Dashboard";
import History from "./History";
import Home from "./Home";
import LiveSession from "./LiveSession";
import Routines from "./Routines";
import SessionWizard from "./SessionWizard";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";

const SETTINGS_KEY = "shootingLab.settings";

function readSettings() {
  const fallback = { thresholds: { ...DEFAULT_THRESHOLDS }, minSample: DEFAULT_MIN_SAMPLE };
  try {
    const raw = safeStorage()?.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    const s = JSON.parse(raw);
    const low = Number(s?.thresholds?.low);
    const high = Number(s?.thresholds?.high);
    const minSample = Number(s?.minSample);
    if (!(low >= 0 && high <= 100 && low < high)) return fallback;
    return { thresholds: { low, high }, minSample: minSample >= 1 && minSample <= 500 ? Math.floor(minSample) : DEFAULT_MIN_SAMPLE };
  } catch {
    return fallback;
  }
}

/** Arriba de la sección: #content en escritorio; en celular, el comienzo del contenido. */
function scrollToSectionTop() {
  const content = document.getElementById("content");
  if (!content) return window.scrollTo({ top: 0 });
  if (/(auto|scroll)/.test(getComputedStyle(content).overflowY)) {
    content.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const top = content.getBoundingClientRect().top + window.scrollY;
  if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
}

export default function ShootingLab() {
  const [home, setHome] = useState(null);
  const [homeError, setHomeError] = useState(null);
  // Panel completo (registros de todas las sesiones): solo cuando se abre Análisis o Historial.
  const [data, setData] = useState(null);
  const [dataError, setDataError] = useState(null);
  const [view, setView] = useState(null);
  const [playerId, setPlayerId] = useState("");
  const [settings, setSettings] = useState({ thresholds: DEFAULT_THRESHOLDS, minSample: DEFAULT_MIN_SAMPLE });
  const [newPreset, setNewPreset] = useState(null);
  const dataRequested = useRef(false);
  // ¿Hubo navegación dentro de Shooting Lab? Entonces «Volver» usa el historial del navegador.
  const inAppNav = useRef(false);

  const loadHome = useCallback(async () => {
    try {
      const d = await labApi.home();
      setHome(d);
      setHomeError(null);
    } catch (e) {
      setHomeError(e);
    }
  }, []);

  const loadData = useCallback(async () => {
    dataRequested.current = true;
    try {
      const d = await labApi.overview();
      setData(d);
      setDataError(null);
    } catch (e) {
      setDataError(e);
    }
  }, []);

  useEffect(() => {
    setSettings(readSettings());
    setView(viewFromSearch(window.location.search));
    setPlayerId(new URLSearchParams(window.location.search).get("player") || "");
    loadHome();
    const onPop = () => setView(viewFromSearch(window.location.search));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [loadHome]);

  // Celular/tablet: como en la app principal, la sección arranca en su contenido
  // (el menú queda arriba). Se repite cuando el inicio terminó de cargar, porque
  // antes la página puede ser más corta que la pantalla.
  const landed = useRef(false);
  useEffect(() => {
    if (!home || landed.current) return undefined;
    landed.current = true;
    if (!window.matchMedia("(max-width: 980px)").matches || window.location.hash) return undefined;
    const content = document.getElementById("content");
    if (!content) return undefined;
    const align = () => {
      const top = content.getBoundingClientRect().top + window.scrollY;
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "instant" });
    };
    align();
    // Lo que está arriba del contenido (barra lateral, logo, fuentes) puede
    // terminar de acomodarse después: se vuelve a alinear durante un instante,
    // salvo que la persona ya haya empezado a desplazarse.
    let moved = false;
    const onUser = () => {
      moved = true;
    };
    const opts = { passive: true };
    ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => window.addEventListener(ev, onUser, opts));
    const sidebar = document.querySelector(".sidebar");
    const ro = typeof ResizeObserver === "function" && sidebar ? new ResizeObserver(() => !moved && align()) : null;
    ro?.observe(sidebar);
    document.fonts?.ready?.then(() => !moved && align());
    const stop = setTimeout(() => {
      ro?.disconnect();
      ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => window.removeEventListener(ev, onUser, opts));
    }, 2500);
    return () => {
      clearTimeout(stop);
      ro?.disconnect();
      ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => window.removeEventListener(ev, onUser, opts));
    };
  }, [home]);

  // Análisis e Historial necesitan los registros: se cargan recién al entrar.
  useEffect(() => {
    if (!view || dataRequested.current) return;
    if (view.name === "analisis" || view.name === "historial") loadData();
  }, [view, loadData]);

  const go = useCallback(
    (next, { replace = false } = {}) => {
      setView(next);
      const url = urlForView(next, playerId);
      try {
        if (replace) window.history.replaceState(null, "", url);
        else {
          window.history.pushState(null, "", url);
          inAppNav.current = true;
        }
      } catch {
        /* sin historial: igual cambia la vista */
      }
      scrollToSectionTop();
    },
    [playerId]
  );

  // «Shooting Lab» en la barra lateral estando ya acá: vuelve al inicio.
  useEffect(() => {
    const toHome = () => go({ name: "inicio" });
    window.addEventListener("basketlab:section-home", toHome);
    return () => window.removeEventListener("basketlab:section-home", toHome);
  }, [go]);

  const refresh = useCallback(async () => {
    await loadHome();
    if (dataRequested.current) await loadData();
  }, [loadHome, loadData]);

  const changePlayer = useCallback(
    (pid) => {
      setPlayerId(pid);
      try {
        window.history.replaceState(null, "", urlForView(view, pid));
      } catch {
        /* nada */
      }
    },
    [view]
  );

  const saveSettings = useCallback((next) => {
    setSettings(next);
    try {
      safeStorage()?.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      /* se usa solo en esta pestaña */
    }
  }, []);

  // Entrar o salir del modo cancha no agrega pasos al historial: solo deja
  // anotado en la dirección que estaba abierto (una recarga vuelve a él).
  const setCourt = useCallback((on) => {
    setView((v) => {
      if (!v || v.name !== "session") return v;
      const next = { name: "session", id: v.id, ...(on ? { court: true } : {}) };
      try {
        window.history.replaceState(null, "", urlForView(next, null));
      } catch {
        /* nada */
      }
      return next;
    });
  }, []);

  const startNew = useCallback(
    (preset = null) => {
      setNewPreset(preset);
      go({ name: "registrar" });
    },
    [go]
  );

  const players = useMemo(() => home?.players || data?.players || [], [home, data]);
  const playersById = useMemo(() => Object.fromEntries(players.map((p) => [p.id, p])), [players]);
  const editablePlayers = useMemo(() => players.filter((p) => p.access_level === "editor" || p.access_level === "admin"), [players]);

  const blocked = home && (!home.mode?.relational || !home.schema?.installed);
  const ready = home && !blocked;
  const activeArea = view?.name === "session" ? null : view?.name;

  return (
    <div className={styles.root}>
      <header className={styles.labHead}>
        <button type="button" className={styles.labBrand} onClick={() => go({ name: "inicio" })} aria-label="Inicio de Shooting Lab">
          <ShotIcon />
          <span>
            Shooting <span className={styles.labBrandAccent}>Lab</span>
          </span>
        </button>
        <nav className={styles.areaNav} aria-label="Áreas de Shooting Lab">
          {AREAS.map((a) => (
            <a
              key={a.id}
              href={urlForView({ name: a.id }, null)}
              className={cx(styles.areaBtn, activeArea === a.id && styles.areaBtnActive)}
              aria-current={activeArea === a.id ? "page" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                e.preventDefault();
                go({ name: a.id });
              }}
            >
              {a.label}
            </a>
          ))}
        </nav>
      </header>

      <div className={styles.main}>
        {homeError && !home ? (
          <Notice kind="error">
            <strong>No se pudo cargar Shooting Lab.</strong> {homeError.message}{" "}
            <button type="button" className={cx(styles.btn, styles.btnSmall)} onClick={loadHome}>
              Reintentar
            </button>
          </Notice>
        ) : null}

        {!home && !homeError ? <LoadingState /> : null}

        {home && !home.mode?.relational ? (
          <Notice kind="warn">
            <strong>Shooting Lab necesita el modo de jugadores relacional.</strong> Mientras tanto seguís teniendo el módulo de tiro anterior desde el menú principal.
          </Notice>
        ) : null}

        {home && home.mode?.relational && !home.schema?.installed ? (
          <Notice kind="warn">
            <strong>Falta instalar la base de Shooting Lab.</strong> Hay que correr <code>docs/sql/011-shooting-lab.sql</code> en Supabase (no borra ni modifica tus datos). Hasta entonces no se pueden crear sesiones nuevas.
          </Notice>
        ) : null}

        {ready && view?.name === "inicio" ? (
          <Home
            home={home}
            playersById={playersById}
            canCreate={editablePlayers.length > 0}
            onStart={startNew}
            onGo={(name) => go({ name })}
            onOpenSession={(id) => go({ name: "session", id })}
            onChanged={refresh}
          />
        ) : null}

        {ready && view?.name === "registrar" ? (
          editablePlayers.length ? (
            <>
              <PendingStrip home={home} onOpenSession={(id) => go({ name: "session", id })} />
              <SessionWizard
                players={editablePlayers}
                preset={newPreset || (playerId ? { player_ids: [playerId] } : null)}
                features={home?.schema}
                onCancel={() => go({ name: "inicio" })}
                onCreated={async (session, { court } = {}) => {
                  await refresh();
                  go({ name: "session", id: session.id, ...(court ? { court: true } : {}) }, { replace: true });
                }}
              />
            </>
          ) : (
            <NoPlayers canView={players.length > 0} />
          )
        ) : null}

        {ready && (view?.name === "analisis" || view?.name === "historial") ? (
          <>
            {dataError && !data ? (
              <Notice kind="error">
                <strong>No se pudieron cargar los registros.</strong> {dataError.message}{" "}
                <button type="button" className={cx(styles.btn, styles.btnSmall)} onClick={loadData}>
                  Reintentar
                </button>
              </Notice>
            ) : null}
            {!data && !dataError ? <LoadingState /> : null}
            {data && !data.players.length ? <NoPlayers /> : null}
            {data && data.players.length && view.name === "analisis" ? (
              <Dashboard
                data={data}
                playersById={playersById}
                playerId={playerId}
                onPlayerChange={changePlayer}
                settings={settings}
                onSettings={saveSettings}
                canCreate={editablePlayers.length > 0}
                onOpenSession={(id) => go({ name: "session", id })}
                onNewSession={startNew}
                onHistory={() => go({ name: "historial" })}
              />
            ) : null}
            {data && data.players.length && view.name === "historial" ? (
              <History data={data} playersById={playersById} settings={settings} onOpenSession={(id) => go({ name: "session", id })} />
            ) : null}
          </>
        ) : null}

        {ready && view?.name === "rutinas" ? <Routines /> : null}

        {ready && view?.name === "session" ? (
          <LiveSession
            key={view.id}
            sessionId={view.id}
            playersById={playersById}
            allPlayers={players}
            settings={settings}
            features={home?.schema}
            court={Boolean(view.court)}
            onCourtChange={setCourt}
            onBack={() => (inAppNav.current ? window.history.back() : go({ name: "inicio" }))}
            onChanged={refresh}
            onOpenSession={(id) => go({ name: "session", id })}
            onDeleted={async () => {
              await refresh();
              go({ name: "historial" }, { replace: true });
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

/** En «Registrar»: si ya hay sesiones abiertas, se ofrecen antes de crear otra. */
function PendingStrip({ home, onOpenSession }) {
  const pending = home?.summary?.pending || [];
  if (!pending.length) return null;
  return (
    <Notice kind="info">
      <strong>{pending.length === 1 ? "Tenés una sesión de tiro pendiente." : `Tenés ${pending.length} sesiones de tiro pendientes.`}</strong>{" "}
      Podés continuarla en lugar de crear una nueva:{" "}
      {pending.slice(0, 3).map((s, i) => (
        <span key={s.id}>
          {i ? " · " : ""}
          <button type="button" className={styles.linkBtn} onClick={() => onOpenSession(s.id)}>
            {s.nombre}
          </button>
        </span>
      ))}
    </Notice>
  );
}

function NoPlayers({ canView = false }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{canView ? "No podés registrar con estos jugadores" : "Todavía no tenés jugadores"}</p>
      <p className={styles.emptyText}>
        {canView
          ? "Tenés acceso de lectura. Para registrar lanzamientos necesitás permiso de edición sobre al menos un jugador."
          : "Creá o vinculá jugadores en Jugadores Lab y volvé para registrar sus lanzamientos."}
      </p>
      <a className={cx(styles.btn, styles.btnPrimary)} href="/players">
        Ir a Jugadores Lab
      </a>
    </div>
  );
}

export function ShotIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.shotIcon}>
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M2.8 12h18.4M12 2.8v18.4M5.6 5.4c3.3 2.9 3.3 10.3 0 13.2M18.4 5.4c-3.3 2.9-3.3 10.3 0 13.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LoadingState() {
  return (
    <div className={styles.stack} aria-busy="true" aria-live="polite">
      <span className={styles.srOnly}>Cargando Shooting Lab…</span>
      <div className={styles.skeleton} style={{ height: 180 }} />
      <div className={styles.skeleton} style={{ height: 88 }} />
      <div className={styles.skeleton} style={{ height: 120 }} />
    </div>
  );
}
