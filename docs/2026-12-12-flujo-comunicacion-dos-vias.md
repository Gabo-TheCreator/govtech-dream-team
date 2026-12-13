# Desenredo · Flujo de comunicación en dos vías

Dec 12, 2026 · @Juan Felipe · Hackatón GovTech, track Justicia

## La recomendación, primero

**Para la demo de mañana, un solo canal en las dos vías: el mismo chat web.** Desenredo le habla a la persona en el chat, y la persona le habla al equipo desde el chat con tres botones que van en cada respuesta: «¿Te sirvió?», «Esta puerta no es» y «Quiero hablar con una persona». Lo que entra por esos botones cae en una sola bandeja que el equipo revisa.

SMS, WhatsApp y el buzón que recibe la respuesta de la entidad se cuentan en el pitch como lo que sigue, no se construyen esta noche.

Por qué: es lo único que alcanza antes de congelar a las 9 a. m., y le responde de una vez la pregunta que más probablemente hará Johanna: **«¿Qué pasa si la ruta está mal?»**. La respuesta es: la persona lo reporta con un toque, una persona del equipo lo revisa y la regla se corrige para todos.

## Convenciones

- **Demo** = alcanza a estar en el link mañana. **Operación** = lo que haría falta para operar en serio. **Pitch** = se cuenta, no se construye.
- **(V)** leído en el texto oficial o en el repo del equipo. **(S)** supuesto mío, falta que el equipo lo confirme.
- El repo del equipo no tiene código de la aplicación en ninguna rama. No sé qué construyó ingeniería; todo lo que dice «Demo» es lo que propongo que tenga, no lo que ya tiene.

## Los canales que hay y los que supongo

| Canal | Para qué | Estado |
| --- | --- | --- |
| Chat web (el link) | Todo: contar, recibir la puerta, reportar | Demo. Es el canal de la demo según el consenso del equipo (V) |
| Botón de llamar y 123 | Riesgo y contacto con la sede | Demo (V, decisión 7 del consenso) |
| Correo ya escrito (mailto) | Que la persona envíe su derecho de petición a la entidad | Demo (V, la app no radica: la persona envía) |
| Bandeja del equipo | Recibir reportes y pedidos de persona | Demo (S). Lo más simple: un formulario o una hoja donde caen los botones, y un correo del equipo |
| SMS y WhatsApp de ida y vuelta | Quien no tiene internet ni correo; avisarle la respuesta | Pitch y operación (V, roadmap del consenso) |
| Buzón propio que recibe la respuesta de la entidad | Seguimiento real | Operación (V, roadmap) |

## Vía 1 · De Desenredo a la persona

Nueve momentos, en el orden en que aparecen. En la demo, quien actúa en los nueve es la app, de forma automática. Una persona del equipo solo entra en el momento 7.

| # | Momento | Cuándo | Quién actúa | Canal | Mensaje de ejemplo | Demo u operación |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Bienvenida y autorización** | Al abrir el link, antes del primer mensaje | La app | Chat web | «Hola, soy Desenredo. Cuéntame qué te pasó, con tus palabras, y te digo a qué puerta tocar. Esto es orientación, no asesoría jurídica. Para seguir, autoriza el uso de tus datos.» \[casilla sin marcar\] | Demo. El texto de la autorización lo lleva el otro hilo (habeas data) |
| 2 | **Te escuché** | Apenas la persona manda su relato | La app | Chat web | «Entiendo, llevas varias noches sin dormir y eso cansa a cualquiera. Esto tiene salida. Ya te digo a quién le toca.» Si falta un dato que cambia la puerta, una sola pregunta: «¿En qué municipio estás?» | Demo |
| 3 | **Urgente (va antes que todo)** | Si el relato trae violencia, amenaza o riesgo para la vida | La app | Chat web + botón de llamar | «Lo primero es tu seguridad. Si estás en peligro ahora, llama al 123.» \[Llamar al 123\] Después sigue con la puerta | Demo |
| 4 | **La puerta** | Respuesta principal | La app (la tabla de rutas decide, el modelo redacta) | Chat web | «Esto lo atiende la Inspección de Policía. Por qué: el ruido entre vecinos es un comportamiento contrario a la convivencia. Fuente: Ley 1801 de 2016, art. 33.» | Demo |
| 5 | **Dónde queda** | Junto con la puerta | La app | Chat web + mapa | «La más cercana es \[sede\], abre de \[hora\] a \[hora\]. Correo: \[correo PQR\].» \[Cómo llegar\] \[Llamar\] | Demo |
| 6 | **Tu petición lista** | Cuando la ruta empieza por derecho de petición | La app | Chat web + correo ya escrito | «Te dejé lista tu petición. Revísala y, si está bien, envíala tú desde tu correo. Desenredo no la envía por ti.» \[Revisar y enviar\] | Demo |
| 7 | **No tengo certeza** | Cuando ninguna regla aplica con seguridad, o la persona lo pide | La app, y una persona del equipo si la persona deja contacto | Chat web | «No tengo certeza de a dónde debe ir tu caso, y prefiero no adivinar. Te recomiendo hablar con una persona en la Casa de Justicia o en un consultorio jurídico.» \[Ver dónde queda\] \[Quiero que me contacten\] | Demo: la remisión. Operación: la llamada de vuelta |
| 8 | **Esto no lo oriento** | Fuera de alcance | La app | Chat web | «Eso no lo oriento. Desenredo te ayuda con problemas como ruido, arriendo, deudas, cuota de alimentos o el robo del celular.» | Demo |
| 9 | **Seguimiento** | Al enviar la petición, y cuando se cumple el plazo | La app | Demo: pantalla «En qué va». Operación: SMS o WhatsApp | Demo: «Enviaste tu petición a la Inspección el \[fecha\]. Por ley deben responderte en 15 días. Si te dicen que no son la entidad, tienen 5 días para pasarla a la que sí y mandarte copia.» Operación, por SMS: «Desenredo: se cumplió el plazo de tu petición a la Inspección. ¿Te respondieron? Responde SÍ o NO.» | Demo: plazo de referencia, sin simular respuesta de la entidad. Operación: el aviso |

Los plazos del momento 9 son los de la Ley 1755 de 2015, leída hoy en el Gestor Normativo (V): art. 14, 15 días en general, 10 para documentos e información y 30 para consultas; si la entidad no alcanza, debe avisar antes de vencerse y el nuevo plazo no puede pasar del doble. Art. 21, la autoridad sin competencia informa y remite al competente dentro de los 5 días siguientes, con copia al peticionario. La ley dice «días»; que se cuenten como hábiles conviene que lo confirme el abogado antes de mostrarlo.

## Vía 2 · De la persona a Desenredo

Cuatro entradas. Tres son botones que van debajo de cada respuesta; la cuarta llega después.

| # | Qué pasa | Cómo lo dice la persona | Quién lo recibe | En cuánto tiempo (propuesta) | Qué pasa después | Demo u operación |
| --- | --- | --- | --- | --- | --- | --- |
| A | **¿Te sirvió?** | Botones Sí / No al final de la respuesta | Nadie en vivo: cae en la bandeja como dato | Se revisa en bloque, una vez al día | Cuenta para la métrica de aciertos. Un «No» abre la entrada B | Demo |
| B | **Esta puerta no es** | Botón, y un motivo con opciones cerradas: «La entidad me dijo que no era» · «La sede no existe o cambió» · «El horario o el correo está mal» · «No entendí la respuesta». Campo opcional de texto | La persona del equipo que cuida las rutas | Acuse automático al instante. Revisión en 2 días hábiles (S) | Si la regla estaba mal, se corrige, cambia la versión de las reglas y queda la prueba. Si dejó contacto, se le avisa qué cambió | Demo: botón + bandeja. Operación: abogado que revisa y corrige |
| C | **Quiero hablar con una persona** | Botón en cada respuesta y en el momento 7 | Mesa de orientación (una persona) | Al instante: la app muestra la sede o línea humana más cercana. Si deja contacto: llamada de vuelta en 1 día hábil (S) | La persona del equipo orienta y, si la ruta cambia, abre una entrada B | Demo: la remisión. Operación: la llamada de vuelta |
| D | **La entidad me respondió (o no)** | Responde al aviso del momento 9 | La app registra; la persona del equipo revisa los «NO» | Cuando se cumple el plazo | Si no respondieron, la app le dice el siguiente paso (reiterar la petición, ir a la Personería). Si respondieron que no era su competencia, es una entrada B | Operación (y pitch) |

Tres reglas para la vía 2:

1. **Una urgencia nunca entra a la bandeja.** Si en un reporte aparece riesgo, la app responde en el momento con el momento 3 (123). La bandeja no tiene turno de noche y no puede ser el lugar donde espera alguien en peligro.
2. **El reporte no lleva el relato.** Guarda la regla que se usó, la versión, el motivo y la fecha. El contacto es opcional y solo con la autorización del momento 1. El detalle lo cierra el hilo de habeas data.
3. **Toda entrada recibe acuse.** «Gracias, ya lo vimos. Una persona del equipo lo revisa.» Nadie reporta al vacío.

## Quién atiende

**Mañana, durante la evaluación (S).** Una persona del equipo de turno con la bandeja abierta de 9 a. m. a 3 p. m. Propongo a Juan Felipe para las entradas B y C, porque es quien valida las rutas con el abogado. Ingeniería atiende si el link se cae. Hay que confirmarlo en el equipo.

**Para operar en serio (S, propuesta para el pitch de viabilidad).**

| Rol | Qué hace | Quién podría ser |
| --- | --- | --- |
| Mesa de orientación | Responde las entradas C y las llamadas de vuelta | Personal de una Casa de Justicia o consultorios jurídicos aliados |
| Curador de rutas | Revisa las entradas B, corrige la tabla y la valida | Abogado del Ministerio de Justicia que ya mantiene las rutas de LegalApp |
| Soporte técnico | Link caído, errores de la app | El operador de la plataforma |

Esto es la respuesta a «¿quién lo opera después del domingo?»: el Ministerio ya mantiene las rutas en LegalApp; lo que agrega Desenredo es que cada puerta equivocada vuelve a ese equipo como un reporte, en vez de perderse.

## Qué alcanza mañana y qué es para operar en serio

| Pieza | Mañana (demo) | Para operar en serio |
| --- | --- | --- |
| Mensajes de los momentos 1 a 8 | Sí: es texto en el chat | Lo mismo, revisado por el abogado |
| Seguimiento (momento 9) | Pantalla con fecha y plazo de ley, sin simular respuesta | Aviso por SMS o WhatsApp y buzón que recibe la respuesta |
| Botones «¿Te sirvió?» y «Esta puerta no es» | Sí, si ingeniería los alcanza: guardan en un formulario o una hoja | Panel con versiones de reglas |
| «Quiero hablar con una persona» | Remisión a la sede o línea humana | Llamada de vuelta con turnos |
| Entrada D (la entidad respondió) | No | Sí |
| Una persona del equipo de turno | Sí, 9 a. m. a 3 p. m. | Mesa de orientación |

**Si ingeniería no alcanza los botones esta noche**, el mínimo es un enlace fijo al pie del chat: «¿Algo no está bien? Escríbenos», que abra un correo al equipo. Es peor que el botón, pero deja la vía 2 viva para el jurado.

## Para el video y el pitch

Una frase, si cabe: «Cuando la puerta no es, la persona lo dice con un toque y corregimos la ruta para todos.»

## Lo que falta decidir

1. Qué correo o bandeja del equipo recibe los reportes.
2. Quién está de turno mañana de 9 a. m. a 3 p. m.
3. Si ingeniería alcanza los dos botones antes de congelar a las 9 a. m.
4. Que el abogado confirme cómo contar los plazos de la Ley 1755 antes de mostrarlos.

## Fuentes

- Repo del equipo, rama principal: consenso del 12-dic, decisiones, solución técnica, historias de usuario, producto y requisitos, jueces del track, planificación por tema.
- Transcripción de la conversación con un jurado (12-dic). El audio está muy ruidoso; lo que se alcanza a entender es que les interesó que por mensaje de texto la app arme el correo a la entidad y le avise la respuesta a la persona.
- Ley 1755 de 2015, arts. 14, 20 y 21, leída en el Gestor Normativo de Función Pública: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=65334
