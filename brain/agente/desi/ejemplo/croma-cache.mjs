// croma-cache.mjs
// Lectura del caché de Croma (../croma/cache.json) en tiempo de ejecución.
// Desi NUNCA llama a Croma por mensaje: el caché se llena una vez con
// ../croma/precargar.mjs y se versiona. Si el caché está vacío, todo esto es un no-op.
//
// Qué agrega a una decisión (sin cambiar el contrato respuesta-ui):
//   - la norma citada como una fuente más (url oficial del Gestor Normativo + fecha);
//   - el contacto oficial de la entidad (SIGEP) como acción secundaria «orientar_sede».
// Como esos datos quedan DENTRO de la decisión, la guardia de salida los acepta por la
// vía normal (permitidosDe en servicio/mensaje.mjs). Nada del caché entra a P0.

import { readFileSync, existsSync } from "node:fs";

export const RUTA_CACHE = new URL("../croma/cache.json", import.meta.url);

// Ruta del motor → qué traer del caché. PROPUESTA de Freddy con Claude (13-dic);
// la entidad y el artículo competentes: validar con abogado.
export const RUTA_A_CROMA = {
  convivencia_ruido_policia: { entidad: "secretaria-gobierno-bogota", norma: "ley-1801-de-2016", articulo: "33" },
  proteccion_comisaria_familia: { entidad: "secretaria-integracion-social-bogota", norma: "ley-2126-de-2021", articulo: null },
};

const MAX_ETIQUETA = 120;
const corta = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function cargarCache(ruta = RUTA_CACHE) {
  try {
    return existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : { normas: {}, entidades: {} };
  } catch {
    return { normas: {}, entidades: {} }; // un caché dañado no tumba a Desi
  }
}

/** Consultas sobre un caché ya cargado. */
export function crearConsultaCroma(cache = cargarCache()) {
  const normas = cache?.normas ?? {};
  const entidades = cache?.entidades ?? {};
  const fecha = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x?.fecha_consulta ?? "") ? x.fecha_consulta : null);

  const norma = (clave) => (normas[clave]?.estado === "ok" && normas[clave].official_url ? normas[clave] : null);
  const entidad = (clave) => (entidades[clave]?.estado === "ok" ? entidades[clave] : null);

  /** Texto oficial de un artículo (para el borrador de petición o la app). */
  function articulo(clave, n) {
    const x = norma(clave);
    const a = x?.articulos?.[String(n)];
    return a ? { norma: x.nombre, articulo: String(n), texto: a.texto, truncado: !!a.truncado, url: x.official_url, fecha_consulta: fecha(x) } : null;
  }

  /** Fuente en el formato del contrato respuesta-ui. */
  function fuenteNorma(clave, n = null) {
    const x = norma(clave);
    if (!x || !fecha(x)) return null;
    const art = n && x.articulos?.[String(n)] ? `, art. ${n}` : "";
    return { url: x.official_url, organismo: "Función Pública — Gestor Normativo (vía Croma)", territorio: "Colombia", servicio: corta(`${x.nombre}${art}`, 160), fecha_consulta: fecha(x), estado: "verificada" };
  }

  /** Contacto oficial como acción secundaria. Solo si hay teléfono verificable. */
  function accionContacto(clave) {
    const x = entidad(clave);
    if (!x?.telefono_digitos) return null;
    return {
      tipo: "orientar_sede",
      canal: { canal_target: x.telefono_digitos, etiqueta: corta(`${x.nombre} (teléfono oficial, SIGEP)`, MAX_ETIQUETA), modo_accion: "llamada_voluntaria", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
    };
  }

  /** Teléfonos y URLs del caché, por si otra plantilla (p. ej. el borrador) los cita. */
  function permitidos() {
    const urls = new Set();
    const numeros = new Set();
    for (const x of Object.values(normas)) if (x?.estado === "ok") [x.official_url, x.document_url].filter(Boolean).forEach((u) => urls.add(u));
    for (const x of Object.values(entidades)) {
      if (x?.estado !== "ok") continue;
      if (x.web) urls.add(x.web);
      if (x.telefono_digitos) numeros.add(x.telefono_digitos);
    }
    return { urlsPermitidas: urls, numerosPermitidos: numeros };
  }

  return { norma, entidad, articulo, fuenteNorma, accionContacto, permitidos, vacio: !Object.keys(normas).length && !Object.keys(entidades).length };
}

let porDefecto = null;
const consultaPorDefecto = () => (porDefecto ??= crearConsultaCroma());

/**
 * Agrega a la decisión lo que haya en el caché para su ruta. Devuelve una copia.
 * P0 no se toca: ahí solo va la acción de seguridad.
 */
export function enriquecerConCroma(decision, consulta = consultaPorDefecto()) {
  if (!decision || decision.urgencia === "P0" || decision.aviso_riesgo_primero) return decision;
  const m = RUTA_A_CROMA[decision.ruta_id];
  if (!m) return decision;
  const d = structuredClone(decision);
  const f = m.norma ? consulta.fuenteNorma(m.norma, m.articulo) : null;
  if (f && !(d.fuentes ?? []).some((x) => x.url === f.url)) d.fuentes = [...(d.fuentes ?? []), f];
  const a = m.entidad ? consulta.accionContacto(m.entidad) : null;
  if (a && (d.acciones_secundarias ?? []).length < 5) d.acciones_secundarias = [...(d.acciones_secundarias ?? []), a];
  return d;
}
