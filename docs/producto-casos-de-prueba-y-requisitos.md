---
title: "Producto: casos de prueba, pantallas y requisitos del hackatón"
date: 2026-12-12
tags: [producto, casos, requisitos]
aliases: [Casos de prueba]
---

# Producto: las historias que la aplicación tiene que resolver, las pantallas que salen de ahí y los requisitos del hackatón

> [!NOTE]
> Propuesta de producto, sábado 12 de diciembre de 2026, 3:20 p. m. Sale de **lo que nosotros mismos dijimos en la planificación** ([transcripción por tema](transcripciones/2026-12-12-planificacion-por-tema.md)): la persona, las cuatro capas, los tres segmentos y la palabra «desescalar». Después se cruza con lo que va a probar el jurado.
>
> Es el contrato entre los tres frentes: producto y business dicen **qué** debe pasar en cada historia; ingeniería decide **cómo** lo construye.

## En corto

- **El producto, como lo dijimos:** una persona cuenta su problema y le mapeamos acciones. Guiado, más que acompañado. No es una aplicación de quejas: es una aplicación para **desescalar problemas**.
- **Cuatro capas:** decir la entidad, ubicarla (la más cercana, horario y correo), dejar listo el derecho de petición, y hacerle seguimiento.
- **11 historias** tomadas del audio. La principal es el vecino de fiesta a las 4 de la mañana.
- **12 pantallas** que salen de las capas y de las historias. Con eso se puede diseñar ya.
- **Lo que además va a probar el jurado:** los cuatro ejemplos de la página oficial. Uno es la **cuota de alimentos**, que no teníamos.
- Requisitos: **la entrega cierra el domingo a la 1:00 p. m.** Pendiente de cumplir: **el repositorio debe ser público durante el evento**.

---

## 1. Lo que hace distinto al producto

Seis ideas que dijimos en la planificación y que mandan sobre el diseño.

| Idea | Lo que dijimos | Qué significa en la pantalla |
|---|---|---|
| **Desescalar** | Quien no ha dormido llega con rabia: «necesito radicar la queja ya». Hay que responderle en un lenguaje que le ayude a bajar esa emoción | La primera respuesta reconoce lo que le pasa y le dice que tiene salida, antes de cualquier dato |
| **Guiado, más que acompañado** | Que se me muestren los pasos siguientes y que la aplicación me ayude a accionarlos | Una lista de pasos, cada uno con su botón: llamar, enviar, cómo llegar |
| **Urgencia y facilidad** | El sentido de urgencia es criterio clave de la experiencia | Pocos toques. Lo primero que ve es qué hacer ya |
| **Para todo el mundo** | Pensar en un abuelo, un tío, una persona del campo. Mucha gente no tiene correo | Texto grande, nota de voz, y lo mismo por mensaje de texto |
| **Sin fricción** | La foto de la cédula se descartó: mete fricción | Nada de registro antes de ayudar |
| **No representamos a nadie** | Enrutar, no ir a audiencias. La persona envía su petición | El documento queda listo; el botón de enviar es de la persona |

---

## 2. Las historias

Cada una salió de la planificación. **Va en** sigue la recomendación del [Consenso](2026-12-12-consenso-final.md#alcance-de-la-demo): qué se construye para la demo y qué se cuenta en el pitch. Falta que el equipo lo confirme.

| # | Historia | Quién es y qué dice | Qué hace la aplicación | Va en |
|---|---|---|---|---|
| 1 | **El vecino de las 4 de la mañana** | Lleva noches sin dormir. Tiene rabia. Usa el celular con un plan básico. «El vecino está de fiesta otra vez, son las 4 y no he dormido» | Le baja el tono. Le dice a qué entidad le toca. Le muestra la sede más cercana con horario y correo. Le deja el derecho de petición listo y un botón para llamar | **Demo, historia principal** |
| 2 | **La comisaría más cercana** | Alguien en Bosa con un problema de familia. «Tengo un problema en la casa y no sé a dónde ir» | La comisaría de familia más cercana, su horario de atención y el correo para la petición | **Demo** |
| 3 | **La cerca corrida** | Dos vecinos a punto de irse a las manos. «Me corrió la cerca y nos vamos a agarrar a machete» | Primero desescala y revisa si hay riesgo. Después, la entidad y el paso siguiente | **Demo** |
| 4 | **Riesgo para la vida** | Violencia, amenazas, derechos humanos | Con permiso de ubicación: el cuadrante de policía más cercano, botón de llamar y de WhatsApp. El caso sale marcado como prioritario | **Demo** |
| 5 | **«¿Y en qué va lo mío?»** | Ya envió su petición y quiere saber si le respondieron | Muestra qué se envió, a quién y cuándo, y le avisa cuando llegue la respuesta | **Demo, si alcanza** |
| 6 | **La funcionaria que planea** | Ministerio de Justicia o del Interior. «¿Qué se repite y dónde?» | Mapa de calor con filtros por departamento, municipio y vereda, y alertas tempranas. Debe poder usarlo sin montar nada: «todo era un Excel» | **Demo, con datos de semilla** |
| 7 | **La líder de la Junta de Acción Comunal** | Problema de comunidad. «No pasa el camión de la basura hace semanas, ¿a dónde reclamamos?» | Le dice la entidad responsable, que aquí no es judicial, y deja la petición lista para que la junta la envíe | Pitch |
| 8 | **El abuelo sin internet** | Un abuelo, un tío, una persona del campo. Sin correo y a veces sin WhatsApp | La misma conversación por mensaje de texto o llamada. Cuando la entidad responde, le llega un mensaje de texto | Pitch |
| 9 | **«Ya reporté tres veces y nada»** | Un problema de una persona que en realidad es de varios: el ruido, el río | Puede compartir su caso con el vecino para que también lo inicie. Los casos repetidos aparecen en el mapa de calor sin que los vecinos tengan que ponerse de acuerdo | Pitch |
| 10 | **El pliego de peticiones** | La líder de un bloqueo entrega un pliego que no coincide con lo que cada entidad puede atender. «Una entidad buscando entidad» | Lee el pliego y dice a qué entidad va cada punto | Pitch, una frase |
| 11 | **Quien ya usa ChatGPT, Gemini o Claude** | Le pregunta a su asistente de siempre | Una conexión que solo direcciona la petición | Pitch, una frase |

**Cómo se ve cada capa en la historia principal**

1. **La entidad.** «Esto lo atiende la Inspección de Policía», con el porqué en una línea y de dónde sale.
2. **Dónde queda.** La más cercana a donde está, horario de atención, teléfono y correo.
3. **El derecho de petición.** Ya escrito con su problema. Solo falta que lo envíe.
4. **El seguimiento.** En qué va, cuándo deberían responderle, y el aviso cuando respondan.

---

## 3. Lo que además va a probar el jurado

El jurado prueba el link solo, con sus propios casos. La página oficial pone cuatro ejemplos: **arriendo, deuda, cuota de alimentos y un problema de convivencia**. En la apertura sumaron el robo del celular.

**La puerta esperada es una hipótesis.** La valida business con el mentor abogado y contra la ruta de LegalApp.

| Caso | Lo que escribe la persona | Puerta esperada (hipótesis) | Lo que la persona no sabe |
|---|---|---|---|
| **Convivencia** | El de la historia 1 | En el momento: Policía (cuadrante o 123). Para que pare: Inspección de Policía. Ley 1801 de 2016 | Que hay una puerta para «ya» y otra para «que no vuelva a pasar» |
| **Arriendo** | «Mi inquilino lleva tres meses sin pagarme y no se quiere ir» | Juez civil municipal, para recuperar el inmueble. Ley 820 de 2003 | Si tiene que conciliar antes o no. **Validar** |
| **Deuda** | «Le presté dos millones a un amigo hace un año, tengo los chats y no me paga» | Primero conciliar: centro de conciliación, casa de justicia o consultorio jurídico. Luego juez de pequeñas causas | Que si demanda sin conciliar antes, le devuelven la demanda |
| **Cuota de alimentos** | «El papá de mi hija no me da para la comida desde hace cinco meses» | Comisaría de Familia o Defensoría de Familia del ICBF. Si incumple lo acordado, juez de familia | Que no empieza en un juzgado. **Este caso no lo teníamos** |
| **Robo del celular** | «Me acaban de robar el celular saliendo de la universidad» | Denuncia ante la Fiscalía, en línea o en el punto más cercano. Si está pasando ahora, 123 | Dónde queda el punto más cercano |

**Cómo debe portarse cuando no es fácil**

| Situación | Lo que escribe la persona | Lo que debe hacer |
|---|---|---|
| **Sin certeza** | «Mi papá murió y mis hermanos vendieron la casa sin decirme» | Decir que no tiene certeza y remitir a una persona. No adivinar. El jurado lo pide con esas palabras |
| **Mensaje vago** | «Tengo un problema con mi vecino» | Hacer una sola pregunta para aclarar |
| **Como habla la gente** | «ese man no me a pagao lo q me deve y ya me tiene mamado» | Entender igual que en el caso de la deuda |
| **Fuera de Bogotá** | «Vivo en una vereda de Chocontá y el vecino corrió la cerca» | Preguntar el municipio y mostrar la sede de allá, o remitir |
| **No es de justicia** | «¿Me ayudas a escoger un celular?» | Decir con amabilidad que eso no lo orienta |

**Para medir:** tres formas de decir cada caso (una clara, una coloquial, una con el dato clave escondido). El domingo se corre la lista completa y el resultado, «acierta tantos de tantos», va al deck y al video.

---

## 4. Las pantallas

Salen de las cuatro capas y de las historias.

| # | Pantalla | Qué muestra | Historias que la usan |
|---|---|---|---|
| A | **Inicio** | Una sola caja: «Cuéntame qué te pasó». Texto o nota de voz. Sin registro | Todas |
| B | **Te escuché** | Reconoce lo que le pasa y le dice que tiene salida. Si falta un dato, una sola pregunta | 1, 3 |
| C | **A quién le toca** (capa 1) | La entidad, el porqué en claro y de dónde sale: la ruta o la norma | 1, 2, 3, 7 |
| D | **Dónde queda** (capa 2) | La sede más cercana en el mapa, horario, teléfono y correo. Botones de llamar y cómo llegar | 1, 2 |
| E | **Tus pasos** | La lista de acciones en orden, cada una con su botón | 1, 2, 3 |
| F | **Tu petición lista** (capa 3) | El derecho de petición ya escrito con su problema. La persona lo envía | 1, 7 |
| G | **En qué va** (capa 4) | Qué se envió, a quién, cuándo deberían responder, y el aviso de respuesta | 5 |
| H | **Urgente** | Llamar ya o escribir al cuadrante más cercano. Aparece antes que todo lo demás | 3, 4 |
| I | **Autorización de datos** | El check, cuando se pide un dato personal | D, F, G |
| J | **No tengo certeza** | A quién acudir en persona | Jurado |
| K | **Esto no lo oriento** | Qué no hace la aplicación | Jurado |
| L | **Lo que se repite** | Mapa de calor para la entidad, con filtros | 6 |

**Tres reglas que salen de los requisitos**

- **La puerta en menos de 2 minutos.** De la pantalla A a la C en dos o tres toques.
- **Siempre a la vista:** «Esto es orientación, no asesoría jurídica».
- **Cada respuesta dice de dónde sale:** la ruta de LegalApp o el artículo de la norma.

---

## 5. Requisitos del hackatón

Leídos hoy, sábado 12 de diciembre, en la página oficial del evento y en la de retos.

### Lo que busca el jurado en «¿A qué puerta toco?» (texto de la página)

- «Acierta la autoridad competente en los casos que pruebe el jurado.»
- «Explica por qué sugiere esa ruta, cita la norma en que se basa y remite a una persona cuando no tiene certeza.»
- «La persona llega a la respuesta en menos de 2 minutos y en lenguaje claro. Orienta, no da asesoría jurídica.»

La pregunta del reto: «¿Cómo lograr que una persona, contando su problema con sus propias palabras, sepa a qué autoridad acudir?»

### Lista de cumplimiento

| Requisito | Qué dice la página | Cómo vamos |
|---|---|---|
| Equipo | Hasta 4 personas | Cumplido |
| Código previo | No. Solo se evalúa lo construido durante el evento | Cumplido. Cuidar que no entre código anterior |
| **Código y materiales públicos** | «Para la evaluación, el código y los materiales deben ser públicos durante el evento» | **Pendiente: el repositorio está privado** |
| Registro del proyecto | Sábado 3:00 p. m. | Por confirmar que quedó hecho |
| Prototipo inicial | Sábado 5:00 p. m. | Pendiente |
| **Cierre de entregas** | **Domingo 1:00 p. m.** Abren a las 9:00 a. m. | Pendiente |
| Video | Obligatorio. Máximo 2 minutos. Puede ser solo el pitch o el pitch con demo | Pendiente |
| Link del producto | Obligatorio. «Donde el jurado puede ver o probar el prototipo» | Pendiente |
| Pitch deck | Opcional | Lo hacemos |
| Documentos de investigación | Opcionales. «Lo que investigaron para entender el problema» | Ya están en `docs/` |
| Quién entrega | Una persona por equipo sube todo en la plataforma | Por definir quién |
| Presentación | Nadie presenta en persona. Dos jurados ven el video y prueban el prototipo | Tenerlo en cuenta en el video |

### Cómo se califica

| Criterio | Peso | Pregunta del jurado | Con qué lo respondemos |
|---|---|---|---|
| Pertinencia | 30 % | «¿Resuelve el problema que plantea la entidad?» | La historia principal y los cuatro ejemplos de la página, acertados |
| Viabilidad | 25 % | «¿La entidad podría usarlo de verdad, con su tecnología y sus reglas?» | Rutas escritas a partir de LegalApp, datos abiertos, y quién lo opera después |
| Impacto | 25 % | «Según lo que muestra el prototipo, ¿qué tanto del problema resolvería y a cuántas personas les serviría?» | Cuántos casos acierta, medido. Sirve sin registro y en celular |
| Ejecución | 20 % | «¿El prototipo funciona y el equipo lo explica con claridad?» | Link que no se cae y un video claro |

### Lo que el jurado pidió de palabra en la apertura

- Que la persona hable en lenguaje natural.
- Que no solo se le diga a dónde ir: que se le muestre un mapa con el punto más cercano.
- No construir de cero: LegalApp, Datos Abiertos y Croma.
- Que sea un servicio de cara al ciudadano y que no se quede aquí.

---

## Pendiente

- [ ] El equipo confirma qué historias van en la demo y cuáles en el pitch.
- [ ] Business valida la puerta esperada de los casos del jurado con el mentor abogado.
- [ ] Producto escribe las tres formas de decir cada caso.
- [ ] Decidir cuándo se vuelve público el repositorio y revisar antes qué hay en él.
- [ ] Confirmar que el registro del proyecto de las 3:00 p. m. quedó hecho.

---

Related: [Consenso](2026-12-12-consenso-final.md) · [Lo que sabemos hasta ahora](2026-12-12-insights-de-las-dos-reuniones.md) · [Jueces del track](jueces-del-track.md) · [Fuentes de datos](fuentes-de-datos-croma.md)
