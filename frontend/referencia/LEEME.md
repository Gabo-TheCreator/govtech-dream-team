# Aplicación del ciudadano · referencia para construir

Las pantallas reales de Desenredo para un **enredo individual**, hechas con HTML, CSS y JavaScript sin dependencias. Sirven de base para pasarlas a React: están separadas en componentes, estado y flujo.

**Propuesta de producto.** Las respuestas de Desi son un guion fijo (la música a las dos de la mañana): no se conecta a nada, no llama y no envía.

## Cómo se abre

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
| `js/desi-guion.js` | `Desi.responder(entrada, estado)`: la única puerta por donde llegan las respuestas | El cliente del servicio de Desi |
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
- A Desi se le pregunta por `Desi.responder(entrada, estado)`. La respuesta tiene la forma del contrato `respuesta-ui` del equipo. Lo que la interfaz necesita y el contrato todavía no trae va en `respuesta.falta_en_contrato`; la lista está arriba de `js/desi-guion.js`.
- Para conectar el servicio real se reemplaza `js/desi-guion.js` por un archivo que haga la llamada y devuelva la misma forma. La función pasaría a ser asíncrona: hoy `preguntaADesi()` en `app.js` la llama de una vez.

## Reglas que ya cumple

- Todo lo que se toca mide 48 px o más; los mensajes van a 18 px.
- Llamar y abrir el correo se confirman antes: en el chat, con una tarjeta; hablando, con un solo botón.
- El aviso de datos se acepta dentro de la conversación; hasta entonces el campo y el micrófono están apagados.
- La cédula se pide después del plan.
- El rojo no aparece en este recorrido: es solo para lo urgente.
- Lo que la persona escribe, dice o adjunta no sale del celular ni se guarda.

## Por confirmar

- Arriba a la derecha dice «Hablar», no «Llamar».
- «Leer el aviso» lo muestra dentro de la conversación.
- El texto del aviso es la casilla 1 de `docs/autorizacion-datos-personales.md`, tal cual: trae campos por llenar y todavía nombra el celular y el seguimiento.
