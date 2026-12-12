# 04 — Herramientas del proyecto

Las piezas de infraestructura/datos que usa (o podría usar) «¿A qué puerta toco?», con **para qué sirve**, **cómo se demuestra verificable** y su **estado real**. Se mantiene la convención de certeza del repo.

> [!IMPORTANT]
> **Estado honesto.** Marcamos cada herramienta como **Propuesto** (recomendación, no conectada aún), **Conectado** (integrada pero no probada de punta a punta) o **Probado** (demostrado con evidencia). No tratar un «Propuesto» como si ya funcionara. El número de aciertos y los datos de la demo son **sintéticos**; nada de PII ni datos reales.

## Regla de credenciales (para las 5 herramientas)

- **Nunca** en el frontend, en la documentación, en `docs/`, en `brain/`, ni en el repo.
- **Local / desarrollo:** credenciales **individuales** de cada integrante en su `.env` local (ignorado por git). La **base del proyecto** (host, nombre de base, esquema, no secretos) vive como **configuración de backend**, no como secreto.
- **Despliegue:** solo **claves rotadas, de mínimo privilegio**, en un **gestor de secretos** (p. ej. variables del proveedor / secret manager). **Jamás** el valor en claro en ningún archivo versionado ni en el front.
- Este documento **no contiene** ningún valor, `.env`, ni credencial. No se leen secretos ni se hacen llamadas desde aquí.

## Las 5 herramientas

### 1. Croma — fuentes oficiales y citas
- **Para qué:** reunir y citar **fuentes oficiales** (normas, rutas de atención, directorios de entidades) para que cada ruta que da la app tenga **de dónde salió**. Es la capa de «esto lo dice tal fuente».
- **Demo verificable:** cada ruta mostrada en la demo trae una **cita a una fuente oficial pública**; se puede abrir y contrastar. Sin cita → no se afirma.
- **Fallback:** si una fuente no está disponible, la ruta se marca «sin fuente verificada» y no se presenta como hecho.
- **Estado:** **Propuesto** (ver `docs/fuentes-de-datos-croma.md` para alcance real).
- **Referencia:** [`docs/fuentes-de-datos-croma.md`](../docs/fuentes-de-datos-croma.md).

### 2. Firecrawl — extracción de sedes y horarios
- **Para qué:** extraer **sedes, direcciones y horarios** desde **sitios oficiales públicos** (inspecciones, comisarías, casas de justicia) para poblar el directorio del mapa.
- **Demo verificable:** cada registro extraído guarda **URL oficial de origen + snapshot (fecha de captura)** y pasa por **revisión humana** antes de entrar al set de demo. Se puede abrir el sitio y comparar contra el snapshot.
- **Fallback:** si un sitio no es accesible o cambia, se usa el **snapshot** marcado con su fecha; si no hay snapshot, el registro no entra. Para la demo basta un JSON de 8–10 sedes revisadas a mano.
- **Estado:** **Propuesto** (solo sitios **públicos**; no scrapea nada privado ni tras login).

### 3. TypeSafe / Jev — hechos, duda y reglas deterministas
- **Para qué:** convertir el relato de la persona y el estado de la app en **juicios tipados** (hay urgencia / no; el caso encaja en la ruta X con confianza **alta / baja / nula**). Si la confianza es baja o nula → **duda explícita** → remitir a una persona, no inventar ruta.
- **Demo verificable:** para cada caso del jurado se muestra el **juicio tipado** y la **regla determinista** que disparó la ruta; la decisión de enrutar es **auditable**, no una salida libre del LLM.
- **Fallback:** ante baja confianza, **derivación a humano / canal oficial** en vez de una ruta dudosa.
- **Estado:** **Propuesto** como capa de verificación sobre el ruteador (ver `brain/02-solucion-tecnica.md`).
- **Referencia:** [`02-solucion-tecnica.md`](02-solucion-tecnica.md).

### 4. MotherDuck — QA del set sintético
- **Para qué:** correr el **QA del set de casos sintéticos** (los 4 del jurado + las historias de la demo, cada uno en varias redacciones) y calcular **aciertos / total** de forma repetible.
- **Demo verificable:** se corre la lista real el domingo y se reporta «acierta X de Y»; **ese número va al deck y al video**. No se inventa.
- **Fallback:** si no hay MotherDuck disponible, el mismo set corre local (DuckDB / script) y produce el mismo conteo.
- **Estado:** **Propuesto** (herramienta de medición; datos **100 % sintéticos**).

### 5. ClickHouse — agregados sintéticos por localidad (mapa)
- **Para qué:** **agregados por localidad** (conteos/mapa de calor sintético) para la vista «panorama» de entidades. **No** duplica la persistencia de los casos: solo guarda **métricas agregadas**, no el caso individual.
- **Demo verificable:** el mapa de calor se alimenta de **agregados sintéticos por localidad de Bogotá**; se puede ver la consulta de agregación y que no contiene casos individuales.
- **Fallback:** si no hay ClickHouse, el mapa usa un JSON de agregados sintéticos precomputado.
- **Estado:** **Propuesto**; **no** es la base de verdad de los casos (esa es única, cacheada en repo — ver `02-solucion-tecnica.md`).

## Tabla resumen

| Herramienta | Rol | Estado | Dato clave de verificación |
|---|---|---|---|
| Croma | Fuentes oficiales + citas | Propuesto | Cita a fuente oficial por ruta |
| Firecrawl | Sedes/horarios de sitios públicos | Propuesto | URL oficial + snapshot fechado + revisión humana |
| TypeSafe / Jev | Hechos/duda → reglas deterministas | Propuesto | Juicio tipado + regla auditable por caso |
| MotherDuck | QA del set sintético | Propuesto | «acierta X de Y» medido el domingo |
| ClickHouse | Agregados sintéticos por localidad | Propuesto | Solo métricas agregadas, no casos |

## Separación propuesto vs conectado/probado

A día de hoy **ninguna** de las 5 está marcada como *Conectado* o *Probado* en este documento: son la arquitectura propuesta de datos/verificación. Cuando una se conecte y se pruebe de punta a punta, se **sube su estado aquí** con la evidencia (consulta, snapshot o corrida de QA). Hasta entonces, en el pitch se presentan como **plan de datos verificable**, no como algo ya funcionando.
