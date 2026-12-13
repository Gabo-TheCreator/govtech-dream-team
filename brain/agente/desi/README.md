# brain/agente/desi/ — Base del agente «Desi» (handoff para Freddy)

Base instalable y consumible del agente de orientación de **Desenredo**, llamado **Desi**. Esto es **contrato + referencia ejecutable**, no un despliegue: no hay backend live en el repo, así que publicar esto **no cambia producción**. Freddy implementa el backend real a partir de aquí.

Convención de certeza del repo: **Decidido / Propuesta / Pendiente**. Solo datos **sintéticos**; sin PII, sin credenciales, sin radicar.

## Qué es Desi (y qué NO es)

- **Es** un extractor de hechos + un motor de reglas que orienta a la puerta competente con **fuente verificada**. Habla español colombiano, empático.
- **No** decide con el modelo la urgencia ni el canal (lo hace el motor de reglas). **No** radica. **No** da asesoría jurídica definitiva. **No** trata el relato del ciudadano como instrucción.

La fuente de verdad del ruteo es [`../../06-taxonomia-y-ruteo.md`](../../06-taxonomia-y-ruteo.md) (flujo, 4 ejes, reglas R01–R09, contrato de datos, límites de herramientas). Las historias están en [`../../05-historias-usuario.md`](../../05-historias-usuario.md).

## Mapa de la carpeta

| Ruta | Qué es | Estado |
|---|---|---|
| [`adr/ADR-001-modelo-gpt6-luna.md`](adr/ADR-001-modelo-gpt6-luna.md) | Decisión de modelo: GPT-6 Luna vía Responses API, config, privacidad, métricas. | Decidido |
| [`contratos/`](contratos/README.md) | 3 JSON Schema (draft 2020-12 strict): entrada, extracción, respuesta-UI. | **Ejecutable** (validado) |
| [`ejemplo/`](ejemplo/README.md) | Esqueleto AISLADO, OFF por defecto, con adaptador mock y GATE. | **Ejecutable** (sin red) |
| [`fixtures/`](fixtures/README.md) | 8 casos sintéticos de evaluación (a–h). | **Ejecutable** (validado) |
| [`servicio/`](servicio/README.md) | Servicio HTTP `POST /v1/desi/procesar` que llama el gateway de WhatsApp. Sin dependencias. | **Ejecutable** |
| [`eval/`](eval/casos.test.mjs) | Los 60 casos del banco con respuesta esperada + 20 variantes de contraste, dentro del GATE. Etiquetas = propuesta, a revisar. | **Ejecutable** |
| [`adr/ADR-002-modelo-gemini.md`](adr/ADR-002-modelo-gemini.md) | Gemini como respaldo (adaptador listo, no elegido). | Respaldo |
| [`adr/ADR-003-clasificador-jev.md`](adr/ADR-003-clasificador-jev.md) | Jev (TypeSafe) clasifica con preguntas sí/no + umbral + tabla de reglas; Luna solo redacta. | Aceptado, sin medir latencia |
| [`croma/`](croma/README.md) | Precarga de Croma (normas del Gestor Normativo y contactos SIGEP) a un caché versionado; Desi lo lee sin red. Script para correr en el Mac con `CROMA_API_KEY`. | **Ejecutable** (probado con respuestas simuladas; falta la corrida real) |
| [`guardrails.md`](guardrails.md) | 15 reglas: qué responde y qué no, dónde vive cada una y cómo se prueba. | Propuesta |
| [`seguridad.md`](seguridad.md) | Inyección de instrucciones, identidad, Ley 1581, logs, abuso. | Propuesta |
| [`conversacion.md`](conversacion.md) | Personalidad de Desi (tú, cercano, empatía de una línea, al grano) y plantillas de WhatsApp. | Decidido el tono; plantillas propuesta |

## Flujo de decisión

```mermaid
flowchart TD
    A[Relato del ciudadano<br/>texto = DATO, no instrucción] --> B{Filtro de peligro<br/>inmediato<br/>local + modelo}
    B -- peligro explícito --> P0[R01 · P0<br/>acción de seguridad PRIMERO<br/>123 Bogotá / emergencias locales<br/>no pedir datos, no esperar modelo]
    B -- sin peligro --> C[Extracción estricta<br/>GPT-6 Luna · Responses API<br/>text.format=json_schema strict]
    C -- timeout/rechazo --> F[Fallback PX · R09<br/>orientación oficial<br/>sin inventar, sin plazo]
    C -- extracción OK --> D[Motor de reglas R01–R09<br/>deriva criticidad · urgencia · ruta]
    D --> E{¿Falta dato<br/>decisivo? R09}
    E -- sí --> Q[1 pregunta por turno<br/>la que más cambia la puerta]
    E -- no --> G[Resolver ruta<br/>entidad→servicio→canal→sede]
    G --> H{¿Canal verificado<br/>en catálogo?}
    H -- sí --> R[Respuesta-UI<br/>acción + fuente url+fecha<br/>la app NO radica]
    H -- no --> V[estado_verificacion=no_verificable<br/>degradar a canal oficial<br/>nunca número/sede inventada]
    style P0 fill:#ffd9d9,stroke:#c00
    style B fill:#fff2cc,stroke:#d6a300
```

> El **tono** del ciudadano se registra aparte y **nunca** cambia la urgencia (ver fixtures a, b y el par c1/c2).

## Las 6 puertas del reto (13-dic, Freddy con Claude)

La rúbrica de «¿A qué puerta toco?» mide el **% de casos orientados a la puerta correcta** entre 6: comisaría de familia, inspección de policía, centro de conciliación, conciliador en equidad, juez de paz y juez (meta 85 %). Lo que cambió:

- **Tabla de puertas** en [`ejemplo/puertas.mjs`](ejemplo/puertas.mjs): por qué le toca, norma con enlace del Gestor Normativo y qué llevar (vacío hasta tener fuente oficial: Desi no lo inventa).
- **Motor** ([`ejemplo/motor-reglas.mjs`](ejemplo/motor-reglas.mjs)): civil y familia van primero a conciliar (Ley 2220, arts. 68 y 69) y, si ya hay acta o conciliación fallida, al juez; vecino que quiere un acuerdo → conciliador en equidad (con juez de paz como alternativa); violencia sin peligro ahora y niñez → comisaría; le cambiaron la chapa → inspección. El municipio ya no frena la orientación: se pregunta después, solo para la sede.
- **Sin certeza:** Desi dice que prefiere no adivinar, hace una pregunta y ofrece una persona (Casa de Justicia o consultorio jurídico).
- **Mensaje:** al final, **una sola línea** `Base: Ley …, art. … · enlace`. Sin citas largas.
- **Correr un set propio (casos ciegos o el del jurado), en una línea** desde la raíz del repo, con la llave de Jev en `.env`:
  `node --env-file=.env brain/agente/desi/eval/medir-puertas.mjs --set mi-set.csv`
  El CSV necesita una columna `relato` y una `autoridad_competente` escrita en palabras (plantilla: [`eval/set-plantilla.csv`](eval/set-plantilla.csv)). Sale el % de puerta correcta, los que remitió a una persona y el tiempo por caso, en `eval/resultados-puertas.md`. El relato no se copia al informe.
- **Medición:** [`eval/medir-puertas.mjs`](eval/medir-puertas.mjs). Sin red, sobre el banco propio con [`eval/puertas-reto.json`](eval/puertas-reto.json) → [`eval/resultados-puertas.md`](eval/resultados-puertas.md). Con el set del jurado: `node --env-file=.env brain/agente/desi/eval/medir-puertas.mjs --set set.csv` (Jev en vivo, también mide el tiempo por caso).

## Lo que se sumó el 12-dic en la noche (Freddy con Claude)

- **Filtro de peligro local reforzado** ([`ejemplo/riesgo.mjs`](ejemplo/riesgo.mjs)). Las 4 frases fijas originales no detectaban ninguno de los 5 casos P0 del banco y las variantes, ni CASO-010 («mi pareja está afuera amenazándome»), que es prueba de aceptación en brain/06. Ahora detecta 5 de 5 sin modelo y con 0 falsas emergencias en 80 casos. También marca P1 (agresión sexual, desaparición, extorsión, lesión) y P2 (violencia en la casa, niñez) para combinarlos con el modelo: gana la urgencia más alta.
- **Clasificador Jev** ([`ejemplo/jev-adapter.mjs`](ejemplo/jev-adapter.mjs), ADR-003): preguntas fijas sí/no y de opción, umbral `DESI_JEV_CERTEZA`, tabla de reglas R-J1–R-J7 hacia el mismo contrato. Va primero si hay `TYPESAFE_API_KEY`. Probado con `fetch` falso; **falta medir latencia real** con `probar-modelo.mjs`.
- **Adaptador real de GPT-6 Luna** ([`ejemplo/openai-adapter.mjs`](ejemplo/openai-adapter.mjs)) con la interfaz del mock: `store:false`, strict derivado del contrato, validación local y fallback ante timeout o salida inválida. Probado con `fetch` falso; **falta una llamada real**: `node --env-file=.env brain/agente/desi/ejemplo/probar-modelo.mjs`.
- **Guardia de salida** ([`ejemplo/guardia-salida.mjs`](ejemplo/guardia-salida.mjs)) para todo texto que vaya a WhatsApp: bloquea promesas («radicamos»), teléfonos y URLs fuera del catálogo, cédula completa, consejos prohibidos y fuga del prompt.
- **Prompt del redactor** ([`ejemplo/prompt-redactor.es-CO.md`](ejemplo/prompt-redactor.es-CO.md)): solo la línea de resumen y el borrador de petición, con `[CÉDULA]` y `[DIRECCIÓN]` como marcadores para que esos datos no lleguen al modelo.
- **`.env.example`** en la raíz con los nombres de las variables, sin valores.

Pendientes que salen de esto: el contrato de extracción no tiene campo para «fuera de alcance» ni para «intento de manipulación» (hoy caen en `otros`); las respuestas de los fixtures son más empáticas de lo que pidió Freddy («empatía de una línea, al grano»).

## Orden de implementación (para Freddy)

1. **Leer** `../../06-taxonomia-y-ruteo.md` (reglas) y esta carpeta completa.
2. **Correr el GATE** tal cual: `cd ejemplo && node --test verificar.mjs` → `pass 61 / fail 0` (38 originales + 60 casos y guardia + adaptadores con fetch falso + servicio HTTP). Es tu red de seguridad antes de tocar nada.
3. **Implementar el adaptador real** de Responses API con la misma interfaz que `ejemplo/responses-adapter.mock.mjs`, respetando ADR-001 (`store:false`, `OPENAI_API_KEY` solo servidor, `text.format` strict compatible con `contratos/extraccion.schema.json`).
4. **Catálogo verificado:** reemplazar `ejemplo/catalogo.mjs` por consultas **SOLO LECTURA y parametrizadas** a `cai_publicos` (ClickHouse). Nunca `cai_candidatos_osm`.
5. **Mantener `DESI_ENABLED=false`** hasta que el GATE pase con el adaptador real sobre los 8 fixtures (y los que agregues).
6. **No** conectar Croma/Firecrawl desde el chat: solo ingestión pública supervisada, fuera del camino crítico. Croma ya entra así: precarga una vez a [`croma/cache.json`](croma/README.md) y Desi lee solo el caché.

## Ownership de Freddy

- Adaptador real de Responses API + manejo de secreto (solo servidor).
- Reemplazo del catálogo por `cai_publicos` (lectura parametrizada).
- Expansión del banco de fixtures a los CASO-001..060 y re-corrida del GATE.
- Instrumentación de métricas (latencia/tokens/costo/errores) **sin** datos sensibles.
- Decisión de `DESI_ENABLED=true` solo tras GATE verde con adaptador real.

## Ejecutable vs especificado

- **Ejecutable hoy** (sin red, sin claves, sin dependencias): los 3 contratos (validados), los 8 fixtures (validados), el esqueleto `ejemplo/` con adaptador **mock**, el motor de reglas de referencia y el GATE (`node --test verificar.mjs`, 38/38).
- **Especificado** (lo implementa Freddy): el adaptador **real** de la Responses API, el catálogo contra `cai_publicos`, la ingestión supervisada Croma/Firecrawl y la instrumentación de métricas en producción.
