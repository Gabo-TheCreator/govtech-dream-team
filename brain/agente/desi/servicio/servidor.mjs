// servidor.mjs
// Servicio HTTP de Desi: el destino del gateway de WhatsApp de Esteban (PR 17).
//   POST /v1/desi/procesar   cuerpo = contratos/entrada.schema.json
//     -> 200 { version_contrato, mensajes: [texto], decision: {log sin PII}, ms }
//   POST /v1/desi/guion      cuerpo = { request_id, direccion, reiterado? }
//     -> 200 { version_contrato, request_id, mensajes: [guion] }   (solo dirección; ver guion.mjs)
//   POST /v1/desi/borrador   cuerpo = { request_id, solicitud, hechos:[...], ediciones?:[...] }
//     -> 200 { explicacion, borrador:{asunto,cuerpo}, mensajes, hechos, cambios } (ver borrador.mjs)
//   GET  /salud              -> 200 { ok: true }
// Sin dependencias (node:http). No persiste nada. No envía a WhatsApp: devuelve los
// mensajes para que el gateway los envíe (el gateway es quien conoce el número).
//
// Variables: PORT (8787), DESI_ENABLED, OPENAI_API_KEY / GEMINI_API_KEY (ver .env.example),
// DESI_SERVICE_TOKEN (opcional: si está, exige el header X-Desi-Token).
//
// Uso: node --env-file=.env brain/agente/desi/servicio/servidor.mjs

import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { procesar, logSeguro, municipioDe, etiquetasDe } from "../ejemplo/index.example.mjs";
import { recordar, previo, continuar } from "./sesion.mjs";
import { validar } from "../ejemplo/validador.mjs";
import { armarMensaje, mensajeDespues } from "./mensaje.mjs";
import { enriquecerConCroma } from "../ejemplo/croma-cache.mjs";
import { guionPolicia } from "./guion.mjs";
import { armarBorrador } from "./borrador.mjs";
import { planPara, mensajePlan, solicitudPara } from "../ejemplo/planes.mjs";
import { rutaPara, mensajesRuta, consultorioPara, textoConsultorio, hayConsultorios, PREGUNTA_MUNICIPIO_CONSULTORIO, sedePara, haySedePara, textoSede, ciudadEn, preguntaUbicacion } from "../ejemplo/legalapp.mjs";
import { PREGUNTA_SEDE } from "../ejemplo/motor-reglas.mjs";
import { frasePuerta } from "../ejemplo/puertas.mjs";

const ENTRADA = JSON.parse(readFileSync(new URL("../contratos/entrada.schema.json", import.meta.url), "utf8"));
const MAX_BYTES = 16 * 1024; // un mensaje de WhatsApp cabe de sobra
export const VERSION_CONTRATO = "v1";

function tokenOk(req) {
  const esperado = process.env.DESI_SERVICE_TOKEN;
  if (!esperado) return true;
  const dado = Buffer.from(String(req.headers["x-desi-token"] ?? ""));
  const e = Buffer.from(esperado);
  return dado.length === e.length && timingSafeEqual(dado, e);
}

function json(res, status, cuerpo) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(cuerpo));
}

function leerCuerpo(req) {
  return new Promise((ok, mal) => {
    const trozos = [];
    let n = 0;
    req.on("data", (c) => {
      n += c.length;
      if (n <= MAX_BYTES) trozos.push(c); // lo que pase del límite se descarta sin guardarlo
    });
    req.on("end", () => (n > MAX_BYTES ? mal(Object.assign(new Error("cuerpo_grande"), { status: 413 })) : ok(Buffer.concat(trozos).toString("utf8"))));
    req.on("error", mal);
  });
}

/** Lógica pura, sin HTTP: útil para pruebas y para otro transporte. */
export async function manejar(entrada, opts = {}) {
  const t0 = performance.now();
  const errores = validar(entrada, ENTRADA, ENTRADA, "$", []);
  if (errores.length) return { status: 400, cuerpo: { error: "entrada_invalida" } };
  // Datos oficiales del caché de Croma (sin red); opts.croma permite inyectar otro caché en pruebas.
  // Los contactos del caché son de entidades de Bogotá: solo si la persona está en Bogotá.
  let base = await procesar(entrada, opts);
  let etiquetas = etiquetasDe(base);
  // Continuar la conversación: si este mensaje solo no se entiende (R09) y viene después
  // de otro, se decide con el contexto anterior (solo etiquetas, nunca el relato).
  const antes = previo(entrada.session_id);
  // Después de dar una puerta y preguntar el municipio, la persona solo dice dónde está:
  // la sede de esa puerta en su ciudad (o que no hay una registrada), sin repetir todo.
  const dondeAntes = `${entrada.texto} ${entrada.ubicacion_municipal?.municipio ?? ""} ${entrada.ubicacion_municipal?.localidad ?? ""}`;
  if (antes?.puerta && base.regla_id === "R09" && base.urgencia !== "P0" && ciudadEn(dondeAntes)) {
    const s = sedePara(antes.puerta, dondeAntes);
    recordar(entrada.session_id, { urgencia: antes.urgencia, puerta: antes.puerta, razon_codigo: antes.razon }, antes.etiquetas);
    const texto = s ? textoSede(s) : `No tengo registrada una sede de ${frasePuerta(antes.puerta)} en ese municipio. En la alcaldía o en la Personería te dicen dónde queda.`;
    return { status: 200, cuerpo: { version_contrato: VERSION_CONTRATO, request_id: entrada.request_id, mensajes: [texto], decision: { ...logSeguro(base), puerta: antes.puerta, sede: !!s }, ms: Math.round(performance.now() - t0) } };
  }
  // Después de "no tengo certeza", la persona dice su municipio o localidad: el consultorio
  // jurídico más cercano de la tabla fija (no se guarda el municipio en la sesión).
  const sinCerteza = (d) => d?.razon_codigo === "sin_certeza_remitir_persona" || d?.razon === "sin_certeza_remitir_persona";
  if (antes && sinCerteza(antes) && base.urgencia !== "P0" && !base.puerta) {
    const c = consultorioPara(`${entrada.texto} ${entrada.ubicacion_municipal?.municipio ?? ""} ${entrada.ubicacion_municipal?.localidad ?? ""}`);
    if (c) {
      recordar(entrada.session_id, base, null);
      return { status: 200, cuerpo: { version_contrato: VERSION_CONTRATO, request_id: entrada.request_id, mensajes: [textoConsultorio(c)], decision: { ...logSeguro(base), remitio_persona: true, consultorio: true }, ms: Math.round(performance.now() - t0) } };
    }
  }
  if (antes && base.regla_id === "R09" && base.urgencia !== "P0") {
    const sigue = continuar(antes, entrada.texto);
    if (sigue) { base = sigue; etiquetas = { ...(antes.etiquetas ?? {}), municipio_explicito: municipioDe(base) ?? antes.etiquetas?.municipio_explicito ?? null }; }
  }
  recordar(entrada.session_id, base, etiquetas);
  const enBogota = /bogot/i.test(municipioDe(base) ?? etiquetas?.municipio_explicito ?? "");
  let decision = enBogota ? enriquecerConCroma(base, opts.croma) : base;
  // Sede de la puerta en la ciudad que la persona escribió (tabla fija de LegalApp). Si no hay
  // sedes para esa puerta, no se pregunta el municipio "para darte la sede": no se promete de más.
  const dondeEsta = `${entrada.texto} ${entrada.ubicacion_municipal?.municipio ?? ""} ${entrada.ubicacion_municipal?.localidad ?? ""}`;
  const sede = decision.puerta && decision.urgencia !== "P0" ? sedePara(decision.puerta, dondeEsta) : null;
  if (decision.pregunta === PREGUNTA_SEDE) {
    // Se pide la ubicación (WhatsApp la comparte con permiso) y, si no, que la escriba.
    decision = { ...decision, pregunta: sede || !haySedePara(decision.puerta) ? null : preguntaUbicacion(decision.puerta) };
  }
  const m = armarMensaje(decision);
  const despues = mensajeDespues(decision);
  // Ruta de LegalApp tal cual, una vez elegida la puerta (no en emergencias).
  // Plan fijo (planes/planes.json) primero; si la puerta no tiene plan, la ruta de LegalApp tal cual.
  const plan = decision.puerta && decision.urgencia !== "P0" ? mensajePlan(planPara(decision.puerta, entrada.texto)) : null;
  const literal = plan ? [plan] : decision.puerta && decision.urgencia !== "P0" ? mensajesRuta(rutaPara(decision.puerta, entrada.texto)) : [];
  // Sin certeza: el consultorio jurídico más cercano (si dijo dónde está) o la pregunta.
  let remision = null;
  if (sinCerteza(decision) && hayConsultorios()) {
    const c = consultorioPara(dondeEsta);
    remision = c ? textoConsultorio(c) : PREGUNTA_MUNICIPIO_CONSULTORIO;
  }
  return {
    status: 200,
    cuerpo: {
      version_contrato: VERSION_CONTRATO,
      request_id: entrada.request_id,
      mensajes: [m.texto, despues, ...literal, sede ? textoSede(sede) : null, remision].filter(Boolean),
      // Para el correo a la entidad (lo arma el gateway): entidad, petición formal y base legal.
      // Los hechos van en palabras de la persona (el gateway los tiene); NUNCA el texto de Desi.
      solicitud: solicitudPara(decision, entrada.texto),
      decision: { ...logSeguro(decision), uso_plantilla: m.uso_plantilla, fallas_guardia: m.fallas },
      ms: Math.round(performance.now() - t0),
    },
  };
}

/** Guion para la policía: solo con la dirección. Nada de esto se loguea. */
export function manejarGuion(cuerpo) {
  const ok = cuerpo && typeof cuerpo === "object" && typeof cuerpo.request_id === "string" && cuerpo.request_id.length <= 120
    && (cuerpo.reiterado === undefined || typeof cuerpo.reiterado === "boolean")
    && Object.keys(cuerpo).every((k) => ["request_id", "direccion", "reiterado"].includes(k));
  const g = ok ? guionPolicia({ direccion: cuerpo.direccion, reiterado: cuerpo.reiterado }) : null;
  if (!g) return { status: 400, cuerpo: { error: "entrada_invalida" } };
  return { status: 200, cuerpo: { version_contrato: VERSION_CONTRATO, request_id: cuerpo.request_id, mensajes: [g.texto] } };
}

/** Borrador para el correo de la persona (ella lo reenvía) y "Editar". Nada de esto se loguea. */
export function manejarBorrador(cuerpo) {
  const CLAVES_SOL = ["puerta", "plan_id", "entidad", "asunto", "peticion", "explicacion", "base_legal", "envio"];
  const esLista = (x) => Array.isArray(x) && x.length <= 20 && x.every((h) => typeof h === "string" && h.length <= 1500);
  const ok = cuerpo && typeof cuerpo === "object" && typeof cuerpo.request_id === "string" && cuerpo.request_id.length <= 120
    && Object.keys(cuerpo).every((k) => ["request_id", "solicitud", "hechos", "ediciones"].includes(k))
    && cuerpo.solicitud && typeof cuerpo.solicitud === "object" && Object.keys(cuerpo.solicitud).every((k) => CLAVES_SOL.includes(k))
    && esLista(cuerpo.hechos) && (cuerpo.ediciones === undefined || esLista(cuerpo.ediciones));
  const b = ok ? armarBorrador(cuerpo) : null;
  if (!b) return { status: 400, cuerpo: { error: "entrada_invalida" } };
  return { status: 200, cuerpo: { version_contrato: VERSION_CONTRATO, request_id: cuerpo.request_id, ...b } };
}

export function crearServidor(opts = {}) {
  return createServer(async (req, res) => {
    try {
      if (req.method === "GET" && req.url === "/salud") return json(res, 200, { ok: true });
      const rutas = ["/v1/desi/procesar", "/v1/desi/guion", "/v1/desi/borrador"];
      if (req.method !== "POST" || !rutas.includes(req.url)) return json(res, 404, { error: "no_existe" });
      if (!tokenOk(req)) return json(res, 401, { error: "token" });
      let entrada;
      try {
        entrada = JSON.parse(await leerCuerpo(req));
      } catch (e) {
        return json(res, e.status ?? 400, { error: e.status ? "cuerpo_grande" : "json_invalido" });
      }
      if (req.url === "/v1/desi/borrador") {
        const b = manejarBorrador(entrada);
        return json(res, b.status, b.cuerpo); // sin log: trae los hechos de la persona
      }
      if (req.url === "/v1/desi/guion") {
        const g = manejarGuion(entrada);
        return json(res, g.status, g.cuerpo); // sin log: el cuerpo trae la dirección
      }
      const r = await manejar(entrada, opts);
      // Log operacional sin relato ni PII.
      if (r.status === 200) console.log(JSON.stringify({ evento: "desi_procesar", ...r.cuerpo.decision, ms: r.cuerpo.ms }));
      return json(res, r.status, r.cuerpo);
    } catch {
      // Nunca se devuelve el error crudo (puede traer eco del relato).
      return json(res, 500, { error: "interno" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const puerto = Number(process.env.PORT ?? 8787);
  crearServidor().listen(puerto, () => console.log(`[Desi] escuchando en :${puerto} (DESI_ENABLED=${process.env.DESI_ENABLED ?? "false"})`));
}
