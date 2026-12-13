# 03 · Ejecución y QA

Qué hay que entregar, en qué orden, quién responde por cada cosa y cómo se sabe que quedó bien. Sale del mapa de acción del [README](../README.md) y de los [requisitos del hackatón](../docs/producto-casos-de-prueba-y-requisitos.md#5-requisitos-del-hackatón). Las casillas marcadas en el README mandan sobre el estado.

## Entregables por orden (hasta el domingo 1:00 p. m.)

| Cuándo | Entregable | Dueño | Estado |
|---|---|---|---|
| Sáb 3:00 p. m. | Registro del proyecto en la plataforma | No asignado | Por confirmar |
| Sáb 3–5 p. m. | Link público del producto: sin registro, sirve en celular | Ingeniería (Esteban, Freddy) | Pendiente |
| Sáb 3–5 p. m. | Sedes con coordenadas (directorio base) | Ingeniería | Pendiente |
| Sáb 3–5 p. m. | Flujo de la demo con los 4 casos, pantalla a pantalla | Producto (Gabriel) | Pendiente |
| Sáb 3–5 p. m. | Confirmar con mentores: formato de entrega, fuentes propias permitidas, de dónde salen los casos del jurado | Business (Juan Felipe) | Pendiente |
| Sáb 5:00 p. m. | **Prototipo inicial: algo vivo en el link** (hito del evento) | Todos | Pendiente |
| Sáb 5–7 p. m. | Chat en lenguaje natural: mensaje → ficha del caso → tipo | Ingeniería | Pendiente |
| Sáb 5–7 p. m. | Directorio único de rutas y sedes, en caché | Ingeniería | Pendiente |
| Sáb 5–7 p. m. | 8–10 rutas escritas a mano citando LegalApp | Business | Pendiente |
| Sáb 5–7 p. m. | Pantallas en Claude Design, compartidas con el equipo | Producto | Pendiente |
| Sáb 7 p. m.–12 a. m. | Entidad competente con su fuente (ruta o norma) | Ingeniería | Pendiente |
| Sáb 7 p. m.–12 a. m. | Mapa de la sede más cercana, con horario y correo | Ingeniería | Pendiente |
| Sáb 7 p. m.–12 a. m. | Rutas validadas con el mentor abogado | Business | Pendiente |
| Sáb 7 p. m.–12 a. m. | Textos en lenguaje claro: avisos, pasos, botones | Producto | Pendiente |
| Madrugada | Un caso de punta a punta: el vecino ruidoso | Todos | Pendiente |
| Madrugada | Borrador del derecho de petición (la persona lo envía) | Ingeniería | Pendiente |
| Madrugada | Urgencia / falta de certeza: botón de llamar y remisión a una sede | Ingeniería | Pendiente |
| Dom 7–9 a. m. | Mapa de calor con datos de semilla, anónimos | Ingeniería | Pendiente |
| Dom 7–9 a. m. | Los 4 casos aciertan: arriendo, deuda, ruido, robo | Todos | Pendiente |
| Dom 7–9 a. m. | Guion del video (máximo 2 min, con demo) | Producto + Business | Pendiente |
| Dom 7–9 a. m. | Prueba con gente de fuera del equipo, con casos que no escribimos | Producto | Pendiente |
| Dom 7–9 a. m. | Quién opera la herramienta después del hackatón | Business | Pendiente |
| Dom 9:00 a. m. | Congelar funciones; de ahí en adelante solo arreglos | Todos | Pendiente |
| Dom 9–10:30 a. m. | Repositorio público con README al día | Ingeniería | Pendiente |
| Dom 9–10:30 a. m. | Pitch deck, criterio por criterio | Business + Producto | Pendiente |
| Dom 9–10:30 a. m. | Probar el link en otro celular, sin el equipo al lado | Todos | Pendiente |
| Dom 10:30 a. m.–1 p. m. | Grabar y editar el video | Producto | Pendiente |
| Dom antes de 1:00 p. m. | **Una persona sube todo: video, link y pitch deck** | No asignado | Pendiente |

> Owners: los frentes (Business = Juan Felipe, Producto = Gabriel, Ingeniería = Esteban y Freddy) están confirmados en el README. El reparto interno de ingeniería lo deciden Esteban y Freddy; aquí no se asigna por persona. «No asignado» = el README no nombra responsable todavía.

## Criterios de aceptación

Mínimos para que la demo cuente como lista:

- **La puerta en menos de 2 minutos:** de la pantalla de inicio a «a quién le toca» en dos o tres toques.
- **Cada respuesta cita su fuente:** ruta de LegalApp o artículo de la norma, visible.
- **Aviso siempre a la vista:** «Esto es orientación, no asesoría jurídica».
- **Abre sin registro y sirve en celular.**
- **Sin certeza → remite a una persona**, no adivina.
- **Un caso de punta a punta** (vecino ruidoso) funciona completo: entidad → sede → borrador → llamar.
- **Los 4 casos del jurado aciertan** la puerta esperada (hipótesis validada con abogado): arriendo, deuda, cuota de alimentos / convivencia, robo.
- **El link no se cae** durante la ventana de evaluación.

Las puertas esperadas por caso y las formas de probar cada uno (clara, coloquial, con el dato escondido) están en [Producto, §3](../docs/producto-casos-de-prueba-y-requisitos.md#3-lo-que-además-va-a-probar-el-jurado).

## Cómo se mide

- **Aciertos:** correr la lista de casos (los 4 del jurado más las historias de la demo, cada uno en tres redacciones) y reportar «acierta X de Y». Ese número va al deck y al video. No inventar el número: se mide el domingo con la lista real.
- **Tiempo a la puerta:** contar toques/segundos de inicio a capa 1 en el caso principal.
- **Prueba externa:** gente de fuera del equipo prueba el link con casos que nadie escribió; se anota qué falló.

**No usar métricas inventadas.** Toda cifra del pitch necesita fuente o medición; si no hay, no se dice (ver [Fuentes de datos](../docs/fuentes-de-datos-croma.md) y [Jueces del track](../docs/jueces-del-track.md)).

## Cómo nos califican (referencia)

| Criterio | Peso | Con qué lo respondemos |
|---|---|---|
| Pertinencia | 30 % | La historia principal y los 4 ejemplos de la página, acertados |
| Viabilidad | 25 % | Rutas desde LegalApp + datos abiertos, y quién lo opera después |
| Impacto | 25 % | Cuántos casos acierta (medido); sirve sin registro y en celular |
| Ejecución | 20 % | Link que no se cae y video claro |

Detalle: [Producto, §5 «Cómo se califica»](../docs/producto-casos-de-prueba-y-requisitos.md#cómo-se-califica).

## Bloqueos y riesgos conocidos

- **Repositorio privado:** el hackatón exige que el código sea público durante el evento. Falta hacerlo público (revisando antes qué contiene) y decidir cuándo. Ver [01-decisiones.md](01-decisiones.md).
- **Competencia jurídica sin validar:** las puertas esperadas son hipótesis hasta que el mentor abogado las confirme. Un acierto mal validado se cae en preguntas del jurado.
- **LegalApp sin API de competencia:** por eso las rutas se escriben a mano. Si el extractor falla, el plan B es el JSON manual de 8–10 rutas.
- **Topes de Croma (plan gratis):** cachear todo; nada en vivo durante la demo.
- **Quién sube la entrega y quién registra el proyecto:** sin dueño asignado en el README. Asignarlo pronto.
