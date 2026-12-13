# servicio/ — Servicio HTTP de Desi

Es el destino del gateway de WhatsApp de Esteban ([PR 17](https://github.com/Gabo-TheCreator/govtech-dream-team/pull/17)): el gateway en Go recibe el mensaje de Meta, responde 200 y llama aquí por HTTP interno. Sin dependencias (solo Node ≥ 22).

```bash
node --env-file=.env brain/agente/desi/servicio/servidor.mjs        # escucha en :8787
curl -s localhost:8787/salud
curl -s localhost:8787/v1/desi/procesar -H 'Content-Type: application/json' \
  -d '{"texto":"Mi vecino pone música a todo volumen de madrugada","ubicacion_municipal":null,"session_id":"wa_x","request_id":"r1","autorizacion_datos":false}'
```

## Contrato

| | |
|---|---|
| Guion | `POST /v1/desi/guion`, cuerpo `{ request_id, direccion, reiterado? }` (cualquier otro campo → 400). Devuelve `{ mensajes: [guion] }`. Solo dirección: no se pide nombre ni cédula para esto. No se loguea |
| Entrada | `POST /v1/desi/procesar`, cuerpo = [`contratos/entrada.schema.json`](../contratos/entrada.schema.json) (lo mismo que arma `desi.AEntrada` en el gateway). Máximo 16 KB |
| Salida 200 | `{ version_contrato: "v1", request_id, mensajes: [texto], decision: {regla_id, urgencia, ruta_id, uso_plantilla, …}, ms }` |
| Errores | 400 entrada inválida · 401 token · 404 ruta · 413 cuerpo grande · 500 interno (sin detalle: puede traer eco del relato) |
| Auth | Si `DESI_SERVICE_TOKEN` está definido, exige el header `X-Desi-Token` |

**El servicio no envía nada a WhatsApp.** Devuelve `mensajes` y el gateway los envía, porque es el único que conoce el número (a Desi solo le llega un id opaco). Para eso el gateway tiene que **leer el cuerpo de la respuesta** (hoy `cliente.Procesar` solo mira el código HTTP) y llamar a la API de mensajes de Meta. Hay que acordarlo con Esteban.

## Qué hace por dentro

1. Valida la entrada contra el contrato.
2. `procesar()` de [`../ejemplo/index.example.mjs`](../ejemplo/index.example.mjs): filtro de peligro local → modelo (Luna, Gemini o mock según `.env`) → motor de reglas.
3. [`mensaje.mjs`](mensaje.mjs) arma el texto solo con datos de la decisión (canal, fuente) y lo pasa por la [guardia de salida](../ejemplo/guardia-salida.mjs). Si falla, plantilla fija.
4. Loguea solo etiquetas y milisegundos, nunca el relato.

## Pendiente

- Usar las señales P1/P2 del filtro local en el motor (hoy solo se usa P0).
- Primer mensaje con la presentación de Desi y el enlace a la autorización de datos (ver [conversacion.md](../conversacion.md)).
- Persistencia de casos (cédula con HMAC, número de desenredo): no está; ver [seguridad.md](../seguridad.md).
- En el gateway: cambiar el id opaco de FNV-32 por HMAC-SHA256 con clave del servidor (FNV-32 choca entre personas y se revierte probando todos los celulares).
