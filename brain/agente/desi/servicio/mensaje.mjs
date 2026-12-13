// mensaje.mjs
// Convierte la decisión del motor de reglas (respuesta-ui) en el texto de WhatsApp.
// Todo dato concreto (canal, URL, número) sale de la decisión, que sale del catálogo;
// nunca del modelo. El texto pasa por la guardia de salida; si falla, plantilla fija.

import { TEXTO_TESTIGO } from "../ejemplo/motor-reglas.mjs";
import { revisarSalida } from "../ejemplo/guardia-salida.mjs";
import { lineaBase, lineaQueLlevar, frasePuerta } from "../ejemplo/puertas.mjs";

const nombreEnTexto = (id) => (frasePuerta(id) ?? "\u0000").replace(/^(?:la|un|el) /, "").toLowerCase();

const PIE = "Desenredo te orienta. No es asesoría jurídica ni radica por ti.";

// Los enlaces genéricos de LegalApp no se muestran en el chat (Freddy, 13-dic): la
// persona necesita a dónde ir y por qué, no un portal. Siguen en la decisión para la app.
const ES_PORTAL_GENERICO = /LegalApp/i;

function lineaCanal(accion) {
  const c = accion?.canal;
  if (!c || accion.tipo === "pedir_dato") return null; // la pregunta ya pide el dato
  if (ES_PORTAL_GENERICO.test(c.canal_target ?? "")) return null;
  if (accion.tipo === "reportar_en_curso" && c.modo_accion === "llamada_voluntaria") return `Si está pasando ahora, llama al ${c.canal_target}${c.etiqueta ? ` (${c.etiqueta})` : ""}.`;
  if (c.modo_accion === "llamada_voluntaria") return `Llama al ${c.canal_target}${c.etiqueta ? ` (${c.etiqueta})` : ""}.`;
  if (c.modo_accion === "enlace") return `${c.etiqueta ?? "Canal oficial"}: ${c.canal_target}`;
  if (c.modo_accion === "instruccion") return c.etiqueta ? `${c.etiqueta}.` : null;
  return null;
}

/** Caminos secundarios del catálogo (no los del caché de Croma, que van en lineasCroma). */
export function lineasSecundarias(decision) {
  if (decision.urgencia === "P0") return [];
  return (decision.acciones_secundarias ?? [])
    .filter((a) => a.tipo === "reportar_en_curso" || a.tipo === "ofrecer_orientacion_humana" || (a.tipo === "orientar_sede" && a.canal?.modo_accion !== "llamada_voluntaria"))
    .map(lineaCanal)
    .filter(Boolean);
}

/** Datos permitidos para la guardia: solo lo que viene en la decisión. */
export function permitidosDe(decision) {
  const acciones = [decision.accion_primaria, ...(decision.acciones_secundarias ?? [])].filter(Boolean);
  const urls = new Set((decision.fuentes ?? []).map((f) => f.url));
  if (decision.base_legal?.url) urls.add(decision.base_legal.url);
  const numeros = new Set();
  for (const a of acciones) {
    const t = a.canal?.canal_target ?? "";
    if (/^https?:\/\//.test(t)) urls.add(t);
    else if (/^[\d\s+-]+$/.test(t)) numeros.add(t.replace(/\D/g, ""));
  }
  return { urlsPermitidas: urls, numerosPermitidos: numeros };
}

/** Plantilla fija sin modelo: siempre segura. */
export function plantillaFija(decision) {
  if (decision.urgencia === "P0") {
    return "Si tú o alguien está en peligro ahora, llama al 123 o a las emergencias de tu municipio.\nNo necesitas darnos ningún dato.\nCuando estés a salvo, escríbenos y seguimos.";
  }
  return `No te entendí del todo. ¿Me cuentas en una frase qué pasó y en qué municipio?\n${PIE}`;
}

/**
 * @returns {{ texto: string, uso_plantilla: boolean, fallas: string[] }}
 */
export function armarMensaje(decision) {
  const canal = lineaCanal(decision.accion_primaria);
  const nucleo = [decision.texto, canal];
  const secundarias = lineasSecundarias(decision);
  // Puerta del reto: por qué (una línea), qué llevar (solo con fuente) y la base legal en
  // UNA línea discreta con enlace, sin citas largas. P0 no lleva nada de esto.
  const p0 = decision.urgencia === "P0";
  // El por qué se omite si el texto ya nombra la puerta y su razón (ahorra caracteres).
  const yaExplica = decision.puerta && decision.texto?.toLowerCase().includes(nombreEnTexto(decision.puerta));
  const porQue = p0 || yaExplica ? null : decision.por_que ?? null;
  const llevar = p0 ? null : lineaQueLlevar(decision.que_llevar);
  const base = p0 ? null : lineaBase(decision.base_legal);
  const url0 = decision.fuentes?.[0]?.url;
  const fuente = !p0 && url0 && !ES_PORTAL_GENERICO.test(url0) && !/gestornormativo/.test(url0) && url0 !== decision.base_legal?.url && url0 !== decision.accion_primaria?.canal?.canal_target ? `Fuente: ${url0}` : null;
  // La pregunta (el siguiente paso que se ofrece) va al final, justo antes del pie.
  const pie = [decision.pregunta, p0 ? (decision.puerta ? null : "Cuando estés a salvo, escríbeme y vemos qué sigue.") : PIE];
  const ctx = { ...permitidosDe(decision), urgencia: decision.urgencia };

  // De más completo a más corto, hasta que quepa y pase la guardia. La base legal y el
  // qué llevar se sueltan de últimos; si nada pasa, plantilla fija.
  const extras = lineasCroma(decision);
  const intentos = [
    [...nucleo, ...secundarias, porQue, llevar, fuente, ...extras, base, ...pie],
    [...nucleo, ...secundarias, porQue, llevar, fuente, base, ...pie],
    [...nucleo, porQue, llevar, base, ...pie],
    [...nucleo, llevar, base, ...pie],
    [...nucleo, ...pie],
  ];
  let fallas = [];
  const vistos = new Set();
  for (const p of intentos) {
    const texto = p.filter(Boolean).join("\n\n");
    if (vistos.has(texto)) continue;
    vistos.add(texto);
    const r = revisarSalida(texto, ctx);
    if (r.ok) return { texto, uso_plantilla: false, fallas: [] };
    fallas = r.fallas;
  }
  return { texto: plantillaFija(decision), uso_plantilla: true, fallas };
}

/**
 * Segundo mensaje tras un P0 cuando ya se sabe la puerta (p. ej. amenaza de un vecino):
 * a dónde ir cuando esté a salvo, con la base en una línea. null si no aplica.
 */
export function mensajeDespues(decision) {
  if (decision.urgencia !== "P0" || !decision.puerta || !decision.por_que) return null;
  const testigo = decision.texto === TEXTO_TESTIGO;
  const cuerpo = testigo ? `Después: ${decision.por_que}` : `Cuando estés a salvo: ${decision.por_que.charAt(0).toLowerCase()}${decision.por_que.slice(1)}`;
  const texto = [cuerpo, lineaBase(decision.base_legal)].filter(Boolean).join("\n\n");
  const r = revisarSalida(texto, { ...permitidosDe(decision), urgencia: "P3" });
  return r.ok ? texto : null;
}

/** Líneas con lo que vino del caché de Croma: contacto oficial (SIGEP) y norma citada. */
export function lineasCroma(decision) {
  if (decision.urgencia === "P0") return [];
  const out = [];
  const contacto = (decision.acciones_secundarias ?? []).find((a) => a.tipo === "orientar_sede" && a.canal?.modo_accion === "llamada_voluntaria");
  if (contacto) out.push(`Contacto oficial: ${(contacto.canal.etiqueta ?? "").replace(/\s*\(tel[eé]fono oficial, SIGEP\)$/, "")}, tel. ${contacto.canal.canal_target}`);
  const norma = decision.base_legal ? null : (decision.fuentes ?? []).slice(1).find((f) => /Gestor Normativo/.test(f.organismo ?? ""));
  if (norma) out.push(`Norma: ${norma.servicio ?? "ver texto oficial"}: ${norma.url}`);
  return out;
}
