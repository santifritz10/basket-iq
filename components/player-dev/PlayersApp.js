"use client";

import { useCallback, useEffect, useState } from "react";
import { Notice, cx } from "@/components/shooting-lab/parts";
import lab from "@/components/shooting-lab/lab.module.css";
import { scrollToSectionTop } from "@/lib/app-shell/scroll";
import { devApi } from "./api";
import PlayerForm from "./PlayerForm";
import Profile from "./Profile";
import Roster from "./Roster";
import Compare from "./Compare";
import Attendance from "./Attendance";
import ReportPrint from "./ReportPrint";
import DataHealth from "./DataHealth";
import MyInvitations from "./Invitations";

function viewFromUrl() {
  if (typeof window === "undefined") return { name: "roster" };
  const q = new URLSearchParams(window.location.search);
  if (q.get("player")) return { name: "profile", id: q.get("player"), tab: q.get("tab") || "summary" };
  if (q.get("view") === "new") return { name: "new" };
  if (q.get("view") === "attendance") return { name: "attendance" };
  if (q.get("view") === "report" && q.get("id")) return { name: "report", id: q.get("id") };
  if (q.get("view") === "compare") return { name: "compare", ids: (q.get("ids") || "").split(",").filter(Boolean) };
  // Enlace de invitación: /players?invite=<código> (o /invitations/accept?token=<código>, que redirige acá).
  if (q.get("invite")) return { name: "roster", invite: q.get("invite") };
  return { name: "roster" };
}

function urlFor(view) {
  const q = new URLSearchParams();
  if (view.name === "profile") {
    q.set("player", view.id);
    if (view.tab && view.tab !== "summary") q.set("tab", view.tab);
  } else if (view.name === "roster" && view.invite) q.set("invite", view.invite);
  else if (view.name === "new") q.set("view", "new");
  else if (view.name === "attendance") q.set("view", "attendance");
  else if (view.name === "compare") {
    q.set("view", "compare");
    if (view.ids?.length) q.set("ids", view.ids.join(","));
  }
  const s = q.toString();
  return `/players${s ? `?${s}` : ""}`;
}

export default function PlayersApp() {
  const [roster, setRoster] = useState(null);
  const [error, setError] = useState(null);
  const [view, setView] = useState({ name: "roster" });

  const load = useCallback(async () => {
    try {
      setRoster(await devApi.roster());
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    setView(viewFromUrl());
    load();
    const onPop = () => setView(viewFromUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [load]);

  const go = useCallback((next, { replace = false, scroll = true } = {}) => {
    setView(next);
    try {
      window.history[replace ? "replaceState" : "pushState"](null, "", urlFor(next));
    } catch {
      /* igual cambia la vista */
    }
    if (scroll) scrollToSectionTop();
  }, []);

  // «Perfiles y evolución» en la barra lateral estando ya acá: vuelve al plantel.
  useEffect(() => {
    const toHome = () => go({ name: "roster" });
    window.addEventListener("basketlab:section-home", toHome);
    return () => window.removeEventListener("basketlab:section-home", toHome);
  }, [go]);

  const relational = roster?.mode?.relational;

  return (
    <div className={lab.root}>
      <header className={lab.labHead}>
        <button type="button" className={lab.labBrand} onClick={() => go({ name: "roster" })} aria-label="Plantel de Jugadores Lab">
          <span>
            Jugadores <span className={lab.labBrandAccent}>Lab</span>
          </span>
        </button>
        <nav className={lab.areaNav} aria-label="Áreas de Jugadores Lab">
          {[
            { id: "roster", label: "Plantel", view: { name: "roster" }, show: true },
            { id: "compare", label: "Comparar", view: { name: "compare", ids: [] }, show: relational },
            { id: "attendance", label: "Asistencia", view: { name: "attendance" }, show: relational && roster?.schema?.installed },
            { id: "new", label: "+ Jugador", view: { name: "new" }, show: relational }
          ]
            .filter((a) => a.show)
            .map((a) => {
              const active = view.name === a.id || (a.id === "roster" && view.name === "profile");
              return (
                <a
                  key={a.id}
                  href={urlFor(a.view)}
                  className={cx(lab.areaBtn, active && lab.areaBtnActive)}
                  aria-current={active ? "page" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                    e.preventDefault();
                    go(a.view);
                  }}
                >
                  {a.label}
                </a>
              );
            })}
        </nav>
      </header>
      <div className={lab.main}>
        {error && !roster ? (
          <Notice kind="error">
            <strong>No se pudo cargar el plantel.</strong> {error.message}{" "}
            <button type="button" className={cx(lab.btn, lab.btnSmall)} onClick={load}>Reintentar</button>
          </Notice>
        ) : null}
        {!roster && !error ? (
          <div className={lab.stack} aria-busy="true">
            <span className={lab.srOnly}>Cargando…</span>
            <div className={lab.skeleton} style={{ height: 34, width: "40%" }} />
            <div className={lab.skeleton} style={{ height: 160 }} />
            <div className={lab.skeleton} style={{ height: 160 }} />
          </div>
        ) : null}
        {roster && !relational ? (
          <Notice kind="warn">Esta pantalla necesita el modo de jugadores relacional.</Notice>
        ) : null}
        {roster && relational && !roster.schema?.installed ? (
          <Notice kind="warn">
            <strong>Falta instalar la base de evaluaciones y equipos.</strong> Corré <code>docs/sql/012-player-development.sql</code> en Supabase (no borra ni cambia datos). Mientras tanto podés ver el plantel, pero no cargar evaluaciones, estadísticas ni equipos.
          </Notice>
        ) : null}
        {roster && relational ? (
          <>
            {view.name === "roster" ? (
              <>
                <MyInvitations
                  inviteToken={view.invite || null}
                  onTokenDone={() => go({ name: "roster" }, { replace: true, scroll: false })}
                  onAccepted={async (playerId) => {
                    await load();
                    if (playerId) go({ name: "profile", id: playerId, tab: "summary" });
                  }}
                />
                <Roster roster={roster} onOpen={(id) => go({ name: "profile", id, tab: "summary" })} onNew={() => go({ name: "new" })} onReload={load} />
                {roster.schema?.installed ? <DataHealth onChanged={load} /> : null}
              </>
            ) : null}
            {view.name === "new" ? (
              <PlayerForm
                onCancel={() => go({ name: "roster" })}
                onSaved={async (player) => {
                  await load();
                  go({ name: "profile", id: player.id, tab: "summary" }, { replace: true });
                }}
              />
            ) : null}
            {view.name === "compare" ? (
              <Compare
                roster={roster}
                initialIds={view.ids || []}
                onIds={(ids) => {
                  try {
                    window.history.replaceState(null, "", urlFor({ name: "compare", ids }));
                  } catch {
                    /* sin URL igual funciona */
                  }
                }}
                onOpen={(id) => go({ name: "profile", id, tab: "summary" })}
              />
            ) : null}
            {view.name === "report" ? <ReportPrint id={view.id} /> : null}
            {view.name === "attendance" ? <Attendance roster={roster} onOpen={(id) => go({ name: "profile", id, tab: "training" })} /> : null}
            {view.name === "profile" ? (
              <Profile
                key={view.id}
                playerId={view.id}
                tab={view.tab}
                roster={roster}
                onTab={(tab) => go({ name: "profile", id: view.id, tab }, { replace: true, scroll: false })}
                onBack={() => go({ name: "roster" })}
                onChanged={load}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
