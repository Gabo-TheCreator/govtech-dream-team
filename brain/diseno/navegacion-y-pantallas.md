# Navegación y pantallas de los cuatro productos

**Estado: Propuesta de producto.** Sábado 12 de diciembre de 2026, 9:07 p. m. Sale de la sesión de producto de Gabriel y Juan Felipe. Falta que el equipo la confirme.

El mapa completo, con un wireframe por pantalla: [`mapa-de-pantallas.html`](mapa-de-pantallas.html) (descargar y abrir con doble clic; tiene modo día y noche). Abajo va la misma vista como imagen.

Las etiquetas **P1 a P5** son las pantallas de las [historias de usuario](../05-historias-usuario.md).

## El ciclo de vida de un enredo

Reportado → Aclarado con Desi → Con plan → **Enrutado**.

- **Solo enrutamos.** Desenredo no hace seguimiento ni acompañamiento del proceso con la entidad. (Decisión de producto de la sesión del sábado en la noche; ver «Lo que choca con el repo», abajo.)
- **La conversación queda abierta.** Nada de «caso cerrado»: la persona puede volver a ese mismo chat, pedir más información o contar qué pasó, y Desi sigue con el contexto que ya tiene.
- **Se guarda solo.** El enredo nace con el primer mensaje; no hay botón de guardar ni pantalla de consultar.
- **Confirmar antes de actuar.** Toda acción con efecto en el mundo que no se puede deshacer, como llamar o enviar, se confirma con un botón, en el chat y en la conversación hablada.
- **Urgente** es una burbuja en la conversación; puede aparecer en cualquier momento y va antes que todo.
- **Sin certeza:** Desi no adivina, remite a una persona.

## 01 · Aplicación del ciudadano

Web para celular, sin usuario ni contraseña. **Dos interfaces y nada más:** el chat, donde Desi responde con burbujas que traen sus botones, y la agéntica, donde se habla con Desi como en una llamada. Lo más limpia posible: entre menos botones, mejor.

**Navegación:** menú de tres rayas arriba a la izquierda, que abre un panel lateral con las páginas y los enredos de la persona (son conversaciones). Sin barra de pestañas.

Está organizada en dos historias de usuario y un grupo de piezas comunes.

### Historia 1 · Un enredo individual: el vecino con la música a todo volumen

| Paso | # | Pantalla | Ruta | Qué pasa | HU |
|---|---|---|---|---|---|
| 1 | C1 | Llega: la conversación, vacía | `/` | Desi, «Cuéntame tu enredo» y el campo de texto con audio y adjuntar. Con el primer mensaje el enredo se crea y se guarda solo | P1 |
| 2 | C2 | Cuenta su enredo | `/` (la misma pantalla) | Desi baja el tono y pregunta una cosa a la vez. Recibe texto, audio, imagen, video o ubicación | P1 |
| 3 | C5 | Recibe el plan, como burbuja | `/` (dentro de la conversación) | A quién le toca, de dónde sale y los pasos, cada uno con su botón | P2 |
| 4 | C17 | Da el paso: confirma antes de actuar | `/` (dentro de la conversación) | Burbuja de confirmación antes de llamar o enviar: «Sí, llamar» o «Ahora no» | |
| 5 | C10 | Vuelve a la misma conversación | `/` (el mismo chat) | Ya quedó enrutada, pero puede volver, pedir más información o contar qué pasó; Desi sigue con el contexto | |

### Historia 2 · Un enredo de comunidad: el pliego de la junta

La entrada se parte en dos: **crear** un enredo al que otros se van a sumar, o **sumarse** a uno que ya existe.

| Camino | # | Pantalla | Ruta | Qué pasa |
|---|---|---|---|---|
| Entrada | C13 | Crear o sumarme | `/comunidad` (desde el menú lateral) | Dos botones: crear uno para mi comunidad, o sumarme a uno que ya existe |
| Crear | C19 | Cuenta el enredo y adjunta el pliego | `/` (la misma conversación) | Se adjunta el pliego de peticiones; Desi lo lee y pregunta lo que falte |
| Crear | C20 | El plan del pliego, por entidad | `/` (dentro de la conversación) | El pliego no va a una sola puerta: cada petición se enruta a la entidad que le toca, con sus acciones |
| Crear | C14 | Invita a su comunidad | `/` (dentro de la conversación) | Desi entrega el enlace para compartir y muestra cuántos se han sumado |
| Sumarme | C21 | Un enredo que ya existe | `/c/:numero` (llega por el enlace) | Ve de qué se trata y se suma con un botón |
| Sumarme | C22 | Lo veo desde mi cuenta | `/` (en «Mis enredos») | El enredo de la comunidad aparece entre los suyos: ve el plan y su ciclo de vida, y puede preguntarle a Desi |

### Piezas comunes a las dos historias

| # | Pantalla | Ruta | Qué hace | HU |
|---|---|---|---|---|
| C3 | Interfaz agéntica: hablar con Desi | `/` («Llamar», arriba a la derecha) | Ida y vuelta por voz. Tres controles: el menú, el botón para hablar y la equis para volver al chat | |
| C18 | Confirmar antes de actuar, hablando | `/` (interfaz agéntica) | Un solo botón para confirmar antes de llamar o enviar | |
| C6 | Burbuja: dónde queda | `/` (dentro de la conversación) | La sede competente más cercana, con mapa, horario, qué llevar, cómo llegar y llamar | P3 |
| C7 | Burbuja: tu petición lista | `/` (dentro de la conversación) | El borrador; los cambios se le piden a Desi; se abre en el correo de la persona y ella lo envía | P4 |
| C15 | Otras burbujas de Desi | `/` (dentro de la conversación) | Lo urgente (va primero y en rojo), cuando no tiene certeza y cuando el tema no es de justicia | P2 |
| C12 | Menú lateral: páginas y mis enredos | las tres rayas | Enredo nuevo, los enredos de la persona (propios y de comunidad), enredo de comunidad y ayuda | |
| C16 | Ayuda | `/ayuda` | Qué es, qué no hace y qué pasa con los datos | |

Se eliminaron como pantallas: C4 (Urgente, ahora es una burbuja), C8 (Llamar, es un botón que marca directo), C9 (Guardar, es automático) y C11 (Consultar, no va). Los códigos no se renumeran.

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

- **Ciudadano:** la historia 1 completa (C1, C2, C5, C17 y C10) y, de la historia 2, crear con pliego y el plan por entidad (C13, C19 y C20).
- **Gobierno:** G2, G3 y G4.
- **WhatsApp:** W1 a W5, la misma conversación hasta confirmar la acción.

## Por decidir

- **Cómo vuelve la persona a sus enredos en otro celular**, ahora que no hay pantalla de consultar.
- **Permiso de datos y contacto.** El enredo se guarda solo desde el primer mensaje. Falta decidir cómo se da el permiso de datos (los [Acuerdos](../../docs/2026-12-12-acuerdos-identidad-y-datos.md) hablan de un check antes del primer mensaje) y cuándo se pide el contacto.
- **Mascota y símbolo.** El cóndor y el nudo: cuál va dónde.

## Lo que choca con el repo

La decisión «solo enrutamos, sin seguimiento» cambia cosas que hoy están escritas:

| Dónde | Qué dice | Qué cambiaría |
|---|---|---|
| [brain/01, decisión 4](../01-decisiones.md) y [brain/02](../02-solucion-tecnica.md) | Cuatro capas; la cuarta es el seguimiento | Quedarían tres capas: a quién le toca, dónde queda y la petición lista |
| [Historias de usuario, HU-04](../05-historias-usuario.md) | Consultar el siguiente paso y el seguimiento (P5) | Pasa a ser «vuelve a la misma conversación»: sin seguimiento del trámite, pero con el chat abierto |
| [Acuerdos de identidad](../../docs/2026-12-12-acuerdos-identidad-y-datos.md) | Correo de Desenredo en copia para capturar la respuesta de la entidad; consulta con cédula y número de desenredo | Ya no haría falta leer respuestas, y no hay pantalla de consultar |
| [Consenso, alcance de la demo](../../docs/2026-12-12-consenso-final.md) | Casos de comunidad en el roadmap | Aquí la historia 2 está diseñada; falta decidir si se construye para la demo |

Falta que el equipo lo confirme, sobre todo ingeniería, para no construir seguimiento.

## Vista completa

![Mapa de pantallas de Desenredo](mapa-de-pantallas.png)
