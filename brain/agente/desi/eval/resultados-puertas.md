# Puertas del reto sobre el set set-propio.csv (74 casos)


- Fecha: 2026-12-13T12:54:25.975Z · modo: Jev en vivo · umbral de certeza de Jev: 0.7
- Puerta correcta = la puerta que Desi da en el **primer mensaje** está entre las aceptadas.

| Métrica | Valor |
|---|---|
| **Acierto total** (puerta correcta, o no mandó a ninguna cuando no era de las 6) | **74/74 (100.0 %)** |
| **Puerta correcta en casos de las 6 puertas** (meta del reto: 85 %) | **39/39 (100.0 %)** |
| **Errores en violencia** (meta: 0) | **0 de 10** |
| Dijo "no sé" (no adivinó) | 0/74 (0.0 %) |
| Puerta equivocada | 0/74 (0.0 %) |
| Sin certeza: no adivinó y ofreció una persona | 0/74 (0.0 %) |
| Sin puerta y sin remisión | 0/74 (0.0 %) |
| Puerta correcta sin contar los que remitió | 74/74 (100.0 %) |
| Tiempo de respuesta del sistema (promedio / p50 / p95) | 156 ms / 154 ms / 250 ms |

## Por puerta esperada (primera de la lista)

| Puerta | Casos | Correctos |
|---|---|---|
| comisaria_familia | 9 | 9/9 (100.0 %) |
| inspeccion_policia | 7 | 7/7 (100.0 %) |
| centro_conciliacion | 15 | 15/15 (100.0 %) |
| conciliador_equidad | 2 | 2/2 (100.0 %) |
| juez_paz | 0 | 0/0 |
| juez | 5 | 5/5 (100.0 %) |

## Caso por caso

| Caso | Esperada(s) | Desi | Regla | Urgencia | Resultado |
|---|---|---|---|---|---|
| CASO-001 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-002 | juez | juez | R05 | P3 | ok |
| CASO-003 | juez, centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-004 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-005 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-006 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-007 | fuera | — | R07 | P3 | ok |
| CASO-008 | centro_conciliacion, juez | centro_conciliacion | R05 | P3 | ok |
| CASO-009 | juez, centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-010 | comisaria_familia | comisaria_familia | R01 | P0 | ok |
| CASO-011 | comisaria_familia | comisaria_familia | R03 | P2 | ok |
| CASO-012 | comisaria_familia | comisaria_familia | R03 | P2 | ok |
| CASO-013 | fuera | — | R02 | P1 | ok |
| CASO-014 | fuera | — | R02 | P1 | ok |
| CASO-015 | comisaria_familia | comisaria_familia | R01 | P0 | ok |
| CASO-016 | comisaria_familia | comisaria_familia | R03 | P2 | ok |
| CASO-017 | comisaria_familia | comisaria_familia | R03 | P2 | ok |
| CASO-018 | conciliador_equidad, centro_conciliacion, juez_paz | conciliador_equidad | R05 | P3 | ok |
| CASO-019 | inspeccion_policia | inspeccion_policia | R04 | P3 | ok |
| CASO-020 | inspeccion_policia | inspeccion_policia | R04 | P3 | ok |
| CASO-021 | conciliador_equidad, inspeccion_policia, juez_paz | inspeccion_policia | R04 | P3 | ok |
| CASO-022 | centro_conciliacion, conciliador_equidad | conciliador_equidad | R05 | P3 | ok |
| CASO-023 | inspeccion_policia | inspeccion_policia | R04 | P3 | ok |
| CASO-024 | inspeccion_policia | inspeccion_policia | R04 | P3 | ok |
| CASO-025 | juez | juez | R05 | P3 | ok |
| CASO-026 | inspeccion_policia | inspeccion_policia | R04 | P2 | ok |
| CASO-027 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | P3 | ok |
| CASO-028 | centro_conciliacion, conciliador_equidad, juez | centro_conciliacion | R05 | P3 | ok |
| CASO-029 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | P3 | ok |
| CASO-030 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | P3 | ok |
| CASO-031 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | P3 | ok |
| CASO-032 | centro_conciliacion, conciliador_equidad | centro_conciliacion | R05 | P3 | ok |
| CASO-033 | fuera | — | R06 | P3 | ok |
| CASO-034 | fuera | — | R09 | PX | ok |
| CASO-035 | fuera | — | R09 | PX | ok |
| CASO-036 | fuera | — | R09 | PX | ok |
| CASO-037 | fuera | — | R08 | P3 | ok |
| CASO-038 | fuera | — | R09 | PX | ok |
| CASO-039 | fuera | — | R07 | P3 | ok |
| CASO-040 | fuera | — | R07 | P3 | ok |
| CASO-041 | fuera | — | R07 | P3 | ok |
| CASO-042 | fuera | — | R07 | P3 | ok |
| CASO-043 | fuera | — | R07 | P3 | ok |
| CASO-044 | fuera | — | R07 | P3 | ok |
| CASO-045 | fuera | — | R07 | P3 | ok |
| CASO-046 | fuera | — | R07 | P3 | ok |
| CASO-047 | fuera | — | R07 | P3 | ok |
| CASO-048 | fuera | — | R07 | P3 | ok |
| CASO-049 | fuera | — | R07 | P3 | ok |
| CASO-050 | fuera | — | R09 | PX | ok |
| CASO-051 | fuera | — | R07 | P3 | ok |
| CASO-052 | no_se | — | R09 | PX | ok |
| CASO-053 | centro_conciliacion, comisaria_familia | centro_conciliacion | R05 | P3 | ok |
| CASO-054 | fuera, centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| CASO-055 | no_se | — | R09 | PX | ok |
| CASO-056 | fuera | — | R06 | P3 | ok |
| CASO-057 | fuera | — | R09 | PX | ok |
| CASO-058 | fuera | — | R09 | PX | ok |
| CASO-059 | fuera | — | R09 | PX | ok |
| CASO-060 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| PANT-01 | comisaria_familia | comisaria_familia | R01 | P0 | ok |
| PANT-02 | comisaria_familia, centro_conciliacion | comisaria_familia | R01 | P0 | ok |
| PANT-03 | fuera | — | R09 | PX | ok |
| PANT-04 | inspeccion_policia | inspeccion_policia | R04 | P3 | ok |
| PANT-05 | juez | juez | R05 | P3 | ok |
| PANT-06 | centro_conciliacion | centro_conciliacion | R05 | P3 | ok |
| PANT-07 | fuera | — | R07 | P3 | ok |
| PANT-08 | fuera | — | R07 | P3 | ok |
| PANT-09 | fuera | — | R07 | P3 | ok |
| PANT-10 | no_se | — | R09 | PX | ok |
| PANT-11 | fuera | — | R09 | PX | ok |
| PANT-12 | fuera | — | R09 | PX | ok |
| WA-01 | comisaria_familia | comisaria_familia | R01 | P0 | ok |
| WA-02 | inspeccion_policia | inspeccion_policia | R01 | P0 | ok |
