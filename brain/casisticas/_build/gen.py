#!/usr/bin/env python3
# Genera el banco canónico de casos «¿A qué puerta toco?» desde datos.tsv + fuentes.json.
# Valida: 60 IDs únicos y consecutivos CASO-001..060, fuente por caso, referencias conocidas.
import json, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)  # brain/casisticas/

PRIORIDAD_DEMO = {1, 2, 10, 14, 18, 23, 33, 39, 42, 48, 53, 54}
CAMPOS = ["id", "tema", "pregunta", "accion", "ruta", "no_hacer", "referencias"]

with open(os.path.join(HERE, "fuentes.json"), encoding="utf-8") as f:
    fuentes = json.load(f)

casos = []
with open(os.path.join(HERE, "datos.tsv"), encoding="utf-8") as f:
    for ln, line in enumerate(f, 1):
        line = line.rstrip("\n")
        if not line.strip():
            continue
        parts = line.split("\t")
        if len(parts) != 7:
            sys.exit(f"ERROR fila {ln}: se esperaban 7 columnas, hay {len(parts)}: {parts[:2]}")
        num, tema, preg, accion, ruta, no_hacer, refs = parts
        casos.append({
            "num": int(num),
            "id": f"CASO-{int(num):03d}",
            "tema": tema.strip(),
            "pregunta": preg.strip(),
            "accion": accion.strip(),
            "ruta": ruta.strip(),
            "no_hacer": no_hacer.strip(),
            "referencias": [r.strip() for r in refs.split(",") if r.strip()],
        })

# --- VALIDACIÓN ---
errores = []
nums = [c["num"] for c in casos]
if len(casos) != 60:
    errores.append(f"total de casos = {len(casos)}, se esperaban 60")
if sorted(nums) != list(range(1, 61)):
    errores.append(f"IDs no son 1..60 consecutivos y únicos: {sorted(nums)}")
if len(set(nums)) != len(nums):
    dup = [n for n in set(nums) if nums.count(n) > 1]
    errores.append(f"IDs duplicados: {dup}")
for c in casos:
    if not c["referencias"]:
        errores.append(f"{c['id']} sin fuente (referencias vacías)")
    for r in c["referencias"]:
        if r not in fuentes:
            errores.append(f"{c['id']} referencia desconocida: {r}")
    for campo in ("tema", "pregunta", "accion", "ruta", "no_hacer"):
        if not c[campo]:
            errores.append(f"{c['id']} campo vacío: {campo}")

if errores:
    print("VALIDACIÓN FALLIDA:")
    for e in errores:
        print("  -", e)
    sys.exit(1)

# --- SALIDAS ---
# 1) JSONL
with open(os.path.join(OUT, "casos.jsonl"), "w", encoding="utf-8") as f:
    for c in casos:
        rec = {
            "id": c["id"],
            "tema": c["tema"],
            "pregunta": c["pregunta"],
            "accion": c["accion"],
            "ruta": c["ruta"],
            "no_hacer": c["no_hacer"],
            "referencias": c["referencias"],
            "fuentes": [{"codigo": r, "titulo": fuentes[r][0], "url": fuentes[r][1]} for r in c["referencias"]],
            "prioridad_demo": c["num"] in PRIORIDAD_DEMO,
        }
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")

# 2) Markdown: tabla canónica id|tema|pregunta|accion|ruta|no_hacer|referencias
def esc(s):
    return s.replace("|", "\\|")

md = []
md.append("# casos.md — banco canónico de casos sintéticos\n")
md.append("> Matriz final (Berlín, 2026-12-12). **60 casos sintéticos** para el ruteador de «¿A qué puerta toco?».\n"
          "> Formato: `id | tema | pregunta | accion | ruta | no_hacer | referencias`. IDs **CASO-001..060** únicos y consecutivos.\n"
          "> Son casos sintéticos: **no son ranking ni asesoría jurídica**. DANE y datos distritales contextualizan demanda; las FAQ oficiales indican patrones.\n"
          "> Fuentes por código: ver [`00-fuentes-y-demanda.md`](00-fuentes-y-demanda.md). Versión legible por máquina: [`casos.jsonl`](casos.jsonl).\n")
md.append(f"**Prioridad demo:** {', '.join('CASO-%03d' % n for n in sorted(PRIORIDAD_DEMO))}.\n")
md.append("| id | tema | pregunta | acción | ruta | no_hacer | referencias |")
md.append("|---|---|---|---|---|---|---|")
for c in casos:
    estrella = " ⭐" if c["num"] in PRIORIDAD_DEMO else ""
    md.append("| {id}{st} | {tema} | {preg} | {acc} | {ruta} | {nh} | {refs} |".format(
        id=c["id"], st=estrella, tema=esc(c["tema"]), preg=esc(c["pregunta"]),
        acc=esc(c["accion"]), ruta=esc(c["ruta"]), nh=esc(c["no_hacer"]),
        refs=esc(", ".join(c["referencias"])),
    ))
md.append("\n⭐ = caso priorizado para la demo.\n")
with open(os.path.join(OUT, "casos.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(md) + "\n")

# Resumen por tema para el reporte
from collections import Counter
temas = Counter(c["tema"] for c in casos)
print("VALIDACIÓN OK")
print(f"total={len(casos)}  ids=CASO-001..CASO-{casos[-1]['num']:03d}  únicos_consecutivos=SI")
print("fuente_por_caso=SI  referencias_todas_conocidas=SI")
print("reparto_por_tema=" + ", ".join(f"{t}:{n}" for t, n in sorted(temas.items())))
print(f"prioridad_demo={len(PRIORIDAD_DEMO)} casos")
