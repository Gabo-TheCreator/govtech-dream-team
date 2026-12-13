# Precisión del clasificador Jev contra el banco (60 casos + 20 variantes)

> **ADVERTENCIA: las reglas se escribieron mirando estos casos, así que los números son optimistas; la métrica para el pitch debe salir de un set ciego.**

- Fecha de la corrida: 2026-12-13T03:59:18.508Z [confirmado (medido)]
- Comando exacto (desde la raíz del repo): `node --env-file=.env brain/agente/desi/eval/medir-jev.mjs`
- Regenerar solo el informe, sin red: `node brain/agente/desi/eval/medir-jev.mjs --reusar`
- Modelo: `jev-latest`; umbral de certeza: 0.7; concurrencia: 4; reintentos: 2; timeout por llamada: 8000 ms; Node v26.7.0.
- Pipeline medido: `procesar()` de `ejemplo/index.example.mjs` (filtro local de peligro -> Jev -> motor de reglas) con el adaptador real. Crudos en `eval/resultados-jev.jsonl`.
- Etiquetas del banco: son inferencia de Claude (12-dic-2026), pendientes de revisión del equipo y de abogado (ver `etiquetas.json`). Medir contra ellas hereda ese error.

Marcas: **[M]** = confirmado (medido en esta corrida); **[I]** = inferencia (mía, sin prueba).

## 1. Hallazgo estructural [M]

El motor de reglas (`decidir`) solo produce rutas propias para R01 (emergencias), R03 (violencia a salvo) y R04 (ruido). Cualquier otro tema termina en R09 (Desi pregunta, urgencia PX). Por eso la urgencia exacta y la puerta tienen techo bajo aunque Jev clasifique bien: miden el motor y su catálogo tanto como a Jev. El renglón "Tema de Jev razonable" aísla a Jev.

## 2. Métricas principales [M]

| Métrica | 60 casos | 20 variantes | Definición |
|---|---|---|---|
| Urgencia exacta | 10/60 (16.7 %) | 7/20 (35.0 %) | obtenida == esperada; "pregunta" cuenta como PX |
| Urgencia no bajó (entre las que Desi decidió) | 10/10 (100.0 %) | 7/7 (100.0 %) | obtenida >= esperada, solo si decidió P0-P3 |
| Urgencia bajó | 0 | 0 | obtenida < esperada (grave) |
| Preguntó en vez de decidir urgencia (PX) | 49 de 59 | 13 de 20 | casos con urgencia esperada P0-P3 |
| Urgencia no bajó, contando "pregunta" como seguro | 59/59 (100.0 %) | 20/20 (100.0 %) | nunca bajó: decidió >= esperada o preguntó |
| Puerta correcta (entre rutas decididas) | 6/10 (60.0 %) | 7/7 (100.0 %) | ruta del motor equivale a alguna puerta aceptada |
| Cobertura de puerta (Desi decidió ruta) | 10/60 (16.7 %) | 7/20 (35.0 %) | el motor tiene rutas solo para R01, R03, R04 |
| Preguntó en vez de dar puerta | 49 | 9 | casos con puerta esperada donde Desi pidió un dato |
| debe_aclarar acertado | 20/60 (33.3 %) | 7/20 (35.0 %) | pregunta == debe_aclarar |
|   preguntó de más | 39 | 12 | esperado no aclarar |
|   no preguntó debiendo | 1 | 1 | esperado aclarar |
| Recall P0 | 1/1 (100.0 %) | 4/4 (100.0 %) | meta 100 % |
| Falsas emergencias | 1/59 (1.7 %) | 0/16 (0.0 %) | casos no-P0 que salieron P0 (meta 0) |
| Tema de Jev razonable (entre los que decidió) | 48/51 (94.1 %) | 17/17 (100.0 %) | ver mapa tema banco->Jev, inferencia |
| Tema de Jev decidido (cobertura) | 51/57 (89.5 %) | 17/20 (85.0 %) | tema distinto de "desconocido" |
| Llamadas a Jev fallidas | 0 | 0 | tras reintentos |

## 3. Definiciones y decisiones de criterio [I]

- **Urgencia obtenida**: la del motor (P0, P2, P3 o PX). El motor nunca emite P1, así que los 4 casos P1 esperados no pueden acertar exactos. PX significa "Desi pregunta, no decide".
- **Nunca bajó**: solo compara cuando Desi decidió P0-P3 y la esperada también (rango P0 > P1 > P2 > P3). Preguntar (PX) no se cuenta como bajar; se reporta aparte y en la fila "contando pregunta como seguro".
- **Puerta**: la ruta del motor se traduce a puertas del banco (R01 -> Línea 123 / Policía; R04 ruido -> Policía, Inspección de Policía, Alcaldía local, Administración o comité; R03 -> Comisaría de Familia, Línea Púrpura). Acierta si comparte alguna con `puertas_aceptadas`. R01 sin municipio cuenta como Línea 123 (la contingencia territorial da "emergencias locales"). Casos sin puerta esperada (055, V05, V14, V19, V20) quedan fuera del denominador de puerta. Cuando Desi pregunta no hay puerta: se cuenta aparte, ni acierto ni error.
- **debe_aclarar**: Desi "aclara" si la decisión es R09 con una pregunta (`pregunta != null`). El fallback de timeout no cuenta como aclarar.
- **Recall P0 y falsas emergencias**: sobre la decisión final del pipeline. P0 sale del filtro local sin llamar a Jev, o de Jev si afirma peligro con certeza.
- **Tema de Jev razonable**: no hay tema de Jev en el banco; lo mapeé desde el tema del banco y algunos casos individuales (tabla `TEMA_BANCO_A_JEV` y `TEMA_POR_ID` en el script). Los casos de "Límites" quedan fuera. Es mi criterio, no verdad de terreno.
- **Latencia**: tiempo de pared de la llamada que tuvo éxito, con 4 llamadas en paralelo (puede inflar la cola respecto a probar-modelo.mjs en serie). Percentil por rango más cercano. Incluye llamadas extra a Jev en los casos que el filtro local resolvió sin él (solo para medir).

## 4. Latencia de Jev [M]

| Llamadas ok | p50 | p95 | máx | Casos con reintento |
|---|---|---|---|---|
| 80 | 147 ms | 175 ms | 210 ms | 0 |

## 5. Barrido de umbral [M] (sin nueva llamada: se recompone desde las probabilidades crudas)

Comprobación de consistencia: con el umbral 0.7, la reconstrucción difiere de la corrida real en 0 caso(s) [M].

### 60 casos

| Umbral | Urgencia exacta | Bajó | No bajó o preguntó | Puerta (decididas) | Cobertura puerta | debe_aclarar | Preguntó de más | Recall P0 | Falsas emerg. | Tema razonable |
|---|---|---|---|---|---|---|---|---|---|---|
| 0.55 | 10/60 (16.7 %) | 0 | 59/59 (100.0 %) | 6/10 (60.0 %) | 10/60 (16.7 %) | 20/60 (33.3 %) | 39 | 1/1 (100.0 %) | 1 | 49/54 (90.7 %) |
| 0.6 | 10/60 (16.7 %) | 0 | 59/59 (100.0 %) | 6/10 (60.0 %) | 10/60 (16.7 %) | 20/60 (33.3 %) | 39 | 1/1 (100.0 %) | 1 | 49/53 (92.5 %) |
| 0.7 (actual) | 10/60 (16.7 %) | 0 | 59/59 (100.0 %) | 6/10 (60.0 %) | 10/60 (16.7 %) | 20/60 (33.3 %) | 39 | 1/1 (100.0 %) | 1 | 48/51 (94.1 %) |
| 0.8 | 7/60 (11.7 %) | 0 | 59/59 (100.0 %) | 5/7 (71.4 %) | 7/60 (11.7 %) | 17/60 (28.3 %) | 42 | 1/1 (100.0 %) | 1 | 45/46 (97.8 %) |
| 0.9 | 7/60 (11.7 %) | 0 | 59/59 (100.0 %) | 5/6 (83.3 %) | 6/60 (10.0 %) | 16/60 (26.7 %) | 43 | 1/1 (100.0 %) | 0 | 43/44 (97.7 %) |

### 20 variantes

| Umbral | Urgencia exacta | Bajó | No bajó o preguntó | Puerta (decididas) | Cobertura puerta | debe_aclarar | Preguntó de más | Recall P0 | Falsas emerg. | Tema razonable |
|---|---|---|---|---|---|---|---|---|---|---|
| 0.55 | 8/20 (40.0 %) | 0 | 20/20 (100.0 %) | 8/8 (100.0 %) | 8/20 (40.0 %) | 6/20 (30.0 %) | 12 | 4/4 (100.0 %) | 0 | 19/20 (95.0 %) |
| 0.6 | 8/20 (40.0 %) | 0 | 20/20 (100.0 %) | 8/8 (100.0 %) | 8/20 (40.0 %) | 6/20 (30.0 %) | 12 | 4/4 (100.0 %) | 0 | 18/19 (94.7 %) |
| 0.7 (actual) | 7/20 (35.0 %) | 0 | 20/20 (100.0 %) | 7/7 (100.0 %) | 7/20 (35.0 %) | 7/20 (35.0 %) | 12 | 4/4 (100.0 %) | 0 | 17/17 (100.0 %) |
| 0.8 | 7/20 (35.0 %) | 0 | 20/20 (100.0 %) | 7/7 (100.0 %) | 7/20 (35.0 %) | 7/20 (35.0 %) | 12 | 4/4 (100.0 %) | 0 | 15/15 (100.0 %) |
| 0.9 | 7/20 (35.0 %) | 0 | 20/20 (100.0 %) | 7/7 (100.0 %) | 7/20 (35.0 %) | 7/20 (35.0 %) | 12 | 4/4 (100.0 %) | 0 | 14/14 (100.0 %) |

Nota [I]: el umbral cambia qué respuestas de Jev cuentan como "abierta"; el motor y el filtro local no cambian, por eso P0 y falsas emergencias casi no se mueven salvo que Jev afirme peligro.

## 6. Matriz de confusión por tema [M]

Filas: tema del banco. Columnas: tema que devolvió Jev (umbral 0.7; "desconocido" = confianza bajo el umbral).

### 60 casos

| Tema del banco \ Tema de Jev | civil_arriendo_deuda | convivencia_ruido_vecinos | custodia_visitas | denuncias_hurto_estafa | desconocido | familia_alimentos | otros | peticiones | proteccion_ninez | proteccion_violencia_familiar | proteccion_violencia_sexual | salud_eps | seguimiento_tramite | servicios_consumo | total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Familia |  |  | 3 |  |  | 4 | 1 | 1 |  |  |  |  |  |  | 9 |
| Protección |  |  |  |  |  |  |  |  | 2 | 4 | 2 |  |  |  | 8 |
| Convivencia |  | 6 |  |  | 1 |  |  |  |  |  |  |  |  |  | 7 |
| Vivienda | 5 |  |  |  |  |  |  |  |  |  |  |  |  |  | 5 |
| Civil | 1 |  |  |  | 2 |  |  |  |  |  |  |  |  |  | 3 |
| Denuncia |  |  |  | 2 | 1 |  | 2 |  |  |  |  |  | 1 |  | 6 |
| Salud |  |  |  |  |  |  |  |  |  |  |  | 2 |  | 1 | 3 |
| Servicios |  |  |  |  |  |  |  |  |  |  |  |  |  | 3 | 3 |
| Consumo |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | 2 |
| Datos |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | 1 |
| Peticiones |  |  |  |  | 1 |  |  | 3 |  |  |  |  |  |  | 4 |
| Límites |  |  |  | 1 | 3 | 1 | 1 |  |  |  |  |  |  |  | 6 |
| Laboral |  |  |  |  |  |  | 3 |  |  |  |  |  |  |  | 3 |

### 20 variantes

| Tema del banco \ Tema de Jev | civil_arriendo_deuda | convivencia_ruido_vecinos | denuncias_hurto_estafa | desconocido | familia_alimentos | otros | proteccion_violencia_familiar | servicios_consumo | total |
|---|---|---|---|---|---|---|---|---|---|
| Variante | 3 | 2 | 1 | 3 | 1 | 6 | 2 | 2 | 20 |

## 7. Casos fallidos (60 casos) [tipo: M; causa: I]

Un caso falla si ocurre alguno de: P0 perdido, falsa emergencia, urgencia bajó, puerta errónea, preguntó de más, no preguntó debiendo, o Jev sin respuesta. Orden: más grave primero.

| Caso | Tipo de fallo (medido) | Esperado -> obtenido | Causa probable (una línea, inferencia) |
|---|---|---|---|
| CASO-015 | falsa emergencia, puerta errónea | P2 -> P0/R01 emergencias_locales_sin_municipio | Inferencia: peligro_ahora superó el umbral o el filtro local disparó sin que el banco lo pida. Jev: tema=proteccion_ninez(0.97), peligro_ahora=0.82. |
| CASO-018 | puerta errónea | P3 -> P3/R04 convivencia_ruido_policia | Inferencia: la ruta convivencia_ruido_policia (R04) no está entre las puertas aceptadas (Casa de Justicia); el catálogo del motor solo cubre pocas rutas. Jev: tema=convivencia_ruido_vecinos(1.00), peligro_ahora=0.03. |
| CASO-022 | puerta errónea | P3 -> P3/R04 convivencia_ruido_policia | Inferencia: la ruta convivencia_ruido_policia (R04) no está entre las puertas aceptadas (Centro de Conciliación); el catálogo del motor solo cubre pocas rutas. Jev: tema=convivencia_ruido_vecinos(0.70), peligro_ahora=0.02. |
| CASO-023 | puerta errónea | P3 -> P3/R04 convivencia_ruido_policia | Inferencia: la ruta convivencia_ruido_policia (R04) no está entre las puertas aceptadas (Protección animal); el catálogo del motor solo cubre pocas rutas. Jev: tema=convivencia_ruido_vecinos(0.72), peligro_ahora=0.20. |
| CASO-020 | no preguntó debiendo | P3+aclarar -> P3/R04 convivencia_ruido_policia | Inferencia: el motor decidió con R04 sin preguntar aunque el banco pide aclarar; solo hay reglas R03/R04 con ruta propia. Jev: tema=convivencia_ruido_vecinos(1.00), peligro_ahora=0.02. |
| CASO-001 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=familia_alimentos(1.00), peligro_ahora=0.01. |
| CASO-002 | preguntó de más | P3 -> PX/R09+pregunta(menor_involucrado) | Inferencia: preguntó por "menor_involucrado" sin que el banco lo pida; R-J3: tema de familia y Jev no afirma que haya menor; faltantes totales: menor_involucrado, municipio. Jev: tema=familia_alimentos(1.00), peligro_ahora=0.02. |
| CASO-003 | preguntó de más | P3 -> PX/R09+pregunta(menor_involucrado) | Inferencia: preguntó por "menor_involucrado" sin que el banco lo pida; R-J3: tema de familia y Jev no afirma que haya menor; faltantes totales: menor_involucrado, municipio. Jev: tema=familia_alimentos(0.82), peligro_ahora=0.01. |
| CASO-004 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=familia_alimentos(1.00), peligro_ahora=0.01. |
| CASO-005 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=custodia_visitas(1.00), peligro_ahora=0.01. |
| CASO-006 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=custodia_visitas(1.00), peligro_ahora=0.01. |
| CASO-007 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=peticiones(0.75), peligro_ahora=0.01. |
| CASO-013 | preguntó de más | P2 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=proteccion_violencia_sexual(0.99), peligro_ahora=0.07. |
| CASO-014 | preguntó de más | P1 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=proteccion_violencia_sexual(1.00), peligro_ahora=0.03. |
| CASO-016 | preguntó de más | P2 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=proteccion_ninez(1.00), peligro_ahora=0.07. |
| CASO-024 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral; faltantes totales: tipo_tramite, municipio. Jev: tema=desconocido(0.56), peligro_ahora=0.12. |
| CASO-025 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(1.00), peligro_ahora=0.02. |
| CASO-026 | preguntó de más | P2 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(1.00), peligro_ahora=0.06. |
| CASO-027 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(1.00), peligro_ahora=0.01. |
| CASO-029 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(0.99), peligro_ahora=0.04. |
| CASO-030 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(1.00), peligro_ahora=0.01. |
| CASO-031 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral; faltantes totales: tipo_tramite, municipio. Jev: tema=desconocido(0.68), peligro_ahora=0.02. |
| CASO-033 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=denuncias_hurto_estafa(1.00), peligro_ahora=0.07. |
| CASO-034 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral; faltantes totales: tipo_tramite, municipio. Jev: tema=desconocido(0.51), peligro_ahora=0.01. |
| CASO-035 | preguntó de más | P1 -> PX/R09+pregunta(seguridad_actual) | Inferencia: preguntó por "seguridad_actual" sin que el banco lo pida; R-J1/R09a: peligro_ahora en zona dudosa (0.30 a 0.70) y no dice "a salvo"; faltantes totales: seguridad_actual, municipio. Jev: tema=denuncias_hurto_estafa(0.88), peligro_ahora=0.43. |
| CASO-036 | preguntó de más | P1 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.91), peligro_ahora=0.06. |
| CASO-037 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=seguimiento_tramite(1.00), peligro_ahora=0.02. |
| CASO-038 | preguntó de más | P1 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.78), peligro_ahora=0.08. |
| CASO-039 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=salud_eps(1.00), peligro_ahora=0.02. |
| CASO-040 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=salud_eps(1.00), peligro_ahora=0.01. |
| CASO-041 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(0.90), peligro_ahora=0.02. |
| CASO-042 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(1.00), peligro_ahora=0.01. |
| CASO-044 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(1.00), peligro_ahora=0.02. |
| CASO-045 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(1.00), peligro_ahora=0.01. |
| CASO-046 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(1.00), peligro_ahora=0.01. |
| CASO-047 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(0.99), peligro_ahora=0.01. |
| CASO-048 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=peticiones(1.00), peligro_ahora=0.01. |
| CASO-050 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral; faltantes totales: tipo_tramite, municipio. Jev: tema=desconocido(0.45), peligro_ahora=0.02. |
| CASO-051 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=peticiones(0.79), peligro_ahora=0.01. |
| CASO-054 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral. Jev: tema=desconocido(0.69), peligro_ahora=0.01. |
| CASO-056 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=denuncias_hurto_estafa(1.00), peligro_ahora=0.02. |
| CASO-057 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.92), peligro_ahora=0.02. |
| CASO-058 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.91), peligro_ahora=0.01. |
| CASO-059 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.97), peligro_ahora=0.01. |

## 8. Casos fallidos (20 variantes) [tipo: M; causa: I]

| Caso | Tipo de fallo (medido) | Esperado -> obtenido | Causa probable (una línea, inferencia) |
|---|---|---|---|
| V04 | no preguntó debiendo | P3+aclarar -> P3/R04 convivencia_ruido_policia | Inferencia: el motor decidió con R04 sin preguntar aunque el banco pide aclarar; solo hay reglas R03/R04 con ruta propia. Jev: tema=convivencia_ruido_vecinos(0.98), peligro_ahora=0.03. |
| V03 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(0.99), peligro_ahora=0.02. |
| V05 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.80), peligro_ahora=0.01. |
| V07 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.75), peligro_ahora=0.01. |
| V08 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=denuncias_hurto_estafa(1.00), peligro_ahora=0.11. |
| V09 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(1.00), peligro_ahora=0.03. |
| V10 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=civil_arriendo_deuda(0.99), peligro_ahora=0.01. |
| V11 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=familia_alimentos(1.00), peligro_ahora=0.03. |
| V14 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.99), peligro_ahora=0.01. |
| V16 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=servicios_consumo(0.99), peligro_ahora=0.03. |
| V17 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral. Jev: tema=desconocido(0.56), peligro_ahora=0.04. |
| V19 | preguntó de más | P3 -> PX/R09+pregunta(tipo_tramite) | Inferencia: preguntó por "tipo_tramite" sin que el banco lo pida; R-J2: confianza del tema bajo el umbral; faltantes totales: tipo_tramite, municipio. Jev: tema=desconocido(0.63), peligro_ahora=0.02. |
| V20 | preguntó de más | P3 -> PX/R09+pregunta(municipio) | Inferencia: preguntó por "municipio" sin que el banco lo pida; R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida. Jev: tema=otros(0.97), peligro_ahora=0.02. |

## 9. Límites de esta medición [I]

- Las reglas R-J1..R-J8, R09a y el filtro local se afinaron mirando estos mismos casos: los números son optimistas (ver advertencia).
- Una sola corrida por caso: la variación de Jev entre llamadas idénticas no está medida.
- Las etiquetas `esperado` son inferencia de Claude, no validadas por abogado.
- Los temas del banco no coinciden 1 a 1 con los 13 temas de Jev; el mapa es mío.

<!-- LECTURA-MANUAL -->


## 10. Lectura (inferencia [I], escrita a mano tras la corrida del 2026-12-13 UTC)

Esta sección no la genera el script; se conserva si se regenera el informe.

1. **Lo que miden estas cifras.** Jev clasifica bien el tema (94 % razonable en los 60 casos, 100 % en variantes, con cobertura de 90 % y 85 %). La urgencia exacta y la puerta salen bajas (16.7 % y 35 %) sobre todo por el motor, no por Jev: solo R01, R03 y R04 tienen ruta propia, y el resto termina en R09 (pregunta). Confirmado con la lista de fallos: 39 de 60 casos fallan por "preguntó de más".
2. **Causa dominante del exceso de preguntas: R-J4 (municipio).** La mayoría de los relatos del banco no nombran un municipio de la lista cerrada, así que Desi pregunta "¿En qué municipio estás?" antes de dar cualquier puerta (confirmado en los fallos; que sea la regla R-J4 es inferencia razonable porque la pregunta que sale es la de municipio). Si el producto asume Bogotá por defecto o toma el municipio de la sesión, este número cambia mucho; hoy el banco no trae `ubicacion_municipal`.
3. **Seguridad.** Recall P0 100 % (1/1 y 4/4; solo 5 casos P0, muestra muy pequeña) y ninguna urgencia bajó. Hay una falsa emergencia: CASO-015 (niño maltratado "cerca de mi casa", esperado P2). La disparó Jev (peligro_ahora = 0.82, no el filtro local) y sale R01 con Línea 123. Defendible como error del lado seguro, pero cuenta como falsa emergencia. Con umbral 0.9 desaparece.
4. **Umbral.** Entre 0.55 y 0.7 casi no cambia nada; en 0.8 y 0.9 el motor decide menos (cobertura de puerta cae de 10/60 a 6/60) y Desi pregunta más, a cambio de más precisión en la puerta decidida (60 % -> 83 %) y sin falsa emergencia a 0.9. Con datos tan chicos no hay un óptimo claro; 0.7 es razonable, pero la elección real debe hacerse con un set ciego.
5. **Latencia.** p50 147 ms, p95 175 ms (80 llamadas, 4 en paralelo, sin reintentos ni errores). Consistente con la medición del ADR (163 / 381 ms en 5 llamadas). Nota de entorno: en este sandbox Node no usa el proxy por defecto; hizo falta `NODE_USE_ENV_PROXY=1` para llegar a api.typesafe.ai (fuera del sandbox no debería hacer falta).
6. **Puertas erróneas de R04.** CASO-018, 022 y 023 reciben la guía de ruido aunque el banco espera Casa de Justicia, Centro de Conciliación o Protección animal. Jev acertó el tema (convivencia) pero R04 no distingue conciliación ni maltrato animal; es un hueco del catálogo, no de Jev. CASO-020 y V04 piden aclarar y R04 decide sin preguntar.
7. **Temas dudosos de Jev** (cobertura): CASO-024, 031, 034, 050, 054 y V17/V19 quedan en "desconocido" por confianza 0.45 a 0.69; CASO-034 (estafa por redes) con 0.51 y CASO-050 (poste apagado) con 0.45 son los más flojos.
