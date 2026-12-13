// webhook.test.mjs
// Pruebas de la capa WhatsApp de Desi. Sin red, sin claves, sin mensajes reales.
//   node --test brain/agente/desi/whatsapp/
// Cubre: handshake GET, firma X-Hub-Signature-256, filtro por phone_number_id,
// estados vs mensajes, idempotencia por message id, ida/vuelta simulada, bandera OFF.

import { test } from "node:test";
import assert from "node:assert/strict";

import { verificarHandshake, verificarFirma, firmar } from "./verificacion.mjs";
import { interpretar } from "./parser.mjs";
import { crearDedupe } from "./dedupe.mjs";
import { crearWebhook, aEntradaDesi } from "./webhook.mjs";

const PHONE_ID = "1331324870072089"; // número de Desi (+57 311 764 0303)
const OTRO_PHONE_ID = "9999999999999"; // p. ej. Leodora u otro producto de la misma app
const SECRET = "secreto-de-prueba-solo-en-test"; // sintético, no es un secreto real
const VERIFY = "verify-token-de-prueba";

const config = { habilitado: false, verifyToken: VERIFY, appSecret: SECRET, phoneNumberId: PHONE_ID };

// --- helpers de payload sintético ------------------------------------------
function payloadMensaje({ phoneId = PHONE_ID, id = "wamid.AAA", texto = "Mi vecino pone música a todo volumen de madrugada" } = {}) {
  return {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "WABA_ID",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: { display_phone_number: "+57 311 764 0303", phone_number_id: phoneId },
              contacts: [{ wa_id: "573000000000" }],
              messages: [{ from: "573000000000", id, timestamp: "1700000000", type: "text", text: { body: texto } }],
            },
          },
        ],
      },
    ],
  };
}

function payloadEstado({ phoneId = PHONE_ID, id = "wamid.STATUS", status = "delivered" } = {}) {
  return {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "WABA_ID",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: { display_phone_number: "+57 311 764 0303", phone_number_id: phoneId },
              statuses: [{ id, status, recipient_id: "573000000000", timestamp: "1700000001" }],
            },
          },
        ],
      },
    ],
  };
}

function conFirma(payload) {
  const raw = Buffer.from(JSON.stringify(payload), "utf8");
  return { raw, header: firmar(raw, SECRET) };
}

// --- 1) Handshake GET -------------------------------------------------------
test("GET handshake: token correcto devuelve el challenge", () => {
  const r = verificarHandshake({ "hub.mode": "subscribe", "hub.verify_token": VERIFY, "hub.challenge": "12345" }, VERIFY);
  assert.equal(r.ok, true);
  assert.equal(r.challenge, "12345");
});

test("GET handshake: token incorrecto se rechaza", () => {
  const r = verificarHandshake({ "hub.mode": "subscribe", "hub.verify_token": "otro", "hub.challenge": "12345" }, VERIFY);
  assert.equal(r.ok, false);
});

test("GET handshake: modo distinto de subscribe se rechaza", () => {
  const r = verificarHandshake({ "hub.mode": "unsubscribe", "hub.verify_token": VERIFY, "hub.challenge": "x" }, VERIFY);
  assert.equal(r.ok, false);
});

test("webhook.manejarGet: ok=200 challenge, mal=403", () => {
  const wh = crearWebhook(config);
  assert.deepEqual(wh.manejarGet({ "hub.mode": "subscribe", "hub.verify_token": VERIFY, "hub.challenge": "ok" }), { status: 200, body: "ok" });
  assert.equal(wh.manejarGet({ "hub.mode": "subscribe", "hub.verify_token": "mal", "hub.challenge": "ok" }).status, 403);
});

// --- 2) Firma X-Hub-Signature-256 ------------------------------------------
test("firma: cuerpo firmado correctamente verifica", () => {
  const raw = Buffer.from('{"a":1}', "utf8");
  const header = firmar(raw, SECRET);
  assert.equal(verificarFirma(raw, header, SECRET).ok, true);
});

test("firma: cuerpo alterado NO verifica", () => {
  const raw = Buffer.from('{"a":1}', "utf8");
  const header = firmar(raw, SECRET);
  assert.equal(verificarFirma(Buffer.from('{"a":2}', "utf8"), header, SECRET).ok, false);
});

test("firma: secreto distinto NO verifica", () => {
  const raw = Buffer.from('{"a":1}', "utf8");
  const header = firmar(raw, SECRET);
  assert.equal(verificarFirma(raw, header, "otro-secreto").ok, false);
});

test("firma: header ausente o mal formado se rechaza", () => {
  assert.equal(verificarFirma(Buffer.from("x"), undefined, SECRET).ok, false);
  assert.equal(verificarFirma(Buffer.from("x"), "md5=abcd", SECRET).ok, false);
});

test("webhook.manejarPost: firma inválida -> 403 sin procesar", async () => {
  const wh = crearWebhook(config);
  const r = await wh.manejarPost(Buffer.from(JSON.stringify(payloadMensaje())), "sha256=deadbeef");
  assert.equal(r.status, 403);
  assert.equal(r.detalle.aceptado, false);
});

// --- 3) Filtro por phone_number_id -----------------------------------------
test("parser: rechaza eventos de otro phone_number_id (aísla de Leodora/otros)", () => {
  const r = interpretar(payloadMensaje({ phoneId: OTRO_PHONE_ID }), PHONE_ID);
  assert.equal(r.mensajes.length, 0);
  assert.equal(r.rechazados.length, 1);
  assert.equal(r.rechazados[0].motivo, "phone_number_id_distinto");
});

test("parser: acepta eventos del phone_number_id de Desi", () => {
  const r = interpretar(payloadMensaje({ phoneId: PHONE_ID }), PHONE_ID);
  assert.equal(r.mensajes.length, 1);
  assert.equal(r.mensajes[0].phone_number_id, PHONE_ID);
});

// --- 4) Estados vs mensajes -------------------------------------------------
test("parser: separa statuses (no entran a Desi) de mensajes", () => {
  const r = interpretar(payloadEstado(), PHONE_ID);
  assert.equal(r.estados.length, 1);
  assert.equal(r.mensajes.length, 0);
  assert.equal(r.estados[0].status, "delivered");
});

// --- 5) Idempotencia por message id ----------------------------------------
test("dedupe: el mismo id solo pasa una vez", () => {
  const d = crearDedupe();
  assert.equal(d.yaVisto("wamid.X"), false);
  assert.equal(d.yaVisto("wamid.X"), true);
  assert.equal(d.yaVisto("wamid.Y"), false);
});

test("webhook.manejarPost: evento repetido (mismo wamid) se cuenta como duplicado", async () => {
  const wh = crearWebhook({ ...config, habilitado: true });
  const p = payloadMensaje({ id: "wamid.DUP" });
  const { raw, header } = conFirma(p);
  const r1 = await wh.manejarPost(raw, header);
  const r2 = await wh.manejarPost(raw, header);
  assert.equal(r1.detalle.procesados.length, 1);
  assert.equal(r2.detalle.duplicados, 1);
  assert.equal(r2.detalle.procesados.length, 0);
});

// --- 6) Ida/vuelta simulada hacia Desi -------------------------------------
test("webhook.manejarPost: mensaje de ruido enruta por el pipeline mock (ack 200)", async () => {
  const wh = crearWebhook({ ...config, habilitado: true });
  const { raw, header } = conFirma(payloadMensaje({ id: "wamid.RUIDO" }));
  const r = await wh.manejarPost(raw, header);
  assert.equal(r.status, 200);
  assert.equal(r.body, "EVENT_RECEIVED");
  assert.equal(r.detalle.procesados.length, 1);
  const log = r.detalle.procesados[0].log;
  assert.ok(log.regla_id, "debe traer regla_id del motor de reglas");
  assert.ok(typeof r.detalle.procesados[0].respuesta_borrador === "string");
});

test("webhook.manejarPost: peligro explícito -> R01/P0 por el pipeline", async () => {
  const wh = crearWebhook({ ...config, habilitado: true });
  const { raw, header } = conFirma(payloadMensaje({ id: "wamid.PELIGRO", texto: "alguien está intentando entrar a la fuerza a mi casa" }));
  const r = await wh.manejarPost(raw, header);
  assert.equal(r.detalle.procesados[0].log.regla_id, "R01");
  assert.equal(r.detalle.procesados[0].log.urgencia, "P0");
});

test("aEntradaDesi: no mete el número en claro; cumple el contrato mínimo", () => {
  const e = aEntradaDesi({ id: "wamid.Z", from: "573001112233", timestamp: "1", texto: "hola", soportado: true });
  assert.ok(!JSON.stringify(e).includes("573001112233"), "el número (PII) no debe ir en la entrada");
  assert.equal(typeof e.texto, "string");
  assert.equal(e.ubicacion_municipal, null);
  assert.equal(e.autorizacion_datos, false);
});

// --- 7) Bandera OFF por defecto --------------------------------------------
test("OFF por defecto: con DESI_WA_ENABLED=false no se procesa el mensaje", async () => {
  const wh = crearWebhook({ ...config, habilitado: false });
  const { raw, header } = conFirma(payloadMensaje({ id: "wamid.OFF" }));
  const r = await wh.manejarPost(raw, header);
  assert.equal(r.status, 200);
  assert.equal(r.detalle.habilitado, false);
  assert.deepEqual(r.detalle.procesados, [{ off: true }]);
});

// --- extra: payload ajeno / cuerpo no-JSON ---------------------------------
test("parser: payload que no es de whatsapp_business_account se ignora", () => {
  const r = interpretar({ object: "otra_cosa" }, PHONE_ID);
  assert.equal(r.mensajes.length, 0);
  assert.equal(r.ignorados.length, 1);
});

test("webhook.manejarPost: cuerpo no-JSON con firma válida -> ack 200 sin procesar", async () => {
  const wh = crearWebhook({ ...config, habilitado: true });
  const raw = Buffer.from("no-es-json", "utf8");
  const header = firmar(raw, SECRET);
  const r = await wh.manejarPost(raw, header);
  assert.equal(r.status, 200);
  assert.equal(r.detalle.aceptado, false);
  assert.equal(r.detalle.motivo, "json_invalido");
});
