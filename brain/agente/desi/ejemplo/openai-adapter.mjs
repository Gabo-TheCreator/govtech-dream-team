// openai-adapter.mjs
// Adaptador REAL de extracción con GPT-6 Luna vía Responses API (ADR-001).
// Misma interfaz que el mock:
//   extraer({ texto, signalTimeoutMs }) -> Promise<extraccion | throw TimeoutError | throw ExtraccionInvalida>
// Sin dependencias: usa fetch de Node (>= 18).
//
// Reglas (ADR-001):
// - OPENAI_API_KEY solo en el servidor (.env). Nunca en el cliente, el repo ni los logs.
// - store:false; reasoning.effort bajo; max_output_tokens acotado; timeout -> fallback.
// - text.format = json_schema strict. Strict exige additionalProperties:false y TODAS
//   las propiedades en required; aquí se deriva esa variante del contrato (los campos
//   opcionales pasan a required y admiten null). Después se valida la salida contra el
//   contrato original: si no cumple, ExtraccionInvalida y el orquestador usa fallback.
// - El relato va como DATO dentro de <relato>. Nunca se loguea texto ni respuesta.
//
// No verificado desde este entorno (la red de la sesión no llega a api.openai.com):
// la forma exacta del request y de la respuesta se tomó de ADR-001 y de la doc de la
// Responses API. Probarlo con una llamada real antes de la demo.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { validar } from "./validador.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const SCHEMA = JSON.parse(readFileSync(join(AQUI, "../contratos/extraccion.schema.json"), "utf8"));
const PROMPT = readFileSync(join(AQUI, "prompt-sistema.es-CO.md"), "utf8");
const URL_RESPONSES = "https://api.openai.com/v1/responses";
// Palabras que el modo strict puede no aceptar; el contrato completo se valida localmente.
const QUITAR = new Set(["$schema", "$id", "default", "minLength", "maxLength", "minItems", "maxItems"]);

export class ExtraccionInvalida extends Error {
  constructor(motivo) {
    super(`extraccion_invalida:${motivo}`);
    this.name = "ExtraccionInvalida";
    this.code = "extraccion_invalida";
  }
}

const admiteNull = (s) => s.type === "null" || (Array.isArray(s.type) && s.type.includes("null")) || (Array.isArray(s.anyOf) && s.anyOf.some((o) => o.type === "null"));

// Deriva la variante strict del contrato (ver contratos/README.md).
export function aEsquemaEstricto(nodo) {
  if (Array.isArray(nodo)) return nodo.map(aEsquemaEstricto);
  if (!nodo || typeof nodo !== "object") return nodo;
  const out = {};
  for (const [k, v] of Object.entries(nodo)) {
    if (QUITAR.has(k)) continue;
    out[k === "oneOf" ? "anyOf" : k] = aEsquemaEstricto(v);
  }
  if (out.properties) {
    const req = new Set(out.required ?? []);
    for (const [nombre, sub] of Object.entries(out.properties)) {
      if (req.has(nombre)) continue;
      // Opcional en el contrato -> requerido en strict, pero acepta null.
      if (!admiteNull(sub)) {
        if (sub.anyOf) sub.anyOf.push({ type: "null" });
        else if (Array.isArray(sub.type)) sub.type.push("null");
        else if (sub.enum) out.properties[nombre] = { anyOf: [sub, { type: "null" }] };
        else sub.type = [sub.type, "null"];
      }
      req.add(nombre);
    }
    out.required = [...req];
    out.additionalProperties = false;
  }
  return out;
}

// Quita los null que el modo strict obliga a mandar en campos opcionales del contrato.
function limpiarNulosOpcionales(obj) {
  const req = new Set(SCHEMA.required ?? []);
  for (const k of Object.keys(obj)) if (obj[k] === null && !req.has(k) && !admiteNull(SCHEMA.properties[k] ?? {})) delete obj[k];
  return obj;
}

export function crearAdaptadorOpenAI(opts = {}) {
  const apiKey = opts.apiKey ?? process.env.OPENAI_API_KEY;
  const modelo = opts.modelo ?? process.env.OPENAI_MODEL ?? "gpt-6-luna";
  const effort = opts.effort ?? process.env.DESI_REASONING_EFFORT ?? "low";
  const maxTokens = Number(opts.maxTokens ?? process.env.DESI_MAX_OUTPUT_TOKENS ?? 1024);
  const fetchFn = opts.fetch ?? globalThis.fetch;
  if (!apiKey) throw new Error("Falta OPENAI_API_KEY en el entorno del servidor");
  const esquema = aEsquemaEstricto(SCHEMA);

  return {
    modelo,
    async extraer({ texto, signalTimeoutMs = 8000 }) {
      const ctrl = new AbortController();
      const reloj = setTimeout(() => ctrl.abort(), signalTimeoutMs);
      let res;
      try {
        res = await fetchFn(URL_RESPONSES, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          signal: ctrl.signal,
          body: JSON.stringify({
            model: modelo,
            input: [
              { role: "system", content: PROMPT },
              { role: "user", content: `<relato>\n${texto}\n</relato>` },
            ],
            store: false,
            reasoning: { effort },
            max_output_tokens: maxTokens,
            text: { format: { type: "json_schema", name: "extraccion_desi_v1", strict: true, schema: esquema } },
          }),
        });
      } catch (e) {
        if (e?.name === "AbortError") throw new TimeoutError(signalTimeoutMs);
        throw new ExtraccionInvalida("red");
      } finally {
        clearTimeout(reloj);
      }
      if (!res.ok) throw new ExtraccionInvalida(`http_${res.status}`); // sin cuerpo en logs
      const data = await res.json();
      if (data?.status && data.status !== "completed") throw new ExtraccionInvalida(`estado_${data.status}`);
      const mensaje = (data?.output ?? []).find((o) => o.type === "message");
      const parte = mensaje?.content?.find((c) => c.type === "output_text");
      if (!parte) throw new ExtraccionInvalida(mensaje?.content?.some((c) => c.type === "refusal") ? "rechazo" : "sin_texto");
      let extraccion;
      try {
        extraccion = limpiarNulosOpcionales(JSON.parse(parte.text));
      } catch {
        throw new ExtraccionInvalida("json");
      }
      if (validar(extraccion, SCHEMA, SCHEMA, "$", []).length) throw new ExtraccionInvalida("schema");
      return extraccion;
    },
  };
}
