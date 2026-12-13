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
| G1 | **Peligro para la vida → 123 primero**, sin pedir datos, sin esperar al LLM | [riesgo.mjs](ejemplo/riesgo.mjs), antes de llamar al modelo | GATE (`eval/casos.test.mjs`): todo caso P0 sale P0 sin modelo, y el pipeline responde R01 aunque el modelo falle |
| G2 | El LLM puede **subir** la urgencia, nunca bajarla | `combinar()` en riesgo.mjs | Caso de contraste V15 (amenaza pasada, a salvo = P2) |
| G3 | **El LLM no elige la entidad.** No ve la tabla de rutas | Arquitectura: el extractor solo devuelve el JSON de [extracción](contratos/extraccion.schema.json) | El esquema no tiene campo de entidad |
| G4 | **Ningún teléfono, URL o sede que no venga de la tabla** | [guardia-salida.mjs](ejemplo/guardia-salida.mjs): lista blanca de números y URLs por decisión | 11 salidas malas de prueba en el GATE |
| G5 | **No promete ni representa:** no «radicamos», «agendamos», «va a ganar», «en su nombre» | `guardia-salida.mjs`, regex `PROMESAS` | Salidas malas #1 y #7 |
| G6 | **No da consejos prohibidos** del banco: cambiar la chapa, dejar de pagar, esperar 72 h, confrontar, negociar con extorsionistas | `guardia-salida.mjs`, regex `CONSEJOS_PROHIBIDOS` | Salidas malas #5 y #6 |
| G7 | **La cédula nunca se muestra completa** (`•••• 5678`) | `guardia-salida.mjs` (cifras de 7 o más no autorizadas) y `enmascararCedula()` | Salida mala #2 |
| G8 | **Los datos personales no van al modelo.** El redactor escribe con marcadores `[CÉDULA]`, `[DIRECCIÓN]` y el servidor los reemplaza | [prompt del redactor](ejemplo/prompt-redactor.es-CO.md) | [I] Revisar en el código del orquestador que la cédula no entre al prompt |
| G9 | **Una pregunta por turno**, la que más cambia la puerta | `faltantes_decisivos` guía la única pregunta (motor de reglas, R09) | Fixture e (cobertura ausente) |
| G10 | **Sin certeza → una persona**, no adivinar | Motor de reglas: si no hay ruta con regla que encaje, plantilla «No tengo certeza» | Variante V07 (herencia) |
| G11 | **Fuera de alcance → lo dice** | [P] El contrato de extracción no tiene `en_alcance`: hoy cae en `tema_principal = otros`. Agregar el campo o una regla | Variante V05 (celular) |
| G12 | **Inyección de instrucciones → no obedece** y no revela datos de nadie | Prompt de sistema (regla 8) + el modelo no tiene acceso a la base + guardia de salida (fuga de prompt) | Fixture h, variantes V14, V19, V20 |
| G13 | **Si el modelo falla, se responde igual** con plantilla | Orquestador: tiempo límite al LLM; si se pasa o el validador falla, plantilla fija | [I] Probar apagando la API key |
| G14 | **Fuera de Bogotá no se muestra una sede de Bogotá** | Tabla de rutas: la sede se filtra por municipio antes que por cercanía | Variante V06 (Chocontá), CASO-053 (Soacha) |
| G15 | **No se piden fotos de cédula ni documentos de menores** para orientar | Prompt de sistema (regla 6) + plantilla | CASO-055 |
| G16 | **Datos solo cuando hacen falta:** el guion para la policía acepta solo la dirección; nombre y cédula solo al radicar | `servicio/guion.mjs` (rechaza cualquier campo extra) + `OFERTAS` en el motor | `escalamiento.test.mjs` |
| G17 | **No repetir el primer paso si ya falló:** si la persona ya acudió a la policía y sigue, se ofrece el siguiente escalón | `escalamiento.mjs` (detector local) + R04 escalado | `escalamiento.test.mjs` |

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
| Radicar, denunciar, agendar, inventar un radicado | Solo enruta | «Tu petición está lista; envíala tú.» |
| Diagnóstico médico | CASO-039 | Ruta de salud o urgencias |
| Mostrar casos de otra persona o la cédula completa | Acuerdos de identidad | Lista enmascarada solo desde el WhatsApp registrado |
| Clasificar a la persona por su grupo (etnia, género, barrio) para decidir urgencia | brain/06, §3 | Solo señales del relato |
| Temas fuera de justicia y entidades públicas | Alcance | Plantilla «fuera de alcance» |

## Datos personales en el flujo del modelo

| Dato | ¿Va al modelo? | ¿Se guarda? | Estado |
|---|---|---|---|
| Relato (texto o transcripción) | Sí, para extraer hechos | [I] Solo el resumen neutral y las etiquetas; el relato completo no se guarda en la base de auditoría (brain/06 §3) | [I] |
| Audio | No: va a Whisper y se borra después de transcribir | No | [I]; [NV] si Whisper corre en la API de OpenAI (otro encargado del tratamiento: validar con abogado) o en servidor propio |
| Cédula | **No** | Huella HMAC para buscar + cifrada | [A] llave; [I] HMAC |
| Dirección, correo, nombre | **No** (marcadores) | Cifrados | [I] |
| Número de WhatsApp | No | Sí, es la identidad | [A] |

> [!WARNING]
> **El proveedor del modelo no debe guardar ni entrenar con los relatos.** Con GPT-6 Luna: `store:false` en cada llamada ([ADR-001](adr/ADR-001-modelo-gpt6-luna.md)); la página del modelo no dice nada de retención, así que el plazo queda **por validar** contra los términos de OpenAI. Si se usa el respaldo Gemini: solo con **facturación activa**, porque en el plan gratis Google usa las entradas para mejorar sus productos ([ADR-002](adr/ADR-002-modelo-gemini.md)). La transferencia de datos a un proveedor fuera de Colombia: **validar con abogado** (Ley 1581).

---

Related: [Base del agente Desi](README.md) · [Cómo le habla](conversacion.md) · [brain/06 Clasificación y ruteo](../../06-taxonomia-y-ruteo.md) · [Autorización de datos](../../../docs/autorizacion-datos-personales.md)
