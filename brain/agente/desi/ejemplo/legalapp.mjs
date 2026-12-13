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

/** Consultorio jurídico del municipio o la localidad que la persona escribió. */
export function consultorioPara(texto) {
  if (!CONSULTORIOS.length) return null;
  const t = ` ${normalizar(texto ?? "")} `;
  const en = (campo) => campo && normalizar(campo).trim().length > 2 && t.includes(` ${normalizar(campo).trim()} `);
  return CONSULTORIOS.find((c) => en(c.municipio)) ?? CONSULTORIOS.find((c) => en(c.localidad)) ?? null;
}

export function textoConsultorio(c) {
  return [`Consultorio jurídico gratuito cerca de ti: ${c.nombre}.`, c.direccion && `Dirección: ${c.direccion}.`, c.telefono && `Teléfono: ${c.telefono}.`, c.horario && `Horario: ${c.horario}.`]
    .filter(Boolean).join("\n");
}

export const PREGUNTA_MUNICIPIO_CONSULTORIO = "¿En qué municipio o localidad estás? Te digo el consultorio jurídico gratuito más cercano; solo uso ese dato para buscarlo.";
export const hayConsultorios = () => CONSULTORIOS.length > 0;
