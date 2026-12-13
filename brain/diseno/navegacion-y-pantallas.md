# Navegación y pantallas de los cuatro productos

**Estado: Propuesta de producto.** Sábado 12 de diciembre de 2026, 9:07 p. m. Sale de la sesión de producto de Gabriel y Juan Felipe. Falta que el equipo la confirme.

El mapa completo, con un wireframe por pantalla: [`mapa-de-pantallas.html`](mapa-de-pantallas.html) (descargar y abrir con doble clic; tiene modo día y noche). Abajo va la misma vista como imagen.

Las etiquetas **P1 a P5** son las pantallas de las [historias de usuario](../05-historias-usuario.md).

## El ciclo de vida de un enredo

Reportado → Aclarado con Desi → Con plan → En marcha → Respondido → Desenredado.

- **Urgente** puede aparecer en cualquier momento y va antes que todo.
- **Sin certeza:** Desi no adivina, remite a una persona.
- **Individual o de comunidad:** el mismo ciclo.
- **Un número de desenredo**, el mismo en los cuatro productos.

## 01 · Aplicación del ciudadano

Web para celular, sin usuario ni contraseña. **Dos interfaces y nada más:** el chat, donde Desi responde con burbujas que traen sus botones, y la agéntica, donde se habla con Desi como en una llamada. Lo más limpia posible: entre menos botones, mejor. **Navegación:** menú de tres rayas arriba a la izquierda, que abre un panel lateral con las páginas y los enredos anteriores (son conversaciones). Sin barra de pestañas.

| # | Pantalla | Ruta | Qué hace | HU |
|---|---|---|---|---|
| C1 | Inicio: la conversación, vacía | `/` | Lo más limpio posible: Desi, «Cuéntame tu enredo» y el campo de texto con audio y adjuntar (imagen, video, audio o ubicación). Sin sugerencias | P1 |
| C2 | La conversación, en curso | `/` (la misma pantalla) | Desi pregunta una cosa a la vez y responde con **burbujas accionables**: cada una trae su botón para llamar, ir o enviar | P1 |
| C3 | Interfaz agéntica: hablar con Desi | `/` («Llamar», arriba a la derecha) | El segundo camino: ida y vuelta por voz. Tres controles y nada más: el menú, el botón para hablar y la equis para volver al chat. Lo dicho queda escrito en la conversación; un paso para tomar llega como una sola burbuja | |
| C5 | El plan, como burbuja | `/` (dentro de la conversación) | A quién le toca, de dónde sale y los pasos, cada uno con su botón | P2 |
| C6 | Burbuja: dónde queda | `/` (dentro de la conversación) | La sede competente más cercana, con mapa, horario, qué llevar, cómo llegar y llamar | P3 |
| C7 | Burbuja: tu petición lista | `/` (dentro de la conversación) | El borrador; los cambios se le piden a Desi; se abre en el correo de la persona y ella lo envía | P4 |
| C9 | Guardar tu enredo | `/e/:numero/guardar` | Datos y autorización, después de orientar. Aquí nace el número de desenredo | |
| C10 | En qué va | `/e/:numero` | La línea de tiempo del enredo | P5 |
| C11 | Consultar | `/consultar` | Volver sin cuenta: número de desenredo y la llave | |
| C12 | Menú lateral: páginas y mis enredos | las tres rayas | Enredo nuevo, los enredos anteriores (al tocar uno se abre su chat), enredo de comunidad, «tengo un número» y ayuda. Muestra los de este celular; los demás se traen con el número de desenredo | |
| C13 | Enredo de comunidad | `/comunidad/nuevo` | Quién habla por el grupo y a cuántos afecta; después, la misma conversación | |
| C14 | Página del enredo de comunidad | `/c/:numero` | Para compartir por enlace; quien llega se suma | |
| C15 | Otras burbujas de Desi | `/` (dentro de la conversación) | Lo urgente (va primero y en rojo, con llamar al 123 y al cuadrante), cuando no tiene certeza y cuando el tema no es de justicia | P2 |
| C16 | Ayuda | `/ayuda` | Qué es, qué no hace y qué pasa con los datos | |

La C4 (Urgente) y la C8 (Llamar) se eliminaron como pantallas: lo urgente es una burbuja y llamar es un botón que marca directo. El plan (C5), la sede (C6) y la petición (C7) ya no son páginas: son burbujas dentro de la conversación. Los códigos no se renumeran.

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
| W4 | Tu número de desenredo | Al guardar, el número y el enlace a la página del enredo | |
| W5 | Seguimiento | La persona pregunta el estado, o Desi avisa una novedad | P5 |

Palabras que entiende: `nuevo`, `mis enredos`, `estado`, `ayuda`.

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

- **Ciudadano:** la conversación (C1 y C2) con sus burbujas (C5, C6, C7 y C15), y C10.
- **Gobierno:** G2, G3 y G4.
- **WhatsApp:** W1 a W5, la misma conversación de punta a punta.

## Por decidir

- **La llave para consultar.** En esta sesión se habló de celular y correo. Los [Acuerdos de identidad](../../docs/2026-12-12-acuerdos-identidad-y-datos.md) dicen cédula más número de desenredo, y advierten que celular y correo no son secretos.
- **Cuándo se piden los datos.** Aquí van después de orientar, al guardar el enredo (C9), como recomiendan los Acuerdos.
- **Mascota y símbolo.** El cóndor y el nudo: cuál va dónde.

## Vista completa

![Mapa de pantallas de Desenredo](mapa-de-pantallas.png)
