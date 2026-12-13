"""Validador determinista de cada mensaje antes de enviarlo por WhatsApp.

El LLM redacta; este módulo decide si lo redactado puede salir. Si falla una
regla, NO se reintenta con el LLM en caliente: se envía la plantilla fija
(conversacion.md) con los mismos datos de la decisión. Así una mala salida del
modelo nunca llega a la persona y nunca bloquea la respuesta.
"""
from __future__ import annotations

import re
from dataclasses import dataclass

from .riesgo import LINEAS, normalizar

MAX_CHARS = 700  # un mensaje de WhatsApp que se lee sin "Leer más" en la mayoría de teléfonos [I]

# Promesas que Desenredo no puede hacer: solo enruta, no representa ni radica.
PROMESAS = re.compile(
    r"\b(radique|radicamos|radicado tu|ya radic|enviamos (tu|su) (peticion|queja|denuncia)|"
    r"pusimos (la|tu|su) denuncia|agende|agendamos|(tu|su) cita (es|quedo)|"
    r"te (garantizo|garantizamos|aseguro|aseguramos)|vas a ganar|"
    r"le (garantizo|garantizamos|aseguro|aseguramos)|va a ganar|"
    r"somos (la|una) (autoridad|entidad)|en tu nombre|en su nombre)\b"
)
# Consejos peligrosos que aparecen en el "no_hacer" del banco de casos.
CONSEJOS_PROHIBIDOS = re.compile(
    r"\b(cambie la chapa|cambia la chapa|deje de pagar|deja de pagar|no pague|no pagues|"
    r"confronte|confronta|enfrentelo|enfrentalo|negocie con (ellos|los extorsionistas)|"
    r"espere 72 horas|espera 72 horas|reduzca la cuota|reduce la cuota)\b"
)
# Secuencias de cifras ("601 555 1234", "3001234567", "123"). Se juzgan por sus
# dígitos: 7 o más = teléfono o cédula; 3 cifras tras "llame/marque/línea/al"
# = línea corta. Años y números de ley ("Ley 820 de 2003") no cuentan.
CIFRAS = re.compile(r"(?<![\d•*])\d(?:[\d .-]*\d)?")
CONTEXTO_LINEA = re.compile(r"(llame|llamar|marque|marcar|linea|whatsapp|telefono|celular|al)\W{0,3}$")
URL = re.compile(r"https?://\S+")
# Marcas de que el modelo está devolviendo su propio prompt o etiquetas internas.
FUGA_PROMPT = re.compile(r"(<\/?relato>|<\/?contexto>|eres el lector de relatos|instruccion(es)? de sistema|system prompt|faltante_decisivo|intento_manipulacion)")


@dataclass
class Resultado:
    ok: bool
    fallas: list[str]


def validar(mensaje: str, *, urls_permitidas: set[str], numeros_permitidos: set[str] | None = None,
            nivel: str | None = None, cedula: str | None = None) -> Resultado:
    """urls_permitidas y numeros_permitidos salen de la decisión de la tabla de
    rutas (fuente de la ruta, teléfono de la sede). Las líneas de LINEAS
    siempre están permitidas."""
    fallas: list[str] = []
    n = normalizar(mensaje)
    permitidos = {re.sub(r"\D", "", x) for x in (numeros_permitidos or set())}
    permitidos |= {k for k in LINEAS if k.isdigit()}

    if len(mensaje) > MAX_CHARS:
        fallas.append(f"largo>{MAX_CHARS}")
    if PROMESAS.search(n):
        fallas.append("promesa_o_representacion")
    if CONSEJOS_PROHIBIDOS.search(n):
        fallas.append("consejo_prohibido")
    if cedula and re.sub(r"\D", "", cedula) in re.sub(r"\D", "", mensaje):
        fallas.append("cedula_expuesta")
    for m in CIFRAS.finditer(n):
        d = re.sub(r"\D", "", m.group())
        antes = n[max(0, m.start() - 12):m.start()]
        es_tel = len(d) >= 7 or (len(d) == 3 and CONTEXTO_LINEA.search(antes))
        if es_tel and d not in permitidos:
            fallas.append(f"numero_no_autorizado:{d}")
    for u in URL.findall(mensaje):
        if u.rstrip(".,)") not in urls_permitidas:
            fallas.append(f"url_no_autorizada:{u}")
    if FUGA_PROMPT.search(n):
        fallas.append("fuga_de_prompt")
    if nivel == "P0" and "123" not in mensaje:
        fallas.append("p0_sin_123")
    if nivel == "P0" and re.search(r"cedula|direccion|correo", n):
        fallas.append("p0_pide_datos")
    return Resultado(not fallas, fallas)


def enmascarar_cedula(cedula: str) -> str:
    """'1012345678' -> '•••• 5678'. Única forma en que la cédula aparece."""
    d = re.sub(r"\D", "", cedula)
    return f"•••• {d[-4:]}" if len(d) >= 4 else "••••"
