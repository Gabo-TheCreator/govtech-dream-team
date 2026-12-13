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
