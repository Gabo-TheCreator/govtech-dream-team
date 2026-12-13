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

# --------- Numero de enredo ---------
def generar_numero_enredo(documento: str) -> str:
    """ENR + 6 chars (base36-ish) derivados de documento+tiempo+aleatorio. Resultante de la insercion."""
    base = f"{documento}|{time.time_ns()}|{secrets.token_hex(4)}"
    h = hashlib.sha256(base.encode()).hexdigest()
    n = int(h[:12], 16)
    alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # sin O/0/I/1 para que sea legible
    s = ""
    for _ in range(6):
        s = alfabeto[n % len(alfabeto)] + s
        n //= len(alfabeto)
    return "ENR-" + s

# --------- Crear enredo + guardar ---------
def crear_enredo(datos: dict) -> dict:
    """datos: documento, canal, wa_id_hash, puerta, base_legal, entidad_nombre, entidad_correo,
       modalidad, nombre_solicitante, correo_solicitante, municipio, resumen_caso, cuerpo_correo.
       Inserta en ClickHouse y devuelve {numero_enredo}."""
    num = generar_numero_enredo(datos.get("documento", ""))
    ver = time.time_ns()
    campos = {
        "numero_enredo": num,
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
    registrar_evento(num, campos["documento"], "creado", f"puerta={campos['puerta']} entidad={campos['entidad_nombre']}")
    return {"numero_enredo": num}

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
    return ch_query_json(
        f"SELECT numero_enredo,puerta,entidad_nombre,estado,toString(creado_en) creado_en "
        f"FROM desenredo.enredos FINAL WHERE documento='{_esc(documento)}' AND is_deleted=0 "
        f"ORDER BY creado_en DESC LIMIT 20")

# --------- Redaccion del correo (con marca) ---------
def redactar_correo(datos: dict) -> tuple[str, str]:
    """Devuelve (asunto, cuerpo_texto). Cuerpo sobrio, formal, sin HTML pesado para no caer en spam."""
    entidad = datos.get("entidad_nombre", "la entidad competente")
    nombre = datos.get("nombre_solicitante", "el/la solicitante")
    doc = datos.get("documento", "")
    muni = datos.get("municipio", "")
    resumen = datos.get("resumen_caso", "")
    base = datos.get("base_legal", "")
    num = datos.get("numero_enredo", "")
    asunto = f"Solicitud ciudadana de orientacion — {entidad} — Radicado Desenredo {num}"
    cuerpo = f"""Respetados senores {entidad}:

Por medio del presente, {nombre} (documento {doc}{', ' + muni if muni else ''}) se dirige a ustedes para poner en conocimiento la siguiente situacion y solicitar la orientacion o actuacion que corresponda:

{resumen}

{('Marco normativo de referencia: ' + base + '.') if base else ''}

Esta comunicacion se genera a traves de Desenredo, una herramienta de orientacion ciudadana que NO representa al solicitante ni radica en su nombre: unicamente le ayuda a redactar y encaminar su solicitud a la entidad correcta, y a dar seguimiento a la misma. El solicitante queda en copia de este correo.

Agradecemos su atencion y quedamos atentos a su respuesta por este medio.

Numero de seguimiento (Desenredo): {num}
Fecha: {datetime.now().strftime('%Y-%m-%d %H:%M')}

Cordialmente,
Desi — Desenredo
(Orientacion ciudadana. No es asesoria juridica ni radica por usted.)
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
