// puertas.mjs
// Las 6 puertas del reto «¿A qué puerta toco?» (MinJusticia, GovTech 2026) y lo que Desi
// dice de cada una: por qué le toca, en qué norma se basa (una línea con enlace) y qué
// llevar. El motor de reglas decide la puerta; aquí solo vive el contenido, para que
// se revise en un solo lugar sin tocar la lógica.
//
// Enlaces: Gestor Normativo de Función Pública. Ids confirmados el 13-dic-2026:
//   1801 -> 80538 y 2126 -> 168066 (caché de Croma); 2220 -> 188766, 1564 -> 48425 y
//   497 -> 4553 (leídos en el Gestor Normativo).
// Artículos: solo los que leímos. Ley 2220: art. 5 (conciliación en equidad), 68 (civil:
//   intentar conciliar antes del juez), 69 (familia: requisito, incluye alimentos).
//   Ley 1801: art. 206 (inspectores de policía). Sin artículo cuando no lo verificamos.
//
// que_llevar: VACÍO hasta tener fuente oficial (rutas de LegalApp). Desi no inventa la
// lista: si está vacía, no dice nada de documentos.

const GN = (i) => `https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=${i}`;
const FECHA = "2026-12-13";

export const NORMAS = {
  "ley-2126-de-2021": { nombre: "Ley 2126 de 2021", url: GN(168066) },
  "ley-1801-de-2016": { nombre: "Ley 1801 de 2016", url: GN(80538) },
  "ley-2220-de-2022": { nombre: "Ley 2220 de 2022", url: GN(188766) },
  "ley-497-de-1999": { nombre: "Ley 497 de 1999", url: GN(4553) },
  "ley-1564-de-2012": { nombre: "Ley 1564 de 2012", url: GN(48425) },
};

/** Las 6 puertas, con el nombre que ve la persona. */
export const PUERTAS = {
  comisaria_familia: {
    nombre: "Comisaría de Familia",
    por_que: "atiende la violencia dentro de la familia y puede darte una medida de protección",
    norma: { clave: "ley-2126-de-2021", articulo: null },
    que_llevar: [],
    fuente_que_llevar: null,
  },
  inspeccion_policia: {
    nombre: "Inspección de Policía",
    por_que: "resuelve los problemas de convivencia, como el ruido",
    norma: { clave: "ley-1801-de-2016", articulo: "206" },
    que_llevar: [],
    fuente_que_llevar: null,
  },
  centro_conciliacion: {
    nombre: "Centro de Conciliación",
    por_que: "un conciliador ayuda a que las dos partes lleguen a un acuerdo, y en muchos casos es el paso obligatorio antes de ir al juez",
    norma: { clave: "ley-2220-de-2022", articulo: "68" },
    que_llevar: [],
    fuente_que_llevar: null,
  },
  conciliador_equidad: {
    nombre: "Conciliador en equidad",
    por_que: "es una persona de tu comunidad que, gratis, les ayuda a llegar a un acuerdo",
    norma: { clave: "ley-2220-de-2022", articulo: "5" },
    que_llevar: [],
    fuente_que_llevar: null,
  },
  juez_paz: {
    nombre: "Juez de paz",
    por_que: "es una persona elegida por la comunidad que decide en equidad los conflictos que las dos partes le lleven",
    norma: { clave: "ley-497-de-1999", articulo: null },
    que_llevar: [],
    fuente_que_llevar: null,
  },
  juez: {
    nombre: "Juez de la República",
    por_que: "decide el conflicto cuando no hubo acuerdo",
    norma: { clave: "ley-1564-de-2012", articulo: null },
    que_llevar: [],
    fuente_que_llevar: null,
  },
};

export const IDS_PUERTAS = Object.keys(PUERTAS);

/** Base legal en el formato del contrato respuesta-ui. */
export function baseLegal(norma) {
  const n = NORMAS[norma.clave];
  return { norma: n.nombre, articulo: norma.articulo ?? null, url: n.url };
}

/** Fuente (contrato respuesta-ui) para una norma. */
export function fuenteNorma(norma) {
  const n = NORMAS[norma.clave];
  return {
    url: n.url, organismo: "Función Pública — Gestor Normativo", territorio: "Colombia",
    servicio: norma.articulo ? `${n.nombre}, art. ${norma.articulo}` : n.nombre,
    fecha_consulta: FECHA, estado: "verificada",
  };
}

/** Una sola línea, sin enlace (Freddy y Juan, 13-dic): «Esto se basa en la Ley 2220 de 2022, art. 68.» */
export function lineaBase(base) {
  if (!base) return null;
  return `Esto se basa en la ${base.norma}${base.articulo ? `, art. ${base.articulo}` : ""}.`;
}

/** «Lleva: a, b y c.» solo si hay lista con fuente; si no, nada. */
export function lineaQueLlevar(lista) {
  if (!Array.isArray(lista) || !lista.length) return null;
  const l = lista.length === 1 ? lista[0] : `${lista.slice(0, -1).join(", ")} y ${lista.at(-1)}`;
  return `Lleva: ${l}.`;
}

/**
 * Campos de puerta para una decisión: puerta, por qué, base legal, qué llevar.
 * `norma` permite citar otro artículo para el caso (p. ej. art. 69 en familia).
 */
export function camposPuerta(id, { norma, por_que } = {}) {
  const p = PUERTAS[id];
  const n = norma ?? p.norma;
  return {
    puerta: id,
    por_que: `Te toca ${frasePuerta(id)} porque ${por_que ?? p.por_que}.`,
    base_legal: baseLegal(n),
    que_llevar: p.fuente_que_llevar ? [...p.que_llevar] : [],
    _fuente_norma: fuenteNorma(n),
  };
}

/** Cómo se nombra la puerta dentro de una frase. */
export function frasePuerta(id) {
  return {
    comisaria_familia: "la Comisaría de Familia", inspeccion_policia: "la Inspección de Policía",
    centro_conciliacion: "un Centro de Conciliación", conciliador_equidad: "un conciliador en equidad",
    juez_paz: "un juez de paz", juez: "un juez",
  }[id];
}
