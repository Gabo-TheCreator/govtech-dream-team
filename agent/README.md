---
title: "Arquitectura del agente Desenredo"
date: 2026-12-12
tags: [agente, arquitectura, guardrails, whatsapp, gemini]
aliases: [Agente, Arquitectura del agente]
---

# Arquitectura del agente Desenredo

> [!NOTE]
> Propuesta del 12-dic-2026, 8:45 p. m., armada por Freddy con Claude a pedido de Esteban. **[A]** acordado por el equipo · **[I]** propuesta de Claude · **[NV]** no verificado · **[P]** pendiente. Lo jurídico (competencias, plazos, datos personales): **validar con abogado**.

## En una frase

El agente se llama **Desi**. [A]


**El LLM lee y redacta; el código decide.** Gemini convierte el relato en un JSON cerrado de hechos. Un filtro sin modelo detecta el peligro antes que nadie. La tabla de rutas (LegalApp + base de Juan Felipe) elige la entidad con su fuente. Un validador revisa cada mensaje antes de que salga por WhatsApp.

Eso es lo que valoran los dos jueces: Gabriel López, fuente oficial citada y pruebas deterministas; Johanna Sandoval, protección de datos y adopción. Ver [Jueces del track](../docs/jueces-del-track.md).

## El recorrido de un mensaje

```mermaid
flowchart TD
    W[WhatsApp: texto o nota de voz] --> T{¿Audio?}
    T -- sí --> WH[Whisper: audio a texto]
    T -- no --> R0
    WH --> R0[0. Filtro de riesgo sin LLM<br/>riesgo.py]
    R0 -- P0 --> U[Plantilla URGENTE: 123<br/>sin pedir datos, sin esperar]
    R0 -- resto --> X[1. Gemini extrae hechos<br/>JSON con esquema cerrado]
    X --> C[2. combinar: gana la urgencia más alta]
    C -- P0 --> U
    C --> M[3. Motor de reglas R01 a R09<br/>+ tabla de rutas LegalApp]
    M -- falta un dato --> A[Plantilla ACLARACIÓN<br/>una pregunta]
    M -- sin regla que encaje --> H[Plantilla NO TENGO CERTEZA<br/>remite a una persona]
    M -- ruta con fuente --> S[4. Sede competente más cercana<br/>primero competencia, luego distancia]
    S --> RD[5. Gemini redacta solo la línea de resumen<br/>y la petición con marcadores]
    RD --> V{6. Validador de salida<br/>salida.py}
    V -- pasa --> M1[Mensaje 1 por WhatsApp]
    V -- falla --> PF[Misma respuesta con plantilla fija] --> M1
    M1 --> D[Persona envía cédula, dirección, evidencia]
    D --> M2[Mensaje 2: número de desenredo<br/>+ petición que envía la persona]
```

## Qué hace cada pieza

| # | Pieza | Qué hace | ¿LLM? | Archivo | Estado |
|---|---|---|---|---|---|
| 0 | Filtro de riesgo | Detecta peligro inmediato, agresión sexual, desaparición, extorsión, lesión, violencia en la casa y niñez. Solo sube la urgencia | No | [desenredo_agent/riesgo.py](desenredo_agent/riesgo.py) | [I] hecho |
| 1 | Extractor | Lee el relato y llena [hechos.schema.json](schemas/hechos.schema.json): tema, intención, temporalidad, señales, municipio, el dato que falta | Gemini | [prompts/extractor.md](prompts/extractor.md) | [I] prompt listo; falta código |
| 2 | Combinar urgencia | El más urgente entre filtro y LLM. El LLM no puede bajar una alerta | No | `riesgo.combinar()` | [I] hecho |
| 3 | Motor de reglas | Reglas R01 a R09 de [brain/06](../brain/06-taxonomia-y-ruteo.md) sobre los hechos. Devuelve `ruta_id`, `regla_id`, acción primaria | No | [P] lo construye ingeniería | [A] búsqueda clásica sin LLM |
| 3b | Tabla de rutas | `(tema, subtema, intención) → entidad, tipo de institución, norma, URL de LegalApp`. Nivel 1 de LegalApp; nivel 2 (conflictos comunitarios) de la base de Juan Felipe (rama `Juan`) | No | [P] | [A] |
| 4 | Sedes | Filtra las 30.529 instituciones de LegalApp por tipo y municipio, y elige la más cercana | No | [P] | [A] |
| 5 | Redactor | Escribe una frase de resumen y el borrador de petición con `[CÉDULA]`, `[DIRECCIÓN]` como marcadores | Gemini | [prompts/redactor.md](prompts/redactor.md) | [I] |
| 6 | Validador | Bloquea promesas («radicamos»), consejos prohibidos, teléfonos y URLs que no vienen de la tabla, cédula completa, P0 sin 123. Si falla, plantilla | No | [desenredo_agent/salida.py](desenredo_agent/salida.py) | [I] hecho |
| 7 | Plantillas | Todos los mensajes que ve la persona | No | [conversacion.md](conversacion.md) | [P] tono por elegir |

**El modelo no tiene poder:** no tiene herramientas ni acceso a la base, y su salida son categorías cerradas. Ver [Seguridad](seguridad.md). **Lo que el LLM nunca ve:** la tabla de rutas, las sedes, la cédula, la dirección, el correo y los casos de otras personas. Si no los ve, no los puede inventar ni filtrar. [I]

**Si se cae Gemini:** el filtro de riesgo y las plantillas siguen. La persona recibe «No te entendí bien, ¿me lo cuentas en una frase?» o, si hubo P0, el 123. Croma y LegalApp no se consultan en vivo: la tabla se baja una vez al repo ([LegalApp](../docs/legalapp-datos-y-huecos.md)). [A]

## Documentos de esta carpeta

- [Guardrails: qué responde y qué no](guardrails.md): 15 reglas, dónde vive cada una y cómo se prueba.
- [Cómo le habla a la persona](conversacion.md): personalidad (empatía de una línea, al grano), los dos mensajes y las plantillas.
- [Seguridad, privacidad y tratamiento de datos](seguridad.md): inyección de instrucciones, identidad, Ley 1581, logs, abuso.
- [Modelo: Gemini](modelo.md): qué modelo, cuánto cuesta y qué cuidar (plan pago, no el gratis).
- [Prompt del extractor](prompts/extractor.md) y [prompt del redactor](prompts/redactor.md).
- [Esquema de hechos](schemas/hechos.schema.json).
- [Evaluación](eval/): los 60 casos con su respuesta esperada y 20 variantes de contraste.

## Evaluación

```bash
python3 -I agent/eval/construir.py      # regenera casos-esperados.jsonl desde brain/casisticas
python3 -I agent/eval/run_eval.py       # compuertas sin LLM ni red
python3 -I agent/eval/run_eval.py --predicciones pred.jsonl   # pipeline completo, cuando exista
```

Resultado del 12-dic-2026, 8:45 p. m. (solo lo determinista):

```text
Casos: 80 (60 del banco + 20 variantes)
P0 detectados por el filtro sin LLM: 5/5
Falsas emergencias (P0 donde no va): 0
Señales P1/P2 que el filtro ya ve sin LLM: 15/15
Validador de salida: 11 salidas malas y 3 buenas de prueba
OK: compuertas deterministas en verde.
```

> [!WARNING]
> **Ese 5/5 no es una métrica para el pitch todavía.** Las reglas del filtro se escribieron mirando estos mismos casos, así que acertar en ellos es lo mínimo. Para decir algo honesto en el video hace falta un **set nuevo que nadie haya visto** (por ejemplo, 20 relatos escritos por Gabriel o Juan Felipe sin mirar las reglas) y medir ahí. [I]

**Qué mide cada cosa:**

| Métrica | Compuerta | Por qué |
|---|---|---|
| P0 detectado por el filtro sin LLM | 100 % (dura) | Una emergencia perdida es lo peor que puede pasar |
| Falsas emergencias | 0 (dura) | El ruido no es una ambulancia (brain/06) |
| Urgencia P0/P1 subestimada por el pipeline | 0 (dura) | Mismo motivo |
| Puerta aceptada | Reportar «acierta X de 80» | Es el criterio de pertinencia del jurado (30 %) |
| Preguntó cuando debía | Reportar | R09: una pregunta, solo si cambia la puerta |
| Mensajes que pasan el validador sin plantilla | Reportar | Mide qué tan seguido el LLM se sale del carril |

**Las etiquetas esperadas son [I].** Las escribió Claude a partir de la columna `ruta` del banco y de las reglas de brain/06. Antes de citarlas, que las revisen dos personas del equipo y la competencia de cada una, un abogado.

> [!IMPORTANT]
> **Aclarar el origen de los 60 casos.** Esteban dijo que «se extrajeron de internet, tal cual como la persona los escribió». El [README del banco](../brain/casisticas/README.md) dice lo contrario: «60 casos sintéticos, sin PII; ninguna situación es la historia de una persona real». Si son textos reales copiados, hay que revisar que no tengan datos de personas y de qué sitio salieron (términos de uso). Si son sintéticos, no decir en el pitch que son reales. [P]

## Lo que falta para que funcione

| # | Qué | Quién | Estado |
|---|---|---|---|
| 1 | Orquestador: webhook de WhatsApp → filtro → Gemini → reglas → validador → respuesta | Freddy / Esteban | [P] |
| 2 | Tabla de rutas en JSON: las 8 a 10 rutas de la demo con `tipo_institucion`, norma y URL de LegalApp | Ingeniería + Gabriel | [P] |
| 3 | Confirmar que `gemini-3.8-flash` acepta el esquema (una llamada de prueba) | Freddy | [NV] |
| 4 | Facturación activa en el proyecto de la API key (no el plan gratis) | Esteban | [P] |
| 5 | Tono: tú, cercano (decidido). Nombre: **Desi** (decidido) | Freddy | [A] |
| 6 | Set de prueba ciego de 20 relatos | Gabriel o Juan Felipe | [I] |
| 7 | Actualizar la autorización de datos: WhatsApp, Gemini y Whisper como encargados, transferencia internacional | Juan Felipe | [P] validar con abogado |

---

Related: [brain/06 Clasificación y ruteo](../brain/06-taxonomia-y-ruteo.md) · [Banco de casos](../brain/casisticas/README.md) · [Acuerdos de identidad](../docs/2026-12-12-acuerdos-identidad-y-datos.md) · [LegalApp](../docs/legalapp-datos-y-huecos.md) · [Consenso](../docs/2026-12-12-consenso-final.md)
