# Puertas del reto sobre el banco propio (28 de 60 casos son de las 6 puertas)

> **Ojo:** las reglas se ajustaron mirando estos mismos casos y las etiquetas aceptan varias puertas, así que este número es optimista. El que cuenta es el del set del jurado (modo `--set`).

- Fecha: 2026-12-13T07:55:52.480Z · modo: sin red, respuestas de Jev guardadas (13-dic 3:59 UTC) · umbral de certeza de Jev: 0.7
- Puerta correcta = la puerta que Desi da en el **primer mensaje** está entre las aceptadas.

| Métrica | Valor |
|---|---|
| **Puerta correcta** (meta del reto: 85 %) | **24/28 (85.7 %)** |
| Puerta equivocada | 0/28 (0.0 %) |
| Sin certeza: no adivinó y ofreció una persona | 3/28 (10.7 %) |
| Sin puerta y sin remisión | 1/28 (3.6 %) |
| Puerta correcta sin contar los que remitió | 24/25 (96.0 %) |
| Tiempo de respuesta | no aplica en modo sin red (Jev medido aparte: p50 147 ms, ver resultados-jev.md) |

## Por puerta esperada (primera de la lista)

| Puerta | Casos | Correctos |
|---|---|---|
| comisaria_familia | 5 | 4/5 (80.0 %) |
| inspeccion_policia | 5 | 4/5 (80.0 %) |
| centro_conciliacion | 14 | 12/14 (85.7 %) |
| conciliador_equidad | 2 | 2/2 (100.0 %) |
| juez_paz | 0 | 0/0 |
| juez | 2 | 2/2 (100.0 %) |

## Caso por caso

| Caso | Esperada(s) | Desi | Regla | Resultado |
|---|---|---|---|---|
| CASO-001 | centro_conciliacion, conciliador_equidad, comisaria_familia | centro_conciliacion | R05 | ok |
| CASO-002 | juez | juez | R05 | ok |
| CASO-003 | centro_conciliacion, juez | centro_conciliacion | R05 | ok |
| CASO-004 | centro_conciliacion, conciliador_equidad, comisaria_familia | centro_conciliacion | R05 | ok |
| CASO-005 | centro_conciliacion, conciliador_equidad, comisaria_familia | centro_conciliacion | R05 | ok |
| CASO-006 | centro_conciliacion, conciliador_equidad, comisaria_familia | centro_conciliacion | R05 | ok |
| CASO-008 | centro_conciliacion, juez | — | R09 | remitio |
| CASO-011 | comisaria_familia | comisaria_familia | R03 | ok |
| CASO-012 | comisaria_familia | comisaria_familia | R03 | ok |
| CASO-015 | comisaria_familia | — | R01 | sin_puerta |
| CASO-016 | comisaria_familia | comisaria_familia | R03 | ok |
| CASO-017 | comisaria_familia | comisaria_familia | R03 | ok |
| CASO-018 | conciliador_equidad, centro_conciliacion, juez_paz | conciliador_equidad | R05 | ok |
| CASO-019 | inspeccion_policia | inspeccion_policia | R04 | ok |
| CASO-020 | inspeccion_policia | inspeccion_policia | R04 | ok |
| CASO-021 | conciliador_equidad, centro_conciliacion, inspeccion_policia, juez_paz | inspeccion_policia | R04 | ok |
| CASO-022 | centro_conciliacion, conciliador_equidad, juez_paz | conciliador_equidad | R05 | ok |
| CASO-023 | inspeccion_policia | inspeccion_policia | R04 | ok |
| CASO-024 | inspeccion_policia | — | R09 | remitio |
| CASO-025 | juez, centro_conciliacion | centro_conciliacion | R05 | ok |
| CASO-026 | inspeccion_policia, juez | inspeccion_policia | R04 | ok |
| CASO-027 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | ok |
| CASO-028 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | ok |
| CASO-029 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | ok |
| CASO-030 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | ok |
| CASO-031 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | ok |
| CASO-032 | centro_conciliacion, conciliador_equidad | — | R09 | remitio |
| CASO-053 | centro_conciliacion, conciliador_equidad, comisaria_familia | centro_conciliacion | R05 | ok |
