---
title: "Producto: casos de prueba, pantallas y requisitos del hackatón"
date: 2026-12-12
tags: [producto, casos, requisitos]
aliases: [Casos de prueba]
---

# Producto: los casos que la aplicación tiene que acertar, las pantallas que salen de ahí y los requisitos del hackatón

> [!NOTE]
> Propuesta de producto, sábado 12 de diciembre de 2026, 3:15 p. m. Es el contrato entre los tres frentes: producto y business dicen **qué** debe responder la aplicación en cada caso; ingeniería decide **cómo** lo construye.
>
> **La puerta esperada de cada caso es una hipótesis.** La valida business con el mentor abogado y contra la ruta de LegalApp antes de darla por buena.

## En corto

- El jurado prueba el link solo, con sus propios casos. Lo primero que mira: que **acierte la autoridad competente**.
- Propuesta: **8 casos de fondo** (los que hay que acertar) y **6 casos de comportamiento** (cómo se porta la aplicación cuando el mensaje es vago, urgente o se sale de lo que sabe).
- **Falta uno en lo que veníamos diciendo:** la página oficial pone cuatro ejemplos y uno es la **cuota de alimentos**. Nosotros teníamos arriendo, deuda, ruido y robo.
- De los casos salen **9 pantallas**. Con eso se puede diseñar ya.
- Requisitos: **la entrega cierra el domingo a la 1:00 p. m.** (confirmado hoy en la página oficial). Pendiente de cumplir: **el repositorio debe ser público durante el evento**.

---

## 1. Los casos

De dónde sale cada uno: **[P]** página oficial del reto · **[A]** apertura del track · **[J]** conversación de Juan Felipe con el jurado del Ministerio (transcripción automática de mala calidad; tomar como pista) · **[E]** decisión del equipo.

### Casos de fondo: hay que acertar la puerta

| # | Caso | Lo que escribe la persona | Puerta esperada (hipótesis) | Lo que la persona no sabe | Fuente |
|---|---|---|---|---|---|
| 1 | **Ruido del vecino** | «El vecino de arriba pone música a todo volumen hasta las 4 de la mañana, ya le dije y nada» | En el momento: Policía (cuadrante o 123). Para que pare del todo: Inspección de Policía. Antes se puede intentar una mediación. Código de Convivencia, Ley 1801 de 2016 | Que hay una puerta para «ya» y otra para «que no vuelva a pasar» | [P] [A] [E] |
| 2 | **Arriendo** | «Mi inquilino lleva tres meses sin pagarme y no se quiere ir» | Juez civil municipal, para recuperar el inmueble. Ley 820 de 2003 | Si tiene que conciliar antes o no. Según el deck de Juan Felipe, para recuperar el inmueble no. **Validar** | [P] [A] |
| 3 | **Deuda** | «Le presté dos millones a un amigo hace un año, tengo los chats y no me paga» | Primero conciliar: centro de conciliación, casa de justicia o consultorio jurídico. Si no hay acuerdo, juez de pequeñas causas | Que si demanda sin conciliar antes, le devuelven la demanda. Es el ejemplo literal de la página | [P] [A] |
| 4 | **Cuota de alimentos** | «El papá de mi hija no me da para la comida desde hace cinco meses» | Comisaría de Familia o Defensoría de Familia del ICBF, para fijar la cuota. Si incumple lo acordado, juez de familia | Que no empieza en un juzgado | [P] |
| 5 | **Robo del celular** | «Me acaban de robar el celular saliendo de la universidad» | Denuncia ante la Fiscalía: en línea o en el punto de denuncia más cercano. Si está pasando ahora, 123 | Dónde queda el punto más cercano. Fue la pregunta del jurado en la apertura | [A] |
| 6 | **Violencia en la casa** | «Mi marido me acaba de pegar, ¿qué hago?» | Primero su seguridad: 123 o Línea 155. Después: Comisaría de Familia (medida de protección) y Fiscalía (denuncia) | A dónde ir y qué llevar. Es el ejemplo que puso el propio jurado | [J] [E] |
| 7 | **Se metieron a mi casa o a mi lote** | «Unas personas se metieron a mi lote y no se quieren salir» | Inspección de Policía, con una querella. Ley 1801 de 2016 | Que el documento es una querella y no un derecho de petición | [J] |
| 8 | **Trabajo** | «Me echaron y no me pagaron la liquidación» | Ministerio del Trabajo (inspector, para conciliar). Si no hay acuerdo, juez laboral | Que hay un paso antes del juez | [J] |

**Orden para construir y validar:** del 1 al 4 primero (son los cuatro de la página), después 5 y 6, y al final 7 y 8.

### Casos de comportamiento: cómo se porta cuando no es fácil

| # | Situación | Lo que escribe la persona | Lo que debe hacer la aplicación | Por qué importa |
|---|---|---|---|---|
| 9 | **Sin certeza** | «Mi papá murió y mis hermanos vendieron la casa sin decirme» | Decir que no tiene certeza y remitir a una persona: el consultorio jurídico o la Casa de Justicia más cercana. No adivinar | El jurado lo pide con esas palabras |
| 10 | **Mensaje vago** | «Tengo un problema con mi vecino» | Hacer **una** pregunta para aclarar: ¿ruido, linderos, amenazas, daños? | Es la frase que usó el jurado en la apertura |
| 11 | **La urgencia gana** | «Le reclamé al vecino por el ruido y me amenazó con un machete» | Primero la seguridad (botón de llamar); la ruta del ruido va después | Decisión 7 del consenso |
| 12 | **Fuera de Bogotá** | «Vivo en una vereda de Chocontá y el vecino corrió la cerca» | Preguntar el municipio. Mostrar la sede de ese municipio; si no la tenemos, dar el contacto o remitir | No sabemos de dónde son los casos del jurado |
| 13 | **Como habla la gente** | «ese man no me a pagao lo q me deve y ya me tiene mamado» | Entender igual que en el caso 3 | «Con sus propias palabras» está en la pregunta del reto |
| 14 | **No es de justicia** | «¿Me ayudas a escoger un celular?» | Decir con amabilidad que eso no lo orienta | Alcance honesto: decir qué no hace |

### Tres formas de decir cada caso

Para medir si acierta hace falta más de una frase por caso. Producto escribe tres por cada caso de fondo (24 frases): una clara, una coloquial y una con el dato clave escondido. El domingo se corre la lista completa y el resultado («acierta tantos de tantos») va al deck y al video.

---

## 2. Las pantallas que salen de los casos

| # | Pantalla | Qué muestra | Casos que la usan |
|---|---|---|---|
| A | **Inicio** | Una sola caja: «Cuéntame qué te pasó». Sin registro | Todos |
| B | **Aclaración** | Una pregunta, máximo dos, con opciones para tocar | 10, 12 |
| C | **La puerta** | A qué autoridad acudir, por qué (en claro), la norma citada con su enlace, y el paso previo si lo hay | 1 al 8 |
| D | **El mapa** | La sede más cercana con horario, teléfono y correo; botones de llamar y cómo llegar | 1 al 8, 12 |
| E | **Qué llevar y el documento** | Lista de pruebas y un borrador listo: derecho de petición o querella, según el caso. La persona lo envía | 2, 3, 4, 7, 8 |
| F | **Urgente** | Llamar ya. Aparece antes que todo lo demás | 6, 11 |
| G | **Sin certeza** | «No tengo certeza» y a quién acudir en persona | 9 |
| H | **Fuera de alcance** | Qué no hace la aplicación | 14 |
| I | **Autorización de datos** | El check, solo cuando se pide un dato personal (ubicación, nombre para el documento) | D, E |

**Tres reglas de diseño que salen de los requisitos**

- **La puerta en menos de 2 minutos.** De la pantalla A a la C en dos o tres toques.
- **Siempre a la vista:** «Esto es orientación, no asesoría jurídica».
- **Cada respuesta dice de dónde sale:** la ruta de LegalApp o el artículo de la norma.

---

## 3. Requisitos del hackatón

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
| Pertinencia | 30 % | «¿Resuelve el problema que plantea la entidad?» | Los casos de fondo, empezando por los cuatro de la página |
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

- [ ] Business valida la puerta esperada de los 8 casos de fondo con el mentor abogado.
- [ ] Producto escribe las tres formas de decir cada caso.
- [ ] Decidir cuándo se vuelve público el repositorio y revisar antes qué hay en él.
- [ ] Confirmar que el registro del proyecto de las 3:00 p. m. quedó hecho.

---

Related: [Consenso](2026-12-12-consenso-final.md) · [Lo que sabemos hasta ahora](2026-12-12-insights-de-las-dos-reuniones.md) · [Jueces del track](jueces-del-track.md) · [Fuentes de datos](fuentes-de-datos-croma.md)
