---
title: "LegalApp: qué datos trae y con qué completarlos"
date: 2026-12-12
tags: [datos, legalapp, croma, referencia]
---

# LegalApp: qué datos trae y con qué completarlos

Revisado el 12-dic-2026 hacia las 3:30 p. m. (hora de Bogotá). Leyenda: **[C]** confirmado (consulté la API o leí la fuente), **[I]** inferencia, **[NV]** no verificado, hay que probarlo. Lo jurídico (qué entidad es competente) lo cubre el Excel de Gabriel; este documento trata solo de **datos**. Complementa a [Fuentes de datos](fuentes-de-datos-croma.md).

## Lo esencial

1. **LegalApp sí tiene una API abierta.** Es la API REST de SharePoint del sitio del Ministerio y responde sin iniciar sesión. [C]
2. Trae **rutas** (preguntas tipo "¿Qué hacer si tengo conflictos de convivencia con un vecino?"), **30.529 instituciones con lat/long y contacto**, **98 minutas** (plantillas, entre ellas "Derecho de petición de carácter general") y un glosario. [C]
3. **La pieza clave del ruteador:** el apartado "¿Dónde acudir?" de cada ruta nombra **tipos** de institución ("Inspección De Policía", "Casa De Justicia"…). Esos tipos son los mismos valores del campo `TipoInstitucion` de la lista de instituciones. Entonces: problema → ruta → tipo de institución → la sede más cercana por lat/long. [C los nombres coinciden en la ruta 319; I que coincidan en todas]
4. **Huecos:** la entidad competente viene en HTML y no en un campo; los indicadores de costo y de "en línea" no son fiables; los datos de las sedes son viejos (2020 a 2023) y hay coordenadas dudosas. No trae CAI ni cuadrantes, ni texto de las normas, ni seguimiento de casos, ni datos para el mapa de calor. Cada hueco y su fuente están en la tabla de abajo.

## Cómo consultarla

Base: `https://www.minjusticia.gov.co/programas-co/LegalApp/_api/web/lists/getbytitle('<Lista>')/items`

- Por defecto responde en XML (Atom). Para JSON envíen `Accept: application/json;odata=nometadata` [I: es el comportamiento estándar de SharePoint; NV en este servidor].
- Se pagina con `$top` y con el enlace `next` (`$skiptoken`). Se filtra con `$filter=substringof('texto',Title)` y se eligen campos con `$select`. [C]
- Listas del sitio y cantidad de ítems: `.../_api/web/lists?$select=Title,ItemCount`. [C]
- **Descárguenlo una vez y guárdenlo en el repo como JSON.** No consulten al Ministerio en vivo durante la demo. [I]

```bash
B="https://www.minjusticia.gov.co/programas-co/LegalApp/_api/web/lists"
H='Accept: application/json;odata=nometadata'
# Rutas (lista "Páginas": 825 ítems, incluye páginas que no son rutas)
curl -H "$H" "$B/getbytitle('P%C3%A1ginas')/items?\$select=Id,Title,FileRef,LegalApp_Categoria,LegalApp_Costo,LegalApp_Abogado,LegalApp_Linea,PublishingPageContent&\$top=500"
# Instituciones (30.529): seguir el enlace "next" hasta el final
curl -H "$H" "$B/getbytitle('Instituciones')/items?\$select=Id,Title,TipoInstitucion,WorkAddress,PrimaryNumber,EMail,LegalApp_Horario,LegalApp_Latitud,LegalApp_Longitud,LegalApp_DepartamentoId,Modified&\$top=5000"
# Minutas (plantillas)
curl -H "$H" "$B/getbytitle('Minutas')/items?\$select=Id,Title&\$top=200"
```

## Qué trae cada lista

| Lista | Ítems | Campos útiles | Estado |
|---|---|---|---|
| **Páginas** (rutas y trámites) | 825 | `Title` (la pregunta del ciudadano), `FileRef` (URL pública `/programas-co/LegalApp/Paginas/<slug>.aspx`), `LegalApp_Categoria` (taxonomía: Hogar, Espacio Público, Seguridad y Tranquilidad, Laboral…), `PublishingPageContent` (HTML con pestañas **¿Qué hacer? / ¿Dónde acudir? / Alternativas / Tenga en cuenta**), `LegalApp_Content` (casos de ejemplo), `LegalApp_Costo`, `LegalApp_Abogado`, `LegalApp_Linea`, `LegalApp_Util` / `LegalApp_Inutil` (votos de utilidad) | [C] |
| **Instituciones** | 30.529 | `Title`, `TipoInstitucion`, `WorkAddress`, `PrimaryNumber`, `EMail`, `LegalApp_Horario`, `LegalApp_Latitud`, `LegalApp_Longitud`, `LegalApp_Funcionario`, `LegalApp_Cargo`, `LegalApp_PortalWeb`, departamento (lookup), `Modified` | [C] |
| **Minutas** | 98 títulos (ItemCount 105) | `Title`. Útiles para el ruteador: #35 Derecho de petición de carácter general, #33 Tutela derecho de petición, #10 Queja por mala prestación de servicios públicos, #65 Solicitud de medidas de protección, #79 Solicitud de conciliación en equidad | [C] títulos; [NV] cómo se descarga el archivo |
| **Glosario** | 419 | Términos jurídicos (para explicar en lenguaje sencillo) | [C] cantidad |
| **Lo-que-debe-saber**, **FAQ** | 47 y 7 | Textos de orientación | [C] cantidad |

Rutas que ya existen para la persona del vecino: Id 319 "¿Qué hacer si tengo conflictos de convivencia con un vecino?", 141 (vecino del edificio o conjunto), 308 (vecino que arroja o quema basuras) y 894 (problema con el vecino en el conjunto). [C]

En una muestra de unas 200 instituciones, los tipos más comunes fueron Centro de Conciliación, Comisaría de Familia, Conciliador en Equidad, Juzgado Civil, Juzgado Administrativo, Policía Nacional y Personería Municipal. [C la muestra; NV la distribución total]

## Huecos de LegalApp y qué los cubre

| # | Hueco | Por qué importa | Cómo cubrirlo | Estado |
|---|---|---|---|---|
| 1 | La entidad viene **en HTML**, no en un campo | El ruteador necesita `ruta → [tipos de institución]` | Parsear la pestaña "¿Dónde acudir?" (y la de "Alternativas") de `PublishingPageContent` con un script o un LLM, **una vez**, y guardar la tabla. Validar la competencia con el Excel de Gabriel | [C] el hueco; [I] la solución |
| 2 | Los indicadores **costo / en línea no son fiables** | La app diría "gratis" cuando no lo es | Leer "¿El trámite tiene costo?" y "¿Necesita abogado?" del texto, no de los indicadores. En la ruta 1143 `LegalApp_Costo=false` pero el texto dice que se paga arancel | [C] |
| 3 | **Sedes viejas o dudosas** (`Modified` 2020-2023; el juzgado 004 de Ibagué aparece con coordenadas cerca de Bogotá) | Mandar a alguien a una dirección equivocada mata la demo | Para Bogotá, cruzar con fuentes de 2026: comisarías `datos.gov.co/resource/7tuu-upb2` (lat/long, actualizado jul-2026), casas de justicia `bmcc-69wd` (correo, oct-2026), capas ArcGIS de la Secretaría de Seguridad (casas de justicia: capa 14) y la de inspecciones de la Secretaría de Gobierno. Detalle en [Fuentes de datos](fuentes-de-datos-croma.md) | [C] el ejemplo; [I] que sea general |
| 4 | **Localidad vacía** | En Bogotá "la más cercana" depende de la localidad | Calcular la distancia con lat/long. Las capas ArcGIS de Bogotá sí traen la geometría | [C] campo vacío en la muestra |
| 5 | **Sin CAI ni cuadrantes** [NV: "Policía Nacional" aparece como tipo, pero no vi CAI] | Riesgo para la vida → policía cercana | Botón **123**. CAI de Bogotá: ArcGIS SCJ `EquipamientoPMSDSCJ/MapServer/22`. URI de la Fiscalía: capa 7. Cuadrantes de Bogotá: no encontré dataset | [C] capas; [NV] cuadrantes |
| 6 | **Sin correo PQR** fiable para todas las entidades | Capa 3: enviar el derecho de petición | `EMail` de LegalApp cuando exista; si no, Croma SIGEP (`/co/sigep/entities-search/v1`: `email`, `phone`, `latitude`, `longitude`) para la sede principal de la entidad | [C] campos de SIGEP |
| 7 | **Sin texto de las normas** | Citar el artículo en el derecho de petición | Croma Función Pública: `/co/funcion-publica/norms-search/v1` y `/co/funcion-publica/norm/v1` (Ley 1801, Ley 1755) | [C] |
| 8 | **Sin seguimiento del caso** | Capa 4 | Croma: Fiscalía `/co/fiscalia/case/v1` (noticia criminal), RNMC `/co/policia-rnmc/case/v1` (expediente), correos de juzgados `/co/rama-judicial/emails-search/v1`. El seguimiento del derecho de petición lo tiene que llevar la propia app (fecha de envío y plazo) | [C] endpoints; plazos: **validar con abogado** |
| 9 | **Sin datos para el mapa de calor** | Panel para entidades | Las consultas de la propia app (anonimizadas, celdas de menos de 5 ocultas). Contexto oficial por municipio en datos.gov.co: comparendos de la Ley 1801 `7j4w-6p73`, violencia intrafamiliar `vuyt-mqpw`, procesos en casas de justicia `fuyf-sb4r`. Señal extra: `LegalApp_Util` y `LegalApp_Inutil` por ruta muestran qué rutas se consultan y cuáles no sirven | [C] datasets; [I] el uso de los votos |
| 10 | **No es conversacional** (lo dijo Gabriel) | Es el valor del reto | Ese es nuestro producto: el LLM elige la ruta a partir del `Title` y el texto de las 825 páginas | [C] según la transcripción del reto |
| 11 | **Conflictos colectivos** (bloqueos, pliegos de peticiones): el equipo lo planteó en la reunión con el jurado | Segunda vía del producto | No vi rutas de este tipo en LegalApp [NV]. Fuera del alcance de los datos de hoy | [NV] |

## Siguiente paso sugerido (ingeniería)

1. Script de una vez: bajar **Páginas** e **Instituciones** a `data/legalapp/*.json`. [I]
2. Extraer de cada ruta `tipos_institucion[]`, `costo`, `abogado` y `url`, y revisar a mano las 8 a 10 rutas de la demo junto con Gabriel. [I]
3. Filtrar Instituciones a Bogotá y cruzarlas con las capas de 2026 de la tabla de huecos (fila 3). [I]

## Fuentes

- API de LegalApp (SharePoint): `https://www.minjusticia.gov.co/programas-co/LegalApp/_api/web/lists`, consultada el 12-dic-2026
- Ruta de ejemplo: https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/Que-hacer-si-tengo-conflictos-de-convivencia-con-un-vecino.aspx
- LegalApp en OGP (más de 260 rutas y unas 20.000 instituciones, cifras anteriores): https://www.opengovpartnership.org/es/stories/legalapp-colombia-legal-guidance-with-just-one-click/
- Croma y datos abiertos: [Fuentes de datos](fuentes-de-datos-croma.md)
