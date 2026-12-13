// legalapp.mjs — muestra la ruta de LegalApp TAL CUAL una vez el motor eligió la puerta,
// y busca el consultorio jurídico más cercano por municipio o localidad (tabla fija).
// El modelo no redacta nada de esto: así no inventa artículos ni costos.
// Si no hay legalapp/rutas.json o legalapp/consultorios.json, Desi responde como antes.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normalizar } from "./riesgo.mjs";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "legalapp");
const MAX = 700; // mismo tope por mensaje que la guardia de salida

function cargar(nombre, clave) {
  const p = join(DIR, nombre);
  if (!existsSync(p)) return [];
  try { return JSON.parse(readFileSync(p, "utf8"))[clave] ?? []; } catch { return []; }
}
let RUTAS = cargar("rutas.json", "rutas");
let CONSULTORIOS = cargar("consultorios.json", "consultorios");
/** Solo para pruebas: inyectar datos. */
export function usarDatos({ rutas, consultorios } = {}) { if (rutas) RUTAS = rutas; if (consultorios) CONSULTORIOS = consultorios; }
/** Solo para pruebas: volver a los datos de los archivos. */
export function restaurar() { RUTAS = cargar("rutas.json", "rutas"); CONSULTORIOS = cargar("consultorios.json", "consultorios"); }

/** La ruta de LegalApp para la puerta elegida: la que más palabras del relato tenga; si ninguna, la primera de la puerta. */
export function rutaPara(puerta, texto) {
  const deLaPuerta = RUTAS.filter((r) => r.puerta === puerta);
  if (!deLaPuerta.length) return null;
  const t = normalizar(texto ?? "");
  const puntos = (r) => (r.palabras ?? []).filter((p) => t.includes(normalizar(p))).length;
  return [...deLaPuerta].sort((a, b) => puntos(b) - puntos(a))[0];
}

const ETIQUETAS = [
  ["que_hacer", "Qué hacer"], ["donde_acudir", "Dónde acudir"], ["tenga_en_cuenta", "Tenga en cuenta"],
  ["costo", "¿Tiene costo?"], ["abogado", "¿Necesita abogado?"], ["virtual", "¿Es en línea?"], ["normativa", "Normativa"],
];

function trozos(titulo, cuerpo) {
  const out = []; let actual = `*${titulo}*`;
  for (const parte of cuerpo.split(/\n+/)) {
    const p = parte.trim(); if (!p) continue;
    if ((actual + "\n" + p).length > MAX) {
      if (actual.length > titulo.length + 2) out.push(actual);
      actual = p.length > MAX ? p.slice(0, MAX - 1) + "…" : p;
    } else actual += "\n" + p;
  }
  if (actual.trim()) out.push(actual);
  return out;
}

/** Mensajes con la ruta literal de LegalApp (cada uno ≤ 700 caracteres). */
export function mensajesRuta(ruta) {
  if (!ruta) return [];
  const s = ruta.secciones ?? {};
  const out = [];
  for (const [k, titulo] of ETIQUETAS) if (s[k]) out.push(...trozos(titulo, s[k]));
  if (!out.length) return [];
  const pie = `Fuente: LegalApp, Ministerio de Justicia${ruta.url ? ` · ${ruta.url}` : ""}`;
  const ultimo = out[out.length - 1];
  if ((ultimo + "\n\n" + pie).length <= MAX) out[out.length - 1] = ultimo + "\n\n" + pie; else out.push(pie);
  return out;
}

// Ciudades que suelen aparecer en el nombre de la sede (para descartar sedes de otra ciudad).
const CIUDADES = ["bogota", "medellin", "cali", "barranquilla", "cartagena", "cucuta", "bucaramanga", "pereira", "manizales", "armenia", "ibague", "neiva", "pasto", "popayan", "santa marta", "monteria", "sincelejo", "valledupar", "villavicencio", "tunja", "pamplona", "riohacha", "quibdo", "florencia", "yopal", "leticia", "envigado", "bello", "soacha", "palmira", "tulua", "buga", "girardot", "duitama", "sogamoso", "zipaquira", "chia", "fusagasuga", "barrancabermeja", "rionegro", "apartado", "san andres", "ocana", "cartago", "facatativa"];

// Localidades de Bogotá: quien dice "Kennedy" está en Bogotá.
const LOCALIDADES_BOGOTA = ["usaquen", "chapinero", "santa fe", "san cristobal", "usme", "tunjuelito", "bosa", "kennedy", "fontibon", "engativa", "suba", "barrios unidos", "teusaquillo", "los martires", "antonio narino", "puente aranda", "la candelaria", "rafael uribe", "ciudad bolivar", "sumapaz"];

/**
 * Consultorio jurídico del municipio que la persona escribió. El municipio de LegalApp
 * viene inferido y a veces mal (una sede de Barranquilla marcada en Medellín), así que
 * primero se buscan sedes cuyo nombre o dirección nombran la ciudad, y el campo municipio
 * solo cuenta si el nombre y la dirección no nombran otra ciudad.
 */
export function consultorioPara(texto) {
  if (!CONSULTORIOS.length) return null;
  const t = ` ${normalizar(texto ?? "")} `;
  const ciudades = [...new Set(CONSULTORIOS.map((c) => normalizar(c.municipio ?? "").trim()).filter((x) => x.length > 2))];
  let ciudad = ciudades.find((c) => t.includes(` ${c} `)) ?? (LOCALIDADES_BOGOTA.some((l) => t.includes(` ${l} `)) ? "bogota" : null);
  if (!ciudad) return null;
  const util = CONSULTORIOS.filter((c) => c.direccion && !/por confirmar/i.test(c.direccion) && c.telefono);
  const todas = [...new Set([...ciudades, ...CIUDADES])];
  const otraEn = (s) => todas.some((x) => x !== ciudad && !ciudad.includes(x) && ` ${s} `.includes(` ${x} `));
  const nom = (c) => normalizar(c.nombre ?? ""), dir = (c) => normalizar(c.direccion ?? "").trim();
  const limpio = util.filter((c) => !otraEn(nom(c)));
  return limpio.find((c) => ` ${nom(c)} `.includes(` ${ciudad} `))
    ?? limpio.find((c) => dir(c).endsWith(ciudad) && !otraEn(dir(c).slice(0, -ciudad.length)))
    ?? limpio.find((c) => normalizar(c.municipio ?? "").trim() === ciudad && !otraEn(dir(c)))
    ?? null;
}

export function textoConsultorio(c) {
  return [`Consultorio jurídico gratuito cerca de ti: ${c.nombre}.`, c.direccion && `Dirección: ${c.direccion}.`, c.telefono && `Teléfono: ${c.telefono}.`, c.horario && `Horario: ${c.horario}.`, "Dato de LegalApp: llama antes de ir para confirmar el horario."]
    .filter(Boolean).join("\n");
}

export const PREGUNTA_MUNICIPIO_CONSULTORIO = "¿En qué municipio o localidad estás? Te digo el consultorio jurídico gratuito más cercano; solo uso ese dato para buscarlo.";
export const hayConsultorios = () => CONSULTORIOS.length > 0;
