// planes.mjs — plan fijo por puerta y subtema (planes/planes.json). El motor elige la
// puerta; aquí solo se elige el plan por las palabras del relato y se arma el mensaje.
// Nada se redacta en ejecución: pasos, qué llevar, costo y abogado salen del archivo.
import { readFileSync } from "node:fs";
import { normalizar } from "./riesgo.mjs";

const PLANES = JSON.parse(readFileSync(new URL("../planes/planes.json", import.meta.url), "utf8")).planes;
export const planes = () => PLANES;

export function planPara(puerta, texto) {
  const de = PLANES.filter((p) => p.puerta === puerta);
  if (!de.length) return null;
  const t = normalizar(texto ?? "");
  const puntos = (p) => p.palabras.filter((w) => t.includes(normalizar(w))).length;
  return [...de].sort((a, b) => puntos(b) - puntos(a))[0];
}

const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function mensajePlan(plan) {
  if (!plan) return null;
  return [
    "Tu plan, paso a paso:",
    ...plan.pasos.map((p, i) => `${i + 1}. ${p}`),
    "",
    `Lleva: ${plan.lleva}.`,
    `Costo: ${plan.costo}. Abogado: ${plan.abogado}.`,
  ].join("\n");
}

const ENTIDAD = { comisaria_familia: "Comisaría de Familia", inspeccion_policia: "Inspección de Policía", centro_conciliacion: "Centro de Conciliación", conciliador_equidad: "Conciliador en equidad", juez_paz: "Juez de paz", juez: "Juzgado" };
/** Lo que el gateway necesita para el correo a la entidad. null si no hay puerta (o es P0). */
export function solicitudPara(decision, texto) {
  if (!decision?.puerta || decision.urgencia === "P0") return null;
  const plan = planPara(decision.puerta, texto);
  const b = decision.base_legal;
  return {
    puerta: decision.puerta,
    plan_id: plan?.id ?? null,
    entidad: ENTIDAD[decision.puerta] ?? null,
    asunto: plan?.peticion ? `${ENTIDAD[decision.puerta]}: ${plan.peticion.split(",")[0].replace(/\.$/, "")}` : null,
    peticion: plan?.peticion ?? null,
    // Qué se pide, en palabras simples: va ANTES del texto formal (lo pidió el jurado y Juan).
    explicacion: plan?.explicacion ?? null,
    // El borrador va al correo de la persona y ella lo reenvía: Desenredo no se apodera del caso.
    envio: "correo_de_la_persona",
    base_legal: b ? `${b.norma}${b.articulo ? `, art. ${b.articulo}` : ""}` : null,
  };
}
