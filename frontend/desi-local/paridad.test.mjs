// paridad.test.mjs — desi-local.js (Desi empaquetado para el navegador) responde lo mismo
// que el servicio de Node en los 60 casos del banco. node --test frontend/desi-local/paridad.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { manejar } from "../../brain/agente/desi/servicio/servidor.mjs";

const RAIZ = new URL("../../", import.meta.url);
const ctx = { console, URL, Response, crypto, location: { href: "https://artefacto.test/" }, Headers, performance, structuredClone, setTimeout, clearTimeout };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("frontend/referencia/js/desi-local.js", RAIZ), "utf8"), ctx);
const casos = readFileSync(new URL("brain/agente/desi/eval/casos-esperados.jsonl", RAIZ), "utf8").trim().split("\n").map(JSON.parse);
const clave = (x) => JSON.stringify([x.mensajes, x.solicitud, x.decision?.urgencia, x.decision?.puerta, x.decision?.regla_id]);

test("api/salud responde que Desi está, en local", async () => {
  assert.deepEqual(await (await ctx.fetch("api/salud")).json(), { ok: true, desi: true, conversaciones: true, local: true });
});

test("api/desi rechaza una entrada mala", async () => {
  const r = await ctx.fetch("api/desi", { method: "POST", body: JSON.stringify({ texto: "hola", session_id: "x", otra: 1 }) });
  assert.equal(r.status, 400);
});

test("los 60 casos: igual que el servicio de Node", async () => {
  for (const [i, c] of casos.entries()) {
    const sid = "web_par" + String(i).padStart(6, "0");
    const a = (await manejar({ texto: c.relato, ubicacion_municipal: null, session_id: sid + "n", request_id: "x", autorizacion_datos: false }, {})).cuerpo;
    const r = await ctx.fetch("api/desi", { method: "POST", body: JSON.stringify({ texto: c.relato, session_id: sid + "b" }) });
    assert.equal(clave(await r.json()), clave(a), c.id);
  }
});
