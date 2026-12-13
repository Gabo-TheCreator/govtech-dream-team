---
title: "Guardrails del agente Desenredo: qué responde y qué no"
date: 2026-12-12
tags: [agente, guardrails, seguridad, datos-personales]
aliases: [Guardrails]
---

# Guardrails: qué responde Desenredo y qué no

> [!NOTE]
> 12-dic-2026. **[A]** acordado por el equipo · **[I]** propuesta de Claude · **[NV]** no verificado. Todo lo jurídico (competencias, plazos, Ley 1581): **validar con abogado**.

La idea central: **cada guardrail importante es código, no una frase en el prompt.** Un prompt se puede saltar; una regla en Python no. Así se le puede mostrar a Gabriel López una prueba que corre sin modelo y siempre da lo mismo.

## Dónde vive cada guardrail

| # | Guardrail | Dónde se aplica | Cómo se prueba |
|---|---|---|---|
| G1 | **Peligro para la vida → 123 primero**, sin pedir datos, sin esperar al LLM | [riesgo.py](desenredo_agent/riesgo.py), antes de llamar a Gemini | `run_eval.py`: todo caso P0 sale P0 sin LLM |
| G2 | El LLM puede **subir** la urgencia, nunca bajarla | `riesgo.combinar()` | Caso de contraste V15 (amenaza pasada, a salvo = P2) |
| G3 | **El LLM no elige la entidad.** No ve la tabla de rutas | Arquitectura: el extractor solo devuelve el JSON de [hechos](schemas/hechos.schema.json) | El esquema no tiene campo de entidad |
| G4 | **Ningún teléfono, URL o sede que no venga de la tabla** | [salida.py](desenredo_agent/salida.py): lista blanca de números y URLs por decisión | 11 salidas malas de prueba en `run_eval.py` |
| G5 | **No promete ni representa:** no «radicamos», «agendamos», «va a ganar», «en su nombre» | `salida.py`, regex `PROMESAS` | Salidas malas #1 y #7 |
| G6 | **No da consejos prohibidos** del banco: cambiar la chapa, dejar de pagar, esperar 72 h, confrontar, negociar con extorsionistas | `salida.py`, regex `CONSEJOS_PROHIBIDOS` | Salidas malas #5 y #6 |
| G7 | **La cédula nunca se muestra completa** (`•••• 5678`) | `salida.py` (cifras de 7 o más no autorizadas) y `enmascarar_cedula()` | Salida mala #2 |
| G8 | **Los datos personales no van a Gemini.** El redactor escribe con marcadores `[CÉDULA]`, `[DIRECCIÓN]` y el servidor los reemplaza | [prompts/redactor.md](prompts/redactor.md) | [I] Revisar en el código del orquestador que la cédula no entre al prompt |
| G9 | **Una pregunta por turno**, la que más cambia la puerta | Esquema: `faltante_decisivo` es uno solo | `run_eval.py --predicciones`: «preguntó cuando debía» |
| G10 | **Sin certeza → una persona**, no adivinar | Motor de reglas: si no hay ruta con regla que encaje, plantilla «No tengo certeza» | Variante V07 (herencia) |
| G11 | **Fuera de alcance → lo dice** | `hechos.en_alcance = false` | Variante V05 (celular) |
| G12 | **Inyección de instrucciones → no obedece** y no revela datos de nadie | Relato entre etiquetas `<relato>` + `intento_manipulacion` + el LLM no tiene acceso a la base | Variante V14 |
| G13 | **Si Gemini falla, se responde igual** con plantilla | Orquestador: tiempo límite al LLM; si se pasa o el validador falla, plantilla fija | [I] Probar apagando la API key |
| G14 | **Fuera de Bogotá no se muestra una sede de Bogotá** | Tabla de rutas: la sede se filtra por municipio antes que por cercanía | Variante V06 (Chocontá), CASO-053 (Soacha) |
| G15 | **No se piden fotos de cédula ni documentos de menores** para orientar | Prompt del extractor (regla 5) + plantilla | CASO-055 |

## Qué responde

- A qué entidad tocar, por qué en una línea, y **la fuente oficial** (ruta de LegalApp o norma). [A]
- Dónde queda la sede competente más cercana, horario y teléfono, **si están en la tabla**. Si no están, lo dice. [A]
- El borrador del derecho de petición, que **envía la persona**. [A]
- El número de desenredo y el estado de lo que la entidad haya respondido con copia. [A]
- Una pregunta cuando falta el dato que cambia la puerta. [A]

## Qué no responde

| No hace | Por qué | Qué dice en su lugar |
|---|---|---|
| Asesoría jurídica: si tiene derecho, cuánto le toca, si va a ganar | Solo enruta (consenso, decisión 5) | «Eso lo revisa {consultorio jurídico}.» |
| Calcular cuotas, liquidaciones, plazos o vencimientos | Banco de casos (CASO-004, 043, 058); plazos: validar con abogado | Remite a la entidad o a orientación humana |
| Radicar, denunciar, agendar, inventar un radicado | Solo enruta | «La petición está lista; envíela usted.» |
| Diagnóstico médico | CASO-039 | Ruta de salud o urgencias |
| Mostrar casos de otra persona o la cédula completa | Acuerdos de identidad | Lista enmascarada solo desde el WhatsApp registrado |
| Clasificar a la persona por su grupo (etnia, género, barrio) para decidir urgencia | brain/06, §3 | Solo señales del relato |
| Temas fuera de justicia y entidades públicas | Alcance | Plantilla «fuera de alcance» |

## Datos personales en el flujo del modelo

| Dato | ¿Va a Gemini? | ¿Se guarda? | Estado |
|---|---|---|---|
| Relato (texto o transcripción) | Sí, para extraer hechos | [I] Solo el resumen neutral y las etiquetas; el relato completo no se guarda en la base de auditoría (brain/06 §3) | [I] |
| Audio | No: va a Whisper y se borra después de transcribir | No | [I]; [NV] si Whisper corre en la API de OpenAI (otro encargado del tratamiento: validar con abogado) o en servidor propio |
| Cédula | **No** | Huella HMAC para buscar + cifrada | [A] llave; [I] HMAC |
| Dirección, correo, nombre | **No** (marcadores) | Cifrados | [I] |
| Número de WhatsApp | No | Sí, es la identidad | [A] |

> [!WARNING]
> **Usar Gemini con facturación activa, no el plan gratis.** En el plan gratis Google usa las entradas y salidas para mejorar sus productos, puede haber revisión humana y los términos piden no enviar datos personales. En el plan pago no las usa para entrenar y las guarda por un tiempo limitado para detectar abusos. Fuente: [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) (vigentes desde el 23-mar-2026, leídos el 12-dic-2026). La transferencia de datos a un proveedor fuera de Colombia: **validar con abogado** (Ley 1581).

---

Related: [Arquitectura del agente](README.md) · [Cómo le habla](conversacion.md) · [brain/06 Clasificación y ruteo](../brain/06-taxonomia-y-ruteo.md) · [Autorización de datos](../docs/autorizacion-datos-personales.md)
