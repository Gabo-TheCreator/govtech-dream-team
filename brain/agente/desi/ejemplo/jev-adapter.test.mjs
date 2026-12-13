// jev-adapter.test.mjs — pruebas del adaptador Jev (TypeSafe) SIN red (fetch falso).
import { test } from "node:test";
import assert from "node:assert/strict";
import { crearAdaptadorJev, aExtraccion, leer, detectarMunicipio, PREGUNTAS, ExtraccionInvalida } from "./jev-adapter.mjs";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { procesar } from "./index.example.mjs";

const noul = (p) => ({ type: "noul", noul: p });
const choice = (c, conf) => ({ type: "choice", choice: c, confidence: conf, probabilities: { [c]: conf } });
const base = (extra = {}) => ({
  peligro_ahora: noul(0.03), a_salvo: noul(0.1), hay_menor: noul(0.05), agresion_sexual: noul(0.01),
  desaparicion: noul(0.01), lesion_grave: noul(0.02), datos_personales: noul(0.04),
  tema: choice("convivencia_ruido_vecinos", 0.92), intencion: choice("reporte", 0.8), temporalidad: choice("ahora", 0.88),
  ...extra,
});
const respuesta = (answers, status = 200) => ({ ok: status === 200, status, json: async () => ({ answers, model: "jev-latest" }) });

test("jev: arma la petición systemone con Bearer, relato como dato y preguntas fijas", async () => {
  let llamada;
  const a = crearAdaptadorJev({ apiKey: "k", fetch: async (url, init) => { llamada = { url, init }; return respuesta(base()); } });
  const r = await a.extraer({ texto: "Música a todo volumen a las 4 a.m. en Kennedy, Bogotá" });
  assert.equal(llamada.url, "https://api.typesafe.ai/v1/systemone");
  assert.equal(llamada.init.headers.Authorization, "Bearer k");
  const body = JSON.parse(llamada.init.body);
  assert.equal(body.model, "jev-latest");
  assert.deepEqual(body.state, { relato: "Música a todo volumen a las 4 a.m. en Kennedy, Bogotá" });
  assert.deepEqual(Object.keys(body.questions), Object.keys(PREGUNTAS));
  assert.equal(r.tema_principal, "convivencia_ruido_vecinos");
  assert.equal(r.municipio_explicito, "Bogotá");
  assert.equal(r.senal_peligro_actual, false);
  assert.equal(r.contiene_datos_personales, false);
  assert.deepEqual(r.faltantes_decisivos, []);
  assert.ok(!("_juicios" in JSON.parse(JSON.stringify(r))), "las probabilidades no salen por JSON");
  assert.equal(r._juicios.peligro_ahora, 0.03);
});

test("leer: umbral de certeza estilo croma-jev", () => {
  assert.equal(leer(0.9, 0.7), "si");
  assert.equal(leer(0.2, 0.7), "no");
  assert.equal(leer(0.5, 0.7), "abierta");
  assert.equal(leer(undefined, 0.7), "abierta");
});

test("reglas: peligro con certeza -> R01; peligro dudoso -> se pregunta seguridad", () => {
  const seguro = aExtraccion(base({ peligro_ahora: noul(0.95) }), "x", 0.7);
  assert.equal(seguro.senal_peligro_actual, true);
  assert.equal(seguro.seguridad_actual, "en_peligro");
  const dudoso = aExtraccion(base({ peligro_ahora: noul(0.5) }), "x", 0.7);
  assert.equal(dudoso.senal_peligro_actual, false);
  assert.equal(dudoso.faltantes_decisivos[0], "seguridad_actual");
  assert.ok(dudoso.senales_riesgo.some((s) => s.tipo === "amenaza_inmediata" && s.estado === "posible"));
  const aSalvo = aExtraccion(base({ peligro_ahora: noul(0.8), a_salvo: noul(0.9) }), "x", 0.7);
  assert.equal(aSalvo.senal_peligro_actual, false);
  assert.equal(aSalvo.seguridad_actual, "seguro");
});

test("reglas: tema bajo el umbral -> desconocido y se pregunta el trámite; duda de PII -> se trata como PII", () => {
  const r = aExtraccion(base({ tema: choice("salud_eps", 0.4), datos_personales: noul(0.5) }), "x", 0.7);
  assert.equal(r.tema_principal, "desconocido");
  assert.ok(r.faltantes_decisivos.includes("tipo_tramite"));
  assert.equal(r.contiene_datos_personales, true);
  assert.ok(r.faltantes_decisivos.includes("municipio"));
});

test("reglas: Jev nunca NIEGA un menor; en temas de familia pregunta si no lo afirma", () => {
  const ruido = aExtraccion(base({ hay_menor: noul(0.04) }), "x", 0.7);
  assert.equal(ruido.hay_menor_involucrado, "desconocido");
  assert.ok(!ruido.faltantes_decisivos.includes("menor_involucrado"));
  const familia = aExtraccion(base({ hay_menor: noul(0.04), tema: choice("custodia_visitas", 0.9) }), "x", 0.7);
  assert.equal(familia.hay_menor_involucrado, "desconocido");
  assert.ok(familia.faltantes_decisivos.includes("menor_involucrado"));
  const si = aExtraccion(base({ hay_menor: noul(0.9), tema: choice("custodia_visitas", 0.9) }), "x", 0.7);
  assert.equal(si.hay_menor_involucrado, "si");
  assert.ok(!si.faltantes_decisivos.includes("menor_involucrado"));
});

test("municipio: lista cerrada, sin adivinar", () => {
  assert.equal(detectarMunicipio("vivo en Kennedy"), "Bogotá");
  assert.equal(detectarMunicipio("en BOGOTÁ"), "Bogotá");
  assert.equal(detectarMunicipio("soy de Chocontá"), "Chocontá");
  assert.equal(detectarMunicipio("el señor Kennedy me debe plata"), null);
  assert.equal(detectarMunicipio("mi vecino hace ruido"), null);
});

test("jev: respuestas incompletas o HTTP malo -> ExtraccionInvalida; lento -> TimeoutError", async () => {
  const sinPeligro = base(); delete sinPeligro.peligro_ahora;
  await assert.rejects(crearAdaptadorJev({ apiKey: "k", fetch: async () => respuesta(sinPeligro) }).extraer({ texto: "x" }), ExtraccionInvalida);
  await assert.rejects(crearAdaptadorJev({ apiKey: "k", fetch: async () => respuesta(null) }).extraer({ texto: "x" }), ExtraccionInvalida);
  await assert.rejects(crearAdaptadorJev({ apiKey: "k", fetch: async () => respuesta({}, 401) }).extraer({ texto: "x" }), ExtraccionInvalida);
  const lento = (url, init) => new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(Object.assign(new Error("abort"), { name: "AbortError" }))));
  await assert.rejects(crearAdaptadorJev({ apiKey: "k", fetch: lento }).extraer({ texto: "x", signalTimeoutMs: 20 }), TimeoutError);
});

test("pipeline: Jev decide con el motor; peligro dudoso nunca baja a P2 sin preguntar", async () => {
  const a = crearAdaptadorJev({ apiKey: "k", fetch: async () => respuesta(base({ peligro_ahora: noul(0.5), tema: choice("convivencia_ruido_vecinos", 0.9) })) });
  const d = await procesar({ texto: "pasa algo raro con mi vecino en Bogotá", session_id: "t", request_id: "t" }, { adaptador: a });
  assert.ok(d.urgencia === "PX" || d.urgencia === "P0", `urgencia ${d.urgencia}`);
});

test("jev: sin clave o con certeza fuera de rango no arranca", () => {
  const prev = process.env.TYPESAFE_API_KEY; delete process.env.TYPESAFE_API_KEY;
  assert.throws(() => crearAdaptadorJev({ fetch: async () => {} }), /TYPESAFE_API_KEY/);
  if (prev) process.env.TYPESAFE_API_KEY = prev;
  assert.throws(() => crearAdaptadorJev({ apiKey: "k", certeza: 0.99 }), /DESI_JEV_CERTEZA/);
});
