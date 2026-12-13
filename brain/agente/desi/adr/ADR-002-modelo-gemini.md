---
title: "ADR-002: Gemini como respaldo de Desi"
date: 2026-12-12
tags: [agente, gemini, modelo, costos]
aliases: [Modelo]
---

# ADR-002 — Gemini como respaldo de Desi

> [!NOTE]
> **Estado: respaldo, no elegido.** El modelo de Desi es GPT-6 Luna ([ADR-001](ADR-001-modelo-gpt6-luna.md)); Freddy lo confirmó el 12-dic a las 8:45 p. m. porque ya tiene la clave de OpenAI. El adaptador de Gemini ([gemini-adapter.mjs](../ejemplo/gemini-adapter.mjs)) queda listo y probado sin red: si solo hay `GEMINI_API_KEY`, Desi lo usa. **[C]** leído en la fuente · **[I]** inferencia de Claude · **[NV]** no verificado.

## Por qué Gemini sirve aquí

El LLM en Desenredo hace un trabajo chico: leer un relato corto y llenar un JSON cerrado, y redactar una frase y un borrador. No decide la entidad. Para eso no hace falta el modelo más grande; hace falta uno barato, rápido y que respete un esquema JSON. Gemini cumple:

- **Salida estructurada con esquema JSON**: soporta `enum`, `required`, `additionalProperties` y tipos con `null`, que es lo que usa [extraccion.schema.json](../contratos/extraccion.schema.json) (el adaptador convierte los `oneOf` con null a `type: [X, "null"]`). La documentación aclara que garantiza JSON válido **pero no correcto**: hay que validarlo en el código. [C] [Structured output](https://ai.google.dev/gemini-api/docs/structured-output), actualizado el 18-may-2026.
- **Precio bajo** (tabla abajo). [C]
- **Mismo proveedor que Google Cloud**, por si el Ministerio ya usa Google. [NV]

## Qué modelo usar

| Uso | Modelo recomendado | Precio por millón de tokens (plan pago) | Estado |
|---|---|---|---|
| Extractor de hechos | `gemini-3.8-flash` | USD 0,75 entrada / 3,75 salida hasta el 31-dic-2026; luego 1,50 / 7,50 | [C] precio; [NV] que acepte salida estructurada (la página de structured output que leí es de mayo y no lo lista). Probarlo con una llamada antes de seguir |
| Respaldo si el anterior falla o es lento | `gemini-3.5-flash-lite` | USD 0,30 / 2,50 | [C] precio |
| Redactor (resumen y petición) | El mismo del extractor | | [I] |

Fuentes: [Precios de la API de Gemini](https://ai.google.dev/gemini-api/docs/pricing) y [Modelos](https://ai.google.dev/gemini-api/docs/models) (página actualizada el 28-oct-2026; leída el 12-dic-2026 en copia guardada). Los nombres de modelo cambian rápido: **confírmenlos en AI Studio** antes de fijarlos en el código.

Configuración [I]: temperatura 0 en el extractor, 0,3 en el redactor; tiempo límite de 6 s por llamada; si se pasa, plantilla sin LLM (guardrail G13).

## Cuánto cuesta la demo [I]

- Un turno ≈ 1.500 tokens de entrada (prompt + esquema + relato) y 300 de salida.
- Con `gemini-3.8-flash`: 1.500 × 0,75/1M + 300 × 3,75/1M ≈ **USD 0,0022 por turno**.
- Una conversación completa (extraer, aclarar una vez, redactar petición) ≈ 4 llamadas ≈ USD 0,01.
- Correr los 80 casos de evaluación tres veces ≈ USD 0,50.
- Los «20 mil» que va a recargar cada uno (si son pesos, unos USD 5 [NV] la tasa) alcanzan para cientos de conversaciones. El costo no es el problema; el límite de peticiones por minuto sí puede serlo en la demo con el jurado: revisar la cuota del proyecto en AI Studio. [NV]

## Lo que hay que cuidar

| Riesgo | Detalle | Qué hacer |
|---|---|---|
| **Plan gratis** | En el plan gratis Google usa las entradas y salidas para mejorar sus productos, puede haber revisión humana, y los términos dicen «no envíe información sensible, confidencial o personal». [C] [Términos adicionales](https://ai.google.dev/gemini-api/terms), vigentes desde el 23-mar-2026 | **Facturación activa** en el proyecto de la API key. En el plan pago no se usan para entrenar; se guardan un tiempo limitado solo para detectar abusos. [C] |
| **Edad** | Los términos piden 18 años para usar la API y prohíben apps dirigidas a menores de 18. [C] | Desenredo no se dirige a menores. Si un menor escribe, se enruta igual (ICBF 141); **validar con abogado** |
| **Uso profesional** | Los términos dicen que el servicio es para fines profesionales o de negocio. [C] | Desenredo es un servicio, no uso personal. OK [I] |
| **Transferencia internacional** | Los relatos salen de Colombia a Google | Decirlo en la autorización de datos y **validar con abogado** (Ley 1581) |
| **JSON válido pero equivocado** | Garantía solo sintáctica [C] | Validar `enum` y combinar con el filtro de riesgo determinista |

## Audio: Whisper o Gemini

El equipo decidió **Whisper** para las notas de voz. [A] Una opción a considerar: Google tiene `gemini-3.5-transcribe` (voz a texto, USD 2,00 por millón de tokens de audio de entrada). [C precio] Usarlo dejaría **un solo proveedor** que recibe datos personales en vez de dos (Google y OpenAI), que es un argumento para Johanna. [I] No cambia la arquitectura: es una función `transcribir(audio) -> texto`. Si Whisper corre en la API de OpenAI o en un servidor propio: [NV].

## Alternativas que no se eligieron

| Opción | A favor | En contra |
|---|---|---|
| Claude (Anthropic) o GPT (OpenAI) | Buenos con esquemas y español | Sin ventaja clara para un JSON chico; el equipo ya tiene créditos en Gemini |
| Modelo abierto en servidor propio | Los relatos no salen del servidor | Montar GPU en 24 h no cabe |
| Sin LLM (solo reglas) | 100 % determinista | No entiende «ese man no me a pagao». El reto pide lenguaje natural |

---

Related: [Arquitectura del agente](../README.md) · [Guardrails](../guardrails.md)
