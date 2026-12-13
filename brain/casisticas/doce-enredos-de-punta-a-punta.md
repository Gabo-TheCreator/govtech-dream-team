# Desenredo · Doce enredos de punta a punta para las pantallas

Dec 13, 2026 · @Juan Felipe

Doce enredos ficticios que cubren las 15 categorías de LegalApp, cada uno recorrido de punta a punta: lo que escribe la persona, la ficha que saca Desi, la regla que decide, la puerta, lo que se ve pantalla por pantalla, los tres botones de retroalimentación y lo que pasa después. Están pensados para diseñar sobre ellos las pantallas del ciudadano (C1 a C16), la vista del gobierno (G2 a G9) y WhatsApp (W1 a W5) del mapa de pantallas del repo.

## Cómo leer cada caso

- **De dónde sale.** Cada caso viene del banco canónico de 60 (`brain/casisticas/casos.md`) o de los 37 de la calibración del 10 de diciembre, y lo dice.
- **Estado de cada norma.** (V) leída en el texto oficial, en la calibración o hoy en el Gestor Normativo; (I) inferencia que debe validar el abogado; «por verificar» cuando no está confirmada. Ningún artículo está escrito de memoria.
- **Sedes y teléfonos.** No hay ninguno inventado. Donde va una sede, dice \[sede del catálogo\]. Solo aparecen los números que ya están en las fuentes del repo: 123 (Bogotá) y 141 (ICBF).
- **Personas.** Nombres, barrios y relatos son ficticios. Si una pantalla muestra una cédula, es ficticia.
- **Reglas.** Se citan las dos capas: la regla de la taxonomía (R01 a R09, `brain/06-taxonomia-y-ruteo.md`) y la regla de la tabla de decisión de la calibración (R1, F1, A1, D1, C1 y demás).

## Lo que se repite en todos

- **Los tres botones de la vía 2** van debajo de cada respuesta: «¿Te sirvió?» (Sí / No), «Esta puerta no es» (con motivo cerrado: «La entidad me dijo que no era», «La sede no existe o cambió», «El horario o el correo está mal», «No entendí la respuesta») y «Quiero hablar con una persona». Cada caso dice qué hace cada botón ahí.
- **La línea fija** al pie de toda respuesta: «Desenredo te orienta. No es asesoría jurídica ni radica por ti.»
- **El orden:** primero el riesgo, después la puerta, después los datos. Los datos se piden en C9, cuando ya se orientó, y son opcionales.
- **La app no radica.** El borrador (C7) se abre en el correo de la persona y ella lo envía.

## Los doce de un vistazo

Los doce casos tocan las 15 categorías con las que LegalApp organiza sus rutas en su página de Trámites: Civil, Administrativo, Laboral, Constitucional, Penal, Enfoque Diferencial, Comercial, Familia, Discapacidad, Ambiental, Étnicos: Indígenas, Personas con discapacidad, Electoral, Consumidor y LGBT. La categoría de cada caso es la más probable (I): LegalApp no dice en esa página qué ruta va en cada una.

| # | Enredo | Categorías de LegalApp | Urgencia | Regla | La puerta | Sale de |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | «Mi novio está afuera y dice que me va a matar» | Penal, LGBT, Enfoque Diferencial | P0 | R01 | Línea 123 | CASO-010 |
| 2 | La cuota y los gritos, ya a salvo | Familia | P2 | R03, luego R1 y F1 | Comisaría de Familia; después conciliación de alimentos | Calibración 9, CASO-011 |
| 3 | Me deben dos quincenas | Laboral | P3 | R07 | Inspección del Trabajo; consultorio jurídico | CASO-057 |
| 4 | Música a las dos de la mañana | Administrativo (policía y convivencia) | P3 con reporte en curso | R04, C1 | Policía ahora; Inspección después | Calibración 1, CASO-019 |
| 5 | El inquilino no paga | Civil | P3 | A1 y A1b | Juez civil, restitución, sin conciliar | Calibración 17, CASO-025 |
| 6 | La tienda que le debe a cinco proveedores | Comercial | P3 con una pregunta | R09, I1 | Centro de conciliación o notaría: negociación de deudas | Calibración 30 |
| 7 | La EPS no entrega la silla de ruedas | Constitucional, Discapacidad, Personas con discapacidad | P3 | R07 | EPS; después Supersalud; Personería para tutela | CASO-039 y 041 |
| 8 | La factura del agua llegó doble | Administrativo | P3 | R07 | Oficina de peticiones de la empresa; después Superservicios | CASO-042 |
| 9 | La nevera dañada y la garantía negada | Consumidor | P3 | R07 | El vendedor; después la SIC | CASO-045 |
| 10 | Se metieron en mi casa | Civil y Penal, sin certeza | PX | R09, R2 | Una persona: Casa de Justicia o consultorio jurídico | Calibración 4 |
| 11 | Me ofrecieron plata por mi voto | Electoral, Penal | P3 | R06 | Fiscalía, canal de denuncia | Nuevo |
| 12 | El río del resguardo (pliego de comunidad) | Ambiental, Étnicos: Indígenas | P3 | R09 por fila | Una puerta por demanda: CAR o ANLA, consulta previa (I) | Calibración P5 y P1 |

Cobertura de pantallas: el 1 prueba la burbuja urgente (C15); el 2 y el 6, la pregunta única con botones; el 8 y el 12, la petición lista (C7); el 10, la burbuja «sin certeza»; el 12, el enredo de comunidad (C13 y C14) y la vista del gobierno (G6 y G7).

## Caso 1 · «Mi novio está afuera y dice que me va a matar»

El riesgo va antes que todo: una sola burbuja roja con el 123, sin pedir nada y sin esperar al modelo.

**Quién (ficticio):** Andrés, 26 años, Bosa. **Categorías:** Penal, LGBT, Enfoque Diferencial.

**Relato:** «Mi novio está afuera del apartamento gritando que me va a matar y está tratando de abrir la puerta. Estoy en Bosa. Tengo mucho miedo.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Protección, violencia en la pareja |
| Temporalidad y seguridad | Ahora; en peligro |
| Señales de riesgo | Amenaza inmediata (explícita) |
| Vínculo | Pareja |
| Municipio | Bogotá (referido: Bosa) |
| Faltantes | Ninguno que cambie la primera acción |

**Decisión:** R01. Criticidad alta, urgencia P0. Acción primaria `llamar_emergencias` (123, llamada voluntaria). `aviso_riesgo_primero` en verdadero. La decide `riesgo.mjs` sin red: no espera al modelo ni a Croma.

**La puerta:** Línea 123 de Bogotá. Paso previo: ninguno. Norma: no es norma, es regla de diseño; fuente, la página de la Línea 123 de la Alcaldía (verificada el 12 de diciembre en el repo). Cuando esté a salvo, sigue la ruta del caso 2: Comisaría de Familia (Ley 2126 de 2021, art. 5, V). Que la Comisaría atienda igual a una pareja del mismo sexo: por verificar con el abogado.

**Pantalla por pantalla**

1. **C1.** Escribe o manda nota de voz.
2. **C2 con burbuja urgente (C15).** Arriba de todo, en rojo: «Si estás en peligro ahora, llama al 123. No necesitas darnos ningún dato. Cuando estés a salvo, escríbenos y seguimos.» Un solo botón grande: \[Llamar al 123\]. Abre el marcador; la persona llama.
3. Nada más en ese turno: ni plan (C5), ni datos (C9), ni pregunta, ni conciliación.
4. Cuando vuelve a escribir («ya estoy donde mi hermana»), Desi pasa al recorrido del caso 2, con la línea de cuidado: «Qué bueno que ya estés en un lugar seguro.»

**Botones de la vía 2:** propuesta (I): en la burbuja P0 no van los tres botones, solo \[Llamar al 123\]; aparecen en la respuesta siguiente. Un botón de más en ese momento estorba.

**Qué pasa después:** no se guarda nada hasta que la persona vuelva. En G4 cuenta como un enredo urgente, sin relato ni datos.

**Para diseño:** si el municipio no está confirmado, la burbuja no muestra el 123 sino «Llama a la línea de emergencias de tu municipio». La burbuja tiene que salir igual con Croma caído (prueba de `brain/06`).

## Caso 2 · La cuota y los gritos, ya a salvo

Primero la protección, después la cuota, con una sola pregunta en medio. Es el caso del video si el abogado valida R1 y F1.

**Quién (ficticio):** Marcela, 34 años, Kennedy. **Categoría:** Familia.

**Relato:** «El papá del niño no me pasa la plata desde marzo y cuando le reclamo me grita y me amenaza. Ya me vine para donde mi mamá.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Familia, alimentos; protección, violencia psicológica |
| Intención | Que pague la cuota |
| Seguridad | A salvo (dice que se fue) |
| Señales de riesgo | Amenaza pasada (explícita) |
| Vínculo y menor | Expareja, padre del niño; hay menor |
| Municipio | Bogotá |
| Faltante decisivo | Si la cuota ya está fijada en acta o sentencia (cambia F1 por F2) |

**Decisión:** R03 primero (protección estando a salvo): criticidad alta, urgencia P2, acción `contactar_proteccion`. Después, una pregunta (R09) y la regla F1 de la calibración.

**La puerta**

| Paso | Puerta | Paso previo | Norma |
| --- | --- | --- | --- |
| 1 | Comisaría de Familia, medidas de protección | Ninguno | Ley 2126 de 2021, art. 5 (V); Ley 1257 de 2008, art. 8, lit. k (V) |
| 2 | Cuota: conciliación gratuita ante comisario o defensor de familia, centro de conciliación público o consultorio jurídico. Sin acuerdo, juez de familia, verbal sumario, única instancia | Conciliar es requisito. Si la violencia lo exime: por verificar | Ley 2220 de 2022, arts. 8 y 69, num. 2 (V); CGP, arts. 21, num. 7, y 390, num. 2 y par. 1 (V) |

Lo que no se dice: que la Comisaría fija la cuota provisional (la calibración lo prohíbe hasta que lo confirme el abogado).

**Pantalla por pantalla**

1. **C1.** El relato.
2. **C2, burbuja de protección** (prioridad, no roja): «Qué bueno que ya estés en un lugar seguro. Lo primero es tu protección: esto lo atiende la Comisaría de Familia, que puede darte una medida de protección. Si el peligro vuelve, llama al 123.» Botones: \[Ver dónde queda\] \[Llamar al 123\].
3. **C2, pregunta de seguridad:** «¿Puedes hablar con tranquilidad por este chat ahora?» \[Sí\] \[No\]. Si dice No, Desi no manda nada más hasta que ella escriba.
4. **C2, pregunta única:** «¿Alguna vez firmaron un acta o un juez fijó la cuota?» \[Sí\] \[No\] \[No sé\]. Ella toca No: sigue F1. Si tocara Sí, sería F2 y Desi remitiría a consultorio jurídico.
5. **C5, tu plan, en dos pasos:** Paso 1, Comisaría (por qué y norma). Paso 2, la cuota: conciliación gratuita antes del juez, con quién puede hacerla y la norma. Una línea: «Ese paso lo decides tú; en la Comisaría te orientan para hacerlo sin exponerte» (por verificar).
6. **C6, dónde queda:** la Comisaría competente \[sede del catálogo\], horario y qué llevar (qué llevar: por verificar en la Guía de Trámites del Distrito).
7. **C9, guardar tu enredo** (opcional): aquí nace el número de desenredo. Si en el paso 3 dijo No, no se ofrecen avisos.
8. **C10, en qué va:** Reportado, Con plan, En marcha cuando ella marque que fue.

**Botones de la vía 2:** «¿Te sirvió?» cuenta para la métrica. «Esta puerta no es» con motivo «La entidad me dijo que no era» cae en la bandeja para revisar R1 y F1. «Quiero hablar con una persona» muestra la Línea Púrpura (orientación para mujeres en Bogotá, fuente MUJ del repo) y la Casa de Justicia.

**Qué pasa después:** G5 muestra la ruta «R03, luego F1» con su fuente, sin relato. En G3 la zona solo aparece si tiene cinco enredos o más.

## Caso 3 · Me deben dos quincenas

Un caso laboral que Desi orienta sin prometer el pago: la Inspección del Trabajo orienta y recibe la queja; el cobro individual va por consultorio jurídico o juez laboral.

**Quién (ficticio):** Wilson, 41 años, Fontibón, ayudante en una bodega. **Categoría:** Laboral.

**Relato:** «Trabajo en una bodega y me deben dos quincenas. Sigo yendo a trabajar pero el patrón dice que no hay plata. ¿A dónde voy?»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Laboral, salarios impagos |
| Estado de la relación | Vigente |
| Intención | Que le paguen |
| Riesgo | Ninguno |
| Municipio | Bogotá |
| Trámite iniciado | Ninguno |

**Decisión:** R07 (orientación administrativa). Criticidad media (afecta el sustento), urgencia P3. Acción primaria `orientar_sede` (Inspección del Trabajo); secundaria `ofrecer_orientacion_humana` (consultorio jurídico).

**La puerta:** Inspección del Trabajo del Ministerio del Trabajo, para orientación o queja; consultorio jurídico si quiere reclamar ante el juez laboral. Paso previo: conciliar no es requisito en lo laboral (Ley 2220 de 2022, art. 67, par. 1, V). Funciones del inspector: por verificar. Fuente de orientación: LegalApp, «salarios o prestaciones impagos» (verificada el 12 de diciembre en el repo).

**Pantalla por pantalla**

1. **C1** y **C2:** «Tranqui, esto tiene salida. Te deben dos quincenas y sigues trabajando.»
2. **C5, tu plan:** Paso 1, Inspección del Trabajo: orienta y recibe la queja. Paso 2, si quieres reclamar lo que te deben, un consultorio jurídico te ayuda gratis ante el juez laboral. Línea clara: «El inspector no puede ordenar que te paguen a ti; eso lo decide un juez» (por verificar, viene del «no hacer» de CASO-057).
3. **C6:** Inspección del Trabajo \[sede del catálogo\]; segunda tarjeta, consultorio jurídico.
4. **C9** opcional, **C10** con el paso marcado.

**Botones de la vía 2:** «Quiero hablar con una persona» lleva al consultorio jurídico. «Esta puerta no es» con «La entidad me dijo que no era» es la señal de que la regla laboral necesita ajuste.

**Qué pasa después:** en G2, laboral cuenta como tema propio. La calibración del 10 de diciembre dejaba lo laboral en abstención; el banco de 60 lo orienta. Este caso sigue el banco: es una decisión que el equipo tiene que confirmar.

## Caso 4 · Música a las dos de la mañana

Algo que pasa ahora pero no es emergencia: reporte a la Policía sin pantalla roja, y la Inspección para que no se repita.

**Quién (ficticio):** Luis, 52 años, Engativá. **Categoría:** Administrativo (policía y convivencia; probable, I).

**Relato:** «Son las dos de la mañana y el vecino de arriba tiene la música a todo volumen otra vez. Todos los fines de semana es lo mismo. Ya le toqué y se ríe.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Convivencia, ruido |
| Temporalidad | Ahora, y se repite |
| Seguridad | A salvo; sin señales de riesgo |
| Vínculo | Vecino |
| Intención | Que pare ahora y que no se repita |
| Municipio | Bogotá |

**Decisión:** R04 (hecho en curso no crítico) y C1 de la calibración. Criticidad baja, urgencia P3. Acción primaria `reportar_en_curso`; secundarias `orientar_sede` (Inspección) y la alternativa de conciliador en equidad.

**La puerta**

| Cuándo | Puerta | Paso previo | Norma |
| --- | --- | --- | --- |
| Ahora | Policía: 123 o el cuadrante, como reporte | Ninguno | Ley 1801 de 2016, art. 33 (V) |
| Si se repite | Inspección de Convivencia y Paz de la localidad | Conciliar no es requisito; la autoridad puede invitar a conciliar | Ley 1801, art. 206, modificado por la Ley 2492 de 2025 (V) |
| Alternativa | Conciliador en equidad, juez de paz o Casa de Justicia | Voluntario | Ley 497 de 1999, art. 9 (V) |

**Pantalla por pantalla**

1. **C1** y **C2:** «Tranqui, esto tiene salida. Tu vecino pone música a todo volumen de madrugada y se repite.» Burbuja accionable gris, no roja: «Si está pasando ahora, puedes reportarlo a la Policía.» \[Llamar al 123\].
2. **C5, tu plan:** Paso 1, ahora, Policía. Paso 2, si se repite, Inspección de Convivencia y Paz, con por qué y norma. Paso 3, alternativa para hablar con el vecino: conciliador en equidad.
3. **C6:** Inspección de la localidad \[sede del catálogo\]. Primero se filtra por competencia, después por cercanía.
4. **C7** (opcional, I): queja escrita ante la Inspección, que él envía. Si el equipo no quiere borrador en convivencia, se quita.
5. **C9** opcional, **C10**.

**Botones de la vía 2:** «Esta puerta no es» con «La sede no existe o cambió» es el más probable aquí, porque las sedes de inspecciones son las más viejas en LegalApp (`docs/legalapp-datos-y-huecos.md`).

**Qué pasa después:** el mapa de calor (G3) de convivencia por localidad sale de estos enredos, sin datos personales.

**Para diseño:** el nombre de la puerta no está unificado. La calibración dice «Inspección de Convivencia y Paz» (nombre nuevo, Ley 2492 de 2025, V). La guía de tono de Desi y el flujo en dos vías dicen «Inspección de Policía». Hay que escoger uno antes de grabar.

## Caso 5 · El inquilino no paga

Aquí es al revés: no hay que conciliar, se va directo al juez. La trampa que un asistente genérico falla.

**Quién (ficticio):** Álvaro, 67 años, arrendador, Suba. **Categoría:** Civil.

**Relato:** «Mi inquilino lleva cuatro meses sin pagar y quiero que me entregue el apartamento. ¿Le puedo cambiar la chapa?»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Civil, arriendo |
| Quién cuenta | Arrendador |
| Causa | Solo mora (4 meses) |
| Intención | Que le devuelvan el inmueble |
| Valor del canon | Desconocido (define la cuantía, no la puerta) |
| Municipio | Bogotá |

**Decisión:** reglas A1 y A1b de la calibración. Criticidad media, urgencia P3. Acción primaria `orientar_sede`. La taxonomía v0.1 no tiene una regla para «ir directo al juez»: ver la sección final.

**La puerta:** juez civil del lugar del inmueble, proceso de restitución; si la causa es solo la mora, única instancia. Paso previo: no tiene que conciliar. Normas: CGP arts. 384 y 28, num. 7 (V); art. 384, num. 9 (V); Ley 2220, art. 68, inc. 2 (V); cuantía por la renta, CGP art. 26, num. 6 (V). Que en mínima cuantía vaya a pequeñas causas y sin abogado (Decreto 196 de 1971, art. 28, num. 2): la norma V, aplicarla aquí (I).

**Pantalla por pantalla**

1. **C1** y **C2:** primero lo que no debe hacer, sin sermón: «Cambiar la chapa no es la vía. La ley tiene un proceso ante el juez para que te devuelvan el apartamento, y no necesitas conciliar antes.»
2. **C5, tu plan:** Paso 1, demanda de restitución ante el juez civil. Paso 2 (opcional), conciliar gratis si quieres un acuerdo (Ley 2220, arts. 7 y 8, V). Paso 3, un consultorio jurídico te ayuda con la demanda.
3. **C6:** no hay sede de juzgado: las demandas nuevas van a reparto. Buzón de reparto de Bogotá: por verificar. Tarjeta alterna: consultorio jurídico.
4. **C7** no aplica: la app no escribe demandas. En su lugar, lista de qué reunir: contrato y prueba de la mora (I).
5. **C9** opcional, **C10**.

**Botones de la vía 2:** «Quiero hablar con una persona» lleva al consultorio jurídico. «No entendí la respuesta» es el motivo esperable si «reparto» no se explica en una línea.

**Qué pasa después:** en G9, este caso es uno de los que miden si Desi acierta el paso previo.

## Caso 6 · La tienda que le debe a cinco proveedores

Una pregunta decide la puerta, y la puerta no es un juez: es la negociación de deudas que la Ley 2445 de 2025 abrió a los pequeños comerciantes.

**Quién (ficticio):** Gloria, 48 años, tienda de barrio en San Cristóbal. **Categoría:** Comercial.

**Relato:** «Tengo una tienda de barrio y le debo a cinco proveedores. Ya me están llamando a cobrar y no me alcanza.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Deudas, insolvencia |
| Quién cuenta | Deudora, pequeña comerciante |
| Acreedores | Cinco |
| Días de mora | Desconocido (decisivo) |
| Proceso en curso | Ninguno dicho |
| Municipio | Bogotá |

**Decisión:** R09 (una pregunta) y después I1 de la calibración. Criticidad media, urgencia P3. Acción primaria `pedir_dato`, luego `orientar_sede`.

**La puerta:** centro de conciliación del domicilio autorizado por el Ministerio de Justicia, o notaría con lista de conciliadores: procedimiento de negociación de deudas. No es un juez. Requisitos: dos o más obligaciones con dos o más acreedores, más de 90 días de mora, y que eso sea al menos el 30 % de lo que debe. Pequeña comerciante: activos por debajo de 1.000 SMLMV. Normas: CGP arts. 531, 532, 533 y 538, modificados por la Ley 2445 de 2025 (V). Costo del trámite: por verificar.

**Pantalla por pantalla**

1. **C1**, luego **C2 con pregunta única:** «¿Hace cuánto no les pagas a los proveedores?» \[Menos de 90 días\] \[Más de 90 días\] \[No sé\]. Ella toca «Más de 90 días».
2. **C5, tu plan:** Paso 1, negociación de deudas en un centro de conciliación autorizado: te sientas con todos tus acreedores a la vez para un acuerdo de pago. Paso 2, qué tener a mano: la lista de lo que debes y a quién (I). Aviso: «Esto cambió en 2025: ahora también aplica a tiendas pequeñas.»
3. **C6:** centro de conciliación autorizado \[sede del catálogo\]. Lista vigente de centros: por verificar (el dataset abierto del SICAAC es de 2020).
4. Si hubiera tocado «Menos de 90 días»: no es insolvencia todavía (regla I3); Desi orienta a conversar con cada acreedor o a un consultorio jurídico.
5. **C9** opcional, **C10**.

**Botones de la vía 2:** «Quiero hablar con una persona» lleva a consultorio jurídico. «El horario o el correo está mal» es probable con los centros, por la fuente vieja.

**Qué pasa después:** este caso no va en el video (la calibración lo deja para el tablero de evaluación), pero prueba la trampa de vigencia frente al jurado.

## Caso 7 · La EPS no entrega la silla de ruedas

Una barrera de salud que no es urgencia: primero la EPS, después Supersalud, y la tutela como último escalón con la Personería.

**Quién (ficticio):** Rosa, 58 años, Usme, mamá de Camilo, 23 años, con discapacidad física. **Categorías:** Constitucional, Discapacidad, Personas con discapacidad.

**Relato:** «Mi hijo tiene una discapacidad y el médico le ordenó una silla de ruedas hace dos meses. La EPS dice que está en trámite y no la entrega. No es urgencia, pero ya no sé qué hacer.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Salud, barrera de la EPS |
| Persona afectada | Un tercero (hijo adulto); persona con discapacidad |
| Temporalidad | Dos meses, sigue |
| Señales de riesgo | Necesidad médica urgente: negada por ella |
| Trámite iniciado | Ninguno formal ante la EPS (desconocido) |
| Municipio | Bogotá |

**Decisión:** R07. Criticidad media, urgencia P3; sube a P1 si aparece una necesidad médica urgente (`ir_urgencias`). Acción primaria `generar_borrador` (reclamo a la EPS); secundarias `abrir_canal_oficial` (Supersalud) y `ofrecer_orientacion_humana` (Personería).

**La puerta**

| Paso | Puerta | Cuándo |
| --- | --- | --- |
| 1 | Reclamo (PQR) ante la EPS | Ya |
| 2 | Supersalud, por sus canales de atención | Si la EPS no responde o niega |
| 3 | Personería: orientación para una tutela | Si la barrera sigue |

Normas: la calibración no cubre salud (la dejó en abstención). Plazo de respuesta de la EPS, competencia de Supersalud y procedencia de la tutela: por verificar. Fuentes del repo: Supersalud, canales de atención, y Personería de Bogotá, tutelas en línea (verificadas el 12 de diciembre).

**Pantalla por pantalla**

1. **C1** y **C2:** «Tranqui, esto tiene salida. A tu hijo le ordenaron una silla de ruedas hace dos meses y la EPS no la entrega.» Línea condicional pequeña: «Si tu hijo necesita atención médica ya, ve a urgencias.»
2. **C5, tu plan,** con los tres escalones numerados y cuándo se pasa al siguiente.
3. **C7, tu petición lista:** reclamo dirigido a la EPS. La persona escoge su EPS de una lista; el correo de cada EPS sale del catálogo (por verificar). Botón \[Revisar y enviar\] abre su correo.
4. **C6** no hace falta en el paso 1 (es no presencial); aparece en el paso 3 con la Personería \[sede del catálogo\].
5. **C9** opcional; **C10** con el plazo de referencia de la EPS marcado como por verificar.

**Botones de la vía 2:** «Quiero hablar con una persona» lleva a la Personería. «Esta puerta no es» con «La entidad me dijo que no era» es la señal si la EPS dice que el trámite es con otra entidad.

**Qué pasa después:** la entrada D del flujo en dos vías (la entidad respondió o no) es de operación; en la demo se muestra solo el siguiente paso.

**Para diseño:** la calibración dejó salud en abstención y el banco de 60 la orienta. Este caso sigue el banco; el equipo debe confirmarlo.

## Caso 8 · La factura del agua llegó doble

El caso que mejor muestra la petición lista: un reclamo con sus artículos, que la persona envía desde su correo.

**Quién (ficticio):** Carlos, 40 años, Ciudad Bolívar. **Categoría:** Administrativo (servicios públicos domiciliarios; probable, I).

**Relato:** «La factura del agua de este mes llegó casi el doble y en la casa somos los mismos. Quiero que revisen el medidor.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Servicios públicos, acueducto, facturación |
| Antigüedad de la factura | Este mes (menos de cinco meses) |
| Intención | Que revisen y ajusten el cobro |
| Pago | Desconocido |
| Riesgo | Ninguno |
| Municipio | Bogotá |

**Decisión:** R07. Criticidad baja, urgencia P3. Acción primaria `generar_borrador`; secundaria `abrir_canal_oficial` (la empresa).

**La puerta:** la Oficina de Peticiones, Quejas y Recursos de la empresa que aparece en la factura. Paso previo: ninguno. Normas, leídas hoy en el Gestor Normativo (V):

- Ley 142 de 1994, art. 149: la empresa debe investigar las desviaciones grandes frente a consumos anteriores.
- Arts. 152 y 153: derecho a reclamar, y la oficina que tiene que recibir y responder.
- Art. 154: no se reclaman facturas de más de cinco meses; contra la respuesta, reposición dentro de cinco días y apelación ante la Superintendencia de Servicios Públicos; no requiere abogado.
- Art. 155: la empresa no puede exigir pagar lo reclamado para atender el reclamo; hay que pagar lo no reclamado o el promedio de los últimos cinco períodos.
- Art. 157: la Personería asesora a quien quiera presentar recursos.
- Art. 158: la empresa responde en 15 días hábiles; si no, se entiende resuelto a favor del usuario.

**Pantalla por pantalla**

1. **C1** y **C2:** «Tranqui, esto tiene salida. La factura llegó casi el doble y en tu casa el consumo no cambió.»
2. **C5, tu plan:** Paso 1, reclamo a la empresa (borrador listo). Paso 2, si te dicen que no, tienes cinco días para pedir que lo revisen y, en subsidio, que lo decida la Superintendencia. Línea: «Paga lo que no estás discutiendo para que no te corten.»
3. **C7, tu petición lista** (texto de ejemplo, ficticio): «Señores \[empresa\]. Asunto: reclamación por facturación. Soy usuario del servicio de acueducto en \[dirección\]. La factura de \[mes\] llegó por \[valor\], casi el doble del promedio de los últimos meses, sin cambios en el consumo de la casa. Con base en los artículos 149, 152 y 154 de la Ley 142 de 1994 pido que revisen la lectura y el medidor y ajusten el cobro. Pagaré el valor no reclamado, según el artículo 155.» \[Revisar y enviar\].
4. **C6:** oficina de atención de la empresa \[sede del catálogo\], como alternativa presencial.
5. **C9**, **C10** con el plazo de 15 días hábiles como referencia, con su artículo.

**Botones de la vía 2:** «El horario o el correo está mal» es el motivo esperable si el correo de la empresa sale viejo del catálogo.

**Qué pasa después:** en operación, Desi avisaría el día 15 hábil si no hubo respuesta; en la demo se muestra solo el plazo. En G2, servicios públicos es una de las demandas que más se queda sin entidad identificada (insumos de Mininterior, uso interno).

## Caso 9 · La nevera dañada y la garantía negada

Consumo: primero el vendedor, después la Superintendencia de Industria y Comercio. No es un juez ni una conciliación.

**Quién (ficticio):** Yuli, 30 años, Kennedy. **Categoría:** Consumidor.

**Relato:** «Compré una nevera hace cuatro meses en un almacén, ya no enfría y no me quieren recibir la garantía. Dicen que fue mal uso.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Consumo, garantía |
| Proveedor | Almacén (comercio) |
| Tiempo desde la compra | Cuatro meses |
| Reclamo previo | Verbal, negado |
| Riesgo | Ninguno |
| Municipio | Bogotá |

**Decisión:** R07. Criticidad baja, urgencia P3. Acción primaria `generar_borrador` (reclamo escrito al vendedor); secundaria `abrir_canal_oficial` (SIC).

**La puerta:** reclamo directo y por escrito al vendedor; si no responde o niega, la Superintendencia de Industria y Comercio, protección al consumidor. Normas: Estatuto del Consumidor (Ley 1480 de 2011), artículos de garantía y de reclamo directo: por verificar. Fuente del repo: SIC Facilita (verificada el 12 de diciembre).

**Pantalla por pantalla**

1. **C1** y **C2:** «Tranqui, esto tiene salida. La nevera dejó de enfriar a los cuatro meses y el almacén no te recibe la garantía.»
2. **C5, tu plan:** Paso 1, reclamo escrito al almacén. Paso 2, si no responde o niega, SIC.
3. **C7:** reclamo al almacén con factura y fecha de compra; ella lo envía o lo imprime.
4. **C6** no aplica en el paso 1; en el paso 2, el canal en línea de la SIC.
5. **C9**, **C10**.

**Botones de la vía 2:** «No entendí la respuesta» si no se explica la diferencia entre reclamar al almacén y quejarse ante la SIC.

**Qué pasa después:** el «no hacer» de CASO-045 se cumple: Desi distingue la queja administrativa de la reclamación de la persona.

## Caso 10 · Se metieron en mi casa (sin certeza)

Desi no adivina: dice que no tiene certeza y pasa a la persona con una puerta con nombre. Es el caso ambiguo del video.

**Quién (ficticio):** Hernán, 45 años, Rafael Uribe Uribe. **Categorías:** Civil y Penal, sin certeza.

**Relato:** «Llegué de viaje y unos tipos estaban metidos en mi casa, dicen que se la compraron a mi hermano. No sé qué hacer.»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Propiedad o posesión; posible delito (dos familias) |
| Seguridad | Desconocida |
| Vínculo | Terceros y un familiar |
| Faltantes decisivos | Quién figura como dueño; si el hermano podía vender; si hay riesgo ahora |
| Municipio | Bogotá |

**Decisión:** R09 (incertidumbre) y R2 de la calibración (abstención con remisión). Criticidad media, urgencia PX (no se sabe si hay riesgo). Acción primaria `ofrecer_orientacion_humana`; condicional, 123 si hay peligro.

**La puerta:** Casa de Justicia o consultorio jurídico, para que una persona lo revise. Norma: regla de diseño. Desi no escoge entre Inspección (perturbación a la posesión), Fiscalía o juez: puede ser cualquiera y depende de datos que el chat no debe pedir.

**Pantalla por pantalla**

1. **C1**, luego **C2 con burbuja «sin certeza» (C15)**, en un estilo distinto del rojo: «No tengo certeza de a qué entidad le toca tu caso, y prefiero no adivinar. Puede ser un tema de quién es el dueño, de quién vive ahí y quizá un delito. Lo mejor es que lo revise una persona.» Línea condicional: «Si te sientes en peligro ahora, llama al 123.» No confrontar a los ocupantes.
2. **C6:** Casa de Justicia \[sede del catálogo\] y consultorio jurídico, con qué llevar: escritura o certificado de tradición, si los tiene (I).
3. No hay **C5** con pasos ni **C7**: el plan es «habla con una persona».
4. **C9** opcional.

**Botones de la vía 2:** aquí «Quiero hablar con una persona» es la acción principal, no un extra.

**Qué pasa después:** en G9, una abstención correcta cuenta como acierto; la calibración lo pone como criterio del jurado. En G4 queda marcado «sin certeza», que es justo lo que el gobierno quiere ver.

## Caso 11 · Me ofrecieron plata por mi voto

Un posible delito electoral: Desi dice dónde denunciar, no afirma que hubo delito y no recibe la denuncia.

**Quién (ficticio):** Nelson, 63 años, Bosa. **Categorías:** Electoral, Penal.

**Relato:** «Un señor del barrio me ofreció 100 mil pesos por votar por un candidato y que le mandara foto del tarjetón. ¿Eso dónde se denuncia?»

**Ficha**

| Campo | Valor |
| --- | --- |
| Tema | Electoral; posible delito |
| Temporalidad | Reciente |
| Seguridad | A salvo; sin amenaza |
| Intención | Denunciar |
| Municipio | Bogotá |

**Decisión:** R06 (reporte o denuncia, persona a salvo). Criticidad baja, urgencia P3. Acción primaria `abrir_canal_oficial` (Fiscalía).

**La puerta:** Fiscalía, por su canal oficial de denuncia (fuente FIS del repo, verificada el 12 de diciembre). Paso previo: ninguno. Norma: el delito de corrupción al sufragante en el Código Penal y los canales electorales especiales (Registraduría, ventanilla de denuncias electorales): por verificar. Si después lo amenazan: 123.

**Pantalla por pantalla**

1. **C1** y **C2:** «Hiciste bien en preguntar. Esto se puede denunciar ante la Fiscalía.» Sin decir «eso es un delito».
2. **C5, tu plan:** Paso 1, denuncia en el canal de la Fiscalía \[Abrir canal\]. Paso 2, qué conservar: mensajes o fotos, si los tiene (I). Línea: «Desenredo no recibe denuncias ni las envía por ti.»
3. **C6:** URI de la Fiscalía \[sede del catálogo\] como alternativa presencial.
4. **C9** opcional; sin **C7**.

**Botones de la vía 2:** «Esta puerta no es» con «La entidad me dijo que no era» alimenta la revisión de la regla electoral, que hoy no está en la tabla.

**Qué pasa después:** el seguimiento de una denuncia de Fiscalía va por la consulta oficial de la Fiscalía (R08), no por la Rama Judicial.

**Para diseño:** ni la calibración ni el banco de 60 tienen casos electorales. Este caso es nuevo y es el más débil en normas; si no se alcanza a verificar, se deja fuera de la demo.

## Caso 12 · El río del resguardo (pliego de comunidad)

El giro: el mismo motor lee un pliego y arma un mapa de demandas, cada una con su puerta. Va en el pitch, no en el demo de justicia.

**Quién (ficticio):** el gobernador de un resguardo indígena de un municipio fuera de Bogotá, hablando por unas 300 familias. **Categorías:** Ambiental, Étnicos: Indígenas.

**Relato (el pliego):** «Somos del resguardo. Pedimos: 1. que paren a la empresa que está echando residuos al río; 2. que el Gobierno nos consulte antes de que entre otra empresa al territorio; 3. que arreglen la vía de la vereda al pueblo.»

**Ficha (una fila por demanda)**

| Demanda | Tema | Dato que decide la puerta | Puerta probable (I) | Norma |
| --- | --- | --- | --- | --- |
| 1. El río | Ambiental | Quién otorgó la licencia del proyecto | Corporación Autónoma Regional de la jurisdicción; la ANLA si la licencia es nacional | Ley 99 de 1993: por verificar |
| 2. La consulta previa | Étnico, Interior | Ninguno | Ministerio del Interior, dependencia de consulta previa | Decreto de estructura vigente: por verificar |
| 3. La vía | Transporte | Qué vía es | Terciaria: municipio; secundaria: departamento; primaria: INVÍAS o ANI | Ley 105 de 1993 y clasificación vial: por verificar |

**Decisión:** R09 por fila: una pregunta por demanda, solo si cambia la puerta. Criticidad media, urgencia P3. Fuera de Bogotá, Desi da el tipo de entidad y la regla, no la dirección, y lo dice.

**Pantalla por pantalla**

1. **C12 → C13, enredo de comunidad:** quién habla por el grupo y a cuántos afecta (300 familias). Sin datos personales de los demás.
2. **C2:** Desi separa el pliego en tres demandas y pregunta lo que falta, una a la vez: «¿Sabes si la empresa tiene licencia de la CAR o de la ANLA?» \[CAR\] \[ANLA\] \[No sé\]. «¿La vía une la vereda con el casco urbano del mismo municipio?» \[Sí\] \[No\] \[No sé\].
3. **C5 como mapa de demandas:** una tarjeta por demanda con su puerta, el porqué, la norma y su estado (verificada o por verificar).
4. **C7:** una petición por entidad, cada una lista para que la comunidad la envíe.
5. **C14:** página del enredo para compartir; quien llega se suma y el contador sube.
6. **Vista del gobierno:** G6 muestra la comunidad y cuánta gente se ha sumado; G7 levanta una alerta temprana si la comunidad crece o el tema sube en la zona; G2 cuenta cuántas demandas llegaban a la puerta equivocada.

**Botones de la vía 2:** «Esta puerta no es» va por fila, no por respuesta.

**Qué pasa después:** si una petición llega a una entidad que no es, la Ley 1755 de 2015, art. 21, la obliga a remitirla en cinco días a la competente, con copia al peticionario (V, leída el 12 de diciembre para el flujo en dos vías). Eso va en el pitch: aun si la puerta falla, la ley la corrige.

**Para diseño:** el repo ya avisa que un caso contra el propio Ministerio del Interior no va en la demo, por la sala. Aquí la demanda 2 nombra al Ministerio como puerta, no como acusado; el equipo decide si la deja.

## Lo que queda por verificar y por decidir

Cinco decisiones del equipo cambian pantallas; el resto es revisión del abogado.

**Decisiones del equipo**

- [ ] El nombre de la inspección: «Inspección de Convivencia y Paz» (calibración, Ley 2492 de 2025) o «Inspección de Policía» (guía de tono y flujo en dos vías). Caso 4.
- [ ] Laboral y salud: la calibración los dejó en abstención y el banco de 60 los orienta. Casos 3 y 7 siguen el banco.
- [ ] La taxonomía v0.1 no tiene regla para «ir directo al juez sin conciliar» (casos 5 y 6 usan las reglas A1 e I1 de la calibración). Ingeniería necesita una regla o un código de razón para eso.
- [ ] Si la burbuja P0 lleva los tres botones de la vía 2 o solo \[Llamar al 123\]. Propuesta: solo el 123. Caso 1.
- [ ] Cédula en C9: el consenso la decidió el 12 de diciembre; la guía de habeas data recomienda una demo sin cédula. Las pantallas de estos casos funcionan con o sin ella.

**Para el abogado (por verificar)**

| Caso | Qué verificar |
| --- | --- |
| 1 | Que la Comisaría atienda igual la violencia en parejas del mismo sexo |
| 2 | Si la violencia exime de conciliar la cuota; alcance de la Ley 2126, art. 13, num. 10; qué llevar a la Comisaría |
| 3 | Funciones del inspector del trabajo frente a salarios impagos |
| 5 | Restitución de mínima cuantía ante pequeñas causas y sin abogado (I); buzón de reparto de Bogotá |
| 6 | Costo del trámite de negociación de deudas; lista vigente de centros autorizados |
| 7 | Plazo de respuesta de la EPS, competencia de Supersalud, procedencia de la tutela |
| 9 | Artículos de garantía y reclamo directo de la Ley 1480 de 2011 |
| 11 | Tipo penal de corrupción al sufragante y canales electorales de denuncia |
| 12 | Las tres puertas del pliego (Ley 99 de 1993, consulta previa, Ley 105 de 1993) |

Lo que no se puede decir en ningún caso hasta que se verifique: que la Comisaría fija la cuota provisional, y cualquier plazo del Estado que no tenga su artículo.

**Categorías de LegalApp:** las 15 tienen al menos un caso. LegalApp no publica en la página de Trámites qué rutas van en cada categoría, así que la categoría asignada a cada caso es inferencia (I). La lista se leyó de la copia guardada de la página; la API de LegalApp no se pudo consultar desde aquí.

## Fuentes

- Calibración del 10 de diciembre: OneDrive, `Escritorio/Cerebro/entregables/2026-12-03-hackaton-govtech/a-que-puerta-toco-calibracion-2026-12-10.md` (reglas, 37 casos y normas leídas en la Secretaría del Senado).
- Repo `Gabo-TheCreator/govtech-dream-team`, rama main: `brain/casisticas/casos.md`, `brain/06-taxonomia-y-ruteo.md`, `brain/diseno/navegacion-y-pantallas.md`, `brain/agente/desi/conversacion.md`, `brain/agente/desi/contratos/respuesta-ui.schema.json`, `docs/2026-12-12-flujo-comunicacion-dos-vias.md`, `docs/legalapp-datos-y-huecos.md`.
- [Ley 142 de 1994 en el Gestor Normativo](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=2752), arts. 149 a 159, leídos el 13 de diciembre.
- [LegalApp, página de Trámites](https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/Tramites.aspx): lista de las 15 categorías.
- [Línea 123 de Bogotá](https://bogota.gov.co/servicios/linea-123), fuente del catálogo del repo.
