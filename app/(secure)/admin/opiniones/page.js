import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/server/auth";
import { createSupabaseServiceServerClient } from "@/lib/server/supabase";
import { isAdminEmail, summarizeFeedback } from "@/lib/feedback/admin";
import { isMissingFeedbackTable } from "@/lib/feedback/validation";
import styles from "./opiniones.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Opiniones · Basket Lab", robots: { index: false } };

const DATE_FMT = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires"
});

function Stars({ value }) {
  return (
    <span className={styles.stars} aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= value ? styles.starOn : styles.starOff} aria-hidden="true">★</span>
      ))}
    </span>
  );
}

function filterHref(stars, conTexto) {
  const p = new URLSearchParams();
  if (stars) p.set("estrellas", String(stars));
  if (conTexto) p.set("con_texto", "1");
  const q = p.toString();
  return `/admin/opiniones${q ? `?${q}` : ""}`;
}

export default async function OpinionesAdminPage({ searchParams }) {
  const user = await requireUserOrRedirect();
  // A quien no es admin se le muestra "no existe", sin revelar la pantalla.
  if (!isAdminEmail(user.email)) notFound();

  const params = (await searchParams) || {};
  const starsFilter = [1, 2, 3, 4, 5].includes(Number(params.estrellas)) ? Number(params.estrellas) : 0;
  const onlyText = params.con_texto === "1";

  const supabase = createSupabaseServiceServerClient();
  const { data, error } = await supabase
    .from("app_feedback")
    .select("id, user_email, rating, comment, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(1000);

  if (error) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>Opiniones de la app</h1>
        <p className={styles.notice}>
          {isMissingFeedbackTable(error)
            ? "Todavía no está creada la tabla de opiniones. Corré docs/sql/021-app-feedback.sql en Supabase → SQL Editor."
            : "No se pudieron cargar las opiniones. Probá recargar en un rato."}
        </p>
      </section>
    );
  }

  const rows = data || [];
  const summary = summarizeFeedback(rows);
  const visible = rows.filter(
    (r) => (!starsFilter || r.rating === starsFilter) && (!onlyText || (r.comment && r.comment.trim()))
  );

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Opiniones de la app</h1>
        <p className={styles.subtitle}>Lo que dejaron los usuarios en la tarjeta "Redes Basket Lab". Solo vos ves esta pantalla.</p>
      </header>

      <div className={styles.summary}>
        <div className={styles.summaryMain}>
          <span className={styles.average}>{summary.total ? summary.average.toFixed(1).replace(".", ",") : "—"}</span>
          <Stars value={Math.round(summary.average)} />
          <span className={styles.muted}>
            {summary.total} {summary.total === 1 ? "opinión" : "opiniones"} · {summary.withComment} con texto
          </span>
        </div>
        <ul className={styles.bars}>
          {[5, 4, 3, 2, 1].map((n) => {
            const c = summary.counts[n];
            const pct = summary.total ? Math.round((c / summary.total) * 100) : 0;
            return (
              <li key={n}>
                <Link href={filterHref(starsFilter === n ? 0 : n, onlyText)} className={`${styles.barRow} ${starsFilter === n ? styles.barActive : ""}`}>
                  <span className={styles.barLabel}>{n} ★</span>
                  <span className={styles.barTrack}><span className={styles.barFill} style={{ width: `${pct}%` }} /></span>
                  <span className={styles.barCount}>{c}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <nav className={styles.filters} aria-label="Filtros">
        <Link href={filterHref(0, onlyText)} className={!starsFilter ? styles.chipOn : styles.chip}>Todas las estrellas</Link>
        <Link href={filterHref(starsFilter, !onlyText)} className={onlyText ? styles.chipOn : styles.chip}>
          {onlyText ? "✓ " : ""}Solo con texto
        </Link>
        <span className={styles.muted}>Mostrando {visible.length}</span>
      </nav>

      {visible.length === 0 ? (
        <p className={styles.notice}>{rows.length ? "No hay opiniones con ese filtro." : "Todavía nadie dejó su opinión."}</p>
      ) : (
        <ul className={styles.list}>
          {visible.map((r) => (
            <li key={r.id} className={styles.item}>
              <div className={styles.itemHead}>
                <Stars value={r.rating} />
                <span className={styles.email}>{r.user_email || "Usuario sin mail"}</span>
                <time className={styles.muted} dateTime={r.updated_at}>
                  {DATE_FMT.format(new Date(r.updated_at))}
                  {r.updated_at !== r.created_at ? " (editada)" : ""}
                </time>
              </div>
              {r.comment ? <p className={styles.comment}>{r.comment}</p> : <p className={styles.noComment}>Sin texto</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
