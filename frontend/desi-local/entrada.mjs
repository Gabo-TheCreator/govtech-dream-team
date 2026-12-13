// entrada.mjs — Desi dentro del navegador, sin servidor y sin claves.
//
// Se empaqueta con construir.mjs en un solo archivo (desi-local.js). Ese archivo atiende,
// dentro de la página, las mismas dos rutas que frontend/servidor.mjs:
//   GET  api/salud  -> { ok: true, desi: true, local: true }
//   POST api/desi   -> lo mismo que el servicio: { mensajes, decision, solicitud, ... }
// Así la aplicación de Gabriel (desi-servicio.js) funciona igual, sin tocarla, dentro de un
// artefacto de claude.ai o abierta desde cualquier servidor de archivos.
//
// Desi corre con sus reglas y planes fijos (sin modelo): process.env está vacío, así que
// adaptadorPorDefecto() cae al clasificador de respaldo. Nada sale de la página.
import { manejar } from "../../brain/agente/desi/servicio/servidor.mjs";

const MAX_TEXTO = 8000;

function idAlAzar() {
  try { return crypto.randomUUID(); } catch { return "req_" + Math.random().toString(16).slice(2); }
}

/** Igual que entradaDe() de frontend/servidor.mjs. */
export function entradaDe(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) return null;
  if (!Object.keys(cuerpo).every((k) => ["texto", "session_id", "autorizacion_datos"].includes(k))) return null;
  const { texto, session_id: sesion, autorizacion_datos: autorizo } = cuerpo;
  if (typeof texto !== "string" || !texto.trim() || texto.length > MAX_TEXTO) return null;
  if (typeof sesion !== "string" || !/^[A-Za-z0-9_-]{8,128}$/.test(sesion)) return null;
  if (autorizo !== undefined && typeof autorizo !== "boolean") return null;
  return { texto, ubicacion_municipal: null, session_id: sesion, request_id: idAlAzar(), autorizacion_datos: autorizo === true };
}

export async function preguntar(cuerpo) {
  const entrada = entradaDe(cuerpo);
  if (!entrada) return { status: 400, cuerpo: { error: "entrada_invalida" } };
  try {
    return await manejar(entrada, {});
  } catch {
    return { status: 500, cuerpo: { error: "interno" } };
  }
}

function respuesta(status, cuerpo) {
  return new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
}

function rutaDe(url) {
  try { return new URL(String(url), location.href).pathname; } catch { return String(url); }
}

// Intercepta solo api/salud y api/desi; todo lo demás sigue a la red como siempre.
const fetchOriginal = globalThis.fetch ? globalThis.fetch.bind(globalThis) : null;
globalThis.fetch = async function (recurso, opciones = {}) {
  const url = typeof recurso === "string" || recurso instanceof URL ? recurso : recurso?.url;
  const ruta = rutaDe(url);
  if (/(^|\/)api\/salud$/.test(ruta)) return respuesta(200, { ok: true, desi: true, local: true });
  if (/(^|\/)api\/desi$/.test(ruta)) {
    let cuerpo;
    try { cuerpo = JSON.parse(opciones.body ?? (await recurso.text?.()) ?? ""); } catch { return respuesta(400, { error: "json_invalido" }); }
    const r = await preguntar(cuerpo);
    return respuesta(r.status, r.cuerpo);
  }
  if (!fetchOriginal) throw new TypeError("fetch no disponible");
  return fetchOriginal(recurso, opciones);
};

globalThis.DesiLocal = { preguntar, entradaDe, version: "__VERSION__" };
