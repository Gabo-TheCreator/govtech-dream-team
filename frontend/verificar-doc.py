#!/usr/bin/env python3
"""Comprueba SISTEMA-DE-DISENO.md (y README.md) contra las fuentes.

Qué revisa:
  1. Clases: toda clase dz- que nombra el documento existe en componentes.css,
     y qué clases de componentes.css no aparecen en el documento.
  2. Variables: toda variable --dz- nombrada existe en tokens.css, componentes.css
     o la hoja de paletas, y los valores escritos en las tablas coinciden.
     También recalcula el contraste de la tabla.
  3. Contrato: los tipos de acción, los modos y los campos citados existen en
     respuesta-ui.schema.json, y no falta ningún tipo ni modo.
  4. Enlaces: los relativos apuntan a la estructura frontend/ o a archivos que
     existen en el repositorio del equipo; las anclas apuntan a un título.
  5. Que no quede ninguna mención a lo que ya no existe (las paletas opcionales).

Uso:  python3 verificar-doc.py               (busca las fuentes solo)
      python3 verificar-doc.py --actualizar  (reescribe en el documento los valores de
                                              las tablas de color, tipografía, espaciado,
                                              movimiento y contraste con los de las hojas,
                                              y después comprueba)
      python3 verificar-doc.py --repo /ruta/al/repositorio-del-equipo
Sale con 0 si no falla nada.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
args = sys.argv[1:]
REPO = Path(args[args.index('--repo') + 1]) if '--repo' in args else None

# La estructura acordada del paquete (rutas relativas a frontend/)
ESTRUCTURA = {
    'README.md', 'SISTEMA-DE-DISENO.md',
    'referencia/index.html', 'referencia/pantallas.html', 'referencia/componentes.html',
    'referencia/estilos/tokens.css', 'referencia/estilos/componentes.css',
    'referencia/estilos/paleta.css', 'referencia/estilos/app.css',
    'referencia/js/componentes.js', 'referencia/js/desi-guion.js', 'referencia/js/app.js',
}


def primero(*candidatos):
    for c in candidatos:
        if c and Path(c).exists():
            return Path(c)
    return None


def repo_del_equipo():
    if REPO:
        return REPO
    # Dentro del repositorio, frontend/ cuelga de la raíz
    if (AQUI.parent / 'brain' / 'agente' / 'desi').exists():
        return AQUI.parent
    return primero(Path.home() / 'Documents/Projects/govtech-dream-team')


REPO_EQUIPO = repo_del_equipo()
HERMANAS = AQUI.parent  # carpeta de entregables, cuando el paquete todavía no está en el repositorio
F_TOKENS = primero(AQUI / 'referencia/estilos/tokens.css',
                   REPO_EQUIPO and REPO_EQUIPO / 'brain/diseno/sistema/tokens.css')
F_COMP = primero(AQUI / 'referencia/estilos/componentes.css',
                 HERMANAS / '2026-12-13-hackaton-govtech-sistema-de-diseno/componentes.css',
                 REPO_EQUIPO and REPO_EQUIPO / 'brain/diseno/sistema/componentes.css')
F_PALETA = primero(AQUI / 'referencia/estilos/paleta.css',
                   HERMANAS / '2026-12-13-hackaton-govtech-opciones-de-color/paletas.css',
                   REPO_EQUIPO and REPO_EQUIPO / 'brain/diseno/color/paletas.css')
F_GALERIA = primero(AQUI / 'referencia/componentes.html',
                    HERMANAS / '2026-12-13-hackaton-govtech-sistema-de-diseno/sistema-de-diseno.src.html')
F_CONTRATO = REPO_EQUIPO and primero(REPO_EQUIPO / 'brain/agente/desi/contratos/respuesta-ui.schema.json')

fallas, avisos = [], []


def falla(msg):
    fallas.append(msg)


def leer(p):
    return Path(p).read_text(encoding='utf-8')


def sin_comentarios(css):
    return re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def bloque(css, selector):
    """Variables --dz- del primer bloque cuyo selector es exactamente `selector`."""
    css = sin_comentarios(css)
    for m in re.finditer(r'([^{}]+)\{([^{}]*)\}', css):
        if m.group(1).strip() == selector:
            return dict((v.group(1), ' '.join(v.group(2).split()))
                        for v in re.finditer(r'(--dz-[a-z0-9-]+)\s*:\s*([^;]+);', m.group(2)))
    return None


def norm(v):
    return ' '.join(v.replace('`', '').split()).lower()


def luminancia(h):
    h = h.lstrip('#')
    canales = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in canales]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contraste(a, b):
    la, lb = luminancia(a), luminancia(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def slug(titulo):
    t = unicodedata.normalize('NFC', titulo.strip().lower())
    t = re.sub(r'[^\w\- ]', '', t)
    return t.replace(' ', '-')


# ---------------------------------------------------------------- fuentes
for nombre, f in (('tokens.css', F_TOKENS), ('componentes.css', F_COMP), ('la hoja de paletas', F_PALETA)):
    if not f:
        falla('No encuentro ' + nombre)
if fallas:
    print('\n'.join(fallas))
    sys.exit(2)

tok, comp, pal = leer(F_TOKENS), leer(F_COMP), leer(F_PALETA)
BASE = dict(bloque(tok, ':root') or {})
BASE.update(bloque(comp, ':root') or {})
NOCHE_BASE = bloque(comp, ':root[data-theme="dark"]') or {}
# En la referencia la paleta escogida se aplica en .dz-app; en la hoja de opciones, en .paleta-mixta.
MIX = bloque(pal, '.paleta-mixta') or bloque(pal, '.dz-app')
MIXN = bloque(pal, ':root[data-theme="dark"] .paleta-mixta') or bloque(pal, ':root[data-theme="dark"] .dz-app')
TODAS_VARS = set(re.findall(r'--dz-[a-z0-9-]+', sin_comentarios(tok) + sin_comentarios(comp) + sin_comentarios(pal)))
css_limpio = re.sub(r'url\([^)]*\)', '', sin_comentarios(comp))
CLASES = set(re.findall(r'\.(dz-[a-z0-9]+(?:(?:--|__|-)[a-z0-9]+)*)', css_limpio))
ESTADOS = set(re.findall(r'\.(es-[a-z]+)', css_limpio))
ANIMACIONES = set(re.findall(r'@keyframes\s+(dz-[a-z-]+)', css_limpio))
# Los íconos viven en dos sitios: los de la galería y los de la aplicación (que suma los suyos).
ICONOS = set()
for f_iconos in (F_GALERIA, primero(AQUI / 'referencia/index.html')):
    if f_iconos:
        ICONOS |= set(re.findall(r'<symbol id="(dz-i-[a-z]+)"', leer(f_iconos)))
COL_DIA = ('Día', 'Mixta, día')
COL_NOCHE = ('Noche', 'Mixta, noche')

docs = [AQUI / 'SISTEMA-DE-DISENO.md', AQUI / 'README.md']
docs = [d for d in docs if d.exists()]
doc = leer(AQUI / 'SISTEMA-DE-DISENO.md')

# ---------------------------------------------------------------- 1. clases
citadas = set(re.findall(r'(?<![\w-])\.(dz-[a-z0-9]+(?:(?:--|__|-)[a-z0-9]+)*)', doc))
for atributo in re.findall(r'class="([^"]+)"', doc):
    citadas.update(c for c in atributo.split() if c.startswith('dz-'))
for c in sorted(citadas - CLASES):
    falla('Clase que no existe en componentes.css: .' + c)
sin_documentar = sorted(CLASES - citadas)

estados_citados = set(re.findall(r'(?<![\w-])\.?(es-[a-z]+)', doc))
for e in sorted(estados_citados - ESTADOS):
    falla('Clase de estado que no existe en componentes.css: ' + e)

anim_citadas = set(re.findall(r'`(dz-[a-z]+(?:-[a-z]+)*)`', doc))
for a in sorted(anim_citadas - ANIMACIONES - CLASES):
    falla('Animación o clase sin punto que no existe: ' + a)

iconos_citados = set(re.findall(r'#(dz-i-[a-z]+)', doc))
if ICONOS:
    for i in sorted(iconos_citados - ICONOS):
        falla('Ícono que no existe en la galería: ' + i)
else:
    avisos.append('No encontré la galería: no comprobé los íconos.')

# ---------------------------------------------------------------- 2. variables
vars_citadas = set(re.findall(r'--dz-[a-z0-9]+(?:-[a-z0-9]+)*', doc))
for v in sorted(vars_citadas - TODAS_VARS):
    falla('Variable que no existe en ninguna hoja: ' + v)

valores_ok = 0
contrastes_ok = 0


def filas(texto):
    """Devuelve (encabezados, celdas) por cada fila de cada tabla."""
    enc = None
    for linea in texto.splitlines():
        if not linea.startswith('|'):
            enc = None
            continue
        celdas = [c.strip() for c in linea.strip().strip('|').split('|')]
        if enc is None:
            enc = celdas
            continue
        if all(re.fullmatch(r':?-+:?', c) for c in celdas):
            continue
        yield enc, celdas


DIA = dict(BASE)
NOCHE = dict(BASE)
NOCHE.update(NOCHE_BASE)
if MIX:
    DIA.update(MIX)
    NOCHE.update(MIX)
if MIXN:
    NOCHE.update(MIXN)
if not MIX or not MIXN:
    avisos.append('La hoja de paletas no trae el día y la noche: no comprobé esas columnas.')


def esperado_de(var, titulo):
    """El valor que debe decir una celda, según su columna. None si esa columna no se comprueba."""
    if titulo == 'Base del equipo':
        return BASE.get(var, '(no existe)')
    if titulo in COL_DIA and MIX:
        return MIX.get(var, '')
    if titulo in COL_NOCHE and MIXN:
        return MIXN.get(var, '')
    if titulo == 'Valor':
        return BASE.get(var, '')
    return None


def como_numero(v):
    return ('%.2f' % v).replace('.', ',')


def actualizar(texto):
    """Reescribe los valores de las tablas con los de las hojas. Devuelve (texto, celdas cambiadas)."""
    salida, enc, cambiadas = [], None, 0
    for linea in texto.splitlines():
        if not linea.startswith('|'):
            enc = None
            salida.append(linea)
            continue
        celdas = [c.strip() for c in linea.strip().strip('|').split('|')]
        if enc is None:
            enc = celdas
            salida.append(linea)
            continue
        if all(re.fullmatch(r':?-+:?', c) for c in celdas):
            salida.append(linea)
            continue
        nuevas = list(celdas)
        if enc[:3] == ['Par', 'Texto', 'Fondo'] and MIX and MIXN:
            a, b = celdas[1].strip('`'), celdas[2].strip('`')
            for col, juego in ((3, DIA), (4, NOCHE)):
                if a in juego and b in juego:
                    nuevas[col] = como_numero(contraste(juego[a], juego[b]))
        else:
            for i, celda in enumerate(celdas):
                m = re.fullmatch(r'`(--dz-[a-z0-9-]+)`', celda)
                if not m:
                    continue
                for j in range(i + 1, len(celdas)):
                    if re.fullmatch(r'`--dz-[a-z0-9-]+`', celdas[j]):
                        break
                    esp = esperado_de(m.group(1), enc[j] if j < len(enc) else '')
                    if esp:
                        nuevas[j] = esp if esp == '(no existe)' else '`' + esp + '`'
        if nuevas != celdas:
            cambiadas += sum(1 for x, y in zip(nuevas, celdas) if x != y)
            salida.append('| ' + ' | '.join(nuevas) + ' |')
        else:
            salida.append(linea)
    return '\n'.join(salida) + ('\n' if texto.endswith('\n') else ''), cambiadas


if '--actualizar' in args:
    nuevo, n_cambios = actualizar(doc)
    if n_cambios:
        (AQUI / 'SISTEMA-DE-DISENO.md').write_text(nuevo, encoding='utf-8')
        doc = nuevo
    print('Actualicé %d celdas de SISTEMA-DE-DISENO.md con los valores de las hojas.' % n_cambios)

for enc, celdas in filas(doc):
    # tabla de contraste
    if enc[:3] == ['Par', 'Texto', 'Fondo'] and MIX and MIXN:
        a, b = celdas[1].strip('`'), celdas[2].strip('`')
        for col, juego in ((3, DIA), (4, NOCHE)):
            escrito = float(celdas[col].replace(',', '.'))
            real = contraste(juego[a], juego[b])
            if abs(escrito - real) > 0.006:
                falla('Contraste de «%s» (%s): el documento dice %s y da %.2f' % (celdas[0], enc[col], celdas[col], real))
            elif real < float(celdas[5].replace(',', '.')):
                falla('Contraste de «%s» (%s) no alcanza: %.2f' % (celdas[0], enc[col], real))
            else:
                contrastes_ok += 1
        continue
    for i, celda in enumerate(celdas):
        m = re.fullmatch(r'`(--dz-[a-z0-9-]+)`', celda)
        if not m:
            continue
        var = m.group(1)
        for j in range(i + 1, len(celdas)):
            titulo = enc[j] if j < len(enc) else ''
            if re.fullmatch(r'`--dz-[a-z0-9-]+`', celdas[j]):
                break  # empieza otro par variable/valor en la misma fila
            esperado = esperado_de(var, titulo)
            if esperado is None:
                continue
            if esperado == '':
                falla('No encuentro el valor de %s para la columna «%s»' % (var, titulo))
            elif norm(celdas[j]) != norm(esperado):
                falla('%s, columna «%s»: el documento dice %s y la hoja dice %s' % (var, titulo, celdas[j], esperado))
            else:
                valores_ok += 1

# tabla de íconos: cada nombre existe en la galería y no falta ninguno
if ICONOS:
    en_tabla = set()
    for enc, celdas in filas(doc):
        if enc[0] == 'Ícono':
            en_tabla.update('dz-i-' + n for n in re.findall(r'`([a-z]+)`', celdas[0]))
    for i in sorted(en_tabla - ICONOS):
        falla('Ícono de la tabla que no existe en la galería ni en la aplicación: ' + i)
    for i in sorted(ICONOS - en_tabla):
        falla('Ícono de la galería o de la aplicación que falta en la tabla: ' + i)
    iconos_citados |= en_tabla

# valores sueltos en el texto: `--dz-x` (`valor`)
for var, valor in re.findall(r'`(--dz-[a-z0-9-]+)` \(`([^`]+)`\)', doc):
    reales = {norm(d[var]) for d in (BASE, MIX or {}, MIXN or {}) if var in d}
    if norm(valor) not in reales:
        falla('%s: el documento dice %s y las hojas dicen %s' % (var, valor, ', '.join(sorted(reales)) or 'nada'))
    else:
        valores_ok += 1

# ---------------------------------------------------------------- 3. contrato
tipos_ok = modos_ok = campos_ok = 0
if F_CONTRATO:
    esquema = json.loads(leer(F_CONTRATO))
    accion = esquema['$defs']['accion']['properties']
    TIPOS = set(accion['tipo']['enum'])
    MODOS = set(accion['canal']['properties']['modo_accion']['enum'])
    texto_esquema = leer(F_CONTRATO)
    vistos_t, vistos_m = set(), set()
    for enc, celdas in filas(doc):
        m = re.fullmatch(r'`([a-z_]+)`', celdas[0])
        if enc[0] == 'Tipo de acción' and m:
            vistos_t.add(m.group(1))
        if enc[0] == 'Modo' and m:
            vistos_m.add(m.group(1))
        if enc[0] == 'Campo' and enc[-1] == 'Dónde se pinta':
            for campo in re.findall(r'`([a-z_.]+)`', celdas[0]):
                for parte in campo.split('.'):
                    if '"%s"' % parte not in texto_esquema:
                        falla('Campo que no existe en el contrato: ' + campo)
                    else:
                        campos_ok += 1
    for t in sorted(vistos_t - TIPOS):
        falla('Tipo de acción que no existe en el contrato: ' + t)
    for t in sorted(TIPOS - vistos_t):
        falla('Tipo de acción del contrato que el documento no menciona: ' + t)
    for t in sorted(vistos_m - MODOS):
        falla('Modo que no existe en el contrato: ' + t)
    for t in sorted(MODOS - vistos_m):
        falla('Modo del contrato que el documento no menciona: ' + t)
    tipos_ok, modos_ok = len(vistos_t & TIPOS), len(vistos_m & MODOS)
else:
    avisos.append('No encontré respuesta-ui.schema.json: no comprobé el contrato (pasa --repo).')

# ---------------------------------------------------------------- 4. enlaces
enlaces_ok = 0
for d in docs:
    texto = leer(d)
    titulos = {slug(t) for t in re.findall(r'^#{1,6}\s+(.*)$', texto, flags=re.M)}
    for destino in re.findall(r'\]\(([^)\s]+)\)', texto):
        if destino.startswith(('http://', 'https://', 'mailto:')):
            continue
        ruta, _, ancla = destino.partition('#')
        if not ruta:
            if ancla not in titulos:
                falla('%s: ancla sin título: #%s' % (d.name, ancla))
            else:
                enlaces_ok += 1
            continue
        if ruta.startswith('../'):
            if not REPO_EQUIPO:
                avisos.append('%s: no comprobé %s (pasa --repo).' % (d.name, ruta))
            elif not (REPO_EQUIPO / ruta[3:]).exists():
                falla('%s: el enlace sale del paquete y no existe en el repositorio: %s' % (d.name, ruta))
            else:
                enlaces_ok += 1
        elif ruta not in ESTRUCTURA:
            falla('%s: enlace fuera de la estructura frontend/: %s' % (d.name, ruta))
        else:
            enlaces_ok += 1

# ---------------------------------------------------------------- 5. lo que ya no existe
YA_NO_EXISTE = ('paletas-opcionales', '?paleta=', 'paleta=oficial', 'paleta=bandera', 'paleta-mixta')
for d in docs:
    texto = leer(d)
    for viejo in YA_NO_EXISTE:
        if viejo in texto:
            falla('%s menciona algo que ya no existe: %s' % (d.name, viejo))

# ---------------------------------------------------------------- informe
print('Fuentes: tokens %s · componentes %s · paletas %s' % (F_TOKENS.name, F_COMP.name, F_PALETA.name))
print('1. Clases: %d citadas, todas existen. En componentes.css hay %d; sin nombrar en el documento: %d%s'
      % (len(citadas), len(CLASES), len(sin_documentar), (' (' + ', '.join('.' + c for c in sin_documentar) + ')') if sin_documentar else ''))
print('   Estados es-: %d citados de %d. Animaciones: %d citadas de %d. Íconos: %d citados de %d.'
      % (len(estados_citados & ESTADOS), len(ESTADOS), len(anim_citadas & ANIMACIONES), len(ANIMACIONES), len(iconos_citados & ICONOS), len(ICONOS)))
print('2. Variables: %d citadas de %d que existen. Valores comprobados: %d. Contrastes recalculados: %d.'
      % (len(vars_citadas & TODAS_VARS), len(TODAS_VARS), valores_ok, contrastes_ok))
print('3. Contrato: %d tipos de acción, %d modos y %d campos comprobados.' % (tipos_ok, modos_ok, campos_ok))
print('4. Enlaces: %d comprobados en %s.' % (enlaces_ok, ' y '.join(d.name for d in docs)))
for a in avisos:
    print('AVISO: ' + a)
if fallas:
    print('\nFALLAS (%d):' % len(fallas))
    for f in fallas:
        print(' - ' + f)
    sys.exit(1)
print('\nTodo coincide con las fuentes.')
