// borrador.mjs — el borrador de la solicitud que la persona RECIBE EN SU CORREO y reenvía ella
// misma a la entidad (feedback del jurado, 13-dic: si lo enviamos nosotros, nos apoderamos del caso).
//
//   POST /v1/desi/borrador
//     cuerpo = { request_id, solicitud, hechos: [texto de la persona], ediciones?: [texto] }
//     -> 200 { version_contrato, request_id, explicacion, borrador: {asunto, cuerpo}, mensajes,
//              hechos, cambios: {aplicados, como_aclaracion} }
//
// Reglas:
//  - Los hechos son SOLO las palabras de la persona (el gateway las junta). Nunca el texto de Desi.
//  - Antes del texto formal va una explicación en palabras simples de qué se pide y para qué.
//  - "Editar": la persona pide cambios en lenguaje natural ("agrégale que...", "quita lo de...",
//    "no es X, es Y"). Se aplican sin modelo, sobre los hechos. Lo que no se entiende se agrega tal
//    cual como aclaración de la persona. La petición, la entidad y la ley NO se editan: las fija el
//    motor de reglas, así que nada inventa normas ni hechos.
//  - Los datos personales los pone el gateway donde dice {{DATOS_SOLICITANTE}}. Nada se loguea.
import { normalizar } from "../ejemplo/riesgo.mjs";
import { planes } from "../ejemplo/planes.mjs";

const MAX_HECHOS = 20;
const MAX_TEXTO = 1500;
export const MARCA_DATOS = "{{DATOS_SOLICITANTE}}";

const limpiar = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXTO);
const oracion = (s) => { const t = limpiar(s).replace(/^[,;:\-\s]+/, ""); if (!t) return ""; const c = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?]$/.test(c) ? c : `${c}.`; };

// "agrégale que...", "añade que...", "pon que...", "también que...", "falta decir que..."
const AGREGAR = /^(?:por favor\s+)?(?:agr[eé]g(?:a|ale|uele|ue)|a[nñ]ad(?:e|ele|a)|p[oó]n(?:le|ga)?|incluy(?:e|ele|a)|tambi[eé]n(?: di(?:le|ga)| pon)?|falt[oó] (?:decir|poner)|faltó decir|di(?:le|ga)) (?:que |lo de |esto:?\s*)?(.+)$/i;
// "quita lo de...", "borra que...", "eso no lo pongas: ..."
const QUITAR = /^(?:por favor\s+)?(?:quit(?:a|ale|e)|borr(?:a|ale|e)|elimin(?:a|ale|e)|sac(?:a|ale|e)|no pongas) (?:lo de |que |la parte de |eso de |lo que dice )?(.+)$/i;
// "no es mi esposo, es mi exesposo" / "cambia X por Y"
const CAMBIAR_NO_ES = /^no (?:es|era|son) (.+?),? (?:sino|es|era|son) (.+)$/i;
const CAMBIAR_POR = /^(?:cambi(?:a|ale|e)|reemplaz(?:a|ale|e)|corrig(?:e|ele)) (?:lo de |que dice )?(.+?) por (.+)$/i;

/** Aplica UNA edición a la lista de hechos. Devuelve { hechos, tipo } (tipo: agregado|quitado|cambiado|aclaracion). */
export function aplicarEdicion(hechos, edicion) {
  const e = limpiar(edicion).replace(/[.!]+$/, "");
  if (!e) return { hechos, tipo: null };
  let m;
  if ((m = e.match(CAMBIAR_NO_ES) ?? e.match(CAMBIAR_POR))) {
    const [viejo, nuevo] = [m[1].trim(), m[2].trim()];
    const rx = new RegExp(viejo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (hechos.some((h) => rx.test(h))) return { hechos: hechos.map((h) => oracion(h.replace(rx, nuevo))), tipo: "cambiado" };
  }
  if ((m = e.match(QUITAR))) {
    const clave = normalizar(m[1]).trim();
    const quedan = hechos.filter((h) => !normalizar(h).includes(clave));
    if (quedan.length < hechos.length && quedan.length) return { hechos: quedan, tipo: "quitado" };
  }
  if ((m = e.match(AGREGAR))) return { hechos: [...hechos, oracion(m[1])], tipo: "agregado" };
  // No se entendió como orden: se agrega tal cual, como aclaración de la persona (no se inventa nada).
  return { hechos: [...hechos, `Aclaración: ${oracion(e)}`], tipo: "aclaracion" };
}

const ARTICULO = { "Comisaría de Familia": "la", "Inspección de Policía": "la", "Centro de Conciliación": "el", "Conciliador en equidad": "el", "Juez de paz": "el", "Juzgado": "el" };
/** "Centro de Conciliación" → "al Centro de Conciliación"; "Comisaría de Familia" → "a la Comisaría de Familia". */
function conArticulo(entidad) {
  const a = ARTICULO[entidad];
  if (!a) return `a ${entidad}`;
  const nombre = a === "el" && /^(Conciliador|Juez)/.test(entidad) ? entidad.charAt(0).toLowerCase() + entidad.slice(1) : entidad;
  return a === "el" ? `al ${nombre}` : `a la ${nombre}`;
}

function planDe(solicitud) {
  const l = planes();
  return l.find((p) => p.id === solicitud?.plan_id) ?? l.find((p) => p.peticion === solicitud?.peticion) ?? l.find((p) => p.puerta === solicitud?.puerta) ?? null;
}

/** Arma explicación + borrador. null si la entrada no sirve. */
export function armarBorrador({ solicitud, hechos, ediciones = [] }) {
  if (!solicitud?.entidad || !solicitud?.peticion) return null;
  let lista = (Array.isArray(hechos) ? hechos : []).map(oracion).filter(Boolean).slice(0, MAX_HECHOS);
  if (!lista.length) return null;
  const aplicados = [], comoAclaracion = [];
  for (const ed of (Array.isArray(ediciones) ? ediciones : []).slice(0, MAX_HECHOS)) {
    const r = aplicarEdicion(lista, ed);
    lista = r.hechos;
    if (r.tipo === "aclaracion") comoAclaracion.push(r.tipo); else if (r.tipo) aplicados.push(r.tipo);
  }
  const plan = planDe(solicitud);
  const simple = solicitud.explicacion ?? plan?.explicacion ?? `Le pides ${conArticulo(solicitud.entidad)} que atienda tu caso.`;
  const explicacion = `En palabras simples: ${simple.charAt(0).toLowerCase()}${simple.slice(1)}`;
  const asunto = solicitud.asunto ?? `${solicitud.entidad}: solicitud`;
  const cuerpo = [
    `Señores ${solicitud.entidad}:`,
    "",
    "HECHOS",
    ...lista.map((h, i) => `${i + 1}. ${h}`),
    "",
    "PETICIÓN",
    solicitud.peticion,
    ...(solicitud.base_legal ? ["", "FUNDAMENTO", `${solicitud.base_legal}.`] : []),
    "",
    "DATOS DE CONTACTO",
    MARCA_DATOS,
    "",
    "Atentamente,",
  ].join("\n");
  const mensajes = [
    `${explicacion}\n\nTe lo mando a tu correo y tú lo reenvías ${conArticulo(solicitud.entidad)}. Así el caso sigue siendo tuyo.`,
    `*${asunto}*\n\n${cuerpo}`,
    "¿Está bien así? Si algo no quedó como es, toca *Editar* y dime qué cambiar, por ejemplo: \"agrégale que pasa desde enero\". Si está bien, toca *Enviar a mi correo*.",
  ];
  return { explicacion, borrador: { asunto, cuerpo }, mensajes, hechos: lista, cambios: { aplicados: aplicados.length, como_aclaracion: comoAclaracion.length } };
}
