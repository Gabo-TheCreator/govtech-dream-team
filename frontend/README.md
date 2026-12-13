# Front de Desenredo: la referencia en HTML y el sistema de diseño, listos para pasar a React

Desenredo · aplicación del ciudadano · 13 de diciembre de 2026 · lo entrega producto (Gabriel) · lo construye ingeniería

## Qué es esto

El front del ciudadano, ya diseñado y funcionando en HTML y CSS, con su sistema de diseño escrito. La idea es que quien construye lo pase a React sin tener que deducir nada de un dibujo: aquí está cómo se ve, cómo se comporta y por qué.

- **Tres pantallas:** la conversación, hablar con Desi y el menú lateral.
- **28 piezas:** 11 átomos, 12 moléculas y 5 organismos.
- **Un recorrido completo:** el enredo individual de la música a las dos de la mañana, por texto y por voz, con las respuestas de Desi guionadas. Y, levantada con su servidor, **conectada a Desi de verdad**.

## Qué trae

```
frontend/
  README.md                  esta portada
  SISTEMA-DE-DISENO.md       el sistema completo
  verificar-doc.py           comprueba el documento contra las hojas de estilo y el contrato
  servidor.mjs               la aplicación con Desi de verdad, en un solo proceso (y servidor.test.mjs, sus pruebas)
  referencia/
    index.html               la aplicación que se puede recorrer
    pantallas.html           los trece estados, lado a lado
    componentes.html         la galería de componentes, en día y en noche
    LEEME.md                 guía corta de la referencia: qué hay en cada archivo y cómo fluye
    estilos/                 tokens.css, componentes.css, paleta.css, app.css
    js/                      componentes.js, desi-guion.js, desi-servicio.js, app.js
```

## Qué abrir primero

1. [`referencia/pantallas.html`](referencia/pantallas.html): en dos minutos se ve toda la aplicación.
2. [`referencia/index.html`](referencia/index.html): recorrerla, por texto y por voz.
3. [`SISTEMA-DE-DISENO.md`](SISTEMA-DE-DISENO.md): las reglas, cada componente y los datos.
4. [`referencia/componentes.html`](referencia/componentes.html): cada pieza con sus estados, para comparar al construir.

## Qué es decisión y qué es propuesta

| Decidido | Propuesta, se puede discutir |
|---|---|
| Solo enrutamos: sin seguimiento, sin radicar | Los tonos derivados de la paleta; el primero por afinar, lo que dice Desi de noche |
| Tres pantallas; sin ayuda | Todo el movimiento |
| Solo enredo individual; la comunidad queda aplazada | «Hablar» en vez de «Llamar», arriba a la derecha |
| Desi es el logo del equipo; sin mascota | El aviso de datos se lee dentro de la conversación |
| Confirmar antes de llamar o enviar | Tres estados del campo para escribir y «Desi está respondiendo» |
| Lo urgente va primero, en rojo y sin pedir datos | Los nombres de los componentes en React |
| La cédula se pide después del plan | |
| La paleta: el día en vainilla y la noche en azul oscuro | |
| El día manda: abre siempre en día; la noche se escoge en el menú | |

Todo lo abierto está en la última sección del [sistema de diseño](SISTEMA-DE-DISENO.md).

## Pasos sugeridos para pasarlo a React

Es una sugerencia de orden. La estructura del proyecto, el manejo de estado y las librerías son decisión de quien construye.

1. **Traer las variables.** `tokens.css`, las que agrega `componentes.css` y la paleta (el día y la noche) entran tal cual como variables CSS. Ningún color queda escrito en un componente.
2. **Átomos.** Botón, botón de ícono, opción, etiqueta, texto, ícono y Desi. Son los que más se repiten.
3. **La tarjeta de acción.** Con la base y sus cuatro variantes quedan resueltas nueve burbujas y el aviso de datos.
4. **Las moléculas de la conversación.** Mensajes, audio, aviso de hecho, paso del plan y campo para escribir.
5. **Las tres pantallas.** Con el recorrido guionado de `desi-guion.js`, igual que la referencia.
6. **Conectar a Desi.** Todas las respuestas de la referencia salen de un solo punto: ahí se cambia el guion por el servicio. Para pintar las tarjetas hace falta que el servicio entregue las acciones; hoy devuelve texto. Está en la sección 7 del sistema de diseño.
7. **Dar por bueno.** La lista de la sección 9: se puede comprobar punto por punto.

## Cómo verla funcionando con Desi de verdad

Desde la raíz del repositorio, con Node 22 o más y sin instalar nada:

```
node --env-file-if-exists=.env frontend/servidor.mjs
```

Abre `http://localhost:8790`. Es un solo proceso: sirve `referencia/` y le pasa cada mensaje a Desi por `manejar`, la lógica sin HTTP que exporta su servicio. No toca ningún archivo de Desi. Con las claves en `.env` y `DESI_ENABLED=true` usa el modelo; sin claves responde con sus reglas (hoy, ruido y violencia; lo demás cae en «no tengo certeza»). Abierta con doble clic, la aplicación sigue con el guion.

**Mis enredos.** Con el aviso aceptado, cada conversación queda guardada y aparece en el menú, también después de recargar o cerrar el navegador. Al abrirla se ve tal cual y se puede seguir escribiendo; también se puede borrar. Se guarda en `frontend/.conversaciones/` (fuera de git), por un identificador al azar del navegador, sin cédula ni celular. Detalle en [`conversaciones.mjs`](conversaciones.mjs) y en [`DESPLIEGUE-WEB.md`](DESPLIEGUE-WEB.md). Sin servidor (artefacto, [`desi-local/`](desi-local/README.md)) se guarda en el navegador.

En pantallas anchas es la misma interfaz, acomodada: el menú fijo a la izquierda y la conversación en una columna central. El detalle está en `referencia/LEEME.md`.

## Lo que hace falta de ingeniería

- Que la respuesta de Desi traiga las acciones, los pasos del plan y las opciones de las preguntas. Hoy la interfaz le da forma al texto que llega; con las acciones pinta los botones de cada una y el mapa.
- Publicarla en una dirección con conexión segura (hoy corre en la máquina de quien la levanta). El servidor que une la interfaz con Desi ya está: `servidor.mjs`.
- Decidir cómo se pasa la voz a texto. Hoy lo hace el reconocimiento del navegador (en Chrome manda el audio a Google) y la respuesta se lee con la voz del aparato.
- Llevar «Mis enredos» a la base de producción (hoy, archivos JSON en el servidor web) y unirlo con el número de enredo.

## Lo que hay que saber de la referencia

- **Abierta con doble clic, las respuestas de Desi son un guion fijo:** la historia de la música a las dos de la mañana; los nombres, la sede, el horario y la cédula son de ejemplo. **Levantada con `servidor.mjs`, responde Desi de verdad** y se pinta solo lo que Desi devuelve. En ninguno de los dos casos la aplicación llama por la persona: abre el marcador del celular y ella llama.
- **El texto del aviso de datos** es el del documento de autorización del equipo, tal cual: todavía trae campos por llenar y nombra el celular y el seguimiento, que ya no van. Falta que lo actualice Juan Felipe.
- **La cédula se ve como la persona la escribe.** Las reglas de Desi piden mostrarla enmascarada: queda por hacer.
- **No se probó** la voz de Desi con el oído, ni en iPhone, ni en Safari, ni con un micrófono real: solo en el navegador automático, con micrófono de prueba y sin él.
- **La galería** (`componentes.html`) y la aplicación usan la misma hoja de estilos y la misma paleta.
- **Día y noche.** La aplicación abre siempre en día, aunque el aparato esté en oscuro. La noche se escoge al final del menú lateral y se recuerda en el navegador. Todos los colores viven en `estilos/paleta.css`.

## Cómo comprobar que el documento dice la verdad

```
python3 verificar-doc.py
```

Revisa que cada clase, cada variable con su valor, cada tipo de acción y cada enlace del documento coincidan con las hojas de estilo y con el contrato de Desi. Si alguien cambia un color o una clase y no actualiza el documento, falla.

Si lo que cambió fue un color o una medida en las hojas, `python3 verificar-doc.py --actualizar` reescribe las tablas del documento (color, tipografía, espaciado, movimiento y contraste) con los valores nuevos y vuelve a comprobar.
