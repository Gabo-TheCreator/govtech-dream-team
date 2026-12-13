# diseno/ — Mockups de pantallas

Diagramas **estáticos y editables** de las cuatro pantallas principales de la demo, mapeadas a las historias de [`../05-historias-usuario.md`](../05-historias-usuario.md).

## Archivos

- **[`../../frontend/`](../../frontend/README.md)** — **El front del ciudadano, listo para pasar a React.** La referencia en HTML que se puede recorrer (tres pantallas, el enredo individual de punta a punta, por texto y por voz), el tablero de sus trece estados, la galería de componentes y el sistema de diseño completo en Markdown. Es lo que entrega producto para que ingeniería construya el front.

- **[`pantallas-hu.svg`](pantallas-hu.svg)** — SVG estático con cuatro pantallas móviles, una por historia:
  - **P1 — Contar el caso** (HU-01, entrada del relato)
  - **P2 — Ruta / puerta competente** (HU-01, resultado; muestra el **aviso de riesgo primero** cuando aplica)
  - **P3 — Sede competente en el mapa** (HU-02, competencia antes que cercanía; horario, qué llevar, contacto)
  - **P4 — Borrador de la petición** (HU-03, revisar y enviar, **sin radicar**)
  - La pantalla **P5 — Siguiente paso / seguimiento** (HU-04) está **descrita** en las historias; aquí se diagraman las cuatro primeras.

- **[`navegacion-y-pantallas.md`](navegacion-y-pantallas.md)** y **[`mapa-de-pantallas.html`](mapa-de-pantallas.html)** — Propuesta de producto: rutas, navegación y un wireframe por pantalla de los cuatro productos (aplicación del ciudadano, aplicación del gobierno, Desi por WhatsApp y Desenredo para asistentes).

- **[`historias-de-usuario-doce-enredos.md`](historias-de-usuario-doce-enredos.md)** — Propuesta de producto: las doce historias de usuario de los doce enredos de prueba, qué burbujas usa cada uno y lo que cambia frente al mapa anterior. Con el alcance del domingo 13 (solo enredo individual, sin ayuda) la aplicación del ciudadano queda en tres pantallas y nueve burbujas; la historia de comunidad queda aplazada.

- **[`mapa-de-componentes.html`](mapa-de-componentes.html)** (y su imagen, [`mapa-de-componentes.png`](mapa-de-componentes.png)) — Propuesta de producto: solo las pantallas y los componentes con los que se arman, sin las historias. La aplicación del ciudadano son tres pantallas y 22 componentes; las nueve burbujas de Desi salen de una sola tarjeta de acción con cuatro variantes. La del gobierno suma ocho componentes propios. Trae también lo que las pantallas le piden a la mascota. Es el punto de partida para aplicar [`sistema/`](sistema/README.md) a las pantallas.

- **[`sistema/sistema-de-diseno.html`](sistema/sistema-de-diseno.html)** y **[`sistema/componentes.css`](sistema/componentes.css)** — Propuesta de producto, v0.2: el sistema de diseño de la aplicación del ciudadano con Atomic Design (11 átomos, 12 moléculas, 5 organismos, 3 plantillas y 4 páginas), en HTML y CSS reales a tamaño de celular, sobre [`sistema/tokens.css`](sistema/tokens.css) sin editarlo. La hoja `componentes.css` es la que usa la interfaz; la galería se arma con `sistema/construir.py`. Marcado como propuesta: el movimiento, el modo noche y tres estados del campo para escribir. Falta: empaquetar Nunito, íconos definitivos y los componentes de la aplicación del gobierno.

- **[`color/opciones-de-color.html`](color/opciones-de-color.html)** y **[`color/paletas.css`](color/paletas.css)** — Tres paletas para escoger, pintadas sobre las pantallas reales y con el logotipo encima: oficial (Kit UI de GOV.CO, versión 9.2, leída en la fuente: azul Cobalt `#0943B5`), bandera (mandan los colores del logo) y mixta (base oficial y el tricolor como firma). Contraste AA medido en día y noche. **Decidido el domingo 13:** la mixta, con el día en vainilla (el marfil del logo) y la noche en azul oscuro; la aplicación abre siempre en día. La paleta vigente vive en [`../../frontend/referencia/estilos/paleta.css`](../../frontend/referencia/estilos/paleta.css). Ojo: bandera y mixta cambian la regla de [`sistema/`](sistema/README.md) «los colores de la bandera se quedan en el logo».

- **Desi es el logo.** Decisión de producto del domingo 13 de diciembre: sin mascota ni avatar, para concentrarse en la aplicación. En la interfaz, Desi se representa con el símbolo del equipo, tal cual, siempre sobre marfil. Se exploraron un cóndor tierno y uno sobrio y se descartaron. Ojo: [`../01-decisiones.md`](../01-decisiones.md), decisión 13, todavía dice que la mascota es el cóndor.

- **[`prueba/prueba.html`](prueba/prueba.html)** y **[`prueba/guion.html`](prueba/guion.html)** — Prototipo para probar con personas reales si prefieren escribir o hablar, y la guía para quien hace la prueba. Entrada neutral con dos botones idénticos cuyo orden se sortea; los dos caminos recorren la misma historia guionada (la música a las dos de la mañana) con los componentes reales. Las respuestas son fijas, no se hace ninguna llamada y no se guarda nada de lo que la persona escribe o dice: solo cuentas y tiempos. Con una sola persona es una prueba de preferencia y comprensión, no una prueba A/B.

- **[`sistema/`](sistema/README.md)** — Sistema de diseño de Desenredo v0.1 (**propuesta**): logo, tokens de color y tipografía, reglas de uso y voz.

## Reglas de estos mockups

- **Estático y sin dependencias:** SVG plano, sin scripts, sin fuentes externas, sin imágenes embebidas. Se abre en cualquier navegador o editor de SVG (Inkscape, Figma import, editor de texto).
- **Editable:** formas y texto son nodos SVG normales; cualquiera puede moverlos o cambiar el copy.
- **Sin PII:** cualquier cédula o dato mostrado es **ficticio/sintético**. No hay datos reales, ni credenciales, ni URLs privadas.
- **Baja fidelidad a propósito:** son wireframes para alinear el flujo, no el diseño visual final.

## Cómo editarlo

1. Abrir `pantallas-hu.svg` en un editor de SVG o de texto.
2. El archivo está organizado por grupos `<g>` (uno por pantalla). El `<title>` de cada grupo indica la pantalla.
3. Mantener el `viewBox` y la grilla de 4 columnas para que las cuatro pantallas sigan alineadas.
4. Al cambiar el flujo, actualizar también [`../05-historias-usuario.md`](../05-historias-usuario.md) para que historia y pantalla no se desalineen.
