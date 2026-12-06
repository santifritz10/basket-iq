/**
 * Quién puede ver las opiniones: los mails de la variable ADMIN_EMAILS
 * (separados por coma), configurada en Vercel y en .env.local.
 */
export function parseAdminEmails(raw) {
  return String(raw || "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email, raw = process.env.ADMIN_EMAILS) {
  if (!email) return false;
  return parseAdminEmails(raw).includes(String(email).trim().toLowerCase());
}

/** Resumen de opiniones: total, promedio y cuántas hay por estrella. */
export function summarizeFeedback(rows) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  let withComment = 0;
  for (const r of rows || []) {
    const n = Number(r.rating);
    if (!(n >= 1 && n <= 5)) continue;
    counts[n] += 1;
    sum += n;
    if (r.comment && String(r.comment).trim()) withComment += 1;
  }
  const total = counts[1] + counts[2] + counts[3] + counts[4] + counts[5];
  return { total, average: total ? Math.round((sum / total) * 10) / 10 : 0, counts, withComment };
}
