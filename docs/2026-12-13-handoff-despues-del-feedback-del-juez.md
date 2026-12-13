---
title: "Handoff: después del feedback del juez"
date: 2026-12-13
tags: [handoff, jurados, entrega]
aliases: [Handoff del domingo]
---

# El juez aprobó la demo y ya hay enlace en producción: faltan tres decisiones y el video

> Handoff para alinear al equipo. Escrito el domingo 13 de diciembre de 2026 a las 10:05 a. m., con lo que había en `main` a esa hora. La entrega cierra a la **1:00 p. m.**: video de máximo dos minutos y enlace del producto; el deck es opcional. Este documento no reparte tareas: dice qué está hecho, qué falta y qué hay que decidir.

## De un vistazo

- **El juez felicitó dos veces al equipo.** Vio WhatsApp, la aplicación y el tablero para la entidad. No vio el deck ni el video.
- **Ya hay enlace para la entrega:** <https://desenredo.digiworld.com.co>. Responde, y contesta con el Desi de producción.
- **Lo más importante que dijo:** si la aplicación envía el correo a la entidad, el equipo actúa como apoderado y necesita un poder. Si lo envía la persona desde su correo, no.
- **Tres de sus ajustes ya están en `main`** (borrador al correo de la persona, explicación en palabras sencillas y «Editar»), en el servicio de Desi. Falta que la web y WhatsApp los muestren.
- **Faltan tres decisiones del equipo:** el modelo de negocio que se cuenta, qué hace el pull request 31 con el envío del correo, y un punto legal del caso de arriendo.
- **Falta grabar el video.** El guion está escrito.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Transcripción de la reunión con el juez | [`transcripciones/2026-12-13-feedback-del-juez-minjusticia.md`](transcripciones/2026-12-13-feedback-del-juez-minjusticia.md) |
| Insights de esa reunión | [`2026-12-13-insights-feedback-del-juez.md`](2026-12-13-insights-feedback-del-juez.md) |
| La aplicación en producción | <https://desenredo.digiworld.com.co> · cómo está desplegada: [`../frontend/DESPLIEGUE-WEB.md`](../frontend/DESPLIEGUE-WEB.md) |
| La interfaz y su sistema de diseño | [`../frontend/README.md`](../frontend/README.md) |
| Desi | [`../brain/agente/desi/README.md`](../brain/agente/desi/README.md) |
| El deck y el guion del video | [`pitch/`](pitch/README.md) |
| Pull requests abiertos | 31 (sistema de enredos: seguimiento y envío de correo), 17 (WhatsApp, borrador) y 13 (sistema de diseño, versión anterior) |

## Lo que dijo el juez y en qué va cada punto

Estado revisado en `main` a las 10:04 a. m. Los tiempos son de la transcripción.

| # | Lo que dijo | En qué va | Qué falta |
|---|---|---|---|
| 1 | Si la aplicación envía el correo a la entidad, «ya ustedes están apoderándose»: hace falta un poder de la persona, y va entre los documentos (11:21 a 13:24). Que la persona lo envíe desde su correo con el borrador listo: «Ajá, perfecto» (13:49) | En el servicio de Desi ya quedó así: el borrador sale por el correo de la persona (`ccb5987`, 10:00 a. m.). En el pull request 31, la aplicación todavía envía el correo a la entidad | Alinear el pull request 31 con esto antes de mezclarlo. El envío hecho por Desenredo queda para una segunda fase, con poder |
| 2 | La autorización de datos va antes del primer dato personal (04:00). Pedir datos antes de orientar es una barrera de acceso a la justicia: le pasó al chatbot del Ministerio (04:02 a 05:19) | La web orienta sin pedir datos y trae el aviso al empezar. El último commit del pull request 31 pone el consentimiento antes de los datos | Que ninguna entrada pida nombre o cédula para orientar. Sirve como argumento en el video |
| 3 | En un mensaje Desi hizo dos preguntas: «si te responde "sí", ¿cuál de las dos te está respondiendo?» (07:40) | Una pregunta por turno ya es regla del producto | Revisarlo en el flujo de WhatsApp, que fue donde lo vio |
| 4 | La autorización debería decir qué se está autorizando (08:34) | Ya existe la página de tratamiento de datos: `frontend/referencia/datos.html` (`1b5c131`) | El aviso de la aplicación todavía no la enlaza, y su texto está desactualizado (ver «Decisiones») |
| 5 | Un botón de editar el borrador, además de aceptar o rechazar (09:41) | En el servicio de Desi: ediciones con palabras de la persona (`ccb5987`) | Que la web y WhatsApp lo muestren |
| 6 | Explicarle a la persona, en palabras sencillas, qué se le envía a la entidad; el lenguaje jurídico es para la entidad (14:08 a 14:38) | En el servicio de Desi: la explicación sencilla va antes del texto formal (`ccb5987`) | Que la web y WhatsApp la muestren |
| 7 | El correo de prueba le decía «tranqui» a la entidad; lo notó el propio equipo (10:56) | El equipo dijo en la reunión que ya lo estaba corrigiendo | Sin verificar en el repositorio |

Además confirmó dos cosas que sirven para el video: las varias entradas son «la mayor cobertura de la población ciudadana» (15:59), y el tablero es lo que el Ministerio usa para decidir: «con esa información es que se definen políticas públicas a nivel nacional» (18:36).

## Lo que mostró la prueba del enlace en producción

Dos casos del reto, enviados a las 10:04 a. m. al enlace público:

- **Cuota de alimentos** («el papá de mi hijo no da nada desde que nació el niño»): responde «el primer paso es conciliar en un Centro de Conciliación», con la Ley 2220 de 2022, artículo 69.
- **Arriendo** («mi inquilino lleva cuatro meses sin pagar y no se quiere ir»): responde lo mismo, conciliar primero, con la Ley 2220 de 2022, artículo 68.

**Ojo con el de arriendo.** El deck del jueves y los doce enredos de prueba dicen lo contrario para ese caso: que para recuperar el inmueble no hay que conciliar antes y se puede ir directo al juez civil (Código General del Proceso, artículo 384). Es justo el caso que se pensaba mostrar como el que distingue a Desenredo de un asistente genérico. **Juan Felipe tiene que decir cuál es la respuesta correcta** antes de usarlo en el video.

## Lo que le falta a la web para verse como WhatsApp

- **Pintar el borrador** con su explicación sencilla, «Editar» y «Abrir en mi correo». El servicio ya lo entrega; la interfaz todavía no lo pide.
- **Los botones que manda Desi** (llamar, mapa, enlace). En producción la respuesta ya los trae; la interfaz hoy los arma leyendo el texto.
- **Enlazar la página de datos** desde el aviso.
- **El flujo de enredos** (número y consulta), si entra a la entrega.
- **La voz:** en la web usa el reconocimiento del navegador, que en Chrome manda el audio a Google. Está con un interruptor.

## Decisiones que necesitan al equipo

1. **Qué modelo de negocio se cuenta.** Hay dos sobre la mesa. El que decidió producto antes de la reunión: el ciudadano no paga y el Estado adopta la herramienta y asume la infraestructura. El que propuso el juez: orientar es gratis, el acompañamiento es un servicio de pago (abogados con poder, suscripción o valor por trámite), y a la entidad se le ofrece gratis como su aplicación oficial. Cambia la última lámina del deck y el cierre del guion.
2. **Qué entra del pull request 31.** El número de enredo y la consulta no chocan con nada. El envío del correo hecho por la aplicación sí: con lo que dijo el juez, para la entrega lo seguro es que lo envíe la persona.
3. **Qué se promete de seguimiento.** Guardar el enredo y dejar consultarlo es una cosa; avisarle a la persona o hablar con la entidad es otra. El Ministerio dijo hasta dónde llega él: «hasta la asesoría»; el acompañamiento va por fuera.
4. **Puntos legales, para Juan Felipe:**
   - Arriendo: ¿conciliar antes o directo al juez? (arriba).
   - Ruido: la interfaz de referencia cita la Ley 1801 de 2016, artículo 33, y Desi cita el 206.
   - Ley 1755 de 2015, artículos 14 y 21: el deck dice «5 + 15 días» si se escribe a la entidad que no es. Falta confirmar cómo se cuentan.
   - El texto del aviso de datos: trae campos por llenar y nombra el celular y el seguimiento; y con el servicio conectado, el relato sí sale del celular hacia el servidor y el modelo.
   - El poder, si en algún momento Desenredo envía por la persona.
5. **El repositorio público.** La regla del evento lo pide. Antes de abrirlo hay que revisar las dos transcripciones de conversaciones con el jurado.

## Lo que falta para entregar

| Entregable | Estado |
|---|---|
| Enlace del producto | Listo: <https://desenredo.digiworld.com.co> |
| Video de máximo dos minutos | Sin grabar. El guion está en [`pitch/`](pitch/README.md): 286 palabras, cerca de 1:55. Depende de la decisión 1 y del punto de arriendo |
| Deck (opcional) | Versión de negocio en [`pitch/`](pitch/README.md). Le falta el enlace en el cierre y ajustar la última lámina según la decisión 1 |
| Recorrido completo del enlace | Sin hacer: probar de punta a punta, en celular, los cuatro casos del reto (cuota de alimentos, convivencia, arriendo y deuda) y un caso urgente |

## Lo que no se sabe

- Quién del equipo dijo cada cosa en la reunión: la transcripción es automática y no lo distingue con certeza.
- Si el tablero que se le mostró al juez está en el repositorio: se mostró con datos de prueba y a las 10:04 a. m. no estaba en ninguna rama.
