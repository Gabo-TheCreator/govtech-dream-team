---
title: "Fuentes de datos para ¿A qué puerta toco? (Croma y datos abiertos)"
date: 2026-12-12
tags: [datos, croma, fuentes]
aliases: [Fuentes de datos]
---

# Fuentes de datos para "¿A qué puerta toco?" (Croma + datos abiertos)

Fecha: 12-dic-2026. Leyenda: **[C]** confirmado (leí la doc o el catálogo), **[I]** inferencia mía, **[NV]** no verificado / probar en vivo.

## Lo esencial en 5 líneas

1. Croma **no** tiene LegalApp, ni directorio de comisarías / casas de justicia / inspecciones / CAI, ni datos.gov.co. [C: no aparecen en el catálogo ni en el índice de docs]
2. Croma **sí** sirve para: normas con texto completo (Función Pública), directorio SIGEP de entidades **con lat/long y contacto**, RNMC por caso, Fiscalía por noticia criminal, correos de juzgados y un extractor web (`/global/extract/json/v1`). [C]
3. Las sedes para el mapa salen de **datos.gov.co** (comisarías con coordenadas, casas de justicia con correo) y de **servicios ArcGIS de Bogotá** (CAI, URI, casas de justicia, inspecciones, comisarías). [C los datasets existen; NV el formato de cada capa]
4. Mapa de calor: datos.gov.co solo llega a **municipio**, no a localidad/barrio. RNMC en Croma es por caso, no agregado. Recomiendo que el mapa de calor salga de las consultas de la propia app (anonimizadas, celdas <5 ocultas) + una semilla de demo. [I]
5. Plan gratis de Croma: **60 req/hora y 100/día por organización**. Cacheen todo; no llamen a Croma en cada mensaje del usuario. [C, página de extract]

## Cómo llamar a Croma

- REST: `POST https://api.croma.run/<ruta>` con `Authorization: Bearer $CROMA_API_KEY` y body JSON. [C]
- MCP: `https://api.croma.run/mcp` (Streamable HTTP, mismo Bearer u OAuth). Cada endpoint es una tool (ej. `rama_judicial_cases_by_radicado`). [C]
- Catálogo completo: https://api.croma.run/catalog · Docs: https://docs.usecroma.com/llms.txt
- Endpoints "dataset" cuestan 1 crédito; "live lookup" 10. [C]

## Tabla necesidad → fuente → campos → cómo llamar

| # | Necesidad | Fuente | Campos clave | Cómo llamar | Estado |
|---|---|---|---|---|---|
| 1 | **Ruta / competencia por tipo de problema** | **Ninguna API.** LegalApp (MinJusticia) tiene +260 "rutas de justicia" y ~20.000 instituciones, pero sin API ni datos abiertos publicados | — | Opción rápida: escribir a mano 8-10 rutas (ruido, arriendo, deuda, robo, VIF, basuras/JAC…) en un JSON propio, citando la ruta de LegalApp. Opción B: `POST /global/extract/json/v1` de Croma sobre una página de ruta de LegalApp con un `json_schema` (entidad, requisitos, costo, requiere abogado) | [C] que no hay API ([fuente](https://www.opengovpartnership.org/es/stories/legalapp-colombia-legal-guidance-with-just-one-click/)); [NV] que el extractor lea bien LegalApp. **Competencia: validar con abogado** |
| 1b | Directorio de instituciones de LegalApp | Lista SharePoint `minjusticia.gov.co/programas-co/LegalApp/Lists/Instituciones` | Teléfono, correo, dirección, tipo, horario, departamento, localidad, **LegalApp_Latitud/Longitud** | El formulario público muestra los campos pero vacíos. Probar la API REST de SharePoint (`/_api/web/lists/getbytitle('Instituciones')/items`) | [C] campos ([ejemplo](https://www.minjusticia.gov.co/programas-co/LegalApp/Lists/Instituciones/DispForm.aspx?ID=10027)); [NV] que la REST sea pública |
| 2a | **Comisarías de familia (todo el país)** | datos.gov.co `7tuu-upb2` (MinJusticia) | Nombre comisaría, dirección, teléfono, horario, **latitud, longitud**, código DANE municipio | `GET https://www.datos.gov.co/resource/7tuu-upb2.json?$limit=5000` (SODA). Filtrar por municipio Bogotá | [C] dataset y columnas ([link](https://www.datos.gov.co/d/7tuu-upb2)); sin correo |
| 2b | **Casas de justicia (todo el país)** | datos.gov.co `bmcc-69wd` (MinJusticia) | Casa de justicia, dirección, número fijo, **correos institucionales**, horario, municipio | `GET https://www.datos.gov.co/resource/bmcc-69wd.json` | [C] ([link](https://www.datos.gov.co/d/bmcc-69wd)); **sin coordenadas**: geocodificar dirección [I] |
| 2c | Casas de justicia Bogotá (con geometría) | ArcGIS SCJ, capa 14 | Geometría + atributos [NV] | `https://oaiee.scj.gov.co/agc/rest/services/Tematicos_NR/EquipamientoPMSDSCJ/MapServer/14/query?where=1%3D1&outFields=*&f=geojson` | [C] URL en datos.gov.co `a4qr-weaf`; [NV] `f=geojson` |
| 2d | **CAI Bogotá** | ArcGIS SCJ, capa 22 | Geometría + atributos [NV] | mismo patrón, `.../MapServer/22/query?...` | [C] URL en datos.gov.co `gh9y-xbsi`; [NV] campos |
| 2e | **URI (Fiscalía) Bogotá** | ArcGIS SCJ, capa 7 | Geometría + atributos [NV] | mismo patrón, `.../MapServer/7/query?...` | [C] URL en datos.gov.co `a9we-uqrh` |
| 2f | **Inspecciones de policía Bogotá** | ArcGIS Secretaría de Gobierno | [NV] | `https://mapas.gobiernobogota.gov.co/waserver/rest/services/inspeccionpolicia/MapServer` (abrir para ver el número de capa, luego `/N/query?...f=geojson`) | [C] URL en datos.gov.co `mxc4-icpj`; [NV] capa |
| 2g | Comisarías Bogotá (SDIS, con geometría) | ArcGIS SDIS, capa 1 | [NV] | `https://geovisor.sdis.gov.co/server/rest/services/Oferta_de_Servicios_Sociales/MapServer/1/query?where=1%3D1&outFields=*&f=geojson` | [C] URL en datos.gov.co `ing4-g8vt` |
| 2h | **Sede/contacto de entidades** (Personería, Fiscalía, Alcaldía local, Secretaría de Gobierno…) | **Croma SIGEP** | `address`, `email`, `phone`, `mobile`, `website`, `municipality`, `department`, **`latitude`, `longitude`** | `POST /co/sigep/entities-search/v1` `{"query":"personería","municipality":"Bogotá"}`; detalle `POST /co/sigep/entity/v1` `{"entity_id":123}`. 1 crédito | [C] ([doc](https://docs.usecroma.com/guides/colombia/sigep.md)). [I] es la sede principal de la entidad, no cada sede local |
| 2i | Cuadrante de policía más cercano | **No encontré dataset de cuadrantes de Bogotá** (sí de Valledupar y Yopal) | — | Para riesgo vital: botón **123** directo. Mostrar el CAI más cercano (2d) | [NV] cuadrantes Bogotá |
| 2j | Correo de un juzgado (si la ruta termina en juez: deuda pequeña cuantía, tutela) | **Croma Rama Judicial** | Buzón del despacho | `POST /co/rama-judicial/emails-search/v1` o `/co/rama-judicial/emails-by-court/v1` | [C] en catálogo; [NV] parámetros exactos |
| 3a | **Normas con texto** (Ley 1801, Ley 1755 derecho de petición, Ley 2126 comisarías) | **Croma Función Pública (Gestor Normativo)** | Búsqueda: `id`, `title`, `document_type`, `number`, `year`, `summary`, `official_url`. Detalle: `norm.content.text` paginado (`offset`, `next_offset`) | `POST /co/funcion-publica/norms-search/v1` `{"query":"convivencia","document_type":"ley","number":"1801","year":2016}` → `POST /co/funcion-publica/norm/v1` `{"norm_id":"<id>"}`. 1 crédito | [C] ([doc](https://docs.usecroma.com/guides/colombia/funcion-publica.md)). Algunas normas traen `content: null`. Bajen el texto 1 vez y guárdenlo |
| 4a | Mapa de calor: comparendos Ley 1801 | datos.gov.co `7j4w-6p73` y `3mr9-57sy` | Municipio, departamento, artículo, numeral, literal, cantidad, periodo | `GET https://www.datos.gov.co/resource/7j4w-6p73.json?$select=municipio,sum(total)&$group=municipio` (nombres API: verificar con `?$limit=1`) | [C] datasets; **granularidad municipio**, no localidad |
| 4b | Mapa de calor: violencia intrafamiliar / hurto | datos.gov.co `vuyt-mqpw` (VIF), `d4fr-sbn2` (hurto), Policía | Municipio, código DANE, fecha, cantidad, género, grupo etario | `GET https://www.datos.gov.co/resource/vuyt-mqpw.json?...` | [C], actualizados 6-dic-2026; municipio |
| 4c | Procesos en casas de justicia (motivo de consulta) | datos.gov.co `fuyf-sb4r` | Entidad, solicitud, casa de justicia, fecha | `GET .../resource/fuyf-sb4r.json` | [C]; útil para "qué piden los ciudadanos" [I] |
| 4d | RNMC (Ley 1801) por caso | **Croma Policía RNMC** | `case_number`, `status`, `municipality`, `locality`, `article`, `numeral`, `facts`, `measures[]` | `POST /co/policia-rnmc/case/v1` `{"case_number":"..."}`. **10 créditos, live** | [C] ([doc](https://docs.usecroma.com/guides/colombia/policia-rnmc.md)). **No sirve para mapa de calor** (no hay búsqueda ni agregado) |
| 5 | Seguimiento (capa 4): denuncia por robo | **Croma Fiscalía** | Estado del caso | `POST /co/fiscalia/case/v1` con noticia criminal de 21 dígitos | [C] en catálogo; [NV] campos |

## Lo que no hay que prometer en el pitch

- "Usamos LegalApp por API": no existe API pública verificada. Decir "partimos de las rutas de LegalApp". [C]
- "Mapa de calor por barrio con datos oficiales": los oficiales llegan a municipio. [C]
- Croma `bogota-datos` solo trae **estratos** (sin coordenadas); no sirve para sedes. [C]

## Fuentes

- Catálogo Croma: https://api.croma.run/catalog
- Docs Croma: https://docs.usecroma.com/llms.txt, MCP https://docs.usecroma.com/mcp-server.md, Función Pública https://docs.usecroma.com/guides/colombia/funcion-publica.md, SIGEP https://docs.usecroma.com/guides/colombia/sigep.md, RNMC https://docs.usecroma.com/guides/colombia/policia-rnmc.md, Extract https://docs.usecroma.com/guides/global/extract.md, Bogotá datos https://docs.usecroma.com/guides/colombia/bogota-datos.md
- Catálogo datos.gov.co (API Socrata): https://api.us.socrata.com/api/catalog/v1?domains=www.datos.gov.co&q=casas%20de%20justicia
- LegalApp (OGP): https://www.opengovpartnership.org/es/stories/legalapp-colombia-legal-guidance-with-just-one-click/

---

Related: [Consenso](2026-12-12-consenso-final.md) · [Lo que sabemos hasta ahora](2026-12-12-insights-de-las-dos-reuniones.md) · [Autorización de datos personales](autorizacion-datos-personales.md)
