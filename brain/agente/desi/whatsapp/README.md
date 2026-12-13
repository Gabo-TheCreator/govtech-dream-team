# Desi · Capa WhatsApp (referencia, OFF por defecto)

Adaptador y ruta de webhook para conectar Desi a WhatsApp Cloud API (Meta) **sin red, sin
claves y sin enviar mensajes reales**. Es una capa de referencia aislada: reutiliza el
pipeline de Desi (`../ejemplo/index.example.mjs → procesar()`) y su adaptador **mock**; no
duplica el motor de reglas ni la extracción.

**Bandera:** `DESI_WA_ENABLED=false` por defecto. Con la bandera apagada el webhook verifica
y deduplica, pero **no procesa** ni arma respuesta.

## Qué hace (y qué no)

| Archivo | Rol | Red/claves |
| --- | --- | --- |
| `verificacion.mjs` | Handshake GET (`hub.mode/verify_token/challenge`) + firma `X-Hub-Signature-256` (HMAC-SHA256 sobre el **cuerpo crudo**), comparación en tiempo constante. | No |
| `parser.mjs` | Separa `statuses` (entregas) de `messages` entrantes y **filtra por `phone_number_id`** (rechaza cualquier otro número que comparta la app). | No |
| `dedupe.mjs` | Idempotencia por **message id** (`wamid…`), LRU en memoria. En prod: store compartido con TTL. | No |
| `webhook.mjs` | Orquesta verificación → parseo → dedupe → **ida/vuelta SIMULADA** a Desi vía `procesar()` (mock) → **ack 200 liviano** (evita reintentos de Meta). | No |

No incluye: envío real a Meta (capa de salida de Freddy), persistencia, ni registro/baja del número.

## Correr los tests (sin instalar nada)

```bash
node --test brain/agente/desi/whatsapp/
```

Solo requiere Node (probado con v26; `node:test`, `node:crypto`, ESM, cero dependencias).

## Variables de entorno (solo nombres; valores en `.env` del servidor)

- `DESI_WA_ENABLED` — `false` por defecto. `true` enciende el procesamiento.
- `WHATSAPP_VERIFY_TOKEN` — token del handshake GET (solo servidor).
- `WHATSAPP_APP_SECRET` — secreto de la app para la firma del callback (solo servidor).
- `WHATSAPP_PHONE_NUMBER_ID` — `1331324870072089` (número de Desi, +57 311 764 0303).

## Plan de activación (cuando se autorice)

1. Encender con `DESI_WA_ENABLED=true` y llenar `.env` en el servidor (nunca en el repo).
2. Implementar la **capa de salida** real (envío a Graph API) por separado; esta capa deja un
   `respuesta_borrador` listo, pero no envía.
3. Suscribir el webhook y el verify token en la app de Meta — paso en vivo, fuera de este repo.

El filtro por `phone_number_id` garantiza que, aunque Desi comparta app/WABA con otro producto
(p. ej. Leodora), **solo** los eventos del número de Desi entran al pipeline.
