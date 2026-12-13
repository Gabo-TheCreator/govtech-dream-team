// webhook.mjs
// Orquestador del webhook de WhatsApp para Desi. NO CONECTADO / referencia. OFF por defecto.
// Une verificación + parseo + dedupe + ida/vuelta SIMULADA hacia Desi. Sin red, sin claves,
// sin enviar mensajes reales. El envío real a Meta lo implementa Freddy en la capa de salida;
// aquí el "envío" es un acuse simulado que solo deja operacional (sin PII, sin relato).
//
// Diseño de acuse rápido: a Meta se le responde 200 de inmediato ("ack") y el procesamiento
// del ciudadano se hace aparte. Así un modelo lento NO provoca reintentos de Meta. En esta
// referencia procesamos en el mismo tick (mock sincrónico), pero la respuesta HTTP al webhook
// es SIEMPRE un ack liviano; la respuesta a Desi se arma y quedaría para la capa de salida.
//
// Bandera DESI_WA_ENABLED: si es false (por defecto), la capa está OFF: se verifica y se
// deduplica, pero NO se procesa ni se arma respuesta. Encender exige la bandera en "true"
// en el servidor.

import { verificarHandshake, verificarFirma } from "./verificacion.mjs";
import { interpretar } from "./parser.mjs";
import { crearDedupe } from "./dedupe.mjs";
import { procesar, logSeguro } from "../ejemplo/index.example.mjs";

// Lee configuración del entorno (solo nombres; valores viven en .env del servidor).
export function configDesdeEnv(env = process.env) {
  return {
    habilitado: (env.DESI_WA_ENABLED ?? "false") === "true",
    verifyToken: env.WHATSAPP_VERIFY_TOKEN ?? "",
    appSecret: env.WHATSAPP_APP_SECRET ?? "",
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID ?? "",
  };
}

// Crea un manejador del webhook con dedupe propio y config dada.
// adaptador: inyectable (mock por defecto vía procesar()). No abre red.
export function crearWebhook(config, opts = {}) {
  const dedupe = opts.dedupe ?? crearDedupe();
  const procesarFn = opts.procesar ?? procesar;

  // GET: handshake de verificación. Devuelve { status, body }.
  function manejarGet(query) {
    const r = verificarHandshake(query, config.verifyToken);
    if (!r.ok) return { status: 403, body: "Forbidden" };
    return { status: 200, body: r.challenge };
  }

  // POST: callback de eventos. rawBody = bytes crudos; firmaHeader = X-Hub-Signature-256.
  // Devuelve SIEMPRE un ack liviano para el transporte + un detalle para pruebas/observabilidad.
  async function manejarPost(rawBody, firmaHeader) {
    // 1) Firma primero: sin firma válida, ni parseamos.
    const f = verificarFirma(rawBody, firmaHeader, config.appSecret);
    if (!f.ok) {
      return { status: 403, body: "Forbidden", detalle: { aceptado: false, motivo: f.motivo } };
    }

    let payload;
    try {
      payload = JSON.parse(Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody));
    } catch {
      // Firma válida pero cuerpo no-JSON: ack 200 igual (no reintentos) pero no procesamos.
      return { status: 200, body: "EVENT_RECEIVED", detalle: { aceptado: false, motivo: "json_invalido" } };
    }

    // 2) Separar estados vs mensajes y filtrar por phone_number_id de Desi.
    const { mensajes, estados, rechazados } = interpretar(payload, config.phoneNumberId);
    const detalle = {
      aceptado: true,
      habilitado: config.habilitado,
      estados: estados.length,
      rechazados: rechazados.length,
      procesados: [],
      duplicados: 0,
      no_soportados: 0,
    };

    for (const msg of mensajes) {
      // 3) Idempotencia por message id (dedupe) ANTES de procesar.
      if (dedupe.yaVisto(msg.id)) {
        detalle.duplicados += 1;
        continue;
      }
      if (!msg.soportado) {
        detalle.no_soportados += 1;
        continue;
      }
      // 4) OFF por defecto: con la bandera apagada, no se procesa ni se responde.
      if (!config.habilitado) {
        detalle.procesados.push({ off: true });
        continue;
      }
      // 5) Ida/vuelta SIMULADA hacia Desi: mapea el mensaje WA a la entrada del pipeline
      //    y corre procesar() con el mock. NUNCA se copia el texto crudo a logs.
      const entrada = aEntradaDesi(msg);
      const decision = await procesarFn(entrada);
      // La "respuesta" a enviar quedaría para la capa de salida de Freddy (envío a Meta).
      // Aquí solo dejamos operacional sin PII + un borrador de respuesta para pruebas.
      detalle.procesados.push({
        wamid: msg.id,
        log: logSeguro(decision),
        respuesta_borrador: decision.texto ?? null, // texto del catálogo/plantilla, no del relato
      });
    }

    // Ack liviano SIEMPRE a Meta para evitar reintentos.
    return { status: 200, body: "EVENT_RECEIVED", detalle };
  }

  return { manejarGet, manejarPost, dedupe };
}

// Mapea un mensaje de WhatsApp a la entrada del contrato de Desi (entrada.schema.json).
// session_id y request_id son opacos y sin PII. El 'from' (número) NO se usa como id en claro:
// se deriva un id opaco por hash para no meter PII en los identificadores.
export function aEntradaDesi(msg) {
  return {
    texto: msg.texto,
    ubicacion_municipal: null, // no se infiere jurisdicción desde el número/IP (Ley 1581)
    session_id: idOpaco(msg.from ?? "anon"),
    request_id: msg.id ?? idOpaco((msg.from ?? "anon") + ":" + (msg.timestamp ?? "")),
    autorizacion_datos: false,
  };
}

// id opaco corto y determinista (no reversible a PII en claro). Sin red.
function idOpaco(semilla) {
  // djb2 simple -> hex. Suficiente para session_id de referencia; en prod, hash con sal en servidor.
  let h = 5381;
  const s = String(semilla);
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "wa_" + h.toString(16);
}
