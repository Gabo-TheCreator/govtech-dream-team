---
titulo: Base nivel 2 (Excel de Juan) — qué es y cómo migrarla a la BD
fecha: 2026-12-13
fuente: docs/base-nivel2-a-que-puerta-toco-2026-12-12.xlsx (rama Juan, ya en main)
estado: propuesta de Claude para Esteban; revisar
---

# Base nivel 2: qué es y cómo migrarla

## Qué es (confirmado, leído del Excel)

Para cada **conflicto social colectivo** (no judicial), dice a qué entidad del Estado
llevarlo, con qué competencia y desde qué norma. Lo hizo Juan Felipe con normas leídas
en el Gestor Normativo de Función Pública el 12-dic-2026.

| Hoja | Filas | Qué tiene |
|---|---|---|
| Base | 36 (N2-001 a N2-036) | Tipo de conflicto en palabras de la gente, puerta principal, dependencia, competencia, norma y artículo, URL, estado, segunda puerta, quién acompaña, trámite SUIT, notas |
| Entidades | 26 | Qué le toca y qué no a cada entidad, con artículo |
| Fuentes | 35 | Cada norma con URL y vigencia |
| Supuestos | 19 | Criterios de enrutamiento que NO salen de la norma |
| Taxonomía | 39 | Familias, condiciones, estados, señales de escalamiento, prioridad |

Estado de las 36 filas: 31 «Verificada en texto», 3 «Verificada parcial» (N2-021
consulta previa, N2-023 vivienda, N2-031 acuerdos incumplidos), 2 «Por verificar»
(N2-035 género, N2-036 ICBF).

## Cómo encaja con Desi (inferencia)

- **Es otro nivel.** El motor de Desi (R01–R09) y los 60 casos son problemas
  **individuales** (ruido, alimentos, custodia, violencia, EPS). Esta base es
  **colectiva**: juntas de acción comunal, sindicatos, comunidades étnicas, veredas.
  LegalApp cubre el nivel 1 individual; esta base lo complementa, no choca.
- **Solapes con temas actuales del contrato:** `salud_eps` ↔ N2-008/009,
  `servicios_consumo` ↔ N2-001/002, `peticiones` ↔ N2-034 (puerta equivocada: la
  entidad debe remitir en 5 días, Ley 1755 art. 21).
- **Lo que falta en el contrato:** `tema_principal` no tiene socioambiental, laboral
  colectivo, tierras, étnico, infraestructura, agro ni protesta. Hoy esos relatos
  caen en `otros` → R09. Para usar la base hace falta una señal «es colectivo» y un
  tema `conflicto_social` (o una pregunta de Jev que elija entre las 10 familias).
- **Riesgo:** N2-032 (bloqueo, riesgo de violencia) y N2-033 (amenazas a DDHH) deben
  pasar primero por el filtro de riesgo (R01, 123), no por la tabla.

## Qué migrar a la BD (propuesta para Esteban)

1. `entidad` (26) — clave `entidad_id`.
2. `norma` (35) — norma, url, repositorio, fecha_lectura, vigencia.
3. `conflicto_n2` (36) — todas las columnas de Base + `entidad_id` (FK) +
   `norma_id` (FK) + `nivel_puerta` normalizado.
4. `supuesto` (19) y `taxonomia` (39) — como catálogos de referencia.

**Limpieza antes de migrar:**

- 12 nombres de «Entidad que resuelve» no coinciden con la hoja Entidades (por
  ejemplo «Alcaldía municipal» frente a «Alcaldía municipal o distrital», o
  «La entidad que firmó el acuerdo»). Hay que mapearlos a mano o dejarlos como
  puerta *dinámica*.
- «Nivel de la puerta» tiene 15 variantes de texto libre; pasarlas a un enum
  (empresa, municipal, departamental, regional, nacional, dinámica).
- «Trámite SUIT» está vacío en 34 de 36 filas (normal: SUIT solo registra trámites).
- Solo las filas «Verificada en texto» deberían rutear en producción; las parciales y
  «Por verificar» deben salir marcadas como no verificadas.
- Lo jurídico (competencias y supuestos de Cerebro): **validar con abogado.**
