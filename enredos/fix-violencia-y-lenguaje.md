# Fix: detector de violencia familiar + lenguaje colombiano (2026-12-13)

## 1. Detector de violencia intrafamiliar (motor)
Jev no clasificaba de forma fiable la violencia de pareja/ex ni la amenaza de quitar hijos.
Ejemplo: "mi ex no vive conmigo pero viene a insultarme y amenaza con quitarme la niña"
daba R09 ("no tengo certeza") el 100% de las veces, o lo leía como custodia (conciliación).

Es un tema crítico: la violencia debe ir a **Comisaría de Familia (Ley 2126)**, no a conciliación.

**Solución** (motor-reglas.mjs, junto al detector de finca): detector local determinístico.
Si el relato menciona un **vínculo de pareja/familia** (ex, esposo, "papá de mi hija"...) +
una **agresión o amenaza** (amenaza, insulta, pega, persigue, "quitarme los niños"...),
se fuerza el tema a `proteccion_violencia_familiar` → Comisaría de Familia.

Tiene **prioridad sobre custodia/conciliación** (la violencia manda), pero NO pisa un P0
(peligro inmediato va primero a emergencias).

Resultado: casos de violencia familiar pasan de 0/4–4/6 a **4/4** en los fraseos probados.
P0 (machete) intacto: 4/4 R01/P0.

## 2. Lenguaje colombiano + no re-preguntar municipio (cable)
- Frases más cercanas: "la sede que te queda" → "la sede más cercana a ti".
- Si ya detectamos el municipio en el relato, Desi **no vuelve a preguntarlo**.

## Pendiente (para Berlín/Gabo, en el motor con el banco de 60 casos)
- Caso borde "papá de mi hija me persigue" aún cae en R09 (Jev lo rutea a la pregunta de
  seguridad antes de llegar al detector). Calibrar el umbral/preguntas de Jev lo resuelve de raíz.
- Geolocalización por WhatsApp: la plataforma NO da GPS automático; el usuario debe compartir
  su ubicación (📍). Falta cablear la lectura de esa ubicación compartida + Google Maps de la
  entidad (requiere el directorio de direcciones por municipio).
