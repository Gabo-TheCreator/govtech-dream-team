#!/usr/bin/env python3
"""Arma la galería del sistema de diseño en un solo archivo, sin conexión.

Mete tokens.css (del repositorio del equipo) y componentes.css (de esta carpeta)
dentro de sistema-de-diseno.src.html y escribe sistema-de-diseno.html.
Así la galería y la hoja de estilos que usa ingeniería nunca se desalinean.

Uso:  python3 construir.py [ruta/a/tokens.css]
"""
import sys
from pathlib import Path

aqui = Path(__file__).resolve().parent
candidatos = [Path(sys.argv[1])] if len(sys.argv) > 1 else [
    aqui / 'tokens.css',
    Path.home() / 'Documents/Projects/govtech-dream-team/brain/diseno/sistema/tokens.css',
]
tokens = next((p for p in candidatos if p.exists()), None)
if tokens is None:
    sys.exit('No encuentro tokens.css. Pásalo como argumento: python3 construir.py ruta/a/tokens.css')

fuente = (aqui / 'sistema-de-diseno.src.html').read_text(encoding='utf-8')
for marca in ('/*@@TOKENS@@*/', '/*@@COMPONENTES@@*/'):
    if fuente.count(marca) != 1:
        sys.exit('La galería debe tener exactamente una vez el marcador ' + marca)

salida = fuente.replace('/*@@TOKENS@@*/', tokens.read_text(encoding='utf-8'))
salida = salida.replace('/*@@COMPONENTES@@*/', (aqui / 'componentes.css').read_text(encoding='utf-8'))
(aqui / 'sistema-de-diseno.html').write_text(salida, encoding='utf-8')
print('listo: sistema-de-diseno.html (%d caracteres), con tokens de %s' % (len(salida), tokens))
