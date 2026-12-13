# Navegación y pantallas de los cuatro productos

**Estado: Propuesta de producto.** Sábado 12 de diciembre de 2026, 9:07 p. m. Sale de la sesión de producto de Gabriel y Juan Felipe. Falta que el equipo la confirme. **Actualizada el domingo 13 de diciembre, 12:11 a. m.:** la aplicación del ciudadano queda en cuatro pantallas y diez burbujas, revisada contra los [doce enredos de punta a punta](../casisticas/doce-enredos-de-punta-a-punta.md). Las historias de usuario de esos doce enredos están en [`historias-de-usuario-doce-enredos.md`](historias-de-usuario-doce-enredos.md).

El mapa completo, con un wireframe por pantalla: [`mapa-de-pantallas.html`](mapa-de-pantallas.html) (descargar y abrir con doble clic; tiene modo día y noche). Abajo va la misma vista como imagen.

Las etiquetas **P1 a P5** son las pantallas de las [historias de usuario](../05-historias-usuario.md).

## El ciclo de vida de un enredo

Reportado → Aclarado con Desi → Con plan → **Enrutado**.

- **Solo enrutamos.** Desenredo no hace seguimiento ni acompañamiento del proceso con la entidad. (Decisión de producto de la sesión del sábado en la noche; ver «Lo que choca con el repo», abajo.)
- **La conversación queda abierta.** Nada de «caso cerrado»: la persona puede volver a ese mismo chat, pedir más información o contar qué pasó, y Desi sigue con el contexto que ya tiene.
- **Se guarda solo.** El enredo nace con el primer mensaje; no hay botón de guardar ni pantalla de consultar.
- **Conocer a la persona, en el chat.** (Decisión del domingo 13, 12:27 a. m.) No hay formulario. Desi arma la ficha con lo que la persona cuenta. El único dato que puede hacer falta es la cédula, para dejar el enredo a nombre de alguien. Cómo y cuándo se pide está en [«La cédula»](#la-cédula-anónimo-por-defecto-a-su-nombre-si-quiere), abajo.
- **Confirmar antes de actuar.** Toda acción con efecto en el mundo que no se puede deshacer, como llamar o enviar, se confirma con un botón, en el chat y en la conversación hablada.
- **Urgente** es una burbuja en la conversación; puede aparecer en cualquier momento y va antes que todo.
- **Sin certeza:** Desi no adivina, remite a una persona.

## 01 · Aplicación del ciudadano

Web para celular, sin usuario ni contraseña. **Cuatro pantallas y nada más:** la conversación, hablar con Desi, el menú lateral y la ayuda. Todo lo demás son burbujas de Desi dentro de la conversación. Lo más limpia posible: entre menos botones, mejor.

**Navegación:** menú de tres rayas arriba a la izquierda, que abre un panel lateral con las páginas y los enredos de la persona (son conversaciones). Sin barra de pestañas.

| Pantalla | Ruta | Para qué |
|---|---|---|
| La conversación | `/` | Todo: contar el enredo, recibir el plan y dar el paso |
| Hablar con Desi | `/`, con «Llamar» | La misma conversación, hablada |
| Menú lateral | las tres rayas | Enredo nuevo, mis enredos, enredo de comunidad y ayuda |
| Ayuda | `/ayuda` | Qué es, qué no hace y qué pasa con los datos |

El mapa la muestra así: las cuatro pantallas, las **doce historias de usuario, una fila por historia,** y las burbujas de Desi. Los recuadros de cada historia son momentos de la misma conversación, no pantallas distintas.

### El enredo individual, paso a paso (historia 4 del mapa: música a las dos de la mañana)

| Paso | # | Momento | Qué pasa | HU |
|---|---|---|---|---|
| 0 | C1 | Llega: la conversación, vacía | Desi, «Cuéntame tu enredo» y el campo de texto con audio y adjuntar. Con el primer mensaje el enredo se crea y se guarda solo | P1 |
| 1 | C2 | Cuenta su enredo | Desi baja el tono y pregunta una cosa a la vez, solo lo que falta. Recibe texto, audio, imagen, video o ubicación | P1 |
| 2 | C5 | Recibe el plan, como burbuja | A quién le toca, de dónde sale y los pasos, cada uno con su botón. Debajo, la línea «¿Te sirvió?» | P2 |
| 3 | C25 | Si quiere, lo deja a su nombre | Después del plan, Desi ofrece una vez dejar el enredo a su nombre con la cédula. Puede decir «ahora no». Si ya la dio en el relato, no la pregunta | |
| 4 | C17 | Da el paso: confirma antes de llamar | Burbuja de confirmación antes de llamar o enviar: «Sí, llamar» o «Ahora no» | |
| 5 | C6 | Ve dónde queda la Inspección | La sede que le toca por localidad, con mapa, horario y qué llevar | P3 |
| 6 | C10 | Vuelve a la misma conversación | Ya quedó enrutado, pero puede volver, pedir más información o contar qué pasó; Desi sigue con el contexto | |

### El enredo de comunidad, paso a paso (historia 12 del mapa: el río del resguardo)

No tiene pantallas propias: pasa en la misma conversación. La entrada se parte en dos: **crear** un enredo al que otros se van a sumar, o **sumarse** a uno que ya existe.

| Camino | # | Momento | Ruta | Qué pasa |
|---|---|---|---|---|
| Entrada | C13 | Crear o sumarme | `/` («Enredo de comunidad», en el menú lateral) | Desi pregunta y la persona escoge con un toque: crear uno para mi comunidad, o sumarme a uno que ya existe |
| Crear | C19 | Cuenta el enredo y adjunta el pliego | `/` (la misma conversación) | Se adjunta el pliego de peticiones; Desi lo lee y lo separa en peticiones |
| Crear | C23 | Responde lo que falta, una a la vez | `/` (dentro de la conversación) | Una pregunta por petición, y solo si cambia la puerta |
| Crear | C20 | El plan del pliego, por entidad | `/` (dentro de la conversación) | El pliego no va a una sola puerta: cada petición se enruta a la entidad que le toca, con sus acciones |
| Crear | C7, C17 | Una petición lista por entidad | `/` (dentro de la conversación) | Cada petición se abre en el correo y la envía la comunidad, con confirmación |
| Crear | C14 | Invita a su comunidad | `/` (dentro de la conversación) | Desi entrega el enlace para compartir y muestra cuántos se han sumado |
| Sumarme | C21 | Un enredo que ya existe | `/c/:numero` (el enlace abre la conversación) | Desi le muestra de qué se trata y se suma con un botón |
| Sumarme | C22 | Lo veo desde mi cuenta | `/` (en «Mis enredos») | El enredo de la comunidad aparece entre los suyos: ve el plan y su ciclo de vida, y puede preguntarle a Desi |

### Las burbujas de Desi

Cada respuesta es un texto corto y, si hace falta, una de estas diez burbujas. Son las mismas para un enredo individual y para uno de comunidad.

| Burbuja | # | Qué trae | Botones | HU |
|---|---|---|---|---|
| Urgente | C15 | En rojo y antes que todo. No pide ningún dato | Llamar al 123 | P2 |
| Pregunta con opciones | C23 | Una sola pregunta, la que cambia la puerta | Las respuestas | |
| Plan | C5, C20 | A quién le toca, de dónde sale y los pasos | Uno por paso | P2 |
| Dónde queda | C6 | La sede que sí atiende: mapa, horario y qué llevar | Cómo llegar · Llamar | P3 |
| Canal en línea | C6 | La puerta que no tiene sede, como la denuncia en la Fiscalía | Abrir el canal | |
| Petición lista | C7 | El borrador; los cambios se le piden a Desi; la persona lo envía desde su correo | Abrir en mi correo · Copiar | P4 |
| Confirmar antes de actuar | C17, C18 | Antes de llamar o de enviar | Sí · Ahora no | |
| Sin certeza | C15 | Desi no adivina: remite a una persona | Ver dónde queda | P2 |
| Invitar o sumarse | C14, C21 | El enlace del enredo de comunidad | Compartir · Sumarme | |
| ¿Te sirvió? | C24 | Una línea debajo de la respuesta. Solo el «No» abre los motivos y «quiero hablar con una persona» | Sí · No | |

«Fuera de alcance» es solo texto, sin botón (C15).

### Las otras tres pantallas

| # | Pantalla | Ruta | Qué hace |
|---|---|---|---|
| C3 | Interfaz agéntica: hablar con Desi | `/` («Llamar», arriba a la derecha) | Ida y vuelta por voz. Tres controles: el menú, el botón para hablar y la equis para volver al chat |
| C18 | Confirmar antes de actuar, hablando | `/` (interfaz agéntica) | Un solo botón para confirmar antes de llamar o enviar |
| C12 | Menú lateral: páginas y mis enredos | las tres rayas | Enredo nuevo, los enredos de la persona (propios y de comunidad), enredo de comunidad y ayuda |
| C16 | Ayuda | `/ayuda` | Qué es, qué no hace y qué pasa con los datos |

Se eliminaron como pantallas: C4 (Urgente, ahora es una burbuja), C8 (Llamar, es un botón que marca directo), C9 (Guardar, es automático) y C11 (Consultar, no va). C13 y C21 siguen, pero como momentos de la conversación. Los códigos no se renumeran.

### Las doce historias de usuario

Los [doce enredos de punta a punta](../casisticas/doce-enredos-de-punta-a-punta.md) se responden todos con estas cuatro pantallas y diez burbujas. En el mapa cada uno es una fila, dibujada paso a paso con los mismos wireframes. La historia de usuario de cada uno y la tabla de qué burbujas usa están en [`historias-de-usuario-doce-enredos.md`](historias-de-usuario-doce-enredos.md).

| # | Historia | Puerta | Pasos en el mapa |
|---|---|---|---|
| 1 | «Mi novio está afuera y dice que me va a matar» | Línea 123 | 2 |
| 2 | La cuota y los gritos, ya a salvo (ejemplo del reto: cuota de alimentos) | Comisaría de Familia; después, conciliar la cuota | 4 |
| 3 | Me deben dos quincenas | Inspección del Trabajo y consultorio jurídico | 2 |
| 4 | Música a las dos de la mañana (ejemplo del reto: convivencia) | Policía ahora; la Inspección, si se repite | 5 |
| 5 | El inquilino no paga (ejemplo del reto: arriendo) | Juez civil, sin conciliar antes | 3 |
| 6 | La tienda que le debe a cinco proveedores (ejemplo del reto: deuda) | Negociación de deudas en un centro de conciliación | 3 |
| 7 | La EPS no entrega la silla de ruedas | La EPS; después Supersalud y la Personería | 4 |
| 8 | La factura del agua llegó doble | Reclamo a la empresa; después la Superintendencia | 3 |
| 9 | La nevera dañada y la garantía negada | El vendedor; después la SIC | 3 |
| 10 | Se metieron en mi casa | Una persona: Casa de Justicia o consultorio jurídico | 2 |
| 11 | Me ofrecieron plata por mi voto | Fiscalía, por su canal de denuncia | 2 |
| 12 | El río del resguardo, pliego de comunidad | Una puerta por cada petición del pliego | 8 |

## 02 · Aplicación del gobierno

Web de escritorio para la entidad, con ingreso institucional. Ve los enredos sin datos personales. **Navegación:** el mismo patrón del ciudadano. Las tres rayas, arriba a la izquierda, abren el panel lateral: **Panorama · Mapa · Enredos · Comunidades · Alertas · Rutas · Calidad · Ajustes**, y lo que se abrió hace poco.

| # | Pantalla | Ruta | Qué hace |
|---|---|---|---|
| G1 | Ingreso | `/admin/ingresar` | Correo institucional y rol |
| G2 | Panorama | `/admin` | Cuánto llega, de qué, a quién se enruta y qué está subiendo |
| G3 | Mapa de calor | `/admin/mapa` | Qué se repite y dónde, con filtros. Oculta las zonas con menos de cinco enredos |
| G4 | Enredos | `/admin/enredos` | La lista completa, con filtros |
| G5 | Un enredo | `/admin/enredos/:numero` | La ruta sugerida, su fuente y cómo va |
| G6 | Comunidades | `/admin/comunidades` | Los enredos de varios y cuánta gente se ha sumado |
| G7 | Alertas tempranas | `/admin/alertas` | Un tema que sube en una zona, o una comunidad que crece |
| G8 | Rutas | `/admin/rutas` | La tabla que decide a quién le toca, con su norma y quién la validó |
| G9 | Calidad de Desi | `/admin/calidad` | Cuánto acierta, medido con casos de prueba |
| G10 | Ajustes y exportar | `/admin/ajustes` | Personas y roles, y la salida a Excel |
| G11 | Menú lateral | las tres rayas | Las páginas y los enredos abiertos hace poco |

## 03 · Desi por WhatsApp

La misma conversación, sin instalar nada.

| # | Momento | Qué pasa | HU |
|---|---|---|---|
| W1 | Saludo y permiso | Desi se presenta y pide la autorización de datos con un botón | |
| W2 | Cuenta tu enredo | Texto, nota de voz o foto; si falta algo, una pregunta con botones | P1 |
| W3 | Tu plan | A quién le toca y los pasos: llamar, ubicación de la sede, la petición como documento | P2 |
| W4 | Tu número de desenredo | El enredo se guarda solo desde el primer mensaje; Desi entrega el número y el enlace para volver a verlo | |
| W5 | Confirmar antes de actuar | Botón para confirmar antes de llamar o enviar. Después la conversación sigue abierta, con su contexto | |

Palabras que entiende: `nuevo`, `mis enredos`, `ayuda`.

## 04 · Desenredo para asistentes

Un conector para quien ya usa un asistente. No tiene pantallas propias: son cinco acciones.

| Acción | Recibe | Devuelve |
|---|---|---|
| Orientar | El relato | La entidad y su fuente, sin guardar nada |
| Reportar un enredo | El relato y el contacto | El número de desenredo y el plan |
| Consultar un enredo | El número y la llave | El estado y los pasos |
| Sedes cercanas | La entidad y el lugar | Sedes competentes con horario |
| Petición lista | El número | El borrador del derecho de petición |

## Lo mínimo para que la historia cierre

- **Ciudadano:** cuatro pantallas y diez burbujas. Con eso se responden las doce historias, las once individuales y la de comunidad.
- **Los cuatro ejemplos del reto** son las historias 2, 4, 5 y 6 (cuota de alimentos, convivencia, arriendo y deuda). Usan pregunta, plan, dónde queda y confirmar. Urgente va siempre primero y sin certeza la pide el jurado.
- **Gobierno:** G2, G3 y G4.
- **WhatsApp:** W1 a W5, la misma conversación hasta confirmar la acción.

## La cédula: anónimo por defecto, a su nombre si quiere

**Propuesta de producto** del domingo 13 de diciembre, 12:35 a. m., para cuadrar la decisión de la cédula con la [guía de habeas data](../../docs/2026-12-13-habeas-data-paso-a-paso.md). Falta que la confirmen el equipo y el abogado.

- **Para orientar no se pide nada.** Ni cédula, ni nombre, ni celular. Es lo que piden la guía y la regla de Desi, y deja en pie la frase para el jurado: «no sabemos quién eres».
- **Sin cédula, el enredo existe igual.** Tiene su número de desenredo y queda en ese celular. No queda a nombre de nadie, pero sí cuenta para el mapa del gobierno, que no necesita saber quién es la persona.
- **Después del plan, Desi la ofrece una vez:** «¿Dejo este enredo a tu nombre? Solo necesito tu cédula». La persona puede decir «ahora no». Si ya la dio en el relato, Desi no la pregunta.
- **Nunca en lo urgente ni en enredos de violencia.** Ahí Desi no la ofrece. Es el riesgo que señala la guía: atar a una cédula el relato de una víctima.
- **Solo es necesaria donde el paso la exige:** para la petición lista, que va firmada (por verificar con el abogado); para crear un enredo de comunidad o sumarse; y para volver al enredo desde otro celular, junto con el número de desenredo.
- **La cédula nunca se ve en la aplicación del gobierno.**

## Por decidir

- **Cómo vuelve la persona a sus enredos en otro celular.** Con la cédula y el número de desenredo, como dicen los [Acuerdos](../../docs/2026-12-12-acuerdos-identidad-y-datos.md). La cédula sola no basta: quien la conozca vería el enredo.
- **Confirmar la propuesta de la cédula** (arriba): opcional, después del plan y nunca en lo urgente ni en violencia. Y el texto de autorización que va antes del primer mensaje: la guía pide dos casillas sin marcar; el mapa trae una sola línea.
- **«¿Te sirvió?» en una línea,** o los tres botones fijos debajo de cada respuesta que trae el [flujo en dos vías](../../docs/2026-12-12-flujo-comunicacion-dos-vias.md). El mapa trae la línea.
- **Llamar al 123 sin segunda confirmación.** En lo urgente, el botón rojo abre el marcador de una vez. Las demás llamadas y los envíos sí se confirman.
- **Mascota y símbolo.** El cóndor y el nudo: cuál va dónde.

## Lo que choca con el repo

La decisión «solo enrutamos, sin seguimiento» cambia cosas que hoy están escritas:

| Dónde | Qué dice | Qué cambiaría |
|---|---|---|
| [brain/01, decisión 4](../01-decisiones.md) y [brain/02](../02-solucion-tecnica.md) | Cuatro capas; la cuarta es el seguimiento | Quedarían tres capas: a quién le toca, dónde queda y la petición lista |
| [Historias de usuario, HU-04](../05-historias-usuario.md) | Consultar el siguiente paso y el seguimiento (P5) | Pasa a ser «vuelve a la misma conversación»: sin seguimiento del trámite, pero con el chat abierto |
| [Acuerdos de identidad](../../docs/2026-12-12-acuerdos-identidad-y-datos.md) | Correo de Desenredo en copia para capturar la respuesta de la entidad; consulta con cédula y número de desenredo | Ya no haría falta leer respuestas, y no hay pantalla de consultar |
| [Guía de habeas data](../../docs/2026-12-13-habeas-data-paso-a-paso.md) | Para la demo: orientar sin pedir cédula, nombre ni celular, y no guardar el relato | La propuesta de «La cédula» las cuadra: para orientar no se pide nada; la cédula es opcional y va después. Queda una diferencia: aquí la conversación se guarda en el celular de la persona |
| [brain/06, taxonomía](../06-taxonomia-y-ruteo.md) | No pedir nombre, fecha de nacimiento ni cédula para orientar | Se respeta: la cédula se pide después del plan, nunca para orientar |
| [Consenso, alcance de la demo](../../docs/2026-12-12-consenso-final.md) | Casos de comunidad en el roadmap | Aquí la historia 12 está diseñada; falta decidir si se construye para la demo |

Falta que el equipo lo confirme, sobre todo ingeniería, para no construir seguimiento.

## Vista completa

![Mapa de pantallas de Desenredo](mapa-de-pantallas.png)
