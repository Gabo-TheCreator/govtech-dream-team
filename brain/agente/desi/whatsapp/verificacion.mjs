// verificacion.mjs
// Verificación del webhook de WhatsApp Cloud (Meta). NO CONECTADO / referencia. OFF por defecto.
// Cubre dos cosas distintas, ambas SIN red:
//   1) GET de verificación (handshake): hub.mode / hub.verify_token / hub.challenge.
//   2) Firma del callback (POST): X-Hub-Signature-256 = "sha256=" + HMAC-SHA256(appSecret, cuerpoCrudo).
//
// Reglas duras:
// - El secreto (WHATSAPP_APP_SECRET) y el verify token (WHATSAPP_VERIFY_TOKEN) viven SOLO en el
//   servidor (.env). Nunca en el cliente, el repo ni los logs. Aquí se reciben por parámetro.
// - La comparación es de tiempo constante (timingSafeEqual) para no filtrar por temporización.
// - La firma se calcula sobre el CUERPO CRUDO (bytes tal cual llegaron), no sobre el JSON reparseado:
//   reserializar cambiaría bytes y rompería la firma. El transporte debe pasar el raw body.

import { createHmac, timingSafeEqual } from "node:crypto";

// --- 1) Handshake GET de verificación ---------------------------------------
// Meta llama GET /webhook?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...
// Si mode=subscribe y el token coincide con el nuestro, devolvemos el challenge tal cual.
export function verificarHandshake(query, verifyToken) {
  if (!verifyToken) return { ok: false, motivo: "verify_token_no_configurado" };
  const mode = query?.["hub.mode"];
  const token = query?.["hub.verify_token"];
  const challenge = query?.["hub.challenge"];
  if (mode !== "subscribe") return { ok: false, motivo: "modo_invalido" };
  if (typeof token !== "string" || !comparaSegura(token, verifyToken)) {
    return { ok: false, motivo: "verify_token_no_coincide" };
  }
  if (typeof challenge !== "string" || challenge.length === 0) {
    return { ok: false, motivo: "challenge_vacio" };
  }
  // Se responde el challenge en texto plano con 200.
  return { ok: true, challenge };
}

// --- 2) Firma del callback POST ---------------------------------------------
// header: "sha256=<hex>". rawBody: Buffer o string con los bytes EXACTOS del cuerpo.
export function verificarFirma(rawBody, header, appSecret) {
  if (!appSecret) return { ok: false, motivo: "app_secret_no_configurado" };
  if (typeof header !== "string" || !header.startsWith("sha256=")) {
    return { ok: false, motivo: "firma_ausente_o_mal_formada" };
  }
  const recibido = header.slice("sha256=".length).trim();
  const cuerpo = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody ?? "", "utf8");
  const esperado = createHmac("sha256", appSecret).update(cuerpo).digest("hex");
  if (!comparaSeguraHex(recibido, esperado)) {
    return { ok: false, motivo: "firma_no_coincide" };
  }
  return { ok: true };
}

// Calcula la firma (útil en tests para generar el header de un cuerpo sintético).
export function firmar(rawBody, appSecret) {
  const cuerpo = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody ?? "", "utf8");
  return "sha256=" + createHmac("sha256", appSecret).update(cuerpo).digest("hex");
}

// Comparación de strings en tiempo constante (longitudes posiblemente distintas).
function comparaSegura(a, b) {
  const ba = Buffer.from(String(a), "utf8");
  const bb = Buffer.from(String(b), "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

// Comparación de dos hex en tiempo constante (longitudes posiblemente distintas).
function comparaSeguraHex(a, b) {
  if (!/^[0-9a-f]*$/i.test(a) || !/^[0-9a-f]*$/i.test(b)) return false;
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (ba.length !== bb.length || ba.length === 0) return false;
  return timingSafeEqual(ba, bb);
}
