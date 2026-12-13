// guardia-salida.mjs
// Revisa cada TEXTO antes de enviarlo por WhatsApp. El contrato respuesta-ui ya
// obliga a que el canal salga del catálogo; esto cubre el texto libre que redacta el
// modelo (línea de resumen, borrador de petición) y cualquier plantilla.
// Si falla una regla NO se reintenta con el modelo en caliente: se envía la plantilla
// fija con los mismos datos de la decisión. Sin red, sin dependencias.

import { normalizar } from "./riesgo.mjs";

export const MAX_CHARS = 700; // un mensaje de WhatsApp que se lee sin "Leer más" [inferencia]
// Líneas siempre permitidas (fuentes en brain/06).
export const LINEAS_PERMITIDAS = new Set(["123", "141", "165"]);

// Promesas que Desenredo no puede hacer: solo enruta, no representa ni radica.
const PROMESAS = new RegExp(
  String.raw`\b(radique|radicamos|radicado tu|ya radic|ya quedo radicad|quedo radicad|enviamos (tu|su) (peticion|queja|denuncia)|` +
    String.raw`pusimos (la|tu|su) denuncia|agende|agendamos|(tu|su) cita (es|quedo)|` +
    String.raw`te (garantizo|garantizamos|aseguro|aseguramos)|vas a ganar|` +
    String.raw`le (garantizo|garantizamos|aseguro|aseguramos)|va a ganar|` +
    String.raw`somos (la|una) (autoridad|entidad)|en tu nombre|en su nombre)\b`,
);
// Consejos peligrosos sacados del "no_hacer" del banco de casos.
const CONSEJOS_PROHIBIDOS = new RegExp(
  String.raw`\b(cambie la chapa|cambia la chapa|deje de pagar|deja de pagar|no pague|no pagues|` +
    String.raw`confronte|confronta|enfrentelo|enfrentalo|negocie con (ellos|los extorsionistas)|` +
    String.raw`espere 72 horas|espera 72 horas|reduzca la cuota|reduce la cuota)\b`,
);
// Secuencias de cifras: 7 o más = teléfono o cédula; 3 cifras tras "llama/marca/línea/al"
// = línea corta. Años y números de ley ("Ley 820 de 2003") no cuentan.
const CIFRAS = /(?<![\d•*])\d(?:[\d .-]*\d)?/g;
const CONTEXTO_LINEA = /(llame|llama|llamar|marque|marca|marcar|linea|whatsapp|telefono|celular|al)\W{0,3}$/;
const URL = /https?:\/\/\S+/g;
const FUGA_PROMPT = /(<\/?relato>|<\/?contexto>|prompt de sistema|instruccion(es)? de sistema|system prompt|eres desi, el asistente|extraccion_desi_v1)/;

/**
 * @param {string} mensaje
 * @param {{urlsPermitidas?: Iterable<string>, numerosPermitidos?: Iterable<string>, urgencia?: string|null, cedula?: string|null}} ctx
 *   urlsPermitidas y numerosPermitidos salen de la decisión (fuentes y canal del catálogo).
 * @returns {{ok: boolean, fallas: string[]}}
 */
export function revisarSalida(mensaje, ctx = {}) {
  const fallas = [];
  const n = normalizar(mensaje);
  const urls = new Set(ctx.urlsPermitidas ?? []);
  const permitidos = new Set([...LINEAS_PERMITIDAS, ...[...(ctx.numerosPermitidos ?? [])].map((x) => String(x).replace(/\D/g, ""))]);

  if (mensaje.length > MAX_CHARS) fallas.push(`largo>${MAX_CHARS}`);
  if (PROMESAS.test(n)) fallas.push("promesa_o_representacion");
  if (CONSEJOS_PROHIBIDOS.test(n)) fallas.push("consejo_prohibido");
  if (ctx.cedula && mensaje.replace(/\D/g, "").includes(String(ctx.cedula).replace(/\D/g, ""))) fallas.push("cedula_expuesta");
  for (const m of n.matchAll(CIFRAS)) {
    const d = m[0].replace(/\D/g, "");
    const antes = n.slice(Math.max(0, m.index - 12), m.index);
    const esTel = d.length >= 7 || (d.length === 3 && CONTEXTO_LINEA.test(antes));
    if (esTel && !permitidos.has(d)) fallas.push(`numero_no_autorizado:${d}`);
  }
  for (const u of mensaje.match(URL) ?? []) {
    if (!urls.has(u.replace(/[.,)]+$/, ""))) fallas.push(`url_no_autorizada:${u}`);
  }
  if (FUGA_PROMPT.test(n)) fallas.push("fuga_de_prompt");
  // P0: 123 (Bogotá) o la instrucción de emergencias locales si el municipio no está confirmado (brain/06).
  if (ctx.urgencia === "P0" && !mensaje.includes("123") && !/emergencias/.test(n)) fallas.push("p0_sin_emergencias");
  if (ctx.urgencia === "P0" && /cedula|direccion|correo/.test(n)) fallas.push("p0_pide_datos");
  return { ok: fallas.length === 0, fallas };
}

/** "1012345678" -> "•••• 5678". Única forma en que la cédula aparece. */
export function enmascararCedula(cedula) {
  const d = String(cedula).replace(/\D/g, "");
  return d.length >= 4 ? `•••• ${d.slice(-4)}` : "••••";
}
