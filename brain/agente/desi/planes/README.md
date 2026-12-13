---
title: "Planes fijos de Desi por puerta"
date: 2026-12-13
tags: [desi, planes, determinista]
---

# Planes fijos por puerta

[planes.json](planes.json) trae, por puerta y subtema:
- los pasos en lenguaje simple;
- qué llevar;
- el costo;
- si hace falta abogado.

Se redactan una vez, fuera de línea, a partir de la ley de cada puerta y de las rutas de LegalApp, y los revisa Juan.

En ejecución pasa lo siguiente:
1. El motor de reglas elige la puerta y la ley.
2. [planes.mjs](../ejemplo/planes.mjs) elige el plan de esa puerta según las palabras del relato.
3. Desi lo manda como un segundo mensaje.

El modelo no redacta pasos, artículos ni costos. Si una puerta no tiene plan, se muestra la ruta de LegalApp tal cual ([legalapp](../legalapp/README.md)).

Para agregar un plan: copiar uno, cambiar `id`, `puerta`, `palabras` y el contenido, y correr el GATE. La prueba revisa que cada plan pase la guardia de salida (sin teléfonos ni enlaces, sin promesas) y que no supere 700 caracteres.
