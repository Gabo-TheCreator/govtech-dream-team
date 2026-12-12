# 00 — Fuentes oficiales y evidencia de demanda

Catálogo de fuentes citadas en el banco de casos y evidencia pública de demanda. Las fuentes se identifican por **código** (el mismo que aparece en la columna `referencias` de [`casos.md`](casos.md) / [`casos.jsonl`](casos.jsonl)).

> **Certeza.** Todas las URLs de abajo se verificaron en vivo el **2026-12-12** desde el entorno de trabajo (código HTTP real). Donde un enlace no respondió o cambió, queda marcado con su estado y la corrección aplicada. Esto es material de prueba sintético: **la competencia exacta de cada caso se valida con abogado** antes de operar con usuarios reales.

## Catálogo de fuentes (código → título → URL)

| Código | Título | Estado (2026-12-12) |
|---|---|---|
| ICBF | ICBF: preguntas frecuentes por trámite y Línea 141 | ⚠️ no verificado desde este entorno (timeout de red hacia icbf.gov.co; reintentar) |
| INC | ICBF: incumplimiento de cuota de alimentos pactada en acta/sentencia | ⚠️ no verificado (mismo host icbf.gov.co) |
| REV | LegalApp: Revisión de alimentos si cambia la situación económica | ✅ 200 |
| AUM | LegalApp: Aumento de cuota de alimentos | ✅ 200 |
| CUS | LegalApp: Fijación de custodia | ✅ 200 |
| VIS | ICBF: Fijación de Visitas | ⚠️ no verificado (host icbf.gov.co) |
| CON | LegalApp: Solicitud de conciliación | ✅ 200 |
| VIO | Bogotá: rutas si eres víctima de violencia | ✅ 200 |
| MUJ | Secretaría Distrital de la Mujer: Ruta Mujer / Casas de Justicia | ✅ 200 |
| RUM | Bogotá: ruta única de atención a mujeres víctimas (feminicidio) | ✅ 200 |
| VEC | LegalApp: conflictos de convivencia con vecinos | ✅ 200 |
| RUI | LegalApp: exceso de ruido | ✅ 200 |
| ARR | LegalApp: restitución por incumplimiento del arriendo | ✅ 200 |
| SAL | Supersalud: canales de atención | ✅ 200 |
| SER | SSPD: disposiciones servicios públicos domiciliarios (Concepto 76/2024) | ✅ 200 |
| SIC | SIC Facilita | ✅ 200 |
| TEL | CRC Resolución 5050/2016 (compilación SSPD) | ✅ 200 (mismo normograma que SER) |
| BTE | Bogotá Te Escucha | ✅ 200 |
| PER | Personería de Bogotá — Tutelas en línea | ✅ 200 |
| ALU | Bogotá: reporta alumbrado público | ✅ 200 |
| ESP | Bogotá: denunciar invasión del espacio público (2026) | ✅ 200 |
| SED | Secretaría Distrital de Seguridad, Convivencia y Justicia — servicio al público | ✅ 200 |
| ANI | Bogotá: canales para reportar maltrato animal | ✅ 200 |
| DAT | SIC: Delegatura de Protección de Datos Personales (FAQ) | ✅ 200 |
| GAU | Policía Nacional: portafolio de servicios GAULA | ✅ 200 |
| MBU | Fiscalía: servicios de información al ciudadano (incluye Mecanismo de Búsqueda Urgente) | 🔧 corregido — el PDF original (`.../wp-content/uploads/...MBU.pdf`) da **404**; se enlaza la página viva de servicios de la Fiscalía (200). Caso e ID intactos |
| FIS | Fiscalía: canal oficial para presentar denuncia | ✅ 200 |
| SEG | Fiscalía: consulta oficial de denuncia | ✅ 200 |
| LAB | LegalApp: salarios o prestaciones impagos | ✅ 200 |
| LIQ | LegalApp: liquidación de contrato laboral | ✅ 200 |
| LCO | LegalApp: relación laboral sin contrato firmado | ✅ 200 |

Las URLs exactas (con ruta completa) viven en [`_build/fuentes.json`](_build/fuentes.json) y se copian a cada registro de [`casos.jsonl`](casos.jsonl) en el campo `fuentes[].url`.

### Notas de corrección de enlaces

- **MBU (CASO-036):** el PDF del Mecanismo de Búsqueda Urgente alojado en `fiscalia.gov.co/colombia/wp-content/uploads/...` redirige y termina en **404** (el segmento `/colombia/` se pierde). No se sustituye el caso ni se renumera: se conserva el código `MBU` y se apunta a la página oficial viva de *Servicios de información al ciudadano* de la Fiscalía (verificada 200), que es la puerta institucional para activar el MBU. La ruta del caso (contactar de inmediato a Fiscalía/autoridad judicial, sin esperar 72 horas) no cambia.
- **ICBF / INC / VIS (host `icbf.gov.co`):** no respondieron desde este entorno (timeout de conexión, incluida la home). Es un bloqueo de red/WAF hacia la salida de este host, **no evidencia de que la página esté caída**. Quedan marcadas `no verificado` para reintentar desde otra red antes de la demo; los códigos y casos se conservan.

## Evidencia de demanda (contexto, no ranking)

Estas fuentes **contextualizan** por qué los temas del banco son frecuentes. No son un ranking ni asesoría; son señales de patrón de uso de los canales públicos.

- **DEM1 — Caracterización de usuarios de Casas de Justicia (Secretaría Distrital de Seguridad, 2025).** ✅ 200. Documento oficial que caracteriza quién usa las Casas de Justicia de Bogotá y para qué; sustenta que familia, convivencia y conflictos de vivienda/arriendo concentran buena parte de la consulta ciudadana presencial. URL: `scj.gov.co/.../Caracterización...2025 vf_.pdf#page=21`.
- **DEM2 — Bogotá: denuncias más comunes en Casas de Justicia.** ✅ 200. Reporte distrital sobre los motivos de consulta más frecuentes; se usa además como contexto de ruta en los casos de arriendo (CASO-026, CASO-028).
- **DEM3 — DANE, Encuesta de Convivencia y Seguridad Ciudadana (ECSC).** ✅ 200. Fuente estadística oficial de victimización y problemas de convivencia; respalda el peso de convivencia, hurto y violencias en la demanda ciudadana.
- **FAQ oficiales como señal de patrón.** Las preguntas frecuentes de ICBF, Supersalud, SIC y LegalApp indican qué dudas se repiten lo suficiente como para merecer una respuesta oficial estandarizada; por eso el banco cubre alimentos, custodia, visitas, EPS, garantías y convivencia.

> **Lo que NO afirmamos.** No damos cifras puntuales de volumen por tema sin la fuente exacta a la vista. Donde el equipo quiera una cifra para la demo (p. ej. «N consultas de alimentos en 2025»), debe extraerse y citarse directamente de DEM1/DEM2/DEM3 con página; aquí se deja como **contexto verificado de existencia**, no como dato numérico cerrado.
