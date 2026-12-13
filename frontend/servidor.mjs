// servidor.mjs — La aplicación del ciudadano con Desi de verdad, en un solo proceso.
//
// Hace dos cosas:
//   1. Sirve los archivos de frontend/referencia/ (la interfaz).
//   2. Atiende POST /api/desi y le pasa el mensaje a Desi.
//
// Desi no se toca: se usa `manejar`, la lógica sin HTTP que exporta
// brain/agente/desi/servicio/servidor.mjs («útil para pruebas y para otro transporte»).
// Este archivo es ese otro transporte: el navegador. Como la interfaz y Desi salen del
// mismo origen, no hace falta abrirle permisos entre sitios al servicio.
//
// Arrancar, desde la raíz del repositorio (Node 22 o más, sin dependencias):
//   node --env-file-if-exists=.env frontend/servidor.mjs          # escucha en :8790
// Con las claves del modelo en .env, Desi usa el modelo; sin ellas, responde con sus reglas.
//
// Rutas:
//   GET  /api/salud   { ok: true, desi: true }
//   POST /api/desi    cuerpo { texto, session_id, autorizacion_datos }
//                     responde lo mismo que el servicio: { version_contrato, request_id,
//                     mensajes: [texto], decision: { urgencia, regla_id, ruta_id, puerta, … }, ms }
//   GET  /…           los archivos de frontend/referencia/
//
// Cuidados: el relato nunca se escribe en los registros (solo etiquetas y milisegundos),
// nunca se devuelve el error crudo, el cuerpo tiene el mismo tope del servicio (16 KB)
// y no se sirve nada que esté fuera de referencia/.

import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { manejar } from "../brain/agente/desi/servicio/servidor.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(AQUI, "referencia");
const MAX_BYTES = 16 * 1024; // el mismo tope del servicio de Desi
const MAX_TEXTO = 8000;      // contratos/entrada.schema.json
const MAX_ID = 128;

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// Cabeceras básicas de seguridad. La interfaz usa estilos en línea (el avance de la pista)
// y el tablero carga la aplicación en marcos del mismo origen.
const SEGURAS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "microphone=(self), geolocation=(), camera=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; " +
    "frame-ancestors 'self'; base-uri 'none'; form-action 'self'",
};

function responde(res, status, cabeceras, cuerpo) {
  res.writeHead(status, { ...SEGURAS, ...cabeceras });
  res.end(cuerpo);
}

function json(res, status, cuerpo) {
  responde(res, status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, JSON.stringify(cuerpo));
}

function leerCuerpo(req) {
  return new Promise((ok, mal) => {
    const trozos = [];
    let n = 0;
    req.on("data", (c) => {
      n += c.length;
      if (n <= MAX_BYTES) trozos.push(c); // lo que pase del tope se descarta sin guardarlo
    });
    req.on("end", () => (n > MAX_BYTES ? mal(Object.assign(new Error("cuerpo_grande"), { status: 413 })) : ok(Buffer.concat(trozos).toString("utf8"))));
    req.on("error", mal);
  });
}

/** Lo mínimo que tiene que traer el navegador. Devuelve la entrada para Desi, o null. */
export function entradaDe(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) return null;
  const permitidos = ["texto", "session_id", "autorizacion_datos", "coords"];
  if (!Object.keys(cuerpo).every((k) => permitidos.includes(k))) return null;
  const { texto, session_id: sesion, autorizacion_datos: autorizo, coords } = cuerpo;
  if (typeof texto !== "string" || !texto.trim() || texto.length > MAX_TEXTO) return null;
  // El identificador de sesión lo inventa el navegador: opaco, sin nada personal.
  if (typeof sesion !== "string" || !/^[A-Za-z0-9_-]{8,128}$/.test(sesion) || sesion.length > MAX_ID) return null;
  if (autorizo !== undefined && typeof autorizo !== "boolean") return null;
  // coords: opcional, solo en web y solo si la persona dio permiso del navegador. {lat,lng}
  // numéricos y en rango. No se deduce nada del aparato sin este permiso explícito.
  let coordsOk = null;
  if (coords && typeof coords === "object" && !Array.isArray(coords)
      && typeof coords.lat === "number" && typeof coords.lng === "number"
      && Math.abs(coords.lat) <= 90 && Math.abs(coords.lng) <= 180) {
    coordsOk = { lat: coords.lat, lng: coords.lng };
  }
  const entrada = {
    texto,
    ubicacion_municipal: null, // nunca se deduce del aparato; si la persona la escribe, Desi la lee del relato
    session_id: sesion,
    request_id: randomUUID(),
    autorizacion_datos: autorizo === true,
  };
  if (coordsOk) entrada.coords = coordsOk; // solo si hay permiso de ubicacion (web)
  return entrada;
}

/** La ruta de Desi, sin HTTP: útil para las pruebas. */
export async function preguntarADesi(cuerpo, opts = {}) {
  const entrada = entradaDe(cuerpo);
  if (!entrada) return { status: 400, cuerpo: { error: "entrada_invalida" } };
  const r = await (opts.manejar ?? manejar)(entrada, opts.desi ?? {});
  return { status: r.status, cuerpo: r.cuerpo };
}

/** Un archivo de referencia/, o null si la ruta se sale de ahí o no existe. */
async function archivoDe(rutaPedida) {
  let ruta;
  try {
    ruta = decodeURIComponent(rutaPedida.split("?")[0].split("#")[0]);
  } catch {
    return null;
  }
  if (ruta.includes("\0") || ruta.includes("\\")) return null;
  if (ruta.endsWith("/")) ruta += "index.html";
  const destino = path.normalize(path.join(RAIZ, ruta));
  if (destino !== RAIZ && !destino.startsWith(RAIZ + path.sep)) return null; // se quiso salir de referencia/
  if (path.basename(destino).startsWith(".")) return null;
  try {
    const info = await stat(destino);
    if (!info.isFile()) return null;
    return { datos: await readFile(destino), tipo: TIPOS[path.extname(destino).toLowerCase()] ?? "application/octet-stream" };
  } catch {
    return null;
  }
}

export function crearServidor(opts = {}) {
  return createServer(async (req, res) => {
    try {
      const ruta = (req.url ?? "/").split("?")[0];

      if (ruta === "/api/salud") {
        if (req.method !== "GET") return json(res, 405, { error: "metodo" });
        return json(res, 200, { ok: true, desi: true });
      }

      if (ruta === "/api/desi") {
        if (req.method !== "POST") return json(res, 405, { error: "metodo" });
        if (!/^application\/json\b/i.test(String(req.headers["content-type"] ?? ""))) return json(res, 415, { error: "tipo" });
        let cuerpo;
        try {
          cuerpo = JSON.parse(await leerCuerpo(req));
        } catch (e) {
          return json(res, e.status ?? 400, { error: e.status ? "cuerpo_grande" : "json_invalido" });
        }
        const r = await preguntarADesi(cuerpo, opts);
        // Registro sin relato ni datos personales: solo etiquetas y milisegundos.
        if (r.status === 200 && !opts.callado) {
          const d = r.cuerpo.decision ?? {};
          console.log(JSON.stringify({ evento: "web_desi", regla_id: d.regla_id, urgencia: d.urgencia, ruta_id: d.ruta_id, puerta: d.puerta, ms: r.cuerpo.ms }));
        }
        return json(res, r.status, r.cuerpo);
      }

      if (ruta.startsWith("/api/")) return json(res, 404, { error: "no_existe" });

      if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "metodo" });
      const archivo = await archivoDe(req.url ?? "/");
      if (!archivo) return responde(res, 404, { "Content-Type": "text/plain; charset=utf-8" }, "No existe");
      return responde(res, 200, { "Content-Type": archivo.tipo, "Cache-Control": "no-cache" }, req.method === "HEAD" ? undefined : archivo.datos);
    } catch {
      // Nunca se devuelve el error crudo: puede traer eco del relato.
      return json(res, 500, { error: "interno" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const puerto = Number(process.env.PORT ?? 8790);
  crearServidor().listen(puerto, () => {
    // Desi usa el modelo solo con DESI_ENABLED=true y alguna clave en el servidor; si no, responde con sus reglas.
    const conModelo = process.env.DESI_ENABLED === "true" && !!(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || process.env.TYPESAFE_API_KEY);
    console.log(`[Desenredo] la aplicación está en http://localhost:${puerto} · Desi responde con ${conModelo ? "el modelo" : "sus reglas (sin modelo)"}`);
  });
}
