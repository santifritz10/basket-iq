// Opiniones de la app: validación de lo que manda la tarjeta de redes.
import { register } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

register("./helpers/next-alias-loader.mjs", import.meta.url);
const { parseFeedbackRequest, isMissingFeedbackTable, FEEDBACK_LIMITS } = await import("../lib/feedback/validation.js");

test("opinión válida: recorta el texto y deja null si está vacío", () => {
  assert.deepEqual(parseFeedbackRequest({ rating: 5, comment: "  Muy útil  " }), { ok: true, data: { rating: 5, comment: "Muy útil" } });
  assert.deepEqual(parseFeedbackRequest({ rating: "3", comment: "   " }), { ok: true, data: { rating: 3, comment: null } });
  assert.deepEqual(parseFeedbackRequest({ rating: 1 }), { ok: true, data: { rating: 1, comment: null } });
});

test("calificación fuera de rango o faltante da error claro", () => {
  for (const rating of [0, 6, 2.5, "x", undefined]) {
    assert.match(parseFeedbackRequest({ rating }).error, /1 a 5 estrellas/);
  }
  assert.match(parseFeedbackRequest(null).error, /1 a 5 estrellas/);
});

test("opinión demasiado larga se rechaza", () => {
  const r = parseFeedbackRequest({ rating: 4, comment: "a".repeat(FEEDBACK_LIMITS.maxCommentChars + 1) });
  assert.match(r.error, /hasta 1000 caracteres/);
});

test("detecta que falta la migración 021", () => {
  assert.equal(isMissingFeedbackTable({ code: "PGRST205" }), true);
  assert.equal(isMissingFeedbackTable({ message: 'relation "public.app_feedback" does not exist' }), true);
  assert.equal(isMissingFeedbackTable({ code: "23505", message: "duplicate" }), false);
});

const { isAdminEmail, parseAdminEmails, summarizeFeedback } = await import("../lib/feedback/admin.js");

test("admin: solo los mails de ADMIN_EMAILS, sin importar mayúsculas", () => {
  assert.deepEqual(parseAdminEmails(" A@x.com, b@y.com ;c@z.com "), ["a@x.com", "b@y.com", "c@z.com"]);
  assert.equal(isAdminEmail("B@Y.com", "a@x.com,b@y.com"), true);
  assert.equal(isAdminEmail("otro@y.com", "a@x.com,b@y.com"), false);
  assert.equal(isAdminEmail("a@x.com", ""), false, "sin variable nadie es admin");
  assert.equal(isAdminEmail("", "a@x.com"), false);
});

test("resumen de opiniones: total, promedio y conteo por estrella", () => {
  const s = summarizeFeedback([{ rating: 5, comment: "genial" }, { rating: 4 }, { rating: 3, comment: "  " }, { rating: 9 }]);
  assert.equal(s.total, 3);
  assert.equal(s.average, 4);
  assert.deepEqual(s.counts, { 1: 0, 2: 0, 3: 1, 4: 1, 5: 1 });
  assert.equal(s.withComment, 1);
  assert.equal(summarizeFeedback([]).average, 0);
});
