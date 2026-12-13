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
//   GET  /api/salud   { ok: true, desi: true, conversaciones: true }
//   POST /api/desi    cuerpo { texto, session_id, autorizacion_datos }
//                     con la cabecera X-Desenredo-Dueno y autorizacion_datos: true, el turno se
//                     guarda en «Mis enredos» (ver conversaciones.mjs)
//                     responde lo mismo que el servicio: { version_contrato, request_id,
//                     mensajes: [texto], decision: { urgencia, regla_id, ruta_id, puerta, … }, ms }
//   GET  /api/conversaciones        la lista de «Mis enredos» del dueño (cabecera X-Desenredo-Dueno)
//   GET  /api/conversaciones/<id>   una conversación, para volver a pintarla
//   DELETE /api/conversaciones/<id> borrarla
//   GET  /…           los archivos de frontend/referencia/
//
// Cuidados: el relato nunca se escribe en los registros (solo etiquetas y milisegundos),
// nunca se devuelve el error crudo, el cuerpo tiene el mismo tope del servicio (16 KB)
// y no se sirve nada que esté fuera de referencia/.

import { createServer } from "node:http";
import { randomUUID, createHash } from "node:crypto";
import { readFile, stat, writeFile, rename, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { manejar } from "../brain/agente/desi/servicio/servidor.mjs";
import { crearConversaciones, RE_DUENO } from "./conversaciones.mjs";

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

/**
 * «Mis enredos» en disco: un archivo JSON por dueño, con el nombre en SHA-256 (el identificador
 * del navegador no queda escrito en ningún nombre). La carpeta sale de DESENREDO_DATOS_DIR o,
 * si no, de frontend/.conversaciones/ (fuera de git). En Docker, montarla como volumen.
 */
export function almacenEnArchivos(dir) {
  const archivo = (dueno) => path.join(dir, createHash("sha256").update(dueno).digest("hex") + ".json");
  let cola = Promise.resolve(); // una escritura a la vez
  return {
    async leer(dueno) {
      try { return JSON.parse(await readFile(archivo(dueno), "utf8")); } catch { return null; }
    },
    escribir(dueno, datos) {
      cola = cola.then(async () => {
        await mkdir(dir, { recursive: true, mode: 0o700 });
        const destino = archivo(dueno);
        const temporal = destino + "." + randomUUID() + ".tmp";
        await writeFile(temporal, JSON.stringify(datos), { mode: 0o600 });
        await rename(temporal, destino);
      });
      return cola;
    },
  };
}

/** En memoria (pruebas). */
export function almacenEnMemoria() {
  const m = new Map();
  return { leer: (d) => (m.has(d) ? structuredClone(m.get(d)) : null), escribir: (d, x) => { m.set(d, structuredClone(x)); } };
}

const duenoDe = (req) => {
  const d = String(req.headers["x-desenredo-dueno"] ?? "");
  return RE_DUENO.test(d) ? d : null;
};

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
  const conversaciones = crearConversaciones(
    opts.almacen ?? almacenEnArchivos(process.env.DESENREDO_DATOS_DIR || path.join(AQUI, ".conversaciones")),
  );
  return createServer(async (req, res) => {
    try {
      const ruta = (req.url ?? "/").split("?")[0];

      if (ruta === "/api/salud") {
        if (req.method !== "GET") return json(res, 405, { error: "metodo" });
        return json(res, 200, { ok: true, desi: true, conversaciones: true });
      }

      // «Mis enredos»: la lista, una conversación y borrarla. Siempre con la cabecera del dueño.
      if (ruta === "/api/conversaciones" || ruta.startsWith("/api/conversaciones/")) {
        const dueno = duenoDe(req);
        if (!dueno) return json(res, 400, { error: "dueno" });
        const id = ruta === "/api/conversaciones" ? null : decodeURIComponent(ruta.slice("/api/conversaciones/".length));
        if (!id) {
          if (req.method !== "GET") return json(res, 405, { error: "metodo" });
          return json(res, 200, { conversaciones: await conversaciones.listar(dueno) });
        }
        if (req.method === "GET") {
          const c = await conversaciones.leer(dueno, id);
          return c ? json(res, 200, c) : json(res, 404, { error: "no_existe" });
        }
        if (req.method === "DELETE") {
          return (await conversaciones.borrar(dueno, id)) ? json(res, 200, { ok: true }) : json(res, 404, { error: "no_existe" });
        }
        return json(res, 405, { error: "metodo" });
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
        // Se guarda en «Mis enredos» solo si la persona aceptó el aviso de datos y trae su dueño.
        const dueno = duenoDe(req);
        if (r.status === 200 && dueno && cuerpo.autorizacion_datos === true) {
          try { await conversaciones.registrar(dueno, cuerpo.session_id, cuerpo.texto, r.cuerpo); } catch { /* guardar no tumba la respuesta */ }
        }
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
