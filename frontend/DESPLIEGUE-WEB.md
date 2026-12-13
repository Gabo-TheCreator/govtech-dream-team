# Despliegue del canal web de Desi (2026-12-13)

**En vivo:** https://desenredo.digiworld.com.co

## Principio: Desi es UN agente con DOS canales
Decisión del equipo: Desi es un solo agente con dos canales de comunicación — WhatsApp y
la interfaz web. El **cerebro (motor) es uno solo** y vive en produccion (contenedor
`desi-motor`, con todas las reglas y parches). Cada canal es un adaptador que marca de
dónde viene el mensaje (flag de canal) y responde a ese canal.

## Arquitectura desplegada
```
Internet ──HTTPS──> Caddy (desenredo.digiworld.com.co)
                      └─> desenredo-web (:8155)   [canal WEB]
                            ├─ sirve frontend/referencia/ (interfaz de Gabriel + datos.html)
                            └─ POST /api/desi ──HTTP──> desi-motor:8153  [el MISMO cerebro]

WhatsApp (311) ──> jurismil (cable) ──HTTP──> desi-motor:8153           [canal WHATSAPP]
```
Web y WhatsApp comparten exactamente el mismo motor. No hay dos cerebros.

## Archivos
- **`servidor-web.mjs`** — el canal web. Reusa `crearServidor(opts)` del `servidor.mjs` de
  Gabriel (sin modificarlo) pasandole un `manejar` propio que reenvia por HTTP al `desi-motor`
  con el flag de canal en el header `X-Desi-Canal: web`. Mapea la respuesta del motor al
  contrato que espera la interfaz. Si el motor no responde, degrada con `motor_no_disponible`.
- **`Dockerfile.web`** — imagen Node 22 alpine, sin dependencias npm. Copia el frontend + brain/
  (para que el import estatico de Gabriel resuelva, aunque el canal web use HTTP).
- **`referencia/datos.html`** — pagina de tratamiento de datos personales (Ley 1581) con el brand.

## Operacion
- Contenedor: `desenredo-web` en la red `desenredo-net`, puerto `127.0.0.1:8155`.
- Caddy enruta el dominio: `reverse_proxy 127.0.0.1:8155`.
- Reconstruir: `docker build -f frontend/Dockerfile.web -t desenredo-web:v1 .` desde la raiz del repo.

## Pendiente (para iterar la interfaz)
- Que el frontend muestre los botones/CTA del motor (llamada, mapa, enlace) como en WhatsApp.
- Histórico de conversaciones en la web (compartir sesion con el flujo de enredos).
- Recibir/renderizar audios e imagenes por la web (hoy la interfaz es de texto).
- El flujo de enredos (consentimiento, correo) tambien por web.
