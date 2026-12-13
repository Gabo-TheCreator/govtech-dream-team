# El front de Desenredo es una conversación: tres pantallas, 28 piezas y una tarjeta que hace nueve burbujas

Desenredo · aplicación del ciudadano · 13 de diciembre de 2026 · sistema de diseño para pasar el front a React · lo entrega producto (Gabriel), lo construye ingeniería

## De un vistazo

- **Qué es.** La descripción completa del front del ciudadano: reglas, colores, letra, componentes, pantallas, flujo y datos. Sale de la referencia en HTML y CSS que está en [`referencia/`](referencia/index.html); aquí no hay nada que no esté allá.
- **Tamaño.** Tres pantallas (la conversación, hablar con Desi y el menú lateral). 11 átomos, 12 moléculas y 5 organismos: 28 piezas, más 3 de estructura.
- **La pieza que más vale.** La tarjeta de acción: con una base y cuatro variantes pinta nueve burbujas de Desi y el aviso de datos.
- **Decidido.** Solo enrutamos; tres pantallas; solo enredo individual; Desi es el logo del equipo, sin mascota; toda acción que no se puede deshacer se confirma; lo urgente va primero y queda anónimo; al resto Desi le pide la cédula después del plan; el aviso de datos se acepta dentro de la conversación; y la paleta: el día en vainilla, la noche en azul oscuro, y el día manda.
- **Propuesta (no decidido).** Los tonos derivados de la paleta, el movimiento, tres estados del campo para escribir, «Desi está respondiendo», «Hablar» en la barra de arriba y mostrar el aviso dentro de la conversación. Están marcados uno por uno.
- **Qué falta.** Que la respuesta de Desi entregue las acciones (hoy devuelve texto), voz a texto, guardar enredos, el mapa real, empaquetar la fuente Nunito e íconos definitivos. Detalle en [Qué no está](#8-qué-no-está).
- **Cómo usar este documento.** Describe el sistema y sugiere cómo nombrarlo en React. No manda arquitectura: la estructura de carpetas, el manejo de estado y las librerías son decisión de quien construye.

Qué abrir junto con este documento:

| Archivo | Qué es |
|---|---|
| [`referencia/index.html`](referencia/index.html) | La aplicación que se puede recorrer, con las respuestas de Desi guionadas |
| [`referencia/pantallas.html`](referencia/pantallas.html) | Los trece estados del recorrido, lado a lado |
| [`referencia/componentes.html`](referencia/componentes.html) | La galería: cada componente con sus estados, en día y noche |
| [`referencia/estilos/tokens.css`](referencia/estilos/tokens.css) | Las variables del equipo (no se edita desde producto) |
| [`referencia/estilos/componentes.css`](referencia/estilos/componentes.css) | La hoja de los componentes: la fuente de verdad de medidas y estados |
| [`referencia/estilos/paleta.css`](referencia/estilos/paleta.css) | Todos los colores: el día, la noche y las reglas puente |
| [`referencia/estilos/app.css`](referencia/estilos/app.css) | Lo que es de la aplicación y todavía no es del sistema |
| [`referencia/js/componentes.js`](referencia/js/componentes.js), [`desi-guion.js`](referencia/js/desi-guion.js), [`app.js`](referencia/js/app.js) | El marcado de cada componente, las respuestas guionadas y el recorrido |

---

## 1. Reglas de producto que el front debe respetar

Estas reglas mandan sobre cualquier decisión visual. Si un componente las rompe, está mal.

| Regla | Qué significa en la pantalla |
|---|---|
| **Solo enrutamos** | Desenredo dice a quién le toca y deja los pasos listos. No radica, no representa, no envía por la persona y no hace seguimiento del trámite. Ningún texto puede decir «enviado» o «radicado» |
| **La conversación queda abierta** | No existe «caso cerrado». La persona vuelve al mismo chat y Desi sigue con el contexto |
| **Confirmar antes de actuar** | Llamar o enviar pasan siempre por la tarjeta de confirmar, en texto y en voz. Abrir un enlace no se confirma: se puede deshacer |
| **Lo urgente va primero** | La tarjeta roja aparece antes que cualquier otra cosa, con un solo botón, sin pedir ningún dato y sin «¿te sirvió?». Queda anónimo |
| **La cédula, después del plan** | A todo enredo que no es urgente Desi le pide la cédula conversando, después de orientar. Si la persona ya la dio, no se pregunta |
| **El aviso de datos, dentro de la conversación** | La persona acepta con un toque en una tarjeta; hasta entonces el campo para escribir está apagado. La línea del 123 se ve desde antes de aceptar |
| **Una pregunta por turno** | Desi pregunta una sola cosa a la vez, la que más cambia la respuesta |
| **Se guarda solo** | No hay botón de guardar ni pantalla de consultar |
| **Nada técnico a la vista** | Ni códigos, ni identificadores, ni nombres de reglas. Un término técnico visible es un error |
| **Cada respuesta dice de dónde sale** | La norma va en una línea corta; y siempre el texto «Desenredo te orienta. No es asesoría jurídica ni radica por ti.» |
| **El rojo es solo peligro** | No se usa como adorno ni para errores de formulario |

**Voz y tono** (del sistema de diseño del equipo): español colombiano, de tú, sin palabras de trámite ni metáforas. Cada frase dice literalmente qué pasa. «Esto es lo que puedes hacer ahora», no «Resolvemos tu problema». Un dato que no se conoce no es un «no»: se dice «No hemos podido confirmarlo».

**Topes que salen de las doce historias de usuario:** una tarjeta lleva máximo dos botones; un plan, máximo tres pasos; una pregunta, máximo cinco respuestas.

---

## 2. Fundamentos

Todo sale de variables CSS con prefijo `--dz-`. Hay tres capas, en este orden:

1. `tokens.css`: las variables del equipo (v0.1, propuesta de Esteban). No se toca desde producto.
2. `componentes.css`: declara las que faltaban y una noche automática que la aplicación no usa (ver «Día y noche», abajo). **Propuesta.**
3. `paleta.css`: todos los colores de la aplicación, en dos bloques de variables: el día y la noche. **Cambiar de paleta es cambiar esos bloques**; no se toca ningún componente.

### 2.1 Color

La paleta está decidida en lo esencial (Gabriel, 13 de diciembre): **el día en vainilla y la noche en azul oscuro**, con la interfaz en los colores del Kit UI de GOV.CO (versión 9.2, agosto de 2025) y el tricolor del logo como firma. **El día es el modo principal.** Lo que sigue siendo propuesta es el detalle de los tonos derivados: los grises cálidos del día y casi toda la noche.

- **Día, en vainilla.** El fondo y la barra de arriba van en el marfil del logo: `--dz-fondo` (`#F8F7F2`). Lo que se despega del fondo (tarjetas, campo para escribir, menú) va en blanco: `--dz-superficie` (`#FFFFFF`). Las líneas y los grises son cálidos, derivados del marfil.
- **Noche, en azul oscuro.** Parte de la tinta del logo: se ve azul, no negro. El fondo es `--dz-fondo` (`#0F2030`), las superficies `--dz-superficie` (`#1A3147`) y el texto va en marfil.

La columna «Base del equipo» es lo que queda si no se carga `paleta.css`.

| Variable | Para qué sirve | Base del equipo | Día | Noche |
|---|---|---|---|---|
| `--dz-fondo` | Fondo de la pantalla | `#F8F7F2` | `#F8F7F2` | `#0F2030` |
| `--dz-superficie` | Tarjetas, campo para escribir y menú | `#FFFFFF` | `#FFFFFF` | `#1A3147` |
| `--dz-texto` | Texto principal | `#14283A` | `#14283A` | `#F8F7F2` |
| `--dz-texto-secundario` | Texto de apoyo y metadatos | `#4A5A68` | `#4C4C4C` | `#B4BFCA` |
| `--dz-borde` | Borde del paso del plan | `#D0D5DA` | `#D9D5C7` | `#2F4A63` |
| `--dz-borde-fuerte` | Borde de campos (3 a 1 o más) | `#7C8894` | `#857F70` | `#7F95AB` |
| `--dz-linea` | Separadores | `#E3E6EA` | `#E9E6DB` | `#223A52` |
| `--dz-foco` | Contorno de foco | `#14283A` | `#14283A` | `#F8F7F2` |
| `--dz-accion` | Botones y enlaces | `#3366CC` | `#0943B5` | `#83A0DA` |
| `--dz-accion-presionado` | Botón presionado | `#284FA0` | `#07348D` | `#B5C7E9` |
| `--dz-sobre-accion` | Texto sobre el botón principal | `#FFFFFF` | `#FFFFFF` | `#0F2030` |
| `--dz-accion-suave` | Número del paso, fondos de acción | `#E4ECFA` | `#E5ECF8` | `#1A3352` |
| `--dz-gris` | Tarjeta de enredo, borrador | `#EEF0F2` | `#EFEDE4` | `#223B54` |
| `--dz-gris-2` | Botón apagado, fondo de la pista | `#DDE1E6` | `#DEDACB` | `#2F4A63` |
| `--dz-peligro` | Lo urgente: borde, título y botón | `#B3261E` | `#A80521` | `#FF8A9B` |
| `--dz-peligro-fondo` | Fondo de la tarjeta urgente | `#FDECEA` | `#FBE9EC` | `#3B1620` |
| `--dz-sobre-peligro` | Texto sobre el botón de peligro | `#FFFFFF` | `#FFFFFF` | `#2A0008` |
| `--dz-peligro-presionado` | Botón de peligro presionado | `#8C1D17` | `#7E0419` | `#FFB3BE` |
| `--dz-advertencia-texto` | Advertencia (sin componente todavía) | `#6B4E00` | `#6B5100` | `#FECC2F` |
| `--dz-advertencia-fondo` | Fondo de advertencia | `#FFF3CD` | `#FFFAE8` | `#3A2E08` |
| `--dz-confirmado` | Aviso de que algo quedó hecho | `#1E6B3A` | `#0F6B4F` | `#5FD0A8` |
| `--dz-confirmado-fondo` | Fondo de ese aviso | `#E6F4EA` | `#E4F3EE` | `#123A30` |
| `--dz-sin-confirmar` | «No hemos podido confirmarlo» (sin componente todavía) | `#4A5A68` | `#4C4C4C` | `#B4BFCA` |
| `--dz-sin-confirmar-fondo` | Fondo de ese estado | `#EEF0F2` | `#EFEDE4` | `#223B54` |
| `--dz-persona-fondo` | Mensaje y nota de voz de la persona | (no existe) | `#E5ECF8` | `#1F3D5E` |
| `--dz-desi-mensaje` | Mensaje y pista de audio de Desi | (no existe) | `#FEE697` | `#4A3F12` |
| `--dz-desi-fondo` | El disco de Desi, detrás del logo: blanco de día, marfil de noche | (no existe) | `#FFFFFF` | `#F8F7F2` |
| `--dz-desi-borde` | Borde del disco de Desi y su halo | (no existe) | `#0943B5` | `#83A0DA` |
| `--dz-hablar-fondo` | Botón grande de hablar | (no existe) | `#FECC2F` | `#D9AE2A` |
| `--dz-hablar-borde` | Borde de ese botón | (no existe) | `#0943B5` | `#D9AE2A` |
| `--dz-hablar-texto` | Ícono de ese botón | (no existe) | `#14283A` | `#0F2030` |
| `--dz-barra-fondo` | Barra de arriba | (no existe) | `#F8F7F2` | `#0F2030` |
| `--dz-barra-texto` | Título e íconos de la barra | (no existe) | `#14283A` | `#F8F7F2` |
| `--dz-barra-accion` | «Hablar», en la barra | (no existe) | `#0943B5` | `#83A0DA` |
| `--dz-barra-linea` | Línea bajo la barra | (no existe) | `#E9E6DB` | `#223A52` |

Además, la paleta trae la **cinta tricolor** arriba de cada pantalla y del menú: `--dz-cinta` (un degradado con los tres colores del logo en proporción 2:1:1) y `--dz-cinta-alto` (`5px`). Es la única aparición de los colores de la bandera fuera del logo.

Las variables de marca de `tokens.css` (`--dz-tinta`, `--dz-marfil`, `--dz-blanco`, `--dz-amarillo`, `--dz-azul-bandera`, `--dz-rojo-bandera`, `--dz-acento`) no las usa ningún componente: son del logo.

**Lo que hay que saber del color:**

- **De dónde salen.** Cada valor de `paleta.css` dice al lado de dónde sale: del logo, de GOV.CO o derivado. Del Kit UI de GOV.CO solo dos códigos están escritos en el documento oficial (Cobalt `#0943B5` y Matterhorn `#4C4C4C`); los demás se leyeron de sus muestras de color. Lo marcado como «derivado» no es oficial. El Kit UI no trae paleta de noche: toda la noche es derivada.
- **Lo que falta afinar.** La noche está pedida por Gabriel, ya no es solo propuesta. El primer tono por ajustar es lo que dice Desi de noche, `--dz-desi-mensaje` (`#4A3F12`): se ve más oliva que amarillo.
- **Las reglas puente.** Las variables de «persona», «Desi», «hablar», «barra» y «cinta» no existen en `componentes.css`: las activan las reglas que abren `paleta.css`. Si la variable no está, el componente cae a su color de base. Ahora que la paleta está decidida, esas reglas deberían pasar a `componentes.css`.
- **El disco de Desi va en blanco de día y en marfil de noche.** La regla del logo dice que el tricolor va solo sobre marfil o blanco. De día, sobre el fondo vainilla, un disco marfil se perdería: por eso es blanco. De noche vuelve al marfil. Lo decide `--dz-desi-fondo`; nunca toma otro color.

**Día y noche: el día manda**

- **La aplicación abre siempre en día,** aunque el aparato esté en oscuro. `paleta.css` no mira la preferencia del aparato.
- **La noche se escoge** con un control al final del menú lateral y se recuerda en el navegador (ver la ficha del menú lateral).
- **Orden al abrir:** primero lo que pida el enlace (`&tema=dark` o `&tema=light`), después lo guardado, y si no hay nada, día.
- **Cómo se aplica:** con el atributo `data-theme` en `<html>`: `dark` para la noche; `light`, o nada, para el día. El día vive en `.dz-app` y la noche en `:root[data-theme="dark"] .dz-app`.
- **Ojo con `componentes.css` sola.** Esa hoja conserva una noche automática, que sigue la preferencia del aparato. En la aplicación no se activa, porque siempre se pone `data-theme` y la paleta redefine todos los colores dentro de `.dz-app`. Pero quien use `componentes.css` sin `paleta.css` en un aparato en oscuro la verá oscurecerse sola.

**Contraste** (calculado con la fórmula de WCAG sobre los valores de `paleta.css`):

| Par | Texto | Fondo | Día | Noche | Pide |
|---|---|---|---|---|---|
| Texto sobre fondo | `--dz-texto` | `--dz-fondo` | 14,04 | 15,42 | 4,5 |
| Texto secundario sobre fondo | `--dz-texto-secundario` | `--dz-fondo` | 8,01 | 8,86 | 4,5 |
| Texto sobre tarjetas | `--dz-texto` | `--dz-superficie` | 15,06 | 12,44 | 4,5 |
| Texto secundario sobre tarjetas | `--dz-texto-secundario` | `--dz-superficie` | 8,59 | 7,14 | 4,5 |
| Texto del botón principal | `--dz-sobre-accion` | `--dz-accion` | 8,46 | 6,31 | 4,5 |
| Botón secundario y enlaces | `--dz-accion` | `--dz-superficie` | 8,46 | 5,09 | 4,5 |
| Mensaje de la persona | `--dz-texto` | `--dz-persona-fondo` | 12,68 | 10,37 | 4,5 |
| Mensaje de Desi | `--dz-texto` | `--dz-desi-mensaje` | 12,18 | 9,74 | 4,5 |
| Tarjeta de enredo y borrador | `--dz-texto` | `--dz-gris` | 12,84 | 10,75 | 4,5 |
| Número del paso | `--dz-accion` | `--dz-accion-suave` | 7,13 | 4,88 | 4,5 |
| Botón de peligro | `--dz-sobre-peligro` | `--dz-peligro` | 7,75 | 8,49 | 4,5 |
| Título de la tarjeta urgente | `--dz-peligro` | `--dz-peligro-fondo` | 6,63 | 7,08 | 4,5 |
| Texto de la tarjeta urgente | `--dz-texto` | `--dz-peligro-fondo` | 12,89 | 14,81 | 4,5 |
| Aviso de hecho | `--dz-confirmado` | `--dz-confirmado-fondo` | 5,67 | 6,62 | 4,5 |
| Botón apagado | `--dz-texto-secundario` | `--dz-gris-2` | 6,13 | 4,93 | 4,5 |
| Borde del campo, sobre tarjetas | `--dz-borde-fuerte` | `--dz-superficie` | 3,99 | 4,31 | 3 |
| Borde del campo | `--dz-borde-fuerte` | `--dz-fondo` | 3,72 | 5,35 | 3 |
| Ícono del botón de hablar | `--dz-hablar-texto` | `--dz-hablar-fondo` | 9,96 | 7,91 | 3 |
| «Hablar», en la barra | `--dz-barra-accion` | `--dz-barra-fondo` | 7,89 | 6,31 | 4,5 |

El verde oficial de GOV.CO no alcanzaba 4,5 sobre su fondo claro; por eso `--dz-confirmado` es un derivado más oscuro.

### 2.2 Tipografía

| Variable | Valor | Uso |
|---|---|---|
| `--dz-fuente` | `"Nunito", system-ui, -apple-system, "Segoe UI", sans-serif` | Toda la aplicación |
| `--dz-peso-texto` | `600` | Texto corrido |
| `--dz-peso-titulo` | `800` | Títulos, botones, nombres |
| `--dz-interlinea` | `1.45` | Texto corrido |
| `--dz-texto-xs` | `14px` | Metadatos. Nada baja de aquí |
| `--dz-texto-s` | `16px` | Texto de apoyo, etiquetas, avisos |
| `--dz-texto-m` | `18px` | **El cuerpo en celular**: mensajes, tarjetas, botones |
| `--dz-texto-l` | `22px` | Títulos de pantalla |
| `--dz-texto-xl` | `28px` | Título grande |
| `--dz-texto-xxl` | `36px` | Sin uso en la aplicación |

Clases de texto: `.dz-titulo` (22 px, peso 800), `.dz-titulo--xl` (28 px), `.dz-apoyo` (16 px, color secundario) y `.dz-meta` (14 px, color secundario).

**Falta empaquetar Nunito.** La referencia no carga fuentes de fuera, así que hoy se ve la letra del sistema y los anchos cambian un poco. El logo del equipo ya usa Nunito, y el Kit UI de GOV.CO usa Nunito Sans en títulos. Tipografía sigue como «pendiente» en el sistema del equipo.

### 2.3 Espaciado, radios y sombra

| Variable | Valor | | Variable | Valor |
|---|---|---|---|---|
| `--dz-esp-1` | `4px` | | `--dz-radio-s` | `8px` |
| `--dz-esp-2` | `8px` | | `--dz-radio-m` | `12px` |
| `--dz-esp-3` | `12px` | | `--dz-radio-l` | `16px` |
| `--dz-esp-4` | `16px` | | `--dz-radio-burbuja` | `20px` |
| `--dz-esp-5` | `24px` | | `--dz-radio-cola` | `6px` |
| `--dz-esp-6` | `32px` | | `--dz-radio-pastilla` | `999px` |
| `--dz-esp-7` | `48px` | | `--dz-toque-minimo` | `48px` |

- La burbuja usa 20 px y una esquina de 6 px (`--dz-radio-cola`) que apunta a quien habla: abajo a la derecha si habla la persona, abajo a la izquierda si habla Desi. **Propuesta.**
- `--dz-sombra` es una sola sombra suave para la tarjeta de acción y el menú. `--dz-velo` es el oscurecido detrás del menú. **Propuesta.**
- Ojo: `componentes.css` escribe varias medidas en pixeles directos (rellenos de 10, 12 y 16 px) en vez de usar `--dz-esp-1` a `--dz-esp-7`. Los valores coinciden con la escala; al pasar a React conviene usar las variables.

### 2.4 Íconos

Dieciocho, de línea, en un lienzo de 24 por 24, trazo de 2 y puntas redondas: quince están en la galería y tres los suma la aplicación (`detener`, `luna` y `sol`). Toman el color del texto (`currentColor`). Clase `.dz-icono`. **Son provisionales.**

| Ícono | Dónde se usa |
|---|---|
| `menu` | Barra de arriba |
| `telefono` | Llamar, en tarjetas |
| `microfono` | Hablar; grabar un audio |
| `adjuntar` | Campo para escribir; archivo |
| `enviar` | Campo para escribir |
| `reproducir`, `pausar` | Nota de voz y pista de audio |
| `cerrar` | Volver al chat; cancelar el audio |
| `ubicacion` | Mapa; «Cómo llegar»; «Ver dónde queda» |
| `correo` | «Abrir en mi correo» |
| `copiar` | «Copiar» |
| `compartir` | Sin uso en el alcance actual (era de comunidad). Solo en la galería |
| `alerta` | Título de la tarjeta urgente |
| `hecho` | Aviso de que algo quedó hecho |
| `sale` | «Abrir el canal»: enlace que sale de la aplicación. Solo en la galería |
| `detener` | Terminar de hablar, en la pantalla de voz. Solo en la aplicación |
| `luna`, `sol` | El cambio de modo, en el menú lateral. Solo en la aplicación |

En la referencia van como un bloque de símbolos SVG al inicio del documento y se usan así:

```html
<svg class="dz-icono" aria-hidden="true"><use href="#dz-i-menu"/></svg>
```

Un ícono solo nunca comunica: o acompaña un texto, o el botón lleva su nombre en `aria-label`.

### 2.5 Movimiento (propuesta)

| Variable | Valor | Para qué |
|---|---|---|
| `--dz-mov-rapido` | `120ms` | Presionar |
| `--dz-mov` | `240ms` | Entra un mensaje |
| `--dz-mov-lento` | `480ms` | Entra una tarjeta; se traza el visto bueno |
| `--dz-curva` | `cubic-bezier(.2, .8, .2, 1)` | La curva de casi todo |
| `--dz-curva-rebote` | `cubic-bezier(.34, 1.56, .64, 1)` | Solo la entrada de la tarjeta |

| Movimiento | Cómo se activa | Qué hace | Animación |
|---|---|---|---|
| Entra un mensaje | Clase `.dz-entra` en lo que acaba de llegar | Sube 10 px y aparece, en 240 ms | `dz-entra` |
| Entra una tarjeta | `.dz-tarjeta` con `.dz-entra` | Rebote corto en 480 ms; los pasos y las opciones aparecen uno por uno (70 ms entre cada uno, con `--i` como índice) | `dz-entra-tarjeta` |
| Botón presionado | `:active` o `.es-presionado` | Se encoge a 97 % en 120 ms | transición |
| Desi está respondiendo | `.dz-escribiendo` | Tres puntos suben y bajan | `dz-punto` |
| Desi respira | `.dz-desi--l` | El símbolo crece 4 % y vuelve, cada 4,8 s | `dz-respira` |
| Desi escucha | `.dz-desi--escucha` | Un halo que late cada 1,8 s | `dz-halo` |
| Suena la pista | `.es-sonando` en `.dz-audio` | El avance corre lo que dura el audio (`--dur`) | `dz-avanza` |
| Queda hecho | `.dz-hecho` con `.dz-entra` | El visto bueno se traza | `dz-traza` |
| Cargando | `.es-cargando` en `.dz-boton` | Un aro que gira | `dz-gira` |
| Grabando | `.dz-escribir__grabando` | Un punto que late | `dz-late` |

**Reducir movimiento.** Con `prefers-reduced-motion: reduce` no corre ninguna animación ni transición: todo aparece en su estado final. Es obligatorio conservarlo.

**Fuera de las pantallas.** `.dz-avance` («el enredo se va soltando») es una idea sin aprobar: está en la hoja y en la galería, no en la aplicación. No hay que construirla.

---

## 3. Accesibilidad

El público incluye personas lejanas a la tecnología y personas que llegan angustiadas. Esto no es opcional.

| Tema | Regla | Cómo está en la referencia |
|---|---|---|
| Tamaño de toque | Todo lo que se toca mide 48 px o más de alto | `--dz-toque-minimo`. El paso del plan mide 56 px; el botón de hablar, 88 px |
| Tamaño de texto | 18 px en el cuerpo; nunca menos de 14 px | `--dz-texto-m` y `--dz-texto-xs` |
| Foco | Contorno de 3 px, separado 2 px, siempre visible con teclado | `--dz-foco-contorno` y `--dz-foco-separacion`, con `:focus-visible` |
| Contraste | 4,5 a 1 en texto normal; 3 a 1 en texto grande, íconos y bordes de campos | Tabla de 2.1 |
| Color | Ningún estado depende solo del color: lleva ícono y texto | Urgente: ícono de alerta y título. Hecho: visto bueno y texto |
| Lector de pantalla | Lo que llega a la conversación se anuncia | El hilo es `role="log"` con `aria-live="polite"` |
| | Los botones de solo ícono tienen nombre | `aria-label` en español: «Abrir el menú», «Grabar un audio», «Volver al chat» |
| | Las tarjetas se anuncian con su título | `<section aria-label="…">` con un `<h3>` adentro |
| | Estados en curso | «Desi está respondiendo» y «Grabando» son `role="status"` |
| | Lo decorativo se calla | Íconos, onda y pista con `aria-hidden="true"`; el texto para el lector va en `.dz-oculto` |
| Teclado | Todo se alcanza con Tab y se activa con Enter o espacio | Son `button`, `a`, `textarea` reales. Enter envía el mensaje |
| Movimiento | Se respeta «reducir movimiento» | 2.5 |
| Voz | Lo que Desi dice en audio queda también escrito | La pista siempre va con su texto |

**Lo que la referencia no resuelve todavía** y hay que resolver al construir: el orden del foco al abrir y cerrar el menú lateral (debe quedar atrapado en el menú y volver al botón de las tres rayas), y que el foco pase a la tarjeta nueva cuando Desi responde con una acción.

---

## 4. Componentes

Cada componente trae lo mismo, en el mismo orden. Los nombres y propiedades para React son **sugerencia**: lo que importa es que el resultado se vea y se comporte como la referencia.

Clases de estado que comparten varios componentes: `es-presionado`, `es-foco`, `es-apagado`, `es-cargando`, `es-elegida`, `es-sonando`, `es-actual`. Existen para mostrar el estado en la galería; en React los estados reales (`:hover`, `:active`, `:focus-visible`, `:disabled`) ya hacen lo mismo.

### 4.1 Átomos

Los cuatro primeros átomos son los fundamentos de la sección 2 (color, tipografía, espaciado e íconos). Estos son los otros siete.

#### Botón

- **Para qué sirve.** La acción dentro de una tarjeta, «Enredo nuevo» en el menú y las dos respuestas de «¿te sirvió?».
- **Anatomía.** Texto de 18 px y, si ayuda, un ícono a la izquierda. 48 px de alto mínimo.
- **Variantes.** Principal (`.dz-boton`), secundario (`.dz-boton--secundario`), de peligro (`.dz-boton--peligro`). Modificadores: a todo el ancho (`.dz-boton--bloque`) y de pastilla (`.dz-boton--pastilla`).
- **Estados.** En reposo, presionado, con foco, apagado y cargando (`aria-busy="true"`).
- **Marcado.**

```html
<button type="button" class="dz-boton">Sí, llamar</button>
<button type="button" class="dz-boton dz-boton--secundario">Ahora no</button>
<button type="button" class="dz-boton dz-boton--peligro">
  <svg class="dz-icono" aria-hidden="true"><use href="#dz-i-telefono"/></svg>Llamar al 123
</button>
```

- **React (sugerido).** `<Boton variante="principal | secundario | peligro" icono? bloque? pastilla? cargando? disabled? onClick>`.
- **Reglas.** El de peligro solo va en la tarjeta urgente. En una tarjeta van máximo dos: el principal primero.
- **Accesibilidad.** Siempre `<button>` o `<a>`; nunca un `<div>` con clic.

#### Botón de ícono

- **Para qué sirve.** Acciones sin texto: menú, adjuntar, audio, enviar, reproducir, hablar y volver al chat.
- **Anatomía.** Un ícono dentro de un círculo de 48 px.
- **Variantes.** Plano (`.dz-boton-icono`), lleno (`.dz-boton-icono--lleno`), de contorno (`.dz-boton-icono--contorno`), de tinta (`.dz-boton-icono--tinta`) y grande, de 88 px (`.dz-boton-icono--grande`).
- **Estados.** En reposo, presionado, con foco y apagado.
- **Marcado.**

```html
<button type="button" class="dz-boton-icono" aria-label="Abrir el menú">
  <svg class="dz-icono" aria-hidden="true"><use href="#dz-i-menu"/></svg>
</button>
<button type="button" class="dz-boton-icono dz-boton-icono--grande dz-boton-icono--contorno" aria-label="Hablar">
  <svg class="dz-icono" aria-hidden="true"><use href="#dz-i-microfono"/></svg>
</button>
```

- **React (sugerido).** `<BotonDeIcono icono nombre variante="plano | lleno | contorno | tinta" grande? disabled? onClick>`; `nombre` es obligatorio y va a `aria-label`.
- **Reglas.** El grande de contorno es solo el botón de hablar. El de tinta es solo «volver al chat».

#### Opción de respuesta

- **Para qué sirve.** Las respuestas posibles de una pregunta de Desi.
- **Anatomía.** Botón de contorno a todo el ancho de la tarjeta.
- **Estados.** En reposo, presionada, elegida (`es-elegida`, **propuesta**) y apagada.
- **Marcado.** `<button type="button" class="dz-opcion" style="--i:0">Menos de 90 días</button>`
- **React (sugerido).** `<Opcion elegida? disabled? onClick>`.
- **Reglas.** Máximo cinco por pregunta. La persona también puede responder escribiendo o hablando: las opciones nunca son la única salida.

#### Campo de texto

- **Para qué sirve.** Es la base del campo para escribir. Solo no aparece en ninguna pantalla hoy.
- **Estados.** Vacío, con foco y apagado.
- **Marcado.** `<input class="dz-campo" type="text" placeholder="Escribe tu cédula" aria-label="Escribe tu cédula">`
- **React (sugerido).** `<CampoTexto nombre disabled? value onChange>`.
- **Reglas.** El borde usa `--dz-borde-fuerte` para que se vea: 3 a 1 contra el fondo.

#### Etiqueta de acción

- **Para qué sirve.** Dice qué pasa al tocar un paso del plan: «Ver», «Llamar» o «Abrir».
- **Marcado.** `<span class="dz-etiqueta">Llamar</span>`
- **React (sugerido).** Parte de `<PasoDelPlan>`; no hace falta un componente propio.
- **Reglas.** No se toca sola: el paso entero es el botón. Por eso mide menos de 48 px sin romper la regla.

#### Texto: título, apoyo y metadatos

- **Para qué sirve.** `.dz-titulo` para el título de una pantalla («Cuéntame tu enredo», «Te escucho»); `.dz-apoyo` para lo que siempre debe estar a la vista («Si estás en peligro ahora, llama al 123.», «Toca para hablar», el texto que cierra el plan); `.dz-meta` para el estado y la fecha de un enredo.
- **React (sugerido).** `<Titulo grande?>`, `<TextoDeApoyo>`, `<Meta>`.

#### Desi

- **Para qué sirve.** Es la presencia de Desi. **Desi es el símbolo del equipo, tal cual**: no hay mascota ni avatar (decisión del 13 de diciembre).
- **Anatomía.** Un disco con el símbolo adentro, sin modificarlo. El disco es blanco de día y marfil de noche.
- **Variantes.** `.dz-desi--s` (32 px, junto a «Desi está respondiendo»), `.dz-desi--m` (74 px) y `.dz-desi--l` (160 px, en la conversación vacía y al hablar).
- **Estados.** En reposo (el grande respira, **propuesta**) y escuchando (`.dz-desi--escucha`: un halo que late).
- **Marcado.**

```html
<span class="dz-desi dz-desi--l dz-desi--escucha" role="img" aria-label="Desi">
  <svg viewBox="-10 -9 68 66" aria-hidden="true" fill="none"><!-- los tres trazos del símbolo del equipo --></svg>
</span>
```

- **React (sugerido).** `<Desi tamano="s | m | l" escucha?>`.
- **Reglas.** El símbolo no se recolorea ni se estira, y su disco va solo en blanco o en marfil (regla del logo del equipo): blanco de día, marfil de noche. Ver 2.1.

Dos utilidades más: `.dz-separador` (una línea entre bloques del menú) y `.dz-oculto` (texto solo para el lector de pantalla). Y `.dz-app`, la clase que va en el contenedor de la aplicación y fija letra, color y fondo.

### 4.2 Moléculas

#### Mensaje de la persona y mensaje de Desi

- **Para qué sirve.** Lo que va y lo que viene en la conversación.
- **Anatomía.** Texto dentro de una burbuja que ocupa hasta el 86 % del ancho.
- **Variantes.** `.dz-mensaje--persona` (a la derecha) y `.dz-mensaje--desi` (a la izquierda).
- **Estados.** Uno. Al llegar lleva `.dz-entra`.
- **Marcado.**

```html
<p class="dz-mensaje dz-mensaje--persona">Son las dos de la mañana y el vecino de arriba tiene la música a todo volumen otra vez. Ya le toqué y se ríe</p>
<p class="dz-mensaje dz-mensaje--desi">Tranqui, esto tiene salida.</p>
```

- **React (sugerido).** `<Mensaje de="persona | desi">`.
- **Reglas.** Los de Desi son cortos y de a una idea; si la respuesta trae varios párrafos, cada uno es una burbuja. Una sola pregunta por turno.

#### Nota de voz y pista de audio de Desi

- **Para qué sirve.** La voz es la misma conversación: el audio de la persona va, la respuesta de Desi vuelve como una pista que se puede pausar y repetir.
- **Anatomía.** Botón de reproducir, la onda (nota de voz) o la pista con su avance (Desi), y el tiempo.
- **Variantes.** `.dz-audio--persona`, `.dz-audio--desi` y `.dz-audio--ancho` (a todo el ancho, en la pantalla de voz).
- **Estados.** Quieta y sonando (`es-sonando`: el ícono pasa a pausar y el avance corre).
- **Marcado.**

```html
<div class="dz-audio dz-audio--persona">
  <button type="button" class="dz-boton-icono dz-boton-icono--lleno" aria-label="Oír tu nota de voz">…</button>
  <span class="dz-audio__onda" aria-hidden="true"><i style="--h:30%"></i><i style="--h:55%"></i><!-- 18 barras --></span>
  <span class="dz-audio__tiempo">0:34</span>
</div>
<div class="dz-audio dz-audio--desi">
  <button type="button" class="dz-boton-icono dz-boton-icono--lleno" aria-label="Oír la respuesta de Desi">…</button>
  <span class="dz-audio__pista" aria-hidden="true"><span class="dz-audio__avance"></span></span>
  <span class="dz-audio__tiempo">0:18</span>
</div>
```

- **React (sugerido).** `<NotaDeVoz duracion fuente? sonando onAlternar>` y `<PistaDeAudio duracion avance sonando onAlternar ancho?>`.
- **Reglas.** Lo que Desi dice en audio queda siempre también escrito, en un mensaje debajo de la pista.

#### Archivo

- **Para qué sirve.** El documento, la foto o el video que adjunta la persona.
- **Marcado.**

```html
<div class="dz-archivo">
  <svg class="dz-icono" aria-hidden="true"><use href="#dz-i-adjuntar"/></svg>
  <span><span class="dz-archivo__nombre">Factura del agua.pdf</span><span class="dz-meta">Documento</span></span>
</div>
```

- **React (sugerido).** `<Archivo nombre tipo>`.
- **Reglas.** En el recorrido de la historia 4 no aparece; el botón de adjuntar sí está en el campo para escribir.

#### Aviso de que algo quedó hecho

- **Para qué sirve.** Confirma lo que ya pasó: «Listo. Este enredo quedó a tu nombre», «Llamaste al cuadrante». No pide nada.
- **Anatomía.** Visto bueno y texto, sobre verde.
- **Marcado.**

```html
<p class="dz-hecho"><svg class="dz-icono" aria-hidden="true"><use href="#dz-i-hecho"/></svg><span>Listo. Este enredo quedó a tu nombre</span></p>
```

- **React (sugerido).** `<AvisoDeHecho>`.
- **Reglas.** Solo afirma lo que la aplicación sabe que pasó. «Llamaste al cuadrante» quiere decir que la persona confirmó y se abrió el marcador, no que alguien contestó.

#### Desi está respondiendo (propuesta)

- **Para qué sirve.** Llena la espera entre el mensaje de la persona y la respuesta.
- **Marcado.**

```html
<div class="dz-escribiendo" role="status">
  <span class="dz-desi dz-desi--s" role="img" aria-label="Desi">…</span>
  <span class="dz-oculto">Desi está respondiendo</span>
  <span class="dz-escribiendo__puntos" aria-hidden="true"><i></i><i></i><i></i></span>
</div>
```

- **React (sugerido).** `<DesiEstaRespondiendo>`.

#### Paso del plan

- **Para qué sirve.** Un paso de la tarjeta con pasos.
- **Anatomía.** Número, qué hacer y, si tiene acción, la etiqueta. 56 px de alto mínimo.
- **Variantes.** Con acción: es un `<button>` entero. Sin acción: es un `<div>` (por ejemplo «Tener la lista de lo que debes y a quién»).
- **Estados.** En reposo, presionado y con foco.
- **Marcado.**

```html
<button type="button" class="dz-paso" style="--i:0">
  <span class="dz-paso__n">1</span><span class="dz-paso__texto">Ahora: llamar a la Policía</span><span class="dz-etiqueta">Llamar</span>
</button>
```

- **React (sugerido).** `<PasoDelPlan numero texto accion? ("Ver" | "Llamar" | "Abrir") onClick?>`.
- **Reglas.** Máximo tres por plan. El texto dice **cuándo** («Ahora», «Si se repite») y **qué**. «Llamar» abre la tarjeta de confirmar; «Ver» y «Abrir» responden dentro de la conversación con otra tarjeta.

#### Mapa con la sede

- **Para qué sirve.** Muestra dónde queda la sede que le toca a la persona.
- **Marcado.** `<div class="dz-mapa" role="img" aria-label="Mapa con la sede">…</div>`
- **React (sugerido).** `<MapaConLaSede sede>`.
- **Reglas.** El fondo rayado es el lugar del mapa real, que **no está construido**. La sede es la competente, no la más cercana.

#### Tarjeta de enredo

- **Para qué sirve.** Un enredo de la persona en el menú lateral. Al tocarla se abre su conversación.
- **Anatomía.** Nombre, y en una línea en qué va y cuándo («Enrutado · hoy», «Con plan · 3 dic»).
- **Estados.** En reposo, presionada y la que está abierta (`es-actual`).
- **Marcado.**

```html
<a class="dz-enredo es-actual" href="#"><span class="dz-enredo__nombre">Ruido del vecino</span><span class="dz-meta">Enrutado · hoy</span></a>
```

- **React (sugerido).** `<TarjetaDeEnredo nombre estado fecha actual? onClick>`.
- **Reglas.** El estado es uno de cuatro: reportado, aclarado, con plan, enrutado. Sin cédulas ni identificadores.

#### «¿Te sirvió?»

- **Para qué sirve.** Una línea debajo de cada respuesta de Desi para saber si sirvió. Es la novena burbuja.
- **Marcado.**

```html
<div class="dz-sirvio" role="group" aria-label="¿Te sirvió?">
  <span>¿Te sirvió?</span>
  <button type="button" class="dz-boton dz-boton--secundario dz-boton--pastilla">Sí</button>
  <button type="button" class="dz-boton dz-boton--secundario dz-boton--pastilla">No</button>
</div>
```

- **React (sugerido).** `<TeSirvio onResponder>`.
- **Reglas.** No va debajo de la tarjeta urgente. Con «No», Desi pregunta qué pasó con una tarjeta de opciones (cinco respuestas). Hoy no hay a dónde mandar esa respuesta: ver 7.3.

#### Campo para escribir

- **Para qué sirve.** Abajo, fijo, en la conversación: adjuntar, texto y audio.
- **Anatomía.** Botón de adjuntar, área de texto que crece hasta 160 px, y un botón lleno que es micrófono cuando no hay texto y enviar cuando lo hay.
- **Estados.** En reposo; escribiendo; grabando; y apagado, antes de aceptar el aviso de datos. **Solo el primero está en los wireframes; los otros tres son propuesta.**
- **Marcado.**

```html
<form class="dz-escribir">
  <button type="button" class="dz-boton-icono" aria-label="Adjuntar un archivo">…</button>
  <textarea class="dz-escribir__texto" rows="1" placeholder="Escribe aquí" aria-label="Escribe tu enredo"></textarea>
  <button type="button" class="dz-boton-icono dz-boton-icono--lleno" aria-label="Grabar un audio">…</button>
</form>
<!-- grabando: el área de texto se reemplaza por -->
<div class="dz-escribir__grabando" role="status">Grabando · 0:07</div>
```

- **React (sugerido).** `<CampoParaEscribir estado="reposo | escribiendo | grabando | apagado" onEnviar onAdjuntar onGrabar>`.
- **Reglas.** Enter envía; con Mayús y Enter, salto de línea. En «grabando», el botón de la izquierda cancela y el de la derecha envía.

### 4.3 Organismos

#### Barra de arriba

- **Para qué sirve.** Está en las tres pantallas. Las tres rayas siempre abren el menú lateral.
- **Variantes.** En la conversación: menú, título «Desi» y la acción para pasar a hablar. Hablando con Desi: `.dz-barra--limpia`, solo el menú, sin fondo ni línea.
- **Marcado.**

```html
<header class="dz-barra">
  <button type="button" class="dz-boton-icono" aria-label="Abrir el menú">…</button>
  <span class="dz-barra__titulo">Desi</span>
  <button type="button" class="dz-barra__accion"><svg class="dz-icono" aria-hidden="true"><use href="#dz-i-microfono"/></svg>Hablar</button>
</header>
```

- **React (sugerido).** `<BarraDeArriba titulo? limpia? onMenu onHablar?>`.
- **Por confirmar.** Los wireframes dicen «Llamar» con un teléfono. La referencia dice «Hablar» con un micrófono, porque «Llamar» ya significa, en las tarjetas, hacer una llamada real.

#### Tarjeta de acción

Es **el** componente. Es cómo responde Desi cuando hay algo que hacer.

- **Anatomía.** Título, texto y hasta dos botones. Según la variante lleva además el mapa, los pasos, las opciones o el borrador.
- **Piezas.** `.dz-tarjeta__titulo`, `.dz-tarjeta__texto`, `.dz-tarjeta__borrador`, `.dz-tarjeta__pasos`, `.dz-tarjeta__opciones` y `.dz-tarjeta__acciones`.
- **Variantes.** Base (`.dz-tarjeta`), de peligro (`.dz-tarjeta--peligro`), con mapa (lleva un `.dz-mapa` arriba), con pasos y con opciones.
- **Estados.** Al llegar lleva `.dz-entra`.
- **Marcado.** La base y la de pasos:

```html
<section class="dz-tarjeta" aria-label="Vas a llamar al cuadrante de tu barrio">
  <h3 class="dz-tarjeta__titulo"><span>Vas a llamar al cuadrante de tu barrio</span></h3>
  <p class="dz-tarjeta__texto">Es un reporte, no una emergencia. La llamada sale desde tu celular.</p>
  <div class="dz-tarjeta__acciones">
    <button type="button" class="dz-boton">Sí, llamar</button>
    <button type="button" class="dz-boton dz-boton--secundario">Ahora no</button>
  </div>
</section>

<section class="dz-tarjeta" aria-label="Tu plan · le toca a la Inspección de Policía">
  <h3 class="dz-tarjeta__titulo"><span>Tu plan · le toca a la Inspección de Policía</span></h3>
  <p class="dz-tarjeta__texto">Ruido que afecta la convivencia. Ley 1801 de 2016, art. 33.</p>
  <div class="dz-tarjeta__pasos"><!-- hasta tres .dz-paso --></div>
  <p class="dz-apoyo">Desenredo te orienta. No es asesoría jurídica ni radica por ti.</p>
</section>
```

- **React (sugerido).** Un solo componente con huecos: `<TarjetaDeAccion variante="base | peligro" titulo texto? mapa? pasos? opciones? borrador? acciones? apoyo?>`. O cinco componentes que comparten la base (`TarjetaPlan`, `TarjetaSede`, `TarjetaPregunta`, `TarjetaUrgente`, `TarjetaConfirmar`). Las dos formas sirven.

**Las nueve burbujas y el aviso de datos:**

| Burbuja | Sale de | Botones | Reglas propias |
|---|---|---|---|
| Aviso de datos | Base | «Acepto y empiezo» · «Leer el aviso» | Va en la conversación vacía. Hasta aceptar, el campo está apagado |
| 1 · Urgente | De peligro | «Llamar al 123» | Un solo botón. Va antes que todo. No pide datos. Sin «¿te sirvió?» |
| 2 · Pregunta con opciones | Con opciones | Las respuestas, hasta cinco | Una pregunta por turno. También se puede responder escribiendo |
| 3 · Plan | Con pasos | Uno por paso: «Ver», «Llamar» o «Abrir» | Hasta tres pasos. Cierra con el texto de apoyo |
| 4 · Dónde queda | Con mapa | «Cómo llegar» · «Llamar» | La sede competente, su horario y qué llevar |
| 5 · Canal en línea | Base | «Abrir el canal» | Abre el canal oficial. No se confirma |
| 6 · Petición lista | Base, con borrador | «Abrir en mi correo» · «Copiar» | La envía la persona. «Abrir en mi correo» pasa por confirmar |
| 7 · Confirmar | Base | «Sí, …» · «Ahora no» | Antes de llamar o enviar. En voz lleva un solo botón |
| 8 · Sin certeza | Base | «Ver dónde queda» | Desi no adivina: remite a una persona |
| 9 · «¿Te sirvió?» | Una línea (molécula) | «Sí» · «No» | Debajo de cada respuesta, menos la urgente |

«Invitar o sumarse» era la décima; salió con la comunidad, que quedó aplazada. «Fuera de alcance» no es tarjeta: es un mensaje de Desi.

- **Reglas.** Máximo dos botones. El rojo solo en la de peligro. El título de la urgente lleva el ícono de alerta: nunca depende solo del color.
- **Accesibilidad.** `<section>` con `aria-label` igual al título, y el título en un `<h3>`.

#### Menú lateral

- **Para qué sirve.** Se abre desde cualquier pantalla. Trae los enredos de la persona, que son conversaciones.
- **Anatomía.** «Desenredo», el botón «Enredo nuevo», el rótulo «Mis enredos» (`.dz-menu__rotulo`), las tarjetas de enredo y, al final, el cambio de modo.
- **Cambio de modo.** Un control discreto, pegado al final del menú, de 48 px de alto, con ícono y texto. Dice a cuál modo se va: «Modo noche», con una luna, cuando está en día; «Modo día», con un sol, cuando está en noche. Lo escogido se recuerda en el navegador. Usa `.dz-enlace-menu` y un estilo propio de la aplicación que está en `app.css`.
- **Estados.** Cerrado y abierto. Abierto va encima de la pantalla dentro de una `.dz-capa`, con el resto oscurecido (`.dz-capa__velo`, que es un botón: tocarlo cierra).
- **Marcado.**

```html
<div class="dz-capa">
  <nav class="dz-menu" aria-label="Menú">
    <p class="dz-titulo">Desenredo</p>
    <button type="button" class="dz-boton dz-boton--bloque">Enredo nuevo</button>
    <hr class="dz-separador">
    <p class="dz-menu__rotulo">Mis enredos</p>
    <a class="dz-enredo" href="#">…</a>
    <button type="button" class="dz-enlace-menu ap-cambio-de-tema"><svg class="dz-icono" aria-hidden="true"><use href="#dz-i-luna"/></svg>Modo noche</button>
  </nav>
  <button type="button" class="dz-capa__velo" aria-label="Cerrar el menú"></button>
</div>
```

- **React (sugerido).** `<MenuLateral abierto enredos actual modo onCerrar onNuevo onAbrirEnredo onCambiarModo>` y, adentro, `<CambioDeTema modo="dia | noche" onCambiar>`.
- **Reglas.** Sin «Enredo de comunidad» y sin «Ayuda» (decisión del 13 de diciembre). La clase `.dz-enlace-menu` la usa hoy solo el cambio de modo.
- **Falta.** La animación de entrada y el manejo del foco (ver sección 3).

#### Conversación vacía

- **Para qué sirve.** Lo primero que ve la persona, antes del primer mensaje.
- **Marcado.**

```html
<div class="dz-vacio">
  <span class="dz-desi dz-desi--l" role="img" aria-label="Desi">…</span>
  <h2 class="dz-titulo">Cuéntame tu enredo</h2>
</div>
```

- **React (sugerido).** `<ConversacionVacia>`.

#### Panel de voz

- **Para qué sirve.** La pantalla «hablar con Desi»: la misma conversación, en audio. Es la que le sirve a quien no lee o no escribe con facilidad.
- **Anatomía.** Desi en grande con su halo, un título («Te escucho», «Te respondo»), la pista de audio, el texto de apoyo («Toca para hablar») y dos controles: el botón grande de hablar y, a la derecha, volver al chat.
- **Estados.** Escuchando, grabando y respondiendo.
- **Marcado.**

```html
<section class="dz-voz" aria-label="Hablar con Desi">
  <div class="dz-voz__centro">
    <span class="dz-desi dz-desi--l dz-desi--escucha" role="img" aria-label="Desi">…</span>
    <h2 class="dz-titulo">Te escucho</h2>
    <div class="dz-audio dz-audio--desi dz-audio--ancho">…</div>
  </div>
  <p class="dz-apoyo">Toca para hablar</p>
  <div class="dz-voz__controles">
    <button type="button" class="dz-boton-icono dz-boton-icono--grande dz-boton-icono--contorno" aria-label="Hablar">…</button>
    <button type="button" class="dz-boton-icono dz-boton-icono--tinta" aria-label="Volver al chat">…</button>
  </div>
</section>
```

- **React (sugerido).** `<PanelVoz estado="escuchando | grabando | respondiendo" onHablar onVolver>`.
- **Reglas.** Tres controles y nada más: el menú, hablar y volver. Lo que se diga queda escrito en la conversación. Para confirmar una acción aparece un solo botón.

### 4.4 Estructura

| Clase | Qué es | En React (sugerido) |
|---|---|---|
| `.dz-pantalla` | El contenedor de una pantalla: columna a toda la altura | `<Pantalla>` |
| `.dz-hilo` | La conversación: la única zona que se desplaza | `<Hilo>` con `role="log"` y `aria-live="polite"` |
| `.dz-capa` y `.dz-capa__velo` | Lo que va encima de la pantalla (el menú) y su oscurecido | `<Capa>` |
| `.dz-pagina-texto` | Página de solo texto. **Sin uso**: era de la ayuda, que salió | No construir |

---

## 5. Pantallas y estados

Tres pantallas. En celular ocupan toda la pantalla; el ancho de diseño es 390 px.

| Pantalla | Qué queda fijo | Qué se desplaza |
|---|---|---|
| La conversación | Arriba, la barra. Abajo, el campo para escribir | El hilo |
| Hablar con Desi | La barra limpia arriba; abajo, «Toca para hablar» y los dos controles | El centro, cuando la conversación crece |
| Menú lateral | Es una capa sobre cualquiera de las dos; ocupa hasta el 84 % del ancho (máximo 320 px). Al final lleva el cambio de modo | El menú, si hay muchos enredos |

La aplicación abre siempre en día; la noche se escoge en el menú lateral (ver 2.1).

Los trece estados del recorrido de la historia 4 (la música a las dos de la mañana). Están en [`referencia/pantallas.html`](referencia/pantallas.html).

| # | Estado | Pantalla | Qué pasa | Componentes |
|---|---|---|---|---|
| 1 | Inicio | Conversación | Desi saluda con el aviso de datos. El campo está apagado. El 123 ya se ve | Barra, conversación vacía, tarjeta base (aviso), texto de apoyo, campo apagado |
| 2 | Leer el aviso | Conversación | El aviso se muestra en el hilo y se repite el botón de aceptar | Mensajes de Desi, tarjeta base |
| 3 | Lista para empezar | Conversación | Aceptó: el campo se activa | Conversación vacía, campo en reposo |
| 4 | Cuenta su enredo | Conversación | Su mensaje, la respuesta que baja el tono y una pregunta («¿En qué localidad vives?») | Mensaje de la persona, Desi está respondiendo, mensajes de Desi |
| 5 | El plan | Conversación | A quién le toca, de dónde sale y los pasos | Tarjeta con pasos, «¿te sirvió?» |
| 6 | Desi pide la cédula | Conversación | La pide conversando, después del plan | Mensaje de Desi, mensaje de la persona, aviso de hecho |
| 7 | Confirmar antes de llamar | Conversación | Tocó «Llamar» en el paso 1 | Tarjeta base (confirmar), aviso de hecho |
| 8 | Dónde queda | Conversación | Tocó «Ver» en el paso 2 | Tarjeta con mapa |
| 9 | Vuelve a la conversación | Conversación | Días después, cuenta qué pasó y Desi sigue con el contexto | Aviso de hecho, mensaje de la persona, tarjeta base |
| 10 | Hablar: escuchando | Hablar con Desi | Desi espera el audio | Barra limpia, panel de voz |
| 11 | Hablar: Desi responde | Hablar con Desi | Nota de voz, pista con su texto y el plan debajo | Nota de voz, pista de Desi, mensaje de Desi, tarjeta con pasos |
| 12 | Confirmar, hablando | Hablar con Desi | Lo mismo que el 7, con un solo botón | Panel de voz, botón |
| 13 | Menú lateral | Capa | Enredo nuevo, mis enredos y, al final, el cambio de modo | Menú lateral, tarjetas de enredo, cambio de modo |

**Por confirmar** en este recorrido: que «Leer el aviso» se muestre dentro de la conversación (estado 2) y no en una pantalla aparte. Se decidió así porque ya no hay pantalla de ayuda. El texto del aviso sale del documento de autorización del equipo ([`../docs/autorizacion-datos-personales.md`](../docs/autorizacion-datos-personales.md)); ninguna frase legal se escribe desde el front.

---

## 6. El flujo como máquina de estados

Es una forma de describir el flujo, no una orden de implementarlo así. Sirve para que nadie tenga que deducirlo de las pantallas.

### 6.1 El enredo

Un enredo pasa por cuatro estados. Es lo que muestra la tarjeta de enredo en el menú.

```
reportado ──▶ aclarado ──▶ con plan ──▶ enrutado
(primer       (Desi ya     (hay a       (la persona dio el paso;
 mensaje)      tiene lo     quién le     la conversación sigue abierta
               que falta)   toca)        y puede volver a «con plan»)
```

### 6.2 La conversación

| Estado | Qué se ve | Evento | Pasa a |
|---|---|---|---|
| `inicio` | Aviso de datos; campo apagado | Leer el aviso | `leyendo_aviso` |
| | | Aceptar | `lista` |
| `leyendo_aviso` | El aviso en el hilo; campo apagado | Aceptar | `lista` |
| `lista` | Campo activo | Enviar texto o audio | `esperando` |
| `esperando` | Desi está respondiendo | Llega una respuesta urgente | `urgente` |
| | | Llega una pregunta | `con_pregunta` |
| | | Llega un plan | `con_plan` |
| | | Llega «sin certeza» | `sin_certeza` |
| | | No llega nada (sin conexión o error) | `sin_respuesta` |
| `urgente` | Tarjeta roja y nada más | Enviar (ya a salvo) | `esperando` |
| `con_pregunta` | Mensaje o tarjeta con opciones | Responder: tocar una opción, escribir o hablar | `esperando` |
| `con_plan` | Tarjeta con pasos y «¿te sirvió?» | Tocar un paso con «Llamar», o «Abrir en mi correo» | `confirmando` |
| | | Tocar un paso con «Ver» o «Abrir» | `con_plan` (llega otra tarjeta al hilo) |
| | | La primera vez, si no es urgente y no hay cédula | `pide_cedula` |
| | | Enviar | `esperando` |
| `pide_cedula` | Desi pregunta la cédula | Enviar la cédula | `con_plan`, con aviso de hecho |
| `confirmando` | Tarjeta de confirmar | Sí | `enrutado`: se abre el marcador o el correo, y sale el aviso de hecho |
| | | Ahora no | `con_plan` |
| `sin_certeza` | Tarjeta «sin certeza» | Ver dónde queda | `sin_certeza` (llega la tarjeta con mapa) |
| `enrutado` | Aviso de hecho; el campo sigue activo | Enviar | `esperando` |
| `sin_respuesta` | Mensaje de Desi y reintentar (**propuesta**: no está dibujado) | Reintentar | `esperando` |

Notas:

- En `urgente` no se pide la cédula y no sale «¿te sirvió?». Solo después, si la persona vuelve y quiere, Desi le ofrece dejar el enredo a su nombre.
- El evento «llega una respuesta» es donde entra el servicio de Desi (sección 7). Todo lo demás es del front.
- `sin_respuesta` no existe en los wireframes. Hace falta: el servicio puede tardar o fallar.

### 6.3 Texto y voz

Texto y voz son dos formas de la misma conversación: cambiar de una a otra no cambia el estado de arriba ni borra el hilo.

| Estado de voz | Qué se ve | Evento | Pasa a |
|---|---|---|---|
| `escuchando` | Desi con halo, «Te escucho», «Toca para hablar» | Tocar el micrófono | `grabando` |
| `grabando` | Cronómetro, «Toca para terminar» | Tocar el micrófono | `esperando` (sale la nota de voz) |
| `esperando` | Desi está pensando | Llega la respuesta | `respondiendo` |
| `respondiendo` | La pista suena; el texto queda debajo | Termina la pista, o la persona la pausa | `escuchando` |
| cualquiera | | Tocar «volver al chat» | La conversación, en el mismo estado |

En la conversación, «Hablar» (barra de arriba) pasa a `escuchando`.

### 6.4 El menú

Desde cualquier estado: las tres rayas abren el menú; el velo o una tarjeta de enredo lo cierran. «Enredo nuevo» empieza una conversación en `lista` (el aviso ya se aceptó). Tocar un enredo abre su conversación donde quedó. «Modo noche» o «Modo día» cambia el modo sin tocar la conversación.

---

## 7. Datos: de la respuesta de Desi a la pantalla

### 7.1 Qué manda el front

El contrato de entrada está en [`../brain/agente/desi/contratos/entrada.schema.json`](../brain/agente/desi/contratos/entrada.schema.json).

| Campo | Obligatorio | Qué es | De dónde lo saca el front |
|---|---|---|---|
| `texto` | Sí | El relato, de 1 a 8.000 caracteres | Lo que la persona escribió. En voz: la transcripción (no existe todavía; ver 7.4) |
| `session_id` | Sí | Identificador opaco de la conversación, sin datos personales | Lo genera el front al empezar un enredo y lo conserva mientras dure |
| `request_id` | Sí | Identificador de la petición, para no procesar dos veces | Uno nuevo por cada envío |
| `ubicacion_municipal` | No | Municipio o localidad, solo si la persona lo dijo o lo autorizó | `null`, salvo que la persona lo escriba; nunca del GPS ni de la dirección de red |
| `autorizacion_datos` | No | Si la persona aceptó el aviso | `true` solo después de «Acepto y empiezo» |

### 7.2 Qué devuelve hoy el servicio

Comprobado el 13 de diciembre arrancando el servicio en local, sin claves ([`../brain/agente/desi/servicio/README.md`](../brain/agente/desi/servicio/README.md)):

- `POST /v1/desi/procesar` devuelve `mensajes` (una lista de textos, redactados para WhatsApp), un resumen de la decisión (`version_reglas`, `regla_id`, `criticidad`, `urgencia`, `razon_codigo`, `ruta_id`, `puerta`, `remitio_persona`, `uso_plantilla` y `fallas_guardia`) y el tiempo que tardó. **No devuelve las acciones.**
- `POST /v1/desi/guion` devuelve el guion para decirle a la Policía, a partir de la dirección. `GET /salud` responde si está arriba.
- El servicio está hecho para que lo llame el gateway de WhatsApp: no sirve páginas y no responde a las consultas previas de un navegador desde otra dirección. Exporta `manejar`, la lógica sin HTTP, que según su propio comentario sirve «para otro transporte»: por ahí puede entrar la web sin tocar lo que ya hay.
- Recuerda la conversación 30 minutos, en memoria. No guarda casos, cédulas ni número de desenredo.

**Con lo que hay hoy**, el front puede pintar: los textos de `mensajes` como mensajes de Desi (un párrafo, una burbuja) y, cuando `urgencia` es `P0`, la tarjeta urgente primero. Para todo lo demás hace falta 7.3.

### 7.3 El contrato de la interfaz y qué componente pinta cada cosa

El contrato [`respuesta-ui`](../brain/agente/desi/contratos/respuesta-ui.schema.json) ya define lo que el front necesita; el servicio lo calcula por dentro y todavía no lo entrega por HTTP.

**Tipos de acción**

| Tipo de acción | Componente | Botón | Se confirma |
|---|---|---|---|
| `llamar_emergencias` | Tarjeta de peligro (urgente) | «Llamar al 123» | No: abre el marcador de una vez (por confirmar con el equipo) |
| `ir_urgencias` | Mensaje de Desi; si la urgencia es máxima, tarjeta de peligro | «Ver dónde queda», si hay sede | No |
| `contactar_proteccion` | Tarjeta con mapa (dónde queda) | «Ver dónde queda» · «Llamar al 123» | La llamada, sí |
| `reportar_en_curso` | Paso del plan con «Llamar» | Abre la tarjeta de confirmar | Sí |
| `abrir_canal_oficial` | Tarjeta base (canal en línea) | «Abrir el canal» | No |
| `orientar_sede` | Tarjeta con mapa (dónde queda) | «Cómo llegar» · «Llamar» | La llamada, sí |
| `pedir_dato` | Mensaje de Desi con la pregunta; tarjeta con opciones si las hay | Las opciones | No |
| `ofrecer_orientacion_humana` | Tarjeta base (sin certeza) | «Ver dónde queda» | No |
| `generar_borrador` | Tarjeta base con borrador (petición lista) | «Abrir en mi correo» · «Copiar» | Abrir el correo, sí |
| `consultar_estado` | Ninguno | | El producto ya no hace seguimiento: no se pinta |

**Modos de acción**

| Modo | Qué hace el front |
|---|---|
| `enlace` | Abre la dirección oficial en otra pestaña. No se confirma |
| `llamada_voluntaria` | Abre el marcador del celular con el número del catálogo, después de confirmar. El front nunca llama por su cuenta |
| `borrador_editable` | Muestra el borrador en la tarjeta; lo abre en el correo de la persona o lo copia. La envía ella |
| `instruccion` | Solo texto: no hay botón que salga de la aplicación |

**Los demás campos**

| Campo | Dónde se pinta |
|---|---|
| `texto` | Mensaje de Desi |
| `pregunta` | Mensaje de Desi (una sola por turno) |
| `urgencia` y `aviso_riesgo_primero` | Con `P0` o `aviso_riesgo_primero` en verdadero, la tarjeta urgente va antes que todo |
| `puerta` y `por_que` | Título y primera línea de la tarjeta con pasos: «Tu plan · le toca a…» |
| `base_legal` | Una línea corta en la tarjeta del plan, con la norma y el artículo |
| `que_llevar` | Texto de la tarjeta con mapa: «Lleva…». Si viene vacío, no se inventa |
| `accion_primaria.canal.etiqueta` y `disponibilidad` | Título de la tarjeta y horario |
| `fuentes` | De dónde sale la respuesta. **Sin componente propio todavía** |
| `estado_verificacion` | Con `no_verificable`, el texto «No hemos podido confirmarlo» y los colores de sin confirmar. **Sin componente todavía** |
| `atributos_servicio` (costo, si requiere abogado, si se atiende en línea) | **Sin componente todavía**: hoy iría como texto |
| `regla_id`, `razon_codigo`, `ruta_id`, `version_reglas`, `criticidad` | **No se muestran nunca**: son técnicos |

**Lo que le falta al contrato para pintar todas las pantallas**

| Hace falta | Por qué | Hoy |
|---|---|---|
| Los pasos del plan, cada uno con su «cuándo», su texto y su acción | La tarjeta con pasos es la respuesta más usada (10 de las 12 historias) | Hay una acción primaria y hasta cinco secundarias, sin orden ni «cuándo» |
| Las opciones de una pregunta | La tarjeta con opciones | `pregunta` es un texto solo |
| Varias puertas en una respuesta | Hay historias con dos puertas, cada una con su sede | Una sola `puerta` |
| El borrador de la petición | La tarjeta «petición lista» | El tipo `generar_borrador` existe, pero no trae el texto |
| A dónde mandar «¿te sirvió?» | Que la respuesta de la persona sirva para algo | No hay dónde |
| La lista de enredos de la persona, con nombre, estado y fecha | El menú lateral | El servicio no guarda nada |
| Asociar la cédula al enredo | El estado 6 | No está; el README del servicio lo tiene como pendiente |
| Un caso de «no pude responder» | El estado `sin_respuesta` | El servicio ya evita el error 500, pero el front no tiene qué pintar |

### 7.4 La voz

«Hablar con Desi» necesita dos cosas que **no existen**: pasar a texto lo que la persona dice, y decir en voz alta la respuesta. La referencia usa la voz en español del aparato para leer la respuesta y no transcribe nada: la conversación de voz es guionada. Quien construya decide dónde vive cada cosa.

---

## 8. Qué no está

| Qué | Por qué | Qué hacer al construir |
|---|---|---|
| La aplicación del gobierno | No se ha repasado; no es parte de esta entrega | No construir desde este documento |
| Desi por WhatsApp y el conector para asistentes | No tienen pantallas propias | Nada |
| El enredo de comunidad | Aplazado (13 de diciembre) | No construir «invitar o sumarse» ni «enredo de comunidad» |
| La pantalla de ayuda | Se quitó (13 de diciembre) | El aviso de datos se lee dentro de la conversación |
| La mascota | Se descartó (13 de diciembre): Desi es el logo | Usar el símbolo del equipo, sin cambios |
| Guardar enredos y volver desde otro celular | El servicio no guarda nada | El menú se puede armar con lo que haya en el aparato; lo demás espera a ingeniería |
| El mapa real | El fondo rayado es su lugar | Poner el mapa en `.dz-mapa` sin cambiar la tarjeta |
| La fuente Nunito | La referencia no carga fuentes de fuera | Empaquetarla con la aplicación (pesos 600 y 800) |
| Íconos definitivos | Los dieciocho son provisionales | Se pueden cambiar todos conservando tamaño y trazo |
| El estado de advertencia y el de «sin confirmar» | Tienen color en las variables, no componente | Avisar a producto cuando se necesiten |
| La entrada del menú y el manejo del foco | No se alcanzó | Ver sección 3 |

---

## 9. Lista para dar por bueno el front en React

Cada punto se puede comprobar.

**Se ve igual**

- [ ] Los trece estados de [`referencia/pantallas.html`](referencia/pantallas.html) se ven igual en React, a 390 px, en día y en noche.
- [ ] Ningún color está escrito en un componente: todos salen de variables `--dz-`. Cambiar de paleta no toca ningún componente.
- [ ] Desi es el símbolo del equipo, sin recolorear, sobre un disco blanco de día y marfil de noche.

**Se mide igual**

- [ ] Todo lo que se toca mide 48 px o más de alto.
- [ ] El texto de mensajes, tarjetas y botones mide 18 px; nada baja de 14 px.
- [ ] Sin desplazamiento horizontal a 320, 390 y 1440 px.
- [ ] Los pares de la tabla de contraste dan 4,5 a 1 o más (3 a 1 en bordes e íconos), en día y en noche.

**Se comporta igual**

- [ ] El recorrido completo de la historia 4 se puede hacer por texto y por voz, sin errores en la consola.
- [ ] Antes de «Acepto y empiezo» no se puede escribir, y el 123 ya se ve.
- [ ] Llamar y enviar pasan siempre por confirmar; «Ahora no» no hace nada.
- [ ] La tarjeta urgente sale primero, con un solo botón, sin pedir datos y sin «¿te sirvió?».
- [ ] Ninguna tarjeta tiene más de dos botones; ningún plan, más de tres pasos; ninguna pregunta, más de cinco respuestas.
- [ ] Pasar de texto a voz y volver no borra la conversación.
- [ ] Abre en día aunque el aparato esté en oscuro. El modo noche se escoge en el menú y se recuerda.
- [ ] Si Desi no responde, la persona ve un mensaje y puede reintentar.

**Lo usa cualquiera**

- [ ] Todo se alcanza y se activa con el teclado, con el foco siempre visible.
- [ ] Un lector de pantalla anuncia cada mensaje y cada tarjeta que llega, y nombra todos los botones de ícono.
- [ ] Con «reducir movimiento» activado no corre ninguna animación.
- [ ] Lo que Desi dice en audio queda escrito.

**No dice lo que no es**

- [ ] Ninguna pantalla muestra códigos, identificadores ni nombres de reglas.
- [ ] Ningún texto dice «enviado», «radicado» ni promete seguimiento.
- [ ] Ninguna cédula, teléfono ni sede aparece si no vino del servicio o de la persona.

---

## 10. Abierto

Decisiones que no están tomadas. Ninguna impide empezar.

| Tema | Opciones | Quién decide | Qué cambia en el front |
|---|---|---|---|
| **Los tonos derivados de la paleta** | La paleta ya está decidida: día en vainilla y noche en azul oscuro. Falta afinar los derivados; el primero, lo que dice Desi de noche, que se ve más oliva que amarillo | Gabriel | Valores de `paleta.css` |
| **«Hablar» o «Llamar»** en la barra | La referencia dice «Hablar»; los wireframes, «Llamar» | Gabriel | Una palabra y un ícono |
| **Dónde se lee el aviso de datos** | Dentro de la conversación (va así) o en otro lado | Gabriel y Juan Felipe | El estado 2 |
| **El texto y la forma de aceptar el aviso** | Un botón en la conversación (va así); la guía de habeas data del equipo pedía una pantalla con dos casillas | Juan Felipe, como abogado del equipo | La tarjeta del aviso |
| **Cuál sistema de diseño manda** | El de main (Nunito, 48 px), sobre el que está hecho todo esto, o el del pull request 13 (otra letra, 44 px) | El equipo | Dos variables: la letra y el toque mínimo |
| **Los colores de la bandera fuera del logo** | La paleta los usa en la cinta; el sistema del equipo dice que se quedan en el logo | El equipo | La cinta |
| **Las reglas puente de la paleta** | Pasarlas a `componentes.css`, ahora que la paleta está decidida | Quien construya | Ver 2.1 |
| **La noche automática de `componentes.css`** | Quitarla o dejarla: la aplicación no la usa | Quien construya | Ver 2.1 |
| **Llamar al 123 sin confirmar** | Hoy el botón rojo abre el marcador de una vez | El equipo | La tarjeta urgente |
| **Cuándo se pide la cédula** | Producto: después del plan, a todo enredo no urgente. El servicio hoy: solo al radicar | Gabriel con Freddy y Esteban | El estado 6 |
| **«¿Te sirvió?»** | A dónde va la respuesta | Ingeniería | 7.3 |
| **Qué cuenta como urgente** | Todo enredo con riesgo o violencia, también si la persona ya está a salvo (lectura de producto) | Gabriel y Juan Felipe | Cuándo se pide la cédula |

---

## Anexo: la referencia por dentro

Lo que sigue describe los archivos de [`referencia/js/`](referencia/js/componentes.js) tal como quedaron. Sirve para pasar a React sin adivinar.

### Las funciones de `js/componentes.js`

Cada componente es una función que recibe un objeto de propiedades y devuelve su marcado. Los nombres de este documento son los mismos de la referencia.

| Función | Propiedades |
|---|---|
| `Icono` | `nombre` |
| `Desi` | `tamano` (`s`, `m`, `l`), `escucha` |
| `Boton` | `texto`, `icono`, `variante`, `bloque`, `pastilla`, `apagado`, `accion`, `dato` |
| `BotonDeIcono` | `icono`, `etiqueta`, `variante`, `grande`, `apagado`, `enviaFormulario`, `clase`, `accion`, `dato` |
| `TextoDeApoyo` | `texto` |
| `MensajeDeLaPersona` | `texto` |
| `MensajeDeDesi` | `texto`, `conAvatar` |
| `NotaDeVoz` | `segundos`, `sonando` |
| `PistaDeAudio` | `segundos`, `sonando`, `avance` |
| `Archivo` | `nombre`, `tipo` |
| `AvisoDeHecho` | `texto` |
| `DesiEstaRespondiendo` | ninguna |
| `PasoDelPlan` | `numero`, `texto`, `etiqueta`, `accion`, `dato` |
| `MapaConLaSede` | ninguna |
| `TeSirvio` | `apagada` |
| `TarjetaDeEnredo` | `nombre`, `detalle`, `actual`, `dato` |
| `CampoParaEscribir` | `estado` (`reposo`, `escribiendo`, `grabando`, `apagado`), `ayuda`, `tiempo` |
| `BarraDeArriba` | `variante` (`conversacion`, `voz`), `titulo` |
| `TarjetaDeAccion` | `variante`, `titulo`, `texto`, `contenido`, `conMapa`, `borrador`, `pasos`, `opciones`, `elegida`, `botones`, `apoyo`, `apagada`, `etiqueta` |
| `ConversacionVacia` | `titulo` |
| `MenuLateral` | `enredos`, `actual`, `modo` |
| `CambioDeTema` | `modo` (`dia`, `noche`): el que está puesto |
| `CabezaDeVoz` | `titulo`, `escucha`, `compacta` |
| `ControlesDeVoz` | `grabando`, `tiempo`, `apagado` |

Dos diferencias con las fichas de arriba: el mensaje son dos funciones (`MensajeDeLaPersona` y `MensajeDeDesi`), y el panel de voz son dos (`CabezaDeVoz` y `ControlesDeVoz`).

### Día y noche en la referencia

El modo vive en `estado.modo` (`dia` o `noche`) y se aplica poniendo `data-theme` en `<html>`. Al abrir se decide así: lo que pida el enlace, si no lo guardado en el navegador, si no día. El control es `CambioDeTema`, que `MenuLateral` pinta al final. `referencia/index.html#estado=plan&tema=dark` abre ese estado en noche.

### Los trece estados y sus enlaces

`referencia/index.html#estado=` seguido de: `inicio`, `aviso`, `lista`, `cuenta`, `plan`, `cedula`, `confirmar`, `sede`, `vuelve`, `voz`, `voz-responde`, `voz-confirma`, `menu`. El tablero [`referencia/pantallas.html`](referencia/pantallas.html) carga esos mismos enlaces: no hay copias dibujadas aparte.

### Lo que no quedó limpio entre estado y vista

La referencia tiene el estado en un solo objeto y una sola función que pinta. Estas partes se salen de esa regla y conviene resolverlas al pasar a React:

- **El avance de la pista y el cronómetro** se escriben directo en la página en cada cuadro; el estado guarda solo el último valor.
- **El campo de texto no es controlado:** al repintar se restauran a mano el valor, el foco y el alto.
- **El desplazamiento del hilo** es imperativo: baja al final después de pintar.
- **Las piezas del hilo** llevan marcas de vista mezcladas con sus datos, y la tarjeta se le pasa entera al componente, con sus acciones.
- **La memoria del guion** la cambia `Desi.responder`. Con el servicio real, eso vive en el servidor.
- **La llamada a Desi es síncrona;** con el servicio pasa a ser asíncrona, y hace falta el estado «Desi no respondió».
- **El micrófono, la voz y los audios** viven fuera del estado, como efectos.

### Estilos de `app.css` que deberían pasar al sistema

`.dz-hilo` con alto mínimo cero, para que solo el hilo se desplace; el mensaje de Desi con el logo pequeño al lado; la tarjeta de enredo como botón; la voz con la conversación debajo y Desi fija arriba; el botón de hablar mientras graba; una lista dentro de la tarjeta, para el aviso de datos; y el cambio de modo al final del menú.

### Lo que la referencia le agrega al contrato

Está documentado arriba de [`referencia/js/desi-guion.js`](referencia/js/desi-guion.js) y viaja en `respuesta.falta_en_contrato`: el título de la tarjeta; los pasos del plan, en orden y cada uno con su acción; las opciones de una pregunta; el texto del borrador; el punto del mapa; el aviso de algo ya hecho; la marca de «¿te sirvió?»; lo que Desi dice en voz; la respuesta encadenada (la cédula después del plan); y, en cada acción, los textos de confirmar.

---

## Índice de clases

Todas las clases de `componentes.css` y dónde están descritas.

| Componente | Clases |
|---|---|
| Base | `.dz-app`, `.dz-oculto`, `.dz-separador` |
| Texto | `.dz-titulo`, `.dz-titulo--xl`, `.dz-apoyo`, `.dz-meta` |
| Ícono | `.dz-icono` |
| Botón | `.dz-boton`, `.dz-boton--secundario`, `.dz-boton--peligro`, `.dz-boton--bloque`, `.dz-boton--pastilla` |
| Botón de ícono | `.dz-boton-icono`, `.dz-boton-icono--lleno`, `.dz-boton-icono--contorno`, `.dz-boton-icono--tinta`, `.dz-boton-icono--grande` |
| Opción de respuesta | `.dz-opcion` |
| Campo de texto | `.dz-campo` |
| Etiqueta de acción | `.dz-etiqueta` |
| Desi | `.dz-desi`, `.dz-desi--s`, `.dz-desi--m`, `.dz-desi--l`, `.dz-desi--escucha` |
| Mensaje | `.dz-mensaje`, `.dz-mensaje--persona`, `.dz-mensaje--desi` |
| Audio | `.dz-audio`, `.dz-audio--persona`, `.dz-audio--desi`, `.dz-audio--ancho`, `.dz-audio__onda`, `.dz-audio__pista`, `.dz-audio__avance`, `.dz-audio__tiempo` |
| Archivo | `.dz-archivo`, `.dz-archivo__nombre` |
| Aviso de hecho | `.dz-hecho` |
| Desi está respondiendo | `.dz-escribiendo`, `.dz-escribiendo__puntos` |
| Paso del plan | `.dz-paso`, `.dz-paso__n`, `.dz-paso__texto` |
| Mapa con la sede | `.dz-mapa` |
| Tarjeta de enredo | `.dz-enredo`, `.dz-enredo__nombre` |
| «¿Te sirvió?» | `.dz-sirvio` |
| Campo para escribir | `.dz-escribir`, `.dz-escribir__texto`, `.dz-escribir__grabando` |
| Barra de arriba | `.dz-barra`, `.dz-barra--limpia`, `.dz-barra__titulo`, `.dz-barra__accion` |
| Tarjeta de acción | `.dz-tarjeta`, `.dz-tarjeta--peligro`, `.dz-tarjeta__titulo`, `.dz-tarjeta__texto`, `.dz-tarjeta__borrador`, `.dz-tarjeta__pasos`, `.dz-tarjeta__opciones`, `.dz-tarjeta__acciones` |
| Menú lateral | `.dz-menu`, `.dz-menu__rotulo`, `.dz-enlace-menu` (hoy, el cambio de modo) |
| Conversación vacía | `.dz-vacio` |
| Panel de voz | `.dz-voz`, `.dz-voz__centro`, `.dz-voz__controles` |
| Estructura | `.dz-pantalla`, `.dz-hilo`, `.dz-capa`, `.dz-capa__velo` |
| Movimiento | `.dz-entra` |
| Sin uso en el alcance actual | `.dz-pagina-texto` (página de ayuda), `.dz-avance` (idea sin aprobar) |

---

*Fuentes: `componentes.css` y la galería del sistema de diseño v0.2; `tokens.css` y el README del sistema de diseño del equipo; las tres paletas (Kit UI de GOV.CO, versión 9.2); el prototipo de la prueba de texto o voz; los contratos y el servicio de Desi en la rama main; y las decisiones de producto del 12 y el 13 de diciembre de 2026. Este documento se comprueba contra esas fuentes con `verificar-doc.py`.*
