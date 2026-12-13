# Dockerfile multi-stage para el gateway de transporte WhatsApp -> Desi.
# Runtime mínimo (distroless) y NO-root. Secretos/variables se inyectan en
# RUNTIME (env del orquestador), nunca se hornean en la imagen.
# TLS lo termina el proxy del VPS, no este binario.

# ---- build ----------------------------------------------------------------
FROM golang:1.26-alpine AS build
WORKDIR /src

# Caché de módulos (sin dependencias externas en este prototipo, pero el patrón
# queda listo para cuando se agreguen).
COPY go.mod ./
RUN go mod download

COPY . .

# Binario estático, sin símbolos de depuración, para un runtime distroless.
ENV CGO_ENABLED=0 GOOS=linux
RUN go build -trimpath -ldflags="-s -w" -o /out/gateway ./cmd/gateway

# ---- runtime --------------------------------------------------------------
# distroless static: sin shell, sin package manager, superficie mínima.
# :nonroot corre como uid 65532 (no-root).
FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app

COPY --from=build /out/gateway /app/gateway

# Volumen persistente para la idempotencia (dedupe) de un contenedor único.
# En prod multi-réplica esto se reemplaza por un store compartido (Redis/DynamoDB).
VOLUME ["/data"]

# Puerto de la app (coincide con PORT por defecto). TLS lo termina el proxy.
EXPOSE 8080

# Usuario no-root (provisto por la imagen distroless :nonroot).
USER nonroot:nonroot

# Variables (SOLO nombres; valores inyectados en runtime):
#   DESI_WA_ENABLED=false  WHATSAPP_VERIFY_TOKEN  WHATSAPP_APP_SECRET
#   WHATSAPP_PHONE_NUMBER_ID=1331324870072089  DESI_AGENT_URL  PORT=8080
#   DEDUPE_PATH=/data/dedupe.log
ENV DESI_WA_ENABLED=false \
    PORT=8080 \
    DEDUPE_PATH=/data/dedupe.log

ENTRYPOINT ["/app/gateway"]
