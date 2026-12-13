// mensaje.mjs
// Convierte la decisión del motor de reglas (respuesta-ui) en el texto de WhatsApp.
// Todo dato concreto (canal, URL, número) sale de la decisión, que sale del catálogo;
// nunca del modelo. El texto pasa por la guardia de salida; si falla, plantilla fija.

import { revisarSalida } from "../ejemplo/guardia-salida.mjs";

const PIE = "Desenredo te orienta. No es asesoría jurídica ni radica por ti.";

function lineaCanal(accion) {
  const c = accion?.canal;
  if (!c) return null;
  if (c.modo_accion === "llamada_voluntaria") return `Llama al ${c.canal_target}${c.etiqueta ? ` (${c.etiqueta})` : ""}.`;
  if (c.modo_accion === "enlace") return `${c.etiqueta ?? "Canal oficial"}: ${c.canal_target}`;
  if (c.modo_accion === "instruccion") return c.etiqueta ? `${c.etiqueta}.` : null;
  return null;
}

/** Datos permitidos para la guardia: solo lo que viene en la decisión. */
export function permitidosDe(decision) {
  const acciones = [decision.accion_primaria, ...(decision.acciones_secundarias ?? [])].filter(Boolean);
  const urls = new Set((decision.fuentes ?? []).map((f) => f.url));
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
  const partes = [decision.texto];
  const canal = lineaCanal(decision.accion_primaria);
  if (canal) partes.push(canal);
  if (decision.pregunta) partes.push(decision.pregunta);
  const fuente = decision.fuentes?.[0]?.url;
  if (fuente && !partes.some((p) => p.includes(fuente))) partes.push(`Fuente: ${fuente}`);
  if (decision.urgencia !== "P0") partes.push(PIE);
  const texto = partes.filter(Boolean).join("\n\n");

  const r = revisarSalida(texto, { ...permitidosDe(decision), urgencia: decision.urgencia });
  if (r.ok) return { texto, uso_plantilla: false, fallas: [] };
  return { texto: plantillaFija(decision), uso_plantilla: true, fallas: r.fallas };
}
