"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate, newClientId } from "./api";
import { Notice, cx } from "./parts";
import styles from "./lab.module.css";
import r from "./routines.module.css";

/**
 * Rutina → Añadir al entrenamiento → elegir sesión → elegir bloque → confirmar.
 * Lo escribe Training Lab (el único que escribe los entrenamientos): se abre su editor con un
 * pedido de un solo uso (op). Si el pedido llega dos veces, Training Lab no duplica la rutina.
 */
export function trainingImportUrl({ trainingRef, routineId, sectionId, op }) {
  const q = new URLSearchParams({ seccion: `trlab_editor__${trainingRef}`, rutina: routineId, op });
  if (sectionId) q.set("parte", sectionId);
  return `/?${q.toString()}`;
}

export default function AddToTraining({ routine, trainings, onClose }) {
  const [ref, setRef] = useState("");
  const [section, setSection] = useState("");
  const op = useRef(newClientId());
  const list = (trainings || []).filter((t) => /^[a-z0-9_-]{1,60}$/i.test(t.ref));
  const training = list.find((t) => t.ref === ref) || null;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function confirm() {
    if (!training) return;
    window.location.assign(trainingImportUrl({ trainingRef: training.ref, routineId: routine.id, sectionId: section || null, op: op.current }));
  }

  return (
    <div className={styles.dialogBackdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="att-title">
        <h2 className={styles.dialogTitle} id="att-title">
          Añadir «{routine.name}» a un entrenamiento
        </h2>
        <p className={r.rtext}>
          Se agrega una copia de cada ejercicio, con su pizarra, objetivos, series, intentos y puntos a corregir. La copia se puede editar en el entrenamiento sin cambiar esta rutina.
        </p>
        {!list.length ? (
          <Notice kind="info">
            No tenés entrenamientos en Training Lab. Creá uno en <a href="/?seccion=trlab_lista">Planificación de entrenamientos</a> y volvé.
          </Notice>
        ) : (
          <>
            <span className={styles.label}>1. Elegí el entrenamiento</span>
            <ul className={r.trainList}>
              {list.map((t) => (
                <li key={t.ref}>
                  <button
                    type="button"
                    className={cx(r.trainBtn, ref === t.ref && r.trainBtnOn)}
                    aria-pressed={ref === t.ref}
                    onClick={() => {
                      setRef(t.ref);
                      setSection("");
                    }}
                  >
                    <strong>{t.name}</strong>
                    <span className={r.itemMeta}>{[t.date ? formatDate(t.date) : "Sin fecha", t.category, `${t.blocks} actividad(es)`, t.minutes ? `${t.minutes} min` : null].filter(Boolean).join(" · ")}</span>
                  </button>
                </li>
              ))}
            </ul>
            {training ? (
              <label className={styles.field}>
                <span className={styles.label}>2. Elegí el bloque</span>
                <select className={styles.select} value={section} onChange={(e) => setSection(e.target.value)}>
                  <option value="">{training.sections?.length ? "Al final del entrenamiento" : "El entrenamiento todavía no tiene bloques: se crea uno"}</option>
                  {(training.sections || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </>
        )}
        <div className={styles.btnRow}>
          <button type="button" className={cx(styles.btn, styles.btnPrimary)} disabled={!training} onClick={confirm}>
            Confirmar y abrir Training Lab
          </button>
          <button type="button" className={cx(styles.btn, styles.btnGhost)} onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
