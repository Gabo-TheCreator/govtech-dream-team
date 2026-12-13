# ejemplo/ — Esqueleto de referencia de Desi (NO CONECTADO)

> **NO CONECTADO / referencia.** Este código **no** se despliega, **no** usa red, **no** usa `OPENAI_API_KEY` y **no** persiste nada. Es el molde mínimo para que Freddy implemente el backend real. El agente está **OFF por defecto** (`DESI_ENABLED=false`). No cambia producción porque **no hay backend live** en este repo.

## Qué hay

| Archivo | Rol | ¿Ejecutable? |
|---|---|---|
| `prompt-sistema.es-CO.md` | Prompt de sistema del extractor (es-CO, tono≠urgencia, 1 pregunta/turno, no radica, contenido = dato). | Documento |
| `responses-adapter.mock.mjs` | Adaptador **mock** de la Responses API: extracción determinista por fixture o timeout simulado. Sin red ni claves. | ✅ |
| `motor-reglas.mjs` | Motor de reglas R01–R09: deriva criticidad/urgencia/ruta/acción. **R01/P0 se evalúa primero.** | ✅ |
| `catalogo.mjs` | Catálogo **verificado** de canales/fuentes (en prod: `cai_publicos`, nunca `cai_candidatos_osm`). | ✅ |
| `index.example.mjs` | Orquestador: peligro local → extracción (mock) → reglas. Redacción de logs sin PII. | ✅ |
| `validador.mjs` | Validador JSON Schema draft 2020-12 (subconjunto usado), **sin dependencias**. | ✅ |
| `verificar.mjs` | **GATE**: valida schemas + fixtures y corre las invariantes duras + pipeline mock. | ✅ |
| `riesgo.mjs` | Filtro de riesgo local (P0/P1/P2) antes del modelo; `combinar()` solo sube urgencia. | ✅ |
| `guardia-salida.mjs` | Revisa todo texto antes de WhatsApp (promesas, números/URLs fuera del catálogo, cédula, fuga de prompt). | ✅ |
| `openai-adapter.mjs` | Adaptador **real** GPT-6 Luna (Responses API, strict, `store:false`). | ✅ con fetch falso; falta llamada real |
| `jev-adapter.mjs` | Clasificador **Jev** (TypeSafe): preguntas sí/no + umbral + tabla de reglas (ADR-003). | ✅ con fetch falso; falta llamada real |
| `gemini-adapter.mjs` | Adaptador de respaldo Gemini (ADR-002). | ✅ con fetch falso |
| `probar-modelo.mjs` | Una llamada real con un relato sintético: `node --env-file=.env brain/agente/desi/ejemplo/probar-modelo.mjs`. | Requiere clave |
| `prompt-redactor.es-CO.md` | Prompt del redactor (resumen de una línea + borrador de petición con marcadores). | Documento |

## Cómo correrlo (sin instalar nada)

```bash
cd brain/agente/desi/ejemplo
node --test verificar.mjs      # GATE completo (schemas + fixtures + pipeline mock)
node index.example.mjs         # demo del pipeline, OFF por defecto
DESI_ENABLED=true node index.example.mjs   # "encendido" de referencia (sigue sin red)
```

Requiere solo **Node** (probado con v26; usa `node:test` y ESM, sin dependencias externas). No hay `package.json` a propósito: no hay nada que instalar.

## Resultado esperado del GATE

`node --test verificar.mjs` debe reportar **todas** las pruebas en verde: `pass 38 / fail 0`. Cubre:

- Validación estricta de los 3 contratos y de los 8 fixtures (entrada/extracción/salida).
- Peligro explícito → `P0`/`R01`/`aviso_riesgo_primero`, sin pedir datos antes.
- Cero canales de candidatos OSM; `confirmada` exige fuente verificada.
- PII sintética **no** aparece en salida ni en extracción.
- Par de contraste: mismo rama/urgencia, tono distinto.
- Pipeline mock: peligro-first, fallback de timeout, ruteo de ruido.
- Control negativo: una salida con `origen_catalogo` OSM **no** pasa el schema.

## Lo que el adaptador real (Freddy) debe respetar

1. Misma interfaz `extraer({ texto, signalTimeoutMs }) -> extraccion`.
2. `text.format = json_schema` **strict** con esquema compatible con `../contratos/extraccion.schema.json` (ver ADR-001).
3. `OPENAI_API_KEY` **solo servidor**; `store:false`; timeout → `fallbackTimeout()`.
4. El canal de toda acción sale del **catálogo verificado**, jamás del texto del modelo.
