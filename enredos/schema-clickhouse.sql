CREATE DATABASE IF NOT EXISTS desenredo;

CREATE TABLE IF NOT EXISTS desenredo.enredos
(
  numero_enredo        String,                     -- llave publica resultante (ENR-xxxxxx)
  documento            String,                     -- documento de identidad (llave de la persona)
  canal                LowCardinality(String),     -- whatsapp | web
  wa_id_hash           String DEFAULT '',          -- hash del wa_id (sin PII cruda)
  puerta               LowCardinality(String),     -- comisaria_familia, etc.
  ruta_id              String DEFAULT '',
  base_legal           String DEFAULT '',          -- ej. "Ley 2126 de 2021"
  entidad_nombre       String DEFAULT '',          -- a quien se dirige
  entidad_correo       String DEFAULT '',          -- correo de la entidad
  modalidad            LowCardinality(String) DEFAULT 'desconocido', -- virtual | presencial | desconocido
  nombre_solicitante   String DEFAULT '',
  correo_solicitante   String DEFAULT '',
  municipio            String DEFAULT '',
  resumen_caso         String DEFAULT '',
  cuerpo_correo        String DEFAULT '',          -- el correo que se genero/envio
  estado               LowCardinality(String) DEFAULT 'creado', -- creado | correo_enviado | en_tramite | respondido | cerrado
  correo_enviado_ok    UInt8 DEFAULT 0,
  correo_message_id    String DEFAULT '',
  creado_en            DateTime DEFAULT now(),
  version              UInt64,                      -- mayor = mas reciente
  is_deleted           UInt8 DEFAULT 0
)
ENGINE = ReplacingMergeTree(version, is_deleted)
ORDER BY (documento, numero_enredo);

-- Tabla de eventos/trazabilidad por enredo (append-only)
CREATE TABLE IF NOT EXISTS desenredo.enredo_eventos
(
  numero_enredo  String,
  documento      String,
  tipo           LowCardinality(String),  -- creado | correo_enviado | consulta | respuesta_entidad | nota
  detalle        String DEFAULT '',
  creado_en      DateTime DEFAULT now()
)
ENGINE = MergeTree()
ORDER BY (numero_enredo, creado_en);

-- 13-dic: numero de enredo consecutivo + poder de envio (feedback del juez)
ALTER TABLE desenredo.enredos ADD COLUMN IF NOT EXISTS modo_envio LowCardinality(String) DEFAULT 'desenredo_envia';
ALTER TABLE desenredo.enredos ADD COLUMN IF NOT EXISTS seq UInt64 DEFAULT 0;
-- numero_enredo ahora es N-########## (consecutivo global = max(seq)+1), mas facil de leer/dictar.
-- modo_envio: 'desenredo_envia' (la persona da poder; enviamos nosotros con ella en copia) |
--             'persona_reenvia' (no da poder; le mandamos el borrador LISTO a su correo y lo reenvia ella).
