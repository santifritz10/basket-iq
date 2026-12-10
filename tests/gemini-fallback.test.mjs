// Modelos de respaldo del asistente: si Google retira o satura un modelo, se prueba el siguiente.
import { register } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

register("./helpers/next-alias-loader.mjs", import.meta.url);
const { AssistantError, DEFAULT_GEMINI_MODEL, getModelCandidates, runWithModelFallback } = await import("../lib/server/assistant/gemini.js");

const fail = (code) => new AssistantError(code, code, 502);

test("candidatos: configurado primero, sin repetidos, respaldo configurable", () => {
  const def = getModelCandidates({});
  assert.equal(def[0], DEFAULT_GEMINI_MODEL);
  assert.equal(new Set(def).size, def.length);
  assert.deepEqual(getModelCandidates({ GEMINI_MODEL: "a", GEMINI_FALLBACK_MODELS: "b, a ,c" }), ["a", "b", "c"]);
  assert.deepEqual(getModelCandidates({ GEMINI_MODEL: "a", GEMINI_FALLBACK_MODELS: "" }), ["a"]);
});

test("respaldo: modelo retirado, sin cuota o saturado pasa al siguiente", async () => {
  for (const code of ["model_not_found", "quota_unavailable", "model_overloaded", "invalid_model_config"]) {
    const tried = [];
    const r = await runWithModelFallback(["a", "b"], async (m) => {
      tried.push(m);
      if (m === "a") throw fail(code);
      return { text: "ok", model: m };
    });
    assert.equal(r.model, "b");
    assert.deepEqual(tried, ["a", "b"]);
  }
});

test("respaldo: clave inválida, cuota diaria o pedido inválido no prueban otro modelo", async () => {
  for (const code of ["auth_failed", "quota_exceeded_daily", "quota_exceeded", "invalid_request", "blocked"]) {
    const tried = [];
    await assert.rejects(
      runWithModelFallback(["a", "b"], async (m) => {
        tried.push(m);
        throw fail(code);
      }),
      (e) => e.code === code
    );
    assert.deepEqual(tried, ["a"]);
  }
});

test("respaldo: el último error llega al entrenador y se respeta el tiempo", async () => {
  await assert.rejects(runWithModelFallback(["a", "b"], async () => { throw fail("model_not_found"); }), (e) => e.code === "model_not_found");
  let t = 0;
  const tried = [];
  await assert.rejects(
    runWithModelFallback(["a", "b"], async (m) => { tried.push(m); t += 30_000; throw fail("model_overloaded"); }, { now: () => t, budgetMs: 20_000 }),
    (e) => e.code === "model_overloaded"
  );
  assert.deepEqual(tried, ["a"]);
});
