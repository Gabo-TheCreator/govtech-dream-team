---
title: "Handoff: detalles finales del front de Desenredo (WhatsApp, Quiénes somos, datos, logo animado, favicon)"
fecha: 2026-12-13
para: Esteban (o su agente)
pide: Freddy
estado: listo para implementar
---

# Handoff: detalles finales del front (13-dic)

**Para:** Esteban o su agente. **Pide:** Freddy. **Revisado sobre:** `main` en `391bd22` (13-dic). La web en vivo (https://desenredo.digiworld.com.co) no se pudo abrir desde donde se escribió esto, así que todo sale del código de `main`, que es lo que se despliega según [DESPLIEGUE-WEB.md](../frontend/DESPLIEGUE-WEB.md).

Este documento **no repite** lo del [handoff anterior de correcciones web y WhatsApp](2026-12-13-handoff-correcciones-web-y-whatsapp.md) (correo a la entidad, botón Editar, aviso de datos con variables sin llenar, mapa, 123, etc.). Si algo de aquí choca con ese, manda ese.

## Reglas para todo el documento

- Se trabaja sobre la interfaz de Gabriel en `frontend/referencia/` (HTML, CSS y JS sin build). Ningún color escrito a mano en un componente: usar las variables de `estilos/tokens.css` y `estilos/paleta.css`. Excepción: los tres colores del nudo (`#FCD116`, `#003893`, `#CE1126`), que ya están fijos en `componentes.js`.
- Todo lo que se mueva respeta `prefers-reduced-motion` (ya hay bloques en `componentes.css:417` y `app.css:123`: agregar ahí lo nuevo).
- Antes de desplegar: `node --test frontend/servidor.test.mjs` y `node --test frontend/desi-local/paridad.test.mjs` en verde.
- Las páginas nuevas van en `frontend/referencia/` porque el servidor no sirve nada fuera de ahí (`servidor.mjs:169-185`).

## Orden sugerido

| # | Qué | Por qué primero | Tamaño |
|---|---|---|---|
| 1 | Botón a WhatsApp | Sin él, el jurado no tiene cómo llegar al bot desde la web | S |
| 5 | Favicon | 10 minutos, se nota en cada pestaña | S |
| 3 | Enlazar la página de datos | Ya existe, solo nadie la enlaza | S |
| 4 | Logo animado y carga con el nudo | Lo que más se ve en el video y la demo | M |
| 2 | Qué es Desenredo / Quiénes somos | Página nueva, contenido ya listo abajo | M |

---

## 1. Botón visible para abrir el bot de WhatsApp

**Qué pasa hoy.** En `main` no hay ningún enlace a WhatsApp en la interfaz (`grep wa.me frontend/referencia` no da nada). La persona que entra a la web no tiene forma de llegar a Desi por WhatsApp, que es el canal principal.

**El número.** `+57 311 764 0303`. Sale de la rama `agente/desi-whatsapp` (`brain/agente/desi/whatsapp/README.md:35`, "número de Desi") y de `feat/sistema-enredos` (`enredos/README.md:7`, "línea real de WhatsApp"). **No está en `main`.** Esteban: confírmalo antes de desplegar; si cambió, basta cambiar la constante.

**El enlace** (uno solo para toda la app):

```
https://wa.me/573117640303?text=Hola%20Desi%2C%20tengo%20un%20enredo
```

El mensaje prellenado es «Hola Desi, tengo un enredo». Corto a propósito: el bot arranca con lo que la persona cuente después.

**Cómo implementarlo.**

1. En `referencia/js/componentes.js`, una constante única y un componente:

   ```js
   var WHATSAPP = {
     numero: '573117640303',
     texto: 'Hola Desi, tengo un enredo',
     url: function () { return 'https://wa.me/' + this.numero + '?text=' + encodeURIComponent(this.texto); }
   };

   /* BotonWhatsApp({ variante, bloque }) · abre el chat con Desi en WhatsApp. variante: 'barra' | 'principal' | 'secundario' */
   function BotonWhatsApp(p) {
     var clases = 'dz-boton dz-boton--whatsapp' + (p.variante === 'secundario' ? ' dz-boton--secundario' : '') + (p.bloque ? ' dz-boton--bloque' : '');
     return '<a class="' + clases + '" href="' + WHATSAPP.url() + '" target="_blank" rel="noopener" aria-label="Hablar con Desi por WhatsApp (se abre en otra ventana)">' +
       Icono({ nombre: 'whatsapp' }) + 'Seguir por WhatsApp</a>';
   }
   ```

   Exportarlos junto a los demás (`componentes.js:343`). Es un `<a>`, no un `<button>`: así funciona sin JavaScript y el lector de pantalla lo anuncia como enlace.

2. Ícono `#dz-i-whatsapp` en el `<svg>` de íconos de `index.html` (línea ~17). Usar el glifo oficial de WhatsApp de su página de marca, de línea para que case con los demás íconos; si no da tiempo, una burbuja de chat simple con la palabra "WhatsApp" en el texto del botón basta.

3. Color: `--dz-whatsapp: #25D366` (verde de WhatsApp) solo en el fondo del botón principal, con texto en `--dz-tinta` (el blanco sobre `#25D366` no pasa contraste AA). Agregarlo en `tokens.css`.

4. **Dónde va (en este orden de importancia):**
   - **Pantalla vacía** (`ConversacionVacia`, `componentes.js:273`): debajo de «Cuéntame tu enredo», una línea «¿Prefieres WhatsApp?» y el `BotonWhatsApp({ variante: 'principal' })`. Es lo primero que ve el jurado.
   - **Barra superior** (`componentes.js:216-222`, variante `conversacion`): a la izquierda de «Hablar», solo el ícono en pantallas angostas (< 400 px) con `aria-label`, ícono + «WhatsApp» en las demás.
   - **Menú lateral** (`MenuLateral`, `componentes.js:279`): un `BotonWhatsApp({ variante: 'secundario', bloque: true })` debajo de «Enredo nuevo».
   - **`datos.html`, `quienes-somos.html` y el `<noscript>` que inyecta `servidor-web.mjs:153`**: un enlace de texto «Habla con Desi por WhatsApp».

5. En escritorio (`min-width: 960px`, el mismo corte de `app.js:340`) `wa.me` abre WhatsApp Web o la app de escritorio. Además va el QR del punto 6.5.

**Hecho cuando:** desde la pantalla vacía, en un celular, un toque abre WhatsApp con el chat de Desi y el mensaje escrito; en escritorio abre WhatsApp Web; el botón se ve en día y en noche.

---

## 2. Página «Qué es Desenredo / Quiénes somos»

**Qué pasa hoy.** No existe. El menú solo tiene «Enredo nuevo», «Mis enredos» y el cambio de tema. El jurado prueba la web sin el equipo al lado (README, «Nadie presenta en persona»): esta página es la que explica qué es y quién lo hizo.

**Archivo nuevo:** `frontend/referencia/quienes-somos.html`. Copiar la estructura de `datos.html` (misma barra, mismas variables, `data-theme` y `main` de 760 px) para no inventar estilos.

**Logos.** Copiar `brain/diseno/logos-evento/` a `frontend/referencia/marcas/` (el servidor no sirve `brain/`). Usar `-color`/`-negro` sobre fondo claro y `-blanco` en noche. Los patrocinadores solo tienen una versión: en noche van sobre un recuadro claro (`background: #fff; border-radius: 12px; padding: 12px`). No deformarlos ni cambiarles el color (`brain/diseno/logos-evento/README.md`, última sección). Alto fijo de 40 px, ancho automático, `alt` con el nombre de la marca.

**Ojo con el servidor:** `servidor.mjs:47-58` no tiene `.webp`, y `claude-community.webp` saldría como `application/octet-stream` (con `nosniff` el navegador no lo pinta). Agregar `".webp": "image/webp"`, o convertir ese logo a PNG.

**Contenido** (texto listo; Gabriel y Juan pueden ajustar el tono):

1. **Qué es Desenredo.** «Desenredo te dice a qué puerta tocar. Le cuentas a Desi tu problema con tus palabras, por escrito o por audio, y te dice qué entidad lo atiende, por qué ley, dónde queda y qué llevar. Es gratis y no tienes que saber de leyes.»
2. **Cómo funciona** (3 pasos con ícono): «Cuéntale a Desi» · «Te dice a dónde ir y por qué» · «Te ayuda con el borrador, que tú mismo envías».
3. **Las seis puertas**: Comisaría de Familia (Ley 2126 de 2021), Inspección de Policía (Ley 1801 de 2016), Centro de conciliación (Ley 2220 de 2022), Conciliador en equidad, Juez de paz, Juez de la República (Ley 1564 de 2012). Son las mismas del `<noscript>` de `servidor-web.mjs`; reusar ese texto para que no se contradigan.
4. **Lo que no hace**: «Desi orienta; no es asesoría jurídica, no decide por ti y no envía nada a tu nombre. Si estás en peligro, llama al 123.»
5. **Quiénes somos**: Gabriel (producto y experiencia), Juan Felipe (negocio, fuentes y lo jurídico), Esteban y Freddy (ingeniería). Así figura en el README del repo. Sin fotos, apellidos, correos ni redes personales salvo que cada uno lo pida.
6. **Hecho en la GovTech Hackathon 2026, «AI for public good»** (Bogotá, 12 y 13 de diciembre de 2026). Tres filas de logos con su título: «Organiza» (`govtech-hackathon-*`, `colombia-tech-week-2026-*`), «Aliados» (Open Society Foundations, Universidad del Rosario, Croma) y «Patrocinadores» (Claude Community, ClickHouse, MotherDuck, Firecrawl, TypeSafe AI). Decir «Hecho en», no «avalado por»: ninguna de estas marcas respalda el producto.
7. Al final: `BotonWhatsApp` y un enlace «Volver a hablar con Desi» (`/`).

**Cómo se llega:** en `MenuLateral`, debajo del cambio de tema, dos enlaces de texto pequeños: «Qué es Desenredo» → `/quienes-somos.html` y «Tus datos» → `/datos.html`. También en el `<noscript>` y en `llms.txt`.

**Hecho cuando:** desde el menú se llega a la página en dos toques, se ve bien a 360 px y en noche, y los 14 logos cargan (revisar la pestaña Red: ninguno en 404 ni con tipo equivocado).

---

## 3. Página de tratamiento de datos personales

**Qué pasa hoy.** `frontend/referencia/datos.html` **ya existe** (Esteban, Ley 1581, con correo `desi.desenredo@gmail.com`), pero **nada la enlaza**: ni el aviso, ni el menú, ni el `<noscript>`. El aviso de `app.js:59-66` todavía muestra `[Política completa]` y `[CORREO]` sin llenar (eso ya está en el punto 5 del handoff anterior).

**Qué hacer.**

1. En el aviso de `app.js:65`, cambiar `porLlenar('[Política completa]')` por `<a href="/datos.html" target="_blank" rel="noopener">Lee la política completa</a>`, y `[CORREO]` por `desi.desenredo@gmail.com` (el mismo de `datos.html`).
2. Enlace «Tus datos» en el menú (ver punto 2).
3. Revisar que `datos.html` diga lo mismo que el aviso y que el producto de hoy. Las bases son `docs/autorizacion-datos-personales.md` y `docs/2026-12-13-habeas-data-paso-a-paso.md`. Tres cosas puntuales:
   - **Quién es el responsable.** El aviso dice `[NOMBRE DEL RESPONSABLE]`. Poner el mismo nombre en los dos lados. Juan lo define.
   - **«Mis enredos» guarda conversaciones** (`frontend/.conversaciones/`, identificador al azar del navegador): la página debe decir qué se guarda, por cuánto tiempo y cómo se borra (el botón «Borrar este enredo» ya existe).
   - **Contradicción a corregir:** `servidor-web.mjs:160-165` publica en la meta descripción y en el JSON-LD «no recolecta datos personales (Ley 1581 de 2012)», pero el aviso pide cédula y celular y la web guarda conversaciones. Cambiar a «Trata tus datos solo con tu autorización (Ley 1581 de 2012)». Un evaluador que lea los dos lo va a notar.
4. Agregar arriba de `datos.html` la fecha de la última actualización («13 de diciembre de 2026»).

**Hecho cuando:** desde el aviso y desde el menú se abre `datos.html`; no queda ningún `[…]` por llenar en el aviso; la meta descripción ya no dice que no se recolectan datos.

---

## 4. Logo principal animado y carga con el nudo desenredándose

**La idea.** El nudo de Desenredo (la «R» tricolor) se desenreda y queda como una franja recta amarilla, azul y roja, la bandera. Luego vuelve a anudarse. Es la metáfora del producto en un segundo y medio. Se probó en el navegador: la franja recta queda 50 % amarilla, 25 % azul y 25 % roja.

**Cómo se logra.** Los dos trazos tienen los mismos comandos (`M`, 4 `C`, `H`), así que el navegador interpola uno en el otro. Con `pathLength="100"` los cortes de color quedan en proporción sin importar la longitud real.

```html
<!-- Nudo animado. Reemplaza SIMBOLO en componentes.js:40-45 cuando se quiera animar -->
<svg viewBox="-10 -9 68 66" aria-hidden="true" fill="none" class="dz-nudo">
  <g stroke-width="5" stroke-linejoin="round">
    <path pathLength="100" stroke="#CE1126" stroke-linecap="round" d="M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43">
      <animate attributeName="d" dur="3s" repeatCount="indefinite" calcMode="spline"
        keyTimes="0;0.35;0.5;0.85;1" keySplines=".6 0 .4 1;0 0 1 1;.6 0 .4 1;0 0 1 1"
        values="NUDO;RECTA;RECTA;NUDO;NUDO"/>
    </path>
    <!-- mismo <animate> en los otros dos -->
    <path pathLength="100" stroke="#FCD116" stroke-linecap="round" stroke-dasharray="50 999" d="…NUDO…">…</path>
    <path pathLength="100" stroke="#003893" stroke-linecap="butt" stroke-dasharray="25 999" stroke-dashoffset="-50" d="…NUDO…">…</path>
  </g>
</svg>
```

Donde:

```
NUDO  = M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43
RECTA = M-6 24C-1 24 4 24 9 24C14 24 19 24 24 24C29 24 34 24 39 24C44 24 49 24 54 24H54
```

(Hoy el `SIMBOLO` usa `stroke-dasharray="47.206 999"` y `"23.603 999"` sin `pathLength`. Con `pathLength="100"` pasan a `50` y `25`, y el offset del azul a `-50`. El dibujo quieto queda igual.)

Se usa `<animate>` de SVG (SMIL) porque mover `d` con CSS no funciona en Safari. Funciona en Chrome, Firefox y Safari.

**Dónde va.**

1. **Logo principal de la pantalla vacía** (`Desi({ tamano: 'l' })` en `ConversacionVacia`): al cargar, el nudo **se dibuja** una vez (0,9 s, `stroke-dashoffset` de 100 a 0, como el `dz-traza` que ya existe en `componentes.css:378`) y después queda con el `dz-respira` actual. Cada 8 s hace un ciclo de desenredo: anudado → recto → anudado. Que no compita con el texto: nada más se mueve en esa pantalla.
2. **«Desi está respondiendo»** (`DesiEstaRespondiendo`, `componentes.js:148`): cambiar los tres puntos por el nudo animado en tamaño `s` (32 px), en bucle continuo de 1,6 s mientras llega la respuesta. Mantener `role="status"` y `aria-label`. Este es el «loading» que se ve en cada mensaje.
3. **Pantalla de carga inicial** (antes de que `app.js` pinte): en `index.html`, dentro de `<div class="ap-marco" id="marco">`, poner el nudo animado de 96 px centrado y el texto «Desenredando…». `app.js` lo reemplaza al pintar (ya hace `innerHTML` sobre el marco), así que no hay que quitarlo a mano. Si el motor tarda, la persona ve el nudo y no una pantalla en blanco.
4. **Pantalla de voz** (`CabezaDeVoz`): dejar el halo actual. No agregar el desenredo ahí, ya hay suficiente movimiento.

**Con movimiento reducido:** sin `<animate>` (quitarlo por JS si `matchMedia('(prefers-reduced-motion: reduce)').matches`) y el loading vuelve a los tres puntos, que ya se apagan en ese modo.

**Hecho cuando:** en la pantalla vacía el nudo se dibuja y cada tanto se desenreda; al enviar un mensaje, el indicador es el nudo desenredándose; con «reducir movimiento» activado en el sistema no se mueve nada.

---

## 5. Favicon con el logo

**Qué pasa hoy.** `index.html` y `datos.html` no declaran ícono; la pestaña muestra el genérico del navegador.

**Qué hacer.**

1. Archivo nuevo `frontend/referencia/favicon.svg` (el nudo, con trazo más grueso para que se lea en 16 px):

   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -9 68 66" fill="none">
     <rect x="-10" y="-9" width="68" height="66" rx="16" fill="#F8F7F2"/>
     <g stroke-width="7" stroke-linejoin="round">
       <path pathLength="100" stroke="#CE1126" stroke-linecap="round" d="M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43"/>
       <path pathLength="100" stroke="#FCD116" stroke-linecap="round" stroke-dasharray="50 999" d="M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43"/>
       <path pathLength="100" stroke="#003893" stroke-linecap="butt" stroke-dasharray="25 999" stroke-dashoffset="-50" d="M5 33C14 33 25 29 25 21C25 15.5 21.5 12 17 12C12.5 12 9 15.5 9 20.5C9 29 17 36 28 36H43"/>
     </g>
   </svg>
   ```

2. Generar desde ese SVG `favicon-32.png`, `apple-touch-icon.png` (180×180, fondo `#F8F7F2`, sin transparencia) y `favicon.ico` (16 y 32) para navegadores viejos. Con cualquier conversor; los tipos ya están en `servidor.mjs:54-57`.
3. En el `<head>` de `index.html`, `datos.html` y `quienes-somos.html`:

   ```html
   <link rel="icon" href="/favicon.svg" type="image/svg+xml">
   <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
   <link rel="apple-touch-icon" href="/apple-touch-icon.png">
   ```

**Hecho cuando:** la pestaña muestra el nudo en Chrome, Safari y Firefox, y al «Agregar a inicio» en iPhone sale el nudo sobre fondo vainilla.

---

## 6. Extras aprobados por Freddy (13-dic, 1:34 p. m.)

Freddy aprobó todos menos el de la app instalable (manifest), que **no** se hace. Van del más al menos importante.

### 6.1 Vista previa al compartir en LinkedIn y X

**Hoy:** `servidor-web.mjs:165-170` inyecta `og:title`, `og:description`, `og:type` y `og:url`, pero no hay `og:image` ni `twitter:card`. La rúbrica pide un post en LinkedIn/X con el enlace, y sin imagen la tarjeta sale sin foto.

**Hacer:**
1. Imagen `frontend/referencia/compartir.png` de **1200×630**, menos de 300 KB: fondo vainilla `#F8F7F2`, el logotipo horizontal (está en `brain/diseno/prueba/prueba.html:835`, `<template id="logotipo">`), y debajo «¿A qué puerta toco? Cuéntale a Desi tu enredo y te dice a dónde ir.» en `--dz-tinta`. Nada importante en los 60 px de cada borde (LinkedIn recorta).
2. Agregar al bloque `META` de `servidor-web.mjs`:
   ```html
   <meta property="og:site_name" content="Desenredo">
   <meta property="og:locale" content="es_CO">
   <meta property="og:image" content="https://desenredo.digiworld.com.co/compartir.png">
   <meta property="og:image:width" content="1200">
   <meta property="og:image:height" content="630">
   <meta property="og:image:alt" content="Desenredo: cuéntale a Desi tu enredo y te dice a qué puerta tocar">
   <meta name="twitter:card" content="summary_large_image">
   <meta name="theme-color" content="#F8F7F2">
   ```
   La URL de la imagen tiene que ser absoluta.
3. Lo mismo, con su título, en `datos.html` y `quienes-somos.html`.

**Hecho cuando:** el [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/) muestra la imagen, el título y la descripción.

### 6.2 Corregir «no recolecta datos personales»

Es el punto 3.3 de arriba; lo repito porque Freddy lo aprobó como extra. `servidor-web.mjs:160` (JSON-LD), `:165` (meta descripción) y lo que diga `/llms.txt` y el `<noscript>`: cambiar «no recolecta datos personales» por «trata tus datos solo con tu autorización (Ley 1581 de 2012)». También revisar el comentario de `servidor-web.mjs:17` y el `disclaimer` de `/api/orientar`. El endpoint `/api/orientar` sí puede seguir diciendo que él no guarda nada, porque no guarda; la web completa sí guarda (con «Mis enredos»).

### 6.3 Permitir la ubicación (si no, el mapa del handoff anterior no funciona)

**Hoy:** `servidor.mjs:67` manda `Permissions-Policy: microphone=(self), geolocation=(), camera=()`. `geolocation=()` **bloquea** `navigator.geolocation` en toda la página: el navegador ni siquiera pregunta. El punto 8 del [handoff anterior](2026-12-13-handoff-correcciones-web-y-whatsapp.md) pide justo ese permiso.

**Hacer:** cambiar a `geolocation=(self)`. Si el mapa va embebido en un `<iframe>` de otro dominio (Google Maps u OpenStreetMap), también hay que abrir `frame-src` en la CSP de la línea 68-71, porque hoy `default-src 'self'` lo bloquea. Por ejemplo `frame-src https://www.google.com https://www.openstreetmap.org;`, y en `img-src` el dominio de las teselas si se usa Leaflet.

**Hecho cuando:** al pedir la sede más cercana el navegador muestra «¿Permitir ubicación?» y el mapa carga sin errores de CSP en la consola.

### 6.4 Tres ejemplos tocables en la pantalla vacía

**Hoy:** `ConversacionVacia` solo muestra el logo y «Cuéntame tu enredo». El jurado llega sin saber qué escribir.

**Hacer:** debajo del título (y antes del botón de WhatsApp del punto 1), tres botones `dz-opcion` (el estilo que ya existe para opciones). Al tocar uno se envía como si la persona lo hubiera escrito (`preguntaADesi({ tipo: 'texto', texto })`, igual que `enviar_texto` en `app.js`). Si el aviso de datos todavía no está aceptado, se pide primero como hoy y luego se envía el ejemplo.

Textos (uno por puerta distinta, para que se vea que no solo sirve para ruido):
- «Mi vecino pone música durísimo todas las noches y no me deja dormir» → Inspección de Policía
- «Mi ex no me da la cuota de alimentos de mi hijo desde hace tres meses» → Comisaría o conciliación
- «Le presté plata a un amigo y no me la quiere devolver» → Conciliación / conciliador en equidad

Antes de dejarlos, Esteban los corre contra el motor (`brain/agente/desi/ejemplo`, o `POST /api/orientar`) y confirma que cada uno cae en una puerta con certeza. Si alguno queda en «no tengo certeza», se cambia por otro del `eval/set-propio.csv` que sí acierte. Encima de los botones va el rótulo pequeño «Por ejemplo:», para que no parezcan los únicos casos.

Se ocultan cuando empieza la conversación (`estado.empezo`).

### 6.5 Código QR de WhatsApp en escritorio

**Por qué:** el jurado prueba en el portátil. `wa.me` ahí abre WhatsApp Web, que muchos no tienen abierto. Con un QR escanean con el celular y siguen allí.

**Hacer:** solo en `min-width: 960px`. En el menú fijo de la izquierda, debajo del botón de WhatsApp, un QR de 140 px con el texto «Escanéalo con tu celular para hablar con Desi por WhatsApp». El QR apunta a la misma URL del punto 1. Generarlo una vez como **SVG estático** (`referencia/whatsapp-qr.svg`, con cualquier generador local, por ejemplo `npx qrcode -t svg -o …`) y no con un servicio externo en vivo, porque la CSP (`img-src 'self'`) lo bloquearía y además mandaría datos a un tercero. Colores: módulos `--dz-tinta` sobre blanco, con margen blanco de 4 módulos (en noche, el recuadro sigue blanco para que se pueda leer). También va en `quienes-somos.html`.

### 6.6 Accesibilidad: lo que falta

Ya está bien: el hilo tiene `role="log" aria-live="polite"` (`app.js:176,186`), el foco visible existe (`componentes.css:76`) y los botones miden 48 px (`--dz-toque-minimo`). Falta:
1. **Contraste del amarillo:** `#FCD116` sobre vainilla o blanco no pasa contraste (≈1,4:1). No usarlo nunca para texto ni para el borde único de un control; solo en el nudo y en decoración.
2. **Botones nuevos** (WhatsApp, ejemplos, enlaces del menú) con `--dz-toque-minimo` y `:focus-visible`, igual que los demás.
3. **Enlaces que abren otra ventana** (WhatsApp, política): avisarlo en el `aria-label` («se abre en otra ventana»).
4. **Páginas nuevas** (`quienes-somos.html`, `datos.html`): un solo `<h1>`, títulos en orden, `alt` en cada logo y `lang="es"`.
5. **Probar con zoom al 200 %** en 360 px: que la barra superior no tape el botón de WhatsApp ni «Hablar».

### 6.7 Cuando el motor no responde, y la página 404

**Hoy:** si `/api/desi` falla, `desi-servicio.js:386-388` (`noPudo`) dice «No pude responderte ahora. Intenta de nuevo.» y «Si estás en peligro ahora, llama al 123.». Está bien, pero no da salida.

**Hacer:**
1. En ese mensaje, agregar dos botones: **«Intentar otra vez»** (reenvía el último texto de la persona) y **`BotonWhatsApp`** con el texto «Seguir por WhatsApp», por si la web está caída y WhatsApp no.
2. El 123 como botón que marca (`tel:123`), no solo como texto, con la misma confirmación que ya usa la app para llamar.
3. **404 con la marca:** hoy una ruta que no existe devuelve el 404 sin estilo del servidor. Crear `referencia/404.html` (estructura de `datos.html`): el nudo, «Esta página se nos enredó», botón «Volver a hablar con Desi» (`/`) y `BotonWhatsApp`. En `servidor.mjs`, cuando `archivo()` devuelve `null` para una ruta que no es `/api/…`, responder 404 con ese HTML. Hay que agregar la prueba en `servidor.test.mjs`.

---

## Prueba final (5 minutos, en el celular y en el computador)

1. Abrir https://desenredo.digiworld.com.co: la pestaña muestra el nudo; mientras carga se ve el nudo y «Desenredando…».
2. En la pantalla vacía el nudo se dibuja y se desenreda; debajo está «Seguir por WhatsApp».
3. Tocar «Seguir por WhatsApp»: abre el chat de Desi (+57 311 764 0303) con «Hola Desi, tengo un enredo».
4. Escribir un caso: el indicador de espera es el nudo desenredándose.
5. Abrir el menú: están WhatsApp, «Qué es Desenredo» y «Tus datos». Las dos páginas abren, en día y en noche, sin logos rotos.
6. En la pantalla vacía hay tres ejemplos; tocar uno da una respuesta con puerta.
7. Pedir la sede más cercana: el navegador pide la ubicación (punto 6.3).
8. En el portátil, el menú muestra el QR y al escanearlo abre WhatsApp.
9. Pegar el enlace en el Post Inspector de LinkedIn: sale con imagen.
10. Abrir `/no-existe`: sale la 404 con la marca y el botón de WhatsApp.
11. Activar «reducir movimiento» en el sistema y recargar: nada se mueve.
