# Aplicación del ciudadano · referencia para construir

Las pantallas reales de Desenredo para un **enredo individual**, hechas con HTML, CSS y JavaScript sin dependencias. Sirven de base para pasarlas a React: están separadas en componentes, estado y flujo.

**Tiene dos formas de responder**, y la aplicación escoge sola al arrancar:

- **Con Desi de verdad:** cuando la sirve `frontend/servidor.mjs`, cada mensaje va al servicio de Desi y se pinta lo que Desi devuelve.
- **Con el guion:** abierta con doble clic (o desde un servidor de archivos), responde un guion fijo, la música a las dos de la mañana. No se conecta a nada.

## Cómo se levanta con Desi de verdad

Desde la raíz del repositorio (Node 22 o más, sin instalar nada):

```
node --env-file-if-exists=.env frontend/servidor.mjs
```

Queda en `http://localhost:8790` (otro puerto: `PORT=9000 node …`). Es un solo proceso: sirve esta carpeta y atiende `POST /api/desi`, que le pasa el mensaje a `manejar`, la lógica sin HTTP que exporta el servicio de Desi. No se toca ningún archivo de `brain/agente/desi/`.

- **Con las claves del modelo** en `.env` y `DESI_ENABLED=true`, Desi usa el modelo. **Sin claves, responde con sus reglas:** hoy resuelve el ruido y la violencia; lo demás cae en «no tengo certeza» y remite a una persona.
- `?desi=guion` fuerza el guion aunque el servicio esté. Los trece estados (`#estado=…`) y el tablero usan siempre el guion.
- Pruebas del servidor: `node --test frontend/servidor.test.mjs`.

## Cómo se abre con el guion

Doble clic en `index.html`. No necesita servidor ni instalar nada.

- `index.html` — la aplicación, para recorrerla.
- `pantallas.html` — el tablero con los trece estados del recorrido, lado a lado.
- `index.html#estado=plan` — abre la aplicación en un estado. Los trece: `inicio`, `aviso`, `lista`, `cuenta`, `plan`, `cedula`, `confirmar`, `sede`, `vuelve`, `voz`, `voz-responde`, `voz-confirma`, `menu`.
- `index.html#estado=plan&tema=dark` — el mismo estado, en modo noche.

## Qué hay en cada archivo

| Archivo | Qué trae | En React sería |
|---|---|---|
| `estilos/tokens.css` | Las variables del equipo, sin tocar | Los tokens |
| `estilos/componentes.css` | El sistema de diseño (clases `dz-`), sin tocar | Los estilos de los componentes |
| `estilos/paleta.css` | Todos los colores, en un solo lugar: día en vainilla y noche en azul oscuro. Cada valor dice de dónde sale | El tema |
| `estilos/app.css` | Lo nuevo de la aplicación (prefijo `ap-`). Lo marcado «al sistema» debería pasar a `componentes.css` | Estilos de la aplicación |
| `js/componentes.js` | Una función por componente: recibe propiedades y devuelve marcado | Los componentes y sus props |
| `js/desi-guion.js` | `Desi.responder(entrada, estado)`: las respuestas del guion (la historia 4) | Datos de ejemplo para pruebas |
| `js/desi-servicio.js` | `DesiServicio.responder(entrada, estado)`: la misma puerta, pero le pregunta al servicio y convierte lo que llega en tarjetas y mensajes (`vistaDe`) | El cliente del servicio de Desi |
| `js/app.js` | El estado (un solo objeto), la vista (`pinta()`), las acciones, la voz y los trece estados | El estado, los manejadores y los efectos |

## Día y noche

- **El día manda.** La aplicación abre siempre en día (vainilla: el marfil del logo de fondo y lo que se despega, en blanco), aunque el aparato esté en oscuro.
- **La noche se escoge** al final del menú lateral («Modo noche») y se recuerda en el navegador. Es azul oscuro, derivado de la tinta del logo; no negro.
- Se cambia con `data-theme="dark"` en `<html>`. El modo vive en `estado.modo` y el control es `CambioDeTema` en `js/componentes.js`.
- El disco de Desi va en blanco de día y en marfil de noche: el tricolor del logo solo va sobre blanco o marfil.

## Las tres pantallas

1. **La conversación.** Barra de arriba, el hilo y el campo para escribir (texto, audio y adjuntar).
2. **Hablar con Desi.** La misma conversación, en audio: va el audio de la persona y vuelve la respuesta como pista, con su texto.
3. **El menú lateral.** «Enredo nuevo» y «Mis enredos».

No hay pantalla de ayuda ni enredos de comunidad. Desi es el logo del equipo: no hay mascota.

## Cómo fluye

- Todo lo que se ve sale de `estado` (en `js/app.js`). La conversación es `estado.hilo`: una lista de piezas con datos, no con marcado.
- Lo que se toca lleva `data-accion`. Un solo oyente lo recibe y llama a la acción, que cambia el estado y llama a `pinta()`.
- A Desi se le pregunta por `fuente.responder(entrada, estado)`: `fuente` es el guion o el servicio. La respuesta tiene la forma del contrato `respuesta-ui` del equipo. Lo que la interfaz necesita y el contrato todavía no trae va en `respuesta.falta_en_contrato`; la lista está arriba de `js/desi-guion.js`.
- El servicio responde cuando responde: `fuente.responder` puede devolver una promesa con la lista de respuestas, y mientras llega se ve «Desi está respondiendo». Si el servicio falla o tarda más de 20 segundos, Desi dice «No pude responderte ahora. Intenta de nuevo.» y queda la línea del 123.

## Qué pinta con Desi de verdad

Hoy el servicio devuelve uno o dos textos y un resumen de la decisión (urgencia, regla, puerta). **No entrega las acciones.** Por eso `desi-servicio.js` le da forma al texto, sin inventar contenido:

| Lo que llega | Lo que se ve |
|---|---|
| Urgencia máxima (P0) | La tarjeta de peligro, con «Llamar al 123», que abre el marcador sin segunda confirmación. Lo que sigue («cuando estés a salvo…») va como mensajes |
| Un texto con lista numerada | La tarjeta con pasos. El paso que manda a llamar lleva «Llamar», que pasa por la tarjeta de confirmar y abre el marcador. Debajo, «¿Te sirvió?» |
| Sin certeza | La tarjeta de sin certeza, con el texto de Desi |
| Una sede con dirección | Una tarjeta con sus datos y «Llamar» si trae teléfono. Sin mapa: el servicio no manda el punto |
| Lo demás | Mensajes de Desi, un párrafo por burbuja |

- **No pinta, porque el servicio no lo manda:** el mapa, los botones de cada acción (abrir el canal oficial, ver la sede), las opciones de una pregunta y el borrador de la petición. Cuando la respuesta traiga `accion_primaria` y `acciones_secundarias`, `vistaDe` deja de leer el texto.
- **No pide la cédula** por su cuenta (el servicio no la pide) y **no dice «Llamaste»**: abre el marcador y la persona es quien llama.
- **«Mis enredos» no aparece:** el servicio todavía no guarda enredos. «Enredo nuevo» empieza otra conversación, con otro identificador.
- **El identificador de la conversación** es un texto al azar que vive en la pestaña. No dice nada de la persona.

## La voz con Desi de verdad

Desi recibe texto. Para que la persona pueda hablar, lo que dice se pasa a texto con el reconocimiento de voz del navegador, cuando lo tiene; ese texto queda escrito en la conversación y es lo que se le pregunta a Desi. La respuesta se lee con la voz del aparato.

- **Es una decisión de datos.** En Chrome, ese reconocimiento manda el audio a los servidores de Google. El interruptor está arriba de `js/app.js`: `AJUSTES.reconocerVoz`. También se apaga abriendo la aplicación con `?voz=no`.
- Si está apagado, el navegador no lo tiene o no se entendió nada, Desi dice «No alcancé a entenderte. Escríbemelo y te respondo.»

## En pantallas anchas

La interfaz de celular es la aprobada y es la base. De 960 px para arriba cambia solo el acomodo (está en `estilos/app.css`): el menú lateral queda fijo a la izquierda, la conversación va en una columna central de 760 px y las tres rayas se esconden. Entre el celular y 960 px todo sigue igual que en el celular. Son los mismos componentes y las mismas clases.

## Reglas que ya cumple

- Todo lo que se toca mide 48 px o más; los mensajes van a 18 px.
- Llamar y abrir el correo se confirman antes: en el chat, con una tarjeta; hablando, con un solo botón.
- El aviso de datos se acepta dentro de la conversación; hasta entonces el campo y el micrófono están apagados.
- La cédula se pide después del plan.
- El rojo no aparece en este recorrido: es solo para lo urgente.
- Con el guion, lo que la persona escribe, dice o adjunta no sale del celular ni se guarda.
- Con Desi de verdad, **lo que la persona escribe sí va al servidor** (y de ahí al modelo, si hay claves). El servidor no escribe el relato en sus registros y el archivo adjunto y la grabación no salen del celular; la voz pasa por el reconocimiento del navegador solo si el interruptor está encendido.

## Por confirmar

- Arriba a la derecha dice «Hablar», no «Llamar».
- «Leer el aviso» lo muestra dentro de la conversación.
- El texto del aviso es la casilla 1 de `docs/autorizacion-datos-personales.md`, tal cual: trae campos por llenar y todavía nombra el celular y el seguimiento. **Con Desi de verdad hay que revisarlo:** el relato sale del celular hacia el servidor y, si hay claves, hacia el proveedor del modelo.
- El reconocimiento de voz del navegador está encendido (`AJUSTES.reconocerVoz`). En Chrome manda el audio a Google: falta decidir si se deja.
- Con Desi de verdad la cédula no se pide después del plan: el servicio no la pide.
