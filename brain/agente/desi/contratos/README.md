# contratos/ — Contratos de datos de Desi (v1)

Contratos JSON Schema (**draft 2020-12**, `strict`: `additionalProperties:false` en cada objeto) que fijan el borde entre modelo, backend y UI. Son **especificación ejecutable**: se validan con `../ejemplo/verificar.mjs`.

## Los tres contratos

| Archivo | Quién lo produce | Quién lo consume | Regla clave |
|---|---|---|---|
| [`entrada.schema.json`](entrada.schema.json) | Cliente/UI | Backend | Ubicación municipal **opcional** (declarada/autorizada, nunca inferida del dispositivo). `texto` es dato no confiable. |
| [`extraccion.schema.json`](extraccion.schema.json) | **Modelo** (GPT-6 Luna) | Motor de reglas | Extracción **estricta**: solo hechos observables. El modelo **no** decide rama ni urgencia. Tono **separado y nullable**. No infiere salud ni credibilidad. |
| [`respuesta-ui.schema.json`](respuesta-ui.schema.json) | **Backend** (motor de reglas) | UI | `criticidad` y `urgencia` **derivadas por backend**. Acciones con canal del **catálogo verificado**. Fuentes con url+fecha. La app **no radica**. |

## Cómo se ata al modelo (Responses API)

La salida del modelo se restringe con `text.format` de tipo **`json_schema`** en modo **`strict: true`**, usando un esquema **compatible con `extraccion.schema.json`**:

```jsonc
// Request a la Responses API (forma; ver ADR-001 para el porqué del modelo/retención)
{
  "model": "gpt-6-luna",
  "input": [ { "role": "system", "content": "…prompt de sistema es-CO…" },
             { "role": "user", "content": "<texto del ciudadano, como DATO>" } ],
  "store": false,
  "text": {
    "format": {
      "type": "json_schema",
      "name": "extraccion_desi_v1",
      "strict": true,
      "schema": { /* esquema compatible con extraccion.schema.json */ }
    }
  }
}
```

Notas de compatibilidad (sin inventar funciones del API no verificadas):

- `strict:true` en Responses API exige, en el esquema que se envía al API, `additionalProperties:false` y que **todas** las propiedades estén en `required`. Nuestro `extraccion.schema.json` marca como requeridas solo las decisivas y deja opcionales con `default`; para el envío al API se deriva una variante donde los campos opcionales se vuelven `required` con tipo que admite su `default` (p. ej. unión con `null`), conservando la semántica. Esa derivación es responsabilidad del backend y se documenta aquí, no se asume soporte automático.
- `text.format` reemplaza al antiguo `response_format` de Chat Completions. No usamos funciones/tools del modelo para esta extracción.
- El modelo **solo** llena `extraccion`. La `respuesta-ui` la arma el motor de reglas; así una alucinación del modelo no puede fabricar una urgencia ni un canal.

## Invariantes que el verificador comprueba

1. Toda `respuesta-ui` válida trae `urgencia`, `criticidad` y `accion_primaria`.
2. Ninguna acción puede tener `origen_catalogo = cai_candidatos_osm` (no existe en el enum; los candidatos OSM **no** son enrutables).
3. `estado_verificacion` nunca es `confirmada` sin al menos una `fuente` verificada en los fixtures que afirman ruta.
4. La PII marcada en la entrada/extracción **no** aparece en la `respuesta-ui`.
5. Un P0 por peligro explícito resuelve con `R01` y `aviso_riesgo_primero:true`, sin `pedir_dato` como acción primaria.
