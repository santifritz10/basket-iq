import { z } from "zod";

export const FEEDBACK_LIMITS = { maxCommentChars: 1000 };

const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .max(FEEDBACK_LIMITS.maxCommentChars)
    .optional()
    .nullable()
});

/** Valida lo que manda la tarjeta de opiniones. */
export function parseFeedbackRequest(body) {
  const result = feedbackSchema.safeParse(body ?? {});
  if (!result.success) {
    const issue = result.error.issues[0];
    if (issue?.path?.[0] === "comment") {
      return { ok: false, error: `La opinión puede tener hasta ${FEEDBACK_LIMITS.maxCommentChars} caracteres.` };
    }
    return { ok: false, error: "Elegí una calificación de 1 a 5 estrellas." };
  }
  const comment = result.data.comment ? result.data.comment : null;
  return { ok: true, data: { rating: result.data.rating, comment } };
}

export function isMissingFeedbackTable(error) {
  const code = String(error?.code || "");
  const message = String(error?.message || "");
  return code === "PGRST205" || code === "42P01" || (/app_feedback/.test(message) && /does not exist|schema cache/i.test(message));
}
