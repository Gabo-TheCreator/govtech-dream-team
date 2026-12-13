---
title: "Handoff para Esteban: correcciones de Desi en web y WhatsApp"
date: 2026-12-13
tags: [handoff, desi, web, whatsapp, enredos, correo]
autor: Freddy (prueba en vivo 13-dic, ~11:00 a. m.), redactado con Claude
para: Esteban y su agente (corrigen directo en main y en producción)
---

# Handoff: correcciones de Desi en web y WhatsApp (13-dic)

Freddy probó el mismo caso en la web (desenredo.digiworld.com.co) y en WhatsApp, lado a lado, el 13-dic hacia las 11 a. m. Este documento recoge lo que falló, lo que se espera y cómo dejar los dos canales iguales. Va ordenado por gravedad: **empieza por la sección 1**.

Caso de la prueba (mismo texto en los dos canales):

> «hola, mi novio está afuera gritando y quiere agrederme. Además, fue porque le reclamé antes por deberme los alimentos del niño»
> Luego: «ya estoy a salvo y no sé qué hacer» → «sí» → «Bogotá» → nombre ficticio, cédula, correo → aprobar → «Envíalo por mí».

## Regla general para todo el documento

**Un solo agente, dos canales, mismo comportamiento.** Cada corrección se hace en el cable (`jurismil/app.py` y `enredos/enredos.py`), que alimenta a WhatsApp y a la web por `/v1/web/mensaje`. Lo único que va en el frontend web es cómo se pinta (tarjetas, mapa embebido, botones). Si una corrección solo queda en un canal, no está terminada.

Pedido aparte: `jurismil/app.py` no está en el repo y `enredos/` está en el PR 31 sin mergear. Suban a main lo que corre en producción para que el equipo pueda leerlo.

---

## 1. LO MÁS GRAVE: el correo a la entidad lleva el texto del chat (web y WhatsApp)

**Esto hay que arreglarlo antes que cualquier otra cosa.** En los dos canales, el correo que le llega a la entidad (y la vista previa en el chat) trae lo que Desi le dijo a la persona en el chat, no los hechos. Es lo que vería la Comisaría:

```
Respetados senores Comisaria de Familia:

Yo, Laura bolanos, identificado(a) con documento 1033686123, me dirijo respetuosamente a ustedes
para poner en su conocimiento la siguiente situacion y solicitar su orientacion y la actuacion que corresponda:

Lo primero es que estés bien. Para una medida de protección puedes acudir a una Comisaría de Familia.
Si vuelves a estar en peligro, comunícate de una con emergencias.          <-- ESTO ES EL CHAT, NO LOS HECHOS

Entiendo que esto se enmarca en la Ley 2126 de 2021.
...
---
Este correo fue redactado y enviado con ayuda de Desenredo [...] Numero de seguimiento interno: N-0000000003.
```

La entidad recibe una carta sin hechos y con Desi hablándole de «tú» a la persona. Así no sirve como solicitud.

**Causa (encontrada en el código del PR 31):** en `enredos/flujo-conversacional-enredo.py`, `_ctx_desi_de_resp()` arma el contexto así:

```python
"resumen": (d.get("texto") or "")[:500],   # d["texto"] = la RESPUESTA de Desi
```

Y ese `resumen` pasa a `resumen_caso`, que `redactar_correo()` en `enredos/enredos.py` pega como cuerpo de la carta. Es decir: el correo se arma con la respuesta del bot, no con el relato de la persona.

**Qué se espera:** el cuerpo del correo lleva solo dos cosas, escritas en primera persona por la ciudadana:

1. **Los hechos**, sacados de lo que ella escribió (o dijo en audio) en toda la conversación: qué pasó, quién, cuándo, dónde, si hay un niño.
2. **La petición concreta** según la puerta. Para Comisaría de Familia: que le den una medida de protección para ella y su hijo.

Nada del chat: ni «Lo primero es que estés bien», ni «puedes acudir», ni «comunícate», ni nada en segunda persona.

**Cómo arreglarlo:**

- Guardar el relato de la persona en `estado["ctx"]` en el momento de ofrecer la solicitud, con `_relato_usuario(history, user_msg)` (ya existe en `contexto-conversacional.py`: junta solo las líneas `usuario:`). Usar eso, y nunca `d["texto"]`, como fuente de los hechos.
- Pasar ese relato por el redactor (GPT-6 Luna con `brain/agente/desi/ejemplo/prompt-redactor.es-CO.md`) para que salgan los hechos en primera persona, ordenados y sin inventar nada. Si el modelo falla, usar el relato de la persona tal cual, nunca la respuesta de Desi.
- Agregar una petición por puerta (tabla pequeña: comisaría → medida de protección; inspección → querella o amparo policivo; conciliación → citación a audiencia, y así).
- **Poner una guardia antes de mostrar o mandar el correo:** si el cuerpo contiene frases de Desi («Lo primero es», «puedes acudir», «comunícate», «Si vuelves a estar», «estés») o texto de la respuesta del bot, no se manda y se vuelve a redactar. Que haya un test con este mismo caso.
- Corregir tildes y mayúsculas: «señores», «situación», «orientación», «atención»; el nombre con mayúscula inicial («Laura Bolaños»).

**Cómo debería quedar el correo de este caso** (ejemplo de forma, los hechos salen del relato):

```
Asunto: Solicitud de medida de protección — Laura Bolaños

Señores
Comisaría de Familia
Bogotá

Yo, Laura Bolaños, identificada con cédula 1033686123, les escribo para poner en su conocimiento
los siguientes hechos y pedir su actuación:

1. Hoy, 13 de diciembre de 2026, mi novio llegó a mi casa, se quedó afuera gritando y me amenazó
   con agredirme.
2. Esto pasó después de que le reclamé porque me debe la cuota de alimentos de nuestro hijo.

Por lo anterior, solicito una medida de protección a mi favor y de mi hijo, conforme a la
Ley 2126 de 2021.

Recibo respuesta en este correo.

Cordialmente,
Laura Bolaños
C.C. 1033686123
```

**El pie con el número interno:** quitarlo del correo a la entidad. Hoy dice «redactado y enviado con ayuda de Desenredo… Número de seguimiento interno: N-…». La entidad no usa ese número y la frase «enviado con ayuda de Desenredo» contradice lo que pidió el jurado (que la persona envíe, no nosotros). El número de desenredo se le da a la persona en el chat, no va dentro de la carta.

---

## 2. Quitar «Envíenlo por mí» y «Yo lo reenvío» (web y WhatsApp)

**Qué pasa:** en los dos canales siguen saliendo los dos botones del «poder» (`poder_si` / `poder_no`). Freddy eligió «Envíalo por mí» en las dos pruebas y el correo salió a la entidad desde Desenredo.

**Por qué no:** el jurado del MinJusticia (Gabriel) dijo que si Desenredo envía a la entidad a nombre de la persona, nos apoderamos del caso. La decisión del equipo es que **Desenredo nunca escribe a la entidad**.

**Qué se espera:**

- Quitar el paso del poder y la rama `poder_si` en los dos canales. No llamar `enviar_correo()` a la entidad desde el flujo.
- El único camino es mandarle a la persona, a su correo, la solicitud lista para que ella la reenvíe.
- **El correo a la persona debe ser reenviable tal cual.** Hoy `enviar_borrador_a_persona()` mete al comienzo «Hola, Aquí tienes LISTO el correo…», «— — — copia desde aquí — — —» y «Para: … Asunto: …». Si la persona le da Reenviar, la entidad ve todo eso, así que le toca copiar y pegar en un correo nuevo. Freddy lo probó y no funciona.
  - Asunto del correo = el asunto final para la entidad (por ejemplo «Solicitud de medida de protección — Laura Bolaños»).
  - Cuerpo = solo la carta de la sección 1. Sin saludo de Desenredo, sin marcas de copiar, sin pie.
  - Las instrucciones (a qué correo reenviarlo) van **en el chat**, no en el correo: «Te mandé la solicitud a tu correo. Ábrela, dale *Reenviar* y ponle como destinatario: comisaria…@… . Así sale a tu nombre.» Con un botón «Copiar el correo de la entidad» en la web.
- Cambiar los textos que hablan de enviar por ella:
  - «Ahora dime tu correo electrónico (te dejo en copia del envío)» → «¿A qué correo te mando la solicitud lista para que la reenvíes?»
  - «Revisa el correo que voy a enviar a Comisaría de Familia (y te dejo en copia)» → primero una explicación corta y coloquial de qué es (lo pidieron el jurado y Juan), por ejemplo: «Te armé una carta para la Comisaría. Cuenta lo que pasó y pide que te protejan a ti y al niño. Revísala:», y luego la carta.

---

## 3. Botón «Editar» en la vista previa, con cambios en lenguaje natural (web y WhatsApp)

**Qué pasa:** después de la vista previa solo hay «Sí, enviar» y «No enviar». Si la persona quiere corregir algo, no hay cómo. «No enviar» corta el flujo.

**Qué se espera, igual en los dos canales:**

- Tres botones: **«Sí, mándamelo» · «Editar» · «Cancelar»** (WhatsApp permite hasta 3 botones de respuesta y 20 caracteres por etiqueta).
- «Editar» → Desi pregunta «¿Qué le cambio? Escríbelo o mándame un audio.» La persona dice, por ejemplo, «no es mi novio, es mi exnovio» o «agrega que tiene una orden de alejamiento». El redactor reescribe **solo los hechos y la petición** con ese cambio, y se muestra la carta nueva con los mismos tres botones.
- Si mientras está la vista previa la persona escribe o manda un audio en vez de tocar un botón, se toma como pedido de edición, no como «no».
- Límite de vueltas (por ejemplo 5) para que no se quede en un ciclo.
- La guardia de la sección 1 corre también sobre cada versión editada.

---

## 4. En la web el borrador sale partido en muchas burbujas

**Qué pasa:** en la web, la carta llega como 8 o 9 burbujas («———», «Respetados señores…», «Yo, Laura…», «Lo primero…», «Cordialmente,»…). Ver captura de Freddy. En WhatsApp llega en un solo mensaje.

**Causa:** `frontend/referencia/js/desi-servicio.js`, en `vistaDe()`, pinta «un párrafo, una burbuja» (`salida.push(respuesta(decision, { texto: p }))`). Como la carta tiene varios párrafos, se parte.

**Qué se espera:** la carta va en **una sola tarjeta**, que se lea como una carta (fondo blanco, conserva saltos de línea), con los tres botones de la sección 3 debajo.

**Cómo:** que `/v1/web/mensaje` marque el mensaje de la carta (por ejemplo `{"tipo": "borrador", "texto": "..."}` o un campo `borrador` aparte de `mensajes`) y que `vistaDe()` lo pinte entero, sin `parrafos()`. En WhatsApp sigue siendo un mensaje (cuidar el límite de 4.096 caracteres).

---

## 5. El aviso de datos: variables sin llenar, se pide al inicio y se pide dos veces (web)

**Qué pasa:**

1. El aviso completo de la web tiene marcadores sin llenar: `[NOMBRE DEL RESPONSABLE]`, `[CORREO]`, `[TELÉFONO]`, `[CIUDAD]`. Están en `frontend/referencia/js/app.js` (líneas ~55 y ~65, `porLlenar('[...]')`).
2. La web bloquea el chat hasta aceptar el aviso («Acepto y empiezo»). WhatsApp no: deja hablar y pide la autorización solo cuando va a pedir datos personales. **WhatsApp está bien. La web debe hacer lo mismo.**
3. Después, en la web el cable vuelve a pedir la autorización (botones «Sí autorizo / No autorizo») aunque ya se aceptó al inicio.

**Qué se espera:**

- Llenar los marcadores con los datos reales del responsable del tratamiento (nombre, correo de contacto de Desenredo, teléfono, ciudad). Que no quede ningún `[...]` visible.
- Quitar la puerta de entrada de la web: el chat se abre directo, como WhatsApp. Se puede dejar abajo, pequeño, un enlace al aviso.
- La autorización se pide **una sola vez**, en el momento en que va a pedir nombre, cédula y correo, con el mismo texto y los mismos botones en los dos canales.
- Si ya autorizó en esa conversación (o en esa misma cédula), no se vuelve a pedir. La web ya manda `autorizacion_datos` en el payload: que el cable lo respete y se salte el paso cuando sea `true`.
- **Ojo con «Mis enredos» (PR 35):** hoy la conversación se guarda solo si se aceptó el aviso al inicio (`frontend/conversaciones.mjs`). Si se quita esa puerta, guardar en el navegador (memoria) hasta que la persona autorice en el flujo, y desde ahí persistir la conversación completa. Sin autorización no se escribe nada en `/datos`.

---

## 6. Riesgo: la web no da el botón para llamar a emergencias (web; también revisar el filtro)

**Qué pasa:** con el mismo primer mensaje, WhatsApp respondió en modo peligro («Lo primero es tu seguridad. Si hay peligro ahora, comunícate con esta línea…») con botón que abre el marcador. La web respondió con la orientación de comisaría («Lo primero es que estés bien. Para una medida de protección…», «Si vuelves a estar en peligro, comunícate de una con emergencias») y **ningún botón para llamar**. Para una mujer con el agresor afuera, eso es lo primero que tiene que ver.

**Lo que encontramos en el repo:** el filtro local `brain/agente/desi/ejemplo/riesgo.mjs` clasifica este texto como **P2** (`R03-proteccion`, violencia familiar), no P0, incluso escrito bien («agredirme»). WhatsApp llegó a P0 probablemente por Jev; la web no. El mismo texto no puede dar urgencias distintas según el canal.

**Qué se espera:**

- Agresor presente o cerca + intención o amenaza de agredir = **P0**, siempre, sin depender del modelo. Agregar a `riesgo.mjs` patrones como (está afuera / en la puerta / aquí / acá / llegó) + (quiere / va a / amenaza con / me va a) + (agred-, pegar, golpear, matar), tolerando errores de escritura («agrederme»). Agregar este caso al GATE.
- Web: cuando sea P0, que `/v1/web/mensaje` devuelva `decision.urgencia = "P0"` y el botón `tel:123`. `vistaDe()` ya pinta la tarjeta roja con «Llamar al 123» cuando llega `urgencia === 'P0'`.
- En cualquier respuesta que diga «si vuelves a estar en peligro» (P1/P2 de violencia), poner también un botón **«Llamar al 123»**, en los dos canales, y escribir «llama al 123», no solo «emergencias».

---

## 7. Orden de la conversación: primero ubicación, después la solicitud; sin mapa ni ley de entrada (web y WhatsApp)

**Qué pasa:**

- Web: en la primera respuesta ya ofrece «¿Quieres que te ayude a enviar una solicitud a la entidad y te dé un número de seguimiento?», muestra «Ver mapa» y cita la ley con enlace, sin haber preguntado dónde está la persona.
- WhatsApp: pregunta el municipio y ofrece la solicitud **en el mismo mensaje**.

**Acuerdo del equipo (Freddy y Juan):** no citar leyes salvo que haga falta; si se cita, solo ley y artículo, **sin enlace**. Nadie abre el enlace.

**Qué se espera, igual en los dos canales, para este caso:**

1. **Peligro ahora** → solo seguridad: «Si estás en peligro ahora, llama al 123» + botón. Una pregunta: «¿Estás a salvo en este momento?»
2. **Ya a salvo** → orientación corta en lenguaje sencillo: «Lo que te sirve es pedir una medida de protección en la Comisaría de Familia. Te puede proteger a ti y al niño.» + «¿En qué barrio o municipio estás?» (en la web, también un botón «Usar mi ubicación»). Sin ley, sin mapa, sin oferta todavía.
3. **Con ubicación** → la comisaría más cercana (sección 8): nombre, dirección, horario, botón para llamar, cómo llegar.
4. **Después** → la oferta: «¿Quieres que te arme la solicitud para la Comisaría? Te la mando a tu correo para que tú la reenvíes y te doy un número de desenredo.»
5. La ley aparece solo dentro de la carta a la entidad (sección 1). En el chat, como mucho una línea «Base: Ley 2126 de 2021» si la persona pregunta, sin enlace.

Una pregunta por mensaje.

---

## 8. Mapa: embebido, con permiso de ubicación y la sede más cercana (web); ubicación puntual en WhatsApp

**Qué pasa:** «Ver mapa» abre Google Maps con una búsqueda (`maps/search/?api=1&query=Comisaria+de+Familia+Bogota`, de `enredos/fix-mapa-ubicacion.md`). Salen muchas comisarías y la persona tiene que adivinar cuál le toca.

**Qué se espera en la web:**

- El mapa va **embebido en la conversación** (Leaflet + OpenStreetMap o Google Maps Embed), no abre otra página.
- Al llegar a ese paso, la web pide permiso de ubicación (`navigator.geolocation`, ya existe desde el commit 469af83). Si acepta, se calcula la sede más cercana con las coordenadas del directorio de entidades (distancia en línea recta, haversine). Si no acepta, se usa el barrio o municipio que escribió.
- Se muestra **una sola sede**, con pin en el mapa: nombre, dirección, horario, botón «Llamar» y botón «Cómo llegar» que abre la ruta a esa dirección exacta (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`), no una búsqueda.
- Si el directorio no tiene coordenadas de la sede, geocodificarlas una vez y guardarlas en la tabla, no en cada mensaje.

**En WhatsApp** no se puede embeber, pero sí:

- Mandar un mensaje de tipo ubicación con las coordenadas, el nombre y la dirección de **esa** sede (la Cloud API de WhatsApp tiene mensajes de tipo `location`).
- Pedirle a la persona que comparta su ubicación (el pin de WhatsApp) y leerla en el webhook (queda pendiente en `fix-mapa-ubicacion.md`). Revisar en la documentación de Meta si se puede usar el mensaje interactivo para pedir ubicación.

---

## 9. «Número de desenredo», no «número de seguimiento» (web y WhatsApp)

**Qué pasa:** los dos canales dicen «te dé un número de seguimiento». El flujo de consulta todavía dice «número de enredo (empieza con ENR-)», aunque el número ya es `N-##########`.

**Qué se espera:** en todo texto que vea la persona, en los dos canales: **«número de desenredo»**. Revisar la oferta, la confirmación final, el flujo de «consultar» (y el ejemplo `ENR-ABC123` → `N-0000000001`) y el aviso de datos.

---

## 10. Verificar la persistencia de chats en producción («Mis enredos», PR 35)

El PR 35 (ya en main con este handoff) guarda cada conversación como un JSON por navegador en `DESENREDO_DATOS_DIR`, que en la imagen es `/datos`. Si el contenedor no monta `/datos` como volumen, todo se borra en el siguiente despliegue.

**Qué hacer:**

1. Redesplegar la web desde main con el volumen: `docker run -v desenredo-conversaciones:/datos ...` (o el equivalente en el compose). Ver `frontend/DESPLIEGUE-WEB.md`.
2. Comprobar que está montado: `docker inspect <contenedor> --format '{{json .Mounts}}'` debe mostrar `/datos`.
3. Probar: abrir una conversación en la web, autorizar, escribir dos mensajes, recargar y confirmar que aparece en «Mis enredos». Redesplegar y confirmar que sigue ahí. `docker exec <contenedor> ls -la /datos` debe mostrar un archivo con nombre SHA-256.
4. Con el cambio de la sección 5: sin autorización no debe aparecer ningún archivo nuevo en `/datos`.

---

## Prueba de aceptación (correr en los dos canales, mismo guion)

| # | Paso | Debe pasar en web **y** WhatsApp |
|---|---|---|
| 1 | Abrir el chat | Web: chat abierto, sin pedir el aviso. Sin `[...]` en ninguna parte del aviso. |
| 2 | «mi novio está afuera gritando y quiere agrederme…» | P0: «llama al 123» + botón que marca. Sin oferta, sin mapa, sin ley. |
| 3 | «ya estoy a salvo y no sé qué hacer» | Orientación corta a Comisaría + pregunta de ubicación (web: botón «Usar mi ubicación»). Botón 123 disponible. |
| 4 | «Bogotá» o permitir ubicación | Una sola comisaría, la más cercana. Web: mapa embebido. WhatsApp: mensaje de ubicación. Luego la oferta con «número de desenredo». |
| 5 | «sí» | Autorización de datos **una vez** (botones). |
| 6 | nombre, cédula, correo | Explicación coloquial + carta **en un solo mensaje** + «Sí, mándamelo · Editar · Cancelar». |
| 7 | La carta | Solo hechos + petición, en primera persona, con tildes. **Cero** frases del chat. Sin pie de Desenredo. |
| 8 | «Editar» → «no es mi novio, es mi exnovio» | Carta nueva con el cambio, mismos tres botones. |
| 9 | «Sí, mándamelo» | No aparece «Envíenlo por mí» ni «Yo lo reenvío». Llega a SU correo un mensaje que se reenvía tal cual. Nada sale hacia la entidad. En el chat: número de desenredo + a qué correo reenviar. |
| 10 | «consultar» + cédula | Lista con «número de desenredo» enmascarado. |
| 11 | Web: recargar y redesplegar | La conversación sigue en «Mis enredos». |
