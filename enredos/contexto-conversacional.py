# contexto-conversacional.py — Fix de perdida de contexto (2026-12-13)
#
# El motor Desi es STATELESS: su contrato de entrada solo recibe {texto, ubicacion_municipal,
# session_id}, sin historial. Por eso, cuando el usuario mandaba el municipio en un mensaje
# aparte ("Estoy en Bosa"), el motor perdia el caso anterior y respondia "no tengo certeza".
#
# Solucion en el CABLE (jurismil): antes de llamar al motor, se consolida el RELATO del usuario
# (todos sus mensajes previos del history + el actual) y se detecta el municipio con lista cerrada.
# Asi el motor recibe el caso completo + la ubicacion, y mantiene el contexto.
#
# Estas funciones viven en jurismil/app.py (desi() las usa). Se extraen aqui para revision.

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
    payload = {"texto": relato, "ubicacion_municipal": ubic,
