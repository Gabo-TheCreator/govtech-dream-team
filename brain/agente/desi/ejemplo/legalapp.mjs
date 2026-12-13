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
let SEDES = cargar("sedes.json", "sedes");
/** Solo para pruebas: inyectar datos. */
export function usarDatos({ rutas, consultorios, sedes } = {}) { if (rutas) RUTAS = rutas; if (consultorios) CONSULTORIOS = consultorios; if (sedes) SEDES = sedes; }
/** Solo para pruebas: volver a los datos de los archivos. */
export function restaurar() { RUTAS = cargar("rutas.json", "rutas"); CONSULTORIOS = cargar("consultorios.json", "consultorios"); SEDES = cargar("sedes.json", "sedes"); }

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
export function consultorioPara(texto) { return buscarEn(CONSULTORIOS, texto); }

/** La ciudad que la persona escribió (localidad de Bogotá → Bogotá), o null. */
export function ciudadEn(texto) {
  const t = ` ${normalizar(texto ?? "")} `;
  const ciudades = [...new Set([...CONSULTORIOS, ...SEDES].map((c) => normalizar(c.municipio ?? "").trim()).filter((x) => x.length > 2))];
  return [...ciudades, ...CIUDADES].find((c) => t.includes(` ${c} `)) ?? (LOCALIDADES_BOGOTA.some((l) => t.includes(` ${l} `)) ? "bogota" : null);
}

function buscarEn(LISTA, texto) {
  if (!LISTA.length) return null;
  const t = ` ${normalizar(texto ?? "")} `;
  const ciudades = [...new Set(LISTA.map((c) => normalizar(c.municipio ?? "").trim()).filter((x) => x.length > 2))];
  let ciudad = [...ciudades, ...CIUDADES].find((c) => t.includes(` ${c} `)) ?? (LOCALIDADES_BOGOTA.some((l) => t.includes(` ${l} `)) ? "bogota" : null);
  if (!ciudad) return null;
  const util = LISTA.filter((c) => c.direccion && !/por confirmar/i.test(c.direccion) && c.telefono);
  const todas = [...new Set([...ciudades, ...CIUDADES])];
  const otraEn = (s) => todas.some((x) => x !== ciudad && !ciudad.includes(x) && ` ${s} `.includes(` ${x} `));
  const nom = (c) => normalizar(c.nombre ?? ""), dir = (c) => normalizar(c.direccion ?? "").trim();
  const limpio = util.filter((c) => !otraEn(nom(c)));
  return limpio.find((c) => ` ${nom(c)} `.includes(` ${ciudad} `))
    ?? limpio.find((c) => dir(c).endsWith(ciudad) && !otraEn(dir(c).slice(0, -ciudad.length)))
    ?? limpio.find((c) => normalizar(c.municipio ?? "").trim() === ciudad && !otraEn(dir(c)))
    ?? null;
}

// Qué sedes sirven para cada puerta. Los consultorios jurídicos de LegalApp son también
// centros de conciliación y ayudan con la demanda ante el juez.
const SEDES_DE = {
  comisaria_familia: ["comisaria_familia", "casa_justicia"],
  inspeccion_policia: ["inspeccion_policia", "casa_justicia"],
  centro_conciliacion: ["centro_conciliacion", "casa_justicia", "consultorio"],
  conciliador_equidad: ["casa_justicia"],
  juez_paz: ["casa_justicia"],
  juez: ["consultorio"],
};
function candidatas(puerta, tipo) {
  return tipo === "consultorio" ? CONSULTORIOS : SEDES.filter((s) => s.tipo === tipo);
}
/** ¿Hay alguna sede para esta puerta? Si no, no se pregunta el municipio para dar sede.
 * La Inspección de Policía siempre: depende de la alcaldía de cada municipio (Ley 1801, art. 206). */
export const haySedePara = (puerta) => puerta === "inspeccion_policia" || (SEDES_DE[puerta] ?? []).some((t) => candidatas(puerta, t).length);

const NOMBRE_LOCALIDAD = { usaquen: "Usaquén", chapinero: "Chapinero", "santa fe": "Santa Fe", "san cristobal": "San Cristóbal", usme: "Usme", tunjuelito: "Tunjuelito", bosa: "Bosa", kennedy: "Kennedy", fontibon: "Fontibón", engativa: "Engativá", suba: "Suba", "barrios unidos": "Barrios Unidos", teusaquillo: "Teusaquillo", "los martires": "Los Mártires", "antonio narino": "Antonio Nariño", "puente aranda": "Puente Aranda", "la candelaria": "La Candelaria", "rafael uribe": "Rafael Uribe Uribe", "ciudad bolivar": "Ciudad Bolívar", sumapaz: "Sumapaz" };
const titulo = (c) => c.split(" ").map((w) => (MINUSC.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
/** Sin sede en la tabla: la Inspección de Policía la nombra la alcaldía (en Bogotá, la Alcaldía Local). */
function inspeccionGenerica(texto) {
  const ciudad = ciudadEn(texto);
  if (!ciudad) return null;
  const t = ` ${normalizar(texto ?? "")} `;
  const loc = ciudad === "bogota" ? Object.keys(NOMBRE_LOCALIDAD).find((l) => t.includes(` ${l} `)) : null;
  return { tipo: "alcaldia", generica: true, ciudad: ciudad === "bogota" ? "Bogotá" : titulo(ciudad), localidad: loc ? NOMBRE_LOCALIDAD[loc] : null };
}
/** La sede de la puerta en la ciudad que escribió la persona, en el orden de SEDES_DE. */
export function sedePara(puerta, texto) {
  for (const tipo of SEDES_DE[puerta] ?? []) {
    const s = buscarEn(candidatas(puerta, tipo), texto);
    if (s) return { ...s, tipo: s.tipo ?? "consultorio" };
  }
  return puerta === "inspeccion_policia" ? inspeccionGenerica(texto) : null;
}
const ETIQUETA_TIPO = { comisaria_familia: "Comisaría de Familia", inspeccion_policia: "Inspección de Policía", centro_conciliacion: "Centro de Conciliación", casa_justicia: "Casa de Justicia", juez: "Juzgado", consultorio: "Consultorio jurídico gratuito" };
export function textoSede(s) {
  if (s.generica && s.localidad) return `En Bogotá, la Inspección de Policía que te toca funciona en la Alcaldía Local de ${s.localidad}. Allá radicas la queja o te dicen cuál inspección atiende tu barrio.`;
  if (s.generica && s.ciudad === "Bogotá") return "En Bogotá, cada localidad tiene su Inspección de Policía en la Alcaldía Local. Ve a la de tu localidad y radica la queja allá.";
  if (s.generica) return `La Inspección de Policía depende de la Alcaldía de ${s.ciudad}. Allá radicas la queja o te dicen cuál inspección atiende tu barrio.`;
  return [`${ETIQUETA_TIPO[s.tipo] ?? "Sede"} cerca de ti: ${nombreCorto(s.nombre)}.`, s.direccion && `Dirección: ${s.direccion}.`, s.telefono && `Teléfono: ${s.telefono}.`, s.horario && `Horario: ${s.horario}.`, "Dato de LegalApp: llama antes de ir para confirmar el horario."]
    .filter(Boolean).join("\n");
}

const MINUSC = new Set(["de", "del", "la", "las", "los", "y", "e", "en", "con", "el"]);
/** "CENTRO DE CONCILIACIÓN DEL CONSULTORIO JURÍDICO DE LA FACULTAD DE DERECHO DE LA UNIVERSIDAD EAFIT, CON SEDE EN MEDELLÍN" → "Universidad Eafit, con sede en Medellín". */
export function nombreCorto(nombre) {
  let n = normalizarEspacios(nombre);
  const PREFIJOS = [/^centro de conciliaci[oó]n( y arbitraje)?\s+/i, /^(del|de la|de los|de)\s+/i, /^consultorio jur[ií]dico( y centro de conciliaci[oó]n)?\s+/i,
    /^facultad de (ciencias )?(derecho|jur[ií]dicas)( y ciencias pol[ií]ticas)?( y sociales)?\s+/i, /^(la|el)\s+/i];
  for (let cambio = true; cambio;) { cambio = false; for (const re of PREFIJOS) { const m = n.replace(re, ""); if (m !== n && m.length >= 6) { n = m; cambio = true; } } }
  return n.toLowerCase().split(" ").map((w, k) => (k > 0 && MINUSC.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}
const normalizarEspacios = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

export function textoConsultorio(c) {
  return [`Consultorio jurídico gratuito cerca de ti: ${nombreCorto(c.nombre)}.`, c.direccion && `Dirección: ${c.direccion}.`, c.telefono && `Teléfono: ${c.telefono}.`, c.horario && `Horario: ${c.horario}.`, "Dato de LegalApp: llama antes de ir para confirmar el horario."]
    .filter(Boolean).join("\n");
}

export const PREGUNTA_MUNICIPIO_CONSULTORIO = "¿Me compartes tu ubicación? Así te digo cuál es el consultorio jurídico gratuito más cercano. Si prefieres, escríbeme tu barrio o tu municipio.";
const CERCANA = {
  comisaria_familia: "la Comisaría de Familia más cercana", inspeccion_policia: "la Inspección de Policía más cercana",
  centro_conciliacion: "el centro de conciliación gratuito más cercano", conciliador_equidad: "la Casa de Justicia más cercana",
  juez_paz: "la Casa de Justicia más cercana", juez: "el consultorio jurídico gratuito más cercano",
};
/** Pide la ubicación (el gateway de WhatsApp pide el permiso); si no la comparte, que la escriba. */
export const preguntaUbicacion = (puerta) => `¿Me compartes tu ubicación? Así te digo cuál es ${CERCANA[puerta] ?? "la sede más cercana"}. Si prefieres, escríbeme tu barrio o tu municipio.`;
export const hayConsultorios = () => CONSULTORIOS.length > 0;
