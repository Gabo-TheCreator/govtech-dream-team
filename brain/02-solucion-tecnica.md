# 02 · Solución técnica

Cómo funciona el producto por dentro. Separa lo que entra en la demo de lo que es roadmap, y dice qué pieza hace qué. El detalle de datos está en [Fuentes de datos](../docs/fuentes-de-datos-croma.md) y [LegalApp](../docs/legalapp-datos-y-huecos.md).

## El contrato del ruteador

La regla que ordena todo: **relato → hechos → reglas → ruta con su fuente, o remisión a una persona.**

1. **Relato.** La persona escribe o dicta su problema con sus palabras, sin registro previo.
2. **Hechos.** El LLM entiende el relato y saca los hechos del caso (qué pasó, dónde, si hay urgencia, qué datos faltan). Si falta un dato clave, hace **una sola** pregunta para aclarar.
3. **Reglas.** Una **tabla de rutas determinista** —escrita a mano a partir de LegalApp y validada con abogado— decide la entidad competente. El LLM no inventa la entidad: solo entiende y redacta.
4. **Ruta con fuente.** Cada respuesta dice de dónde sale: la ruta de LegalApp o el artículo de la norma (por ejemplo, Ley 1801 de 2016 para convivencia). Sin fuente, no se afirma.
5. **Humano cuando no hay certeza.** Si el caso no encaja en ninguna regla con confianza, la app lo dice y **remite a una persona** (casa de justicia, consultorio jurídico, línea). No adivina. El jurado lo pide con esas palabras.

Esta separación (LLM que entiende y redacta vs. componente determinista que decide) es exactamente lo que valoran los dos jueces del track. Ver [Jueces del track](../docs/jueces-del-track.md).

## Las cuatro capas

1. **A quién le toca** — la entidad competente, el porqué en una línea y su fuente (ruta de LegalApp o norma).
2. **Dónde queda** — la sede más cercana en el mapa, con horario, teléfono y correo PQR, y botones de llamar y cómo llegar.
3. **Tu petición lista** — el borrador del derecho de petición ya escrito con el problema de la persona. **La app no radica: la persona lo envía** (idealmente, abriendo el correo ya escrito y pulsando enviar).
4. **En qué va** — qué se envió, a quién, cuándo deberían responder y el aviso cuando lleguen la respuesta.

### Regla de orden de las sedes

La sede se elige **primero por competencia, luego por cercanía**. Primero se filtra por el tipo de institución que corresponde a la ruta (p. ej. «Inspección de Policía», «Comisaría de Familia»); solo entre esas se escoge la más cercana por lat/long. Nunca al revés: la sede más cercana que no sea competente no sirve.

## Qué entra en la demo y qué es roadmap

Tomado del [Consenso, «Alcance de la demo»](../docs/2026-12-12-consenso-final.md#alcance-de-la-demo) (el reparto es recomendación por confirmar).

| En la demo | Roadmap / segundo canal |
|---|---|
| Chat web en lenguaje natural | SMS y WhatsApp de ida y vuelta |
| Entidad competente con su fuente (ruta de LegalApp o norma) | MCP para usuarios de ChatGPT, Gemini o Claude |
| Mapa con la sede más cercana, horario y correo | Buzón propio que recibe la respuesta de la entidad |
| Borrador del derecho de petición | Casos de comunidad y «a mí también» |
| Botón de llamar (y 123 si hay riesgo) | Tablero de entidades con datos reales |
| Mapa de calor con datos de semilla, anonimizado | |

## Roles de las piezas de datos e IA

- **LLM** — entiende el relato, extrae hechos, redacta en lenguaje claro y arma el borrador del derecho de petición. **No decide la entidad.**
- **Tabla de rutas determinista** — decide la entidad competente a partir de los hechos. Es código y datos propios (8 a 10 rutas escritas a mano citando LegalApp), probable, y validable con abogado. Es el corazón de la trazabilidad.
- **Croma** — acceso programático a fuentes oficiales colombianas: normas con texto (Función Pública, para citar el artículo), directorio de entidades con coordenadas y contacto (SIGEP), correos de juzgados (Rama Judicial), y seguimiento de casos (Fiscalía, RNMC). También un extractor web (`/global/extract`) por si hay que leer una página de ruta de LegalApp. Plan gratis con tope de peticiones: **cachear todo**, no llamar en cada mensaje. Ver [Fuentes de datos](../docs/fuentes-de-datos-croma.md).
- **Firecrawl / extracción web** — herramienta de rastreo/extracción para traer contenido de páginas que no tienen API limpia (p. ej. el apartado «¿Dónde acudir?» de una ruta de LegalApp, que viene en HTML). Se usa **una sola vez** para poblar los datos, no en vivo durante la demo.
- **Jev** — juicio tipado al estilo «System One»: convierte el relato y el estado de la app en decisiones tipadas (hay urgencia / no; el caso encaja en la ruta X con confianza alta / bajo / nula → remitir a humano). Útil para que la decisión de enrutar sea verificable y no una salida libre del LLM.
- **LegalApp** — origen de las rutas y de ~30.500 instituciones con lat/long y contacto. **No tiene API pública verificada para la competencia**; en el pitch se dice «partimos de las rutas de LegalApp», no «usamos LegalApp por API». Huecos y cómo cubrirlos: [LegalApp](../docs/legalapp-datos-y-huecos.md).

> **Una sola base, opcional.** El directorio de rutas y sedes puede vivir en una única base cacheada en el repo (JSON o SQLite), poblada una vez desde LegalApp + datos abiertos + Croma. Es opcional: si no alcanza, basta un JSON de las 8–10 rutas de la demo. Lo que no se hace es consultar fuentes externas en vivo durante la presentación.

## Datos personales: cómo lo trata la solución

- Autorización con un check **sin premarcar** antes del primer mensaje (Ley 1581). Texto listo en [Autorización de datos](../docs/autorizacion-datos-personales.md).
- **Recomendación técnica para la demo:** no almacenar la cédula en la demo si no es imprescindible; si se guarda, cifrada y nunca completa en pantalla (`•••• 4567`). La cédula no se valida contra la Registraduría: no prometer verificación de identidad en el pitch.
- Datos de terceros que aparezcan en el relato (el vecino, etc.): pedir a la persona no poner nombres ni direcciones de otros, y que el modelo los quite antes de guardar.
- **Mapa de calor:** dos tablas separadas (casos vs. agregados); el tablero lee solo agregados, por zona grande y tema de categoría cerrada, periodo semanal/mensual, y oculta las celdas con menos de 5 casos. **Datos solo sintéticos / de semilla en la demo.**
- Todo lo jurídico: **validar con abogado** antes de operar con usuarios reales.

## Lo que no hay que prometer en el pitch

- «Usamos LegalApp por API» → no existe API pública verificada; decir «partimos de las rutas de LegalApp».
- «Mapa de calor por barrio con datos oficiales» → los oficiales llegan a municipio; el detalle fino sale de las consultas anonimizadas de la propia app.
- «Verificamos la identidad» → la cédula no se valida contra la Registraduría.
- «Precisión del 99 %» o cualquier métrica sin explicar cómo se midió.

Detalle de cada afirmación: [Fuentes de datos, «Lo que no hay que prometer»](../docs/fuentes-de-datos-croma.md) y [Jueces del track](../docs/jueces-del-track.md).
