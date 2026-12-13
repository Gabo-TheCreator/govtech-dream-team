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

## Orden de implementación (para Freddy)

1. **Leer** `../../06-taxonomia-y-ruteo.md` (reglas) y esta carpeta completa.
2. **Correr el GATE** tal cual: `cd ejemplo && node --test verificar.mjs` → `pass 38 / fail 0`. Es tu red de seguridad antes de tocar nada.
3. **Implementar el adaptador real** de Responses API con la misma interfaz que `ejemplo/responses-adapter.mock.mjs`, respetando ADR-001 (`store:false`, `OPENAI_API_KEY` solo servidor, `text.format` strict compatible con `contratos/extraccion.schema.json`).
4. **Catálogo verificado:** reemplazar `ejemplo/catalogo.mjs` por consultas **SOLO LECTURA y parametrizadas** a `cai_publicos` (ClickHouse). Nunca `cai_candidatos_osm`.
5. **Mantener `DESI_ENABLED=false`** hasta que el GATE pase con el adaptador real sobre los 8 fixtures (y los que agregues).
6. **No** conectar Croma/Firecrawl desde el chat: solo ingestión pública supervisada, fuera del camino crítico, validada con Adela antes.

## Ownership de Freddy

- Adaptador real de Responses API + manejo de secreto (solo servidor).
- Reemplazo del catálogo por `cai_publicos` (lectura parametrizada).
- Expansión del banco de fixtures a los CASO-001..060 y re-corrida del GATE.
- Instrumentación de métricas (latencia/tokens/costo/errores) **sin** datos sensibles.
- Decisión de `DESI_ENABLED=true` solo tras GATE verde con adaptador real.

## Ejecutable vs especificado

- **Ejecutable hoy** (sin red, sin claves, sin dependencias): los 3 contratos (validados), los 8 fixtures (validados), el esqueleto `ejemplo/` con adaptador **mock**, el motor de reglas de referencia y el GATE (`node --test verificar.mjs`, 38/38).
- **Especificado** (lo implementa Freddy): el adaptador **real** de la Responses API, el catálogo contra `cai_publicos`, la ingestión supervisada Croma/Firecrawl y la instrumentación de métricas en producción.
