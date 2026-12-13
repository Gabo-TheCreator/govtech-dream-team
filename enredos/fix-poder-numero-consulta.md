# Enredos v2 — Poder de envío, número simple y consulta por cédula (13-dic)

Tres cambios pedidos tras el feedback del juez del MinJusticia y de Esteban. Todo probado
en vivo contra el ClickHouse real y el SMTP real. Sin secretos en el repo (todo lee de env).

## 1) El "poder" de envío (lo que marcó el juez)

El juez advirtió: **si Desenredo envía el correo a la entidad, nos apoderamos del caso** y eso
requiere un poder. Para no apoderarnos, la persona decide explícitamente, con botones, después
de aprobar el cuerpo del correo:

- **"Envíenlo por mí"** (`poder_si`) → Desenredo envía el correo a la entidad con la persona en
  copia. `modo_envio = 'desenredo_envia'`.
- **"Yo lo reenvío"** (`poder_no`) → Desenredo **NO** escribe a la entidad. Le manda el correo
  **LISTO a la bandeja de la persona** (`enviar_borrador_a_persona`) para que ella lo reenvíe
  desde su propio correo. Así la solicitud sale a su nombre, directo de ella.
  `modo_envio = 'persona_reenvia'`.

Flujo nuevo: orientar → ofrecer → **consentimiento (botones)** → nombre → documento → correo →
**preview + aprobar cuerpo (botones)** → **poder (botones)** → crea enredo + envía según el poder.

## 2) Número de enredo simple: `N-##########`

Antes: `ENR-D7C9T5` (hash, difícil de dictar). Ahora: **consecutivo global de 10 dígitos**,
`N-0000000001`, `N-0000000002`… (`seq = max(seq)+1` sobre la tabla FINAL). Fácil de leer y dictar.
Al listar enredos de una persona se **enmascara**: `N-*******001` (solo los últimos 3 dígitos),
y se pide el número completo para abrir uno.

## 3) Consulta por cédula

Antes pedía documento + número juntos. Ahora: la persona escribe "consultar" → da su **cédula** →
se listan **todos sus enredos** (enmascarados, estado + entidad) → elige el número completo → ve el
traqueo. Si solo tiene uno, va directo.

## Columnas nuevas (aditivas, reversibles)

```sql
ALTER TABLE desenredo.enredos ADD COLUMN IF NOT EXISTS modo_envio LowCardinality(String) DEFAULT 'desenredo_envia';
ALTER TABLE desenredo.enredos ADD COLUMN IF NOT EXISTS seq UInt64 DEFAULT 0;
```

## Verificado en vivo

- poder_si → correo real a la entidad + persona en copia → `N-0000000002`.
- poder_no → borrador real a la bandeja de la persona para reenviar → `N-0000000001`.
- consulta por cédula con 2 enredos → `N-*******003`, `N-*******002` enmascarados.
- P0 emergencia y conversaciones reales de JurisMil intactas.
