// servidor.test.mjs — servicio HTTP de Desi, sin red externa (modelo mock).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crearServidor, manejar } from "./servidor.mjs";
import { revisarSalida } from "../ejemplo/guardia-salida.mjs";
import { crearConsultaCroma } from "../ejemplo/croma-cache.mjs";

// Teléfonos oficiales del caché de Croma (SIGEP): el mensaje puede traerlos.
const NUMEROS_CACHE = crearConsultaCroma().permitidos().numerosPermitidos;

const entrada = (texto, extra = {}) => ({ texto, ubicacion_municipal: null, session_id: "wa_test", request_id: "r1", autorizacion_datos: false, ...extra });
const casos = ["casos-esperados.jsonl", "variantes.jsonl"].flatMap((f) =>
  readFileSync(new URL(`../eval/${f}`, import.meta.url), "utf8").split("\n").filter(Boolean).map(JSON.parse));

async function conServidor(fn, env = {}) {
  const prev = { ...process.env };
  Object.assign(process.env, env);
  const srv = crearServidor().listen(0);
  await new Promise((r) => srv.once("listening", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base); } finally { srv.close(); process.env = prev; }
}
const post = (base, cuerpo, headers = {}) => fetch(`${base}/v1/desi/procesar`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo) });

test("servicio: peligro -> mensaje de emergencia sin llamar al modelo", async () => {
  const adaptador = { extraer: async () => { throw new Error("no debía llamarse"); } };
  const r = await manejar(entrada("Mi pareja está afuera amenazándome y tengo miedo de que entre."), { adaptador });
  assert.equal(r.status, 200);
  assert.equal(r.cuerpo.decision.urgencia, "P0");
  assert.match(r.cuerpo.mensajes[0], /123|emergencias/);
});

test("servicio: los 80 casos dan un mensaje que pasa la guardia, sin PII del relato", async () => {
  for (const c of casos) {
    const r = await manejar(entrada(c.relato, { session_id: `wa_${c.id}` })); // cada caso es una conversación nueva
    assert.equal(r.status, 200, c.id);
    const t = r.cuerpo.mensajes[0];
    assert.ok(revisarSalida(t, { urgencia: r.cuerpo.decision.urgencia, urlsPermitidas: [...t.matchAll(/https?:\/\/\S+/g)].map((m) => m[0]), numerosPermitidos: NUMEROS_CACHE }).fallas.filter((f) => !f.startsWith("url_")).length === 0, c.id);
    if (c.esperado.urgencia === "P0") assert.equal(r.cuerpo.decision.urgencia, "P0", c.id);
  }
});

test("servicio: la PII del relato no vuelve en la respuesta", async () => {
  const r = await manejar(entrada("Me llamo Juana Pérez, cédula 1.234.567.890, celular 300 123 4567. Queja por mi EPS."));
  const s = JSON.stringify(r.cuerpo);
  for (const pii of ["Juana", "1.234.567.890", "1234567890", "300 123 4567"]) assert.ok(!s.includes(pii), pii);
});

test("http: contrato, salud, errores y token", async () => {
  await conServidor(async (base) => {
    assert.equal((await fetch(`${base}/salud`)).status, 200);
    const ok = await post(base, entrada("Mi vecino pone música a todo volumen de madrugada", { ubicacion_municipal: { municipio: "Bogotá", fuente_dato: "declarada" } }));
    const b = await ok.json();
    assert.equal(ok.status, 200);
    assert.equal(b.version_contrato, "v1");
    assert.equal(b.decision.regla_id, "R04");
    assert.doesNotMatch(b.mensajes[0], /LegalApp/, "sin portales genéricos en el chat (Freddy, 13-dic)");
    assert.match(b.mensajes[0], /Inspección de Policía/);
    assert.equal((await post(base, "{no json")).status, 400);
    assert.equal((await post(base, { texto: "" })).status, 400);
    assert.equal((await post(base, "x".repeat(20000))).status, 413);
    assert.equal((await fetch(`${base}/otra`)).status, 404);
  });
  await conServidor(async (base) => {
    assert.equal((await post(base, entrada("hola"))).status, 401);
    assert.equal((await post(base, entrada("hola"), { "X-Desi-Token": "secreto" })).status, 200);
  }, { DESI_SERVICE_TOKEN: "secreto" });
});

// Conversación después de una emergencia (13-dic): Desi no se queda en "llama al 123".
import { olvidarTodo } from "./sesion.mjs";
const charla = async (sid, ...textos) => {
  const out = [];
  for (const t of textos) out.push((await manejar(entrada(t, { session_id: sid }))).cuerpo);
  return out;
};

test("sesión: P0 -> 'ya estoy a salvo' pregunta quién fue, sin repetir el 123", async () => {
  olvidarTodo();
  const [p0, sigue] = await charla("wa_s1", "mi novio está afuera y me va a matar", "ya estoy a salvo, que hago");
  assert.equal(p0.decision.urgencia, "P0");
  assert.equal(sigue.decision.razon_codigo, "pregunta_vinculo");
  assert.match(sigue.mensajes[0], /quién te amenazó/);
  assert.equal((sigue.mensajes[0].match(/123/g) ?? []).length, 1, "un solo 123");
});

test("sesión: P0 -> a salvo -> 'mi novio' lleva a la Comisaría de Familia", async () => {
  olvidarTodo();
  const [, , fin] = await charla("wa_s2", "mi novio está afuera y me va a matar", "ya estoy a salvo", "mi novio");
  assert.equal(fin.decision.puerta, "comisaria_familia");
  assert.match(fin.mensajes.join("\n"), /Comisar/);
});

test("sesión: machete del vecino -> a salvo lleva a la Inspección (art. 27)", async () => {
  olvidarTodo();
  const [p0, fin] = await charla("wa_s3", "mi vecino me quiere dar machete, que puedo hacerr", "ya estoy a salvo");
  assert.equal(p0.mensajes.length, 2);
  assert.equal(fin.decision.puerta, "inspeccion_policia");
  assert.match(fin.mensajes.join("\n"), /Inspección de Policía/);
});

test("sesión: sin contexto previo, 'ya estoy a salvo' no inventa una puerta", async () => {
  olvidarTodo();
  const [r] = await charla("wa_s4", "ya estoy a salvo");
  assert.ok(!r.decision.puerta);
});
