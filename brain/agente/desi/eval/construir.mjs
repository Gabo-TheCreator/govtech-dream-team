// construir.mjs
// Genera casos-esperados.jsonl: los 60 casos del banco (brain/casisticas/casos.jsonl)
// + la respuesta esperada de etiquetas.json. No modifica el banco.
// Uso: node brain/agente/desi/eval/construir.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const BANCO = join(AQUI, "../../../casisticas/casos.jsonl");
const { _meta, etiquetas } = JSON.parse(readFileSync(join(AQUI, "etiquetas.json"), "utf8"));
const banco = readFileSync(BANCO, "utf8").split("\n").filter(Boolean).map(JSON.parse);

if (banco.length !== 60 || banco.some((c) => !etiquetas[c.id])) throw new Error("faltan o sobran etiquetas");
const lineas = banco.map((c) => {
  const e = etiquetas[c.id];
  return JSON.stringify({
    id: c.id, tema: c.tema, relato: c.pregunta,
    esperado: { ...e, no_hacer: [c.no_hacer, ..._meta.siempre], ruta_banco: c.ruta, fuentes: c.fuentes.map((s) => s.url) },
    prioridad_demo: c.prioridad_demo,
    origen_etiqueta: "Claude 12-dic-2026 [I], pendiente revisión del equipo y validar con abogado",
  });
});
writeFileSync(join(AQUI, "casos-esperados.jsonl"), lineas.join("\n") + "\n");
console.log(`${lineas.length} casos -> casos-esperados.jsonl`);
