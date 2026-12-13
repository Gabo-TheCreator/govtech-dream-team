---
title: "Acuerdos de identidad y datos: cédula, WhatsApp y mis desenredos"
date: 2026-12-12
tags: [decisiones, datos-personales, identidad, whatsapp]
aliases: [Acuerdos de identidad]
---

# Acuerdos de identidad y datos: cédula, WhatsApp y mis desenredos

> [!NOTE]
> Sale de la conversación técnica de producto del sábado 12 de diciembre, entre las 7:00 y las 8:00 p. m., que Freddy compartió transcrita. Está escrito el mismo día a las 8:15 p. m.
>
> **[A]** acordado en esa conversación · **[I]** recomendación o inferencia de Claude, que el equipo no ha decidido · **[NV]** no verificado. Todo lo jurídico, incluidos la Ley 1581, los plazos y si la entidad puede responder a una copia: **validar con abogado**.

## En corto

- **No hay login ni contraseña, y no se pide foto de la cédula.** WhatsApp es la identidad: el número del que escribe la persona solo lo tiene ella. [A]
- **La cédula es la llave.** La primera vez la persona da sus datos. Desde el segundo desenredo ya no los repite: se le muestran sus datos guardados y se le pregunta si quiere actualizarlos. [A]
- **Para ver un caso completo se piden dos cosas: la cédula y el número de desenredo.** Con la cédula sola solo se ve la lista de casos con el número tapado (`****1234`). [A]
- **El correo de Desenredo va en copia** de cada petición, para capturar lo que responda la entidad. [A]
- **Mascota y logo: el cóndor**, porque protege y representa autoridad y justicia. [A] Choca con el logo que ya está en `main` (ver §5).

## 1. Datos que se piden y cuándo

| Momento | Qué se pide | Estado |
|---|---|---|
| Primer desenredo | Nombre, cédula, teléfono (el de WhatsApp), correo y dirección | [A] |
| Desenredos siguientes | Nada nuevo. Se muestran los datos guardados con una pregunta: «¿Siguen iguales o quieres actualizarlos?» | [A] |
| Si la persona no tiene correo | Recibe por WhatsApp una copia de la petición y su número de desenredo, para que no pierda nada | [A] |
| Foto de la cédula | **No se pide**: mete fricción y no hace falta sin login | [A] |

[I] **El orden importa.** [brain/06](../brain/06-taxonomia-y-ruteo.md) dice: «no pedir nombre, fecha de nacimiento o cédula para orientar». Primero se le dice a la persona a qué puerta tocar (capa 1) y dónde queda (capa 2). Los datos se piden después, cuando quiere armar la petición o guardar el seguimiento. Así ayudamos antes de pedir y la persona no abandona en el formulario. Si hay peligro, el 123 sale antes que cualquier pregunta.

## 2. Cómo se consulta

| Desde dónde | Qué pide | Qué ve | Estado |
|---|---|---|---|
| WhatsApp, desde el número registrado | Cédula | Lista de sus desenredos con el número tapado: «Tienes 5 desenredos: `****1234`, `****5678`…» | [A] |
| WhatsApp, desde el número registrado | Cédula y número de desenredo completo | El caso completo: lo que se armó al principio y lo que haya respondido la entidad | [A] |
| Cualquier canal, con cédula sola | Cédula | Nunca el contenido de un caso | [A] |

El número de desenredo se le envía a la persona por WhatsApp apenas se crea el caso. [A]

## 3. Cómo llegan las respuestas de la entidad

- La petición sale con el correo de Desenredo **en copia**. Al pie va una línea que le pide a la entidad responder con copia a ese correo. [A]
- Desenredo lee esa bandeja y une cada respuesta con su desenredo. [A]
- Si la persona no tiene correo, en la conversación se habló de crearle un correo con alias en el dominio de Desenredo. [A, como idea] Ver el riesgo 1.

## 4. Riesgos y lo que recomiendo

| # | Riesgo | Por qué | Qué haría [I] |
|---|---|---|---|
| 1 | **Un alias de correo por persona** | Crear buzones o alias con el nombre de cada persona, más su gestión, no cabe en 24 horas. Además pone nombres de personas en direcciones de correo | **Un solo buzón** de Desenredo. El número de desenredo va en el **asunto** («Desenredo D-7K3M9Q») y, si el proveedor lo permite, en la dirección con un `+` (`seguimiento+D7K3M9Q@…`). [NV] Que el proveedor de correo acepte el `+` |
| 2 | **«Correo y número» para ver todos los casos** | El correo y el teléfono no son secretos: los conocen la familia, el vecino y cualquier formulario. Escribirlos en una página web no prueba nada | Ver la lista completa **solo dentro de WhatsApp y desde el número registrado**: ahí el remitente sí lo verifica WhatsApp. En la web, nada o solo la lista con el número tapado. El contenido siempre pide cédula y número de desenredo |
| 3 | **La copia a Desenredo funciona solo si la entidad colabora** | La entidad suele responder al correo del peticionario o por su propio sistema, con su propio número de radicado. Nada la obliga a copiar a un tercero. **Validar con abogado** | Presentarlo como **mejor esfuerzo**. En la app y en el pitch: «si la entidad responde con copia, lo verás aquí». Además, dejar que la persona **reenvíe** la respuesta al WhatsApp de Desenredo |
| 4 | **Número de desenredo fácil de adivinar** | Si es seguido (`0001`, `0002`), quien tenga una cédula puede probar números | Código aleatorio de 6 a 8 caracteres sin letras que se confundan (sin O, 0, I ni 1). Limitar los intentos por número de WhatsApp |
| 5 | **Guardar la cédula y la dirección** | Son datos personales. Si hay una filtración, son lo más delicado. Ley 1581: pedir solo lo necesario. **Validar con abogado** | Buscar la cédula por una **huella con clave** (HMAC) y guardar el resto **cifrado**. Pedir la dirección solo si la petición la necesita. En pantalla, la cédula siempre tapada (`•••• 4567`) |
| 6 | **Autorización de datos desactualizada** | El texto actual de [autorización](autorizacion-datos-personales.md) no menciona WhatsApp (Meta procesa los mensajes) ni la lectura del buzón de respuestas | Actualizar el texto del check: canal WhatsApp, copia y lectura de las respuestas, y cuánto tiempo se guardan. **Validar con abogado** |
| 7 | **La palabra «radicado»** | En la conversación se usó «número de radicado» o «número de proceso». En Colombia esas palabras suenan a número oficial de una entidad, y Desenredo solo enruta | En la app, el código y el pitch: **«número de desenredo»**. «Radicado» queda solo para el número que da la entidad |
| 8 | **Que el registro sea obligatorio** | En la conversación quedó abierta la pregunta de si es obligatorio u opcional. Cada paso de más hace que la gente abandone | **Opcional para orientarse** (capas 1 y 2, sin datos) y **necesario solo para la petición y el seguimiento** (capas 3 y 4) |

## 5. Lo que choca con el repo

| Tema | En el repo | Lo acordado | Qué falta |
|---|---|---|---|
| **Logo** | `main` ya tiene el sistema de diseño v0.1 ([brain/diseno/sistema](../brain/diseno/sistema/README.md), PR 14): «un nudo que se suelta», tricolor, marcado como **elegido por Esteban**. El PR 13 de Esteban trae otra marca | Cóndor | Que el equipo elija **una**. [I] Opción: cóndor como mascota (WhatsApp, video) y el nudo como símbolo de la marca. O cambiar el símbolo por el cóndor |
| **Seguimiento** | PR 13 de Esteban: seguimiento **local en el dispositivo** | En el servidor, con cédula y número de desenredo | Ajustar el flujo P6 del PR 13 |
| **Guardar la cédula** | [brain/02](../brain/02-solucion-tecnica.md): «no almacenar la cédula en la demo si no es imprescindible» | Se guarda: es la llave | Actualizar brain/02 con la forma de guardarla (riesgo 5) |
| **Canal** | Consenso y brain/02: «chat web en la demo, WhatsApp en el roadmap» | WhatsApp es la puerta principal | Actualizar el alcance de la demo. Ver [Alineación del repo](2026-12-12-alineacion-del-repo.md) |

## 6. Pendiente

- [ ] Registro obligatorio u opcional (ver riesgo 8).
- [ ] Logo: el cóndor o el nudo, y quién lo dibuja.
- [ ] Con qué proveedor de correo se lee la bandeja de respuestas, y si acepta el `+` en la dirección. [NV]
- [ ] Si el jurado puede escribirle al número de WhatsApp de la demo sin estar registrado. [NV]
- [ ] Texto de autorización actualizado y revisado: **validar con abogado**.

---

Related: [Alineación del repo](2026-12-12-alineacion-del-repo.md) · [Autorización de datos](autorizacion-datos-personales.md) · [brain/06 Clasificación y ruteo](../brain/06-taxonomia-y-ruteo.md) · [Sistema de diseño](../brain/diseno/sistema/README.md)
