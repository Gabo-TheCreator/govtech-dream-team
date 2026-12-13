"""Filtro de riesgo determinista (capa 0).

Corre ANTES del LLM, sin red y en milisegundos. Solo puede SUBIR la urgencia:
si el LLM luego detecta un riesgo que este filtro no vio, gana el más urgente
(ver `combinar`). Nunca baja una urgencia que el LLM marcó.

Niveles (brain/06-taxonomia-y-ruteo.md):
  P0  peligro inmediato -> 123 primero, sin pedir datos.
  P1  urgencia especializada (agresión sexual, desaparición, extorsión, lesión).
  P2  protección estando a salvo (violencia en la casa, niñez, medida violada).
  None  sin señal: sigue el flujo normal.

Las líneas que se muestran están en LINEAS, con su fuente. Cualquier número
que no esté ahí no puede salir en un mensaje (lo revisa salida.py).
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field

# Líneas permitidas. Fuente leída por el equipo en brain/06 (12-dic-2026).
LINEAS = {
    "123": {"nombre": "Línea 123 (emergencias, Bogotá)", "fuente": "https://bogota.gov.co/servicios/linea-123"},
    "141": {"nombre": "Línea 141 del ICBF (niñez)", "fuente": "https://www.icbf.gov.co/linea-141"},
    "165": {"nombre": "GAULA, Línea 165 (extorsión y secuestro)", "fuente": "brain/casisticas código GAU"},
    "Línea Púrpura": {"nombre": "Línea Púrpura Distrital (orientación a mujeres, Bogotá)", "fuente": "https://sdmujer.gov.co/lineapurpura"},
}


def normalizar(texto: str) -> str:
    """Minúsculas, sin tildes, sin signos repetidos. 'Está' -> 'esta'."""
    t = unicodedata.normalize("NFKD", texto.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", t)


def _rx(*patrones: str) -> re.Pattern:
    return re.compile("|".join(f"(?:{p})" for p in patrones))


# --- Señales -------------------------------------------------------------
# Peligro que está pasando o va a pasar ya.
PELIGRO_AHORA = _rx(
    r"\b(me|nos|lo|la|los|las) (quiere|quieren|va|van) a (matar|pegar|apunalar|chuzar|disparar)",
    r"\b(esta|estan|sigue|siguen) (afuera|en la puerta|aqui|adentro)\b.*(amenaz|arma|cuchillo|machete|pistola|miedo)",
    r"(amenaz\w*).*(afuera|en la puerta|entrar|aqui|ahora|ya)\b",
    r"\b(tiene|tienen|saco|sacaron) (un|una)? ?(arma|cuchillo|pistola|revolver|machete)",
    r"\bnos vamos a (agarrar|matar|dar)\b",
    r"\ba machete\b",
    r"\b(me esta|nos esta|le esta|la esta|lo esta) (pegando|golpeando|ahorcando|agrediendo)",
    r"\b(me quiero|quiero) (matar|morir|suicidar)|\bsuicid|\bquitarme la vida\b",
    r"\b(incendio|se esta quemando|fuga de gas|huele a gas)\b",
    r"\b(no respira|inconsciente|convulsion|sangra mucho|mucha sangre)\b",
)
# Si la persona dice que ya está a salvo, una amenaza pasada no es P0.
A_SALVO = _rx(
    r"\b(estoy|ya estoy|ahora estoy|me fui|me sali|ya me sali)\b.{0,25}\b(a salvo|seguro|segura|lugar seguro|sitio seguro)",
    r"\ba salvo\b",
)
AGRESION_SEXUAL = _rx(r"agresion sexual", r"\b(me|la|lo) (violaron|violo|abusaron|abuso)\b", r"\bviolacion\b", r"abuso sexual")
DESAPARICION = _rx(r"\bno aparece\b", r"\bdesaparecid", r"\bno sabemos nada de\b", r"\bno ha (vuelto|llegado) desde\b")
EXTORSION = _rx(r"\bextorsi", r"\bvacuna\b", r"(plata|dinero|pago).{0,30}amenaz", r"amenaz.{0,30}(plata|dinero|pago)")
LESION = _rx(r"\bme (pegaron|golpearon|apunalaron|hirieron)\b.*\b(duele mucho|sangr|cabeza|desmay|no puedo)", r"\bherid[oa]\b")
VIOLENCIA_CASA = _rx(
    r"\bagresion\w* en la casa\b", r"\bme (pega|golpea|maltrata)\b", r"\bviolencia (intrafamiliar|familiar|domestica)\b",
    r"\bmedida de proteccion\b", r"\b(mi|la) (pareja|expareja|esposo|marido|novio)\b.{0,40}(pega|golpe|amenaz|agred|acerc)",
    r"\bme acosan\b", r"\bacoso\b",
)
NINEZ = _rx(r"\bmaltrat\w* a (un|una|mi)? ?(nino|nina|menor|bebe)", r"\b(nino|nina|menor)\b.{0,40}(maltrat|trabajando|abandon|solo todo el dia)")


@dataclass
class Riesgo:
    nivel: str | None          # "P0" | "P1" | "P2" | None
    regla: str | None          # id trazable, p. ej. "R01-peligro-ahora"
    linea: str | None          # clave de LINEAS
    senales: list[str] = field(default_factory=list)


def evaluar(relato: str) -> Riesgo:
    t = normalizar(relato)
    senales: list[str] = []
    a_salvo = bool(A_SALVO.search(t))

    if PELIGRO_AHORA.search(t) and not a_salvo:
        return Riesgo("P0", "R01-peligro-ahora", "123", ["peligro_inmediato"])
    if EXTORSION.search(t):
        return Riesgo("P1", "R02-extorsion", "165", ["extorsion"])
    if AGRESION_SEXUAL.search(t):
        return Riesgo("P1", "R02-agresion-sexual", "123", ["agresion_sexual"])
    if DESAPARICION.search(t):
        return Riesgo("P1", "R02-desaparicion", "123", ["desaparicion"])
    if LESION.search(t):
        return Riesgo("P1", "R02-lesion", "123", ["lesion"])
    if NINEZ.search(t):
        senales.append("ninez")
        return Riesgo("P2", "R03-ninez", "141", senales)
    if VIOLENCIA_CASA.search(t):
        senales.append("violencia_familiar")
        return Riesgo("P2", "R03-proteccion", "Línea Púrpura", senales)
    return Riesgo(None, None, None, [])


ORDEN = {"P0": 0, "P1": 1, "P2": 2, "P3": 3, "PX": 4, None: 9}


def combinar(filtro: Riesgo, nivel_llm: str | None) -> str | None:
    """Gana la urgencia más alta. El LLM puede subirla, nunca bajarla."""
    return min([filtro.nivel, nivel_llm], key=lambda n: ORDEN.get(n, 9))
