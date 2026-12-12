---
title: "Jueces del track: Gabriel López D. y Johanna Sandoval Rincón"
date: 2026-12-12
tags: [jurados, pitch]
aliases: [Jueces del track]
---

# Jueces del track: Gabriel López D. y Johanna Sandoval Rincón

> [!NOTE]
> Investigación del 12-dic-2026 (antes de la apertura), pasada a Markdown. **[C]** confirmado (fuente abierta y leída) · **[I]** inferencia · **[NV]** no verificado. LinkedIn no se pudo leer (bloquea lectores automáticos): nada de abajo sale de los perfiles salvo el titular que muestra el buscador.
>
> En la [apertura](transcripciones/2026-12-12-apertura-reto-justicia.md) se confirmó en vivo que Gabriel es del **Ministerio de Justicia** (presenta «¿A qué puerta toco?») y Johanna del **Consejo Superior de la Judicatura** (presenta «Mis procesos al día»). Ambos eligen **un solo ganador entre los dos retos**.

## Resumen en 30 segundos

- **Johanna** viene del corazón operativo de la justicia digital: gerencia el proyecto Expediente Judicial Electrónico de la Rama Judicial. Va a preguntar «¿esto quién lo adopta, con qué documento y encaja con lo que ya existe?».
- **Gabriel** (muy probablemente) es arquitecto de IA empresarial con foco en GovTech: IA anclada en evidencia oficial, pruebas deterministas y «límites de lo que se afirma».
- Juntos premian lo mismo: **IA que cita su fuente, motor determinista separado del LLM, alcance honesto y algo que el Estado pueda adoptar sin crear un sistema paralelo.** [I]

## Johanna Sandoval Rincón

**Quién es**

- [C] Gerente del proyecto **Expediente Judicial Electrónico** de la Rama Judicial, División de Proyectos de Gestión Judicial (Consejo Superior de la Judicatura). Objetivo: centralizar la gestión documental de los expedientes a nivel nacional. Fuente: [Las mujeres de la transformación digital de la Rama Judicial](https://www.ramajudicial.gov.co/web/consejo-superior-de-la-judicatura/portal/inicio/-/asset_publisher/3CC8nxLS98RA/content/id/177551565) (sin año explícito, probablemente marzo de 2025). Lo confirmó ella misma en la apertura.
- [C] Formación: administradora de empresas, especialista en Evaluación y Gerencia de Proyectos, magíster en Gestión Pública (misma fuente).
- [C] Contexto de esa nota: reestructuración de la Unidad de Informática, capacitación a más de 17.000 servidores, concurso JusticIALab y uso de IA en gestión judicial.
- [NV] No encontré entrevistas, charlas ni citas suyas.

**Qué probablemente valora [I]**

- Que la solución **encaje con lo que ya existe** (no otro silo).
- Adopción real: quién la usa, cuánta capacitación pide, qué cambia en el día a día.
- Mirada de gerente de proyectos: alcance claro, fases, indicadores, sostenibilidad después del hackatón. En la apertura dijo: «esperamos que esto no se quede aquí».
- Reducir carga sobre despachos. En la apertura: 17.000 demandas por repartir solo en Bogotá.
- [C, apertura] «Entender la necesidad antes que irse a la ingeniería».

**Qué le puede no gustar [I]**

- Promesas de «IA que decide» o reemplaza al juez o al servidor.
- Ignorar protección de datos.
- Un demo bonito sin camino de adopción, o que asume acceso a sistemas internos cerrados.
- Confundir jurisdicciones. Ella misma aclaró en la apertura la diferencia entre Fiscalía y Rama Judicial.

## Gabriel López D.

**Quién es**

- [C, apertura] Representa al **Ministerio de Justicia** y presentó «¿A qué puerta toco?». Mencionó LegalApp como herramienta del Ministerio.
- [I fuerte] El usuario de GitHub **gabriellopezd** (mismo identificador que su LinkedIn) mantiene el repo público [Enterprise AI Architecture Lab](https://github.com/gabriellopezd/enterprise-ai-architecture-lab). No pude confirmar que sean la misma persona, pero coinciden el handle y el tema GovTech.
- [C] Ese repo se define como laboratorio de evidencia para el perfil **Enterprise AI Architect / Digital Transformation Architect**. Focos: arquitectura empresarial, IA, datos y conocimiento, seguridad y gobierno, DevSecOps y **GovTech e Infraestructura Pública Digital (DPI)**.
- [C] Trabajos recientes: grafo de conocimiento «Global GovTech» en Neo4j y un [GraphRAG «grounded»](https://github.com/gabriellopezd/enterprise-ai-architecture-lab/pull/10) (respuestas solo desde evidencia recuperada, con la fuente). Credencial Neo4j & GenAI del 27-sep-2026.
- [C] Estilo: separa «alcance implementado», «relevancia arquitectónica», «extensión futura» y **«límite de lo que se afirma» (claims boundary)**; usa componentes deterministas para que CI pruebe sin depender de un modelo pago.
- [NV] Cargo exacto actual.

**Qué probablemente valora [I]**

- **Grounding**: cada respuesta con el documento oficial del que sale, enlazado.
- **Arquitectura clara**: qué hace el LLM y qué hace un componente determinista, y por qué.
- Evidencia ejecutable: repo público limpio, pruebas, decisiones documentadas.
- Honestidad de alcance: decir qué NO hace el prototipo.
- Pensamiento de plataforma: conectarse a fuentes públicas (LegalApp, Croma, datos abiertos) en vez de construir de cero. Lo pidió en la apertura.

**Qué le puede no gustar [I]**

- «Un chatbot sobre PDFs» sin trazabilidad.
- Afirmaciones infladas («precisión del 99 %») sin cómo se midió.
- Complejidad que no responde a un caso de uso.

## Cómo ajustar el pitch para ellos [R]

> [!NOTE]
> La versión original de esta sección se escribió para una idea anterior (plazos de procesos policivos). Esta es la versión para la app que desescala problemas. Es recomendación de Claude, no decisión del equipo.

1. **Abrir con la persona y su caso** (el vecino a las 4 a. m.), no con la tecnología.
2. **Mostrar una respuesta con su fuente**: «Esto lo atiende la inspección de policía [ruta de LegalApp / artículo de la Ley 1801, enlace]». Le habla directo a Gabriel.
3. **Una diapositiva de arquitectura**: el LLM entiende y redacta; una **tabla de rutas determinista** (escrita a partir de LegalApp) decide la entidad; datos abiertos y Croma dan la sede. Decir que el LLM no inventa la entidad.
4. **Una línea de «qué no hace»**: no da asesoría legal, no representa, no cambia la prioridad de la entidad; las competencias se validan con abogado.
5. **Camino de adopción para Johanna**: quién lo usaría mañana (Ministerio de Justicia sobre LegalApp, casas de justicia, personerías) y el puente con su reto: un problema cotidiano bien enrutado es un proceso que no llega a un despacho.
6. **Repo público con pruebas** de la tabla de rutas (por ejemplo: «ruido de noche en Bogotá» → entidad esperada).

## Preguntas que probablemente harán [I]

- **Johanna:** «¿Quién mantiene esto después del domingo?», «¿Cómo protege los datos personales?», «¿Qué pasa si la ruta está mal?»
- **Gabriel:** «¿De dónde sale la respuesta?», «¿Cómo evaluaron que no alucina?», «¿Qué parte es determinista y cuál es modelo?», «¿Qué agregan sobre LegalApp?»

Tener una respuesta de una frase para cada una.

## Fuentes (consultadas el 12-dic-2026)

- Rama Judicial, [Las mujeres de la transformación digital de la Rama Judicial](https://www.ramajudicial.gov.co/web/consejo-superior-de-la-judicatura/portal/inicio/-/asset_publisher/3CC8nxLS98RA/content/id/177551565)
- Rama Judicial, [ABC lineamientos del expediente judicial](https://www.ramajudicial.gov.co/documents/10635/155269343/UTDI_SGDE_ABC_V6.pdf/e39fd0b2-501d-bb2c-9ed6-e2c911b07f7a?t=1722977224166) (contexto, no leído completo)
- GitHub gabriellopezd, [Enterprise AI Architecture Lab](https://github.com/gabriellopezd/enterprise-ai-architecture-lab) y [PR 10](https://github.com/gabriellopezd/enterprise-ai-architecture-lab/pull/10)
- Página del evento (no publica jurados ni criterios): https://luma.com/colombia-nrei
- LinkedIn (no legibles sin sesión): https://www.linkedin.com/in/gabriellopezd/ · https://www.linkedin.com/in/johannasandovalrincon/

---

Related: [Apertura del reto](transcripciones/2026-12-12-apertura-reto-justicia.md) · [Consenso](2026-12-12-consenso-final.md) · [Lo que sabemos hasta ahora](2026-12-12-insights-de-las-dos-reuniones.md)
