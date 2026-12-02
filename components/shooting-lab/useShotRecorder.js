"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { activeEntries } from "@/lib/shooting/model";
import { backoffMs, enqueue, isRetryable, mergeEntries, readQueue, removeConfirmed, writeQueue } from "@/lib/shooting/offline-queue";
import { labApi, safeStorage } from "./api";

function strip(entry) {
  const { pending, ...rest } = entry;
  return rest;
}

/**
 * Guardado de registros de una sesión: cola local (sobrevive a una recarga o a
 * un corte de señal), envío en lotes con reintentos y «deshacer».
 *
 * Cada registro lleva un client_entry_id generado en el dispositivo: reenviarlo
 * nunca duplica en el servidor (upsert idempotente). No es un modo sin conexión
 * completo: sin señal se puede seguir registrando en ESTE dispositivo y se envía
 * al volver la conexión; deshacer un tiro ya guardado necesita conexión.
 */
export default function useShotRecorder({ session, setSession, serverEntries, setServerEntries, onChanged, onPendingCount }) {
  const storage = useMemo(() => safeStorage(), []);
  const [pending, setPending] = useState([]);
  const pendingRef = useRef([]);
  const [rejected, setRejected] = useState([]);
  const [sync, setSync] = useState({ state: "idle" });
  const [undoBusy, setUndoBusy] = useState(false);
  const flushing = useRef(false);
  const attempt = useRef(0);
  const timer = useRef(null);
  const changedTimer = useRef(null);

  const setQueue = useCallback(
    (list) => {
      pendingRef.current = list;
      setPending(list);
      writeQueue(storage, session.id, list);
    },
    [storage, session.id]
  );

  // Recupera lo que quedó sin enviar (por ejemplo, si se cerró la pestaña sin señal).
  useEffect(() => {
    const saved = readQueue(storage, session.id);
    if (saved.length) setQueue(saved);
  }, [storage, session.id, setQueue]);

  const notifyChanged = useCallback(() => {
    clearTimeout(changedTimer.current);
    changedTimer.current = setTimeout(() => onChanged?.(), 1500);
  }, [onChanged]);

  const flush = useCallback(async () => {
    if (flushing.current) return;
    const batch = pendingRef.current.slice(0, 200);
    if (!batch.length) {
      setSync({ state: "idle" });
      return;
    }
    flushing.current = true;
    clearTimeout(timer.current);
    setSync({ state: "saving" });
    try {
      const res = await labApi.addEntries(session.id, batch.map(strip));
      const saved = res.entries || [];
      setServerEntries((prev) => {
        const known = new Set(prev.map((e) => e.client_entry_id));
        return [...prev, ...saved.filter((e) => !known.has(e.client_entry_id))];
      });
      // Todo lo enviado quedó guardado (o ya existía): se quita de la cola.
      setQueue(removeConfirmed(pendingRef.current, batch.map((e) => e.client_entry_id)));
      attempt.current = 0;
      setSession((s) => (s.status === "draft" ? { ...s, status: "in_progress" } : s));
      setSync({ state: pendingRef.current.length ? "saving" : "idle", savedAt: Date.now() });
      notifyChanged();
    } catch (e) {
      if (isRetryable(e.status)) {
        const wait = backoffMs(attempt.current);
        attempt.current += 1;
        setSync({ state: e.status ? "error" : "offline", retryAt: Date.now() + wait, message: e.message });
        timer.current = setTimeout(() => {
          flushing.current = false;
          flush();
        }, wait);
        flushing.current = false;
        return;
      }
      // Rechazo definitivo (validación, permisos o sesión cerrada): no se reintenta.
      setQueue(removeConfirmed(pendingRef.current, batch.map((e) => e.client_entry_id)));
      setRejected((cur) => [...cur, ...batch.map((b) => ({ ...b, error: e.message }))]);
      setSync({ state: "idle" });
    } finally {
      if (flushing.current) {
        flushing.current = false;
        if (pendingRef.current.length && attempt.current === 0) flush();
      }
    }
  }, [session.id, setQueue, setServerEntries, setSession, notifyChanged]);

  useEffect(() => {
    if (pending.length && !flushing.current && !timer.current) flush();
  }, [pending, flush]);

  useEffect(() => {
    const onOnline = () => {
      clearTimeout(timer.current);
      timer.current = null;
      attempt.current = 0;
      flush();
    };
    const onUnload = (ev) => {
      if (pendingRef.current.length) {
        ev.preventDefault();
        ev.returnValue = "";
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeunload", onUnload);
      clearTimeout(timer.current);
      clearTimeout(changedTimer.current);
    };
  }, [flush]);

  // Cuando un reintento programado se dispara, se limpia la referencia.
  useEffect(() => {
    if (sync.state === "saving" || sync.state === "idle") timer.current = null;
  }, [sync.state]);

  useEffect(() => {
    onPendingCount?.(pending.length);
  }, [pending.length, onPendingCount]);

  const all = useMemo(() => mergeEntries(serverEntries, pending), [serverEntries, pending]);
  const live = useMemo(() => activeEntries(all), [all]);

  const lastEntry = useMemo(() => {
    const list = live.slice().sort((a, b) => String(a.recorded_at || a.created_at).localeCompare(String(b.recorded_at || b.created_at)));
    return list[list.length - 1] || null;
  }, [live]);

  const add = useCallback((entry) => setQueue(enqueue(pendingRef.current, entry)), [setQueue]);

  /** Deshace el último registro. Devuelve un mensaje si no se pudo (o null). */
  const undo = useCallback(async () => {
    if (!lastEntry) return null;
    if (lastEntry.pending) {
      if (flushing.current) return "Guardando… probá deshacer en un segundo.";
      setQueue(pendingRef.current.filter((e) => e.client_entry_id !== lastEntry.client_entry_id));
      return null;
    }
    setUndoBusy(true);
    try {
      const res = await labApi.voidEntry(session.id, lastEntry.id);
      setServerEntries((prev) => prev.map((e) => (e.id === res.entry.id ? res.entry : e)));
      notifyChanged();
      return null;
    } catch (e) {
      return e.status ? e.message : "Sin conexión: no se puede deshacer un tiro ya guardado hasta que vuelva la señal.";
    } finally {
      setUndoBusy(false);
    }
  }, [lastEntry, session.id, setQueue, setServerEntries, notifyChanged]);

  const status = (() => {
    if (sync.state === "offline") return { level: "error", text: `Sin conexión · ${pending.length} pendiente(s) guardado(s) en este dispositivo` };
    if (sync.state === "error") return { level: "warn", text: `${pending.length} pendiente(s) · reintentando` };
    if (pending.length) return { level: "warn", text: `Guardando ${pending.length}…` };
    return { level: "ok", text: "Todo guardado" };
  })();

  return { all, live, pending, rejected, setRejected, sync, status, add, undo, undoBusy, lastEntry };
}
