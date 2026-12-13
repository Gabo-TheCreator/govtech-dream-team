# enredos.py — Sistema de Enredos de Desenredo (tracking + correo real).
# Vive dentro del contenedor jurismil. Sin dependencias extra (urllib + smtplib stdlib).
# BD: ClickHouse Cloud (HTTP). Correo: SMTP Gmail (desi.desenredo).
import os, json, hashlib, hmac, time, secrets, urllib.request, urllib.parse, smtplib, ssl, re
from email.message import EmailMessage
from datetime import datetime

CH_HTTP = os.environ.get("CLICKHOUSE_HTTP", "")
CH_USER = os.environ.get("CLICKHOUSE_SQL_USER", "default")
CH_PASS = os.environ.get("CLICKHOUSE_SQL_PASS", "")
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASS = os.environ.get("SMTP_PASS", "")
SMTP_FROM = os.environ.get("SMTP_FROM", SMTP_USER)

# --------- ClickHouse helpers ---------
def ch_exec(sql: str, timeout=60):
    """Ejecuta SQL (INSERT/DDL). Devuelve texto de respuesta ('' = ok)."""
    req = urllib.request.Request(CH_HTTP, data=sql.encode("utf-8"))
    auth = ("%s:%s" % (CH_USER, CH_PASS))
    import base64
    req.add_header("Authorization", "Basic " + base64.b64encode(auth.encode()).decode())
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")

def ch_query_json(sql: str, timeout=60):
    """SELECT ... FORMAT JSONEachRow -> lista de dicts."""
    full = sql.rstrip().rstrip(";") + " FORMAT JSONEachRow"
    out = ch_exec(full, timeout)
    filas = []
    for ln in out.splitlines():
        ln = ln.strip()
        if ln:
            try: filas.append(json.loads(ln))
            except Exception: pass
    return filas

def _esc(s):
    """Escapa para string literal de ClickHouse."""
    return str(s or "").replace("\\", "\\\\").replace("'", "\\'")

# --------- Numero de enredo (consecutivo simple: N-0000000001) ---------
def siguiente_seq() -> int:
    """Consecutivo global. Toma max(seq) de la tabla (FINAL) y suma 1. Base 10 digitos."""
    try:
        filas = ch_query_json("SELECT max(seq) AS m FROM desenredo.enredos FINAL")
        m = filas[0].get("m") if filas else 0
        return int(m or 0) + 1
    except Exception:
        return 1

def numero_desde_seq(seq: int) -> str:
    """N-0000000001 (10 digitos, cero a la izquierda). Facil de leer y dictar."""
    return "N-" + str(int(seq)).zfill(10)

def generar_numero_enredo(documento: str) -> str:
    """Compatibilidad: devuelve el siguiente numero consecutivo N-##########."""
    return numero_desde_seq(siguiente_seq())

# --------- Crear enredo + guardar ---------
def crear_enredo(datos: dict) -> dict:
    """datos: documento, canal, wa_id_hash, puerta, base_legal, entidad_nombre, entidad_correo,
       modalidad, nombre_solicitante, correo_solicitante, municipio, resumen_caso, cuerpo_correo.
       Inserta en ClickHouse y devuelve {numero_enredo}."""
    seq = siguiente_seq()
    num = numero_desde_seq(seq)
    ver = time.time_ns()
    campos = {
        "numero_enredo": num,
        "seq": seq,
        "modo_envio": datos.get("modo_envio", "desenredo_envia"),
        "documento": datos.get("documento", ""),
        "canal": datos.get("canal", "whatsapp"),
        "wa_id_hash": datos.get("wa_id_hash", ""),
        "puerta": datos.get("puerta", ""),
        "ruta_id": datos.get("ruta_id", ""),
        "base_legal": datos.get("base_legal", ""),
        "entidad_nombre": datos.get("entidad_nombre", ""),
        "entidad_correo": datos.get("entidad_correo", ""),
        "modalidad": datos.get("modalidad", "desconocido"),
        "nombre_solicitante": datos.get("nombre_solicitante", ""),
        "correo_solicitante": datos.get("correo_solicitante", ""),
        "municipio": datos.get("municipio", ""),
        "resumen_caso": datos.get("resumen_caso", ""),
        "cuerpo_correo": datos.get("cuerpo_correo", ""),
        "estado": datos.get("estado", "creado"),
        "correo_enviado_ok": int(datos.get("correo_enviado_ok", 0)),
        "correo_message_id": datos.get("correo_message_id", ""),
        "version": ver,
    }
    cols = ",".join(campos.keys())
    vals = []
    for k, v in campos.items():
        if isinstance(v, int):
            vals.append(str(v))
        else:
            vals.append("'" + _esc(v) + "'")
    ch_exec(f"INSERT INTO desenredo.enredos ({cols}) VALUES ({','.join(vals)})")
    registrar_evento(num, campos["documento"], "creado", f"puerta={campos['puerta']} entidad={campos['entidad_nombre']} modo={campos['modo_envio']}")
    return {"numero_enredo": num, "seq": seq}

def registrar_evento(numero_enredo, documento, tipo, detalle=""):
    ch_exec("INSERT INTO desenredo.enredo_eventos (numero_enredo,documento,tipo,detalle) VALUES "
            f"('{_esc(numero_enredo)}','{_esc(documento)}','{_esc(tipo)}','{_esc(detalle)}')")

def marcar_correo_enviado(numero_enredo, documento, ok, message_id=""):
    """Re-inserta la fila con version mayor (ReplacingMergeTree) actualizando estado."""
    filas = ch_query_json(f"SELECT * FROM desenredo.enredos FINAL WHERE numero_enredo='{_esc(numero_enredo)}' AND documento='{_esc(documento)}' LIMIT 1")
    if not filas:
        return False
    f = filas[0]
    f["estado"] = "correo_enviado" if ok else "creado"
    f["correo_enviado_ok"] = 1 if ok else 0
    f["correo_message_id"] = message_id or ""
    f["version"] = time.time_ns()
    cols = [c for c in f.keys() if c not in ("creado_en",)]
    vals = []
    for c in cols:
        v = f[c]
        vals.append(str(int(v)) if isinstance(v, (int,)) or (isinstance(v,str) and c in ("correo_enviado_ok","version","is_deleted") and v.isdigit()) else "'" + _esc(v) + "'")
    ch_exec(f"INSERT INTO desenredo.enredos ({','.join(cols)}) VALUES ({','.join(vals)})")
    registrar_evento(numero_enredo, documento, "correo_enviado" if ok else "correo_fallo", message_id)
    return True

# --------- Consulta por documento + numero ---------
def consultar_enredo(documento: str, numero_enredo: str) -> dict | None:
    documento = (documento or "").strip()
    numero_enredo = (numero_enredo or "").strip().upper()
    if not documento or not numero_enredo:
        return None
    filas = ch_query_json(
        f"SELECT numero_enredo,documento,puerta,entidad_nombre,modalidad,estado,correo_enviado_ok,"
        f"toString(creado_en) creado_en,resumen_caso FROM desenredo.enredos FINAL "
        f"WHERE documento='{_esc(documento)}' AND numero_enredo='{_esc(numero_enredo)}' AND is_deleted=0 LIMIT 1")
    if not filas:
        return None
    registrar_evento(numero_enredo, documento, "consulta", "")
    return filas[0]

def enredos_de_persona(documento: str) -> list:
    documento = re.sub(r"[.\s-]", "", (documento or "").strip())
    return ch_query_json(
        f"SELECT numero_enredo,puerta,entidad_nombre,estado,toString(creado_en) creado_en "
        f"FROM desenredo.enredos FINAL WHERE documento='{_esc(documento)}' AND is_deleted=0 "
        f"ORDER BY seq DESC LIMIT 20")

def enmascarar_numero(num: str) -> str:
    """N-0000000042 -> N-*******042 (muestra solo los ultimos 3 digitos)."""
    s = str(num or "")
    digitos = re.sub(r"\D", "", s)
    if len(digitos) <= 3:
        return s
    return "N-" + ("*" * (len(digitos) - 3)) + digitos[-3:]

# --------- Redaccion del correo (con marca) ---------
# Peticion concreta por puerta (feedback Freddy 13-dic §1): la entidad necesita saber que se pide.
_PETICION_PUERTA = {
    "comisaria_familia": "Por lo anterior, solicito una medida de proteccion a mi favor y de mi nucleo familiar, conforme a la Ley 2126 de 2021.",
    "inspeccion_policia": "Por lo anterior, solicito que se adelante el proceso policivo que corresponda (querella o amparo) para proteger mis derechos, conforme a la Ley 1801 de 2016.",
    "centro_conciliacion": "Por lo anterior, solicito que se cite a una audiencia de conciliacion para resolver este asunto, conforme a la Ley 2220 de 2022.",
    "conciliador_equidad": "Por lo anterior, solicito el apoyo de un conciliador en equidad para resolver este asunto de manera pacifica.",
    "juzgado": "Por lo anterior, solicito orientacion sobre el proceso que corresponde para hacer valer mis derechos, conforme a la Ley 1564 de 2012.",
}

def _titulo_nombre(n):
    return " ".join(w.capitalize() if w and w[0].islower() else w for w in str(n or "").split())

def redactar_correo(datos: dict) -> tuple[str, str]:
    """(asunto, cuerpo). La carta la escribe EL CIUDADANO en primera persona: SOLO hechos +
    peticion. Los hechos salen del relato de la persona (datos['resumen_caso']), nunca de la
    respuesta de Desi. Sin pie de Desenredo (feedback juez §1/§2)."""
    entidad = datos.get("entidad_nombre") or "la entidad competente"
    nombre = _titulo_nombre(datos.get("nombre_solicitante") or "el/la solicitante")
    doc = datos.get("documento", "")
    muni = datos.get("municipio", "")
    puerta = datos.get("puerta", "")
    hechos = (datos.get("resumen_caso") or "").strip()
    # Ediciones en lenguaje natural de la persona (§3): se agregan como aclaraciones al final.
    for ed in (datos.get("ediciones") or []):
        ed = str(ed).strip()
        if ed:
            hechos = (hechos + " " + ed).strip()
    peticion = _PETICION_PUERTA.get(puerta, "Por lo anterior, solicito su orientacion y la actuacion que corresponda.")
    asunto = f"Solicitud ciudadana — {nombre}"
    enc_muni = ("\n" + muni) if muni else ""
    cuerpo = f"""Señores
{entidad}{enc_muni}

Yo, {nombre}, identificada(o) con cédula {doc}, les escribo para poner en su conocimiento los siguientes hechos y pedir su actuación:

{hechos}

{peticion}

Recibo respuesta en este correo.

Cordialmente,
{nombre}
C.C. {doc}
"""
    return asunto, cuerpo

# --------- Envio SMTP real ---------
def enviar_correo(destino_entidad: str, copia_solicitante: str, asunto: str, cuerpo: str) -> dict:
    """Envia por SMTP Gmail. Pone al solicitante en CC. Devuelve {ok, message_id|error}."""
    if not SMTP_USER or not SMTP_PASS:
        return {"ok": False, "error": "smtp_no_configurado"}
    msg = EmailMessage()
    msg["From"] = SMTP_FROM
    msg["To"] = destino_entidad
    if copia_solicitante:
        msg["Cc"] = copia_solicitante
    msg["Subject"] = asunto
    msg["Reply-To"] = copia_solicitante or SMTP_USER
    msg.set_content(cuerpo)
    destinatarios = [destino_entidad] + ([copia_solicitante] if copia_solicitante else [])
    try:
        ctx = ssl.create_default_context()
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=30) as s:
            s.starttls(context=ctx)
            s.login(SMTP_USER, SMTP_PASS)
            s.send_message(msg, from_addr=SMTP_USER, to_addrs=destinatarios)
        return {"ok": True, "message_id": msg.get("Message-ID", "sent")}
    except Exception as e:
        return {"ok": False, "error": repr(e)[:200]}

def enviar_borrador_a_persona(correo_persona: str, entidad_nombre: str, entidad_correo: str, asunto: str, cuerpo: str) -> dict:
    """La persona NO da poder: le mandamos el borrador A ELLA para que lo reenvie ella misma
       desde su propio correo a la entidad. Desenredo nunca escribe a la entidad (no apodera)."""
    if not SMTP_USER or not SMTP_PASS:
        return {"ok": False, "error": "smtp_no_configurado"}
    if not correo_valido(correo_persona):
        return {"ok": False, "error": "correo_persona_invalido"}
    # §2: el correo a la persona es la CARTA LIMPIA, reenviable tal cual. Sin "Hola, copia desde
    # aqui", sin "Para/Asunto". Las instrucciones de a donde reenviar van en el CHAT, no aqui.
    # Asunto = el asunto final para la entidad. Cuerpo = solo la carta.
    msg = EmailMessage()
    msg["From"] = SMTP_FROM
    msg["To"] = correo_persona
    msg["Subject"] = asunto
    msg["Reply-To"] = SMTP_USER
    msg.set_content(cuerpo)
    try:
        ctx = ssl.create_default_context()
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=30) as s:
            s.starttls(context=ctx)
            s.login(SMTP_USER, SMTP_PASS)
            s.send_message(msg, from_addr=SMTP_USER, to_addrs=[correo_persona])
        return {"ok": True, "message_id": msg.get("Message-ID", "sent")}
    except Exception as e:
        return {"ok": False, "error": repr(e)[:200]}

# --------- Validaciones ---------
RE_CORREO = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
def correo_valido(c): return bool(c and RE_CORREO.match(c.strip()))
RE_DOC = re.compile(r"^\d{5,15}$")
def documento_valido(d): return bool(d and RE_DOC.match(re.sub(r"[.\s-]", "", d or "")))

# --------- Lookup de entidad (correo real por puerta+municipio) ---------
def buscar_entidad(puerta: str, municipio: str = ""):
    puerta = (puerta or "").strip()
    municipio = (municipio or "").strip()
    if not puerta:
        return None
    for muni in ([municipio] if municipio else []) + ["*"]:
        filas = ch_query_json(
            "SELECT nombre,correo,telefono,direccion FROM desenredo.entidades FINAL "
            f"WHERE puerta='{_esc(puerta)}' AND municipio='{_esc(muni)}' AND is_deleted=0 LIMIT 1")
        if filas and filas[0].get("correo"):
            return filas[0]
    return None
