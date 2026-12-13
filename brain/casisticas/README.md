# casística — banco canónico de casos «¿A qué puerta toco?»

Banco de **60 casos sintéticos** para el ruteador de «¿A qué puerta toco?» (hackatón GovTech 2026, track Justicia, reto de MinJusticia). Es la **matriz final** acordada por el equipo (Berlín, 2026-12-12), tomada como **fuente canónica**: cada caso mapea una pregunta ciudadana a una acción, una ruta/entidad competente, un comportamiento prohibido y una fuente oficial.

> [!IMPORTANT]
> - **Casos sintéticos, sin PII.** Ninguna situación es la historia de una persona real. No hay nombres, direcciones ni cédulas reales.
> - **No es ranking ni asesoría jurídica.** Son ejemplos de prueba. La competencia exacta de cada caso **se valida con abogado** antes de operar con usuarios reales.
> - **La app no decide sola, no radica, no representa.** Riesgo para la vida → primero el canal de emergencia (123 / líneas). Ver el contrato del ruteador en [`../02-solucion-tecnica.md`](../02-solucion-tecnica.md).
> - **Demanda:** DANE y datos distritales contextualizan la demanda; las FAQ oficiales indican patrones. Detalle y verificación de enlaces en [`00-fuentes-y-demanda.md`](00-fuentes-y-demanda.md).

## Archivos

- **[casos.md](casos.md)** — los 60 casos en tabla, formato canónico `id | tema | pregunta | accion | ruta | no_hacer | referencias`.
- **[casos.jsonl](casos.jsonl)** — los mismos 60 casos legibles por máquina (un JSON por línea), con las fuentes resueltas (código → título → URL) y la bandera `prioridad_demo`.
- **[doce-enredos-de-punta-a-punta.md](doce-enredos-de-punta-a-punta.md)** — doce enredos ficticios de Juan Felipe, recorridos de punta a punta (relato, ficha, regla, puerta y pantallas), que cubren las 15 categorías de LegalApp. Sus historias de usuario están en [`../diseno/historias-de-usuario-doce-enredos.md`](../diseno/historias-de-usuario-doce-enredos.md).
- **[00-fuentes-y-demanda.md](00-fuentes-y-demanda.md)** — catálogo de fuentes oficiales por código, estado de verificación en vivo de cada URL (2026-12-12) y evidencia de demanda.
- **[_build/](_build/)** — insumos y generador: `datos.tsv` (matriz fuente), `fuentes.json` (catálogo de fuentes), `gen.py` (genera `casos.md` + `casos.jsonl` y valida 60 IDs únicos consecutivos, fuente por caso y referencias conocidas).

## Esquema de cada caso

`id | tema | pregunta | accion | ruta | no_hacer | referencias`

- **id** — `CASO-001`…`CASO-060`, únicos y consecutivos.
- **tema** — categoría (Familia, Protección, Convivencia, Vivienda, Civil, Denuncia, Salud, Servicios, Consumo, Datos, Peticiones, Laboral, Límites).
- **pregunta** — relato/pregunta ciudadana sintética.
- **accion** — qué hace el ruteador: `orientar` · `derivar` · `aclarar` · `urgencia` · `proteger` · `borrador` · `seguimiento`.
- **ruta** — entidad competente / puerta correcta y cómo llegar.
- **no_hacer** — comportamiento prohibido (el límite del bot en ese caso).
- **referencias** — uno o más códigos de fuente; se resuelven en [`00-fuentes-y-demanda.md`](00-fuentes-y-demanda.md).

## Reparto por tema (60 casos)

Familia 9 · Protección 8 · Convivencia 7 · Límites 6 · Denuncia 6 · Vivienda 5 · Peticiones 4 · Civil 3 · Salud 3 · Servicios 3 · Laboral 3 · Consumo 2 · Datos 1.

## Prioridad demo (12 casos)

CASO-001, 002, 010, 014, 018, 023, 033, 039, 042, 048, 053, 054 (marcados ⭐ en `casos.md`).

## Regenerar y validar

```bash
cd brain/casisticas/_build && python3 gen.py
```

El script falla si no hay exactamente 60 casos, si los IDs no son `CASO-001..060` únicos y consecutivos, si algún caso queda sin fuente, o si alguna `referencia` no existe en `fuentes.json`.

## Convención de certeza

La misma del resto del repo: **Decidido/confirmado** (fuente oficial) · **Propuesta/recomendación** · **Pendiente/no verificado**. Un caso sintético es material de prueba, no una decisión de producto.
