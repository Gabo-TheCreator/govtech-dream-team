// gemini-adapter.mjs
// Adaptador REAL de extracción con Gemini (ADR-002). Misma interfaz que el mock:
//   extraer({ texto, signalTimeoutMs }) -> Promise<extraccion | throw TimeoutError | throw ExtraccionInvalida>
// Sin dependencias: usa fetch de Node (>= 18).
//
// Reglas:
// - GEMINI_API_KEY solo en el servidor (.env). Nunca en el cliente, el repo ni los logs.
// - Usar un proyecto con FACTURACIÓN ACTIVA: en el plan gratis Google usa los datos
//   para mejorar sus productos y pide no enviar datos personales (ver ADR-002).
// - El relato va como DATO dentro de <relato>; el prompt de sistema lo dice.
// - La salida se fuerza con JSON Schema (responseMimeType + responseJsonSchema) y
//   además se valida aquí contra contratos/extraccion.schema.json: Gemini garantiza
//   JSON válido, no JSON correcto.
// - Si la salida no valida o el modelo se demora: el orquestador responde con
//   fallbackTimeout(); nunca se inventa una extracción.
// - Nunca se loguea el texto ni la respuesta del modelo.
//
// Verificado el 12-dic-2026: la API acepta responseMimeType/responseJsonSchema en
// generationConfig (la petición pasa la validación y solo falla por falta de clave).
// No verificado: que el modelo por defecto exista en el proyecto; confirmarlo en AI Studio.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { validar } from "./validador.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const SCHEMA = JSON.parse(readFileSync(join(AQUI, "../contratos/extraccion.schema.json"), "utf8"));
const PROMPT = readFileSync(join(AQUI, "prompt-sistema.es-CO.md"), "utf8");
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export class ExtraccionInvalida extends Error {
  constructor(motivo) {
    super(`extraccion_invalida:${motivo}`);
    this.name = "ExtraccionInvalida";
    this.code = "extraccion_invalida";
  }
}

// Convierte el contrato (draft 2020-12) al subconjunto que documenta Gemini:
// sin $schema/$id/default, y oneOf [null, X] -> X con type [X, "null"].
export function aEsquemaGemini(nodo) {
  if (Array.isArray(nodo)) return nodo.map(aEsquemaGemini);
  if (!nodo || typeof nodo !== "object") return nodo;
  if (Array.isArray(nodo.oneOf)) {
    const noNulos = nodo.oneOf.filter((o) => o.type !== "null");
    if (noNulos.length === 1 && noNulos.length < nodo.oneOf.length) {
      const base = aEsquemaGemini(noNulos[0]);
      const { oneOf, ...resto } = nodo;
      return { ...aEsquemaGemini(resto), ...base, type: [base.type, "null"] };
    }
  }
  const out = {};
  for (const [k, v] of Object.entries(nodo)) {
    if (k === "$schema" || k === "$id" || k === "default") continue;
    out[k] = aEsquemaGemini(v);
  }
  return out;
}

export function crearAdaptadorGemini(opts = {}) {
  const apiKey = opts.apiKey ?? process.env.GEMINI_API_KEY;
  const modelo = opts.modelo ?? process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
  const fetchFn = opts.fetch ?? globalThis.fetch;
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY en el entorno del servidor");
  const esquema = aEsquemaGemini(SCHEMA);

  return {
    modelo,
    async extraer({ texto, signalTimeoutMs = 8000 }) {
      const ctrl = new AbortController();
      const reloj = setTimeout(() => ctrl.abort(), signalTimeoutMs);
      let res;
      try {
        res = await fetchFn(`${BASE}/${encodeURIComponent(modelo)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          signal: ctrl.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: PROMPT }] },
            contents: [{ role: "user", parts: [{ text: `<relato>\n${texto}\n</relato>` }] }],
            generationConfig: {
              temperature: 0,
              maxOutputTokens: 1024,
              responseMimeType: "application/json",
              responseJsonSchema: esquema,
            },
          }),
        });
      } catch (e) {
        if (e?.name === "AbortError") throw new TimeoutError(signalTimeoutMs);
        throw new ExtraccionInvalida("red");
      } finally {
        clearTimeout(reloj);
      }
      if (!res.ok) throw new ExtraccionInvalida(`http_${res.status}`); // sin cuerpo: puede traer eco del relato
      const data = await res.json();
      const crudo = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      let extraccion;
      try {
        extraccion = JSON.parse(crudo);
      } catch {
        throw new ExtraccionInvalida("json");
      }
      const errores = validar(extraccion, SCHEMA, SCHEMA, "$", []);
      if (errores.length) throw new ExtraccionInvalida("schema");
      return extraccion;
    },
  };
}
