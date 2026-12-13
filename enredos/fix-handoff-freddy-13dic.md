# Correcciones del handoff de Freddy (13-dic) — aplicadas en el cable

Todo probado en vivo (ClickHouse + SMTP reales) y desplegado en producción. El cable jurismil
(`cable-jurismil-app.py` = `/app/app.py` en producción) + `enredos.py` alimentan WhatsApp y la
web por `/v1/web/mensaje`.

## §1 — El correo ya NO lleva el texto del chat ✅
`_ctx_desi_de_resp(d, relato)` ahora toma los **hechos de la persona** (`_relato_usuario(history, msg)`),
nunca `d["texto"]` (la respuesta de Desi). `redactar_correo()` arma la carta en primera persona:
hechos + **petición por puerta** (comisaría→medida de protección, inspección→querella/amparo,
conciliación→citación a audiencia…), tildes correctas, nombre con mayúscula, **sin pie de Desenredo**,
sin número interno dentro de la carta. Guardia `_cuerpo_tiene_eco_chat()`: si la carta trae frases
de Desi ("Lo primero es", "puedes acudir"…) se bloquea.

## §2 — Quitado el "poder"; Desenredo NUNCA escribe a la entidad ✅
Eliminado el paso `pedir_poder` y la rama `poder_si` en los dos canales. El único camino: la carta
LISTA va al correo de la persona (`enviar_borrador_a_persona()`), **reenviable tal cual** (asunto =
asunto final, cuerpo = solo la carta, sin "Hola/copia desde aquí"). Las instrucciones de a qué correo
reenviar van **en el chat**.

## §3 — Botón "Editar" con cambios en lenguaje natural ✅
Vista previa con 3 botones: **Sí, mándamelo · Editar · Cancelar**. "Editar" → "¿Qué le cambio?" →
la persona dice el cambio ("no es mi novio, es mi exnovio") → `redactar_correo` lo aplica como
aclaración y muestra la carta nueva. Si escribe en vez de tocar botón, se toma como edición. Límite 5 vueltas.

## §4 — En web la carta va en UNA tarjeta ✅
`/v1/web/mensaje` devuelve campo `borrador`; `vistaDe()` lo pinta entero (no por párrafos). En WhatsApp sigue siendo un mensaje.

## §6 — P0 en la web ✅ (verificado)
"mi novio está afuera gritando y quiere agredirme" → **P0 + botón Llamar al 123** en la web (igual que
WhatsApp). *(La robustez determinista en `riesgo.mjs` para que no dependa del modelo es del motor —
Freddy/Gabriel en el repo; ver §6 del handoff.)*

## §9 — "número de desenredo" ✅
Todos los textos que ve la persona dicen "número de desenredo"; el número es `N-##########`.

## Pendiente del handoff (motor / infra, no el cable)
- §5 (aviso de datos web: marcadores, no bloquear, una sola vez) → frontend `app.js` (equipo).
- §6 robustez determinista en `riesgo.mjs` → motor (equipo).
- §7 orden conversación / §8 mapa embebido + sede más cercana → motor + frontend (siguiente bloque).
- §10 montar volumen `/datos` para «Mis enredos» en producción.
