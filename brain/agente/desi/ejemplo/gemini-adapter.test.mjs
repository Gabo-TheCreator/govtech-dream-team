// gemini-adapter.test.mjs — pruebas del adaptador Gemini SIN red (fetch falso).
import { test } from "node:test";
import assert from "node:assert/strict";
import { crearAdaptadorGemini, aEsquemaGemini, ExtraccionInvalida } from "./gemini-adapter.mjs";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { procesar } from "./index.example.mjs";

const EXTRACCION_OK = {
  tema_principal: "convivencia_ruido_vecinos", subtipos: ["ruido_nocturno"], intencion: "reporte",
  hechos_observables: [], municipio_explicito: "Bogotá", temporalidad: "ahora", seguridad_actual: "seguro",
  hay_menor_involucrado: "desconocido", senal_peligro_actual: false, senales_riesgo: [],
  faltantes_decisivos: [], tono: { registro: "airado" }, contiene_datos_personales: false,
};
const respuesta = (obj, status = 200) => ({
  ok: status === 200, status,
  json: async () => ({ candidates: [{ content: { parts: [{ text: typeof obj === "string" ? obj : JSON.stringify(obj) }] } }] }),
});

test("gemini: arma la petición con esquema JSON, temperatura 0 y el relato como dato", async () => {
  let llamada;
  const a = crearAdaptadorGemini({ apiKey: "k", modelo: "m", fetch: async (url, init) => { llamada = { url, init }; return respuesta(EXTRACCION_OK); } });
  const r = await a.extraer({ texto: "música a todo volumen" });
  assert.equal(r.tema_principal, "convivencia_ruido_vecinos");
  const body = JSON.parse(llamada.init.body);
  assert.match(llamada.url, /\/models\/m:generateContent$/);
  assert.equal(llamada.init.headers["x-goog-api-key"], "k");
  assert.equal(body.generationConfig.temperature, 0);
  assert.equal(body.generationConfig.responseMimeType, "application/json");
  assert.match(body.contents[0].parts[0].text, /^<relato>\n[\s\S]*\n<\/relato>$/);
  assert.ok(!JSON.stringify(body.generationConfig.responseJsonSchema).includes("oneOf"));
});

test("gemini: salida que no cumple el contrato -> ExtraccionInvalida (no se inventa)", async () => {
  const a = crearAdaptadorGemini({ apiKey: "k", fetch: async () => respuesta({ ...EXTRACCION_OK, tema_principal: "inventado" }) });
  await assert.rejects(a.extraer({ texto: "x" }), ExtraccionInvalida);
  const b = crearAdaptadorGemini({ apiKey: "k", fetch: async () => respuesta("no es json") });
  await assert.rejects(b.extraer({ texto: "x" }), ExtraccionInvalida);
  const c = crearAdaptadorGemini({ apiKey: "k", fetch: async () => respuesta({}, 429) });
  await assert.rejects(c.extraer({ texto: "x" }), ExtraccionInvalida);
});

test("gemini: si se demora, TimeoutError", async () => {
  const lento = (url, init) => new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(Object.assign(new Error("abort"), { name: "AbortError" }))));
  const a = crearAdaptadorGemini({ apiKey: "k", fetch: lento });
  await assert.rejects(a.extraer({ texto: "x", signalTimeoutMs: 20 }), TimeoutError);
});

test("pipeline: salida inválida del modelo -> fallback, no excepción", async () => {
  const a = crearAdaptadorGemini({ apiKey: "k", fetch: async () => respuesta("{}") });
  const d = await procesar({ texto: "tengo una duda", session_id: "t", request_id: "t" }, { adaptador: a });
  assert.equal(d.urgencia, "PX");
});

test("gemini: sin clave no arranca", () => {
  const prev = process.env.GEMINI_API_KEY; delete process.env.GEMINI_API_KEY;
  assert.throws(() => crearAdaptadorGemini({ fetch: async () => {} }), /GEMINI_API_KEY/);
  if (prev) process.env.GEMINI_API_KEY = prev;
});

test("aEsquemaGemini: oneOf con null pasa a type [X, null]", () => {
  assert.deepEqual(aEsquemaGemini({ oneOf: [{ type: "null" }, { type: "string", maxLength: 3 }] }), { type: ["string", "null"], maxLength: 3 });
});
