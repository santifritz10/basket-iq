// Validaciones con zod (v4): mismas respuestas que con zod 3 para los pedidos del asistente.
import { register } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

register("./helpers/next-alias-loader.mjs", import.meta.url);
const { parseAssistantRequest, parseChatRequest, parseConversationPatch, ASSISTANT_LIMITS } = await import("../lib/server/assistant/validation.js");

const ID = "3f3c212f-ef48-440b-be0f-176b6df300b1";

test("asistente: pedido válido y modo por defecto", () => {
  const r = parseAssistantRequest({ messages: [{ role: "user", text: "  Hola  " }] });
  assert.equal(r.ok, true);
  assert.ok(r.data.mode, "aplica el modo por defecto");
  assert.equal(r.data.messages[0].text, "Hola", "recorta espacios");
});

test("asistente: mensajes demasiado largos, demasiados o inválidos dan el error correcto", () => {
  const long = parseAssistantRequest({ messages: [{ role: "user", text: "x".repeat(ASSISTANT_LIMITS.maxMessageChars + 1) }] });
  assert.match(long.error, /hasta 4000 caracteres/);
  const many = parseAssistantRequest({ messages: Array.from({ length: ASSISTANT_LIMITS.maxHistoryMessages + 1 }, () => ({ role: "user", text: "a" })) });
  assert.match(many.error, /demasiado larga/);
  assert.match(parseAssistantRequest({ messages: [{ role: "otro", text: "a" }] }).error, /no es válido/);
  assert.match(parseAssistantRequest({ messages: [] }).error, /no es válido/);
  assert.match(parseAssistantRequest({ messages: [{ role: "model", text: "a" }] }).error, /último mensaje/);
  assert.match(parseAssistantRequest({ mode: "inexistente", messages: [{ role: "user", text: "a" }] }).error, /no es válido/);
});

test("chat: valores por defecto, uuid y acciones", () => {
  const r = parseChatRequest({ text: "Hola" });
  assert.equal(r.ok, true);
  assert.equal(r.data.action, "send");
  assert.equal(parseChatRequest({ conversationId: null, text: "Hola" }).ok, true);
  assert.equal(parseChatRequest({ conversationId: "no-es-uuid", text: "Hola" }).ok, false);
  assert.match(parseChatRequest({ action: "retry" }).error, /Falta la conversación/);
  assert.equal(parseChatRequest({ conversationId: ID, action: "retry" }).ok, true);
  assert.equal(parseChatRequest({ action: "borrar", text: "a" }).ok, false);
});

test("conversación: solo título y modo válidos", () => {
  assert.deepEqual(parseConversationPatch({ title: "Nueva" }), { ok: true, data: { title: "Nueva" } });
  assert.equal(parseConversationPatch({ title: "x".repeat(201) }).ok, false);
  assert.equal(parseConversationPatch({ mode: "inexistente" }).ok, false);
});
