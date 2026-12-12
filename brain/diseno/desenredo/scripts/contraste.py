#!/usr/bin/env python3
"""Verifica los ratios de contraste WCAG 2.1 de los pares de color de Desenredo.

Sin dependencias externas. Uso:
    python3 contraste.py
Imprime cada par con su ratio y si cumple el umbral que le corresponde
(4.5:1 texto normal, 3:1 texto grande / componentes de UI y bordes de estado).
Sale con código != 0 si algún par FALLA su umbral, para usarlo en QA.

Los valores deben coincidir con tokens/tokens.css. Si cambias un color,
re-corre este script y actualiza accesibilidad.md con el nuevo ratio.
"""
import sys


def _lin(c: float) -> float:
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def luminancia(hexc: str) -> float:
    h = hexc.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)


def ratio(fg: str, bg: str) -> float:
    a, b = luminancia(fg), luminancia(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


# (nombre, texto, fondo, umbral, uso)
PARES = [
    ("tinta / marfil",              "#14283A", "#F8F7F2", 4.5, "texto cuerpo"),
    ("tinta / blanco",              "#14283A", "#FFFFFF", 4.5, "texto en tarjeta"),
    ("texto-sutil / marfil",        "#55524A", "#F8F7F2", 4.5, "metadatos"),
    ("texto-sutil / blanco",        "#55524A", "#FFFFFF", 4.5, "metadatos"),
    ("blanco / petroleo",           "#FFFFFF", "#006B63", 4.5, "CTA primaria"),
    ("blanco / accion-hover",       "#FFFFFF", "#00544E", 4.5, "CTA hover"),
    ("blanco / peligro",            "#FFFFFF", "#B3261E", 4.5, "CTA emergencia"),
    ("peligro-texto / peligro-suave","#8C1D18","#FCECEA", 4.5, "alerta peligro"),
    ("peligro-texto / marfil",      "#8C1D18", "#F8F7F2", 4.5, "texto peligro"),
    ("advertencia / adv-suave",     "#8A5A00", "#FFF4D6", 4.5, "alerta advertencia"),
    ("advertencia / marfil",        "#8A5A00", "#F8F7F2", 4.5, "texto advertencia"),
    ("exito / exito-suave",         "#1E6B4F", "#E6F4EC", 4.5, "texto verificado"),
    ("exito / blanco",              "#1E6B4F", "#FFFFFF", 4.5, "texto verificado"),
    ("info / info-suave",           "#0B5AA2", "#E7F0FA", 4.5, "texto info"),
    ("info / blanco",               "#0B5AA2", "#FFFFFF", 4.5, "texto info"),
    ("petroleo / marfil",           "#006B63", "#F8F7F2", 4.5, "enlaces"),
    ("petroleo / blanco",           "#006B63", "#FFFFFF", 4.5, "enlaces"),
    ("blanco / tinta",              "#FFFFFF", "#14283A", 4.5, "texto en barra"),
    ("borde-fuerte / blanco",       "#9A9484", "#FFFFFF", 3.0, "borde de control (UI)"),
    ("foco petroleo / marfil",      "#006B63", "#F8F7F2", 3.0, "anillo de foco (UI)"),
]


def main() -> int:
    fallos = 0
    print(f"{'par':34s} {'ratio':>8s}  {'umbral':>6s}  estado  uso")
    print("-" * 84)
    for nombre, fg, bg, umbral, uso in PARES:
        r = ratio(fg, bg)
        ok = r >= umbral
        if not ok:
            fallos += 1
        estado = "OK  " if ok else "FALLA"
        print(f"{nombre:34s} {r:7.2f}:1  {umbral:5.1f}  {estado:6s}  {uso}")
    print("-" * 84)
    if fallos:
        print(f"RESULTADO: {fallos} par(es) por debajo de su umbral.")
        return 1
    print("RESULTADO: todos los pares cumplen su umbral WCAG 2.1 AA.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
