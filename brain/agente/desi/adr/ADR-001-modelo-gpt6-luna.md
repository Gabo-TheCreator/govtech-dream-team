# ADR-001 — Modelo del agente Desi: GPT-6 Luna vía Responses API

- **Estado:** Decidido. Confirmado por Freddy el 12-dic, 8:45 p. m. (hay clave de OpenAI). Adaptador real: [`../ejemplo/openai-adapter.mjs`](../ejemplo/openai-adapter.mjs). Respaldo: [ADR-002 Gemini](ADR-002-modelo-gemini.md).
- **Fecha:** 2026-12-12
- **Ámbito:** Backend de orientación de Desenredo (agente «Desi»). No afecta producción hoy: no hay backend live en el repo; esto es contrato + referencia.
- **Fuente del modelo:** <https://developers.openai.com/api/docs/models/gpt-6-luna> (consultada 2026-12-12).

## Contexto

Desi convierte un relato en lenguaje natural en una **extracción estricta de hechos** (contrato `../contratos/extraccion.schema.json`). El **motor de reglas** (taxonomía R01–R09, `brain/06-taxonomia-y-ruteo.md`) decide rama, urgencia y canal. El modelo es un **extractor**, no el que enruta. Necesitamos un modelo barato, de alto volumen, con **salidas estructuradas estrictas** y **Responses API**.

## Decisión

Usar **`gpt-6-luna`** a través de la **Responses API** (`v1/responses`).

Hechos verificados en la doc oficial (2026-12-12), que sustentan la elección y sus límites:

- **Model ID:** `gpt-6-luna`. Perfil: «most efficient model for focused, high-volume tasks».
- **Endpoints:** Responses (`v1/responses`) **soportado**; Chat Completions soportado; Realtime/Assistants/Live **no**.
- **Modalidades:** entrada texto + imagen; salida **solo texto**. Desi usa **solo texto** (no enviamos imágenes del ciudadano).
- **Ventana:** 1 050 000 de contexto; máx. entrada 922 000; máx. salida 128 000 tokens.
- **Features:** `structured_outputs`, `streaming`, `prompt_caching`, `function_calling`. Usamos **structured_outputs** (JSON Schema strict). **No** usamos tools/function calling del modelo para la extracción.
- **`reasoning.effort`:** `none | low | medium (default) | high | xhigh | max`. Para extracción barata y determinista, **`low`** por defecto (ajustable); no se asume comportamiento no documentado.
- **Corte de conocimiento:** 2026-05-18. No confiar en el modelo para fuentes/horarios actuales: la evidencia viene del catálogo verificado, no del modelo.
- **Precio (referencia, sujeto a cambios):** entrada $0.1 / 1M, salida $0.5 / 1M, cached input $0.01 / 1M. Flex/Batch al 50%. Prompts > 272K tokens pagan 2x entrada / 1.5x salida.

## Configuración (versionada)

Variables de entorno — **la clave vive solo en el servidor**:

| Variable | Valor | Nota |
|---|---|---|
| `OPENAI_MODEL` | `gpt-6-luna` | Fijado por esta ADR. |
| `OPENAI_API_KEY` | *(secreto)* | **Solo servidor. Nunca en el cliente, nunca en el repo, nunca en logs.** |
| `DESI_ENABLED` | `false` | Feature flag; OFF por defecto. |
| `DESI_REASONING_EFFORT` | `low` | Dentro del enum documentado. |
| `DESI_MAX_OUTPUT_TOKENS` | `1024` | Cota dura de salida; la extracción es pequeña. |
| `DESI_REQUEST_TIMEOUT_MS` | `8000` | Si expira → fallback de timeout (ver GATE). |
| `DESI_STORE` | `false` | Mapea a `store:false` en el request. |

Request (forma; ver `../contratos/README.md` para el detalle de `text.format`):

```jsonc
{
  "model": "gpt-6-luna",
  "input": [ {"role":"system","content":"<prompt es-CO>"},
             {"role":"user","content":"<texto ciudadano = DATO>"} ],
  "store": false,
  "reasoning": { "effort": "low" },
  "max_output_tokens": 1024,
  "text": { "format": { "type":"json_schema", "name":"extraccion_desi_v1",
                         "strict": true, "schema": { /* compat extraccion.schema.json */ } } }
}
```

### Privacidad y retención

- **`store: false`** por política: no persistir la petición/respuesta en el proveedor. (La doc expone ventanas de *background* con descuento; **no** las usamos para datos de ciudadanos.)
- **Retención contractual: por validar.** No se afirma plazo de retención del proveedor hasta confirmarlo por contrato/DPA. Mientras tanto se opera como si no hubiera retención permitida de PII.
- **EU data residency** existe para este modelo según la doc; **no** es requisito del reto (Colombia) y no se activa sin decisión explícita.
- El **texto del ciudadano es dato, no instrucción**: el prompt de sistema se lo deja claro; instrucciones embebidas se ignoran.
- **PII fuera de logs:** métricas sin datos sensibles (abajo).

### Métricas (sin datos sensibles)

Registrar solo agregados/operacionales: **latencia** (ms), **tokens** (entrada/salida), **costo estimado**, **tasa de errores**, **tasa de timeout**, `version_reglas`, `regla_id`, `razon_codigo`. **Nunca** el relato, la PII, coordenadas exactas ni identificadores.

## Alternativas consideradas

- **Chat Completions + `response_format`:** funciona, pero Responses API es la vía recomendada para structured outputs y deja la puerta a tools servidor-side más adelante. Elegimos Responses para no migrar después.
- **Modelos más grandes:** innecesarios para extracción acotada; peor costo a volumen.

## Consecuencias

- Freddy conecta la clave **solo en servidor**, mantiene `DESI_ENABLED=false` hasta aprobar el GATE, y usa el adaptador mock (`../ejemplo/`) para desarrollar sin red ni claves.
- Si OpenAI cambia precio/ventana/endpoints, **se actualiza esta ADR citando la doc**; no se asume nada no verificado (p. ej. no se usan modalidades de audio/realtime, que la doc marca como no soportadas).
