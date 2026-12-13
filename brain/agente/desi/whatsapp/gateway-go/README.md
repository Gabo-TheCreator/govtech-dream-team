# Desi · Gateway de transporte WhatsApp (Go + Docker) — referencia, OFF por defecto

Transporte/webhook **delgado** en Go (`net/http`, sin framework) que recibe los
callbacks de WhatsApp Cloud API (Meta) y los entrega al agente **Desi existente**
por un contrato HTTP interno versionado. **NO está desplegado, NO apunta a Meta,
NO envía mensajes reales.** `DESI_WA_ENABLED=false` por defecto.

## Por qué Go + Docker (decisión aprobada de diseño/destino)

- **Destino futuro:** VPS de producción con Docker.
- **Transporte en Go:** binario ligero, arranque rápido, poca RAM, un solo
  contenedor sin runtime pesado.
- Es un **tramo encadenado** sobre la rama `agente/desi-whatsapp`: la capa Node
  (`../`) queda como **referencia/fixture** del contrato y la lógica de Desi; **no
  es un segundo webhook de producción**.

## Arquitectura: quién hace qué (se preserva el diseño de Desi)

```
Meta (WhatsApp Cloud API)
      │  HTTPS (TLS lo termina el proxy del VPS, NO el binario)
      ▼
[proxy inverso del VPS]  ──►  [gateway Go]  ──(HTTP interno)──►  [agente Desi]
                                   │                                  │
                         transporte delgado:                lógica real (motor de
                         verifica, filtra, deduplica,        reglas + adaptadores,
                         acusa 200, encola                   hoy en Node) — NO se
                                                              reescribe aquí
```

- **El gateway NO reimplementa Desi.** Solo transporta. El contrato hacia Desi es
  `POST {DESI_AGENT_URL}/v1/desi/procesar` con el shape de `entrada.schema.json`
  (v1). Si el shape cambia, se sube la versión de ruta (`/v2/...`) sin romper lo viejo.
- **El Node (`../webhook.mjs`, `../parser.mjs`, …) es la referencia** del mismo
  contrato y de la ida/vuelta simulada. El Go es el espejo de transporte.

## Qué implementa el gateway (paridad con la referencia Node)

| Pieza | Archivo | Nota |
| --- | --- | --- |
| GET challenge | `internal/wa/verificacion.go` | `hub.mode/verify_token/challenge`, comparación tiempo constante |
| Firma `X-Hub-Signature-256` | `internal/wa/verificacion.go` | **HMAC-SHA256 sobre los BYTES CRUDOS** del body (no sobre JSON re-serializado) |
| Filtro por `phone_number_id` | `internal/wa/parser.go` | solo el número de Desi (`1331324870072089`); rechaza cualquier otro de la misma app (p. ej. Leodora) |
| Statuses vs mensajes | `internal/wa/parser.go` | separa entregas de mensajes entrantes |
| Idempotencia **persistente** | `internal/dedupe/dedupe.go` | log en volumen `/data` → **sobrevive reinicio** del contenedor |
| Acuse no bloqueante | `internal/wa/servidor.go` | encola **antes** de responder 200; Desi/LLM se procesa en un worker aparte |
| Límites/timeouts | `internal/wa/servidor.go` + `cmd/gateway/main.go` | `MaxBytesReader` (1 MiB), read/write timeouts |
| Health/readiness | `internal/wa/servidor.go` | `/healthz` (liveness), `/readyz` (readiness, 503 al drenar) |
| Apagado limpio | `cmd/gateway/main.go` | SIGTERM → `http.Server.Shutdown` + drenado del worker con `context` |

### Acuse no bloqueante + entrega

- El `POST /webhook` responde **200 `EVENT_RECEIVED`** apenas valida firma,
  filtra, deduplica y **encola** el evento. El llamado a Desi (potencialmente
  lento/LLM) ocurre en un worker, **fuera del path del acuse**, para que Meta
  **no reintente por lentitud del modelo**.
- Entrega **at-least-once** hacia Desi: el worker reintenta con backoff. **No se
  afirma exactly-once outbound**; la idempotencia aguas abajo la asegura Desi /
  la capa de salida. Agotados los reintentos, en prod va a una **dead-letter
  durable** (aquí se loguea).
- **Idempotencia que sobrevive reinicio:** en el prototipo de **un solo
  contenedor** el dedupe se persiste a disco en `/data` (volumen montado). En
  **prod multi-réplica esto NO basta**: debe ser un **store compartido con TTL**
  (Redis/DynamoDB) para que la idempotencia valga entre instancias.

## Variables de entorno (solo nombres; valores inyectados en runtime, nunca en la imagen)

- `DESI_WA_ENABLED` — `false` por defecto. `true` enciende el procesamiento a Desi.
- `WHATSAPP_VERIFY_TOKEN` — token del handshake GET.
- `WHATSAPP_APP_SECRET` — secreto de la app para la firma del callback.
- `WHATSAPP_PHONE_NUMBER_ID` — `1331324870072089` (número de Desi).
- `DESI_AGENT_URL` — base del agente Desi interno (p. ej. `http://desi:3000`).
- `PORT` — puerto de escucha (default `8080`).
- `DEDUPE_PATH` — ruta del log de dedupe en el volumen (default `/data/dedupe.log`).

## Correr

```bash
# tests (no requiere Docker)
go test ./...

# build + run local
go build -o /tmp/gateway ./cmd/gateway
PORT=8080 WHATSAPP_PHONE_NUMBER_ID=1331324870072089 /tmp/gateway

# Docker (requiere daemon arriba)
docker build -t desi-wa-gateway .
docker run --rm -p 8080:8080 \
  -e WHATSAPP_VERIFY_TOKEN=... -e WHATSAPP_APP_SECRET=... \
  -e WHATSAPP_PHONE_NUMBER_ID=1331324870072089 \
  -e DESI_AGENT_URL=http://host.docker.internal:3000 \
  -v desi_dedupe:/data \
  desi-wa-gateway
curl -s localhost:8080/healthz   # -> ok
```

## Topología real del VPS

**No se conoce** (no hay IPs/hosts confirmados en este repo). **No se inventan.**
El diseño asume: un proxy inverso que **termina TLS** y hace pasar el body **sin
alterar** (crítico para la firma sobre bytes crudos) al contenedor del gateway;
el gateway habla a Desi por red interna. Las IPs, dominio, proxy concreto
(nginx/Caddy/Traefik) y el orquestador (Compose/systemd) deben **confirmarse con
Esteban antes del corte**.

## Plan de cambio en vivo (cuando se autorice — esto NO autoriza el corte)

1. Provisionar el VPS + proxy con TLS; publicar el gateway en una ruta `/webhook`.
2. Levantar el **servicio Desi** real y fijar `DESI_AGENT_URL`.
3. Arrancar el gateway con `DESI_WA_ENABLED=false` y verificar `/healthz` y `/readyz`.
4. Verificar el **handshake GET** desde Meta (verify token) con el webhook apuntando
   al VPS — **paso en vivo fuera de este repo**.
5. Mandar un POST de prueba **firmado** (fixture) y confirmar acuse 200 + dedupe.
6. Encender `DESI_WA_ENABLED=true` solo tras validar el ida/vuelta contra Desi.

## Rollback

- **Inmediato:** `DESI_WA_ENABLED=false` (deja de procesar; sigue acusando) o
  des-suscribir el webhook en la app de Meta.
- **Contenedor:** volver a la imagen/tag anterior; el volumen `/data` conserva la
  idempotencia para no reprocesar.
- **Total:** quitar la ruta `/webhook` del proxy → Meta deja de entregar.

## Qué debe confirmarse ANTES del corte en vivo

- [ ] IP/host/dominio y proxy del VPS (y que **no altera el body**).
- [ ] Servicio Desi desplegado y `DESI_AGENT_URL` alcanzable desde el gateway.
- [ ] `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` inyectados en runtime (no en repo/imagen).
- [ ] Store de dedupe: volumen persistente (1 réplica) **o** store compartido (multi-réplica).
- [ ] Dead-letter/observabilidad para eventos que agoten reintentos.
- [ ] Plan de rollback probado y responsable del corte definido.
- [ ] Que el corte **no** afecte a Jurismil/Leodora ni al número compartido.

> **No** registrar/dar de baja el número, **no** apuntar Meta al VPS y **no**
> enviar mensajes reales hasta que Esteban apruebe explícitamente el corte.
