# Sistema de Enredos — Desenredo

Tracking ciudadano de trámites: Desi orienta, **ofrece** armar la solicitud, la **envía por correo a la entidad** competente (con el ciudadano en copia), y entrega un **número de enredo** para seguimiento sin login.

> Desenredo **orienta y da seguimiento**. No representa al ciudadano ni radica en su nombre. "Destravar el proceso, no enredar la pita."

Construido el 2026-12-13 durante la hackatón, en vivo sobre la línea real de WhatsApp (+57 311 764 0303).

## Qué hace (flujo end-to-end, funcionando)

1. El ciudadano cuenta su problema → Desi lo clasifica (6 puertas) y lo orienta.
2. Desi **ofrece**: *"¿Quieres que te ayude a enviar tu solicitud a la entidad y te dé un número de seguimiento?"*
3. Si acepta, recolecta paso a paso: **nombre → documento → correo**.
4. Pide **consentimiento habeas data** (Ley 1581 de 2012) explícito antes de enviar.
5. Con el "SÍ":
   - Genera un **número de enredo** (`ENR-XXXXXX`, legible, sin O/0/I/1).
   - Redacta el correo con la marca (sobrio, sin HTML pesado para no caer en spam).
   - **Envía el correo real** a la entidad por SMTP, con el ciudadano en **copia**.
   - Guarda todo en ClickHouse (tracking + trazabilidad).
6. Consulta **sin login**: el ciudadano escribe `consultar` → documento → número de enredo → Desi devuelve el estado.

## Arquitectura

```
WhatsApp (311) → jurismil/app.py (cable)
                   ├─ desi-motor (clasificación: 6 puertas, GPT-6 Luna + Jev)
                   └─ enredos.py
                        ├─ ClickHouse Cloud  (DB desenredo: enredos, enredo_eventos, entidades)
                        └─ SMTP Gmail         (envío real a la entidad, ciudadano en copia)
```

### Base de datos (ClickHouse, DB `desenredo`)

- **`enredos`** — `ReplacingMergeTree(version, is_deleted)`. Un registro por enredo.
  - **Llave de la persona:** `documento` (único e intransferible).
  - **Llave pública:** `numero_enredo` (resultante de la creación).
  - Una persona puede tener **varios enredos** (`ORDER BY (documento, numero_enredo)`).
  - Estados: `creado → correo_enviado → en_tramite → respondido → cerrado`.
  - Lecturas con `FINAL` (deduplicación del ReplacingMergeTree).
- **`enredo_eventos`** — append-only. Toda la trazabilidad: creado, correo_enviado, consulta, respuesta_entidad.
- **`entidades`** — directorio de correos oficiales por `puerta` + `municipio` (con fallback `*`).

Ver [`schema-clickhouse.sql`](schema-clickhouse.sql).

### Dos llaves de consulta (sin login)

`documento` + `numero_enredo` localizan el enredo. Es intencional: no hay cuentas ni contraseñas, solo esos dos datos que el ciudadano conoce.

## Archivos

- **`enredos.py`** — módulo del sistema (generar número, ClickHouse, redacción y envío SMTP, consulta, lookup de entidad). Sin dependencias extra (stdlib: `urllib` + `smtplib`). Lee toda la configuración de variables de entorno; **no contiene secretos**.
- **`flujo-conversacional-enredo.py`** — la máquina de estados del cable (ofrecer → recolectar → consentimiento → crear+enviar; y la rama de consulta).
- **`schema-clickhouse.sql`** — DDL de las tablas.

## Configuración (variables de entorno, en el servidor, nunca en Git)

```
CLICKHOUSE_HTTP=https://<servicio>.clickhouse.cloud:8443
CLICKHOUSE_SQL_USER=default
CLICKHOUSE_SQL_PASS=<password>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=desi.desenredo@gmail.com
SMTP_PASS=<app password de Gmail>
SMTP_FROM=Desi de Desenredo <desi.desenredo@gmail.com>
```

## Seguridad y guardarraíles

- El correo **solo** sale tras consentimiento habeas data explícito del ciudadano en la conversación. Nunca automático.
- En casos de **emergencia (P0)** el flujo de enredo **no se ofrece**: primero la seguridad (línea de emergencias).
- `wa_id` se guarda **hasheado** (`wa_id_hash`), no en crudo.
- Credenciales solo en el entorno del servidor (archivo `.enredos.env`, permisos 0600). Este repo no las contiene.

## Pendiente / siguiente nivel

- Poblar `entidades` con los **correos oficiales reales** por municipio (hoy hay un directorio base; el equipo lo completa).
- Modalidad virtual/presencial por puerta (ya está el campo `modalidad`): si es presencial, Desi guía el trámite paso a paso en vez de enviar correo.
- Notificar al ciudadano cuando la entidad responda (requiere leer respuestas en la bandeja y actualizar el estado del enredo).
