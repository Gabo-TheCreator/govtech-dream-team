# Evidencia del disco del Ministerio del Interior para «¿A qué puerta toco?»

Documento consolidado · 12 de diciembre de 2026 · uso interno (núcleo Juan y Cerebro)

Lectura hecha por dos generalistas (Sonnet) sobre `D:\Min Interior 2023` (unos 4.556 archivos) y la carpeta de Descargas, en modo de solo lectura. Verificación de Cerebro contra los originales: un script que busca cada cita literal en el texto del archivo fuente, revisión de imágenes de las láminas cuando la cifra viene de un gráfico, y conteo propio de la base de Defensoría. Las fichas de los agentes quedan íntegras en las partes 5 a 8, con las correcciones que salieron de la verificación. Sus archivos crudos siguen en `insumos-mininterior/` (lote A y lote B); si algo difiere, manda este documento.

## Contenido

1. Cómo leer este documento
2. Las tres preguntas de Juan y lo que contestan los archivos
3. Evidencia ordenada por uso en el producto
4. Lo que no se puede decir, y cómo decirlo bien
5. Bloque A. Percepción de seguridad (Cifras y Conceptos)
6. Bloque B. Tendencias, causas y escalamiento
7. Bloque B. Bases de datos, con las tablas completas de la base de Defensoría
8. Bloque C. Sistema de información y entidades
9. Verificación: método y resultados
10. Inconsistencias que hay que decidir antes de citar
11. Lo que no se encontró, lo que no se leyó y los pendientes
12. Inventario de fuentes

## 1. Cómo leer este documento

**Clasificación de uso.** Cada fuente lleva una de tres etiquetas. Los agentes usaron «publicable» e «interno»; aquí se traduce así:

| Etiqueta | Qué incluye | Qué se puede hacer |
|---|---|---|
| Pública | Informes de la Defensoría del Pueblo (anual 2023, primer trimestre 2025) | Citar con atribución, en el pitch y en el repositorio |
| Con permiso | Entregables finales de Cifras y Conceptos (288-23, 071-24). Los agentes los marcaron «publicable por forma» | La cifra puede ir en el pitch citando la fuente; el PDF y las tablas no van al repositorio. El contrato DC-050 exige autorización previa de la UIS para difundir resultados |
| Interna | Actas, borradores, balances, presentaciones de trabajo, bases Excel, matrices del SNCPV, documentos de la UIS | Sirven para entender y para la experiencia de Juan; no se citan por nombre ni se suben al repositorio público |

**Convenciones de cita.** Todo lo que va entre comillas angulares es texto literal del archivo indicado. «p.» es la página del visor del PDF, no la numeración impresa. «Reconstruida» marca una cifra armada a partir de una tabla o un gráfico. Sin nombres de personas: solo entidades y cargos genéricos.

**El repositorio de la hackatón es público.** Nada de lo marcado «Interna» o «Con permiso» se sube como archivo.

## 2. Las tres preguntas de Juan y lo que contestan los archivos

### 2.1 «La percepción de seguridad se explica principalmente por convivencia (riñas, ruido, basuras)»

**Se matiza.** Las dos consultorías existen (288-23, campo dic-2023 a ene-2024, 4.028 encuestas en 32 ciudades; y la segunda medición, campo nov-2024, 4.000 encuestas, con tres números distintos: 071-24, 048-24 y DC-050). Las dos son de Cifras y Conceptos para la UIS, financiadas por el Ministerio.

Lo que el informe final dice es más débil que el recuerdo: «la seguridad sí se ha deteriorado, pero el descontrol de la convivencia agrava la percepción de seguridad» (288-23, p. 92). Es el título de una lámina con un esquema, no el resultado de un modelo. No hay regresión ni correlación en todo el informe. Y hay cifras en contra:

- El problema más frecuente en el barrio es el hurto a personas (61 %), por encima del ruido (44 %) y las riñas (44 %) (p. 99).
- A la pregunta directa de por qué se siente inseguro, lo primero es «Hay poca policía» (81,6 %) y los grupos de delincuentes (76,2 %); las peleas quedan en 58,5 % (tablas de salida).
- El borrador previo de C&C (diciembre de 2023) decía que el atraco «es el principal determinante de los índices de percepción de inseguridad».

**Lo que sí es sólido:** 70 % de los hogares reporta problemas con vecinos por ruido, riñas, basuras o mascotas (p. 92). La convivencia es masiva y cotidiana.

**Redacción defendible:** «Los estudios para el Ministerio documentan que 7 de cada 10 hogares tienen conflictos de convivencia con vecinos y plantean que ese desorden agrava la percepción de inseguridad».

### 2.2 «Causas generadoras y lo que hace escalar el conflicto»

**Confirmado, con una sorpresa.** La base Excel que recordabas existe: `28082024 Revisión Datos Defensoria.xlsx`, 1.682 eventos de febrero a agosto de 2024, tabulados por el equipo a partir de los reportes semanales de la Defensoría. Está en la Papelera de reciclaje de D:. La leí en su sitio, sin moverla.

Causas en esa base: servicios públicos 40,8 %, laborales 19,7 %, política y gobernabilidad 12,7 %, convivencia 6,3 %, acuerdos incumplidos 5,5 %, socioambiental 4,7 %. Dos de cada tres eventos son acciones de hecho (67 %: plantón 628, bloqueo 606).

El factor de escalamiento más repetido en todo el material es **el incumplimiento de acuerdos por parte del Estado**: aparece literal en seis documentos, y en dos públicos de la Defensoría. La frase más útil para el pitch es pública: «La ausencia de respuestas oportunas ha generado un riesgo creciente de escalamiento» (Defensoría, primer trimestre 2025, p. 9).

**La sorpresa:** ningún documento dice que el conflicto escale porque la demanda llega a la entidad equivocada. Lo que sí está documentado es la demanda sin destinatario identificado (64 % de los eventos de la base), la falta de respuesta y el incumplimiento.

### 2.3 «Entrevistas con equipos técnicos de entidades para el sistema de información»

**El informe no está en el disco.** El documento de requerimientos de la UIS (abril de 2024) dice que hubo entrevistas con los grupos de interés y encuentros uno a uno con miembros de otras instituciones, y remite a actas con la ANT, el Ministerio de Ambiente y la UNP (15 y 16 de noviembre de 2023) que están en un enlace de Google Drive, no en D:. `Entrevistas.docx` de Descargas es otra cosa: un consentimiento informado de un estudio de la Universidad Johns Hopkins.

**Lo más cercano que sí existe es mejor de lo esperado:** el acta de la sesión 24 del COATS-CEDISCO (7 de julio de 2023), una sesión entera en la que siete entidades (ANH, INPEC, ANT, ANLA, Ministerio de Ambiente, DNP y Ministerio del Trabajo) exponen su propio sistema de información de conflictividad. Cada una registra solo su tema, con Excel, con un sistema propio o sin sistema, y no comparten términos ni alertas. La UIS terminó desistiendo de integrar sistemas por «las disparidades en los lenguajes que emplean».

## 3. Evidencia ordenada por uso en el producto

### 3.1 Para la lámina del problema

| # | Hallazgo | Fuente | Etiqueta | Verificación |
|---:|---|---|---|---|
| 1 | Las demandas de 2023 se dirigieron a gobiernos municipales (26 %), entidades del gobierno nacional (18 %), empresas (10 %), organismos electorales (7 %), gobierno departamental (6 %), nación y municipio a la vez (4 %) y entes autónomos (3 %) | Defensoría, informe anual 2023, p. 54 | Pública | Literal |
| 2 | «La ausencia de respuestas oportunas ha generado un riesgo creciente de escalamiento de los conflictos locales» | Defensoría, primer trimestre 2025, p. 9 | Pública | Literal |
| 3 | Las comunidades «desconfían de la institucionalidad por los constantes incumplimientos a los acuerdos y compromisos suscritos» | Defensoría, anual 2023, p. 9 | Pública | Literal |
| 4 | Recomendación al Ministerio: seguimiento a los acuerdos para «prevenir el escalamiento de conflictividades sustentadas en posibles incumplimientos o bajos avances» | Defensoría, anual 2023, p. 57 | Pública | Literal |
| 5 | 2.046 eventos de conflicto social en 2023, 43 % más que en 2022; bloqueos 38 % y plantones 33 % | Defensoría, anual 2023, pp. 13 y 24 | Pública | Ficha del agente |
| 6 | 817 eventos en el primer trimestre de 2025, 9 % más que un año antes | Defensoría, primer trimestre 2025, p. 1 | Pública | Ficha del agente |
| 7 | 70 % de los hogares tuvo problemas con vecinos por ruido, riñas, basuras o mascotas | C&C 288-23, p. 92 | Con permiso | Literal en el PDF |
| 8 | 48 % de las víctimas no denunció; de ellas, 52 % porque «las autoridades no hacen nada» y 11 % porque no sabía cómo o dónde denunciar | C&C 288-23, p. 107, y tablas de salida | Con permiso | 52 % y 48 % literales; la etiqueta del 11 % es reconstruida |
| 9 | Ante el ruido, el 43 % acudió a la Policía y el 2 % a un gestor de convivencia; ante las riñas, 49 % y 0 % | C&C 071-24 (nov-2024), pp. 27 y 28 | Con permiso | Verificado en la imagen de la lámina. Base: quienes tuvieron el problema |

**Lectura (inferencia de Cerebro):** el punto 9 es el dato más cercano a «puerta equivocada» que hay en todo el material. La gente lleva el ruido y las riñas a la Policía, y las figuras civiles que existen para eso (inspección, comisaría, conciliación, gestores) casi no aparecen. Pero el estudio no dice que acudir a la Policía sea un error, ni a dónde debió ir la persona. Si el pitch lo usa, la conclusión la pone Juan como experiencia, no el estudio. La competencia legal de cada figura sale del Código Nacional de Seguridad y Convivencia Ciudadana: por verificar en la Secretaría del Senado o el Gestor Normativo antes de afirmarla.

### 3.2 Para la vista del Estado (dónde se pierde la demanda)

- **En 2 de cada 3 eventos no queda registrada la entidad a la que iba la demanda.** De 1.682 eventos, 1.076 tienen el campo de actor institucional vacío o «no especificado» (64,0 %). La columna de contraparte tampoco lo resuelve: el 37 % está sin especificar y buena parte del resto son «habitantes», «comunidad» o «estudiantes», no entidades. Conteo propio. Interna: decir «en la tabulación del equipo del sistema» y no subir la base.
- **Dónde se pierde más el destinatario** (conteo propio, tabla completa en la parte 7): socioambiental 82,3 % sin entidad, económicos 76,3 %, convivencia 73,6 %, género 73,2 %, servicios públicos 66,5 %, política 62,1 %, laborales 54,5 %, acuerdos incumplidos 53,8 %.
- **Qué causas van más a la vía de hecho:** económicos 92,1 % (base pequeña, 38 eventos), acuerdos incumplidos 81,7 %, servicios públicos 73,9 %, socioambiental 62,0 %, política 61,2 %, laborales 58,7 %, convivencia 58,5 %.
- **La demanda se va a Bogotá.** El balance sobre la base de Defensoría dice que, aunque el conflicto sea regional, «la tendencia es a desplazarse hasta la capital», porque la capacidad de resolver «es identificada con la centralidad que tiene Bogotá en la toma de decisiones». Interna. Es síntoma, no causa demostrada.
- **La gente sí sabe a quién reclamar en unos temas y no en otros.** El mismo balance: en educación y salud, «la población que realiza la reclamación, identifica a los actores a quienes compete atender la reclamación»; en otras reclamaciones el desconocimiento no deja ver a quién se dirige y se termina pidiendo al gobierno en genérico. Interna.
- **Los sistemas del Estado no se hablan.** Acta 24 del COATS-CEDISCO: siete entidades, cada una con su tema y su herramienta, sin términos comunes ni un mismo criterio de alerta temprana. Taller con instituciones: «Tenemos muy buenos sistemas de información, pero desarticulados» y la propuesta de «Informar a la comunidad de las entidades acerca de cuáles son las competencias de las entidades» (documento de ítems de análisis, p. 35). Modelo del Índice de Conflictividad Social: archivos que «no han sido indexados entre sí». Todo interno: es la tesis del producto dicha por el Estado mismo, y por eso entra como experiencia de Juan, no como cita.
- **Una entidad reconoce reclamos que no le tocan.** El Ministerio del Trabajo, en el acta 24, propone un COATS temático para trabajadores que reclaman derechos «que escapan de la misionalidad y competencia del Ministerio del Trabajo». No dice a dónde deberían ir. Interna.
- **Mesa instalada no es acuerdo cumplido.** En el consolidado del SNCPV (161 eventos validados de 2025), solo 1 llegó a fase formal de seguimiento de acuerdos (0,6 %), y el 82 % de las manifestaciones fue de hecho. Interna, y el documento tiene errores de fecha (ver parte 10).

### 3.3 Para el motor (taxonomía y reglas de enrutamiento)

- **Familias de conflicto con causas estructurales y coyunturales** (modelo del Índice de Conflictividad Social): socioambientales (6 estructurales y 47 coyunturales), sociolaborales (10 y 37), salud, educación y servicios públicos (4 y 36), espacio público (2 y 10). Sirve de esqueleto para las familias de casos del giro del pliego.
- **Categorías de condición generadora usadas por el sistema y por la tabulación de Defensoría:** servicios públicos, laborales, política y gobernabilidad, convivencia, acuerdos incumplidos, socioambiental, económicos, basados en género, basados en raza; asociadas: educación, infraestructura, salud, DDHH, tierras, vivienda.
- **Estados del conflicto:** latente, manifiesto, escalado, desescalado, transformado positivamente y transformado negativamente. Fases del ciclo en los documentos técnicos: base o latencia, manifestación, escalamiento, desescalamiento y acuerdo.
- **Señales de escalamiento** (matriz del índice, hoja «Fase del conflicto»): ruptura de la comunicación entre las partes, agregación de demandas nuevas a las iniciales, más actores involucrados, hechos violentos que desencadenan más violencia, percepciones negativas y polarización, y una reacción desmedida de la fuerza pública.
- **Criterios de prioridad que el propio Estado ya usa:** conflicto percibido como urgente que «no ha sido atendido institucionalmente», y conflicto que involucra a varias instituciones (hoja «VariablesPesos»).
- **Precedentes de campo de competencia en sistemas estatales:** el observatorio del Ministerio del Trabajo registra «Sector: quién debe atender»; la base propia del SNCPV (septiembre a noviembre de 2024) tiene la columna «RESPONDIENTE» con el nivel de la entidad que debe responder: nacional 461 de 1.064 (43 %), municipal 314, local 139, departamental 135. El campo existe; nadie lo usa para orientar al ciudadano.

### 3.4 Para la demo

- **Casos públicos con entidad nombrada** (Defensoría, primer trimestre 2025): arroceros con acuerdos firmados el 12 de marzo en El Espinal que «no han sido ejecutados»; mesa minera del nordeste antioqueño que escaló el 24 de marzo; Canal del Dique; peajes de la ANI en San Luis de Gaceno con más de 100 días de protesta; organizaciones étnicas que reclaman incumplimientos del propio Ministerio del Interior (pp. 2 a 5). Son públicos, fechados y con entidad, así que sirven como pliegos de ejemplo sin tocar material interno. Recomendación de Cerebro: el caso del Ministerio del Interior no va en la demo, por razones obvias de sala.
- **Casos de la base interna** (energía en el Caribe con Air-e, ICBF, secretarías de educación): solo como patrón agregado, nunca como fila.
- **Lo que la base no tiene:** tiempos de respuesta institucional. Ningún documento los da. La demo no puede prometer «cuánto se demora cada entidad» con evidencia de este disco.

## 4. Lo que no se puede decir, y cómo decirlo bien

| No decir | Por qué | Decir en cambio |
|---|---|---|
| «La percepción de seguridad se explica por convivencia» | El estudio no tiene modelo; el hurto y la falta de policía pesan más | «La convivencia es masiva (7 de cada 10 hogares) y agrava la percepción de inseguridad» |
| «La gente lleva su demanda a la entidad equivocada y por eso escala» | Ningún documento lo dice | «La demanda se queda sin destinatario identificado, sin respuesta oportuna o con acuerdos incumplidos, y la Defensoría asocia eso con escalamiento» |
| Cifras de la base SNCPV o de los balances internos con el nombre del Ministerio | Material interno, sin autorización | Atribuir solo lo público a la Defensoría; lo interno, como experiencia de Juan |
| El valor del contrato DC-050 o sus cláusulas | Interno | Nada |
| La palabra «corrupción» | Regla del pitch. Aparece en documentos internos como causa de incumplimiento, y ahí se queda | «Incumplimiento de acuerdos» |
| «Acuerdos incumplidos son el X % del conflicto» mezclando bases | 5,5 % (Defensoría), 24,5 % (SNCPV sep-nov 2024) y 39 % (de los eventos de política en la presentación de tendencias) son codificaciones distintas | Una sola fuente por lámina, con su denominador |
| Nombres de personas de actas, listas de asistencia o encuestas | Datos personales | Entidades y cargos genéricos |

## 5. Bloque A. Percepción de seguridad (Cifras y Conceptos)

Ficha íntegra del lote A. Las cifras clave quedaron verificadas por Cerebro (parte 9).

### Veredicto sobre lo que Juan recuerda

Juan recuerda: «fueron dos consultorías con encuestas en varias regiones, y la percepción de seguridad se explica principalmente por conflictos de convivencia como riñas, ruido y basuras».

- **Dos consultorías: confirmado, con una pregunta abierta de numeración.** Hay dos mediciones de Cifras y Conceptos (C&C) para la Universidad Industrial de Santander (UIS) y el Ministerio del Interior: la 288-23 (campo dic-2023 a ene-2024, 4.028 encuestas) y una segunda (campo nov-2024, 4.000 encuestas) cuyo archivo se llama «071-24», cuya portada dice «048-24» y cuyo contrato en Downloads es «DC-050 de 2024». Tres números para lo que parece ser la misma consultoría; no lo puedo cerrar con los archivos.
- **Varias regiones: confirmado.** Ocho regiones y 32 ciudades en 2023-24 (288-23, p. PDF 121-122); las mismas ocho regiones en 2024 (071-24, p. 2).
- **«Se explica principalmente por convivencia»: NO está sostenido tal cual. Se matiza.** Lo que el documento dice es otra cosa y más débil: «La seguridad sí se ha deteriorado, pero el descontrol de la convivencia agrava la percepción de seguridad» (288-23, p. PDF 92). Es un título de diapositiva con un esquema (ruido, riñas, basuras, mascotas → «Aumento percepción de seguridad / Copan la labor del policía / Aumentan la desconfianza en las instituciones»), con dos cifras al pie: 70 % «ha tenido problemas con vecinos por ruido, riñas, basuras o mascotas» y 29 % de victimización. **No hay en el informe ni en las tablas de salida una regresión, correlación o cruce que mida cuánto de la percepción explican esos conflictos.** Lo busqué (términos «correlación», «regresión», «determinante», «explica»): cero coincidencias en pp. 91-193. Y hay cifras que lo contradicen en parte:
  - En el mismo informe, el problema más frecuente en el barrio es el hurto a personas, 61 %, por encima de ruido (44 %), riñas (44 %), mascotas (40 %) y basuras (37 %) (p. PDF 99; tabla ponderada, hoja «Tablas ponderadas» fila 1039: 60,6 %).
  - Cuando se le pregunta directamente a la gente «por cuáles de los siguientes aspectos usted se siente inseguro en este lugar», lo primero es «Hay poca policía» con 81,6 %, luego «Existen grupos de delincuentes» 76,2 %, «Por las noticias…» 73,9 % y «Venta de drogas» 70,0 %; «Muchas peleas y escándalos» queda en 58,5 % y «La gente es muy agresiva» en 56,3 % (288-23 Tablas de salida, hoja «Tablas ponderadas», filas 266, 329, 284, 374, 356, 320; reconstruida: proporción «Sí» de cada ítem). Falta confirmar si la base de esa pregunta era todo el que respondió o solo quienes se sienten inseguros; la tabla muestra el total ponderado completo.
  - El borrador previo de C&C (diciembre 2023) atribuye la percepción a otra causa: el atraco «es el principal determinante de los índices de percepción de inseguridad» (ver ficha 5). Es una afirmación sin cifra.
- **Redacción defendible para el producto:** «Los estudios de C&C para el Ministerio documentan que 7 de cada 10 hogares reportan conflictos de convivencia con vecinos y plantean que ese desorden agrava la percepción de inseguridad; no cuantifican cuánta percepción explican».

### Ficha 1. 288-23 Documento final (PDF)

- Ruta: `D:\Min Interior 2023\Cifras y Conceptos\288-23 Documento final.pdf` (193 pp. PDF, 7,8 MB).
- Quién y para quién: Cifras y Conceptos S.A. para la Universidad Industrial de Santander, con logos de UIS y Ministerio del Interior en las diapositivas (p. PDF 121, 124: «Persona natural o jurídica que lo encomendó y fuente de financiación: Universidad Industrial de Santander»). Portada: «288-23 Consultoría especializada: más allá de la percepción de seguridad / Entregable del proyecto / Febrero 2024» (p. 1).
- Objetivo (p. 5): recoger «insumos clave para la posterior discusión y generación de consensos y estrategias que aporten a la implementación de la paz con justicia social, ambiental y económica en el país, en el marco de la seguridad humana».
- Estructura: pp. 1-14 ficha y entregables; pp. 15-84 tres documentos de revisión documental (seguridad humana, política pública; sin datos de encuesta); pp. 85-90 «15 acciones de gobierno»; pp. 91-124 deck de resultados con fichas técnicas; pp. 125-183 mapas de «zonas de alto» riesgo por ciudad; pp. 185-193 tablas.
- **Ficha técnica cuantitativa** (p. PDF 121-122): encuesta presencial en hogares con cuestionario estructurado en dispositivos móviles; población de 18 años y más en cabeceras municipales de 35.000 o más habitantes (listado DANE a 2013); universo 23,9 millones; diseño «probabilístico, multietápico, estratificado de conglomerado de áreas»; muestra 4.028 en 32 ciudades; campo del 7 de diciembre de 2023 al 18 de enero de 2024; 83 encuestadores y 9 supervisores. Muestra por región: Bogotá 778, Caribe 657, Central 457, Oriental 647, Orinoquía-Amazonía 135, Pacífico 265, Valle del Cauca 500, Antioquia 589 (verifiqué la tabla en la imagen: la extracción de texto desalinea las filas). Margen: «error estándar relativo máximo observado 3.0%» para el total, 95 % de confianza «para fenómenos observados en la población con una frecuencia mínima del 25%»; por región alrededor de 5 %, 7,1 % Pacífico y 10 % Orinoquía-Amazonía.
- **Ficha cualitativa** (p. PDF 124): 22 entrevistas a expertos en seguridad y 18 mesas técnicas del 25 de enero al 9 de febrero de 2024; mesas en Bogotá, Buga, Pereira, Itagüí, Jericó, Popayán, Duitama, Sogamoso, Cartagena, Neiva, Bucaramanga y El Espinal; unas 150 personas (p. PDF 10). Inconsistencias internas: el TDR hablaba de 20 entrevistas (p. 6), el listado de la p. 8-9 trae 21 y la ficha dice 22; las 18 mesas aparecen en una tabla de 14 filas (p. 10).
- Datos añadidos: análisis de 49.628 encuestas = 4.028 de este estudio + 9.600 de «Cómo Vamos 2023» + 36.000 de la «Polimétrica» (pp. 13-14, 94).
- **Cifras clave convivencia → percepción** (todas base 4.028 salvo indicación):
  1. 70 % «¿Usted ha tenido problemas con vecinos por ruido, riñas, basuras o mascotas?» Sí; 29 % hogar víctima de delito (p. PDF 92). El 70 % es un compuesto: no lo encontré como tabla propia en «Tablas de salida»; los ítems sueltos sí (ruido 44,3 %, basuras 36,5 %, mascotas 40,0 %, riñas 43,9 %; hoja «Tablas ponderadas», filas 939, 949, 959, 879).
  2. Problemas del barrio «de enero a hoy» (p. 99): hurto a personas 61 %, ruido entre vecinos 44 %, riñas 44 %, consumo de drogas 41 %, agresiones 40 %, mascotas 40 %, hurto de vehículos 40 %, hurto a residencias 37 %, basuras 37 %, portar armas 28 %, violencia intrafamiliar 27 %, irrespeto a la Policía 24 %, amenazas 22 %, extorsiones 15 %. El deck los clasifica por color en «Convivencia» y «Seguridad ciudadana».
  3. 58 % se siente «menos seguro» en su ciudad; 58 % mujeres y 42 % hombres de ese grupo; por región Bogotá 30 %, Caribe 21 %, Oriental 18 % (p. 97). «100% de los expertos afirman que la percepción de seguridad ha empeorado» (entrevistas, p. 97). Tabla: 57,7 % «Menos seguro» (fila 257).
  4. Victimización: 29 % de hogares víctimas de algún delito (p. 107; tabla 29,1 %, fila 1088). Serie «Cómo Vamos» 2016-2023: 24, 25, 25, 21, 24, 23 % (p. 96, verificado en imagen).
  5. Insatisfacción con el espacio público (Cómo Vamos 2023, p. 100): ruido de ciudad 57 %, basuras en la calle 56 %, escombros 54 %, canecas 53 %.
  6. Sanción esperada (Cómo Vamos 2023, p. 108): probabilidad «Baja» de ser castigado por música a alto volumen 60 %, por no recoger excremento de mascotas 67 %.
  7. Embudo de síntesis (p. 115): «La policía está presente y vigila, pero no da abasto» 75 %; «Hay un problema de convivencia» 70 %; «La mitad de la gente no denuncia» 48 %; «No hay consecuencias para las infracciones», con «34% hace justicia a mano propia»; «Si hay un deterioro en la seguridad» 29 %. Son cinco cifras de preguntas distintas puestas en un embudo, no una cascada de la misma población.
- **Qué problemas de convivencia y con qué peso:** ver cifra 2; mal manejo de basuras 37 %, ruido 44 %, riñas 44 %, mascotas 40 %, portar armas 28 %.
- **A qué entidad acude (o no) la gente.** Lo que el estudio mide, con cuidado de no leer más de lo que dice:
  - Presencia en el barrio, no recurrencia (p. PDF 104, verificado en imagen): CAI 45 %, estación de policía 30 % («75%» entre ambos), ICBF 15 %, comisaría de familia 14 %, inspección de policía 11 %, centro de conciliación 5 %, Ejército 4 %, Fiscalía 4 %, gestores de convivencia 4 %, personería municipal 3 %, Defensoría del Pueblo 3 %, jueces 1 %, otra 23 %. Es decir, la entidad civil de convivencia (inspección, comisaría, conciliación, gestores, personería) tiene presencia reportada entre 3 y 14 %.
  - Qué hace la gente para resolver los problemas de la comunidad (pregunta 61, «Tablas de salida», hoja «Tablas ponderadas», filas 862-871): «Acude a las autoridades públicas» 49,8 %; «Cada uno se defiende como puede» 31,0 %; «Algunos vecinos hacen de mediadores y conciliadores» 14,8 %; «No hacen nada» 7,5 %; «Está abandonado el barrio» 5,7 %. La pregunta no distingue a qué autoridad.
  - Confianza (escala 1 a 6, agrupada «Nada / Neutro / Mucho» en la tabla; la regla de agrupación no está explícita): Policía Nacional «Nada» 38,1 %, «Mucho» 22,4 %; Jueces de la República «Nada» 56,7 %; Defensoría del Pueblo «Nada» 47,3 %; Personería municipal «Nada» 47,9 % (filas 771-775, 793-797, 804-808, 815-819).
  - **Equivocarse de puerta: no lo aborda.** Ninguna página mide si la gente lleva su reclamo a la entidad equivocada. Lo más cercano es «No sabía cómo o dónde denunciar» (ver denuncia).
- **Denuncia y confianza institucional** (p. PDF 107, verificado en imagen): 29 % víctimas (base 4.028); «¿Denunció el delito?» No 48 % (base 1.110 víctimas; tabla: No 47,6 %, fila 1098); razón principal de no denunciar (base 525, tabla fila 1105-1116): «Las autoridades no hacen nada» 52 %, «Antes habían denunciado y no pasó nada» 13 % (el deck las suma «65%»), «Ofensas o pérdidas menores» 13 %, «No sabía cómo o dónde denunciar» 11 %, «Lo amenazaban si lo hacía» 4 %, «Los ofensores se podían enterar de la denuncia» 2 %. «Alguna vez en su barrio la comunidad ha castigado a presuntos delincuentes»: Sí 34 % (p. 110).
- **Gestores de convivencia:** 80 % no conoce la propuesta de crear un grupo de funcionarios de gestión de convivencia, 20 % sí (p. 114). Sin embargo en las mesas hay apoyo cualitativo (citas de Cartagena, Jericó y El Espinal, pp. 114 y 118).
- **Recomendaciones del equipo C&C** (pp. 85-90, «15 acciones de gobierno… V6. 01.02.2024», cuatro ejes: convivencia ciudadana, percepción de seguridad, capacidad instalada, judicialización): gestores de convivencia, inspectores de policía móviles, campañas sobre «ruido, mascotas, riñas, basuras y porte de armas» (p. 86), iluminación, 1.000 sonómetros, judicialización de flagrancia, 30 pilotos en 10 ciudades. Texto relevante para la tesis, p. PDF 87: «las basuras, escombros y obras públicas inconclusas o abandonadas son causantes de los bajos niveles de percepción de seguridad». Otra vez es una aseveración, sin tabla que la respalde en el informe.
- Otras citas útiles: «El Registro Nacional de Medidas Correctivas, RNMC, arroja resultados irregulares en las diferentes ciudades país» (p. 86).
- Clasificación: **publicable por forma** (informe final con marca de tres entidades), pero ver advertencia de autorización. Contiene la lista de entrevistados con nombre y cargo (pp. 8-9); no la copio.

### Ficha 2. 288-23 Tablas de salida (xlsx), solo confirmación de cifras

- Ruta: `D:\Min Interior 2023\Cifras y Conceptos\288-23 Tablas de salida.xlsx`. Hojas: «Tablas sin ponderar» y «Tablas ponderadas», 1.261 filas por 50 columnas cada una. Producto del mismo proyecto (entregable «Tablas de salida» del TDR, p. PDF 8 del informe).
- Fecha en las tablas: 20/01/2024; «Base efectiva: 4.028»; datos ponderados por región (nota de pie de cada tabla). Universo ponderado 23.913.377.
- Confirmé en la hoja ponderada: victimización 29,1 % (fila 1088), no denunció 47,6 % (fila 1098), «Las autoridades no hacen nada» 52,4 % (fila 1109), hurto a personas 60,6 % (fila 1039), ruido 44,3 %, riñas 43,9 %, mascotas 40,0 %, basuras 36,5 %. Las cifras del deck coinciden con las tablas.
- Clasificación: **interno** (tablas de trabajo con recuentos).
- Base anonimizada `288-23 BBDD Anonimizada V1.xlsx`: no la abrí; la dimensión del archivo es 4.029 filas por 293 columnas (4.028 encuestas más encabezado) y trae una hoja «Librp de códigos» de 2.871 filas por 5 columnas.

### Ficha 3. 071-24 PPT Entrega Final Cliente (PDF)

- Ruta: `D:\Min Interior 2023\071-24 PPT Entrega Final Cliente.pdf` (38 pp. PDF, 4,3 MB; archivo fechado enero de 2025).
- Quién y para quién: Cifras & Conceptos para la Universidad Industrial de Santander y el Ministerio del Interior. Portada: «Más Allá de la percepción de seguridad / Presentación de resultados - 048-24» (p. 1). Es la segunda medición de la misma encuesta: compara 2023 contra 2024 en casi todas las láminas.
- **Ficha técnica** (p. 2): encuesta presencial en hogares con instrumento estructurado, dispositivo móvil; 4.000 encuestas; campo del 15 al 30 de noviembre de 2024; 117 encuestadores y 13 supervisores; diseño probabilístico, multietápico, estratificado por conglomerados; universo 24,2 millones; calibración por región, tamaño de municipio, edad, sexo y nivel socioeconómico; «error estándar máximo de 2,3% para las estimaciones al total de población, con una confiabilidad del 95% para fenómenos observados en la población con una frecuencia mínima del 30%»; por región entre 5,3 % y 12,9 %. Muestra: Antioquia 541, Bogotá 785, Caribe 666, Central 463, Oriental 650, Orinoquía-Amazonía 134, Pacífico 264, Valle del Cauca 497. Temas del formulario: «Sociodemográficos, convivencia, seguridad, confianza entre la comunidad y las instituciones, problemas de convivencia y gestión de conflictos, delitos y propuestas». Aparece como persona jurídica que lo solicitó «La Universidad Industrial De Santander».
- **Cifras clave 2023 → 2024** (verificadas en imagen donde indico):
  1. Problemas de convivencia en el barrio, «Sí» (p. 26): ruido 44 → 33 %; riñas 40 → 32 %; drogas 41 → 30 %; agresiones 40 → 29 %; mascotas 40 → 29 %; basuras 37 → 26 %; portar armas 28 → 19 %; irrespeto a la Policía 24 → 18 %. Anomalía: violencia intrafamiliar figura 12 % en 2023, pero el informe 288-23 dio 27 % (p. PDF 99); parece error de transcripción, no lo uso.
  2. «Menos seguro» en la ciudad: 58 % (2023) y 57 % (2024) (p. 15).
  3. Victimización «en el último año»: 28 % → 18 %; denunció: 53 % → 49 % (p. 32, verificado). Ojo: el 288-23 dijo 29 % y la pregunta cambia de periodo entre informes («en el último año» vs «de enero a hoy»).
  4. Qué hace la gente para gestionar los conflictos del barrio (p. 25, verificado): acude a las autoridades públicas 50 → 47 %; cada uno se defiende como puede 31 → 31 %; vecinos mediadores 15 → 17 %; no hacen nada 7 → 8 %.
  5. **Cómo gestionó el conflicto quien lo tuvo** (pp. 27-30, verificado ruidos): ruido: «Acudió a la Policía» 43 %, diálogo 28 %, guardó silencio 20 %, mediación comunitaria 8 %, acciones legales 2 %, «Acudió a un gestor para la vida» 2 %; riñas: Policía 49 %, diálogo 23 %, silencio 14 %, mediación 5 %, gestor 0 %; mascotas: diálogo 50 %, silencio 24 %, Policía 11 %, mediación 10 %, gestor 1 %; basuras: diálogo 41 %, silencio 25 %, mediación 17 %, Policía 12 %, gestor 1 %. Mejora posterior del conflicto: 57 % ruido, 58 % riñas, 51 % mascotas, 52 % basuras.
  6. Entidades con presencia en el barrio (p. 22): CAI 43 %, estación de policía 32 %, ICBF 13 %, comisaría de familia 11 %, inspección de policía 12 %, centro de conciliación 6 %, gestores 4 %, Fiscalía 4 %, personería 2 %, Defensoría 2 %, jueces 1 %.
  7. Razones para no denunciar (p. 33, verificado): «Antes habían denunciado y no paso nada» 14 → 17 %; «Ofensas o pérdidas menores» 13 → 11 %; «Lo amenazaban si lo hacia» 4 → 3 %. La lámina de 2024 omite las opciones «Las autoridades no hacen nada» y «No sabía cómo o dónde denunciar».
  8. Propuestas que mejorarían la seguridad y convivencia del barrio, 2024 (p. 36): programas en colegios, iluminación y alarmas comunitarias encabezan; «Aumentar los gestores de convivencia» 11 %; conocimiento de los gestores 20 % sí / 80 % no (p. 37).
- **A quién acude:** la evidencia más directa del lote. Para ruido y riñas, la Policía es el primer canal declarado (43 y 49 %); para mascotas y basuras, el diálogo directo. Las figuras civiles diseñadas para esto aparecen en 0 a 2 % (gestores) y 5 a 17 % (mediación comunitaria). El deck no dice por qué ni qué esperaba la gente; no mide si acudir a la Policía era lo correcto o si debió ir a una inspección o comisaría.
- **Equivocarse de entidad: no lo aborda.**
- Clasificación: **publicable por forma** (presentación «Entrega Final Cliente»), con la advertencia de autorización.

### Ficha 4. DC_050_2024_Cifras_y_conceptos.pdf (contrato)

- Ruta: `C:\Users\juanf\Downloads\DC_050_2024_Cifras_y_conceptos.pdf` (5 pp.).
- Qué es: contrato DC-050 de 2024 entre la Universidad Industrial de Santander y Cifras y Conceptos S.A.S., firmado el 25 de octubre de 2024 (p. 5), derivado del Contrato Interadministrativo No. 1742 de 2024 entre la Nación (Ministerio del Interior) y la UIS (pp. 1-2). Objeto: «Realizar un documento técnico en el que se desarrollen metodologías cuantitativas y cualitativas sobre la percepción de seguridad en el país» (p. 2). Plazo 37 días calendario; tres pagos parciales; valor global de $476.000.000 incluido IVA (p. 2). Obligación: encuestas a población general en territorios priorizados y análisis «descriptivo y exploratorio» con «modelamiento e interpretación» (p. 2). Cierra el vacío de «quién encomendó»: Mininterior → UIS → C&C.
- **Cláusulas que condicionan el uso público** (verbatim): cláusula catorce, el contratista «requerirá de previa autorización de la UNIVERSIDAD» para «el uso y difusión de los resultados»; cláusula quince, la información y documentos producidos «son de propiedad de la UNIVERSIDAD, por lo cual su divulgación a terceros, deberá contar con la previa autorización» (p. 4).
- Clasificación: **interno**. No publicar el valor del contrato ni citar cláusulas sin criterio.

### Ficha 5. 20 acciones de gobierno… C&C V4 21.12.2023 (docx)

- Ruta: `D:\Min Interior 2023\Cifras y Conceptos\20 acciones de gobierno para mejorar la convivencia y seguridad ciudadana. C&C. V4. 21.12.2023 (1).docx`. Sin numeración de página (documento corto; cito por sección). Sin notas al pie; una imagen: la matriz de seis estrategias (convivencia, percepción, capacidad instalada, judicialización, justicia restaurativa, resocialización) con sus productos.
- Autor y fecha: «Cifras y Conceptos. Bogotá DC. 21.12.2023». Borrador de política (versión 4) previo al informe; en el informe final se redujo a 15 acciones.
- Hallazgos con cita:
  - Sección «Pruebas piloto municipales y distritales de prevención y lucha contra el hurto a personas -atraco-»: el atraco «es el principal determinante de los índices de percepción de inseguridad». Contrasta con el título del informe final, que sube la convivencia al primer plano. Sin cifra ni fuente; no es un hallazgo de encuesta.
  - Sección «Campañas de difusión…»: los comportamientos contrarios a la convivencia en los principales centros urbanos son «riñas, ruido, porte de armas y consumo de sustancias sicoactivas en el espacio público» (en el informe final la lista cambia a ruido, mascotas, riñas, basuras y porte de armas).
  - Propone inspecciones de policía móviles y gestores de convivencia para agilizar «la solución de controversias por cuenta de los comportamientos contrarios a la convivencia».
- No habla de a quién acude la gente ni de denuncia.
- Clasificación: **interno** (borrador V4).

### Ficha 6. Act 6 - Encuestas percepción Oct 2024 - SNCPV (PDF)

- Ruta: `C:\Users\juanf\Downloads\drive-download-20250116T174228Z-001\Act 6 - Encuestas percepción Oct 2024 - SNCPV.pdf` (10 pp. con una vacía).
- Quién y qué es: resumen de la propia estructura SNCPV («MINISTERIO DEL INTERIOR – UNIVERSIDAD INDUSTRIAL DE SANTANDER / SISTEMA NACIONAL DE CONVIVENCIA PARA LA VIDA -SNCPV- / OCTUBRE 2024») de **dos encuestas de terceros**, no de Cifras y Conceptos: Invamer Poll #163 e ICP-Yan Haas «Sabemos La Opinión Ciudadana #003», en seis ciudades (Bogotá, Medellín, Cali, Barranquilla, Cartagena, Bucaramanga) (p. 1). El documento no trae ficha técnica de las encuestas ni autor.
- Contenido: aprobación presidencial, golpe de Estado, fraude electoral, marchas, favorabilidad de instituciones. Casi todo es político y electoral.
- Cifras utilizables para confianza institucional (p. 1 y 9, atribuidas a Invamer octubre 2024): inseguridad «Empeorando 80% - Mejorando 11%»; favorabilidad de la Policía «53% favorable – 43% desfavorable»; Fiscalía General «32% favorable – 60% desfavorable»; Procuraduría «38% favorable – 46% desfavorable»; Fuerzas Militares 65 %.
- No trata convivencia, riñas, ruido ni a quién acudir.
- Clasificación: **interno** (documento de trabajo; contenido de coyuntura política que no debe viajar al repositorio público).

### Síntesis del Bloque A (5 líneas)

1. Dos mediciones de C&C para UIS y Mininterior (2023-24 y nov-2024), nacionales, 8 regiones, ~4.000 encuestas cada una; documentadas con ficha técnica completa.
2. Confirman que los conflictos de convivencia son masivos (70 % reporta algún problema con vecinos; ruido y riñas 44 %) y los presentan como un agravante de la percepción de inseguridad.
3. No demuestran que la expliquen «principalmente»: no hay modelo, el hurto a personas (61 %) es más frecuente, y la pregunta directa sobre por qué se siente inseguro pone primero «poca policía» (82 %) y los grupos delincuenciales (76 %).
4. Sobre dónde acude la gente: la Policía es el primer canal declarado en ruido (43 %) y riñas (49 %); gestores y mediación son marginales (0 a 17 %); la mitad de las víctimas no denuncia y 52 % de ellas dice que las autoridades no hacen nada, 11 % que no sabía cómo o dónde. Que la gente lleve el reclamo a la entidad equivocada: no lo aborda ningún documento.
5. Advertencia de uso: el contrato DC-050 exige autorización previa de la UIS para difundir resultados; antes de citar cifras en un repositorio público, pedir visto bueno a Mininterior o UIS.

## 6. Bloque B. Tendencias, causas y escalamiento

Fichas íntegras del lote B, documento por documento, y su síntesis.

Convención: las comillas son texto literal del archivo indicado (con página del PDF o sección). Lo que va sin comillas es paráfrasis mía. «No lo aborda» significa que busqué el asunto y no aparece.

### Ficha 1. Presentación «Análisis de tendencias de la movilización en Colombia 2024»

- Archivo: `C:\Users\juanf\Downloads\PRESENTACION TENDENCIAS  (1).pptx.pdf` (82 páginas).
- Autor/entidad: SNCPV, Mininterior (sin autor individual). Fecha de portada: «29 noviembre 2024». Periodo: «15 ene- 15 nov del 2024» (p.66). Fuentes: «registrados por el equipo territorial y datos suministrados por la Defensoría del Pueblo» (p.66).
- Clasificación: **interno** (presentación de trabajo; sin marca de publicación).
- Cifras: 4.216 eventos en 32 departamentos y Bogotá (p.59 y p.62); 4.162 con condición definida, 54 sin categoría, que la propia presentación llama «alerta metodológica» (p.62). Concentración: Bogotá 365 (8,65%); Bogotá, Santander, Meta y Antioquia suman 1.055 (25,02%); ocho departamentos más Bogotá suman 49,59% (p.59, diapositiva «URBANIZACIÓN DE LAS PROTESTAS»). Gráfico por departamento (p.19): Bogotá 365, Santander 236, Meta 230, Antioquia 224, Huila 219, La Guajira 217, Valle 217, Cundinamarca 204, Atlántico 179, Cauca 158. Aviso: las diapositivas por departamento dan otros totales (Bogotá 346 p.51, Santander 230 p.28, Antioquia 223 p.29, Meta 218 p.40): inconsistencia interna.
- Causas generadoras (p.60): servicios públicos 1.189 (28,56%), política/gobernabilidad/gobernanza 879 (21,11%), socioambientales 719 (17,27%), suman 66,94%. Luego laborales 608 (p.78), convivencia 224 (p.79), diferenciales/DDHH 146 (p.80); económicos 2,78% y DDHH 1,94% (p.61). Servicios públicos: «sugiere una profunda insatisfacción ciudadana con la capacidad del Estado y de los actores privados para garantizar derechos básicos» (p.60). Socioambiental: hidrocarburos 344 (47,8%) (p.68); uso y control de bienes de la naturaleza 157 (21,58%) (p.70); cambio climático 70 (9,73%), con la nota «conflictividad latente» (p.72).
- Escalamiento y respuesta institucional: «343 eventos (39,02%) relacionados con acuerdos incumplidos durante el periodo de análisis (15 ene- 15 nov del 2024)» (p.66). Ojo con el denominador: 343/879 = 39,02% (reconstruida), o sea es el 39% de los eventos de política y gobernabilidad y no de los 4.216 (serían 8,1%, reconstruida). La misma página: «De lo anterior es posible afirmar la tendencia de urbanización de la protesta por un lado, por otro lado que los acuerdos incumplidos siguen siendo una constante como motivo de movilización por lo tanto el seguimiento a mesas de diálogo y acuerdos se hace apremiante.» Define política y gobernabilidad como «la capacidad, o incapacidad del Estado para ofrecer mecanismos efectivos de participación y reconocimiento» e incluye «acuerdos incumplidos por parte del gobierno» (pp.60 a 66). Socioambiental: «La falta de mecanismos efectivos para tratar y gestionar estas tensiones puede perpetuar un ciclo de descontento social» (p.68). Pobreza vs conflicto: correlación -0,368, «no es lineal ni determinística» (p.54); en La Guajira, «las demandas sociales no resueltas, especialmente en comunidades vulnerables, pueden escalar en tensiones visibles» (p.55).
- Recomendaciones: p.81 «Ampliar el análisis hacia las conflictividades latentes ... prevención de escalamiento de conflictos»; p.82 «Institucionalizar el Diálogo Social: Crear espacios permanentes de diálogo entre el gobierno y los movimientos sociales», «Atender Demandas Estructurales», «Monitorear los Avances»; p.11 «Diálogo Abierto: Crear mesas permanentes de diálogo con los sectores movilizados para atender sus demandas de manera efectiva».
- Entidad demandada o competente: no hay cuadro de entidades demandadas. «Demanda que no llega a la entidad competente»: no lo aborda. «Entidad que no responde»: no lo aborda como tal (solo la formulación general de incapacidad del Estado, p.60).
- No legible: las pp.74 a 77 son imágenes (desastres naturales, UNGRD); no extraje cifras de ahí.

### Ficha 2. «Conflictividades latentes y manifiestas en Colombia»

- Archivo: `D:\Min Interior 2023\Documentos técnicos SNCPV\Documentos técnicos proyecto 2024 - 2\INSUMOS TÉCNICOS\final conflictividades latentes y manifiestas 20-02-2024.pdf` (37 páginas).
- Autor/entidad: SNCPV («Elaboración propia del SNCPV»). Fecha: 20-02-2024 (por el nombre del archivo). Periodo: reportes de gestores de «noviembre y diciembre de 2023 y enero de 2024» (p.4).
- Clasificación: **interno / por confirmar** (documento final de trabajo; no hay evidencia de publicación).
- Tipología: distingue conflicto latente y manifiesto, con características de simultaneidad, alternancia, intersección y duplicidad/multiplicidad (p.10); condiciones generadoras con casos.
- Cifras: 117 conflictos latentes de servicios públicos, 21 en el Caribe (p.20: «hemos identificado y hecho seguimiento a 117 conflictos latentes»); Boyacá: 9 municipios con conflictos laborales latentes y 63 socioambientales (p.24); en enero de 2024, de 161 manifestaciones reportadas, 56 bloqueos y 51 plantones (p.29).
- Causas: servicios públicos leídos como «abandono gubernamental»; «la ruptura de los vínculos de confianza con el Estado y el gobierno generados por la falta de acceso a servicios públicos se relaciona directamente con la generación de nuevos conflictos de carácter político y de gobernabilidad» (p.21). Corrupción: «genera incapacidad institucional de respuesta y pérdida de confianza en el Estado» (p.20).
- Factores y momentos de escalamiento (latente a manifiesto, petición a protesta):
  - «En los lugares en los cuales las problemáticas tienen sistematicidad en relación con los acuerdos incumplidos, o culturalmente la violencia sea de mayor estabilidad, es mayor la posibilidad de que se recurra a la violencia o a las acciones de hecho; todo dependerá, de la cultura de la movilización territorial, las características del territorio y las formas de respuesta de la institucionalidad.» (p.8)
  - Los socioambientales «pueden permanecer latentes por mucho tiempo y en momentos escalar incluso hasta la violencia física» (p.17).
  - Territorios distantes: «se hace más efectiva la movilización por medio de las vías de hecho» (p.9).
  - Bloqueos y plantones como respuesta a la falta de canales: «Cuando las vías institucionales para la participación y la concertación no funcionan, la protesta social se convierte en una alternativa para expresar las necesidades y demandas de la población.» (p.31, sección 4.6). Sección 4.5 (p.31): bloqueos y plantones «obligan a tomar medidas para resolver los problemas que generan la protesta». Sección 4.7 (p.32): «estas acciones pueden ser la única forma que tienen estas comunidades de ser escuchadas por las autoridades».
  - **Sección 4.8 (p.32):** «una de las condiciones más recurrentes en la generación de conflictos sociales en Colombia está vinculada directamente con el incumplimiento de acuerdos por parte del Estado y sus instituciones. Esta situación genera una perdida de confianza en los mecanismos de diálogo y concertación, incentivando a los actores sociales que desean manifestar sus inconformidades y desacuerdos, a tomar las vías de hecho para el alcance de sus metas.»
- Respuesta institucional (testimonios de los gestores): sección 3.2, pp.19-20: incumplimientos de acuerdos mayormente departamentales; en Arauca por incentivos deportivos por ordenanza; el incumplimiento «no provienen exclusivamente de la falta de voluntad política o capacidad operativa de las instituciones estatales» sino también de corrupción. Mesa de damnificados de Mocoa: «los entes correspondientes incumplen, no atienden y aparte evaden realizar las acciones necesarias para y con la comunidad» (p.20, cita de la matriz de gestores). Comunidad LGBTIQ+: «no hay reacción por parte de esas entidades» y la impunidad o falta de seguimiento a la denuncia «indica un conflicto latente» (p.23). Putumayo: «ha sido muy pasiva la participación de las entidades, lo cual genera desconfianza» (p.27). Casanare: «toma pacífica» de la Red Salud ante el incumplimiento de Capresoca en los giros, unos 300 empleados y 900 contratistas (p.25). Río de Oro, Cesar: mesa entre trabajadores, comunidad y ANH con el SNCPV como «garantes del proceso de negociación y cumplimiento de acuerdos» (pp.24-25). Dosquebradas: «desprotegidos y abandonados por la fuerza pública» (p.26). Organizaciones no reconocidas por el Mininterior (COCONEBO, cabildos y JAC de Montería) (p.28).
- Recomendaciones (pp.33-35): rehabilitar los canales de diálogo, «debilitados y deslegitimados entre otras, por la corrupción y el incumplimiento de acuerdos entre ellos» (p.33); observatorios locales; protocolos con medios (p.34: el discurso mediático «incide en mayor medida en la generación de acciones violentas»); formación de gestores. Calidad del dato: «prejuicios ideológicos y morales» (p.35).
- Demanda que no llega a la entidad competente como causa de escalamiento: no lo aborda. Entidad que no responde: sí, como testimonio (pp.20, 23, 27) y como factor (4.6, 4.7). Acuerdos incumplidos: sí, literal (p.8, p.10, p.32).

### Ficha 3. «Documento técnico: ítems de análisis y caracterización de actores...»

- Archivo: mismo directorio que la ficha 2, `Documento Tecnico Items y Categorias de analisis conflictividad.pdf` (47 páginas).
- Autor/entidad: «Equipo de investigación SNCPV - Observatorio de Conflictividad». Sin fecha en portada; taller COATS del 27-oct-2023 dentro del texto.
- Clasificación: **interno** (documento metodológico de trabajo).
- Contenido: seis ítems de análisis: condiciones generadoras (pp.21-22), acciones (pp.22-23), territorialidad (p.24), estado latente/manifiesto (pp.24-25), etapas gestión/tratamiento/transformación («no son lineales», pp.25-26; el tratamiento incluye «desescalamiento de las tensiones», p.26) y actores (pp.27-31). Acuerdos incumplidos definidos como «los que se generan por el incumplimiento acuerdos pactados con el gobierno nacional en el marco de mesas de dialogo o en campaña» (pp.21-22).
- Escalamiento: marco de Galtung con las tres violencias («escalamiento de los conflictos», p.7; «evitar el escalamiento de las tres violencias», p.9). Sobre el estallido de 2019 a 2021: «las demandas de los manifestantes evolucionaron ante la falta de diálogo del gobierno central. Se revelaron incumplimientos de acuerdos y rechazos a proyectos legislativos.» (p.30). El estallido alcanzó 404 municipios, cerca de 36% (p.24, dato del documento).
- Respuesta institucional: taller con instituciones (pp.33-36): «Tenemos muy buenos sistemas de información, pero desarticulados»; «La articulación interinstitucional se da en momentos y en torno a problemáticas específicas (se activa y desactiva)»; propuesta de «Informar a la comunidad de las entidades acerca de cuáles son las competencias de las entidades» (p.35). Es una propuesta, no se presenta como causa de escalamiento.
- Demanda que no llega a la entidad competente como causa de escalamiento: no lo aborda (solo la propuesta de informar competencias). Entidad que no responde: no lo aborda como causa; sí la desarticulación interinstitucional.
- Nota de lectura: leí portada, índice, introducción (pp.6-9), ítems (pp.20-31), partes del taller (pp.34-36) y recomendaciones (p.43); el resto es marco teórico y anexos.

### Ficha 4. Informe anual de conflictos sociales manifiestos, enero a diciembre de 2023

- Archivo: `D:\Min Interior 2023\INFORME ANUAL CONFLICTIVIDAD 2023  28-02-24 DEFENSORIA.pdf`.
- Autor/entidad: Defensoría del Pueblo, Delegada para la Prevención y la Transformación de la Conflictividad Social; «© Defensoría del Pueblo 2024» (p.2). Periodo: 2023 completo.
- Clasificación: **publicable** (informe institucional con derechos de autor y fecha de edición).
- Cifras: 2.046 eventos en 2023 frente a 1.427 en 2022, +43% (p.13); IV trimestre 796 (+82%); octubre 329 (+106%) (p.14). Mecanismos (p.24): bloqueos 38% (774), plantones 33% (677), marchas 11% (224), disturbios 6% (116), paros cívicos 5% (105), ocupaciones 3%; los bloqueos crecieron 62% frente a 2022. Tipos de conflicto (p.29): laborales 18% (360), educación 12% (240), presencia/inversión estatal 11% (232), políticos 11% (220), servicios públicos 10% (214), vida y seguridad 9% (191), transporte 9% (176), tierra/vivienda 5%, ambientales 5%. Territorio (p.55): 446 municipios, 31 departamentos más Bogotá; Andina 32%, Caribe 32%, Bogotá 13%, Pacífico 13%, Orinoquía 6%, Amazonía 2%.
- A quién se dirigen las demandas (única cuantificación hallada en todo el lote, p.54): «principalmente a los gobiernos municipales (26%), a distintas entidades del Gobierno Nacional (18%), a empresas (10%), a Organismos electorales (7%), al gobierno departamental (6 %), al Gobierno Nacional y Municipal (4%), a entes autónomos (3%)».
- Factores de escalamiento: el aumento «ha estado relacionada con las demandas de atención y por incumplimientos a los compromisos acordados en las mesas de diálogo para resolver necesidades estructurales y urgentes» (p.14). «las comunidades y organizaciones sociales movilizadas reconocen el valor del diálogo, pero al mismo tiempo desconfían de la institucionalidad por los constantes incumplimientos a los acuerdos y compromisos suscritos.» (p.9). Contrapeso: «En la mayoría de los casos, las protestas y conflictos ocurridos durante el año 2023, se resolvieron a través de las vías del diálogo y los acuerdos» (p.5).
- Respuesta institucional (pp.39-44): 244 espacios de diálogo en 2023 frente a 144 en 2022 (+69%), en 101 municipios de 25 departamentos; temas: presencia/inversión estatal 30%, laborales 11%, tierra 8% (p.39). La Defensoría busca que se «reaccione de manera temprana para impulsar ante las instituciones y autoridades competentes los espacios de diálogo ... prevenir el escalamiento del conflicto» (p.39). Casos: Arauca educación, con acuerdo con Mineducación y levantamiento de bloqueos (p.42); Urabá, bloqueos por «el incumplimiento por parte del Gobierno en su mantenimiento» de la vía, con INVÍAS (p.42); pueblos indígenas del Valle piden un decreto que cree «un mecanismo de diálogo directo y vinculante ... con el que puedan revisar el cumplimiento de los acuerdos pactados» (p.42); Parex/Saravena: «Dado que varios de los puntos superan el alcance de la empresa, a los espacios han sido convocadas otras entidades del orden nacional que puedan atender temas relacionados con garantías del derecho a la manifestación, medio ambiente, educación, trabajo e inversión social» (p.43); Vía al Llano: «impulsado el cumplimiento de acuerdos por parte de las diferentes entidades del Estado y la concesionaria» (p.44).
- Recomendaciones al Mininterior (pp.57-58): «realizar las articulaciones requeridas para que se instalen de manera oportuna los espacios de diálogo demandados por las comunidades y que estos cuenten con la participación de las entidades gubernamentales relacionadas con las problemáticas»; «hacer un seguimiento riguroso y oportuno del cumplimiento de los acuerdos ... Lo anterior, con el objetivo de prevenir el escalamiento de conflictividades sustentadas en posibles incumplimientos o bajos avances»; p.58, presencia de funcionarios «con poder de decisión y disponibilidad de tiempo».
- Propósito del observatorio (pp.10-11): «advertir el escalamiento de los mismos a situaciones de crisis y violencia». Límite: el informe solo contiene eventos conocidos por la institución (nota, p.7).
- Demanda que no llega a la entidad competente: no lo aborda como causa de escalamiento; el informe describe lo contrario, que la Defensoría convoca a las entidades competentes (pp.39, 43). Entidad que no responde: lo aborda por el lado de incumplimiento y demora de los espacios de diálogo (pp.9, 14, 57).
- No leí en detalle: pronóstico 2024 (pp.45-53) y pp.55-56.

### Ficha 5. Informe trimestral de conflictos sociales manifiestos, enero a marzo de 2025

- Archivo: `D:\Min Interior 2023\Informe Primer Trimestre  2025 Conflictos Sociales Manifiestos DEFENSORIA.pdf` (9 páginas, leído completo).
- Autor/entidad: Defensoría del Pueblo. Periodo: enero a marzo de 2025.
- Clasificación: **publicable**.
- Cifras: 817 eventos frente a 748 del primer trimestre de 2024, +9% (p.1); 11 eventos nacionales; 276 municipios en 30 departamentos más Bogotá (13%). Tipos (p.6): laborales 20%, presencia/inversión estatal 13%, educación 12%, vida y seguridad 10%, servicios públicos 10%, salud 7%, transporte 7%; aumentos: predial 400%, carcelarios 400%, presencia/inversión 296%, salud 200%. Mecanismos (p.7): plantones 42%, bloqueos 37%, marchas 5%; gráfico p.8: plantones 374 (2025) vs 346 (2024), bloqueos 260 vs 306. Actores (p.8): ciudadanía 26%, comunidad educativa 17%, trabajadores y sindicatos 13%. La Defensoría estuvo en 70 espacios de diálogo (p.8).
- Es el documento más directo sobre escalamiento por incumplimiento y falta de respuesta. Citas literales:
  - p.2, arroceros: «presunta falta de respuesta por parte del Gobierno Nacional»; los acuerdos firmados el 12 de marzo en El Espinal «no han sido ejecutados a la fecha ... podrían retomarse las movilizaciones en el corto plazo».
  - p.3, mesa minera: «reclamos por el incumplimiento de compromisos pactados en años anteriores»; «La situación en el nordeste Antioqueño escaló el 24 de marzo ... denunciaron no solo el incumplimiento de los acuerdos, sino también atropellos por parte de la Fuerza Pública»; «falta de inclusión en los procesos de diálogo».
  - p.4: «Diversas comunidades han protagonizado manifestaciones debido al incumplimiento o retraso en acuerdos por parte de entidades nacionales y departamentales, lo que subraya la necesidad de una atención inmediata para evitar la escalada de conflictos.» Canal del Dique: «Exigieron a las autoridades competentes la pronta reactivación y cumplimiento de los compromisos». Peajes ANI/Autopistas del Caribe: más de 100 días de protesta en San Luis de Gaceno.
  - p.5: organizaciones étnicas, «incumplimiento de compromisos por parte del Ministerio del Interior».
  - p.9: manifestaciones «habrían logrado reducirse mediante el diálogo en los años 2023 y 2024, pero donde los actores consideran que se han presentado incumplimientos por parte de las autoridades, lo que llevó a nuevos escenarios de manifestación»; «comunidades campesinas e indígenas han protestado por el incumplimiento de acuerdos por parte de entidades estatales, lo que refleja una crisis de confianza institucional. La ausencia de respuestas oportunas ha generado un riesgo creciente de escalamiento de los conflictos locales.»
  - Contrapunto: «la mayoría de las expresiones ... son manifestaciones de carácter pacífico y en una menor proporción se presentó una escalada a situaciones de violencia» (p.9; disturbios 1%).
- Demanda que no llega a la entidad competente: no lo aborda. Entidad que no responde: sí (pp.2, 9). Acuerdos incumplidos: sí, es el eje del informe.

### Ficha 6. «Balance general de conflictividad manifiesta en base a Defensoría 2024» (febrero a agosto)

- Archivo: `D:\Min Interior 2023\Banace General CM en base a DP 2024.docx` (212 líneas, 8 tablas, 22 imágenes; una nota al pie leída).
- Autor/entidad: Equipo de Investigación SNCPV, sobre «21 reportes semanales proporcionados por la Defensoría del Pueblo»; 1.682 eventos. Es el informe narrativo de la base descrita en la Parte 1.
- Clasificación: **interno** (documento de trabajo del equipo, sin marca de publicación).
- Cifras: regiones: Caribe 533, Centro 465, Pacífico 249, Nororiente 185, Noroccidente 178, Amazorinoquía 45; Bogotá 171 (36% de la región Centro), Antioquia 116 (6,9%), Atlántico 97, Cauca 92; Vaupés único departamento sin eventos. Causas: 686, 332, 214, 106, 93 (iguales a mis conteos de la Parte 1). Mecanismos: plantones 629 (37%) y bloqueos 606 (36%), 70% del total. Servicios públicos, acuerdos incumplidos, socioambiental y económicos se expresan sobre todo por bloqueo; sociolaborales, política y gobernabilidad y convivencia, por plantón. Acuerdos incumplidos: el Pacífico es la tercera región con 27 eventos.
- Factores de escalamiento (cita clave): «esta categoría es de vital importancia porque refleja las acciones de cumplimiento de compromisos adquiridos por el Estado, para la gestión y tratamiento de una conflictividad, en la medida en que dichos compromisos se rompan el conflicto puede escalar en acciones que complejizan la transformación de las condiciones generadoras.»
- Centralización: «Es posible afirmar que, existe una tendencia de centralizar las demandas y las acciones manifiestas en la capital ... aunque las reivindicaciones y demandas obedezcan a una territorialidad del conflicto en un departamento de otra región ... la tendencia es a desplazarse hasta la capital»; «la capacidad institucional para resolver las demandas sociales es identificada con la centralidad que tiene Bogotá en la toma de decisiones».
- Entidad demandada (lo más cercano a la pregunta): en educación y salud, «la población que realiza la reclamación, identifica a los actores a quienes compete atender la reclamación», frente a reclamaciones donde «el desconocimiento no remite información sobre a quiénes se dirige la solicitud o en donde en genérico al Gobierno o autoridad local ...». Calidad del dato: «1,076 eventos en los que no se identifica ningún actor institucional concreto. Solo en 408 eventos se vinculan actores institucionales específicos». Atención: no coincide con mi conteo de 606 eventos con dato en la columna de actores institucionales (Parte 1); son criterios distintos y hay que decidir cuál se cita. El documento lanza una hipótesis, no un hallazgo: la «frecuente ausencia de actores institucionales claramente identificados ... podría indicar una falta de visibilidad o una insuficiente intervención de las instituciones en la resolución de estos problemas». Sobre salud, las demandas podrían servir «de insumo para la Superintendencia de salud» «en caso de permitir un reporte interinstitucional y articulado». Conclusión: «Es necesario analizar los modos de exigibilidad que desarrolla la ciudadanía ... el debilitamiento de los mecanismos cercanos para dar resolución a las diversas tensiones señaladas.» Amazorinoquía con pocos eventos: «podrían solapar conflictividades latentes».
- Demanda que no llega a la entidad competente como causa de escalamiento: el documento toca el tema sin afirmarlo como causa. Documenta reclamaciones sin destinatario identificado y centralización en Bogotá, pero no dice que eso haga escalar el conflicto. Queda como «aborda el síntoma, no el mecanismo».
- No inspeccionado: las 22 imágenes (gráficos); las cifras de tablas ya coinciden con la base.

### Ficha 7. «Balance conflictividad manifiesta febrero-agosto 2024»

- Archivo: `D:\Min Interior 2023\BALANCE CONFLICTIVIDAD MANIFIESTA FEBRERO-AGOSTO 2024.docx` (58 líneas, 2 tablas, 4 gráficos y 1 imagen).
- Autor/entidad: equipo de investigación (sin firma). «Fuente: Boletines semanales Defensoría». Clasificación: **interno** (borrador de la ficha 6).
- Cifras: tabla por departamento (Bogotá 171, Antioquia 116, Atlántico 97, Cauca 92...; incluye N.E. 27 y una fila duplicada de Guainía) y tabla de causas 686/332/214/106/93/79/61/41/38/31 (suma 1.681, una menos que 1.682).
- Termina con el encabezado «Conflictividad manifiesta en el Cauca». El gráfico asociado (leído del XML incrustado) trae, en este orden: servicios públicos 31, política y gobernabilidad 14, acuerdos incumplidos 13, laborales 12, convivencia 8, N.E 7, económicos 3, socioambiental 2, género 1, raza 1; suman 92, igual que Cauca en la tabla (reconstruida; acuerdos incumplidos es la tercera causa en Cauca, 14%).
- Escalamiento y respuesta institucional: no lo aborda (no hay análisis narrativo). La imagen única es el logo del Ministerio.

### Ficha 8. «Balance de conflictividad manifiesta (consolidado SNCPV)»

- Archivo: `C:\Users\juanf\Downloads\Balance_Conflictividad_SNCPV.docx` (93 líneas, 8 tablas, 6 imágenes no inspeccionadas).
- Autor/entidad: SNCPV; basado en el archivo «MANIFIESTA – 29-abr-2025». Clasificación: **interno**.
- Inconsistencias: «Horizonte temporal 2024 – abr-2026» (el insumo es de abril de 2025) y «36 departamentos» (hay 32 más Bogotá).
- Cifras (161 eventos validados): Casanare 27 (16,8%), Meta 15, Santander 13, Antioquia 13, Putumayo 12, Norte de Santander 9, que suman 55%; bloqueos 93 (57,8%), paros 18 (11,2%), instalación de mesas 13 (8,1%); de hecho 133 (82,6%) frente a de derecho 23 (14,3%); estado inactiva 86 (53,4%), activa 70 (43,5%), en seguimiento/acuerdos 1 (0,6%); continuidad sostenida 60 (37,3%); duración mediana 2 días, media 460, máximo 9.125 días (124 casos).
- Lecturas clave (literales): «El 82 % de las manifestaciones se desarrolla 'de hecho', lo que subraya la necesidad de mediación temprana antes de la materialización de bloqueos.»; «Solo 1 conflicto pasó a fase formal de seguimiento/acuerdo: brecha significativa entre la instalación de mesas y la implementación efectiva de rutas de solución.» Recomienda mesas exprés de máximo 48 horas en los seis departamentos críticos y un módulo de seguimiento de acuerdos con alertas («hoy solo 0.6 % de conflictos llegan a esta fase»).
- Mecanismo causal de escalamiento: no lo aborda. Sí deja evidencia cuantitativa de la brecha entre mesa instalada y acuerdo cumplido (1 de 161).

### Ficha 9. COATS No. 38 (balance 2023) y COATS No. 55

**9a. COATS No. 38 «Balance 2023» (diciembre de 2023)**
- Archivo: `D:\Min Interior 2023\Documentos técnicos SNCPV\Documentos técnicos proyecto 2024 - 2\INSUMOS TÉCNICOS\COATS No 38 Balance 2023.pdf` (22 páginas; el texto sale parcial, así que leí también las imágenes de las pp.8, 9, 20 y 21).
- Autor/entidad: Mininterior (SNCPV, espacio COATS). Fecha: «DIC 2023». Clasificación: **interno** (presentación de sesión; lleva logo institucional pero no es un informe publicado).
- Contenido: objetivo de balance de las sesiones 2023; fases del conflicto latencia, manifestación, escalamiento, des escalamiento, acuerdo, «Fuente: Elaboración propia basado en Barrios (2021)» (p.9); seis ítems de análisis (p.8); etapas gestión, tratamiento y transformación (p.10).
- Respuesta institucional (literal, p.6): «Las entidades del Gobierno Nacional cuentan con estrategias para la gestión, el tratamiento y la transformación de las conflictividades. Sin embargo, la comunicación interinstitucional era limitada y sucedía para casos específicos.» Y «En varios momentos el tejido comunitario ha solicitado la presencia articulada del Gobierno para la gestión articulada de sus requerimientos.» (p.6). Autocrítica (p.15): «Articulación de los funcionarios del orden nacional en los territorios» y «Visibilización dispar de la estrategia en las diversas entidades del orden nacional.» Herramientas (p.13): mapa de funcionarios en terreno, protocolos de intervención de entidades del orden nacional, mapa de herramientas de construcción de paz, reconocimiento de sistemas de información.
- Cifras (gráficos, reconstruidas leyendo las barras): movilizaciones reportadas en 2023 (p.21): Casanare 12, Putumayo 10, Meta 10, Córdoba 9, Huila 8, Valle del Cauca 7, el resto con 4 o menos. Informes de conflictividad por departamento (p.20): Colombia (nacional) 5, Valle del Cauca 4, Putumayo 4, Antioquia 3, Norte de Santander 2, Cauca 2, Arauca 2 (lectura del gráfico, aproximada).
- Escalamiento por demanda que no llega a la entidad competente o por incumplimiento: no lo aborda.

**9b. COATS No. 55**
- Archivo: `C:\Users\juanf\Downloads\COATS NO 55.pdf` (2 páginas, solo imagen; las leí rasterizadas).
- Es el formato «Lista de asistentes» (versión 08) de una reunión presencial del 11-04-2025 (fecha manuscrita), con dos hojas de 13 y 9 asistentes. No tiene contenido temático. Entidades que firman (lectura manuscrita, aproximada): Despacho del Viceministerio para el Diálogo Social y los DD.HH. (organizador), UNGRD, Defensoría, Ministerio de Justicia, ANLA, Ministerio de Transporte, Ministerio de Agricultura, UPME, ANM, ANH, MEN, Banco Agrario, DPS, Ministerio de Minas y Energía; otras dos entidades no son legibles con certeza.
- Clasificación: **interno** (lista de asistencia; trae nombres, cédulas, correos y firmas: no usar ni copiar). Sirve solo como prueba de qué entidades se sientan en un COATS nacional.

### Ficha 10. «Documento diagnóstico de conflictividad» (lineamientos técnicos)

- Archivo: `D:\Min Interior 2023\Equipo de Investigación\Informes y docs\Documento Diagnóstico conflictividad.pdf` (41 páginas).
- Título: «Documento de lineamientos técnicos para el análisis de la conflictividad social, Sistema Nacional de Convivencia para la Vida (Diagnóstico de las dinámicas de seguridad, convivencia ciudadana y orden público en el país)». Sin autor ni fecha en la portada (SNCPV; informes COATS de diciembre de 2022 a diciembre de 2023). Clasificación: **interno** (versión de trabajo anterior o paralela de la ficha 3).
- Metodología: revisión de 38 documentos en matriz (29 artículos de revistas, 4 informes académicos, 2 libros, entre otros) que arroja cuatro categorías: «acuerdos incumplidos, convivencia, género, política y gobernabilidad y socioambiental» (p.8). Segunda fase: 33 documentos COATS (informes de conflictividad, actas, presentaciones).
- Escalamiento: ciclo de cinco etapas «base, manifestación, escalamiento, des escalamiento y acuerdo» (p.11). «Escalamiento: Es la etapa en donde se aumenta la severidad de los comportamientos coercitivos utilizados, en el número de actores o en los objetivos en disputa dentro de un conflicto. La escalada de conflicto complejiza su resolución prolongándolo en el tiempo» (p.12). Postura del SNCPV: la fase base se ve como latencia y el acuerdo como transformación (p.12).
- Acuerdos incumplidos (p.24): «Identificamos que en Colombia el gobierno nacional construye acuerdos con las comunidades con el fin de levantar la manifestación social, sin embargo, en varias ocasiones estos acuerdos no se cumplen de parte de las entidades correspondientes.»
- Cifras sobre los informes COATS (p.27): 34% de los documentos son socioambientales, seguidos por política y gobernabilidad «en el incumplimiento de acuerdos» con 24% de los informes.
- Límites: las pp.34-35 son tablas en imagen que no leí; la sección 6.3 «Diagnóstico de necesidades» está anunciada (pp.38-39) pero sin contenido antes de la bibliografía.
- Demanda que no llega a la entidad competente: no lo aborda. Entidad que no responde: sí, por incumplimiento (p.24).

### Ficha 11. «Causas y efectos» de la política pública de diálogo social (2 dic 2024)

- Archivo: `D:\Min Interior 2023\02 12  24 Causas y efectos (1).docx` (80 líneas, 2 tablas, sin imágenes ni notas al pie).
- Autor/entidad: equipo del SNCPV para la «POLÍTICA PÚBLICA DE DIÁLOGO SOCIAL EN EL MARCO DE LA SEGURIDAD HUMANA»; fecha por el nombre del archivo. Clasificación: **interno** (borrador con columnas de observaciones O1 a O6).
- Problema central: «La limitada efectividad del diálogo social obstaculiza la gestión, tratamiento y transformación de conflictos, lo que a su vez debilita la gobernanza institucional e interinstitucional ...».
- Causas: baja capacidad institucional, baja institucionalización de la participación, barreras de inclusión, «Oferta institucional insuficiente y desigual para facilitar el diálogo social en diferentes territorios», vacíos normativos, «Predominio de enfoques centrados en el orden público sobre estrategias de diálogo», violencia, pocos mecanismos alternativos, factores socioambientales.
- Efectos sobre escalamiento: «Escalamiento de conflictos debido a intervenciones basadas principalmente en el orden público en lugar de estrategias de diálogo.»; «Persistencia y escalamiento de conflictos debido a la falta de utilización de mecanismos alternativos de resolución.»; «Aumento del resentimiento hacia las instituciones estatales encargadas de la resolución de conflictos, lo que puede llevar a estallidos sociales.»
- Respuesta institucional: «La evidencia sugiere que los registros actuales son insuficientes o están disgregados, lo que indica una falta de seguimiento efectivo y una respuesta institucional inadecuada a las demandas ciudadanas (Procuraduría General de la Nación, 2024).»
- Cautela: las referencias son direcciones genéricas (portadas de ministerios) y no pude verificar los informes que cita (por ejemplo «Marco normativo para el diálogo social en Colombia», Mininterior 2023). Todo dato de ese documento queda **por confirmar**.
- Acuerdos incumplidos como causa de escalamiento: no lo aborda. Demanda que no llega a la entidad competente: no lo aborda.

### Ficha 12. Matrices del índice de conflictividad social (hojas «Fase del conflicto» y «Estado del conflicto»)

- Archivo: `D:\Min Interior 2023\REPORTES DIR SEGURIDAD - 2024.2\REPORTE AGOSTO DIR SEGURIDAD\ACTIVIDAD 2\Matrices_IndiceConflictividadSocial_SNCPV.xlsx`. Clasificación: **interno** (matriz metodológica, sin datos de eventos). Hojas: Matriz de Causalidad, Actores, Intensidad, Prioridad, Magnitud, Frecuencia, Fase del conflicto, Estado del conflicto (vacía), VariablesPesos.
- Hoja «Fase del conflicto» (criterios por fase temprana, escalada, crisis, desescalada). Es la única fuente del lote que enumera señales de escalamiento. Citas literales:
  - Comunicación (escalada): «Se pueden anticipar escaladas en los conflictos cuando las partes han roto relaciones, ya no se comunican o lo hacen por medio de terceros. O bien, cuando los intercambios se caracterizan por declaraciones hostiles y desconfianza mutua.»
  - Acumulación de causas (escalada): «El conflicto tiende a agravarse cuando se produce una agregación de demandas e intereses a los inicialmente existentes».
  - Número de actores (crisis): «El conflicto se complica en etapas tardías y de crisis, donde un mayor número de actores se ve involucrado y afectado.»
  - Acciones colectivas (escalada): «En las situaciones de mayor gravedad los hechos violentos pueden desencadenar escaladas que resultan en nuevas acciones de violencia.»
  - Respuesta estatal: fase temprana, «prevalezca la agenda de desarrollo (todas aquellas medidas que privilegian escuchar las demandas, la gestión, la elaboración de políticas públicas y los métodos alternativos de resolución)»; crisis, «Una reacción desmedida por parte de las fuerzas públicas encargadas del mantenimiento del orden puederesultar contraproducente, toda vez que genera más tensión.» (la errata «puederesultar» está en el original).
  - Percepciones (escalada): «En un ambiente donde dominan las percepciones negativas, la desconfianza, las descalificaciones, la polarización y sensación creciente de riesgo, hay altas posibilidades de que el conflicto evolucione a etapas críticas.»
- Hoja «VariablesPesos»: pesos de Frecuencia 10, Magnitud 10, Causalidad 15, Actores 15, Intensidad 35 y Prioridad 15. Dentro de Prioridad hay criterios útiles para el motor: «Nivel de gestion y atención institucional del conflicto» («Conflicto que a pesar de ser percibido como urgente por los afectados, no ha sido atendido institucionalmente.») e «Institucionalidad involucrada en la gestión de conflicto» («Conflicto que involucre a varias instituciones en su resolución, manejo o atención.»). También «Posible escalamiento con violencia» y «Recurrencia del conflicto». Fases en Intensidad: temprana (se expresa públicamente por declaraciones, gestos o acciones de hecho), escalada («evolución de un conflicto que aumenta en intensidad y fuerza»), crisis («ocurre cuando el sistema ya no puede contener la hostilidad»), desescalada.
- La hoja «Estado del conflicto» no trae contenido en esta copia.
- Demanda que no llega a la entidad competente como causa de escalamiento: no lo aborda; el criterio más cercano es «no ha sido atendido institucionalmente» como factor de prioridad, no como causa.

### Síntesis del lote B

1. Causas generadoras más repetidas: servicios públicos (40,8% en la base de Defensoría; 28,56% en la presentación de tendencias, p.60), política y gobernabilidad, laborales y socioambientales. «Acuerdos incumplidos» pesa 5,5% en la base de Defensoría y 24,5% en la propia del SNCPV de sep-nov 2024: son criterios de codificación distintos, no necesariamente realidades distintas.
2. Factor de escalamiento más repetido: **incumplimiento de acuerdos**, citado literal en las fichas 1, 2, 4, 5, 6 y 10. La ficha 5 (primer trimestre de 2025, pública) es la más explícita; la ficha 2 (sección 4.8) la más conceptual.
3. «Entidad que no responde o responde tarde»: aparece como testimonio de territorio (ficha 2) y como conclusión pública de la Defensoría («La ausencia de respuestas oportunas ha generado un riesgo creciente de escalamiento de los conflictos locales», ficha 5, p.9); la ficha 11 la plantea como hipótesis de política.
4. «La demanda no llega a la entidad competente» como causa de escalamiento: **no lo aborda ningún documento**. Lo más cercano: reclamaciones sin destinatario identificado y centralización en Bogotá (ficha 6), propuesta de informar competencias a la comunidad (ficha 3) y el criterio «no ha sido atendido institucionalmente» (ficha 12).
5. Fuerza de la evidencia sobre respuesta institucional: fuerte para incumplimiento de acuerdos (varias fuentes, una pública con casos fechados); media para falta de respuesta (testimonios y una conclusión); débil para enrutamiento a la entidad competente (solo un dato público, informe 2023 p.54: demandas dirigidas 26% a gobiernos municipales y 18% a entidades del gobierno nacional, más la columna «RESPONDIENTE» de la base CFMF: nacional 43%).
6. Señales de escalamiento enumeradas (ficha 12): ruptura de la comunicación, acumulación de demandas, más actores, violencia, percepciones negativas y reacción desmedida de la fuerza pública; además, la tendencia a ir a Bogotá en vez de a la entidad local (ficha 6) y la brecha entre mesa instalada y acuerdo cumplido (ficha 8).
7. Publicable con atribución a Defensoría: fichas 4 y 5. Todo lo demás es interno.

## 7. Bloque B. Bases de datos

Primero el barrido de bases del lote B; al final, las tablas completas de la base de Defensoría contadas por Cerebro. Donde difieren, mandan las de Cerebro.

### Veredicto

**Sí hay una base que coincide con lo que Juan recuerda, pero no está entre los seis candidatos de la lista, y hoy solo está en la Papelera de reciclaje del disco D:**

`D:\$RECYCLE.BIN\S-1-5-21-1242526247-3616280535-770837292-1001\$R5U6KKX\ESCRITORIO\28082024 Revisión Datos Defensoria.xlsx` (634.665 bytes; nombre original en el Escritorio: «28082024 Revisión Datos Defensoria.xlsx»). Hoja principal «Matriz General » con **1.682 eventos** de conflictividad manifiesta; la columna FUENTE de cada fila cita los «Reporte semanal» de la Defensoría del Pueblo (números 112 a 136 hallados en el texto de la fuente; periodo febrero a agosto de 2024). Es decir: el equipo tomó los reportes semanales de la Defensoría, los descompuso evento por evento y los codificó con las categorías del SNCPV. **Está borrada (en la papelera), así que conviene restaurarla y copiarla a un lugar seguro antes de que la papelera se vacíe.** No encontré otra copia con ese contenido en D:. (Si Juan la tiene en OneDrive o en el correo, esa sería la viva.)

De los seis candidatos de Juan, **ninguno es esa base**:

| # | Archivo (D:\Min Interior 2023\...) | Qué es en realidad | ¿Basada en Defensoría? |
|---|---|---|---|
| 1 | `Equipo de Investigación\Informes y docs\INFORME_INVESTIGACION (1).xlsx` (6,9 MB) | Una hoja «Hoja1 (3)», 10 filas x 13 columnas: «INFORME EJECUTIVO DE COMISIONES» (fecha, lugar, formadores, actividad, asistentes). Los 6,9 MB son imágenes. Fechas de nov. 2023. | No |
| 2 | `BASE DE DATOS PROYECTO MININTERIOR_1742_2024_VF.xlsx` (4,2 MB) | Base de contratación de personal del proyecto (gestores, coordinadores, equipos; cumplimiento de documentos, honorarios, fechas de contrato jul. a nov. 2024). 16 hojas; «GESTORES TERRITORIALES» con 96 columnas. Contiene datos personales: no usar. | No |
| 3 | `BASE DE DATOS PROYECTO MININTERIOR 2023.xlsx` (480 KB) | Lo mismo para 2023 (hojas GESTORES TERRITORIALES 857 filas x 81 col., coordinadores, equipos, «no continúan»). Datos personales: no usar. | No |
| 4 | `Equipo de Investigación\Documentos técnicos Equipo de Investigación\7. Informes de Conflictividad\BASE DE DATOS INFORMES - RELACIÓN INFORMES.xlsx` (11 KB) | Hoja «Hoja2», 26 filas x 6 col. (N°, título del informe, temática, departamento, municipio, fecha): **relación de 25 informes de conflictividad territorial** del equipo (15-mar a 5-jul de 2023; ej.: Bajo Cauca, Buenaventura, Putumayo, Arauca, Guajira, arroceros, Puerto Gaitán, barrismo, COATS). Son informes propios del equipo, no de Defensoría. Es un índice, no trae causas ni entidad demandada. | No (informes del propio SNCPV) |
| 5 | `CONSOLIDACIÓN CONFLICTIVIDAD MANIFIESTA 27112024 BOLETIN 1.xlsx` (625 KB) | Hojas: MATRIZ (15 eventos del 27-nov-2024 con columnas región, depto., municipio, actores, **solicitudes**, tipo de manifestación, aforo, **condición generadora (causa)**, condición asociada, consecuencia), MATRIZ (2), DATOS (listas de valores/catálogo de categorías), BOLETIN (boletín en texto), Sheet3 y Sheet7 (tablas dinámicas). Es el boletín de un solo día. | No declarada |
| 6 | `CONSOLIDADO CFMF TERRITORIAL (1).xlsx` (1,4 MB) | **Base de monitoreo propia del SNCPV**: hoja «PLANO ENE-SEP» (1.539 eventos, 55 col.; 4-ene a 23-sep-2024) y «PLANO SEP - NOV» (1.064 eventos, 62 col.; 23-sep a 30-nov-2024), más Hoja1 y Hoja2 (tablas dinámicas). Trae causa, delimitación de causa, tipo de actividad, actores institucionales y su rol, estado y (en la segunda hoja) **«RESPONDIENTE»**, entidad, demandas, propuestas y «hizo presencia el SNCPV». Fuente declarada por evento: SNCPV, Facebook, funcionario público, prensa, líder social. | No: fuente propia y redes; no cita a Defensoría |

### Otros archivos que sí son bases de conflictividad (hallados al barrer D:\Min Interior 2023)

| Archivo | Contenido | Fechas | Basada en Defensoría |
|---|---|---|---|
| **`28082024 Revisión Datos Defensoria.xlsx` (Papelera)** | 1.682 eventos, 28 col. (fecha, región, depto., municipio, territorialidad, breve descripción, actores sociales, **actores institucionales**, económicos, armados, **actor contraparte**, mediador, aliado, **demandas y exigencias**, estado, **condición generadora** + 2 asociadas, tipo de manifestación, tipo de acción, consecuencias, observaciones, **fuente**). Hojas extra: BALANCE, Sheet2 («BALANCE CONFLICTIVIDAD MANIFIESTA Corte: febrero - agosto»), Sheet3, Sheet4, TD. | 1-feb-2024 a 9-ago-2024 (1.617 fechas legibles; 58 fechas en texto de rango; 7 fechas mal digitadas: seis en 2014 y una en 2023) | **Sí** («Defensoría del Pueblo (2024). Reporte semanal...» en columna FUENTE) |
| `Documentos técnicos SNCPV\1.INFORMES DE CONFLICTIVIDAD MANIFIESTA\BASE DE CONFLICTIVIDAD MANIFIESTA.xlsx` | 394 eventos, 54 col. Es el tramo inicial de la hoja ENE-SEP del CFMF. | 4-ene a 13-feb-2024 | No |
| `29042025 MANIFIESTA INSTRUMENTO RECOLECCIÓN ENTIDADES CONSOLIDADO.xlsx` | Hoja MATRIZ (180 filas; análisis sobre 158 eventos), 24 col., con preguntas sobre demandas, estrategias, tipo/orden de entidades presentes, **«¿las entidades se coordinaron previo a la atención del conflicto manifiesto?»**, causa, estado, fase de seguimiento de acuerdos. Hojas ANÁLISIS y Hoja2. | Eventos de 2025 (la columna fecha de registro trae valores hasta 2026-04-28, probable error de digitación; el texto menciona el 14-abr-2025) | No declarada |
| `REPORTES DIR SEGURIDAD - 2024.2\...\ACTIVIDAD 2\Matrices_IndiceConflictividadSocial_SNCPV.xlsx` | Matriz metodológica del índice de conflictividad (no datos): causalidad, actores, intensidad, **«Fase del conflicto» (temprana, escalada, crisis, desescalada)**, pesos. Ver Parte 2, ficha 12. | 2024 | No |
| `Otros\Bases de eventos tratados en el Coats (2).xlsx` | 857 eventos (N°, fecha, depto., municipio, tipo de evento, actores) tratados en COATS. Sin causa ni entidad. | 2022 a 2023 | No |
| `Informes de Gestión SNCPV\...\Territorio 315\Base consolidada reporte de monitoreos - Informes.xlsx` | 315 reportes de gestores (evento, lugar, actores sociales, **actor institucional**, tipo, **causa**, aforo). | dic-2023 en adelante (primer registro 1-dic-2023) | No |
| `Contratos\...\UIS 2024 - 2\CUENTA 1\SOPORTES\LISTADO ..._MCausalidad_Conflictos_*.xlsx` (3 archivos) | Son listados de asistencia a reuniones de socialización de la matriz de causalidad (formato FTH.33); el peso es de imágenes. No son datos. | ago a sep 2024 | No |

Nota: «Matriz de Causalidad» como método vive en `Matrices_IndiceConflictividadSocial_SNCPV.xlsx`.

### Frecuencias de la base de Defensoría («Matriz General », n = 1.682 eventos)

Script: `C:\Users\juanf\AppData\Local\Temp\claude\s\168420546168\scratchpad\lote-B\freq_dp2.py` y `freq_dp3.py` (normalicé mayúsculas y tildes; los conteos de la hoja BALANCE del propio Excel coinciden con los míos: 686, 332, 214, 106, 93, 79, 61, 41, 38, 31).

**Condición generadora principal (causa)** (hoja Matriz General, columna «CONDICIONES GENERADORAS DEL CONFLICTO»; hoja BALANCE del mismo archivo la repite):

| # | Causa | Eventos | % de 1.682 |
|---|---|---|---|
| 1 | Servicios públicos | 686 | 40,8 |
| 2 | Laborales | 332 | 19,7 |
| 3 | Política y gobernabilidad | 214 | 12,7 |
| 4 | Convivencia | 106 | 6,3 |
| 5 | **Acuerdos incumplidos** | **93** | 5,5 |
| 6 | Socioambiental | 79 | 4,7 |
| 7 | Sin dato (N.E.) | 61 | 3,6 |
| 8 | Basados en género | 41 | 2,4 |
| 9 | Económicos | 38 | 2,3 |
| 10 | Basados en raza | 31 | 1,8 |

Si se cuenta la causa en cualquiera de las tres columnas (principal + asociada 1 + asociada 2; reconstruida): servicios públicos 787 (46,8%), política y gobernabilidad 524 (31,2%), laborales 412 (24,5%), económicos 286 (17,0%), convivencia 206 (12,2%), socioambiental 202 (12,0%), **acuerdos incumplidos 124 (7,4%)**.

**Estado:** manifiesto 1.633 (97,1%), latente 43 (2,6%).
**Tipo de manifestación (top 10):** plantón 628, bloqueo 606, marcha 93, movilización 53, sin dato 47, huelga 47, asamblea permanente 31, protesta 29, paro 24, disturbios 23.
**Tipo de acción:** de hecho (incluye «no violenta de hecho») 1.112 (66%), de derecho 435 (26%), violenta de hecho 18, sin dato 106 (cifras reconstruidas al unificar variantes de escritura).
**Territorialidad:** local 1.492 de 1.682 (reconstruida: Local + LOCAL + local); nacional 101; departamental 53.
**Departamentos (top 10):** Bogotá 171, Antioquia 116, Atlántico 97, Cauca 92, Valle del Cauca 87, Santander 86, Bolívar 86, La Guajira 85, Córdoba 83, Magdalena 80 (hoja Sheet2).

**Entidad a la que se dirige la demanda.** La base **no tiene una columna «entidad demandada»**; lo más cercano son «ACTORES INSTITUCIONALES» y «ACTOR: CONTRAPARTE». Están vacías o «N.E.» en gran parte:
- Actores institucionales con dato: 606 de 1.682 (36,0%). Contraparte con dato: 1.040 de 1.682 (61,8%), pero la contraparte con frecuencia es «habitantes», «comunidad», «estudiantes», es decir otros ciudadanos y no una entidad.
- Eventos con alguna entidad estatal reconocible en una de las dos columnas: 272 (16,2%) (reconstruido con palabras clave; subestima).
- Entidades más mencionadas (eventos, no excluyente, reconstruido con expresiones regulares): Gobierno nacional genérico 67, alcaldía o administración municipal 67, EPS/salud (incluye hospitales y secretarías de salud) 50, ICBF 45, empresas de energía (Air-e, otras) 33, universidades públicas 27, Secretaría de Educación o Mineducación 27, gobernación 24, Policía/Fiscalía 18, Mintrabajo 13, SENA 9, DIAN 6, UNP 4.
- Top en la columna «ACTORES INSTITUCIONALES» (textual, normalizada): ICBF 40, gobierno nacional 35, alcaldía municipal 22, Universidad Nacional 13, Secretaría de Educación 10, SENA 8.

**Lectura útil para el motor:** de 1.682 eventos, 93 (5,5%) tienen como causa principal «acuerdos incumplidos» y otros 31 la traen como causa asociada; en esos 93 el repertorio es bloqueo 36, plantón 26, asamblea permanente 9, marcha 4. Además, 78 eventos mencionan «incumpl...» en la descripción o en las demandas (búsqueda de texto).

### Frecuencias de la base propia del SNCPV (CFMF TERRITORIAL, 2.603 eventos), por si el motor la usa

Archivo `CONSOLIDADO CFMF TERRITORIAL (1).xlsx`. Script `freq_cfmf.py`.

**Hoja «PLANO SEP - NOV» (n = 1.064; registro 23-sep a 30-nov-2024)**
- Causas del conflicto (top 10): **acuerdos incumplidos 260 (24,5%, más 3 con error de digitación)**, laborales 166, política y gobernabilidad 121, socioambiental 112, DD.HH. 107, económicos 83, educativos 76, convivencia 55, basados en género 37, servicios públicos 34.
- Condiciones asociadas: DDHH 360, infraestructura 227, educación 129, tierras 82, salud 70, vivienda 32.
- Tipo de actividad: plantones 279, bloqueos 252, mesas de diálogo 157, marchas 136, asambleas 68.
- **«RESPONDIENTE» (nivel de la entidad que debe responder): nacional 461 (43%), municipal 314, local 139, departamental 135.** Tipo de entidad: pública 807, privada 138, mixta 116.
- Entidad respondiente (nombre, top): Ministerio de Transporte con la ANI 87, Policía Nacional 43, SNCPV 39, ICBF 30, gobierno nacional 22, entidades del orden nacional 19, Ministerio del Interior 17, empresas de hidrocarburos 16 y 16, Ministerio de Minas y Energía 13.
- Rol: acompañante 481, en contra 381, a favor 198. Coordinación previa entre entidades: sí 566, en proceso 82, sin dato 416 (de 1.064).
- Estado: inactivo 645, activo 418. Conflictividad continua: sí 406. Horas activas: mediana 7 h (1.039 datos), máximo 2.734 h.
- «Hizo presencia el SNCPV»: sí 963 (todos los diligenciados).
- Forma de manifestación: de hecho 570, de derecho 494.

**Hoja «PLANO ENE-SEP» (n = 1.539; 4-ene a 23-sep-2024)**
- Delimitación de causas (top): hidrocarburos 344 (alza del ACPM), vías 115, servicios públicos 98, solicitud al gobierno 98, ambiental 96, cambio climático 70, apoyo al gobierno 60, conmemoración 53, derechos laborales 52, derechos educativos 50.
- Tipo de actividad: bloqueos 558, plantones 208, marchas 181, desastres naturales 148, concentraciones 131.
- Actores institucionales presentes: Policía Nacional 119 (solo) y 97 (junto con otros), secretarías distritales 54, Ministerio del Interior 38, SNCPV 32.
- Estado: finalizado 1.361, activo 176.
- Fuente: SNCPV 478, Facebook 271, funcionario público 255, prensa 174, líder social 77.

**Clasificación: interno.** Es una base de trabajo del SNCPV con descripciones de eventos y organizaciones sociales; en el repositorio público solo van agregados con aval de Juan.
**La base de Defensoría: interno** (tabulación propia, aunque la fuente es pública). Los totales por causa y departamento son citables si se atribuye «reportes semanales de la Defensoría del Pueblo, tabulación del equipo de investigación del SNCPV».

### Tablas completas de la base de Defensoría (conteo de Cerebro)

Base: `28082024 Revisión Datos Defensoria.xlsx`, hoja «Matriz General», 1.682 eventos. Hoy está en la Papelera de D:. Conteo propio de Cerebro, hecho con un script de lectura (sin modificar el archivo).

Rango de fechas con dato: 2014-05-22 a 2024-08-09 (1.624 eventos con fecha válida). Las 7 fechas de 2014 y 2023 son casi seguro errores de digitación: el periodo real es febrero a agosto de 2024.

#### Eventos por mes

| Mes | Eventos |
|---|---:|
| 2014-05 | 6 |
| 2023-05 | 1 |
| 2024-02 | 148 |
| 2024-03 | 289 |
| 2024-04 | 191 |
| 2024-05 | 331 |
| 2024-06 | 140 |
| 2024-07 | 416 |
| 2024-08 | 102 |

#### Condición generadora principal

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Servicios Públicos | 686 | 40,8 % |
| 2 | Laborales | 332 | 19,7 % |
| 3 | Política Y Gobernabilidad | 214 | 12,7 % |
| 4 | Convivencia | 106 | 6,3 % |
| 5 | Acuerdos Incumplidos | 93 | 5,5 % |
| 6 | Socioambiental | 79 | 4,7 % |
| 7 | N.E | 61 | 3,6 % |
| 8 | Basados En Género | 41 | 2,4 % |
| 9 | Económicos | 38 | 2,3 % |
| 10 | Basados En Raza | 31 | 1,8 % |
| 11 | (Vacío) | 1 | 0,1 % |

#### Condiciones generadoras asociadas (1 y 2 sumadas, sin vacíos)

Un evento puede tener hasta dos condiciones asociadas, así que el porcentaje no suma 100.

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Política Y Gobernabilidad | 311 | 18,5 % |
| 2 | Económicos | 214 | 12,7 % |
| 3 | Servicios Públicos | 103 | 6,1 % |
| 4 | Socioambiental | 102 | 6,1 % |
| 5 | Convivencia | 100 | 5,9 % |
| 6 | Laborales | 81 | 4,8 % |
| 7 | Educación | 51 | 3,0 % |
| 8 | Infraestructura | 37 | 2,2 % |
| 9 | Económicas | 34 | 2,0 % |
| 10 | Acuerdos Incumplidos | 31 | 1,8 % |
| 11 | Socioambientales | 21 | 1,2 % |
| 12 | Basados En Raza | 14 | 0,8 % |
| 13 | Salud | 14 | 0,8 % |
| 14 | Basadas En Género | 14 | 0,8 % |
| 15 | Ddhh | 11 | 0,7 % |

#### Tipo de manifestación (top 15)

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Plantón | 628 | 37,3 % |
| 2 | Bloqueo | 606 | 36,0 % |
| 3 | Marcha | 93 | 5,5 % |
| 4 | Movilización | 53 | 3,2 % |
| 5 | N.E | 47 | 2,8 % |
| 6 | Huelga | 47 | 2,8 % |
| 7 | Asamblea Permanente | 31 | 1,8 % |
| 8 | Protesta | 29 | 1,7 % |
| 9 | Paro | 24 | 1,4 % |
| 10 | Disturbios | 23 | 1,4 % |
| 11 | Velatón | 21 | 1,2 % |
| 12 | Toma | 17 | 1,0 % |
| 13 | Minga | 8 | 0,5 % |
| 14 | Encadenamiento | 6 | 0,4 % |
| 15 | Asamblea | 6 | 0,4 % |

#### Tipo de acción manifiesta (agrupado: se unifican variantes de escritura)

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | De Hecho | 1.113 | 66,2 % |
| 2 | De Derecho | 435 | 25,9 % |
| 3 | Sin Dato | 106 | 6,3 % |
| 4 | De Hecho (Violenta) | 22 | 1,3 % |
| 5 | Sin Clasificar Hecho/Derecho (Violenta) | 3 | 0,2 % |
| 6 | Sin Clasificar Hecho/Derecho | 3 | 0,2 % |

#### Estado del conflicto (manifiesto y manifiesta unificados)

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Manifiesto | 1.633 | 97,1 % |
| 2 | Latente | 43 | 2,6 % |
| 3 | (Vacío) | 4 | 0,2 % |
| 4 | Sin Información | 1 | 0,1 % |
| 5 | N.E | 1 | 0,1 % |

#### Departamento (todos)

Se dejan los valores como están en la base; puede haber filas duplicadas por escritura.

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Bogotá | 171 | 10,2 % |
| 2 | Antioquia | 116 | 6,9 % |
| 3 | Atlántico | 97 | 5,8 % |
| 4 | Cauca | 92 | 5,5 % |
| 5 | Valle Del Cauca | 87 | 5,2 % |
| 6 | Santander | 86 | 5,1 % |
| 7 | Bolívar | 86 | 5,1 % |
| 8 | La Guajira | 85 | 5,1 % |
| 9 | Córdoba | 83 | 4,9 % |
| 10 | Magdalena | 80 | 4,8 % |
| 11 | Cundinamarca | 75 | 4,5 % |
| 12 | Huila | 69 | 4,1 % |
| 13 | Meta | 60 | 3,6 % |
| 14 | Sucre | 57 | 3,4 % |
| 15 | Tolima | 48 | 2,9 % |
| 16 | Norte De Santander | 43 | 2,6 % |
| 17 | Boyacá | 42 | 2,5 % |
| 18 | Cesar | 42 | 2,5 % |
| 19 | Nariño | 38 | 2,3 % |
| 20 | Arauca | 36 | 2,1 % |
| 21 | Chocó | 32 | 1,9 % |
| 22 | N.E | 27 | 1,6 % |
| 23 | Caldas | 26 | 1,5 % |
| 24 | Casanare | 19 | 1,1 % |
| 25 | Quindío | 18 | 1,1 % |
| 26 | Risaralda | 18 | 1,1 % |
| 27 | Caquetá | 17 | 1,0 % |
| 28 | Putumayo | 15 | 0,9 % |
| 29 | Vichada | 5 | 0,3 % |
| 30 | San Andrés Y Providencia | 5 | 0,3 % |
| 31 | Amazonas | 3 | 0,2 % |
| 32 | Guaviare | 2 | 0,1 % |
| 33 | Guainía | 1 | 0,1 % |
| 34 | Guainia | 1 | 0,1 % |

#### Región

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Caribe | 530 | 31,5 % |
| 2 | Centro | 473 | 28,1 % |
| 3 | Pacífico | 248 | 14,7 % |
| 4 | Nororiente | 184 | 10,9 % |
| 5 | Noroccidente | 160 | 9,5 % |
| 6 | Amazorinoquia | 44 | 2,6 % |
| 7 | N.E | 43 | 2,6 % |

#### Actores institucionales: cuántos eventos identifican la entidad

- Sin entidad identificada (N.E, N/E, NA o vacío): **1.076 de 1.682 (64,0 %)**.
- Con al menos una entidad nombrada: **606 (36,0 %)**.

#### Actores institucionales más nombrados (top 30, texto tal como está; un evento puede nombrar varios en la misma celda)

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Icbf | 40 | 2,4 % |
| 2 | Gobierno Nacional | 35 | 2,1 % |
| 3 | Alcaldía Municipal | 22 | 1,3 % |
| 4 | Universidad Nacional De Colombia | 13 | 0,8 % |
| 5 | Secretaría De Educación | 10 | 0,6 % |
| 6 | Sena | 8 | 0,5 % |
| 7 | Alcaldía | 6 | 0,4 % |
| 8 | Dian | 6 | 0,4 % |
| 9 | Ministerio Del Trabajo | 5 | 0,3 % |
| 10 | Nueva Eps | 5 | 0,3 % |
| 11 | Gobernación | 5 | 0,3 % |
| 12 | Mintrabajo | 4 | 0,2 % |
| 13 | Administración Municipal | 4 | 0,2 % |
| 14 | Unp | 4 | 0,2 % |
| 15 | Air-E | 4 | 0,2 % |
| 16 | Fiscalía | 4 | 0,2 % |
| 17 | Ant | 3 | 0,2 % |
| 18 | Gobierno Departamental | 3 | 0,2 % |
| 19 | Colpensiones | 3 | 0,2 % |
| 20 | Universidad Del Valle | 3 | 0,2 % |
| 21 | Magisterio | 3 | 0,2 % |
| 22 | Universidad Distrital De Bogotá | 3 | 0,2 % |
| 23 | Policía Nacional | 3 | 0,2 % |
| 24 | Policía | 3 | 0,2 % |
| 25 | Institución Educativa | 3 | 0,2 % |
| 26 | Procuraduría General De La Nacion | 2 | 0,1 % |
| 27 | Hospital Regional Orinoquía | 2 | 0,1 % |
| 28 | Secretaría De Educación Departamental | 2 | 0,1 % |
| 29 | Alcaldía Mayor De Bogotá | 2 | 0,1 % |
| 30 | Universidad Industrial De Santander | 2 | 0,1 % |

#### Nivel de la entidad nombrada (clasificación aproximada por palabras clave)

Clasificación hecha por Cerebro con reglas de texto sobre la celda de actores institucionales. Es orientativa: sirve para ver el orden de magnitud, no para citar como cifra exacta.

| # | Valor | Eventos | % del total |
|---:|---|---:|---:|
| 1 | Sin Entidad Identificada | 1.076 | 64,0 % |
| 2 | Otra O No Clasificable | 175 | 10,4 % |
| 3 | Nacional | 152 | 9,0 % |
| 4 | Educativa | 151 | 9,0 % |
| 5 | Municipal | 62 | 3,7 % |
| 6 | Varios Niveles A La Vez | 24 | 1,4 % |
| 7 | Empresa O Prestador | 24 | 1,4 % |
| 8 | Departamental | 18 | 1,1 % |

#### Cruce: ¿en qué causas se pierde más el destinatario?

| Condición generadora | Eventos | Sin entidad identificada | % sin entidad |
|---|---:|---:|---:|
| Servicios Públicos | 686 | 456 | 66,5 % |
| Laborales | 332 | 181 | 54,5 % |
| Política Y Gobernabilidad | 214 | 133 | 62,1 % |
| Convivencia | 106 | 78 | 73,6 % |
| Acuerdos Incumplidos | 93 | 50 | 53,8 % |
| Socioambiental | 79 | 65 | 82,3 % |
| N.E | 61 | 37 | 60,7 % |
| Basados En Género | 41 | 30 | 73,2 % |
| Económicos | 38 | 29 | 76,3 % |
| Basados En Raza | 31 | 16 | 51,6 % |
| (Vacío) | 1 | 1 | 100,0 % |

#### Cruce: proporción de acciones de hecho por condición generadora

| Condición generadora | Eventos | De hecho | % de hecho |
|---|---:|---:|---:|
| Servicios Públicos | 686 | 507 | 73,9 % |
| Laborales | 332 | 195 | 58,7 % |
| Política Y Gobernabilidad | 214 | 131 | 61,2 % |
| Convivencia | 106 | 62 | 58,5 % |
| Acuerdos Incumplidos | 93 | 76 | 81,7 % |
| Socioambiental | 79 | 49 | 62,0 % |
| N.E | 61 | 39 | 63,9 % |
| Basados En Género | 41 | 22 | 53,7 % |
| Económicos | 38 | 35 | 92,1 % |
| Basados En Raza | 31 | 19 | 61,3 % |
| (Vacío) | 1 | 0 | 0,0 % |

## 8. Bloque C. Sistema de información y entidades

Ficha íntegra del lote A, bloque C.

### Veredicto sobre lo que se buscaba

Se buscaba el acta o el informe final de las entrevistas a equipos técnicos de entidades del Estado para diseñar el sistema de información de conflictividad.

- **Un informe final de entrevistas con ese nombre no está en el disco.** Los archivos que Juan indicó (`Entrevistas.docx` y los tres «Protocolo de Entrevista») no son eso (ver fichas 7 y 8). Los documentos del sistema de información (UIS, abril de 2024) dicen que los requisitos se levantaron «a través de entrevistas con todos los grupos de interés» y citan actas de articulación con la Agencia Nacional de Tierras (ANT), el Ministerio de Ambiente y la Unidad Nacional de Protección (UNP) de noviembre de 2023, pero esas actas viven en un enlace de Google Drive externo y no en D: (ficha 11).
- **Lo más cercano que sí existe y es primario: el acta de la sesión 24 del COATS-CEDISCO del 7 de julio de 2023**, una sesión presencial dedicada por entero a que cada entidad exponga su propio sistema de información de conflictividad (ficha 9). Con tres presentaciones de entidades anexas (ficha 10). Es acta de reunión, no entrevista individual, y figura como relatora una contratista del Ministerio.
- Sobre «cómo se pierde, duplica o no llega la información entre entidades»: hay evidencia directa en tres documentos (acta 24, documento del modelo conceptual del Índice de Conflictividad Social, documento de gerencia UIS). Se cita abajo. Ninguno mide la pérdida; la describen como riesgo y como reto.
- Sobre qué entidad atiende qué reclamo («¿a qué puerta toco?»): este lote no lo aborda como queja ciudadana; sí documenta que cada entidad registra solo lo que cae en su misionalidad, y una entidad (Ministerio del Trabajo) dice literalmente que hay trabajadores que reclaman algo que escapa de su competencia (ficha 9).

### Ficha 7. `Entrevistas.docx` (Downloads)

- Ruta: `C:\Users\juanf\Downloads\Entrevistas.docx` (49 KB).
- Qué es: **no es sobre el sistema de información.** Es un formato de consentimiento informado de investigación de la Universidad Johns Hopkins (encabezado con fecha 12-nov-2024 y referencia a su comité de revisión institucional, HIRB) para un estudio sobre «La lógica de las negociaciones estatales con los manifestantes». Describe entrevistas de unos 80 minutos y un grupo focal con funcionarios sobre estrategias interinstitucionales ante la protesta, vinculado al Centro de Observación y Análisis para la Transformación Social (COATS) del Ministerio del Interior; incluye grabación de audio y confidencialidad.
- No contiene respuestas, actas ni resultados. Los nombres de los investigadores que aparecen no se reportan aquí.
- Nota de lectura: el documento trae un elemento gráfico (`<w:drawing>`) que no inspeccioné; el texto continuo sí está completo.
- Clasificación: **interno** (formato con datos de un tercero académico; no se publica).

### Ficha 8. `Protocolo de Entrevista FASE 1`, `FASE 2` y `FASE 3` (.docx, Downloads)

- Ruta: `C:\Users\juanf\Downloads\Protocolo de Entrevista FASE 1.docx`, `... FASE 2.docx`, `... FASE 3.docx` (fecha de archivo 21-jul-2025).
- Qué son: guías de preguntas, sin respuestas. Fase 1: líderes del COATS. Fase 2: investigadores y formadores del COATS. Fase 3: «Funcionarios/as de entidades».
- Preguntas útiles para el producto (literales): en fases 1 y 2, «¿Cómo analizan e identifican los conflictos en el territorio colombiano? ¿Cómo se clasifican?»; en fase 3, «¿Qué mecanismos se han establecido para la identificación, selección y transformación de conflictos?» y «¿Existe un mecanismo para documentar y archivar solicitudes y acuerdos?». También preguntan por el papel de alcaldías y gobernaciones.
- Hallazgo: son instrumentos, no hallazgos. Muestran qué se quería averiguar con las entidades, pero no hay evidencia de que la fase 3 se haya aplicado o de dónde están sus respuestas (no aparecieron).
- Clasificación: **interno** (guías de trabajo).

### Ficha 9. Acta de la sesión 24 del COATS-CEDISCO, 7 de julio de 2023 (el hallazgo central del bloque)

- Ruta: `D:\Min Interior 2023\Equipo de Investigación\SOPORTES INFORMES COATS\COATS CEDISCO ORGANIZADO (SI)\JULIO\07-07-23\07-07-23. ACTA COATS - CEDISCO 24.pdf` (99 pp. PDF; el acta ocupa las pp. 1 a 13 y el resto son anexos, no leídos).
- Quién: Dirección de la Seguridad, Convivencia Ciudadana y Gobierno del Ministerio del Interior (formato institucional «Proceso planeación, direccionamiento», versión 06). Sesión presencial del 7 de julio de 2023, 8:00 a 11:00. Figura como «Elaboró» una contratista; las casillas de «Aprobó» están vacías (p. 13), así que en esta copia no consta aprobación.
- Orden del día (p. 2): «llamado de las entidades», «Exposiciones de los Sistemas de Información de las diferentes entidades» y lectura del mapa de conflictividades activas.
- Entidades que exponen su sistema (nombres de entidades; no se reportan personas): Agencia Nacional de Hidrocarburos (ANH), Instituto Nacional Penitenciario y Carcelario (INPEC), Agencia Nacional de Tierras (ANT), Autoridad Nacional de Licencias Ambientales (ANLA), Ministerio de Ambiente y Desarrollo Sostenible, Departamento Nacional de Planeación (DNP), Ministerio del Trabajo. La Unidad de Restitución de Tierras (URT) interviene con preguntas (pp. 5-6).
- Alcance previo del espacio (p. 2): «COATS - CEDISCO ha realizado 24 reuniones en las cuales han participado 31 entidades, se han analizado 63 eventos relevantes».

**Qué conflictividad produce cada entidad (resumen por entidad, p. PDF)**

| Entidad | Qué registra | Cómo (p.) |
|---|---|---|
| ANH | Alertas tempranas y vías de hecho por temas socioambientales en zonas de exploración y producción de hidrocarburos | Sistema de Información Geográfico de la Estrategia Territorial de Hidrocarburos (SIGETH); lo alimentan «los territoriales de la entidad y por los operadores»; acceso con usuario y contraseña (pp. 5-6) |
| INPEC | Conflictos dentro de establecimientos carcelarios (huelgas, huelgas de hambre, motines, protestas, riñas) y protestas de familias afuera | «no tiene un Sistema de Información (SI) propiamente dicho»; tiene un grupo estratégico de información penitenciaria (pp. 6-7) |
| ANT | Conflictos de acceso, uso y tenencia de la tierra, población rural y étnica | Sistema de Información y Seguimiento (SISE): fichas de caracterización, alertas tempranas, mapas (pp. 7-8) |
| ANLA | Proyectos, obras o construcciones que pueden volverse foco de conflicto socioambiental | «el sistema está conformado por un Excel el cual es alimentado por un formulario»; fuentes abiertas e inspectores territoriales; alertas coyunturales y estructurales; informes semanales y mensuales (pp. 8-9) |
| Ministerio de Ambiente | Conflictos socioambientales | Sistema Nacional de Diálogo Social para la Transformación de los Conflictos Socioambientales, subsistema del SINA; 33 facilitadores territoriales en 13 ecorregiones (p. 9) |
| DNP | Estadísticas municipales de convivencia y seguridad, victimización, percepción de seguridad, planes integrales de seguridad y convivencia (PISCC), comportamientos contrarios a la convivencia (RNMC, sigla tal como aparece en el acta) | Observatorio del Sistema de Ciudades, módulo de convivencia (pp. 9-10) |
| Ministerio del Trabajo | Alertas, denuncias y protestas laborales (cese de actividades, huelgas, marchas, bloqueos) | Sistema de Información del Observatorio de Conflictos Laborales/Sociales, aplicación web con usuarios designados por las direcciones territoriales (pp. 10-11) |

**Cómo la información se pierde, se duplica o no llega (lo que el acta dice, sin extrapolar)**

- Las fuentes están separadas por entidad y por tema, y varias son hojas de cálculo: ANLA es un Excel con formulario (p. 8); INPEC «no tiene un Sistema de Información (SI) propiamente dicho» (p. 6); la ANH da acceso restringido: «para acceder a esa información se requiere de un usuario y contraseña» (p. 6).
- La entidad que pregunta qué se puede compartir plantea unificar criterios: la URT dice que «se debe unificar criterios tales como el índice del conflicto» (p. 5) y pide la información de bloqueos en carreteras que la ANH tiene en tiempo real (p. 6).
- El moderador del Ministerio formula el problema en estos términos: «¿Cómo podemos generar las articulaciones que le permita a las entidades del orden nacional obtener en tiempo real la información sobre conflictos sociales recopilada por otras entidades?» (p. 6).
- Los términos no coinciden: «parte del éxito de este Sistema de Información (SI) interinstitucional radica en la creación de unas categorías que permita la interpretación de la conflictividad y que pueda generar un mismo concepto en todas las entidades» (p. 6); y sobre alertas tempranas: «es importante generar un mismo criterio de alerta temprana» (p. 8). Cada entidad define «alerta temprana» distinto: para la ANH es un posible bloqueo (p. 5), para la ANT sirve para detectar conflictividades antes de que escalen (p. 7) y para la ANLA hay alertas coyunturales y estructurales (p. 8).
- La integración que ofrecen las entidades es manual: la ANH plantea «reportes diarios de las vías de hecho o alertas tempranas que se pueden dar a conocer vía correo o WhatsApp» y un «reporte semanal en Excel» (p. 5, igual en su presentación, p. 5).
- Postura del Ministerio sobre duplicar: su sistema «no pretende repetir la información disponible en los sistemas de las otras entidades» sino conectarse con ellos (p. 4); y los COATS «no remplazan a los espacios que ya se hayan creado» (p. 4).
- Cuatro retos que el acta fija al cierre (p. 11-12): «¿Cómo generar una articulación entre todos los Sistemas de Información de conflictividad social?», «Normalización de términos para la comprensión de la conflictividad social.», un reto sobre los momentos del conflicto y «¿Cómo adaptar la información que está subida en Sistemas de Información en la lógica de seguridad a la lógica de convivencia?».
- Arquitectura anunciada (p. 11): el sistema del Ministerio «contará con 2000 personas las cuales subirán información» y tendrá tres capas: la de gestores territoriales, una «que permitirá la articulación interinstitucional» y una tercera «estrictamente ligada con la comunidad».

**Sobre competencia y puerta correcta (lo único que el acta dice)**

- Ministerio del Trabajo (p. 12): se le propone traer a la siguiente sesión «una propuesta para la realización de un COATS Temático para atender a los trabajadores de diferentes empresas que reclaman sus derechos, pero que escapan de la misionalidad y competencia del Ministerio del Trabajo». Es el único pasaje del lote en que una entidad reconoce un reclamo que cae fuera de su competencia. No dice a qué entidad deberían ir.
- Límite del espacio (p. 6): el COATS-CEDISCO «no es un espacio dónde se discutan temas de seguridad, de manera que su alcance va hasta donde comienza el delito».
- Que ciudadanos o municipios lleven sus reclamos a la entidad equivocada: **no lo aborda** (es una sesión entre entidades).

**Compromisos del acta (p. 12):** el SNCPV presentará en la próxima sesión los hallazgos de posibles articulaciones, que pasarán a los ingenieros del sistema; la ANT articulará un COATS Territorial en agosto sobre tierras en Puerto Gaitán, Meta.

- Contexto de fecha: el acta es de julio de 2023; menciona la creación del Ministerio de la Igualdad y el traslado de direcciones de diálogo social (p. 4). Puede estar desactualizada en estructura institucional.
- Clasificación: **interno** (acta de reunión, sin firma de aprobación, con relatoría de contratista y asistentes por nombre en las pp. 1-2; no debe publicarse).

### Ficha 10. Presentaciones de entidades anexas a la sesión 24 (julio de 2023)

Carpeta `...\JULIO\07-07-23\Presentaciones\`. Tres decks de 6 a 14 diapositivas, todos del 7 de julio de 2023, de entidades distintas del Ministerio del Interior.

- **ANH, «Sistema de Información Geográfica de la Estrategia Territorial de Hidrocarburos - SIGETH»** (6 diapositivas). Define: «Alertas Tempranas : Situación que avisa posible bloqueo o vía de hecho que puede afectar la operación de los contratos E&P de hidrocarburos» (p. 3). Gráficos de 2023, enero a junio (cifras verificadas contra la imagen renderizada de la p. 5): vías de hecho por región, Casanare 21, Caribe 10, Magdalena Medio 8, Meta 8, Putumayo 6; causas de vías de hecho 2023: laboral 34 %, bienes y servicios 23 %, inversión social 17 %, ambiental 8 %, incumplimientos 5 %, pliego de peticiones 5 %, mantenimiento de vías 4 %, conflicto armado 3 %, tierras 1 %.
- **DNP, «Módulo de convivencia y seguridad ciudadana - Observatorio del Sistema de Ciudades»** (8 diapositivas). Dice que el módulo aporta «en la medida en que se comprenden las condiciones de CONVIVENCIA desde la información relacionada en el RNMC» (p. 5) y que sus datos «podría integrarse al SNCPV» (p. 6); la herramienta PISCC «contará con un módulo de diagnóstico de conflictividades y riesgos sociales» (p. 7). Es la única de las tres con datos de convivencia y percepción de seguridad a nivel municipal; no trae cifras en el deck.
- **Ministerio del Trabajo, «Sistema de Información del Observatorio de Conflictos Laborales/Sociales»** (14 diapositivas, capturas de pantalla ilegibles en texto en pp. 7-10). Premisa (p. 4): «Algunos conflictos sociales, no relacionados en principio con demandas laborales, pueden tener impactos en el sector trabajo o pueden implicar reivindicaciones al MINTRABAJO.» Campos del evento (p. 12): incluye «Sector: quién debe atender», «Origen del evento: reivindicaciones» y «Mesa de diálogo». Alcance (p. 11): «Solo registramos conflictos de afectación colectiva.»
- Utilidad para el producto: el campo «quién debe atender» es una clasificación de competencia ya existente en un sistema estatal. Que funcione bien no se puede afirmar desde el deck.
- Clasificación: **interno/por confirmar** (presentaciones de otras entidades hechas para una sesión interinstitucional; la propiedad es de cada entidad).

### Ficha 11. Documentos de requerimientos del sistema de información (UIS - Ministerio del Interior)

**11a. `Requerimientos sistema de información.docx`**
- Ruta: `D:\Min Interior 2023\Sistema de Información\Requerimientos sistema de información.docx` (fecha de archivo 13-oct-2023; 3.700 caracteres).
- Qué es: plantilla de la coordinación de investigación (marcada con X) con requerimientos funcionales iniciales, de entrega el lunes 9 de octubre. No hay entrevistas ni nombres de entidades.
- Hallazgos: el sistema «se articulará con bases de datos y sistemas de información de entidades del orden nacional y regional y organizaciones sociales»; «enviará una alerta cuando se reporte desde alguna entidad un evento, según su nivel de prioridad»; filtros mínimos por «tipo de actor, tipo de evento, nivel de prioridad, delimitación geográfica detallada, y entidad que reporta» (REQ-2); acceso diferenciado porque «toda la información no puede ser pública» y se deben proteger nombres de líderes sociales (REQ-3).
- Clasificación: **interno** (borrador de requerimientos).

**11b. `01_Documento de gerencia y gestión del proyecto.docx`**
- Ruta: `D:\Min Interior 2023\Sistema de información 2024\01_Documento de gerencia y gestión del proyecto.docx`. Universidad Industrial de Santander para el Ministerio del Interior, versión 03, 30 de abril de 2024. 13 elementos gráficos no inspeccionados.
- Hallazgos (por sección, el docx no trae páginas):
  - §2.3 Herramientas: «actualmente realizan el registro y seguimiento de eventos mediante Google forms y documentos Excel que se consolidan y reportan ante centro de observación y análisis para la transformación social – COATS».
  - §2.5.2 Salidas: la salida actual es «la consolidación de información en archivos Excel por parte de los diferentes actores».
  - §2.4 Actores, gestores territoriales: expectativa de un «Sistema que controle el reporte de situaciones para evitar reportar dos veces la misma situación». Es la única mención de duplicación en el documento y es interna al Ministerio (gestores), no entre entidades.
  - Metodología (§ Plan de gestión de requisitos): «El levantamiento de requisitos se llevará a cabo a través de entrevistas con todos los grupos de interés del Ministerio del Interior, un grupo a la vez». Las actas se remiten a «Anexo 9. ActasDeReunionesLevantamientoDeRequisitos» (enlace externo, no en disco).
  - §1 Alcance: cuatro módulos (aplicación móvil para gestores territoriales, monitoreo y reportes, administración, repositorio).
- No remite al documento 05 (historias de usuario) para las entrevistas; por eso no lo abrí.
- Clasificación: **interno** (documento de gerencia de un contratista; nombra personas y datos de contacto).

**11c. `03_DocumentoDeRequerimientos-2024-04-30 (1).docx`**
- Ruta: `D:\Min Interior 2023\Sistema de información 2024\03_DocumentoDeRequerimientos-2024-04-30 (1).docx`. UIS para el Ministerio del Interior; portada «Noviembre del 2023», revisión 3.0 con fecha 30/04/2024; «Documento validado por las partes en fecha: 2024-02-12».
- **Entrevistas y entidades participantes (§1.5 Referencias, §2.1 Entrevistas, §3.4 Stakeholders):**
  - §2.1: «Se realizaron encuentros uno a uno o en pequeños grupos con las partes interesadas clave (miembros del proyecto del Ministerio del Interior y miembros de otras instituciones del gobierno)».
  - Referencias: tres actas y tres grabaciones de «reunión de levantamiento de requisitos» con fechas de 2020 (20, 24 y 30 de octubre; inconsistente con un proyecto de 2023: posible error de año); y tres «Acta de reunión de articulación» con ANT (15-nov-2023), Ministerio de Ambiente (15-nov-2023) y UNP (16-nov-2023), todas en un enlace de Google Drive.
  - §3.4: perfil «Gestor externo» y «Supervisor externo», con representantes de: ANT, INPEC, Dirección Nacional de Seguridad, Ministerio del Ambiente, Observatorio del Ministerio del Trabajo, Unidad Nacional de Gestión del Riesgo y ANLA.
- **Capas de información (§1.2):** «la capa B concierne a los datos proporcionados por las entidades que se integrarán al SNCPV en el contexto del camino de atención». Cada requisito indica su fuente (capa A, B o C).
- **Limitación declarada (§3.5):** «La articulación con otros sistemas de información de instituciones externas a través de integraciones podría no ser alcanzada debido a las disparidades en los lenguajes que emplean. Por este motivo, se contempla la necesidad de crear usuarios específicos para dichas instituciones.» Es decir, la entrada de datos de otras entidades se resuelve por usuario y no por interoperabilidad. Esto es consistente con lo que dijeron las entidades en la sesión 24 (ficha 9).
- **Categorías de conflicto propuestas en el requisito de bandeja de entrada:** Latente, Manifiesto, Escalado, Desescalado, Transformado positivamente, Transformado negativamente (clasifica «cada reporte de evento o conflicto»; fuente capas A, B y C).
- Cierre: contiene además datos de contacto de personas (celular, correo, documento) en el cuadro de stakeholders. No los reporto, y por eso este archivo **no debe ir** al repositorio público.
- Clasificación: **interno**.

### Ficha 12. Modelo conceptual y batería de variables e indicadores del Índice de Conflictividad Social (ICS)

- Ruta: `D:\Min Interior 2023\Modelos ICS y versión 2.0 Sistema Información-20241128T191857Z-001\Modelos ICS y versión 2.0 Sistema Información\Modelo conceptual Indice de Conflictividad Social_bateria de variables e indicadores.docx.pdf` (63 pp.).
- Quién y cuándo: consultora externa contratada por la UIS para el Ministerio del Interior (SNCPV); control de cambios con fecha 30 de noviembre de 2024, versiones V1 y V2; en el control de cambios figuran también el equipo de investigación del SNCPV y el equipo de desarrollo de la UIS como revisor y aprobador; la maquetación del PDF no permite asignar con certeza quién cumple cada rol (p. 1). Documento técnico de diseño.
- **Diagnóstico de cómo circula la información entre entidades (pp. 5-6):**
  - «el proceso de captura de información se viene realizando en una serie de archivos tipo texto, hojas de cálculo y presentaciones, los cuales no han sido indexados entre sí para la consolidación de la información y su posterior análisis» (p. 5).
  - Esos archivos «se están generando por cada una de las entidades del orden nacional, entidades territoriales y entes de control que realizan el seguimiento a la conflictividad social en los territorios» (pp. 5-6).
  - Consecuencia declarada (p. 6): «lo que hace que la trazabilidad y la articulación de los mismos sea muy demorada», con un «riesgo alto en la pérdida de información, calidad de la información, desactualización y seguridad de la información». Y que la información «debe ser estandarizada en un modelo de datos común».
  - Es afirmación del documento; no trae medición ni casos.
- **Proceso con entidades (p. 6):** «Entre 2023 y julio de 2024 se levantan los requerimientos funcionales y no funcionales para el Sistema de información. En este proceso, el equipo de la UIS realiza distintas mesas de trabajo con los usuarios del sistema». Sin lista de entidades ni actas.
- **Hallazgo crítico para el producto (p. 7):** durante ese levantamiento no se desarrolló el modelo conceptual de la conflictividad: «el primer diseño del sistema de información con el que se cuenta en abril de 2024 no incluye variables e indicadores esenciales en la estructura de datos que permitan medir la conflictividad social como fenómeno complejo y multicausal». La versión 2.0 se terminaría en 2025.
- **Tipos de conflicto propuestos (Tabla 3, pp. 29-30), con causas estructurales y coyunturales** (las cuentas están en el texto): socioambientales (6 estructurales, 47 coyunturales), sociolaborales y del mundo del trabajo (10 y 37), derechos a la salud, educación y servicios públicos domiciliarios (4 y 36), uso y apropiación del espacio público (2 y 10); los conflictos «diferenciales por razones de sexo, raza y xenofobia» y por «política y gobernabilidad» están «en proceso de definición». La matriz «ha sido establecida en 2024 a través de un trabajo colaborativo por los investigadores e investigadoras del equipo nacional» y es «un intento preliminar de tesauro» (p. 29).
- **Seis variables del índice (tabla de contenido, p. 2):** intensidad, causalidad, actores, magnitud, frecuencia y dinámica; integración por regresión lineal (p. 3).
- Qué no hay aquí: ninguna entidad como entrevistada, ni el nombre de «convivencia» como tipo de conflicto del ICS.
- Clasificación: **interno** (documento técnico de consultoría con la entidad contratante; propiedad del Ministerio/UIS).

### Ficha 13. Instrumentos de recolección con entidades (Excel)

Tres archivos con el mismo instrumento de 24 columnas. Son registros de eventos de conflictividad diligenciados por entidades, no entrevistas.

**13a. `29042025 MANIFIESTA INSTRUMENTO RECOLECCIÓN ENTIDADES CONSOLIDADO.xlsx`** (D:\Min Interior 2023\; fecha de archivo 29-abr-2025). Hojas: MATRIZ (182 filas, 180 con datos), ANÁLISIS (32×20), Hoja2 (36×13).
- Columnas relevantes: fecha de registro, descripción, departamento, municipio, actores sociales (grupos, demandas, estrategias), tipo de entidades presentes (privada/pública/mixta), orden (local/regional/nacional/internacional), actores institucionales presentes, «¿Las entidades se coordinaron previo a la atención del conflicto manifiesto?», tipo de actividad, forma (de hecho/de derecho), condiciones generadoras, condiciones asociadas, consecuencias, estado y seguimiento de compromisos. No hay columna que nombre la entidad que reporta.
- Cifras (reconstruidas de la hoja MATRIZ; la hoja ANÁLISIS trae totales que no cuadran entre sí: 158, 157, 152 y 75): condición generadora, sociolaborales 67, socioambientales 33 (más 4 escritas en plural), política y gobernabilidad 21, acuerdos incumplidos 16, servicios públicos insatisfechos 6; 28 filas sin dato; hoja ANÁLISIS: convivencia 1 (de 152). Tipo de actividad: bloqueos 93, paros 18, mesas de diálogo 13 (23 filas sin dato). Orden: local 76, nacional 39, regional 18, municipal 11. Estado: inactiva 85, activa 67.
- **Coordinación entre entidades:** de 180 filas, solo 75 responden la pregunta de coordinación previa: SÍ 43 (57,3 % de 75), en proceso de articulación 24 (más 2 variantes escritas), NO 6; 105 filas están vacías (reconstruida). Los porcentajes de la hoja ANÁLISIS se calculan sobre 75, no sobre 180.
- Departamentos con más registros: Casanare 27, Meta 15, Antioquia 13, Santander 13, Putumayo 12; 22 filas sin departamento.
- Lectura: la categoría «convivencia» casi no aparece (1 caso), y el instrumento está dominado por conflictividad laboral, socioambiental y de bloqueos en el sector extractivo. Para convivencia ciudadana (riñas, ruido, basuras) este instrumento no sirve.
- Las entidades mencionadas en las descripciones incluyen ANM, ANLA, Defensoría del Pueblo, ANH, MME, alcaldías, personerías, gobernaciones y corporaciones autónomas (menciones en texto libre; no son «entidad informante»).
- Clasificación: **interno** (matriz de trabajo; contiene descripciones de eventos, actores y empresas).

**13b. `INSTRUMENTO RECOLECCIÓN ENTIDADES- CONFLICTIVIDAD 2025.xlsx`** (Downloads; hojas Hoja1 80×24, Hoja2 36×13).
- 78 registros con fecha de registro entre el 2 de enero y el 22 de abril de 2025; todos del mismo tipo («BLOQUEO A CAMPO DE EXPLORACIÓN O EXPLOTACIÓN» repetido en una columna), todos «inactiva» y con seguimiento «SI»; la pregunta de coordinación entre entidades está vacía en las 78. Casanare 25, Santander 10, Meta 9, Norte de Santander 8, Arauca 5 (reconstruida). Condición generadora: sociolaborales 64, servicios públicos 6, socioambiental 5.
- La entidad que lo diligenció no consta en el archivo; por el contenido (contratos de exploración y producción, operadoras) corresponde al sector de hidrocarburos.
- Clasificación: **interno**.

**13c. Otros formatos del mismo instrumento en Downloads** (MADR, ANH, ANM, consolidado BAC, entre febrero y abril de 2025): solo vistos por nombre; indican que al menos esas entidades diligenciaron el instrumento. No los abrí.

### Ficha 14. Hallazgos por búsqueda de nombre en `UIS - CAF 2025` y `Equipo de Investigación`

Búsqueda solo por nombre de archivo (entrevista, acta, mesa técnica, informe final, diagnóstico, mesas, sistema). Resultado:

- **Hay actas, pero de otro asunto:** en `Equipo de Investigación\SOPORTES INFORMES COATS\COATS CEDISCO ORGANIZADO (SI)` hay al menos 11 PDF de actas de sesiones COATS-CEDISCO de mayo a noviembre de 2023, y en `Soportes Actividad 3 - corte Nov 30 2023\Actas de reuniones` hay dos más. De ellas solo leí la del 7 de julio (ficha 9), que es la dedicada a sistemas de información. Las demás sesiones tratan conflictos concretos, no el diseño del sistema.
- **No hay un informe final de entrevistas a equipos técnicos.** El archivo `030724 Entrevistas Investigación + Formación.xlsx` es una convocatoria y calificación de candidatos para el equipo de investigación y formación (columnas: persona, equipo, rol, contacto, puntaje de entrevista y de experiencia). Es **proceso de selección de personal**, contiene nombres y teléfonos; no es de entidades y no se usa ni se reporta su contenido.
- `Documento Diagnóstico conflictividad.pdf` (42 pp., en `Equipo de Investigación\Informes y docs`; sin fecha en el documento): «Documento de lineamientos técnicos para el análisis de la conflictividad social». Su introducción (p. 2) dice que se basó en la revisión de «los informes de conflictividad social elaborados por los COATS» durante diciembre de 2022 a diciembre de 2023 y en literatura, y **no en entrevistas**. Anuncia un capítulo de diagnóstico de necesidades de información (p. 2) cuyo texto en la sección 6.3 (pp. 38-39) es una sola frase sin contenido. Útil por su lista de categorías de conflicto (p. 30): acuerdos incumplidos, **convivencia** («recoge los conflictos generados por situaciones de conflictividad en el marco de la convivencia ciudadana»), económicos, laborales, política y gobernabilidad, servicios públicos y socioambiental. Clasificación: **interno / por confirmar** (documento de lineamientos sin fecha ni versión final marcada).
- `30082024 Presentación COATS - Balance Mesas.pdf` (15 pp.; agosto de 2024): balance de instancias de diálogo; no es del sistema de información, pero sus diapositivas finales (pp. 12-13) formulan a las entidades: «¿Su entidad tiene registro de las instancias de diálogo y los compromisos derivados de éstas?» y proponen «¿Instrumento común de seguimiento?». Son preguntas, sin respuestas. Clasificación: **interno**.
- `UIS - CAF 2025\4.8. RECOMENDACIONES OBSERVATORIO.docx`: recomendaciones de dotación de un observatorio (20 personas); sin relación con las entidades ni con el sistema.
- No abrí `UIS - CAF 2025\DOCUMENTOS TÉCNICOS PREVIOS\DIAGNOSTICO Y ANÁLISIS DE LAS METODOLOGIAS EXISTENTES 1 ER AVANCE.doc` (formato .doc antiguo, es de metodologías, no de sistemas) ni los PDFs de metodología de la carpeta.

### Síntesis del Bloque C (5 líneas)

1. No existe en el disco un acta o informe final de «entrevistas a equipos técnicos»; las actas del levantamiento de requisitos (ANT, Ambiente, UNP, nov-2023) están en un enlace externo de Drive. `Entrevistas.docx` y los protocolos son de otro estudio (consentimiento de la Johns Hopkins y guías sobre negociación con manifestantes).
2. La evidencia primaria más cercana es el acta 24 del COATS-CEDISCO (7-jul-2023): siete entidades exponen su sistema (ANH, INPEC, ANT, ANLA, Ambiente, DNP, Trabajo); cada una registra solo su tema, con Excel, sistemas propios o ninguno, y no comparten términos ni alertas.
3. El problema que el Estado declara es de interoperabilidad y lenguaje común, no de ciudadanos que se equivocan de puerta; la única entidad que reconoce reclamos fuera de su competencia es el Ministerio del Trabajo, sin decir a dónde van.
4. La solución adoptada por la UIS en 2024 fue crear usuarios para las entidades externas, porque la integración «podría no ser alcanzada debido a las disparidades en los lenguajes que emplean»; el modelo del ICS reconoce que el diseño de 2024 nació sin variables de conflictividad.
5. Ningún archivo del bloque es publicable: todos son internos (actas, documentos de gerencia con datos personales, matrices con eventos y empresas). Citar solo como hechos generales y con visto bueno del Ministerio.

## 9. Verificación: método y resultados

**Método.** Un script extrae cada cita entre comillas de las fichas y la busca literal en el texto normalizado del archivo fuente (PDF con pymupdf, Word y Excel leyendo su contenido). Después, revisión manual de las cifras clave contra la página y, cuando la cifra está en un gráfico, contra la imagen de la lámina.

**Resultados.**

| Lote | Citas extraídas | Literales | Lo que queda sin calce literal |
|---|---:|---:|---|
| A (percepción y sistema) | 199 | 160 (80 %) | Nombres de hojas, etiquetas de gráficos, líneas reordenadas por la extracción, frases del encargo que el agente puso entre comillas |
| B (tendencias y causas) | 199 | 153 (77 %) | Nombres de archivos y hojas, categorías, encabezados del propio agente, citas de documentos cuya ruta la ficha no traía completa |
| Citas clave rechequeadas a mano | 21 | 19 | Dos tenían una palabra cambiada; quedaron corregidas en este documento |

**Correcciones aplicadas sobre las fichas de los agentes.**

- Defensoría, primer trimestre 2025, p. 9: la cita empieza «comunidades campesinas e indígenas…», sin «las».
- Balance general sobre la base de Defensoría: el texto dice que la lectura «pudo servir de insumo para la Superintendencia de salud», no «como insumo».
- El 43 % y el 49 % de la Policía como primer canal (ruido y riñas) son de la presentación 071-24 de noviembre de 2024, pp. 27 y 28, no del informe 288-23. Verificados en la imagen.
- Tipo de acción en la base de Defensoría: el agente agrupó 1.112 de hecho y 18 violentas; el conteo de Cerebro da 1.113 y 22 al unificar variantes de escritura. Manda el de Cerebro.

**Comprobaciones puntuales hechas por Cerebro** (todas literales en la página indicada):

- C&C 288-23: «agrava la percepción de seguridad» y el 70 % (p. 92); 61 % y 44 % (p. 99); 48 %, 52 %, 11 % y «las autoridades no hacen nada» (p. 107); 81,6 % y «poca policía» (p. 186); 4.028 encuestas y 32 ciudades (p. 121); 49 % (p. 169).
- Defensoría anual 2023: la distribución de destinatarios (p. 54), «desconfían de la institucionalidad…» (p. 9), «prevenir el escalamiento…» (p. 57).
- Defensoría primer trimestre 2025: «La ausencia de respuestas oportunas…» (p. 9); «incumplimiento» en pp. 2, 3, 4, 5 y 9; «evitar la escalada de conflictos» (p. 4).
- Presentación de tendencias 2024: «343 eventos», «39,02», «urbanización de la protesta» (p. 66); «acuerdos incumplidos» (pp. 18, 60 y 66); «sugiere una profunda insatisfacción ciudadana» (p. 60).
- Documento de ítems de análisis: las tres frases del taller con instituciones (p. 35) y la del estallido de 2019 a 2021 (p. 30).
- Conflictividades latentes y manifiestas: secciones 4.6 a 4.8 (pp. 31 y 32).
- Balance general sobre la base de Defensoría: «desplazarse hasta la capital», «centralidad que tiene Bogotá», «identifica a los actores a quienes compete», «408 eventos» y «dichos compromisos se rompan».
- Modelo del Índice de Conflictividad Social: «no han sido indexados entre sí» (p. 5).

**Lo que la verificación no cubre.** Que una cita sea literal no prueba que la lectura del agente sea la correcta; las paráfrasis sin comillas de las fichas quedan bajo su responsabilidad y se revisaron solo en las cifras que entran a la parte 3.

## 10. Inconsistencias que hay que decidir antes de citar

1. **La segunda consultoría de C&C tiene tres números:** 071-24 (archivo), 048-24 (portada) y DC-050 de 2024 (contrato). Parece la misma; no se puede cerrar con los archivos.
2. **Eventos con actor institucional: 408 o 606.** El balance dice 408; el conteo de Cerebro sobre la base da 606 con algún dato en la columna. Son criterios distintos (el balance parece contar solo entidades específicas). Recomendación: citar el 64 % sin entidad (1.076), que sí coincide en las dos fuentes.
3. **Regiones de la base de Defensoría:** el balance da Caribe 533, Centro 465, Pacífico 249, Nororiente 185, Noroccidente 178, Amazorinoquía 45; el conteo de Cerebro da 530, 473, 248, 184, 160 y 44, más 43 sin región. Diferencia de normalización; la de Noroccidente es grande. No usar cifras por región sin revisar.
4. **Total del balance febrero-agosto:** la tabla de causas suma 1.681, uno menos que la base.
5. **Fechas fuera de periodo en la base:** seis en 2014 y una en 2023, casi seguro errores de digitación; el periodo real es febrero a agosto de 2024. Guainía aparece dos veces por escritura.
6. **Balance consolidado del SNCPV:** dice «abr-2026» (el insumo es de abril de 2025) y «36 departamentos» (son 32 más Bogotá).
7. **Presentación de tendencias:** el gráfico por departamento y las láminas por departamento dan totales distintos (Bogotá 365 frente a 346, por ejemplo). El 39,02 % de acuerdos incumplidos es sobre los 879 eventos de política y gobernabilidad, no sobre los 4.216 del total (serían 8,1 %).
8. **Acuerdos incumplidos según la fuente:** 5,5 % (base de Defensoría), 24,5 % (base SNCPV septiembre a noviembre de 2024), 39,02 % de los eventos de política (tendencias). Codificaciones distintas, no realidades distintas.
9. **Violencia intrafamiliar:** la presentación de 2024 pone 12 % para 2023, pero el informe 288-23 dio 27 %. Parece error de transcripción; no se usa.
10. **Victimización:** 29 % en 288-23 y 28 % en la comparación de 2024, con la pregunta cambiada de periodo («de enero a hoy» frente a «en el último año»).
11. **Ficha cualitativa del 288-23:** 20, 21 o 22 entrevistas según la página; 18 mesas listadas en una tabla de 14 filas.
12. **Causa principal de la percepción según C&C:** el borrador de diciembre de 2023 dice que es el atraco; el informe final pone la convivencia como agravante. Ninguno de los dos lo mide.
13. **Instrumento de recolección con entidades (2025):** la hoja de análisis trae totales que no cuadran entre sí (158, 157, 152, 75); fechas de registro hasta 2026.
14. **«Causas y efectos» de la política de diálogo social:** las referencias son portadas genéricas de ministerios y no se pudieron verificar. Todo lo que salga de ahí va «por confirmar».

**Resuelta en esta verificación:** el 43 % de la Policía en ruido, que el memo anterior dejaba «por confirmar», está confirmado (071-24, p. 27, imagen).

## 11. Lo que no se encontró, lo que no se leyó y los pendientes

### 11.1 Pendientes que dependen de Juan

1. **Restaurar la base de Defensoría de la Papelera de D:** `28082024 Revisión Datos Defensoria.xlsx` y copiarla a un lugar seguro antes de que la papelera se vacíe. No encontré otra copia en el disco. Si la tienes en OneDrive o en el correo, esa es la viva.
2. **Actas de las entrevistas con ANT, Ministerio de Ambiente y UNP** (noviembre de 2023): están en el enlace de Google Drive que cita el documento de requerimientos de la UIS (§1.5, «Anexo 9»). Solo tú decides si vale la pena buscarlas.
3. **Autorización para cifras de C&C:** en el pitch van con fuente; si alguna vez van al repositorio, primero el visto bueno de la UIS o el Ministerio.
4. **Decidir la cifra de actor institucional** (recomendación: el 64 % sin entidad).

### 11.2 Lo buscado y no encontrado, y lo no leído (fichas de los agentes)

Las dos listas siguientes son las de cada agente, sin recortar.

**Lote A (percepción y sistema de información):**

- **Informe final o actas de las entrevistas a equipos técnicos de entidades para el sistema de información:** no están en D: ni en Downloads. Dónde deberían estar: enlace de Google Drive citado en §1.5 del documento 03 (actas ACTA-01 a ACTA-06 y «Anexo 9. ActasDeReunionesLevantamientoDeRequisitos»); no accesible desde el disco y no lo busqué en la nube por la regla de solo lectura local.
- **`05_Documento de historias de usuario 2024-04-30.docx` (15 MB):** no se abrió porque ni el documento 01 ni el 03 remiten a él para las entrevistas.
- **`02_DocumentoDeIdentificacionAnalisisYgestionDeStakeholders.pdf`:** citado en el documento 01; no está en la carpeta.
- **Respuestas a los «Protocolo de Entrevista FASE 1/2/3»:** no hay; solo las guías.
- **`Entrevistas.docx`:** un elemento gráfico sin inspeccionar; su texto sí se leyó completo.
- **`288-23 BBDD Anonimizada V1.xlsx`:** no abierto por instrucción; solo se anotó su forma (4.029 filas, 293 columnas, hoja «Librp de códigos»).
- **Zip de 1,1 GB de la raíz de D: y prototipos de 43 MB:** no abiertos por instrucción.
- **Anexos de las actas COATS-CEDISCO (pp. 14 a 99 del acta 24) y las demás actas de 2023:** no leídos; solo se leyó el acta del 7 de julio (pp. 1 a 13).
- **Diapositivas con capturas de pantalla** (ANH pp. 4 y 6; Ministerio del Trabajo pp. 7 a 10): el texto no se extrae; de ANH p. 5 se verificó la imagen renderizada; las capturas del sistema de Trabajo no se interpretaron.
- **`INSTRUMENTO RECOLECCIÓN ENTIDADES` de MADR, ANH, ANM y consolidado BAC (Downloads):** solo vistos por nombre.
- **`UIS - CAF 2025\...\DIAGNOSTICO Y ANÁLISIS DE LAS METODOLOGIAS EXISTENTES 1 ER AVANCE.doc`:** formato antiguo, no abierto; no trata de entidades ni de sistemas.
- **Contenido de personas:** nombres, teléfonos y correos presentes en el acta 24, el documento 03 y el archivo de entrevistas de candidatos no se reportan.

**Lote B (tendencias, causas y bases):**

1. **La base Excel de Defensoría solo existe en la Papelera** (`$R5U6KKX`). No la restauré ni copié, porque la instrucción fue solo lectura. Hace falta que Juan la restaure.
2. **No hay columna «entidad demandada» ni «a qué entidad se dirigió la demanda» en ninguna base de Defensoría.** Lo más cercano: «ACTOR: CONTRAPARTE», «ACTORES INSTITUCIONALES» (vacíos en 64%) y, en la base propia del SNCPV, «RESPONDIENTE». Los porcentajes por entidad con palabras clave son reconstruidos y subestiman.
3. **«La demanda no llega a la entidad competente» como causa de escalamiento:** no lo aborda ninguno de los 12 documentos.
4. **Tiempos de respuesta institucional:** ningún documento los da; solo duración de conflictos (ficha 8: mediana 2 días) y de movilizaciones (CFMF: mediana 7 horas). Acuerdos incumplidos con fecha y entidad: solo casos aislados (fichas 4 y 5).
5. **Cuántos acuerdos se incumplen en total:** la única medida es la proporción de eventos cuya causa es acuerdos incumplidos (5,5%, 24,5%, 39,02% de política y gobernabilidad); ninguna mide el cumplimiento de acuerdos como tal. Solo la ficha 8 da «1 de 161» llegando a seguimiento formal.
6. **Imágenes no inspeccionadas:** 22 en el docx de la ficha 6, 6 en el de la ficha 8 y las pp.74 a 77 de la ficha 1. Podrían traer gráficos con cifras adicionales.
7. **Inconsistencias que hay que decidir antes de citar:** totales por departamento de la presentación (ficha 1), 408 frente a 606 eventos con actor institucional (ficha 6 y Parte 1), 1.681 frente a 1.682 (ficha 7), «abr-2026» y «36 departamentos» (ficha 8).
8. **Ficha 11:** las referencias bibliográficas no son verificables; todo lo que se cite de ahí queda «por confirmar».
9. **Lectura parcial:** ficha 3 (portada, índice, introducción, ítems, partes del taller y recomendaciones; no el marco teórico ni anexos), ficha 4 (no leí el pronóstico 2024) y ficha 10 (las pp.34-35 son tablas en imagen que no leí).
10. **Ficha 9b:** PDF solo imagen; la lista de entidades es lectura manuscrita aproximada y no tiene contenido temático.
11. **Hoja «Estado del conflicto»** del Excel de matrices: vacía en esta copia.
12. **Nombres de personas:** los documentos incluyen funcionarios, autores y víctimas; no copié ninguno, y las listas de asistencia no deben subirse al repositorio público.

## 12. Inventario de fuentes

Rutas relativas a `D:\Min Interior 2023\` salvo que se indique `Descargas\` (`C:\Users\juanf\Downloads\`). «Parcial» dice qué quedó sin leer.

| # | Archivo | Qué es | Fecha | Etiqueta | Lectura |
|---:|---|---|---|---|---|
| 1 | `Cifras y Conceptos\288-23 Documento final.pdf` | Informe final C&C para la UIS: revisión documental, 15 acciones, resultados de encuesta, mapas | feb-2024 | Con permiso | Completa (193 pp.) |
| 2 | `Cifras y Conceptos\288-23 Tablas de salida.xlsx` | Tablas ponderadas y sin ponderar de la encuesta | ene-2024 | Con permiso | Confirmación de cifras |
| 3 | `Cifras y Conceptos\288-23 BBDD Anonimizada V1.xlsx` | Microdatos anonimizados (4.028 × 293) | 2024 | Con permiso | No abierta, por diseño |
| 4 | `071-24 PPT Entrega Final Cliente.pdf` | Segunda medición C&C, comparación 2023 y 2024 | nov-2024 | Con permiso | Completa (38 pp.) |
| 5 | `Descargas\DC_050_2024_Cifras_y_conceptos.pdf` | Contrato UIS y C&C | oct-2024 | Interna | Completa |
| 6 | `Cifras y Conceptos\20 acciones de gobierno… V4. 21.12.2023 (1).docx` | Borrador de política de C&C | dic-2023 | Interna | Completa |
| 7 | `Descargas\drive-download-…\Act 6 - Encuestas percepción Oct 2024 - SNCPV.pdf` | Resumen del SNCPV de encuestas de terceros (Invamer, ICP) | oct-2024 | Interna | Completa |
| 8 | `Descargas\PRESENTACION TENDENCIAS  (1).pptx.pdf` | Tendencias de la movilización 2024 (SNCPV) | nov-2024 | Interna | Parcial: pp. 74 a 77 son imagen |
| 9 | `Documentos técnicos SNCPV\…\INSUMOS TÉCNICOS\final conflictividades latentes y manifiestas 20-02-2024.pdf` | Documento técnico del SNCPV | feb-2024 | Interna | Completa |
| 10 | `…\INSUMOS TÉCNICOS\Documento Tecnico Items y Categorias de analisis conflictividad.pdf` | Ítems de análisis, con taller con instituciones | 2023-2024 | Interna | Parcial: sin marco teórico ni anexos |
| 11 | `…\INSUMOS TÉCNICOS\COATS No 38 Balance 2023.pdf` | Balance de las sesiones COATS 2023 | dic-2023 | Interna | Texto parcial; imágenes de pp. 8, 9, 20 y 21 |
| 12 | `INFORME ANUAL CONFLICTIVIDAD 2023  28-02-24 DEFENSORIA.pdf` | Informe anual de conflictos sociales manifiestos | feb-2024 | Pública | Parcial: sin pronóstico 2024 (pp. 45 a 53) |
| 13 | `Informe Primer Trimestre  2025 Conflictos Sociales Manifiestos DEFENSORIA.pdf` | Informe trimestral | 2025 | Pública | Completa (9 pp.) |
| 14 | Papelera de D:, `…\ESCRITORIO\28082024 Revisión Datos Defensoria.xlsx` | Tabulación evento por evento de los reportes semanales de la Defensoría | ago-2024 | Interna (fuente pública) | Completa, conteo propio |
| 15 | `Banace General CM en base a DP 2024.docx` | Balance narrativo de la base anterior | 2024 | Interna | Texto completo; 22 imágenes sin ver |
| 16 | `BALANCE CONFLICTIVIDAD MANIFIESTA FEBRERO-AGOSTO 2024.docx` | Borrador del balance | 2024 | Interna | Completa |
| 17 | `Descargas\Balance_Conflictividad_SNCPV.docx` | Consolidado SNCPV, 161 eventos de 2025 | 2025 | Interna | Texto completo; 6 imágenes sin ver |
| 18 | `CONSOLIDADO CFMF TERRITORIAL (1).xlsx` | Base propia de monitoreo del SNCPV, 2.603 eventos de 2024 | 2024 | Interna | Frecuencias |
| 19 | `29042025 MANIFIESTA INSTRUMENTO RECOLECCIÓN ENTIDADES CONSOLIDADO.xlsx` | Registros de eventos diligenciados por entidades | abr-2025 | Interna | Frecuencias |
| 20 | `Descargas\INSTRUMENTO RECOLECCIÓN ENTIDADES- CONFLICTIVIDAD 2025.xlsx` | Mismo instrumento, sector hidrocarburos | 2025 | Interna | Frecuencias |
| 21 | `REPORTES DIR SEGURIDAD - 2024.2\…\Matrices_IndiceConflictividadSocial_SNCPV.xlsx` | Matrices metodológicas del índice | 2024 | Interna | Completa |
| 22 | `Equipo de Investigación\Informes y docs\Documento Diagnóstico conflictividad.pdf` | Lineamientos técnicos de análisis | 2023-2024 | Interna | Parcial: pp. 34 y 35 son imagen |
| 23 | `02 12  24 Causas y efectos (1).docx` | Árbol de problemas de la política de diálogo social | dic-2024 | Interna | Completa; referencias no verificables |
| 24 | `Equipo de Investigación\SOPORTES INFORMES COATS\…\07-07-23. ACTA COATS - CEDISCO 24.pdf` | Acta de la sesión sobre sistemas de información | jul-2023 | Interna | Parcial: pp. 1 a 13 de 99 |
| 25 | `…\JULIO\07-07-23\Presentaciones\` (ANH, DNP, Ministerio del Trabajo) | Presentaciones de las entidades en esa sesión | jul-2023 | Interna | Completa, salvo capturas de pantalla |
| 26 | `Sistema de Información\Requerimientos sistema de información.docx` | Requerimientos iniciales | oct-2023 | Interna | Completa |
| 27 | `Sistema de información 2024\01_Documento de gerencia y gestión del proyecto.docx` | Gerencia del proyecto UIS | abr-2024 | Interna | Secciones pertinentes; 13 gráficos sin ver |
| 28 | `Sistema de información 2024\03_DocumentoDeRequerimientos-2024-04-30 (1).docx` | Requerimientos validados | abr-2024 | Interna | Secciones pertinentes |
| 29 | `Modelos ICS y versión 2.0 Sistema Información-…\Modelo conceptual Indice de Conflictividad Social_bateria de variables e indicadores.docx.pdf` | Modelo conceptual del índice | 2024 | Interna | Secciones pertinentes (63 pp.) |
| 30 | `Descargas\Entrevistas.docx` | Consentimiento de un estudio de la Johns Hopkins | nov-2024 | No usar | Completa |
| 31 | `Descargas\Protocolo de Entrevista FASE 1, 2 y 3.docx` | Guías de entrevista sin respuestas | jul-2025 | Interna | Completa |
| 32 | `Descargas\COATS NO 55.pdf` | Lista de asistencia escaneada | abr-2025 | No usar (datos personales) | Rasterizada |
| 33 | `30082024 Presentación COATS - Balance Mesas.pdf` | Balance de instancias de diálogo | ago-2024 | Interna | Revisada (pp. 12 y 13 citadas) |

Descartados por no ser lo que parecían (detalle en la parte 7): `INFORME_INVESTIGACION (1).xlsx`, las dos `BASE DE DATOS PROYECTO MININTERIOR` (contratación de personal, con datos personales), `BASE DE DATOS INFORMES - RELACIÓN INFORMES.xlsx` (índice de 25 informes propios), `CONSOLIDACIÓN CONFLICTIVIDAD MANIFIESTA 27112024 BOLETIN 1.xlsx` (un solo día) y `030724 Entrevistas Investigación + Formación.xlsx` (selección de personal).
