# brain/ — Cerebro del proyecto «¿A qué puerta toco?»

Destilado estable para que cualquiera (o cualquier agente) entienda el proyecto sin releer chats ni transcripciones. Hackatón GovTech 2026, track de Justicia, reto «¿A qué puerta toco?» (Ministerio de Justicia).

Fuente de esta carpeta: el `README.md` raíz y los documentos de `docs/`. **No duplica `docs/`**: resume lo decidido y la solución técnica, y remite a `docs/` para el detalle. Si algo choca, mandan los documentos de `docs/` y este README se corrige.

## Qué hay aquí

- **[01-decisiones.md](01-decisiones.md)** — Lo decidido, lo propuesto y lo pendiente, cada uno con su ruta y su evidencia. No es un acta de reunión: es el estado de las decisiones.
- **[02-solucion-tecnica.md](02-solucion-tecnica.md)** — Cómo funciona el ruteador (relato → hechos → reglas → ruta con fuente, o remisión a una persona), qué hace cada pieza, qué es alcance de demo y qué es roadmap.
- **[03-ejecucion-y-qa.md](03-ejecucion-y-qa.md)** — Entregables por orden, quién responde por cada uno, criterios de aceptación y cómo se mide.
- **[04-herramientas.md](04-herramientas.md)** — Las 5 piezas de datos/verificación (Croma, Firecrawl, TypeSafe/Jev, MotherDuck, ClickHouse): para qué sirven, cómo se demuestran y su estado (propuesto vs conectado/probado). Incluye la regla de credenciales.
- **[05-historias-usuario.md](05-historias-usuario.md)** — HU-01 a HU-04 con criterios Dado/Cuando/Entonces y mapeo a pantallas; riesgo primero, solo datos sintéticos.
- **[06-taxonomia-y-ruteo.md](06-taxonomia-y-ruteo.md)** — Clasificación y ruteo v0.1: flujo con filtro de peligro inmediato, cuatro ejes (tema, criticidad, urgencia P0–PX, siguiente acción), contrato de datos, reglas R01–R09 en orden, límites de herramientas y pruebas de aceptación sobre el banco CASO-001..060. Borrador de diseño, no protocolo de despacho ni decisión jurídica.
- **[casisticas/](casisticas/README.md)** — banco canónico de 60 casos sintéticos (matriz final) para el ruteador: `id | tema | pregunta | accion | ruta | no_hacer | referencias`, con fuentes oficiales verificadas. Markdown ([casos.md](casisticas/casos.md)) y JSONL ([casos.jsonl](casisticas/casos.jsonl)).
- **[diseno/](diseno/README.md)** — Mockups estáticos (SVG) de las cuatro pantallas de la demo, mapeados a las historias.
- **[agente/desi/](agente/desi/README.md)** — Base del agente «Desi» (handoff para Freddy): ADR del modelo (GPT-6 Luna vía Responses API), contratos JSON Schema (entrada/extracción/respuesta-UI), esqueleto de referencia AISLADO (OFF por defecto, adaptador mock), 8 fixtures sintéticos y un GATE ejecutable. Especificación + referencia, no despliegue.

## Convención de certeza

Se mantiene la del resto del repo:

- **Decidido / confirmado** — acordado por el equipo o leído en una fuente oficial.
- **Propuesta / recomendación** — sugerencia (de Claude o de un documento), no decisión del equipo.
- **Pendiente / no verificado** — falta cerrarlo o probarlo en vivo.

No tratar una propuesta como un hecho. No inventar decisiones nuevas aquí.

## Cómo mantener esta carpeta

1. Cuando una decisión cambie, edítala en `01-decisiones.md` con su nuevo estado y la ruta a la evidencia. No borres el histórico de `docs/`.
2. Cuando la solución técnica cambie, ajusta `02-solucion-tecnica.md` y revisa que el alcance de demo y el roadmap sigan separados.
3. Cuando un entregable se cierre o cambie de dueño, actualiza `03-ejecucion-y-qa.md`.
4. No metas aquí secretos, PII, datos reales, credenciales, URLs privadas ni citas de chats privados. Solo datos sintéticos de ejemplo.
5. Esta carpeta es un destilado: si crece más que `docs/`, está mal. Resumir y enlazar, no copiar.

## Mapa rápido a `docs/`

| Si buscas… | Ve a |
|---|---|
| Qué se decidió y qué sigue abierto | [`docs/2026-12-12-consenso-final.md`](../docs/2026-12-12-consenso-final.md) |
| Historias, pantallas y requisitos del hackatón | [`docs/producto-casos-de-prueba-y-requisitos.md`](../docs/producto-casos-de-prueba-y-requisitos.md) |
| De dónde salen los datos (Croma, datos abiertos) | [`docs/fuentes-de-datos-croma.md`](../docs/fuentes-de-datos-croma.md) |
| Qué trae LegalApp y qué le falta | [`docs/legalapp-datos-y-huecos.md`](../docs/legalapp-datos-y-huecos.md) |
| Protección de datos (Ley 1581) | [`docs/autorizacion-datos-personales.md`](../docs/autorizacion-datos-personales.md) |
| A quién le hablamos en el pitch | [`docs/jueces-del-track.md`](../docs/jueces-del-track.md) |
