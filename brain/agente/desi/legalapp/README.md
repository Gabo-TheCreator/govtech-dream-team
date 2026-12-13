---
title: "LegalApp en Desi: la ruta tal cual y el consultorio más cercano"
date: 2026-12-13
tags: [desi, legalapp, datos]
---

# LegalApp en Desi

Las reglas eligen la puerta (y su ley). Después Desi muestra la ruta de LegalApp **tal cual**, por secciones: qué hacer, dónde acudir, tenga en cuenta, costo, abogado, si es en línea y normativa. El modelo no redacta ese contenido.

Si no tiene certeza, Desi pide el municipio o la localidad y da el consultorio jurídico gratuito más cercano, sacado de una tabla fija. El municipio no se guarda.

## Cómo se llenan los datos

Este paso necesita red hacia minjusticia.gov.co, y la nube de Claude no llega.

```bash
node brain/agente/desi/legalapp/bajar.mjs                     # desde la API abierta
node brain/agente/desi/legalapp/bajar.mjs --desde data/legalapp   # desde una descarga propia
```

El script escribe `rutas.json` y `consultorios.json` en esta carpeta. Súbanlos al repo. Solo trae instituciones de tipo consultorio jurídico, así que no incluye coordenadas de conciliadores en equidad. Los consultorios que salgan en la demo hay que verificarlos a mano.

- `rutas-elegidas.json`: las rutas que se muestran por puerta, con su Id de LegalApp, leído en la API el 13-dic-2026. `palabras` elige la ruta dentro de la puerta según el relato.
- Si falta algún archivo, Desi responde como antes, sin la ruta ni el consultorio.
