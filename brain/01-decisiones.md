# 01 · Decisiones

Estado de las decisiones del proyecto. Cada fila trae su ruta a la evidencia en `docs/`. No hay citas de chats privados: solo lo que quedó escrito en los documentos.

Convención: **Decidido** (acordado por el equipo o leído en fuente oficial) · **Propuesta** (recomendación, no decisión) · **Pendiente** (falta cerrarlo o probarlo).

## Decidido

| # | Decisión | Evidencia |
|---|---|---|
| 1 | El producto es una aplicación para **desescalar problemas**: la persona cuenta su problema con sus palabras, la app le dice a qué puerta tocar, le muestra la sede más cercana, le arma el derecho de petición y le ayuda a hacer seguimiento. No representa a nadie. | [Consenso, «En una frase»](../docs/2026-12-12-consenso-final.md) |
| 2 | Reto: «¿A qué puerta toco?» (Ministerio de Justicia). Complementa a **LegalApp**, que ya tiene las rutas pero no es conversacional. | [Consenso, decisión 1](../docs/2026-12-12-consenso-final.md#decidido) |
| 3 | Persona inicial: el vecino ruidoso a las 4 a. m. La demo prueba además los ejemplos del jurado: arriendo, deuda, ruido y robo del celular. | [Consenso, decisión 2](../docs/2026-12-12-consenso-final.md#decidido) |
| 4 | Cuatro capas: 1) entidad competente, 2) sede más cercana con horario y correo PQR, 3) borrador del derecho de petición, 4) seguimiento. | [Consenso, decisión 3](../docs/2026-12-12-consenso-final.md#decidido) |
| 5 | Tres niveles de uso: individual, comunidad (JAC, pliegos) y panorama para entidades (mapa de calor y alertas). | [Consenso, decisión 4](../docs/2026-12-12-consenso-final.md#decidido) |
| 6 | **Solo enrutamos.** No representamos ni vamos a audiencias; el ciudadano envía su propia petición. | [Consenso, decisión 5](../docs/2026-12-12-consenso-final.md#decidido) |
| 7 | No cambiamos la prioridad dentro de la entidad; a lo sumo marcamos el caso como prioritario en el asunto. | [Consenso, decisión 6](../docs/2026-12-12-consenso-final.md#decidido) |
| 8 | Riesgo para la vida (violencia, amenazas, DD. HH.): botón de llamada inmediata y, con ubicación, la policía más cercana. | [Consenso, decisión 7](../docs/2026-12-12-consenso-final.md#decidido) |
| 9 | Autorización de datos con un check antes de usar la app (Ley 1581). | [Consenso, decisión 9](../docs/2026-12-12-consenso-final.md#decidido) · [Autorización de datos](../docs/autorizacion-datos-personales.md) |
| 10 | Pitch: «aplicación para desescalar», no «de quejas». | [Consenso, decisión 10](../docs/2026-12-12-consenso-final.md#decidido) |
| 11 | **Entrega: domingo 13 antes de la 1:00 p. m.** Video obligatorio de máximo 2 min, link obligatorio, pitch deck opcional (se hace). Confirmado el 12-dic en la página oficial. | [README, «Entrega»](../README.md) · [Consenso, decisión 11](../docs/2026-12-12-consenso-final.md#decidido) |
| 12 | **Identificador de la persona: cédula**, como cuenta sin registro ni contraseña, decidido en las reuniones del equipo. Sin foto de la cédula (mete fricción). | [Autorización de datos](../docs/autorizacion-datos-personales.md) · [Consenso, decisión 8 y «Lo que choca»](../docs/2026-12-12-consenso-final.md) |
| 13 | **Marca: el logo es el nudo y la mascota es el cóndor.** El logo es el símbolo tricolor de un trazo, «un nudo que se suelta» ([sistema de diseño](diseno/sistema/README.md)). El cóndor es la mascota (protege; autoridad y justicia): se usa en el video, en el perfil de WhatsApp y en las ilustraciones, y no reemplaza al logo. Decidido por Freddy el 13-dic a las 12:36 a. m. | [Acuerdos de identidad](../docs/2026-12-12-acuerdos-identidad-y-datos.md) |

> Nota sobre la decisión 12: documentos anteriores (`docs/`) la dejan registrada como abierta entre cédula y celular; el equipo la cerró en reunión a favor de **cédula**. Las recomendaciones técnicas sobre cómo manejar la cédula con cuidado siguen en [02-solucion-tecnica.md](02-solucion-tecnica.md) y en la [Autorización de datos](../docs/autorizacion-datos-personales.md).

## Propuesta (recomendación, falta que el equipo la confirme)

| Tema | Recomendación | Evidencia |
|---|---|---|
| Reparto demo / roadmap | Lo que el jurado pidió con sus palabras (lenguaje natural, a dónde ir, mapa) va en la demo; SMS/WhatsApp de ida y vuelta, MCP para asistentes, buzón propio, casos de comunidad y tablero con datos reales van al roadmap. | [Consenso, «Alcance de la demo»](../docs/2026-12-12-consenso-final.md#alcance-de-la-demo) |
| Radicar por la persona | La app abre el correo ya escrito y la persona pulsa enviar, para que no haya representación. | [Consenso, «Lo que choca»](../docs/2026-12-12-consenso-final.md) |
| Rutas | Escribir a mano 8 a 10 rutas citando LegalApp, porque LegalApp no tiene API pública verificada para la competencia. | [Fuentes de datos, fila 1](../docs/fuentes-de-datos-croma.md) · [LegalApp](../docs/legalapp-datos-y-huecos.md) |
| Cédula en la demo | Recomendación técnica: no almacenar la cédula en la demo (o guardarla cifrada y nunca completa en pantalla); validar la identidad con código SMS antes de mostrar casos anteriores; no prometer verificación contra la Registraduría. | [Autorización de datos, «Cuidados con la cédula»](../docs/autorizacion-datos-personales.md) |
| Marca y sistema de diseño | Nombre «Desenredo», azul `#3366CC` para la interfaz. El logo (nudo) y la mascota (cóndor) ya están decididos (decisión 13). Tipografía, lema y línea de respaldo siguen abiertos. | [Sistema de diseño](diseno/sistema/README.md) |

## Pendiente de decidir o verificar

- [ ] Reparto demo/roadmap: confirmarlo el equipo.
- [ ] Palabra única para lo que registra la persona: ¿caso, reporte o incidente?
- [ ] Si se pueden usar fuentes propias de business (Defensoría, encuesta de percepción). Preguntar a la organización.
- [ ] Si al sumarse un vecino («a mí también») cambia la urgencia o solo la visibilidad.
- [ ] Quién operaría la herramienta después del hackatón (viabilidad, 25 % de la nota).
- [ ] Cifra del 55 % de población sin internet o con poco uso: buscar fuente o no usarla.
- [ ] La competencia de cada ruta: **validar con abogado** antes de afirmarla.
- [ ] Hacer público el repositorio durante el evento (requisito del hackatón) y revisar antes qué contiene.
- [ ] Confirmar que el registro del proyecto (sábado 3:00 p. m.) quedó hecho.

Detalle y contexto: [Consenso, «Pendiente de decidir»](../docs/2026-12-12-consenso-final.md#pendiente-de-decidir) y [Producto, «Pendiente»](../docs/producto-casos-de-prueba-y-requisitos.md#pendiente).
