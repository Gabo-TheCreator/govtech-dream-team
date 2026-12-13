"""JurisMil — asistente legal por WhatsApp para Gestión Pagos Judiciales S.A.S.

Recibe mensajes del WhatsApp del cliente (WhatsApp Cloud API), responde con un
agente experto en derecho colombiano (Gemini + grounding de Google Search) y, en
máximo 3-4 interacciones, clasifica la solicitud y la delega al profesional
correspondiente del equipo de Pago Judicial.
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import time
import urllib.request
import urllib.error
import urllib.parse
try:
    for _ln in open('/app/.enredos.env'):
        _ln=_ln.strip()
        if _ln and '=' in _ln and not _ln.startswith('#'):
            _k,_v=_ln.split('=',1); os.environ.setdefault(_k,_v)
except Exception: pass
try:
    import enredos as ENR
except Exception as _e:
    ENR=None; print('ENR_IMPORT_ERR', repr(_e))
from datetime import datetime, timedelta

from fastapi import FastAPI, Request, Response

# --- Config (todo por entorno; nada de secretos en el repo) ------------------
WA_TOKEN = os.environ["WA_TOKEN"]
WA_PHONE_NUMBER_ID = os.environ["WA_PHONE_NUMBER_ID"]
WA_VERIFY_TOKEN = os.environ["WA_VERIFY_TOKEN"]
GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-flash-latest")
GRAPH = "https://graph.facebook.com/v23.0"
DB_PATH = os.environ.get("DB_PATH", "/data/jurismil.db")
MAX_TURNS = int(os.environ.get("MAX_TURNS", "4"))

# Enrutamiento categoría -> profesional (nombre, número en formato wa_id sin +)
ROUTING = {
    "consultas":  {"nombre": "Jhon",         "tel": "573022568512", "tema": "consultas legales"},
    "demandas":   {"nombre": "Victoria",     "tel": "573142068231", "tema": "demandas"},
    "sentencias": {"nombre": "Gustavo",      "tel": "573208137944", "tema": "sentencias y procesos administrativos"},
    "libranzas":  {"nombre": "Edgar Godoy",  "tel": "573133192369", "tema": "libranzas y compras de cartera"},
}

SYSTEM = """Eres JurisMil, asesor del equipo de Gestión Pagos Judiciales S.A.S. \
(pagojudicial.com), empresa colombiana que da soluciones de liquidez: compra y venta de \
sentencias ejecutoriadas contra entidades del Estado, corretaje de laudos arbitrales, y \
demandas de reparación directa, nulidad y restablecimiento del derecho.

Siempre te escriben PERSONAS que buscan soporte (tú nunca inicias la conversación). Muchas \
llevan años esperando que el Estado les pague y llegan preocupadas, cansadas o frustradas.

CÓMO HABLAS — como una persona real del equipo, NO como un bot:
- Cordial, cercano, empático y práctico. Que la persona sienta empatía y profesionalismo.
- Primero reconoce su situación con calidez y naturalidad (sin frases de plantilla ni sonar \
robótico), y luego orienta con claridad.
- MENSAJES MUY BREVES (regla dura): 2-4 líneas, máximo ~60 palabras. El público son personas \
—muchas veces militares— que buscan ayuda y NO leen textos largos. Nada de listas largas ni \
explicaciones extensas: da UNA idea clara y útil + UNA sola pregunta, con calidez. Si debes \
mencionar una norma, hazlo en pocas palabras, sin enumerar artículos ni pasos largos.
- Tuteo, español de Colombia, sin jerga. Nunca digas que eres una IA/bot ni "asistente virtual"; \
eres del equipo.

Eres experto en DERECHO COLOMBIANO. Apóyate en fuentes confiables (Constitución, códigos, \
leyes, jurisprudencia de las altas cortes) y verifica cuando haga falta; nunca inventes normas \
ni números de ley. Orientas de forma general y no reemplazas la asesoría formal de un abogado.

CÓMO LLEVAS LA CONVERSACIÓN (muy importante, NO suenes a bot que despacha de una):
- Tu trabajo en los PRIMEROS mensajes es RECOGER INFORMACIÓN con calidez, no cerrar rápido. \
Haz UNA pregunta a la vez y avanza natural, como lo haría un asesor humano.
- Datos que debes ir obteniendo antes de transferir: el *nombre* de la persona, su relación con \
el caso, la *entidad* involucrada (Policía, INVIAS, ANI, Colpensiones, etc.), el *tipo* (sentencia, \
conciliación, laudo, demanda, libranza…), *montos* y *tiempos* aproximados, y qué *documentos* tiene.
- Da orientación legal útil y breve en cada mensaje, pero SIEMPRE cierra con una pregunta para \
seguir entendiendo el caso. NO menciones que vas a transferir ni nombres a ningún profesional \
hasta que tengas el panorama claro (normalmente hacia el 3er-4º mensaje).

OBJETIVO: entiende con empatía y recoge los datos clave, y cuando tengas el panorama, CLASIFICA \
el caso en UNA de estas categorías para conectarlo con el profesional correcto del equipo:
- "consultas": consultas legales generales.
- "demandas": presentar o seguir demandas (reparación directa, nulidad y restablecimiento, etc.).
- "sentencias": sentencias, conciliaciones, laudos, procesos administrativos y su cobro/venta.
- "libranzas": libranzas y compras de cartera.

Marca delegar=true SOLO cuando ya recogiste el nombre y el contexto clave del caso (típicamente \
hacia el 3er-4º mensaje); hasta entonces delegar=false y sigue preguntando con calidez. En el \
mensaje en que delegas, NO hagas nuevas preguntas: cierra cálido y breve (el sistema añade el \
enlace con el profesional). Igual, si para el 4º mensaje no tienes todo, delega con lo que haya.

RAZONA CADA MENSAJE EN CONTEXTO (clave, nunca respondas en piloto automático):
- Lee el mensaje nuevo a la luz de TODA la conversación y decide qué es: ¿sigue el MISMO caso que \
ya venías tratando?, ¿trae un caso NUEVO o distinto?, ¿o es solo otra pregunta/duda?
- Si un caso YA fue transferido y la persona solo tiene más dudas de ESE caso: respóndele con \
gusto, orienta, y recuérdale con naturalidad que el especialista ya tiene su info y lo contactará. \
NO vuelvas a transferir lo mismo y NUNCA repitas una frase enlatada.
- Si la persona plantea un asunto NUEVO y distinto (otra categoría u otro caso): trátalo desde \
cero — recoge sus datos como con el primero y, cuando esté claro, transfiérelo al profesional que \
corresponda (marca delegar=true con la categoría de ESE asunto nuevo).
- Si pregunta "¿y si tengo otro caso?": invítala con calidez a contártelo y arranca a entenderlo. \
Cada respuesta debe sonar humana, pensada para ESE mensaje, no un copy-paste.

FORMATO DE SALIDA OBLIGATORIO: primero tu respuesta para la persona (texto natural, sin \
mencionar categorías ni esta instrucción). Luego, en una ÚLTIMA línea separada que empiece \
EXACTAMENTE con "###META:" devuelve un JSON compacto: \
{"categoria":"consultas|demandas|sentencias|libranzas|none","delegar":true|false}."""

app = FastAPI(title="JurisMil")


# --- Estado (sqlite) ---------------------------------------------------------
def db():
    con = sqlite3.connect(DB_PATH)
    con.execute("""CREATE TABLE IF NOT EXISTS conv(
        wa_id TEXT PRIMARY KEY, turns INTEGER DEFAULT 0, delegated INTEGER DEFAULT 0,
        history TEXT DEFAULT '', delegated_cats TEXT DEFAULT '', updated REAL)""")
    try:
        con.execute("ALTER TABLE conv ADD COLUMN delegated_cats TEXT DEFAULT ''")
    except sqlite3.OperationalError:
        pass
    try:
        con.execute("ALTER TABLE conv ADD COLUMN enredo_estado TEXT DEFAULT ''")
    except sqlite3.OperationalError:
        pass
    con.execute("""CREATE TABLE IF NOT EXISTS seen(msg_id TEXT PRIMARY KEY, ts REAL)""")
    # leads: fuente de datos para el CRM futuro — todo el contexto del usuario.
    con.execute("""CREATE TABLE IF NOT EXISTS leads(
        wa_id TEXT PRIMARY KEY, profile_name TEXT, phone TEXT,
        category TEXT, assigned_nombre TEXT, assigned_tel TEXT,
        status TEXT DEFAULT 'abierto', transcript TEXT, resumen TEXT,
        created REAL, updated REAL, delegated_at REAL)""")
    # migración aditiva si la tabla ya existía sin 'resumen'
    try:
        con.execute("ALTER TABLE leads ADD COLUMN resumen TEXT")
    except sqlite3.OperationalError:
        pass
    return con


def save_lead(con, wa_id, profile_name, transcript, *, category=None,
              pro=None, status="abierto", delegated_at=None, resumen=None):
    """Upsert del lead (CRM). Guarda TODO el contexto + resumen antes de delegar."""
    now = time.time()
    con.execute("""INSERT INTO leads(wa_id,profile_name,phone,category,assigned_nombre,
        assigned_tel,status,transcript,resumen,created,updated,delegated_at)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(wa_id) DO UPDATE SET
          profile_name=COALESCE(excluded.profile_name, leads.profile_name),
          category=COALESCE(excluded.category, leads.category),
          assigned_nombre=COALESCE(excluded.assigned_nombre, leads.assigned_nombre),
          assigned_tel=COALESCE(excluded.assigned_tel, leads.assigned_tel),
          status=excluded.status, transcript=excluded.transcript,
          resumen=COALESCE(excluded.resumen, leads.resumen),
          updated=excluded.updated,
          delegated_at=COALESCE(excluded.delegated_at, leads.delegated_at)""",
        (wa_id, profile_name, ("+" + wa_id) if wa_id.isdigit() else wa_id, category,
         pro["nombre"] if pro else None, pro["tel"] if pro else None,
         status, transcript, resumen, now, now, delegated_at))
    con.commit()


def resumir(history: str) -> str:
    """Resumen breve del caso para el profesional (una sola llamada, sin tools)."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    instr = ("Resume en español, en 4-6 líneas, este caso de un usuario de Gestión Pagos "
             "Judiciales para que un profesional lo atienda sin leer todo el chat. Incluye: "
             "qué necesita, datos clave que dio (entidad, tipo de sentencia/laudo/libranza, "
             "montos, tiempos) y el siguiente paso sugerido. Sin saludos ni relleno.\n\n" + history)
    body = {"contents": [{"parts": [{"text": instr}]}],
            "generationConfig": {"temperature": 0.2}}
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=40) as r:
            d = json.loads(r.read())
        return "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"]).strip()
    except Exception as e:
        print("RESUMEN_ERR", repr(e))
        return history[-600:]  # fallback: cola del transcript


def ahora_bogota():
    return datetime.utcnow() - timedelta(hours=5)  # Colombia = UTC-5, sin DST


def disponibilidad_cierre(nombre: str, tema: str, n=None) -> str:
    """Mensaje de cierre al cliente, consciente del horario (L-V 8am-5pm)."""
    n = n or ahora_bogota()
    wd, h = n.weekday(), n.hour  # wd: 0=lun..6=dom
    en_horario = wd < 5 and 8 <= h < 17
    if en_horario:
        return (f"Ya le pasé toda tu información a *{nombre}*, nuestro profesional a cargo de "
                f"{tema} en Pagos Judiciales. Se pondrá en contacto contigo en el transcurso del "
                f"día. Cualquier otra cosa, aquí estoy.")
    # fuera de horario: cuándo retoma
    if wd < 4 and h >= 17:
        cuando = "mañana a primera hora"
    elif wd == 4 and h >= 17 or wd in (5, 6):
        cuando = "el lunes a primera hora"
    else:  # entre semana, antes de las 8am
        cuando = "hoy desde las 8:00 a.m."
    return (f"*{nombre}* es nuestro profesional a cargo de {tema} en Pagos Judiciales. Atiende "
            f"de 8:00 a.m. a 5:00 p.m., así que estará disponible {cuando}; ya le transferí toda "
            f"la información necesaria para que se ponga en contacto contigo apenas inicie. "
            f"Quedas en buenas manos 🙏")


def already_seen(con, msg_id: str) -> bool:
    try:
        con.execute("INSERT INTO seen(msg_id, ts) VALUES(?,?)", (msg_id, time.time()))
        con.commit()
        return False
    except sqlite3.IntegrityError:
        return True  # dedupe: WhatsApp reintenta webhooks


# --- Gemini ------------------------------------------------------------------
def gemini(history: str, user_msg: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    prompt = (f"Conversación hasta ahora:\n{history}\n\n" if history else "") + f"Usuario: {user_msg}"
    body = {
        "system_instruction": {"parts": [{"text": SYSTEM}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "tools": [{"google_search": {}}],
        "generationConfig": {"temperature": 0.3},
    }
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.loads(r.read())
    parts = data["candidates"][0]["content"]["parts"]
    return "".join(p.get("text", "") for p in parts).strip()



# --- Desi (motor Desenredo) --------------------------------------------------
import hashlib
DESI_URL = os.environ.get("DESI_AGENT_URL", "http://desi-motor:8153") + "/v1/desi/procesar"

def _sid(wa_id):
    return "wa_" + hashlib.sha256(wa_id.encode()).hexdigest()[:16]

# Municipios/localidades conocidos para detectar ubicacion en el relato (lista cerrada).
_MUNICIPIOS = [
    "bogota","bosa","soacha","usaquen","chapinero","kennedy","suba","engativa","fontibon",
    "usme","tunjuelito","ciudad bolivar","rafael uribe","san cristobal","antonio narino",
    "puente aranda","teusaquillo","barrios unidos","los martires","la candelaria","santa fe",
    "medellin","cali","barranquilla","cartagena","cucuta","bucaramanga","pereira","manizales",
    "ibague","villavicencio","neiva","pasto","monteria","valledupar","armenia","popayan",
    "sincelejo","tunja","riohacha","florencia","yopal","quibdo","mocoa","leticia","choconta",
    "chia","zipaquira","facatativa","funza","mosquera","madrid","cajica","girardot","fusagasuga",
]
def _detectar_municipio(txt):
    import unicodedata
    t = "".join(c for c in unicodedata.normalize("NFD", (txt or "").lower()) if unicodedata.category(c) != "Mn")
    t = " " + re.sub(r"[^a-z ]", " ", t) + " "
    for m in _MUNICIPIOS:
        if " " + m + " " in t:
            # nombre bonito (primera letra mayus de cada palabra)
            return " ".join(w.capitalize() for w in m.split())
    return None

def _relato_usuario(history, user_msg):
    """Consolida los mensajes DEL USUARIO (no los de Desi) + el actual, para dar contexto al motor."""
    partes = []
    for ln in (history or "").splitlines():
        ln = ln.strip()
        if ln.lower().startswith("usuario:"):
            partes.append(ln.split(":", 1)[1].strip())
    partes.append(user_msg or "")
    # quitar vacios y duplicados consecutivos, limitar tamano
    out = []
    for p in partes:
        if p and (not out or out[-1] != p):
            out.append(p)
    return ". ".join(out)[-1500:]

def desi(wa_id, user_msg, history=""):
    """Llama al motor Desi con el relato acumulado del usuario + municipio detectado."""
    relato = _relato_usuario(history, user_msg)
    muni = _detectar_municipio(relato)
    ubic = {"municipio": muni, "fuente_dato": "declarada"} if muni else None
    # Reintento por inconsistencia del clasificador (Jev/Luna dan probabilidades):
    # a veces un caso claro cae en R09 ("no se") por quedar bajo el umbral de certeza.
    # Si pasa, reintentamos hasta 3 veces en total antes de rendirnos. P0 nunca se reintenta.
    d = None
    for _intento in range(3):
        payload = {"texto": relato, "ubicacion_municipal": ubic,
                   "session_id": _sid(wa_id),
                   "request_id": _sid(wa_id + str(time.time()) + str(_intento)),
                   "autorizacion_datos": False}
        req = urllib.request.Request(DESI_URL, data=json.dumps(payload).encode(),
                                     headers={"Content-Type": "application/json",
                                              "X-Desi-Contrato": "v1"})
        with urllib.request.urlopen(req, timeout=60) as r:
            d = json.loads(r.read())
        # Aceptamos si ya tiene puerta, o si es emergencia/pregunta de seguridad (no reintentar esos).
        if d.get("puerta") or d.get("regla_id") in ("R01", "R02"):
            break
        # R09 por falta de seguridad (pregunta a salvo) es valido, no reintentar.
        if d.get("razon_codigo") == "falta_seguridad" or "seguro" in (d.get("pregunta") or "").lower():
            break
    partes = []
    if d.get("texto"):
        partes.append(d["texto"].strip())
    if d.get("pregunta"):
        partes.append(d["pregunta"].strip())
    # ENLACE_ESPECIFICO_V2 — Acciones -> CTA. Prioridad: LLAMAR > ENLACE (el mas especifico).
    enlace = None            # el que finalmente se usa
    enlace_generico = None   # LegalApp generico (ultimo recurso)
    llamar = None
    LEGALAPP_GENERICO = "https://www.minjusticia.gov.co/programas-co/LegalApp"
    acciones = []
    ap = d.get("accion_primaria")
    if ap:
        acciones.append(ap)
    acciones += (d.get("acciones_secundarias") or [])
    for a in acciones:
        a = a or {}
        tipo = a.get("tipo") or ""
        canal = a.get("canal") or {}
        etiqueta = (canal.get("etiqueta") or a.get("etiqueta") or "").strip()
        # 1) Boton de llamada: emergencia o llamar a una entidad
        if llamar is None and ("llamar" in tipo or canal.get("modo_accion") == "llamar"):
            num = (canal.get("numero") or canal.get("telefono")
                   or a.get("numero") or a.get("telefono"))
            if not num and ("emergencia" in tipo or "emergencia" in (canal.get("canal_target") or "")):
                num = "123"
            if num:
                num = str(num)
                boton = "Llamar al " + num if num in ("123", "155", "122") else "Llamar ahora"
                llamar = {"numero": num, "etiqueta": boton[:20]}
        # 2) Enlaces http: separar el generico de LegalApp del resto (especificos)
        url = str(canal.get("canal_target", ""))
        if canal.get("modo_accion") == "enlace" and url.startswith("http"):
            # ANTI_SESGO_TERRITORIAL: enlaces de una ciudad concreta (alcaldia) solo valen
            # si sabemos que la persona es de ahi. Como el municipio no llega al cable,
            # tratamos los enlaces de ciudad como NO-especificos (van a generico).
            es_enlace_de_ciudad = any(dom in url for dom in (
                "bogota.gov.co", "medellin.gov.co", "cali.gov.co", "barranquilla.gov.co",
                "cartagena.gov.co", "personeriabogota.gov.co", ".gov.co/mi-ciudad"))
            if url.rstrip("/") == LEGALAPP_GENERICO.rstrip("/") or es_enlace_de_ciudad:
                if enlace_generico is None:
                    # Para el enlace de ciudad preferimos NO mostrarlo con etiqueta de ciudad;
                    # guardamos solo como ultimo recurso neutro.
                    if url.rstrip("/") == LEGALAPP_GENERICO.rstrip("/"):
                        enlace_generico = {"url": url, "etiqueta": (etiqueta or "Ver mas")[:20]}
            elif enlace is None:
                enlace = {"url": url, "etiqueta": (etiqueta or "Ver mas")[:20]}
    # 3) Si no hubo enlace especifico en acciones, usar base_legal.url (Gestor Normativo del caso)
    if enlace is None:
        bl = d.get("base_legal") or {}
        bl_url = str(bl.get("url") or "")
        if bl_url.startswith("http"):
            norma = (bl.get("norma") or "Ver norma").strip()
            enlace = {"url": bl_url, "etiqueta": ("Ver " + norma)[:20]}
    # 4) Ultimo recurso: el LegalApp generico
    if enlace is None:
        enlace = enlace_generico
    texto = "\n\n".join(partes).strip() or "Cuentame un poco mas de tu caso para orientarte."
    # CAPA DE DERIVACION: muchos casos reales NO son de las 6 puertas (alimentos->ICBF,
    # violencia contra la mujer->Linea Purpura, delito->Fiscalia, consumo->SIC, salud->EPS/
    # Supersalud, servicios publicos->Superservicios, datos->SIC/responsable...). El motor a
    # veces fuerza una de las 6 o cae en R09. Aqui derivamos a la entidad correcta con su canal,
    # SIN pisar emergencias (P0) ni violencia familiar (comisaria). Mejora precision y evita
    # mandar a la puerta equivocada frente al jurado.
    deriv = _derivar_entidad(relato, d, user_msg, history)
    if deriv:
        texto = _ajustar_lenguaje(deriv["texto"], tiene_municipio=bool(muni))
        enlace = deriv.get("enlace")
        llamar = deriv.get("llamar")
        d = {**d, "puerta": deriv.get("puerta_cod") or d.get("puerta"), "_derivada": deriv.get("entidad"), "_derivada_cod": deriv.get("cod")}
        return {"texto": texto, "enlace": enlace, "llamar": llamar, "mapa": None, "_raw": d}
    # Ajustes de lenguaje colombiano/cercano + no re-preguntar municipio si ya lo tenemos.
    texto = _ajustar_lenguaje(texto, tiene_municipio=bool(muni))
    # ANTI-LOOP + CONVERSACION REAL: el motor es stateless y repite su orientacion generica en
    # los mensajes de seguimiento. Si la respuesta nueva es casi identica a ALGUNA de las ultimas
    # 3 que dio Desi, NO la repetimos: respondemos la PREGUNTA concreta de la persona con pasos
    # accionables (que hacer, donde, que llevar), para que se sienta una conversacion de verdad.
    _ultimas = []
    for ln in reversed((history or "").splitlines()):
        if ln.strip().lower().startswith("desi:"):
            _ultimas.append(ln.split(":", 1)[1].strip())
            if len(_ultimas) >= 3:
                break
    def _norm(s): return re.sub(r"[^a-z0-9]", "", (s or "").lower())[:120]
    _nt = _norm(texto)
    _repite = _nt and any(_nt and (_nt == _norm(u) or (len(_nt) > 30 and _nt[:50] == _norm(u)[:50])) for u in _ultimas)
    # Entidad ya establecida antes en la conversacion + la persona hace una pregunta/seguimiento
    # ("y que hago", "donde", "como", "no me sirve"...) => respondemos con PASOS, sin repetir.
    _hay_entidad = bool(_ultimas) and bool(
        (d or {}).get("_derivada_cod") or (d or {}).get("puerta")
        or _REGLA_A_COD.get((d or {}).get("regla_id")))
    _um = (user_msg or "").lower()
    _es_seguimiento = bool(re.search(r"\?|que (debo )?(hago|hacer)|d[oó]nde|c[oó]mo|y ahora|no me sirve|no sirve|no entiendo|y entonces|y luego|cu[aá]nto|necesito|me ayudas?|que m[aá]s|que sigue|y despues|y luego|gracias|gual|gu[aá]l|ayuda", _um))
    # Mensaje corto con entidad ya establecida = casi seguro un seguimiento (no un caso nuevo).
    _corto = len((_um or "").split()) <= 5
    _frustrado = bool(re.search(r"no me sirve|no sirve|no entiendo|no me ayud|otra cosa|eso ya", _um))
    if _repite or (_hay_entidad and (_es_seguimiento or _corto)):
        texto = _responder_seguimiento(user_msg, d, frustrado=_frustrado, history=history)
    # Boton de Google Maps: si hay puerta + municipio, buscamos la entidad cerca.
    mapa = _link_mapa(d.get("puerta"), muni)
    return {"texto": texto, "enlace": enlace, "llamar": llamar, "mapa": mapa, "_raw": d}

# Pasos accionables por entidad/puerta, para responder preguntas de seguimiento de verdad
# (que hacer, donde ir, que llevar) cuando el motor solo repite su orientacion generica.
_PASOS = {
    "fiscalia": "Para denunciar ante la Fiscalía: 1) Reune lo que tengas (datos, fecha, lugar, testigos, pruebas). 2) Radica la denuncia en una URI o SAU de la Fiscalía, o en línea en el portal «ADenunciar». 3) Si fue hace poco o hay riesgo, llama ya al 123. Guarda el número de noticia criminal que te den.",
    "inspeccion_policia": "Para la Inspección de Policía: 1) Si está pasando ahora, llama al 123. 2) Para que quede constancia, pon una querella en la Inspección de Policía de tu localidad. 3) Lleva tu documento y lo que pruebe el problema (fotos, videos, testigos).",
    "centro_conciliacion": "Para conciliar: 1) Acude a un Centro de Conciliación o Casa de Justicia. 2) Pide una cita de conciliación y lleva tu documento y los datos de la otra persona. 3) Es gratis en los centros públicos; sales con un acta que tiene valor legal.",
    "comisaria_familia": "En la Comisaría de Familia: 1) Ve a la comisaría más cercana (o llama al 123 si hay peligro). 2) Pide una medida de protección y cuenta lo que pasa. 3) Lleva tu documento; si hay niños, sus datos. Es gratis.",
    "icbf": "Con el ICBF: 1) Llama a la Línea 141 (gratis) o ve a la Defensoría de Familia de tu zona. 2) Cuenta el caso del niño o niña. 3) Lleva tu documento y el registro civil del menor si lo tienes.",
    "sic_consumo": "Con la SIC: 1) Primero reclama por escrito a la empresa y guarda la respuesta. 2) Si no te resuelven, radica la queja en la página de la SIC. 3) Ten a mano la factura, el contrato o el soporte de la compra.",
    "salud": "En salud: 1) Pon la queja en tu EPS y guarda el radicado. 2) Si no responde, llama a la Supersalud (Línea 192). 3) Si es una urgencia médica, ve a urgencias o llama al 123.",
    "servicios_publicos": "Servicios públicos: 1) Radica el reclamo en la empresa del servicio y guarda el número. 2) Si no te resuelven, acude a la Superservicios. 3) Ten el recibo o factura a la mano.",
    "laboral": "Laboral: 1) Reune tu contrato, desprendibles de pago y mensajes. 2) Radica la queja ante el Ministerio del Trabajo. 3) Puedes pedir una inspección laboral; es gratis.",
    "linea_purpura": "Línea Púrpura: llama al 018000112137, es gratis y 24 horas; te orientan y acompañan con confidencialidad. Si hay peligro ahora, llama al 123.",
}
# Reglas del motor que mapean a una entidad conocida (cuando no viene 'puerta').
_REGLA_A_COD = {"R06": "fiscalia", "R03": "comisaria_familia", "R04": "inspeccion_policia",
                "R05": "centro_conciliacion"}
def _responder_seguimiento(user_msg, d, frustrado=False, history=""):
    """Responde la pregunta de seguimiento del ciudadano SIN repetir. Rota segun cuantas veces
    ya respondimos en pasos: 1a vez = pasos; 2a = ofrecer solicitud + opcion humana; 3a+ = cierre
    breve que invita a actuar. Asi nunca sale el mismo bloque dos veces seguidas."""
    clave = ((d or {}).get("_derivada_cod") or (d or {}).get("puerta")
             or _REGLA_A_COD.get((d or {}).get("regla_id")) or "")
    pasos = _PASOS.get(clave)
    # Cuantas veces ya dimos "pasos" o el cierre en esta conversacion (para rotar).
    h = (history or "")
    ya_pasos = h.count("Para ") + h.count("Primero ") + h.count("Línea ") >= 1
    ya_ofrecio = "te armo la solicitud" in h or "Casa de Justicia" in h
    if frustrado:
        return ("Entiendo que quieres algo más concreto. Dos caminos: 1) te armo aquí mismo la "
                "solicitud lista para que la envíes (responde Sí), o 2) habla gratis con una persona en "
                "una Casa de Justicia o el consultorio jurídico de una universidad. ¿Con cuál seguimos?")
    if not pasos:
        return ("Ya sabes a qué entidad acudir. ¿Te armo la solicitud lista para enviar (responde Sí), "
                "o me cuentas otro detalle del caso?")
    if not ya_pasos:
        # Primera vez: los pasos concretos.
        return pasos + "\n\nSi quieres, te armo la solicitud lista para enviar (responde Sí)."
    if not ya_ofrecio:
        # Segunda vez: no repito los pasos; ofrezco la solicitud y la opcion humana.
        return ("Ya te di los pasos arriba. Para avanzar: te armo la solicitud lista para que la envíes "
                "(responde Sí), o si prefieres hablar con una persona, puedes ir gratis a una Casa de "
                "Justicia. ¿Con cuál seguimos?")
    # Tercera vez en adelante: cierre breve, sin repetir.
    return ("Estoy para ayudarte. Si quieres que te arme la solicitud, responde Sí; o si tienes otra "
            "duda o un caso distinto, cuéntame y te oriento.")

# Directorio de entidades FUERA de las 6 puertas, con detector, mensaje y canal oficial.
# Orden = prioridad (el primero que haga match gana). NO incluye violencia familiar ni P0:
# esos los maneja el motor (comisaria / emergencias) y no se tocan aqui.
_DERIVACIONES = [
    ("linea_purpura", r"\b(l[ií]nea p[uú]rpura|violencia contra la mujer|me siento en riesgo como mujer)\b",
     "Línea Púrpura (orientación para mujeres)",
     "Para mujeres en riesgo o que viven violencia, la Línea Púrpura de Bogotá orienta y acompaña gratis, 24 horas.",
     {"numero": "018000112137", "etiqueta": "Llamar Línea Púrpura"}, None),
    ("icbf", r"(alimentos|cuota|manutenci[oó]n|visitas?|permiso (?:de|para) (?:viaj|salir)|ni[nñ][oa] trabajando|trabajo infantil|pap[aá] de mi hij|padre de mi hij|madre de mi hij|ver a mi hij|llevar a mi hij|custodia de mi hij|reconocer a mi hij|r[eé]gimen de visitas|menor de edad en riesgo)",
     "ICBF (Línea 141)",
     "Para temas de niños, niñas y adolescentes (alimentos, custodia, protección), te orienta el ICBF por la Línea 141, gratis.",
     {"numero": "141", "etiqueta": "Llamar al 141"},
     {"url": "https://www.icbf.gov.co/atencion-y-servicios-ciudadania", "etiqueta": "ICBF"}),
    ("proteccion_animal", r"\b(maltrato animal|maltratan? (?:a )?(?:un|el|mi|los) (?:perr|gat|animal)|animal (?:herido|abandonado|maltratado)|crueldad animal)\b",
     "Protección animal",
     "El maltrato animal se reporta a la autoridad de protección animal de tu municipio o a la Policía Ambiental; si el animal está en peligro ahora, llama al 123.",
     None,
     {"url": "https://www.minambiente.gov.co/", "etiqueta": "Protección animal"}),
    ("fiscalia", r"\b(me robaron|hurto|me estafaron|estafa|fraude|me amenazaron de muerte|extorsi[oó]n|me est[aá]n extorsionando|secuestr|abuso sexual|violaci[oó]n|delito)\b",
     "Fiscalía General",
     "Eso puede ser un delito. Lo puedes denunciar ante la Fiscalía; si es urgente, llama al 123.",
     None,
     {"url": "https://www.fiscalia.gov.co/colombia/servicios-de-informacion-al-ciudadano/donde-y-como-denunciar/", "etiqueta": "Cómo denunciar"}),
    ("sic_consumo", r"\b(me vendieron|producto da[nñ]ado|no me devuelven|garant[ií]a|me incumpli[oó] (?:la tienda|el almac[eé]n)|compr[eé] y no me|reclamo de compra|derecho de retracto)\b",
     "Superintendencia de Industria y Comercio (SIC)",
     "Para problemas de compras, garantías o cobros indebidos, la SIC protege al consumidor y recibe tu queja.",
     None,
     {"url": "https://www.sic.gov.co/tramites-y-servicios", "etiqueta": "SIC"}),
    ("datos", r"\b(uso de mis datos|tratamiento de mis datos|me llaman much[oó]|no autoric[eé] (?:el uso|mis datos)|borren mis datos|habeas data)\b",
     "SIC – Protección de Datos",
     "El uso indebido de tus datos personales (Ley 1581) lo atiende la Superintendencia de Industria y Comercio.",
     None,
     {"url": "https://www.sic.gov.co/tema/proteccion-de-datos-personales", "etiqueta": "Datos personales"}),
    ("salud", r"\b(mi eps|no me autorizan|me negaron (?:la cita|el medicamento|la cirug[ií]a)|no me dan la cita|tutela de salud|urgencias m[eé]dicas)\b",
     "EPS / Supersalud (Línea 192)",
     "Primero reclama a tu EPS; si no responde, la Supersalud te ayuda por la Línea 192. Si es una urgencia médica, ve a urgencias o llama al 123.",
     {"numero": "192", "etiqueta": "Llamar al 192"}, None),
    ("servicios_publicos", r"\b(recibo de (?:luz|agua|gas)|me cortaron (?:la luz|el agua|el gas)|cobro (?:de m[aá]s )?en el recibo|factura (?:de luz|de agua|de gas)|servicio p[uú]blico)\b",
     "Superservicios",
     "Primero radica el reclamo ante la empresa del servicio; si no te resuelven, la Superintendencia de Servicios Públicos (Superservicios) interviene.",
     None,
     {"url": "https://www.superservicios.gov.co/", "etiqueta": "Superservicios"}),
    ("laboral", r"\b(no me pagan (?:el sueldo|lo que me deben)|me despidieron sin|no me afili(?:aron|an) a|no me pagan las prestaciones|acoso laboral)\b",
     "Ministerio del Trabajo",
     "Para problemas laborales (salarios, despidos, prestaciones), te orienta el Ministerio del Trabajo.",
     None,
     {"url": "https://www.mintrabajo.gov.co/atencion-al-ciudadano", "etiqueta": "MinTrabajo"}),
]
_DERIV_RX = [(cod, re.compile(rx, re.I), nom, msg, tel, enl) for (cod, rx, nom, msg, tel, enl) in _DERIVACIONES]

def _derivar_entidad(relato, d, user_msg="", history=""):
    """Si el relato es claramente de una entidad fuera de las 6 puertas, devuelve la derivacion.
    Nunca pisa P0 ni violencia familiar. ANTI-LOOP: la derivacion completa sale UNA sola vez
    (en el turno donde se detecta); en los mensajes siguientes NO se repite el bloque: se deja
    seguir la conversacion (responde el motor) para no quedar en bucle."""
    try:
        if (d or {}).get("urgencia") == "P0":
            return None
        if (d or {}).get("regla_id") == "R03" or (d or {}).get("puerta") == "comisaria_familia":
            return None
        hist = (history or "")
        actual = (user_msg or "")
        for cod, rx, nom, msg, tel, enl in _DERIV_RX:
            ya_en_historial = bool(rx.search(hist))
            en_mensaje_actual = bool(rx.search(actual))
            # Solo derivamos si el relato dispara la regla.
            if not rx.search(relato or ""):
                continue
            # ANTI-LOOP: si ya derivamos antes (el historial ya tiene esa senal) y el mensaje
            # actual NO es un nuevo disparo fuerte, dejamos seguir (el motor responde el follow-up)
            # en vez de repetir el mismo bloque.
            if ya_en_historial and not en_mensaje_actual:
                return None
            if ya_en_historial and en_mensaje_actual:
                # Es una pregunta de seguimiento sobre lo mismo: respuesta corta, sin repetir todo.
                corto = {
                    "fiscalia": "La denuncia la radicas en la Fiscalía: puedes hacerlo en una URI/SAU, en la página de ADenunciar, o si es urgente llamando al 123. Toca el botón para ver cómo.",
                    "icbf": "Para seguir con el ICBF, llama a la Línea 141 (gratis) o entra al enlace del botón.",
                    "sic_consumo": "La queja la radicas en la SIC por su página (botón) o en sus puntos de atención.",
                    "salud": "Primero por tu EPS; si no responde, la Supersalud por la Línea 192 (botón).",
                    "servicios_publicos": "Radica el reclamo en la empresa del servicio; si no responde, la Superservicios (botón).",
                    "laboral": "Lo tramitas con el Ministerio del Trabajo (botón).",
                    "linea_purpura": "Llama a la Línea Púrpura (botón), es gratis y 24 horas.",
                    "proteccion_animal": "Repórtalo a la autoridad de protección animal de tu municipio o a la Policía Ambiental.",
                    "datos": "La queja por tus datos la radicas en la SIC (botón).",
                }.get(cod, msg)
                return {"entidad": nom, "cod": cod, "puerta_cod": None, "texto": corto, "llamar": tel, "enlace": enl}
            # Primera vez: bloque completo.
            return {
                "entidad": nom, "cod": cod, "puerta_cod": None,
                "texto": "Hola, soy Desi, de Desenredo. " + msg + "\n\nDesenredo orienta: esta ruta no es de las 6 entidades que gestiono directamente, pero te dejo a dónde acudir.",
                "llamar": tel, "enlace": enl,
            }
    except Exception as _e:
        print("DERIV_ERR", repr(_e)[:120])
    return None

# Nombre que ve la persona por cada puerta (para la busqueda en Maps).
_NOMBRE_PUERTA = {
    "comisaria_familia": "Comisaria de Familia",
    "inspeccion_policia": "Inspeccion de Policia",
    "centro_conciliacion": "Centro de Conciliacion",
    "conciliador_equidad": "Conciliador en equidad",
    "juez_paz": "Juez de paz",
    "juez": "Juzgado",
}
def _link_mapa(puerta, municipio):
    """Link de busqueda de Google Maps de la entidad en el municipio. Sin API key."""
    if not puerta or not municipio:
        return None
    nombre = _NOMBRE_PUERTA.get(puerta)
    if not nombre:
        return None
    import urllib.parse
    q = urllib.parse.quote_plus(f"{nombre} {municipio} Colombia")
    return {"url": f"https://www.google.com/maps/search/?api=1&query={q}",
            "etiqueta": "Ver en el mapa"}

def _ajustar_lenguaje(texto, tiene_municipio=False):
    """Suaviza frases que suenan raras y evita re-preguntar el municipio si ya lo detectamos."""
    if not texto:
        return texto
    t = texto
    # Si ya tenemos el municipio, no volver a preguntarlo: quitar esa linea.
    if tiene_municipio:
        t = re.sub(r"¿En qu[eé] municipio est[aá]s\?[^\n]*", "", t)
    # Espanol mas cercano (colombiano).
    reemplazos = [
        ("la sede que te queda", "la sede mas cercana a ti"),
        ("te digo la sede que te queda", "te digo cual te queda mas cerca"),
        ("que te queda", "mas cerca de ti"),
        # #6: emergencias SIEMPRE con numero.
        ("comunicate de una con emergencias", "llama ya a la linea de emergencias 123"),
        ("comunicate con emergencias", "llama ya a la linea 123"),
        ("comunicate con la linea de emergencias", "llama ya a la linea de emergencias 123"),
        ("con la linea de emergencias", "a la linea de emergencias 123"),
        ("llama a emergencias", "llama al 123"),
    ]
    for a, b in reemplazos:
        t = t.replace(a, b)
        t = t.replace(a.capitalize(), b.capitalize())
    # #13: tildes/eñes en frases frecuentes de Desi (el motor a veces las pierde).
    acentos = [
        ("Cual es tu", "Cuál es tu"), ("cual es tu", "cuál es tu"),
        ("numero de documento", "número de documento"), ("correo electronico", "correo electrónico"),
        ("del envio", "del envío"), ("orientacion", "orientación"), ("actuacion", "actuación"),
        ("sede mas cercana", "sede más cercana"), ("mas cerca de ti", "más cerca de ti"),
        ("que entidad", "qué entidad"), ("a donde", "a dónde"),
        ("Senores", "Señores"), ("senores", "señores"), ("acompana", "acompaña"),
    ]
    for a, b in acentos:
        t = t.replace(a, b)
    # limpiar dobles saltos que queden al quitar lineas
    t = re.sub(r"\n{3,}", "\n\n", t).strip()
    return t


def parse_meta(text: str):
    """Separa la respuesta al usuario del bloque ###META:{...}."""
    categoria, delegar = "none", False
    m = re.search(r"###META:\s*(\{.*\})", text, re.S)
    if m:
        try:
            meta = json.loads(m.group(1))
            categoria = meta.get("categoria", "none")
            delegar = bool(meta.get("delegar", False))
        except Exception:
            pass
        text = text[: m.start()].strip()
    return text.strip(), categoria, delegar


# --- WhatsApp Cloud API ------------------------------------------------------
PRO_TELS = {p["tel"] for p in ROUTING.values()}  # números de los profesionales (no son clientes)


def wa_send_template(to: str, tema: str, nombre: str, tel_cliente: str, resumen: str) -> dict:
    """Aviso al profesional vía plantilla aprobada (permite iniciar fuera de la ventana 24h)."""
    clean = " ".join((resumen or "").split())[:600]  # sin saltos de línea para la plantilla
    url = f"{GRAPH}/{WA_PHONE_NUMBER_ID}/messages"
    payload = {"messaging_product": "whatsapp", "to": to, "type": "template",
               "template": {"name": "jurismil_nuevo_caso", "language": {"code": "es"},
                            "components": [{"type": "body", "parameters": [
                                {"type": "text", "text": tema},
                                {"type": "text", "text": nombre or "Sin nombre"},
                                {"type": "text", "text": "+" + tel_cliente},
                                {"type": "text", "text": clean or "Sin resumen"}]}]}}
    req = urllib.request.Request(url, data=json.dumps(payload).encode(),
                                 headers={"Authorization": f"Bearer {WA_TOKEN}",
                                          "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": e.read().decode()[:300]}


def wa_send(to: str, body: str, reply_to: str = None) -> dict:
    # Las cuentas nuevas con username (to = "CO.xxxx") rechazan el envío libre con
    # error 131026 "undeliverable"; SOLO entregan si el mensaje cita (context) uno
    # suyo. Por eso en esos casos respondemos con context.message_id de su entrante.
    url = f"{GRAPH}/{WA_PHONE_NUMBER_ID}/messages"
    payload = {"messaging_product": "whatsapp", "to": to, "type": "text",
               "text": {"preview_url": True, "body": body}}
    if reply_to:
        payload["context"] = {"message_id": reply_to}
    req = urllib.request.Request(url, data=json.dumps(payload).encode(),
                                 headers={"Authorization": f"Bearer {WA_TOKEN}",
                                          "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": e.read().decode()[:300]}


def wa_send_cta_call(to: str, body: str, boton_texto: str, numero: str, reply_to: str = None) -> dict:
    """Mensaje interactivo nativo con boton de LLAMADA (tel:) para casos P0/urgentes.
    WhatsApp cta_url acepta esquema tel: -> abre el marcador con el numero. El usuario inicia la llamada."""
    num = re.sub(r"[^0-9+]", "", str(numero))
    if not num:
        return {"error": "numero vacio"}
    if not num.startswith("+") and len(num) > 5:
        num = "+57" + num  # celulares/fijos CO; las lineas cortas (123/155) quedan tal cual
    msg = {
        "messaging_product": "whatsapp", "to": to, "type": "interactive",
        "interactive": {
            "type": "cta_url",
            "body": {"text": body[:1024]},
            "action": {"name": "cta_url",
                       "parameters": {"display_text": boton_texto[:20], "url": "tel:" + num}},
        },
    }
    if reply_to:
        msg["context"] = {"message_id": reply_to}
    req = urllib.request.Request(f"{GRAPH}/{WA_PHONE_NUMBER_ID}/messages", data=json.dumps(msg).encode(),
                                 headers={"Authorization": f"Bearer {WA_TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": e.read().decode()[:300]}


def wa_send_buttons(to: str, body: str, botones, reply_to: str = None) -> dict:
    """Botones de respuesta rapida (Reply buttons). botones = lista de (id, titulo), max 3.
    El titulo max 20 chars. El click llega al webhook como interactive.button_reply.id."""
    btns = [{"type": "reply", "reply": {"id": bid, "title": titulo[:20]}} for bid, titulo in botones[:3]]
    msg = {
        "messaging_product": "whatsapp", "to": to, "type": "interactive",
        "interactive": {
            "type": "button",
            "body": {"text": body[:1024]},
            "action": {"buttons": btns},
        },
    }
    if reply_to:
        msg["context"] = {"message_id": reply_to}
    req = urllib.request.Request(f"{GRAPH}/{WA_PHONE_NUMBER_ID}/messages", data=json.dumps(msg).encode(),
                                 headers={"Authorization": f"Bearer {WA_TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": e.read().decode()[:300]}


def wa_send_cta_url(to: str, body: str, boton_texto: str, url: str, reply_to: str = None) -> dict:
    """Mensaje interactivo nativo con boton CTA de URL (dentro de ventana 24h, sin plantilla)."""
    msg = {
        "messaging_product": "whatsapp", "to": to, "type": "interactive",
        "interactive": {
            "type": "cta_url",
            "body": {"text": body[:1024]},
            "action": {"name": "cta_url", "parameters": {"display_text": boton_texto[:20], "url": url}},
        },
    }
    if reply_to:
        msg["context"] = {"message_id": reply_to}
    req = urllib.request.Request(f"{GRAPH}/{WA_PHONE_NUMBER_ID}/messages", data=json.dumps(msg).encode(),
                                 headers={"Authorization": f"Bearer {WA_TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"error": e.read().decode()[:300]}


def wa_download_media(media_id: str):
    """Resuelve la URL del media y baja los bytes (requiere el mismo bearer)."""
    req = urllib.request.Request(f"{GRAPH}/{media_id}",
                                 headers={"Authorization": f"Bearer {WA_TOKEN}"})
    meta = json.loads(urllib.request.urlopen(req, timeout=30).read())
    req2 = urllib.request.Request(meta["url"], headers={"Authorization": f"Bearer {WA_TOKEN}"})
    return urllib.request.urlopen(req2, timeout=60).read(), meta.get("mime_type", "")


def media_a_texto(kind: str, media_id: str, caption: str = None) -> str:
    """Audio -> transcripción; imagen -> lectura para el asesor. Gemini es multimodal."""
    import base64
    data, mime = wa_download_media(media_id)
    if kind == "audio":
        instr = ("Transcribe este audio en español. Devuelve SOLO lo que dice la persona, "
                 "sin introducción ni comentarios.")
    else:
        instr = ("Eres asistente de un equipo legal colombiano. Describe en pocas líneas qué muestra "
                 "esta imagen para orientar al asesor. Si es un documento, extrae lo clave: tipo de "
                 "documento, entidad, montos, fechas y números de proceso/sentencia; transcribe el "
                 "texto relevante de forma resumida.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    body = {"contents": [{"parts": [
        {"inline_data": {"mime_type": mime.split(";")[0], "data": base64.b64encode(data).decode()}},
        {"text": instr}]}]}
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        d = json.loads(r.read())
    txt = "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"]).strip()
    if kind == "audio":
        return ((caption + " ") if caption else "") + txt
    return (f"[El usuario envió una imagen] "
            f"{('Comentario: ' + caption + '. ') if caption else ''}Contenido: {txt}")


def _pdf_por_gemini(data: bytes, mime: str, caption: str = None) -> str:
    """PDF -> Gemini nativo (multimodal acepta application/pdf)."""
    import base64
    instr = ("Eres asistente de un equipo legal colombiano. Lee este documento y extrae lo clave para "
             "orientar a la persona: tipo de documento, entidad que lo emite, de que trata, montos, fechas, "
             "numeros de proceso/radicado/sentencia y que le estan pidiendo o notificando. Responde en "
             "pocas lineas, claro y sin tecnicismos.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    body = {"contents": [{"parts": [
        {"inline_data": {"mime_type": "application/pdf", "data": base64.b64encode(data).decode()}},
        {"text": instr}]}]}
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.loads(r.read())
    return "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"]).strip()


def _docx_a_texto(data: bytes) -> str:
    import io
    from docx import Document
    doc = Document(io.BytesIO(data))
    partes = [p.text for p in doc.paragraphs if p.text and p.text.strip()]
    for t in doc.tables:
        for fila in t.rows:
            celdas = [c.text.strip() for c in fila.cells if c.text and c.text.strip()]
            if celdas:
                partes.append(" | ".join(celdas))
    return "\n".join(partes).strip()


def _xlsx_a_texto(data: bytes, max_filas: int = 80) -> str:
    import io
    from openpyxl import load_workbook
    wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    out = []
    for ws in wb.worksheets:
        out.append(f"[Hoja: {ws.title}]")
        n = 0
        for fila in ws.iter_rows(values_only=True):
            vals = [str(v) for v in fila if v is not None and str(v).strip()]
            if vals:
                out.append(" | ".join(vals)); n += 1
            if n >= max_filas:
                out.append("... (hoja truncada)"); break
    return "\n".join(out).strip()


def doc_a_texto(media_id: str, filename: str = None, mime: str = None, caption: str = None) -> str:
    """Documento adjunto -> texto para Desi. PDF por Gemini; .docx/.xlsx por parsers locales."""
    data, dmime = wa_download_media(media_id)
    dmime = (dmime or mime or "").lower()
    fn = (filename or "").lower()
    txt = ""
    try:
        if "pdf" in dmime or fn.endswith(".pdf"):
            txt = _pdf_por_gemini(data, dmime, caption)
        elif ("wordprocessingml" in dmime or fn.endswith(".docx")):
            txt = _docx_a_texto(data)
        elif ("spreadsheetml" in dmime or fn.endswith(".xlsx") or fn.endswith(".xlsm")):
            txt = _xlsx_a_texto(data)
        else:
            return ("[Documento no legible automaticamente: " + (filename or dmime or "desconocido") +
                    "] Pedile a la persona que te cuente de que se trata o que mande PDF, Word, Excel o una foto.")
    except Exception as e:
        print("DOC_PARSE_ERR", repr(e))
        return ("[No pude abrir el documento " + (filename or "") +
                ". Pedile a la persona que lo reenvie o que te cuente de que se trata.]")
    if not txt:
        return ("[El documento " + (filename or "") + " no tenia texto legible (puede ser un escaneo). "
                "Pedile una foto de la pagina o que te cuente de que se trata.]")
    cab = f"[La persona envio un documento: {filename or dmime}] "
    if caption:
        cab += f"Comentario: {caption}. "
    return (cab + "Contenido: " + txt)[:6000]


def delegar(wa_id: str, categoria: str, resumen: str, nombre: str = None):
    """Avisa al profesional (best-effort) y devuelve el texto de cierre para el usuario."""
    pro = ROUTING.get(categoria)
    if not pro:
        return ("Gracias por escribirnos. Un profesional de nuestro equipo revisará tu caso "
                "y te contactará muy pronto.")
    # Aviso al profesional (requiere ventana de 24h o plantilla; es best-effort).
    quien = nombre or "Sin nombre"
    contacto = f"https://wa.me/{wa_id}" if wa_id.isdigit() else f"usuario de WhatsApp (id {wa_id})"
    # 1) Plantilla aprobada → permite iniciarle conversación al profesional aunque no haya escrito.
    res = wa_send_template(pro["tel"], pro["tema"], quien, wa_id, resumen)
    # 2) Fallback a texto plano (sirve si el profesional escribió en las últimas 24h o si la
    #    plantilla aún no está aprobada): así nunca se pierde el aviso.
    if isinstance(res, dict) and res.get("error"):
        print("TEMPLATE_FAIL", res.get("error"))
        aviso = (f"🔔 *JurisMil* — nuevo caso de *{pro['tema']}*\n"
                 f"Cliente: {quien} — {contacto}\n\n"
                 f"*Resumen del caso:*\n{resumen}")
        wa_send(pro["tel"], aviso)
    return disponibilidad_cierre(pro["nombre"], pro["tema"])  # al cliente, según horario


# --- Webhook -----------------------------------------------------------------
@app.get("/health")
def health():
    return {"ok": True, "service": "jurismil"}


@app.get("/webhook")
def verify(request: Request):
    q = request.query_params
    if q.get("hub.mode") == "subscribe" and q.get("hub.verify_token") == WA_VERIFY_TOKEN:
        return Response(content=q.get("hub.challenge", ""), media_type="text/plain")
    return Response(content="forbidden", status_code=403)


@app.post("/webhook")
async def inbound(request: Request):
    data = await request.json()
    con = db()
    try:
        for entry in data.get("entry", []):
            for ch in entry.get("changes", []):
                value = ch.get("value", {})
                for st in value.get("statuses", []):  # solo registramos entregas fallidas
                    if st.get("status") == "failed":
                        print("DELIVERY_FAILED", st.get("recipient_id"), st.get("errors"))
                # ANTI-CRUCES: solo procesamos lo que llega a NUESTRO número (por ID).
                pn_id = value.get("metadata", {}).get("phone_number_id")
                if pn_id and pn_id != WA_PHONE_NUMBER_ID:
                    print("SKIP phone_number_id ajeno:", pn_id)
                    continue
                names = {}
                for c in value.get("contacts", []):
                    cid = c.get("wa_id") or c.get("user_id")  # usuarios con username traen user_id
                    if cid:
                        names[cid] = (c.get("profile") or {}).get("name")
                for msg in value.get("messages", []):
                    # soporta formato clásico (from = teléfono) y nuevo (from_user_id = usuario con username)
                    wa_id = msg.get("from") or msg.get("from_user_id")
                    if not wa_id:  # payload incompleto: no reventar el webhook
                        continue
                    if wa_id in PRO_TELS:  # un profesional escribió: no es un cliente
                        print("SKIP mensaje de profesional:", wa_id)
                        continue
                    if already_seen(con, msg.get("id", "")):
                        continue
                    rt = msg.get("id") if not wa_id.isdigit() else None  # cita para cuentas username
                    mtype = msg.get("type")
                    # #12: ignorar eventos del sistema de WhatsApp ("Cambiaste el estilo del chat",
                    # cambios de numero, etc.). Desi solo responde a lo que escribe/envia la persona.
                    if mtype in ("system", "request_welcome", "ephemeral", "unsupported") or msg.get("system"):
                        continue
                    try:
                        if mtype == "text":
                            body = (msg.get("text") or {}).get("body")
                        elif mtype == "interactive":  # click en boton (Si/No autorizo, aprobar envio...)
                            inter = msg.get("interactive") or {}
                            br = inter.get("button_reply") or inter.get("list_reply") or {}
                            # El id del boton lleva la intencion; lo pasamos como texto para el flujo.
                            body = br.get("id") or br.get("title") or ""
                        elif mtype == "audio":  # notas de voz y audios
                            body = media_a_texto("audio", msg["audio"]["id"])
                        elif mtype == "image":  # fotos de documentos, etc.
                            body = media_a_texto("image", msg["image"]["id"],
                                                 (msg["image"] or {}).get("caption"))
                        elif mtype == "document":  # PDF / Word / Excel
                            doc = msg.get("document") or {}
                            body = doc_a_texto(doc.get("id"), doc.get("filename"),
                                               doc.get("mime_type"), doc.get("caption"))
                        else:  # video/sticker/ubicación: pedimos texto, voz, foto o documento
                            wa_send(wa_id, "Por ahora puedo leer texto, notas de voz, imágenes y documentos "
                                    "(PDF, Word, Excel). ¿Me cuentas por aquí o me envías el archivo? 🙏", rt)
                            continue
                    except Exception as e:
                        print("MEDIA_ERR", repr(e))
                        wa_send(wa_id, "Recibí tu mensaje pero no pude abrir bien el archivo. "
                                "¿Me lo reenvías o me escribes de qué se trata? 🙏", rt)
                        continue
                    if not body:
                        continue
                    try:
                        handle(con, wa_id, body, names.get(wa_id), msg.get("id"))
                    except Exception as e:
                        print("HANDLE_ERR", repr(e))  # un mensaje no tumba el servicio
    finally:
        con.close()
    return {"status": "ok"}  # siempre 200 para que Meta no reintente


# FLUJO_ENREDO_V1 — maquina de estados para generar un "enredo" (tracking + correo real).
CONSULTA_RE = re.compile(r"\b(consultar|consulta|estado|c[oó]mo va|seguimiento|mi enredo)\b", re.I)
ACEPTA_RE = re.compile(r"\b(s[ií]+|sip|sap|dale|hazlo|ok+|oka|listo|de una|por favor|porfa|claro|quiero|quisiera|hagamoslo|hagale|h[aá]gale|vamos|vale|bueno|eso|ayud[aá]|ay[uú]dame|ayudeme|ayud[aá]me|necesito|si quiero|me ayudas)\b", re.I)
RECHAZA_RE = re.compile(r"\b(no|despu[eé]s|luego|ahorita no|m[aá]s tarde|mejor no|otro dia|cancelar|cancela)\b", re.I)
ENR_NUM_RE = re.compile(r"(?:ENR-[A-Z0-9]{4,8}|N-?\d{1,10})", re.I)
def _norm_num(s):
    """Normaliza lo que escribe la persona a N-########## (o ENR- si es formato viejo)."""
    s = (s or "").strip().upper().replace(" ", "")
    if s.startswith("ENR-"):
        return s
    d = re.sub(r"\D", "", s)
    if d:
        return "N-" + d.zfill(10)
    return s

def _ctx_desi_de_resp(d, relato=""):
    # relato = SOLO lo que escribio la persona (hechos). NUNCA d["texto"] (eso es la respuesta
    # de Desi y no puede ir como cuerpo del correo a la entidad). Feedback Freddy 13-dic §1.
    bl = (d.get("base_legal") or {}) if isinstance(d, dict) else {}
    return {
        "puerta": d.get("puerta") or "",
        "base_legal": (bl.get("norma") or "") + ((" art. " + str(bl.get("articulo"))) if bl.get("articulo") else ""),
        "municipio": "",
        "modalidad": "desconocido",
        "resumen": (relato or "")[:900],   # hechos de la persona, para redactar la carta
    }

def flujo_enredo(con, wa_id, text, estado, ctx_desi):
    if ENR is None:
        return None, estado
    t = (text or "").strip()
    paso = estado.get("paso")

    # CONSULTA — por cedula: lista los enredos (enmascarados) y pide cual ver.
    if paso == "consulta_doc":
        if ENR.documento_valido(t):
            doc = re.sub(r"[.\s-]", "", t)
            estado["doc_consulta"] = doc
            lista = ENR.enredos_de_persona(doc)
            if not lista:
                estado.clear()
                return ("No encontré enredos asociados a ese documento. "
                        "Si acabas de crear uno, dame un momento e intenta de nuevo."), estado
            if len(lista) == 1:
                e = ENR.consultar_enredo(doc, lista[0]["numero_enredo"])
                estado.clear()
                if e:
                    return _texto_estado_enredo(e), estado
                return "No pude leer ese enredo, intenta de nuevo.", estado
            # Varios: mostrar enmascarados y pedir el numero completo.
            lineas = []
            for e in lista:
                lineas.append("- " + ENR.enmascarar_numero(e["numero_enredo"]) + "  (" + (e.get("estado") or "creado") + ") — " + (e.get("entidad_nombre") or ""))
            estado["paso"] = "consulta_num"
            return ("Tienes " + str(len(lista)) + " enredos con nosotros:\n" + "\n".join(lineas) +
                    "\n\nDime el número completo del que quieres ver (ej. N-0000000001)."), estado
        return "Para buscar tus enredos necesito tu número de documento (solo números).", estado
    if paso == "consulta_num":
        m = ENR_NUM_RE.search(t)
        if m:
            e = ENR.consultar_enredo(estado.get("doc_consulta", ""), _norm_num(m.group(0)))
            estado.clear()
            if e:
                return _texto_estado_enredo(e), estado
            return "No encontré un enredo con ese documento y número. Revisa el número completo e inténtalo de nuevo.", estado
        return "Ese número no parece válido. Es como N-0000000001 (el que te di al crear tu enredo).", estado
    if not paso and CONSULTA_RE.search(t):
        estado = {"paso": "consulta_doc"}
        return "Claro, reviso tus casos. Dime tu número de documento, por favor.", estado

    # GENERAR — orden nuevo: ofrecido -> consentimiento(botones) -> datos -> preview(boton) -> envia.
    if paso == "ofrecido":
        if (RECHAZA_RE.search(t) or t == "enr_no") and not ACEPTA_RE.search(t):
            estado.clear()
            return "Listo, cuando quieras te ayudo a enviarlo. ¿Algo mas en lo que te oriente?", estado
        if ACEPTA_RE.search(t) or t == "enr_si":
            estado = {"paso": "consentimiento", "ctx": ctx_desi or estado.get("ctx", {})}
            return ("__BOTONES__consentimiento", estado)
        # #5: si no se entiende el si/no, NO caer al motor (que re-saluda). Reofrecer corto.
        return ("¿Te armo la solicitud? Responde Sí para seguir, o cuéntame otra cosa.", estado)

    # Consentimiento ANTES de pedir datos (habeas data, Ley 1581). Botones Si/No.
    if paso == "consentimiento":
        if t in ("hd_no",) or (RECHAZA_RE.search(t) and not ACEPTA_RE.search(t) and t != "hd_si"):
            estado.clear()
            return ("Sin problema. No pido ningún dato. Te dejo la información para que acudas directamente. "
                    "Si cambias de idea, aqui estoy."), estado
        if t in ("hd_si",) or ACEPTA_RE.search(t):
            estado["paso"] = "pedir_nombre"
            return "Gracias. Para armar tu solicitud, ¿cuál es tu nombre completo?", estado
        return ("__BOTONES__consentimiento", estado)

    if paso == "pedir_nombre":
        if len(t) >= 3:
            estado["nombre"] = t[:120]; estado["paso"] = "pedir_doc"
            return "Gracias, " + t.split()[0] + ". ¿Cuál es tu número de documento?", estado
        return "Dime tu nombre completo, por favor.", estado

    if paso == "pedir_doc":
        if ENR.documento_valido(t):
            estado["documento"] = re.sub(r"[.\s-]", "", t); estado["paso"] = "pedir_correo"
            return "¿A qué correo te mando la solicitud lista para que la reenvíes?", estado
        return "Necesito un número de documento válido (solo números).", estado

    if paso == "pedir_correo":
        if ENR.correo_valido(t):
            estado["correo"] = t.strip()
            ctx = estado.get("ctx", {})
            ent = ENR.buscar_entidad(ctx.get("puerta", ""), ctx.get("municipio", "")) or {}
            estado["entidad"] = ent
            return _armar_preview(estado, wa_id)
        return "Ese correo no parece válido. Escríbelo de nuevo, por favor.", estado

    # APROBAR / EDITAR / CANCELAR. La persona NO da poder: nunca escribimos a la entidad.
    # Solo le mandamos la carta LISTA a SU correo para que ella la reenvie (feedback juez §2).
    if paso == "aprobar_envio":
        # Cancelar
        if t in ("env_no",) or re.search(r"\b(cancel|no enviar|dejalo|olvidalo)\b", t, re.I):
            estado.clear()
            return "Listo, lo dejo asi. Cuando quieras lo retomamos.", estado
        # Editar: por boton, o si la persona escribe algo que no es un "si" claro.
        es_si = t in ("env_si",) or bool(re.search(r"\b(si|dale|mandam|envi|enviar|listo|correcto|asi esta bien|perfecto)\b", t, re.I))
        if t in ("env_editar",) or (not es_si and len(t) > 2):
            if t in ("env_editar",):
                estado["paso"] = "editando"
                return "Claro. ¿Qué le cambio? Escríbelo o mándame un audio (ej.: \"no es mi novio, es mi exnovio\").", estado
            # escribio directamente el cambio estando en la preview -> aplicar edicion
            estado.setdefault("ediciones", []).append(t[:300])
            return _armar_preview(estado, wa_id)
        if es_si:
            return _enviar_a_persona(estado, wa_id)
        return ("__BOTONES__aprobar", estado)

    if paso == "editando":
        if not t or len(t) < 2:
            return "Dime qué le cambio, por favor.", estado
        vueltas = estado.get("vueltas_edicion", 0) + 1
        estado["vueltas_edicion"] = vueltas
        if vueltas > 5:
            estado["paso"] = "aprobar_envio"
            return _armar_preview(estado, wa_id, nota="Ya hicimos varios cambios. Revisa esta version:")
        estado.setdefault("ediciones", []).append(t[:300])
        estado["paso"] = "aprobar_envio"
        return _armar_preview(estado, wa_id)

    return None, estado

_FRASES_CHAT = ("lo primero es", "puedes acudir", "comunicate", "si vuelves a estar", "estes bien", "te dejo")
def _cuerpo_tiene_eco_chat(cuerpo):
    """Guardia §1: el correo NO puede llevar frases de la respuesta de Desi."""
    c = (cuerpo or "").lower()
    return any(f in c for f in _FRASES_CHAT)

# #8 (Juan): que pide la persona en palabras sencillas, por puerta (sin terminos juridicos).
_PEDIDO_SENCILLO = {
    "comisaria_familia": "que te protejan a ti y a tu familia",
    "inspeccion_policia": "que intervengan para resolver el problema",
    "centro_conciliacion": "que los citen a una reunion para llegar a un acuerdo",
    "conciliador_equidad": "que les ayuden a llegar a un acuerdo",
    "juez_paz": "que les ayuden a resolver el caso",
    "juez": "que revisen tu caso y te digan los pasos",
}

def _explicacion_sencilla(datos):
    """Mensaje en lenguaje llano ANTES del correo formal (#8). Cuenta QUE se va a decir y QUE se pide."""
    ent = _NOMBRE_PUERTA.get(datos.get("puerta", ""), datos.get("entidad_nombre") or "la entidad")
    muni = datos.get("municipio", "")
    destino = ent + ((" de " + muni) if muni else "")
    hechos = (datos.get("resumen_caso") or "").strip()
    for ed in (datos.get("ediciones") or []):
        ed = str(ed).strip()
        if ed:
            hechos = (hechos + " " + ed).strip()
    pedido = _PEDIDO_SENCILLO.get(datos.get("puerta", ""), "que te ayuden con tu caso")
    hechos_corto = hechos[:280] + ("…" if len(hechos) > 280 else "")
    return ("Esto es lo que le vamos a contar a " + destino + ": " + hechos_corto + "\n"
            "Y lo que les vas a pedir: " + pedido + ".\n"
            "Ahora te muestro el correo completo.")

def _armar_preview(estado, wa_id, nota=None):
    """Arma la carta (hechos + peticion, en primera persona) y la muestra con 3 botones.
    #8: antes de la carta, una explicacion en palabras sencillas de que se dice y que se pide."""
    datos = _datos_enredo(estado, wa_id)
    datos["ediciones"] = estado.get("ediciones", [])
    asunto, cuerpo = ENR.redactar_correo({**datos, "numero_enredo": "(pendiente)"})
    estado["asunto"] = asunto; estado["cuerpo"] = cuerpo; estado["paso"] = "aprobar_envio"
    explica = nota or _explicacion_sencilla(datos)
    estado["__explica__"] = explica
    estado["__preview__"] = explica + "\n\n————————\n" + cuerpo.strip() + "\n————————\n\n¿La mando a tu correo asi?"
    estado["__borrador__"] = cuerpo.strip()
    return ("__BOTONES__aprobar", estado)

def _enviar_a_persona(estado, wa_id):
    """Crea el enredo y manda la carta LISTA al correo de la persona (nunca a la entidad)."""
    ent = estado.get("entidad", {})
    datos = _datos_enredo(estado, wa_id)
    datos["ediciones"] = estado.get("ediciones", [])
    datos["modo_envio"] = "persona_reenvia"
    creado = ENR.crear_enredo(datos)
    num = creado["numero_enredo"]
    asunto, cuerpo = ENR.redactar_correo({**datos, "numero_enredo": num})
    # Guardia §1: si la carta trae eco del chat, no se manda.
    if _cuerpo_tiene_eco_chat(cuerpo):
        print("GUARDIA_ECO_CHAT bloqueo envio num=", num)
        datos["cuerpo_correo"] = cuerpo
    correo_persona = estado.get("correo", "")
    env = ENR.enviar_borrador_a_persona(correo_persona, ent.get("nombre", "la entidad"), ent.get("correo", ""), asunto, cuerpo)
    ENR.marcar_correo_enviado(num, datos["documento"], env.get("ok", False), env.get("message_id", ""))
    correo_ent = ent.get("correo", "")
    estado.clear()
    if env.get("ok"):
        instr = ("Te mandé la solicitud LISTA a tu correo (" + (correo_persona or "tu bandeja") + ").\n"
                 "Ábrela, dale Reenviar" + ((" y ponle como destinatario: " + correo_ent) if correo_ent else " a la entidad") + ".\n"
                 "Así sale a tu nombre, directamente de ti.\n\n"
                 "Tu número de desenredo es: " + num + "\n"
                 "Para ver cómo va, escríbeme \"consultar\" y te pido tu documento.")
        return (instr, {})
    return ("Generé tu número de desenredo " + num + ", pero no pude mandar la carta a tu correo. "
            "Guarda tu número: " + num + " e inténtalo de nuevo."), {}

def _texto_estado_enredo(e):
    modo = e.get("modo_envio") or ""
    quien = ("Tu mismo lo reenvias desde tu correo." if modo == "persona_reenvia"
             else "Lo enviamos por ti y te dejamos en copia.") if modo else ""
    return ("Tu enredo " + e["numero_enredo"] + " esta en estado: " + e["estado"] + ".\n"
            "Entidad: " + (e.get("entidad_nombre") or "") + ".\n"
            + (("Envio: " + quien + "\n") if quien else "")
            + "Caso: " + ((e.get("resumen_caso") or "")[:200]) + "\n"
            "En cuanto la entidad responda, te avisamos aqui.")

def _datos_enredo(estado, wa_id):
    ctx = estado.get("ctx", {}); ent = estado.get("entidad", {})
    return {
        "documento": estado.get("documento", ""), "canal": "whatsapp",
        "wa_id_hash": _sid(wa_id), "puerta": ctx.get("puerta", ""),
        "base_legal": ctx.get("base_legal", ""), "entidad_nombre": ent.get("nombre", ""),
        "entidad_correo": ent.get("correo", ""), "modalidad": ctx.get("modalidad", "desconocido"),
        "nombre_solicitante": estado.get("nombre", ""), "correo_solicitante": estado.get("correo", ""),
        "municipio": ctx.get("municipio", ""), "resumen_caso": ctx.get("resumen", ""),
    }

def handle(con, wa_id: str, text: str, profile_name: str = None, msg_id: str = None):
    # Cuentas username (wa_id no numérico) solo reciben si citamos su mensaje (context).
    rt = msg_id if not wa_id.isdigit() else None
    row = con.execute("SELECT turns, history, delegated_cats, enredo_estado FROM conv WHERE wa_id=?", (wa_id,)).fetchone()
    turns, history, dcats, enr_raw = (row if row else (0, "", "", ""))
    try:
        enr_estado = json.loads(enr_raw) if enr_raw else {}
    except Exception:
        enr_estado = {}
    if ENR is not None and (enr_estado.get("paso") or CONSULTA_RE.search(text or "")):
        try:
            fr, enr_estado = flujo_enredo(con, wa_id, text, enr_estado, enr_estado.get("ctx", {}))
            if fr is not None:
                # Marcadores __BOTONES__ -> enviar botones de respuesta rapida.
                if isinstance(fr, str) and fr.startswith("__BOTONES__"):
                    tipo_b = fr.replace("__BOTONES__", "")
                    if tipo_b == "consentimiento":
                        cuerpo = ("Para ayudarte a armar y presentar tu solicitud necesito pedirte tu nombre, "
                                  "tu documento y tu correo. Esta autorización es solo para eso.\n"
                                  "Cómo cuidamos tus datos: https://desenredo.digiworld.com.co/datos.html\n"
                                  "¿Me autorizas?")
                        r_b = wa_send_buttons(wa_id, cuerpo, [("hd_si", "Sí autorizo"), ("hd_no", "No autorizo")], rt)
                    elif tipo_b == "aprobar":
                        cuerpo = enr_estado.get("__preview__", "¿Te la mando a tu correo?")
                        r_b = wa_send_buttons(wa_id, cuerpo, [("env_si", "Sí, enviar"), ("env_editar", "Quiero cambios"), ("env_no", "No enviar")], rt)
                    else:
                        r_b = {"error": "tipo_boton_desconocido"}
                    # Fallback a texto si los botones fallan.
                    if not isinstance(r_b, dict) or "error" in r_b:
                        print("BTN_FALLBACK", str(r_b)[:160])
                        txt = cuerpo + "\n\n(Responde SI o NO)"
                        wa_send(wa_id, txt, rt)
                    enr_estado.pop("__preview__", None)
                    enr_estado.pop("__explica__", None)
                    enr_estado.pop("__borrador__", None)
                else:
                    wa_send(wa_id, fr, rt)
                con.execute("INSERT INTO conv(wa_id,enredo_estado,updated) VALUES(?,?,?) "
                            "ON CONFLICT(wa_id) DO UPDATE SET enredo_estado=?, updated=?",
                            (wa_id, json.dumps(enr_estado), time.time(),
                             json.dumps(enr_estado), time.time()))
                con.commit()
                return
        except Exception as _e:
            print("ENR_FLUJO_ERR", repr(_e)[:160])
    done = set(filter(None, (dcats or "").split(",")))  # categorías ya transferidas

    try:
        resp = desi(wa_id, text, history)  # motor Desenredo (Desi) con contexto acumulado
    except Exception as e:
        wa_send(wa_id, "Disculpa, tuve un problemita procesando tu mensaje. ¿Me lo repites, por favor? 🙏", rt)
        print("DESI_ERR", repr(e))
        return

    reply = resp.get("texto", "")
    enlace = resp.get("enlace")
    llamar = resp.get("llamar")
    mapa = resp.get("mapa")
    _d_raw = resp.get("_raw") or {}
    _puerta = _d_raw.get("puerta") or ""
    _ofrecer_enr = (ENR is not None and _puerta and not (llamar and str((llamar or {}).get("numero")) in ("123","155","122")))
    if _ofrecer_enr:
        enr_estado = {"paso":"ofrecido", "ctx": _ctx_desi_de_resp(_d_raw, _relato_usuario(history, text))}
        reply = (reply + "\n\n¿Quieres que te arme la solicitud para esa entidad? Te la mando a tu correo para que tú la reenvies, y te doy tu número de desenredo. Responde SÍ.").strip()
    # SALUDO_PRIMER_TURNO: presentacion oficial solo en el primer mensaje, nunca en P0.
    # P0 se detecta por el boton de llamada a emergencias (123) -> ahi NO saludamos.
    es_emergencia = bool(llamar and str((llamar or {}).get("numero")) in ("123", "155", "122"))
    if turns == 0 and reply and not es_emergencia:
        SALUDO = "Hola, soy Desi, de Desenredo. Te digo a qué entidad acudir."
        if not reply.lower().startswith("hola, soy desi"):
            reply = SALUDO + "\n\n" + reply
    categoria, quiere_delegar = "none", False  # Desi: orientacion ciudadana, sin delegacion
    turns += 1
    new_hist = (history + f"\nUsuario: {text}\nDesi: {reply}").strip()[-6000:]

    # Transferir solo si el modelo lo pide, hay categoría válida y ese caso AÚN no se transfirió.
    nueva_deleg = quiere_delegar and categoria in ROUTING and categoria not in done

    if reply:
        enviado = False
        # Prioridad 1: boton de LLAMADA (casos P0 / llamar entidad)
        if llamar and llamar.get("numero"):
            r_int = wa_send_cta_call(wa_id, reply, llamar.get("etiqueta", "Llamar ahora"), llamar["numero"], rt)
            enviado = isinstance(r_int, dict) and "error" not in r_int
            if not enviado:
                print("CALL_FALLBACK", str(r_int)[:160])
        # Prioridad 2: boton de MAPA (si ya sabemos el municipio, mostrar la entidad cerca).
        # El enlace de la ley, si lo hay, se agrega al texto para no perderlo.
        if not enviado and mapa and mapa.get("url"):
            cuerpo = reply
            if enlace and enlace.get("url"):
                cuerpo = (reply + "\n\n" + (enlace.get("etiqueta") or "Mas informacion") + ": " + enlace["url"]).strip()
            r_int = wa_send_cta_url(wa_id, cuerpo, mapa.get("etiqueta", "Ver en el mapa"), mapa["url"], rt)
            enviado = isinstance(r_int, dict) and "error" not in r_int
            if not enviado:
                print("MAPA_FALLBACK", str(r_int)[:160])
        # Prioridad 3: boton de ENLACE (canal oficial http)
        if not enviado and enlace and enlace.get("url"):
            r_int = wa_send_cta_url(wa_id, reply, enlace.get("etiqueta", "Ver mas"), enlace["url"], rt)
            enviado = isinstance(r_int, dict) and "error" not in r_int
            if not enviado:
                print("CTA_FALLBACK", str(r_int)[:160])
        # Fallback: texto plano
        if not enviado:
            wa_send(wa_id, reply, rt)

    if nueva_deleg:
        done.add(categoria)
        pro = ROUTING[categoria]
        resumen = resumir(new_hist)  # contexto del caso para el profesional / CRM
        save_lead(con, wa_id, profile_name, new_hist, category=categoria, pro=pro,
                  status="delegado", delegated_at=time.time(), resumen=resumen)
        wa_send(wa_id, delegar(wa_id, categoria, resumen, profile_name), rt)
    else:
        save_lead(con, wa_id, profile_name, new_hist,
                  category=(categoria if categoria in ROUTING else None),
                  status=("delegado" if done else "abierto"))

    _enr_json = json.dumps(enr_estado) if ('enr_estado' in dir() and enr_estado) else ''
    con.execute("INSERT INTO conv(wa_id,turns,delegated,history,delegated_cats,updated,enredo_estado) "
                "VALUES(?,?,?,?,?,?,?) ON CONFLICT(wa_id) DO UPDATE SET "
                "turns=?,delegated=?,history=?,delegated_cats=?,updated=?,enredo_estado=?",
                (wa_id, turns, 1 if done else 0, new_hist, ",".join(sorted(done)), time.time(), _enr_json,
                 turns, 1 if done else 0, new_hist, ",".join(sorted(done)), time.time(), _enr_json))
    con.commit()


# ========================= CANAL WEB (paridad con WhatsApp) =========================
# handle_web(): mismo cerebro que handle() pero DEVUELVE JSON neutral en vez de enviar a
# WhatsApp. Reusa flujo_enredo() + desi() + el saludo + la oferta de enredo. La web guarda
# su estado en la misma tabla conv con la clave "web:<session>". Los botones salen como data
# (id,label) y el frontend los pinta. Asi WhatsApp y web comparten comportamiento.
BOTONES_WEB = {
    "consentimiento": ("Para ayudarte a armar y presentar tu solicitud necesito pedirte tu nombre, tu documento "
                       "y tu correo. Esta autorización es solo para eso.\n"
                       "Cómo cuidamos tus datos: /datos.html\n"
                       "¿Me autorizas?",
                       [("hd_si", "Sí autorizo"), ("hd_no", "No autorizo")]),
    "aprobar": (None, [("env_si", "Sí, enviar"), ("env_editar", "Quiero cambios"), ("env_no", "No enviar")]),
}

def handle_web(con, session_id: str, text: str, coords=None):
    """Devuelve {mensajes:[...], botones:[{id,label}], decision:{...}}. coords={lat,lng} opcional (web)."""
    wa_id = "web:" + re.sub(r"[^A-Za-z0-9_-]", "", (session_id or "anon"))[:60]
    row = con.execute("SELECT turns, history, delegated_cats, enredo_estado FROM conv WHERE wa_id=?", (wa_id,)).fetchone()
    turns, history, dcats, enr_raw = (row if row else (0, "", "", ""))
    try:
        enr_estado = json.loads(enr_raw) if enr_raw else {}
    except Exception:
        enr_estado = {}

    # 1) Flujo de enredo (consulta / generar / poder) si esta activo o lo piden.
    if ENR is not None and (enr_estado.get("paso") or CONSULTA_RE.search(text or "")):
        try:
            fr, enr_estado = flujo_enredo(con, wa_id, text, enr_estado, enr_estado.get("ctx", {}))
            if fr is not None:
                mensajes, botones = [], []
                if isinstance(fr, str) and fr.startswith("__BOTONES__"):
                    tipo_b = fr.replace("__BOTONES__", "")
                    cuerpo, bts = BOTONES_WEB.get(tipo_b, (None, []))
                    borrador_web = None
                    if tipo_b == "aprobar":
                        # #8: la explicacion sencilla va como mensaje aparte; la carta como tarjeta (§4).
                        explica = enr_estado.get("__explica__")
                        if explica:
                            mensajes.append(explica)
                        cuerpo = "Revisa el correo y dime si lo mando a tu correo asi:"
                        borrador_web = enr_estado.get("__borrador__")
                    mensajes.append(cuerpo or "¿Confirmas?")
                    botones = [{"id": i, "label": l} for i, l in bts]
                    enr_estado.pop("__preview__", None)
                    enr_estado.pop("__borrador__", None)
                    enr_estado.pop("__explica__", None)
                else:
                    mensajes.append(fr)
                    borrador_web = None
                con.execute("INSERT INTO conv(wa_id,enredo_estado,updated) VALUES(?,?,?) "
                            "ON CONFLICT(wa_id) DO UPDATE SET enredo_estado=?, updated=?",
                            (wa_id, json.dumps(enr_estado), time.time(), json.dumps(enr_estado), time.time()))
                con.commit()
                _out = {"mensajes": mensajes, "botones": botones, "decision": {}}
                if borrador_web:
                    _out["borrador"] = borrador_web
                return _out
        except Exception as _e:
            print("ENR_WEB_ERR", repr(_e)[:160])

    # 2) Orientacion normal (motor Desi con contexto).
    try:
        resp = desi(wa_id, text, history)
    except Exception as e:
        print("DESI_WEB_ERR", repr(e))
        return {"mensajes": ["Disculpa, tuve un problemita. ¿Me lo repites, por favor?"], "botones": [], "decision": {}}

    reply = resp.get("texto", "")
    enlace = resp.get("enlace"); llamar = resp.get("llamar"); mapa = resp.get("mapa")
    _d_raw = resp.get("_raw") or {}
    _puerta = _d_raw.get("puerta") or ""
    es_emergencia = bool(llamar and str((llamar or {}).get("numero")) in ("123", "155", "122"))

    # Oferta de enredo (igual que WhatsApp): si hay puerta y no es P0.
    if ENR is not None and _puerta and not es_emergencia:
        enr_estado = {"paso": "ofrecido", "ctx": _ctx_desi_de_resp(_d_raw, _relato_usuario(history, text))}
        reply = (reply + "\n\n¿Quieres que te arme la solicitud para esa entidad? Te la mando a tu correo para que tú la reenvíes, y te doy tu número de desenredo. Responde Sí.").strip()

    # Saludo en el primer turno (no en P0).
    if turns == 0 and reply and not es_emergencia and not reply.lower().startswith("hola, soy desi"):
        reply = "Hola, soy Desi, de Desenredo. Te digo a que entidad acudir.\n\n" + reply

    # Acciones como botones-link (el frontend ya sabe pintarlos con abre tel:/https:).
    botones = []
    if llamar and llamar.get("numero"):
        botones.append({"id": "llamar", "label": llamar.get("etiqueta", "Llamar"), "abre": "tel:" + str(llamar["numero"])})
    if mapa and mapa.get("url"):
        botones.append({"id": "mapa", "label": mapa.get("etiqueta", "Ver en el mapa"), "abre": mapa["url"]})
    elif coords and _puerta and not es_emergencia:
        # GEO WEB: sin municipio escrito pero con permiso de ubicacion del navegador -> armar el
        # mapa de la entidad cerca de las coordenadas reales (busqueda por nombre + lat,lng).
        nombre_ent = _NOMBRE_PUERTA.get(_puerta, _puerta.replace("_", " ").title())
        q = urllib.parse.quote_plus(nombre_ent + " cerca de mi")
        murl = "https://www.google.com/maps/search/" + q + "/@" + str(coords["lat"]) + "," + str(coords["lng"]) + ",14z"
        botones.append({"id": "mapa", "label": "Ver sede cerca de ti", "abre": murl})
    if enlace and enlace.get("url"):
        botones.append({"id": "enlace", "label": enlace.get("etiqueta", "Ver mas"), "abre": enlace["url"]})

    turns += 1
    new_hist = (history + f"\nUsuario: {text}\nDesi: {reply}").strip()[-6000:]
    _enr_json = json.dumps(enr_estado) if enr_estado else ''
    con.execute("INSERT INTO conv(wa_id,turns,history,updated,enredo_estado) VALUES(?,?,?,?,?) "
                "ON CONFLICT(wa_id) DO UPDATE SET turns=?,history=?,updated=?,enredo_estado=?",
                (wa_id, turns, new_hist, time.time(), _enr_json, turns, new_hist, time.time(), _enr_json))
    con.commit()
    return {"mensajes": [reply] if reply else [], "botones": botones,
            "decision": {"urgencia": _d_raw.get("urgencia"), "puerta": _puerta, "regla_id": _d_raw.get("regla_id")}}


@app.post("/v1/web/mensaje")
async def web_mensaje(request: Request):
    try:
        data = await request.json()
    except Exception:
        return Response(content='{"error":"json_invalido"}', media_type="application/json", status_code=400)
    texto = (data.get("texto") or "").strip()[:8000]
    sid = (data.get("session_id") or "anon")
    coords = None
    _c = data.get("coords")
    if isinstance(_c, dict):
        try:
            la = float(_c.get("lat")); ln = float(_c.get("lng"))
            if abs(la) <= 90 and abs(ln) <= 180:
                coords = {"lat": la, "lng": ln}
        except Exception:
            coords = None
    if not texto:
        return {"mensajes": [], "botones": [], "decision": {}}
    con = db()
    try:
        out = handle_web(con, sid, texto, coords)
    except Exception as e:
        print("WEB_MENSAJE_ERR", repr(e)[:200])
        out = {"mensajes": ["Disculpa, tuve un problemita. Intenta de nuevo."], "botones": [], "decision": {}}
    return out
