# Desenredo: habeas data paso a paso

Dec 13, 2026 · @Juan Felipe

> Orientación para la hackatón, no concepto jurídico. Convención: **(V)** leído hoy en el texto oficial de la norma; **(I)** inferencia mía, para validar con un abogado de datos personales antes de operar con gente real.

## La recomendación

Para la demo de mañana, Desenredo debe orientar **sin pedir cédula, nombre ni celular**, mostrar un aviso con dos casillas sin premarcar antes del primer mensaje, **no guardar el relato** y guardar solo una ficha sin nada que identifique a la persona. Así cumplen lo exigible esta noche con muy poco código, y tienen la mejor respuesta posible si alguien del jurado pregunta por datos: «no sabemos quién eres y no guardamos lo que nos contaste».

Esto contradice la decisión 12 de `brain/01-decisiones.md` (cédula como cuenta). Mi razón: la ley pide recoger solo los datos pertinentes y adecuados para la finalidad (Decreto 1377 de 2013, art. 4, V), y orientar a una persona no necesita saber quién es. Atar a una cédula el relato de una víctima de violencia es el riesgo más grande que tiene el producto. La propia calibración del 10 de diciembre decía «el producto no pide cédula ni nombre». La cédula y el celular pueden volver en el roadmap, solo para quien quiera seguimiento.

Un segundo punto urgente, que no es del producto: el repo tiene en `docs/transcripciones/` la transcripción de la conversación con un jurado y la de la apertura del reto, con nombres de los jurados, y el plan es hacer el repo público el domingo. Antes de hacerlo público, saquen esa carpeta del repo o confirmen que los jurados aceptan que se publique (I).

## Qué aplica de verdad

| Exigencia | Qué dice | Norma | Estado |
| --- | --- | --- | --- |
| Autorización | Previa, expresa e informada, por un medio que se pueda consultar después | Ley 1581, arts. 3 lit. a y 9 | V |
| Cuándo pedirla | A más tardar al recolectar el dato, diciendo qué datos y todas las finalidades | Decreto 1377, art. 5 | V |
| Cómo | Por escrito, oral o conducta inequívoca. El silencio nunca vale | Decreto 1377, art. 7 | V. Que una casilla premarcada no sirva: I |
| Qué informar | Finalidad, que responder sobre datos sensibles o de menores es opcional, derechos, y nombre, dirección y teléfono del responsable | Ley 1581, art. 12 | V |
| Datos mínimos | Solo los pertinentes y adecuados para la finalidad | Decreto 1377, art. 4 | V |
| Datos sensibles | Prohibidos salvo autorización explícita. Hay que decir cuáles son sensibles y que no es obligatorio darlos. Ningún servicio se puede condicionar a darlos | Ley 1581, arts. 5 y 6; Decreto 1377, art. 6 | V |
| Niños, niñas y adolescentes | Proscrito tratar sus datos salvo los públicos; excepción con interés superior y autorización del representante | Ley 1581, art. 7; Decreto 1377, art. 12 | V |
| Prueba | Guardar prueba de la autorización y del aviso usado | Ley 1581, art. 17 lit. b; Decreto 1377, arts. 8 y 16 | V |
| Cuánto tiempo | Solo lo razonable y necesario para la finalidad; después, suprimir | Decreto 1377, art. 11 | V |
| Seguridad | Medidas técnicas, humanas y administrativas contra pérdida o acceso indebido | Ley 1581, art. 4 lit. g y art. 17 lit. d | V |
| Política de tratamiento | Por escrito, en lenguaje claro, con seis contenidos mínimos | Decreto 1377, art. 13 | V |
| Aviso de privacidad | Si la política no se puede mostrar completa, un aviso con cuatro contenidos mínimos y, si hay datos sensibles, que responder es opcional | Decreto 1377, arts. 14 y 15 | V |
| Consultas y reclamos | Consultas en 10 días hábiles, reclamos en 15 | Ley 1581, arts. 14 y 15 | V |
| Proveedor de IA fuera del país | Mandar el relato a un servicio que lo procesa por cuenta de ustedes es una «transmisión» a un encargado; no exige consentimiento si hay contrato con las obligaciones del art. 25 | Decreto 1377, arts. 3 num. 5, 24 num. 2 y 25 | V la norma. Que los términos del proveedor cuenten como ese contrato: I |
| País del proveedor | Estados Unidos está en la lista de países con nivel adecuado de la SIC | Circular Externa 005 de 2017 de la SIC, num. 3.2 del Título V | V en copia del normograma DIAN. Si la lista cambió después: por verificar |
| IA y datos personales | Ponderar necesidad y proporcionalidad, precaución ante la duda, gestión de riesgos y estudio de impacto de privacidad si hay alto riesgo | Circular Externa 002 de 2024 de la SIC | V en copia de la Cancillería |
| Registro Nacional de Bases de Datos | Solo obligado para sociedades y entidades sin ánimo de lucro con activos de más de 100.000 UVT y para personas jurídicas públicas | Decreto 090 de 2018, que modificó el art. 2.2.2.26.1.2 del Decreto 1074 de 2015 | V. El equipo no está obligado hoy (I); un ministerio que lo adopte sí |

**Qué cambia por las víctimas de violencia.** La ley da una lista abierta de datos sensibles: los que afectan la intimidad o cuyo uso indebido puede discriminar, «tales como» salud, vida sexual, origen étnico, creencias, opiniones políticas, organizaciones y biométricos (Ley 1581, art. 5, V). Que haber sufrido violencia familiar entre en esa lista no lo dice la norma literal, pero es la lectura prudente (I). La violencia sexual sí entra, por «vida sexual» (V la categoría; I que el relato de una agresión cuente como dato de vida sexual). Por eso el producto debe tratar todo relato de violencia como dato sensible.

**Qué cambia por los niños.** Casos como «mi cuñado tocó a mi sobrina de 9 años» traen datos de una niña que nadie autorizó. El producto no debe preguntar ni guardar nombre, edad exacta ni colegio del niño (I), y debe remitir de inmediato, como ya dice la regla R1b.

**Qué cambia si un ministerio lo adopta.** El ministerio pasa a ser el responsable y el equipo el encargado (I). Las sanciones de la SIC no aplican a autoridades públicas: la SIC remite a la Procuraduría (Ley 1581, art. 23, par., V).

## Paso a paso para esta noche

Cada paso es pequeño. El orden importa: los dos primeros son decisiones y desbloquean lo demás.

1. **Decidir quién es el responsable** (Juan, 5 minutos). Tiene que ser una persona o empresa real con correo y teléfono que alguien conteste. Puede ser un integrante como persona natural o una empresa de alguno de ustedes. Sin esto el aviso queda incompleto (Ley 1581, art. 12 lit. d, V).
2. **Decidir que la demo no pide identificador** (equipo, 5 minutos). Sin cédula, sin nombre, sin celular en el flujo de orientación.
3. **Poner la pantalla de aviso antes del chat** (Ingeniería, 30 a 45 minutos). Texto A de abajo, con las dos casillas del texto B. La primera bloquea el chat hasta que se marque; ninguna viene marcada.
4. **Agregar el permiso justo a tiempo para datos sensibles** (Ingeniería, 30 minutos). Si la persona no marcó la casilla 2 y el modelo detecta violencia, salud, vida sexual u otro dato sensible, el chat muestra el texto C antes de seguir. Si dice que no, el producto igual le da la puerta general (Comisaría, 123) sin usar los detalles. Riesgo inmediato: el 123 se muestra siempre (I: mostrar un número de emergencia no exige tratar el dato).
5. **No guardar el relato** (Ingeniería, 20 minutos). En la base solo queda una fila por consulta: un identificador aleatorio de sesión, la familia del problema, la regla que decidió, la puerta, la localidad, la semana, la versión del aviso, la fecha y hora de aceptación y qué casillas marcó. Ni el texto, ni la ficha con datos, ni la IP en la tabla. Esa fila es a la vez la prueba de autorización (Ley 1581, art. 17 lit. b) y la base del mapa de calor.
6. **Revisar los logs** (Ingeniería, 15 minutos). Que el relato no quede en los logs del servidor, de la plataforma de despliegue ni de herramientas de monitoreo. Si el proveedor de IA permite apagar la retención o el uso para entrenamiento, apagarlos (I).
7. **Poner la línea fija bajo el chat** (Producto, 5 minutos). Texto D.
8. **Publicar la política mínima** (Business, 30 minutos). Texto E, en una página del mismo link. El aviso la enlaza.
9. **Mapa de calor solo con datos de semilla** (ya está así en el plan). Si se muestran datos reales, ocultar celdas con menos de 5 casos y nunca mostrar violencia por zona pequeña (I, ya está en `docs/autorizacion-datos-personales.md`).
10. **Sacar las transcripciones antes de hacer público el repo** (quien haga público el repo). Mover `docs/transcripciones/` fuera del repo o confirmar con los jurados.
11. **Probarlo como jurado** (Producto, 10 minutos, en el ensayo de la mañana). Abrir el link en un celular ajeno, leer el aviso, intentar escribir sin marcar la casilla, contar un caso de violencia sin marcar la casilla 2 y revisar que en la base no quedó el texto.

## Textos listos para pegar

Lo que va entre corchetes lo llenan ustedes. Los textos son (I): cumplen los contenidos mínimos que pide la norma, pero la redacción no está validada por un abogado.

### A. Aviso de privacidad en pantalla

> **Antes de contarnos**
>
> Desenredo te dice a qué entidad acudir. Es una orientación, no asesoría jurídica, y no te representa ante nadie.
>
> **No te pedimos nombre, cédula ni celular.** Usamos lo que escribes solo para orientarte. No guardamos tu relato: al terminar guardamos el tipo de problema, la entidad sugerida, la localidad y la semana, sin nada que te identifique, para hacer estadísticas.
>
> Lo que escribes lo procesa, por cuenta nuestra, un servicio de inteligencia artificial de \[PROVEEDOR\], en \[PAÍS\].
>
> Si cuentas algo sobre tu salud, tu vida sexual, violencia que hayas vivido, tus creencias, tus opiniones políticas, tu origen étnico o tu participación en organizaciones, son datos sensibles. **No estás obligado a contarlos**, y te orientamos igual.
>
> Puedes conocer, corregir o pedir que borremos tus datos, retirar este permiso y quejarte ante la Superintendencia de Industria y Comercio. Escríbenos a \[CORREO\].
>
> Responsable: \[NOMBRE O RAZÓN SOCIAL\], \[CIUDAD\], \[CORREO\], \[TELÉFONO\]. \[Política completa\]

### B. Las dos casillas

> ☐ **Autorizo** a \[RESPONSABLE\] a usar lo que escribo para orientarme sobre a qué entidad acudir, y a guardar sin datos que me identifiquen el tipo de problema, la entidad, la localidad y la semana para estadísticas. Soy mayor de 18 años. *(Obligatoria)*

> ☐ Si cuento algo sensible (salud, vida sexual, violencia que he vivido, creencias, opiniones políticas, origen étnico o participación en organizaciones), **autorizo** que se use solo para orientarme en esta conversación. Sé que no estoy obligado a contarlo. *(Opcional)*

Debajo de las casillas, para quien no es mayor de edad: «¿Tienes menos de 18 años? Llama gratis a la Línea 141 del ICBF. Si estás en peligro, llama al 123.» (V que la Línea 141 existe, en icbf.gov.co; I que esta sea la salida correcta.)

### C. Permiso justo a tiempo (si no marcó la casilla 2)

> Lo que nos contaste incluye información sensible. ¿Nos autorizas a usarla solo para orientarte en esta conversación? No la guardamos.
>
> &#91;Sí, úsala\] \[No, oriéntame sin esos detalles\]

### D. Línea fija bajo el chat

> No escribas nombres, cédulas, direcciones ni teléfonos tuyos ni de otras personas. No los necesitamos para orientarte.

### E. Política mínima de tratamiento

Cubre los seis contenidos del Decreto 1377, art. 13 (V).

> **Política de tratamiento de datos personales de Desenredo**
>
> **1. Responsable.** \[NOMBRE O RAZÓN SOCIAL\], \[NIT o C.C. si aplica\], domicilio en \[CIUDAD\], dirección \[DIRECCIÓN\], correo \[CORREO\], teléfono \[TELÉFONO\].
>
> **2. Qué datos tratamos y para qué.** Tratamos lo que la persona escribe sobre su problema, solo durante la conversación, para decirle qué entidad debe atenderlo, qué paso previo exige la ley y dónde queda. Al terminar no guardamos el relato. Guardamos un registro sin datos que identifiquen a la persona: tipo de problema, regla aplicada, entidad sugerida, localidad, semana, versión del aviso aceptado, fecha y hora de la aceptación y casillas marcadas. Usamos ese registro para probar la autorización y para estadísticas agregadas que pueden compartirse con entidades públicas, nunca por caso. No vendemos ni cedemos datos. Lo que la persona escribe lo procesa, por nuestra cuenta, \[PROVEEDOR DE IA\] en \[PAÍS\].
>
> **3. Datos sensibles y de menores.** Contar datos sensibles es opcional y el servicio no depende de darlos. Solo se usan con autorización explícita y solo para orientar. No tratamos datos de niños, niñas o adolescentes; pedimos no escribirlos.
>
> **4. Derechos.** La persona puede conocer, actualizar, rectificar y suprimir sus datos, pedir prueba de la autorización, saber cómo se usaron, revocar la autorización y quejarse ante la Superintendencia de Industria y Comercio, después de acudir a nosotros (Ley 1581 de 2012, arts. 8 y 16).
>
> **5. Quién atiende y cómo.** \[PERSONA O ÁREA\] en \[CORREO\]. Respondemos consultas en máximo 10 días hábiles y reclamos en máximo 15 días hábiles (Ley 1581 de 2012, arts. 14 y 15).
>
> **6. Vigencia.** Esta política rige desde el \[FECHA\]. Los registros agregados se conservan mientras exista el proyecto o hasta \[PLAZO\]; los relatos no se conservan.

## Lo que harían falta para operar en serio

Nada de esto se puede hacer bien esta noche, y no hace falta para la demo. Sirve para la lámina de viabilidad y para responder preguntas.

1. **Validación jurídica** de los textos A a E, y de las inferencias marcadas, con un abogado de datos personales.
2. **Estudio de impacto de privacidad** antes de abrir a usuarios reales. Con víctimas de violencia e IA, lo más probable es que la SIC lo considere tratamiento de alto riesgo (Circular Externa 002 de 2024, V el deber; I que este caso sea de alto riesgo).
3. **Contrato de transmisión** con el proveedor de IA, con las tres obligaciones mínimas del Decreto 1377, art. 25 (V), y retención de datos apagada.
4. **Manual interno** de políticas y procedimientos, y una persona o área encargada de protección de datos (Ley 1581, art. 17 lit. k; Decreto 1377, art. 23, V).
5. **Seguimiento por celular o WhatsApp, solo opcional y aparte.** Si vuelve el celular para avisos, que sea una tercera casilla, con su propia finalidad, después de la orientación y nunca antes (I). El otro hilo, el del flujo de comunicación, debería usar esta regla.
6. **Registro Nacional de Bases de Datos** solo si el responsable pasa a ser una entidad pública o una empresa con activos de más de 100.000 UVT (Decreto 090 de 2018, V).
7. **Reporte de incidentes** a la SIC si hay una violación de seguridad (Ley 1581, art. 17 lit. n, V), con un procedimiento escrito para hacerlo.

## Si el jurado pregunta

Tres frases (I, para que las ajusten a su voz):

1. «Desenredo no sabe quién eres. No pide nombre, cédula ni celular, y no guarda lo que contaste: solo el tipo de problema y la localidad, para que el Ministerio vea dónde se acumulan los casos.»
2. «Antes del primer mensaje hay un aviso y una autorización, como exige la Ley 1581. Contar datos sensibles es opcional, y si alguien cuenta una violencia sin haberlo autorizado, se lo preguntamos en ese momento.»
3. «Si el Ministerio lo adopta, el Ministerio queda como responsable y nosotros como encargados, y la base se inscribe en el Registro Nacional de la SIC.»

## Para validar con un abogado

- Si una casilla sin premarcar es conducta inequívoca suficiente.
- Si el relato de violencia familiar es dato sensible aunque no mencione salud ni vida sexual.
- Si procesar en la sesión, sin guardar, el relato de alguien que no marcó la casilla 2 y dijo que no al permiso justo a tiempo, cumple la prohibición del art. 6 de la Ley 1581.
- Si los términos del proveedor de IA bastan como contrato de transmisión.
- Si la lista de países adecuados de la SIC cambió después de 2017.
- Si publicar transcripciones de conversaciones con los jurados exige su autorización.

## Fuentes leídas hoy

- Ley 1581 de 2012, texto completo en el Gestor Normativo de Función Pública: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981
- Decreto 1377 de 2013, texto completo en el Gestor Normativo (hoy compilado en el Decreto 1074 de 2015): https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646
- Decreto 090 de 2018, en el Gestor Normativo: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=85039
- Circular Externa 002 de 2024 de la SIC, copia en el normograma de la Cancillería: https://cancilleria.gov.co/normograma/compilacion/docs/circular\_superindustria\_0002\_2024.htm
- Circular Externa 005 de 2017 de la SIC, copia en el normograma de la DIAN: https://normograma.dian.gov.co/dian/compilacion/docs/circular\_superindustria\_0005\_2017.htm
- Línea 141 del ICBF: https://www.icbf.gov.co/linea-de-proteccion-ninos-ninas-y-adolescentes-141
- Lo que ya tenía el equipo: `docs/autorizacion-datos-personales.md`, `brain/01-decisiones.md` y `brain/02-solucion-tecnica.md` del repo, y la calibración del 10 de diciembre en OneDrive.
