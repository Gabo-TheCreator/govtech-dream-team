---
title: "Alineación del repo: qué está decidido, qué choca y qué falta"
date: 2026-12-12
tags: [consenso, decisiones, alineacion]
aliases: [Alineación del repo]
---

# Alineación del repo: qué está decidido, qué choca y qué falta

> [!NOTE]
> Corte: sábado 12 de diciembre de 2026, 7:30 p. m. (Bogotá). Lectura de `main` y de todas las ramas con trabajo sin mergear: `ds/desenredo-sistema-diseno` (Esteban, PR 13), `Juan` (Juan Felipe, sin PR), `mapa-de-accion-sobre-el-producto` (Gabriel, PR 7) y `freddy` (PR 11).
>
> **[C]** escrito en el repo o confirmado en fuente · **[F]** lo dijo Freddy hoy y todavía **no** está en el repo · **[I]** inferencia de Claude · **[NV]** no verificado. Lo jurídico: **validar con abogado**.

## En corto

1. **El producto ya tiene nombre: Desenredo** [F]. En el repo solo aparece en la rama de diseño de Esteban; todo lo demás dice «¿A qué puerta toco?».
2. **El mayor choque es el canal.** Todo el repo dice «chat web en la demo, WhatsApp al roadmap». La decisión nueva es **WhatsApp como canal principal, con audio por Whisper** [F]. Esto mueve el diseño, el seguimiento y cómo prueba el jurado.
3. **El seguimiento choca en tres versiones:** local en el celular (diseño de Esteban), buzón propio (consenso, roadmap) y **radicado interno ligado a la cédula que nunca se muestra** [F].
4. **La cédula sigue «pendiente» en `main`** aunque ya se decidió: el README y el consenso dicen pendiente, `brain/01` dice decidida. El PR 11 (rama `freddy`) lo arregla.
5. **`main` no tiene `.gitignore`.** Está en el PR 13 de Esteban. Hasta que entre, un `git add -A` puede subir un `.env`.

## 1. Quién subió qué

| Quién | Qué | Dónde | Estado |
|---|---|---|---|
| Gabriel | README con mapa de acción por frentes; documento de producto (11 historias, 12 pantallas, casos del jurado) | `main` | [C] En `main` |
| Gabriel | Mapa de acción rehecho sobre las cuatro capas | PR 7 | [C] Abierto, sin mergear |
| Esteban | `brain/`: decisiones, solución técnica, ejecución y QA, herramientas, historias HU-01 a HU-04 | `main` (PR 12) | [C] En `main` |
| Esteban y Adela | `brain/06`: clasificación y ruteo v0.1 (reglas R01 a R09, urgencia P0 a PX) y banco de 60 casos sintéticos | `main` (PR 12) | [C] En `main` |
| Esteban | Sistema de diseño de **Desenredo**: marca, colores, componentes, flujos de pantallas, fixtures JSON, QA; y `.gitignore` | PR 13 | [C] Abierto, «Propuesta v1 / aprobable» |
| Juan Felipe | Insumos del Ministerio del Interior | `main` (PR 6) | [C] En `main` |
| Juan Felipe | **Base nivel 2** (Excel): conflictos sociales → entidad que resuelve → norma del Gestor Normativo, con hojas de entidades, fuentes, supuestos y taxonomía | rama `Juan` | [C] **Sin PR** |
| Freddy | Consenso, transcripciones, jueces, fuentes Croma, autorización de datos, LegalApp | `main` | [C] En `main` |
| Freddy | Cédula decidida en consenso y autorización; transcripción de la conversación con el jurado de MinJusticia | PR 11 | [C] Abierto |

## 2. Lo que ya está decidido (y nadie contradice)

| # | Decisión | Fuente |
|---|---|---|
| 1 | Track Justicia, reto «¿A qué puerta toco?» del Ministerio de Justicia; complementa LegalApp, que tiene las rutas pero no conversa | [C] [Consenso](2026-12-12-consenso-final.md), [brain/01](../brain/01-decisiones.md) |
| 2 | **Solo enruta.** No representa, no va a audiencias, no radica: la persona envía su propia petición | [C] Consenso decisión 5; [brain/05](../brain/05-historias-usuario.md) «La app no radica» |
| 3 | Cuatro capas: entidad → sede más cercana → borrador del derecho de petición → seguimiento | [C] Consenso decisión 3 |
| 4 | **Peligro primero:** si hay riesgo para la vida, el botón de llamar (123 en Bogotá) aparece antes que cualquier otra cosa y no espera a ningún servicio externo | [C] Consenso decisión 7; [brain/06](../brain/06-taxonomia-y-ruteo.md) regla R01 |
| 5 | La entidad la decide una **regla determinista con fuente**, no el modelo. Sin fuente, no se afirma. Sin certeza, se remite a una persona | [C] [brain/02](../brain/02-solucion-tecnica.md); brain/06 regla R09 |
| 6 | Sede: primero competencia, después cercanía | [C] brain/02; brain/05 HU-02 |
| 7 | Máximo una pregunta de aclaración por turno | [C] brain/06 R09; producto §3 |
| 8 | Autorización de datos con check sin premarcar (Ley 1581) | [C] Consenso decisión 9 |
| 9 | **Entrega: domingo 13 antes de la 1:00 p. m.**, video de máximo 2 minutos y link obligatorios | [C] README «Entrega», confirmado en la página oficial el 12-dic |
| 10 | Credenciales nunca en el repo; local en `.env` de cada uno; despliegue en el gestor de secretos del proveedor | [C] [brain/04](../brain/04-herramientas.md) «Regla de credenciales» |
| 11 | Solo datos sintéticos en la demo | [C] brain/05, brain/casisticas |

## 3. Lo que choca

### 3.1 Entre documentos del repo

| Tema | Una versión | Otra versión | Qué haría yo [I] |
|---|---|---|---|
| **Identificador** | README y consenso en `main`: «pendiente» (PR 10 de Esteban lo devolvió a pendiente) | `brain/01` (Esteban, más tarde): «cédula, decidido». PR 11 de Freddy también | Mergear el PR 11 y marcar la casilla del README. Ya lo decidió Freddy con el equipo |
| **Seguimiento** | Diseño de Esteban: «seguimiento local, en el dispositivo» (pantalla P6) | Consenso: «aviso cuando llegue la respuesta» (buzón propio, roadmap) | Ver 3.2: la decisión nueva reemplaza ambas |
| **Pantallas** | Producto de Gabriel: 12 pantallas (A a L) | brain/05: P1 a P5; diseño de Esteban: P1 a P6 con otros nombres | Una sola lista. Si el canal es WhatsApp, la mayoría se vuelven mensajes, no pantallas |
| **Urgencia** | Producto historia 4: «cuadrante de policía más cercano» | brain/06 R04: «no recomendar un número de cuadrante sin evidencia» | Quedarse con brain/06: 123 sí, cuadrante solo con fuente |
| **Nombre** | Todo el repo: «¿A qué puerta toco?» | Rama de diseño: «Desenredo» | Desenredo es el producto; «¿A qué puerta toco?» es el reto. Ajustar README |
| **API de LegalApp** | [brain/02](../brain/02-solucion-tecnica.md) y consenso: «LegalApp no tiene API pública verificada; escribir 8 a 10 rutas a mano» | [LegalApp: datos y huecos](legalapp-datos-y-huecos.md): «sí tiene API abierta» (REST de SharePoint, sin sesión, consultada el 12-dic) [C] | Corregir brain/02: la API existe para leer rutas e instituciones. Lo que no da es la **competencia** validada; eso sigue siendo regla propia (validar con abogado). Encaja con «búsqueda clásica sobre las rutas de LegalApp» |
| **Mapa de acción** | README en `main` | PR 7 de Gabriel lo rehízo | Revisar y mergear el PR 7 para que haya una sola versión |

### 3.2 Entre el repo y lo que se decidió hoy [F]

| Tema | Lo que dice el repo | Lo nuevo | Por qué importa |
|---|---|---|---|
| **Canal** | «Chat web en la demo; SMS y WhatsApp al roadmap» (consenso, brain/02) | **WhatsApp es el canal principal**, con audio transcrito por Whisper | Cambia casi todo lo de producto y diseño. El sistema de diseño de Esteban es para una interfaz web (mapa, botones, tokens de color); en WhatsApp el mapa es un enlace o una ubicación, y los botones son botones de respuesta de WhatsApp |
| **Cómo prueba el jurado** | «Link que abre sin registro y sirve en celular» | Un número de WhatsApp | El link sigue siendo **obligatorio**. Hace falta un link que funcione: puede ser `wa.me/<número>` o una página web mínima. **[NV]** El número de prueba de la API de WhatsApp Cloud de Meta solo envía a unos pocos números registrados ([guía de Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/)); si el jurado escribe desde su celular puede no recibir respuesta. Hay que confirmarlo con quien monta producción |
| **Papel del modelo de lenguaje** | El LLM entiende el relato, extrae hechos y redacta; Jev tipa los hechos; la regla decide (brain/02, brain/04) | **Búsqueda clásica en las rutas de LegalApp, sin LLM** | Es compatible con «la regla decide», pero deja preguntas: ¿quién convierte «ese man no me a pagao» en el caso de deuda? ¿Quién redacta el derecho de petición? ¿Quién baja el tono de la persona? Ver «Falta definir» |
| **Seguimiento** | Local en el dispositivo (Esteban) o buzón (roadmap) | **Radicado interno ligado a la cédula, que nunca se muestra** | En WhatsApp no hay «dispositivo» donde guardar: tiene que vivir en el servidor. brain/02 recomienda **no guardar la cédula** en la demo. [I] Guardar una huella (hash con clave) de la cédula, no la cédula |
| **La palabra «radicado»** | brain/06: «nunca afirmar que una persona recibió el caso»; la app no radica | «Radicado interno» | [I] Llamarlo «número de caso» o «código de seguimiento» en el código y en el pitch. «Radicado» en Colombia suena a número oficial de una entidad; usarlo choca con «solo enruta» |
| **Quién paga** | Pendiente: «¿quién opera después del hackatón?» (25 % de la nota es viabilidad) | **Paga solo el Estado** | Responde la mitad de la pregunta. Falta decir **qué entidad** lo opera y con qué presupuesto (p. ej. MinJusticia como extensión de LegalApp) [I] |
| **Variables de entorno** | Regla de credenciales en brain/04; `.env` local | **Las de producción no se suben al repo**; las tiene Esteban | Coincide. Pero `main` no tiene `.gitignore` todavía (está en el PR 13) |

## 4. Lo que falta definir

En orden de lo que más bloquea.

1. **Canal y link del jurado.** ¿WhatsApp solo, o WhatsApp más una página web? ¿Con qué número y proveedor (Meta Cloud API, Twilio u otro)? ¿El jurado puede escribirle sin estar registrado? **[NV]**
2. **¿Hay LLM en algún punto?** Si la búsqueda es clásica: ¿quién entiende el lenguaje coloquial, quién redacta el derecho de petición? Opciones: plantillas fijas por ruta (sin LLM) o LLM solo para redactar (la regla sigue decidiendo).
3. **Cuándo se pide la cédula.** brain/06 dice «no pedir cédula para orientar». [I] Pedirla solo al guardar el seguimiento o al armar la petición, nunca antes de dar la puerta.
4. **Cómo se guarda la cédula y el número de caso** (huella con clave, cifrado, cuánto tiempo). **Validar con abogado** la autorización de datos para WhatsApp: Meta procesa los mensajes.
5. **Qué se hace con el sistema de diseño de Esteban** si el canal principal es WhatsApp: ¿página web de respaldo para el jurado, o solo marca para el video y el deck?
6. **Qué base de rutas usa la búsqueda:** el banco de 60 casos de `brain/casisticas`, la base nivel 2 de Juan Felipe (conflictos sociales) o rutas de LegalApp escritas a mano. Hoy son tres fuentes separadas.
7. **Qué entidad opera Desenredo después del hackatón** y cómo se dice en el pitch «paga el Estado».
8. Pendientes viejos que siguen abiertos: palabra única (caso o reporte), cuándo se hace público el repo, quién sube la entrega, validar las rutas con el mentor abogado.

## 5. Para dejar el repo al día

- [ ] Mergear **PR 13** (Esteban): trae el `.gitignore` que protege el `.env`.
- [ ] Mergear **PR 11** (Freddy): cédula decidida en consenso y autorización.
- [ ] Revisar y mergear **PR 7** (Gabriel): mapa de acción rehecho.
- [ ] Abrir PR de la rama **`Juan`** (base nivel 2).
- [ ] Escribir en `brain/01-decisiones.md` las decisiones nuevas: Desenredo, WhatsApp principal con Whisper, búsqueda clásica sin LLM, paga el Estado, número de caso interno ligado a la cédula.
- [ ] Ajustar el «Alcance de la demo» del consenso y de brain/02: WhatsApp pasa de roadmap a demo.

---

Related: [Consenso](2026-12-12-consenso-final.md) · [brain/01 Decisiones](../brain/01-decisiones.md) · [brain/02 Solución técnica](../brain/02-solucion-tecnica.md) · [brain/06 Clasificación y ruteo](../brain/06-taxonomia-y-ruteo.md) · [Producto](producto-casos-de-prueba-y-requisitos.md) · [Autorización de datos](autorizacion-datos-personales.md)
