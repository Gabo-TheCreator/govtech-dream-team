# sistema/ — Sistema de diseño de Desenredo (v0.1)

**Estado: Propuesta.** Lo trabajó Esteban con Claude el 12 de diciembre. Falta que el equipo lo confirme; mientras tanto no es una decisión (ver la convención de certeza en [`../../README.md`](../../README.md)).

«Desenredo» es el nombre propuesto para el producto del reto «¿A qué puerta toco?».

## Qué está definido y qué no

| Tema | Estado | Detalle |
|---|---|---|
| Símbolo | **Decidido** (13-dic, 12:36 a. m.) | Un solo trazo: un nudo que se suelta y sigue derecho. Tricolor en proporción 2:1:1 (amarillo, azul, rojo). Es el logo. |
| Mascota | **Decidido** (13-dic, 12:36 a. m.) | El cóndor: protege y representa autoridad y justicia. Va en el video, en el perfil de WhatsApp y en las ilustraciones. No reemplaza al logo. Falta dibujarlo. |
| Azules de la interfaz | Elegido por Esteban | `#3366CC` como color de acción y `#007BFF` como acento. |
| Tipografía | **Pendiente** | Propuesta: Nunito (600 para texto, 800 para títulos). Atkinson Hyperlegible se descartó. |
| Lema | **Pendiente** | Propuesta: «Cuéntanos tu problema. Te decimos a dónde ir.» |
| Línea de respaldo | **Pendiente** | Ver «Voz», abajo. |
| Estados, espaciado, radios | Propuesta | En los tokens. |

## Archivos

- [`tokens.css`](tokens.css) y [`tokens.json`](tokens.json): colores, tipografía, espaciado, radios y tamaño mínimo de toque.
- [`logo/`](logo/):
  - `desenredo-logotipo.svg`: logotipo horizontal (símbolo tricolor y nombre). Variantes `-tinta` e `-invertido`.
  - `desenredo-simbolo.svg`: símbolo solo. Variantes `-tinta` e `-invertido`.
  - `desenredo-icono.svg` y `desenredo-icono-512.png`: ícono de app sobre marfil.
  - `desenredo-favicon-16.svg`: versión con trazo más grueso para 16 px.
  - `desenredo-perfil-whatsapp.png`: foto de perfil, 1024 × 1024 px, con el lema propuesto.

El nombre en los logotipos está convertido a contornos (Nunito ExtraBold, licencia OFL), así que los SVG no necesitan la fuente instalada.

## Reglas del logo

- **Fondo:** el tricolor va solo sobre marfil o blanco. Sobre fondos oscuros o de color se usa la variante invertida (todo en marfil), porque el azul y el rojo de la bandera se pierden sobre oscuro.
- **Área de seguridad:** un espacio libre igual a la altura del símbolo por cada lado.
- **Tamaño mínimo:** logotipo, 120 px de ancho; símbolo, 24 px; favicon, 16 px con la versión engrosada.
- **No:** estirarlo, girarlo, cambiarle los colores, ni meterlo dentro de un escudo o sello.
- **No lleva escudos ni logos de entidades** dentro de la marca.

## Color en la interfaz

- **Acción (`#3366CC`):** botones principales y enlaces, con texto blanco (contraste 5,4:1).
- **Acento (`#007BFF`):** solo para detalles decorativos o texto grande. Sobre blanco da 4,0:1 y no pasa AA en texto normal.
- **Los colores de la bandera se quedan en el logo.** El rojo de la interfaz es `--dz-peligro` y solo significa peligro inmediato; el ámbar solo significa advertencia.
- **Ningún estado depende solo del color:** peligro, advertencia, «confirmado» y «no hemos podido confirmarlo» llevan siempre ícono y texto.
- **Un dato desconocido no es un «No».** Se muestra con el estado `sin-confirmar` y el texto «No hemos podido confirmarlo».

## Accesibilidad

- Texto normal con contraste mínimo de 4,5:1; texto grande e íconos, 3:1.
- Foco visible: contorno de 3 px en tinta, separado 2 px.
- Botones y enlaces de al menos 48 px de alto en móvil.
- Cuerpo de texto de 18 px en móvil; nunca menos de 14 px.

## Voz

Español colombiano, de tú, sin palabras de trámite ni metáforas. El público incluye personas lejanas a la tecnología: cada frase debe decir literalmente qué pasa.

| Sí | No |
|---|---|
| «Cuéntanos tu problema. Te decimos a dónde ir.» | «Toca la puerta correcta.» (metáfora: no se entiende sin contexto) |
| «Esto es lo que puedes hacer ahora.» | «Resolvemos tu problema.» (solo orientamos; decisión 6 de [`01-decisiones.md`](../../01-decisiones.md)) |
| «No hemos podido confirmarlo.» | «No.» cuando el dato no se conoce |

**Línea de respaldo (pendiente).** El repo registra el reto como del **Ministerio de Justicia**. Antes de escribir «una iniciativa de…» hay que confirmar con la organización del hackatón qué se puede decir y si se puede nombrar a la entidad. Mientras tanto, la opción que no afirma de más es: «Solución del reto GovTech “¿A qué puerta toco?”».

## Pendiente

- [ ] Que el equipo confirme nombre, tipografía y lema.
- [ ] Confirmar la línea de respaldo con la organización.
- [ ] Aplicar los tokens a las pantallas de [`../pantallas-hu.svg`](../pantallas-hu.svg), que siguen en baja fidelidad.
