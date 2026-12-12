# 05 — Historias de usuario

Cuatro historias de la demo de «¿A qué puerta toco?», cada una con criterios **Dado / Cuando / Entonces** y **mapeo a pantallas** (ver los mockups en [`diseno/`](diseno/README.md)). Se mantiene la convención de certeza del repo.

> [!IMPORTANT]
> - **Prioridad de riesgo:** si el relato tiene señales de riesgo (violencia, amenaza, urgencia), el flujo de orientación **muestra primero el riesgo** y el canal inmediato (p. ej. línea de emergencia) **antes** de cualquier ruta administrativa.
> - **Solo datos sintéticos.** Si una pantalla muestra una cédula, es **ficticia**. Nada de PII ni datos reales.
> - **La app no radica.** Genera y ayuda a enviar; no simula que el Estado ya recibió.

## Pantallas (referencia para el mapeo)

| ID | Pantalla |
|---|---|
| P1 | Contar el caso (entrada del relato) |
| P2 | Ruta / puerta competente (resultado + riesgo si aplica) |
| P3 | Sede competente en el mapa (horario, qué llevar, contacto) |
| P4 | Borrador de la petición (revisar y enviar, sin radicar) |
| P5 | Siguiente paso / seguimiento (demo) |

Los mockups P1–P4 están diagramados en [`diseno/pantallas-hu.svg`](diseno/pantallas-hu.svg) (HU-01→P1/P2, HU-02→P3, HU-03→P4, HU-04→P5 descrito).

---

## HU-01 — Contar el caso y recibir ruta/cita o derivación

**Como** persona con un problema cotidiano (vecino ruidoso, arriendo, deuda, robo del celular),
**quiero** contar lo que me pasa en mis palabras,
**para** que me digan a qué puerta tocar o, si no aplica, a dónde me derivan.

- **Dado** que escribo o dicto mi relato en lenguaje natural (P1),
  **cuando** el ruteador clasifica el caso con confianza suficiente,
  **entonces** la app muestra **la ruta/puerta competente** con su **fuente oficial** (P2).
- **Dado** un relato con **señal de riesgo** (p. ej. amenaza),
  **cuando** se procesa,
  **entonces** P2 muestra **primero el riesgo** y el **canal inmediato** antes de la ruta administrativa.
- **Dado** un relato ambiguo o fuera de alcance (confianza baja/nula),
  **cuando** el ruteador no puede enrutar con seguridad,
  **entonces** la app **no inventa**: deriva a una **persona / canal oficial** y lo dice explícito.

**Pantallas:** P1 → P2.

---

## HU-02 — Encontrar la sede competente (antes de medir cercanía)

**Como** persona que ya sabe qué puerta le toca,
**quiero** encontrar la sede correcta,
**para** ir al lugar que **sí** puede atender mi caso y saber qué llevar.

- **Dado** que tengo una ruta/puerta (de HU-01),
  **cuando** busco dónde ir,
  **entonces** la app filtra **primero por competencia** (el tipo de entidad que corresponde a la ruta) y **solo entre esas** elige la **más cercana** por ubicación (P3). Nunca al revés.
- **Dado** que se muestra la sede,
  **cuando** la abro,
  **entonces** veo **horario, contacto/correo PQR y qué llevar**, con botones de **llamar** y **cómo llegar**.
- **Dado** que no hay sede competente cercana con datos verificados,
  **cuando** no se puede elegir una,
  **entonces** la app muestra el **canal oficial no presencial** y lo marca como alternativa, sin forzar una sede incorrecta.

**Pantallas:** P2 → P3.

---

## HU-03 — Generar y revisar el borrador de la petición (sin radicar)

**Como** persona que debe presentar un derecho de petición,
**quiero** un borrador ya redactado con mi caso,
**para** revisarlo y enviarlo yo mismo.

- **Dado** que tengo la ruta y la entidad (HU-01/02),
  **cuando** pido el documento,
  **entonces** la app genera un **borrador del derecho de petición** con el problema de la persona y la entidad destino (P4).
- **Dado** que el borrador está en pantalla,
  **cuando** lo reviso,
  **entonces** puedo **editarlo** antes de nada; la app deja claro que **esto es un borrador**.
- **Dado** que decido enviarlo,
  **cuando** pulso enviar,
  **entonces** la app **abre el correo/canal oficial ya escrito** para que **la persona lo envíe**. **La app no radica** ni confirma recepción del Estado.

**Pantallas:** P3/P2 → P4.

---

## HU-04 — Consultar el siguiente paso / seguimiento (demo)

**Como** persona que ya envió (o va a enviar) su petición,
**quiero** saber qué sigue y cuándo,
**para** no perderme en los tiempos y en el trámite.

- **Dado** que generé/envié mi borrador (HU-03),
  **cuando** entro a seguimiento (P5),
  **entonces** la app muestra el **siguiente paso** y el **plazo de referencia** de esa ruta, con su fuente.
- **Dado** que es una demo,
  **cuando** veo el estado,
  **entonces** la app **no simula** que ya fue radicado ni inventa una respuesta del Estado: muestra pasos y plazos, no un trámite real en curso.
- **Dado** que una función de seguimiento aún no existe en la demo (p. ej. recordatorios automáticos, estado real del expediente),
  **cuando** aparece,
  **entonces** se marca claramente como **alcance futuro (roadmap)**, no como algo que ya hace, y solo si **consta** en decisiones/roadmap.

**Pantallas:** P4 → P5.

---

## Trazabilidad

| HU | Decisión/consenso de respaldo | Solución técnica |
|---|---|---|
| HU-01 | [consenso, ruta + derivación](../docs/2026-12-12-consenso-final.md) | [relato→hechos→reglas→ruta](02-solucion-tecnica.md) |
| HU-02 | [consenso, capa «dónde queda»](../docs/2026-12-12-consenso-final.md) | [regla de orden de sedes](02-solucion-tecnica.md) |
| HU-03 | [consenso, borrador sin radicar](../docs/2026-12-12-consenso-final.md) | [borrador, no radica](02-solucion-tecnica.md) |
| HU-04 | [consenso, seguimiento (alcance demo)](../docs/2026-12-12-consenso-final.md) | [alcance demo vs roadmap](02-solucion-tecnica.md) |

Requisitos y casos de prueba completos del hackatón: [`docs/producto-casos-de-prueba-y-requisitos.md`](../docs/producto-casos-de-prueba-y-requisitos.md).
