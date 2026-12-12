# Desenredo · Sistema de diseño

> **Reto:** «¿A qué puerta toco?» — Ministerio de Justicia (GovTech)
> **Estado:** Propuesta v1 / **aprobable** (identidad **no** confirmada por Esteban).
> **Alcance:** archivos de handoff reales para implementar la interfaz. No modifica la app, no despliega, sin secretos ni PII. Todo en español (Colombia).

Desenredo ayuda a una persona a encontrar **su siguiente paso**: a qué puerta tocar cuando tiene un problema y no sabe quién lo atiende. No radica, no es autoridad, no es abogado y **no reemplaza la línea de emergencias**.

- **Promesa:** «Encuentra tu siguiente paso».
- **Entrada:** «Cuéntanos qué pasó. Te ayudamos a encontrar a quién acudir».
- **Concepto:** del nudo al camino.

## Contratos que respeta (fuente de verdad)

Este sistema **codifica** las reglas de `../../06-taxonomia-y-ruteo.md`:

1. **Peligro primero.** Ante P0 se muestra el CTA de emergencia antes del mapa y sin scroll (R01).
2. **Cuatro ejes independientes:** tema/subtipo · criticidad · urgencia (P0–P4) · siguiente acción. No se funden en un solo semáforo.
3. **Evidencia obligatoria:** todo dato lleva `fuente + fecha + estado`; sin eso no se pinta como verificado.
4. **Nunca enrutar a un candidato sin verificar** (nada de pins de OSM sin confirmar → estado SIN COBERTURA).
5. **Competencia antes que cercanía** (HU-02).
6. **Una pregunta de aclaración por turno** (R09).

## Estructura

| Ruta | Qué es |
|---|---|
| `tokens/tokens.css` | Custom properties (fuente de verdad para implementar). |
| `tokens/tokens.json` | Mismos tokens, mismos nombres, para JS/herramientas. |
| `marca/` | Identidad: símbolo, wordmark, lockups (horizontal/mono/inversa), favicon + `README.md`. SVG sin dependencias externas. |
| `accesibilidad.md` | Pares de contraste **medidos**, no-dependencia del color, teclado, lector de pantalla, táctil, responsive. |
| `componentes/README.md` | Matriz de componentes con estados y **microcopy real**. |
| `flujos/README.md` | Contratos de interfaz por pantalla + dos recorridos de referencia. |
| `fixtures/*.json` | Datos **sintéticos** con la forma del contrato (`decision` + `evidencia_fuente` + `ui_hints`). |
| `qa-y-aceptacion.md` | Checklist de aceptación, accesibilidad y ejemplos de integración para Gabriel. |
| `galeria.html` | Galería estática local (abrir en el navegador; sin dependencias externas). |
| `scripts/contraste.py` | Verificador WCAG sin dependencias (exit 0 = todos los pares pasan). |

## Recorridos de referencia

- **CASO-019 · Ruido en curso (P3):** reporte sin dramatizar; aclaración de localidad opcional. → `fixtures/caso-019-ruido-en-curso.json`
- **CASO-010 · Peligro inmediato (P0):** 123 primero, mapa bloqueado hasta seguridad, protección después. → `fixtures/caso-010-peligro-inmediato.json`
- **SIN COBERTURA (P4):** honestidad antes que un dato inventado. → `fixtures/caso-sin-cobertura.json`

## Cómo validar (ejecutable)

```bash
# JSON
for f in brain/diseno/desenredo/tokens/*.json brain/diseno/desenredo/fixtures/*.json; do python3 -m json.tool "$f" >/dev/null && echo "OK $f"; done
# SVG
for f in brain/diseno/desenredo/marca/*.svg; do xmllint --noout "$f" && echo "OK $f"; done
# Contraste WCAG
python3 brain/diseno/desenredo/scripts/contraste.py
```

## Pendientes honestos

- Confirmación de identidad por Esteban (hoy es **aprobable v1**).
- Reconciliar con artefactos de **Claude Design** si/cuando existan (a la fecha no se encontraron).
- Las mock-ups lo-fi previas (`../pantallas-hu.svg`, P1–P4) se **conservan**; este sistema las complementa, no las reemplaza.
