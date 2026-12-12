---
title: "Autorización de datos personales para la app (Ley 1581)"
date: 2026-12-12
tags: [datos-personales, legal, ley-1581]
aliases: [Autorización de datos personales]
---

# Autorización de datos personales para la app (Ley 1581)

> [!WARNING]
> **El identificador sigue sin decidir** (cédula vs celular; ver [Consenso](2026-12-12-consenso-final.md), decisión 8 y tabla «Lo que choca»). Este documento desarrolla la **opción cédula**: casilla 1, fila «Datos mínimos», lo que se guarda y el mapa de calor quedan redactados para ese caso, conservando también la variante **solo celular** donde se indica. Si el equipo elige celular, se usa la versión sin cédula. La cédula es dato personal (no sensible): todo lo que se dice de ella aquí es inferencia, **validar con abogado**.

## En corto

Con un check bien hecho la app puede pedir, según la opción que elija el equipo, **solo el celular** o **cédula + celular**, más el relato del problema, siempre que el texto diga para qué se usan, quién responde por ellos y cómo borrarlos. Los datos sensibles deben ser opcionales y con permiso aparte. El mapa de calor puede publicarse si los datos quedan anonimizados de forma irreversible.

- **Confirmado**: leído en la fuente (enlaces al final).
- **Inferencia**: lectura o recomendación, no lo dice la norma.
- **No verificado**: no se pudo leer.
- Todo lo jurídico de este documento: **validar con abogado** antes de operar con usuarios reales.

## Qué exige la norma para la autorización

La Ley 1581 de 2012 pide un consentimiento previo, expreso e informado, y el Decreto 1377 de 2013 (hoy compilado en el Decreto 1074 de 2015, arts. 2.2.2.25.x) dice cómo pedirlo. Todo confirmado en la fuente salvo donde se marca.

| Requisito | Qué dice | Norma | Qué hace la app |
|---|---|---|---|
| Cuándo | A más tardar al recolectar el dato | Dec. 1377 art. 5 (DUR 2.2.2.25.2.2) | Check antes del primer mensaje del chat |
| Cómo | Por escrito, oral o conducta inequívoca. El silencio nunca vale | Dec. 1377 art. 7 (DUR 2.2.2.25.2.4) | Check **sin premarcar** (inferencia: premarcado se parece a silencio) |
| Qué informar | Para qué se usa; que responder sobre datos sensibles o de menores es opcional; los derechos; nombre, dirección y teléfono del responsable | Ley 1581 art. 12 | Todo esto va en el texto del check |
| Finalidad | Legítima y concreta. Si cambia de forma sustancial, hay que pedir permiso nuevo | Ley art. 4; Dec. art. 5 | Declarar desde ya las 4 finalidades, incluida la estadística para entidades |
| Datos mínimos | Solo los pertinentes para la finalidad | Dec. 1377 art. 4 | Cédula (cuenta y unir los casos de la persona) + celular (avisos y seguimiento) + relato. Sin foto de la cédula ni validación con terceros |
| Datos sensibles | Prohibidos salvo autorización explícita. Debe decirse que no es obligatorio darlos. Ninguna actividad puede condicionarse a darlos | Ley arts. 5-6; Dec. art. 6 | Segundo check opcional; la app funciona igual sin él |
| Menores | Prohibido salvo datos públicos | Ley art. 7; Dec. art. 12 | Casilla «soy mayor de 18» (inferencia) |
| Derechos del titular | Conocer, actualizar, rectificar, pedir prueba de la autorización, saber el uso, quejarse ante la SIC, revocar o pedir supresión, acceso gratis | Ley art. 8 | Un correo o botón «borrar mis datos» |
| Deberes del responsable | Seguridad contra pérdida o acceso indebido, guardar copia de la autorización, manual interno de políticas, reportar incidentes a la SIC | Ley art. 17 | Guardar fecha, hora y versión del texto aceptado por cada cédula |
| Política y aviso | Política escrita en lenguaje claro; si no se puede mostrar, aviso de privacidad | Dec. arts. 13-14 | Enlace «Política completa» en el check |
| Registro de bases | Registro Nacional de Bases de Datos ante la SIC | Ley art. 25 | **No verificado**: quién está obligado a inscribirse. Validar con abogado |

**Quién es el responsable (inferencia, validar con abogado).** Es quien decide para qué se usan los datos. Hoy sería el equipo o la empresa que creen. Si un ministerio adopta la app, el ministerio pasaría a ser responsable y el equipo el encargado.

**Tres huecos que les van a señalar (inferencia):**

- **Datos de terceros.** El relato del vecino ruidoso o del que «me corrió la cerca» trae datos de otra persona que no autorizó nada. Pidan al usuario no poner nombres ni direcciones de otros. Que el modelo los quite antes de guardar.
- **Casos de comunidad (JAC).** El líder solo puede autorizar sus propios datos, no los de cada vecino. Guarden el caso a nombre del líder y sin listas de personas.
- **Lista de datos sensibles.** La ley nombra salud, vida sexual, origen racial, orientación política, creencias y biométricos (confirmado). Probablemente incluye pertenencia a organizaciones sociales; no confirmado, y le importa a la JAC.

## Texto para el check (listo para pegar)

Son dos casillas, ninguna premarcada. La primera es obligatoria para usar la app. La segunda es opcional y la app debe funcionar igual sin ella. Llenen lo que va entre corchetes.

**Casilla 1 (obligatoria)**

> ☐ Autorizo a [NOMBRE DEL RESPONSABLE] (correo [CORREO], teléfono [TELÉFONO], [CIUDAD]) a usar mi número de cédula, mi número de celular y lo que escribo sobre mi problema para: 1) identificarme y reunir mis casos sin contraseña; 2) decirme qué entidad debe atenderlo, dónde queda y cómo contactarla; 3) armar el borrador de mi derecho de petición con mis datos, que yo mismo envío; 4) avisarme por mensaje y recordarme hacer seguimiento; y 5) hacer estadísticas anónimas por zona y tipo de problema para que las entidades se preparen. No compartimos mi cédula, mi nombre, mi celular ni mi relato con entidades ni con nadie más, salvo en la petición que yo decida enviar, y no me representan ante ninguna entidad. Puedo ver, corregir o borrar mis datos y retirar este permiso cuando quiera escribiendo a [CORREO], y puedo quejarme ante la Superintendencia de Industria y Comercio. Soy mayor de 18 años. [Política completa]

**Casilla 2 (opcional)**

> ☐ Si cuento algo sobre mi salud, mi vida sexual, mis creencias, mis opiniones políticas, mi origen étnico o mi participación en organizaciones, autorizo que se use solo para enrutar mi caso. Sé que no estoy obligado a contarlo y que la app me atiende igual si no marco esta casilla.

**Debajo del chat (recordatorio corto, inferencia):** «No escribas nombres, cédulas ni direcciones de otras personas.»

**Lo que deben guardar por cada aceptación (confirmado como deber, Ley art. 17):** cédula, celular, fecha y hora, versión del texto y qué casillas marcó.

**Cuidados con la cédula (inferencia, validar con abogado):**

- Cualquiera que sepa la cédula de otro podría entrar a sus casos. Para la demo basta; para usuarios reales, pedir además un código por SMS al celular registrado antes de mostrar casos anteriores.
- Guardar la cédula cifrada en la tabla de casos y nunca mostrarla completa en pantalla (por ejemplo, `•••• 4567`).
- La cédula no se valida contra la Registraduría: no prometer en el pitch que se verifica la identidad.

## Regla mínima para el mapa de calor

Las entidades solo deben ver conteos por zona, tema y periodo, nunca casos sueltos. La SIC dice que un dato anonimizado de forma irreversible deja de ser dato personal; si se puede revertir (seudónimo, cifrado, hash de la cédula o del celular), sigue siéndolo (confirmado: concepto SIC 22-437544 del 19-dic-2022, leído en copia publicada por Ámbito Jurídico; el concepto aclara que no es obligatorio).

Regla para la demo (inferencia, basada en esa idea y en la práctica estadística):

1. **Dos tablas separadas.** Casos (con cédula y celular, solo para el ciudadano) y agregados (sin cédula, sin celular, sin texto, sin ID). El tablero de entidades lee solo la segunda.
2. **Zona grande.** Localidad o UPZ en Bogotá, municipio fuera. Nunca coordenadas exactas ni dirección.
3. **Tema por categoría cerrada.** «Ruido», «basuras», «linderos»; nunca el relato libre.
4. **Periodo semanal o mensual.** Nunca fecha y hora exactas.
5. **Celdas pequeñas ocultas.** Si una combinación zona + tema + periodo tiene menos de 5 casos, mostrar «menos de 5» o subir a una zona mayor. El 5 es una convención común, no una regla colombiana: la guía del DANE de 2024 dice que se evitan recuentos pequeños, pero no fija un número.
6. **Cuidado con temas sensibles en zonas pequeñas.** Violencia intrafamiliar en una vereda con 3 casos identifica a la gente aunque no haya nombres.

Con esto la alerta temprana sigue funcionando: «en Kennedy subieron 40 % las quejas por basuras este mes» (ejemplo ilustrativo, no es un dato real) no necesita saber quién se quejó.

## Tres frases para el pitch

Si preguntan por datos personales:

1. «Pedimos lo mínimo: la cédula para que no tenga que crear cuenta ni contraseña, el celular para avisarle y lo que decide contar, con una autorización clara antes del primer mensaje, como exige la Ley 1581. Los datos sensibles son opcionales y la app funciona igual sin ellos.»
2. «No representamos a nadie ni radicamos nada: el ciudadano envía su propia petición. Nosotros le decimos a qué entidad ir y le damos el borrador.»
3. «Las entidades nunca ven personas, solo conteos por zona y tema, y ocultamos los grupos de menos de 5 casos. Antes de salir con usuarios reales lo validamos con un abogado de protección de datos.»

Si insisten en quién responde por los datos (inferencia): «Hoy el responsable es nuestro equipo. Si un ministerio adopta la herramienta, el ministerio sería el responsable y nosotros el encargado del tratamiento.»

## Validar con abogado

- Si un check sin premarcar basta como conducta inequívoca.
- Quién es el responsable mientras no exista una empresa.
- Si usar la cédula como cuenta, sin otra verificación, es proporcional a la finalidad (Dec. 1377 art. 4).
- Si la app debe inscribir la base en el Registro Nacional de Bases de Datos.
- Cómo tratar los datos de terceros que aparecen en el relato.
- Si compartir agregados con un ministerio exige algo más que lo descrito.

## Fuentes (leídas el 12-dic-2026)

- [Ley 1581 de 2012](https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=49981), régimen legal de Bogotá (arts. 3-10, 12, 17, 25).
- [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm), normograma DIAN, con las notas de compilación en el Decreto 1074 de 2015 (arts. 4-7, 12-14).
- [Concepto SIC 22-437544 de 2022](https://www.ambitojuridico.com/sites/default/files/2023-02/Cpto-22437544-22.pdf), copia en Ámbito Jurídico, sobre datos anonimizados.
- [Guía de anonimización del DANE 2024](https://www.dane.gov.co/files/sen/registros-administrativos/guia-anonimizacion-datos2024.pdf), leída hasta la página ~25.

Función Pública no respondió; se usaron las copias oficiales de la Alcaldía y la DIAN.

---

Related: [Consenso](2026-12-12-consenso-final.md) · [Planificación por tema](transcripciones/2026-12-12-planificacion-por-tema.md#protección-de-datos) · [Fuentes de datos](fuentes-de-datos-croma.md)
