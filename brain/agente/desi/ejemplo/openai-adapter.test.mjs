// openai-adapter.test.mjs — pruebas del adaptador GPT-6 Luna SIN red (fetch falso).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crearAdaptadorOpenAI, aEsquemaEstricto, ExtraccionInvalida } from "./openai-adapter.mjs";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { procesar } from "./index.example.mjs";

const SCHEMA = JSON.parse(readFileSync(new URL("../contratos/extraccion.schema.json", import.meta.url), "utf8"));
const OK = {
  tema_principal: "convivencia_ruido_vecinos", subtipos: ["ruido_nocturno"], intencion: "reporte",
  hechos_observables: [], municipio_explicito: "Bogotá", temporalidad: "ahora", seguridad_actual: "seguro",
  hay_menor_involucrado: "desconocido", senal_peligro_actual: false, senales_riesgo: [],
  faltantes_decisivos: [], tono: { registro: "airado" }, contiene_datos_personales: false,
};
const resp = (texto, { status = 200, estado = "completed" } = {}) => ({
  ok: status === 200, status,
  json: async () => ({ status: estado, output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text: texto }] }] }),
});

test("luna: request con store:false, strict, effort bajo y relato como dato", async () => {
  let llamada;
  const a = crearAdaptadorOpenAI({ apiKey: "k", fetch: async (url, init) => { llamada = { url, init }; return resp(JSON.stringify(OK)); } });
  assert.equal((await a.extraer({ texto: "música" })).tema_principal, "convivencia_ruido_vecinos");
  const b = JSON.parse(llamada.init.body);
  assert.equal(llamada.url, "https://api.openai.com/v1/responses");
  assert.equal(llamada.init.headers.Authorization, "Bearer k");
  assert.equal(b.model, "gpt-6-luna");
  assert.equal(b.store, false);
  assert.equal(b.reasoning.effort, "low");
  assert.equal(b.text.format.type, "json_schema");
  assert.equal(b.text.format.strict, true);
  assert.match(b.input[1].content, /^<relato>\n[\s\S]*\n<\/relato>$/);
});

test("luna: el esquema strict tiene todo en required y additionalProperties:false", () => {
  const e = aEsquemaEstricto(SCHEMA);
  const revisar = (n) => {
    if (n && typeof n === "object") {
      if (n.properties) {
        assert.equal(n.additionalProperties, false);
        assert.deepEqual([...n.required].sort(), Object.keys(n.properties).sort());
      }
      assert.ok(!("oneOf" in n) && !("default" in n));
      Object.values(n).forEach(revisar);
    }
  };
  revisar(e);
});

test("luna: los null de campos opcionales se limpian y la extracción valida", async () => {
  const conNulos = { ...OK, subtipos: null, intencion: null, hechos_observables: null };
  const a = crearAdaptadorOpenAI({ apiKey: "k", fetch: async () => resp(JSON.stringify(conNulos)) });
  const r = await a.extraer({ texto: "x" });
  assert.ok(!("subtipos" in r));
});

test("luna: salida mala, rechazo, http o estado incompleto -> ExtraccionInvalida", async () => {
  for (const f of [
    async () => resp(JSON.stringify({ ...OK, tema_principal: "inventado" })),
    async () => resp("no es json"),
    async () => resp("{}", { status: 429 }),
    async () => resp(JSON.stringify(OK), { estado: "incomplete" }),
    async () => ({ ok: true, status: 200, json: async () => ({ status: "completed", output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] }) }),
  ]) {
    await assert.rejects(crearAdaptadorOpenAI({ apiKey: "k", fetch: f }).extraer({ texto: "x" }), ExtraccionInvalida);
  }
});

test("luna: si se demora, TimeoutError; y el pipeline cae a fallback", async () => {
  const lento = (u, init) => new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(Object.assign(new Error("a"), { name: "AbortError" }))));
  await assert.rejects(crearAdaptadorOpenAI({ apiKey: "k", fetch: lento }).extraer({ texto: "x", signalTimeoutMs: 20 }), TimeoutError);
  const d = await procesar({ texto: "tengo una duda", session_id: "t", request_id: "t" }, { adaptador: crearAdaptadorOpenAI({ apiKey: "k", fetch: async () => resp("{}") }) });
  assert.equal(d.urgencia, "PX");
});
