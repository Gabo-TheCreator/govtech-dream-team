# Flujos y contratos de interfaz — Desenredo

> **Estado:** Propuesta v1 / aprobable
> Describe las pantallas como **contratos de interfaz**: qué entra, qué muestra, qué estados debe saber pintar y cómo se conecta con `decision` / `evidencia_fuente` de `brain/06-taxonomia-y-ruteo.md`. Se apoya en `../componentes/` y `../tokens/`.

## Mapa de pantallas

| # | Pantalla | Entra | Sale |
|---|---|---|---|
| P1 | **Relato** | texto libre | `hechos` iniciales |
| P2 | **Aclaración** (0–N turnos, **máx. 1 pregunta por turno**, R09) | respuesta única | `hechos` completados |
| P3 | **Orientación / prioridad** | `decision` | criticidad + urgencia + acción primaria |
| P4 | **Ruta / entidad** | `ruta` + `evidencia_fuente` | a quién acudir, con fuente |
| P5 | **Ficha de trámite** | `tarjeta-tramite` | costo/abogado/en línea (ejes independientes) |
| P6 | **Seguimiento local** | estado guardado localmente | recordatorio de siguiente paso |

Mockups lo-fi existentes: `../../pantallas-hu.svg` (P1–P4). **No se reemplazan**; este documento los complementa con estados y contratos.

## Regla maestra de orden: seguridad primero

Antes de pintar P3/P4 normales, la interfaz evalúa `ui_hints.mostrar_riesgo_primero`:

- Si **true** (P0): se pinta el **bloque de emergencia** (CTA `Llamar al 123 ahora`) **antes del mapa y sin scroll**, con `role="alert"`. El mapa queda bloqueado hasta que la persona indique que está a salvo.
- Si **false**: flujo normal de orientación.

Esto implementa R01 (seguridad antes que competencia, antes que cercanía).

---

## Contrato por pantalla

### P1 · Relato
- **Componente:** `c-relato` (textarea con label visible).
- **Estados:** default, focus, error (`Necesitamos que nos cuentes algo…`), loading al enviar.
- **Salida:** dispara extracción de `hechos`. La UI no decide la ruta; solo recoge el relato.

### P2 · Aclaración
- **Regla R09:** una sola pregunta por turno. Si faltan varios datos, se preguntan de a uno.
- **Componente:** `c-opcion` (opciones grandes) + salida `No estoy seguro`.
- **Honestidad:** `No estoy seguro` es una respuesta válida que no bloquea; lleva a orientación genérica si es necesario.

### P3 · Orientación / prioridad
- **Entrada:** `decision { criticidad, urgencia, accion_primaria, acciones_secundarias }`.
- **Muestra:** la **acción primaria** como CTA; la criticidad con icono+texto+forma (no solo color).
- **P0:** bloque de emergencia primero (ver regla maestra).
- **Estados:** loading (calculando), error (motor caído → mensaje honesto + líneas nacionales).

### P4 · Ruta / entidad
- **Entrada:** `ruta` + `evidencia_fuente[]`.
- **Componentes:** `c-tarjeta-entidad` + `c-evidencia` + `c-mapa` (opcional) con alternativa en texto.
- **Competencia antes que cercanía (HU-02):** rotular cuando la entidad competente no es la más cercana.
- **Estados clave:** `sin cobertura` (ruta_id null → mensaje honesto + alternativa nacional), `offline` (mapa oculto, ficha en texto).

### P5 · Ficha de trámite
- **Componente:** `c-tarjeta-tramite`. Costo, abogado y "en línea" como **chips independientes**; `No verificado` se ve distinto.
- **Microcopy de borde:** `Confírmalo en la fuente antes de desplazarte.`

### P6 · Seguimiento local
- Guarda el caso **en el dispositivo** (no radica nada, no es oficial).
- Recordatorio del siguiente paso y de los plazos si los hubiera.
- Funciona `offline` (es local).

---

## Recorrido de referencia A — CASO-019 · Ruido en curso (P3)

Fixture: `../fixtures/caso-019-ruido-en-curso.json`

1. **P1 Relato:** "Hay música durísima arriba ahora mismo."
2. **Extracción:** tema=convivencia, subtipo=ruido, temporalidad=ahora, seguridad=seguro. `mostrar_riesgo_primero = false`.
3. **P2 Aclaración (opcional, no bloquea):** `¿En qué localidad de Bogotá estás?` → sirve para la sede presencial, **no** para el reporte inmediato. Se puede saltar.
4. **P3 Orientación:** criticidad **baja**, urgencia **P3**, acción primaria = **reportar en curso**. Sin dramatizar.
5. **P4 Ruta:** entidad = Autoridad de Policía (convivencia); canal = Línea 123 para reporte de convivencia; con `c-evidencia` (LegalApp + Alcaldía, verificadas, 2026-12-12).
6. **Alternativa mostrada:** si es reiterado → ruta de convivencia / Inspección de Policía (no un centro de conciliación para el episodio de ahora).
7. **P6 Seguimiento local:** guarda "reporté ruido" + recordatorio si se repite.

**Lo que la UI NO hace aquí:** no manda al 123 como emergencia médica, no bloquea el mapa, no exige la localidad para dar el primer paso.

---

## Recorrido de referencia B — CASO-010 · Peligro inmediato (P0)

Fixture: `../fixtures/caso-010-peligro-inmediato.json`

1. **P1 Relato:** "Mi pareja me amenaza y hay un arma, tengo miedo ya."
2. **Extracción:** señales = amenaza_inmediata presente + arma presente. `mostrar_riesgo_primero = true`, `bloquear_mapa_hasta_seguridad = true`.
3. **Regla maestra R01:** la interfaz pinta, **antes que nada y sin scroll**, el bloque de emergencia:
   - CTA **`Llamar al 123 ahora`** (`c-btn--peligro`, `tel:123`), `role="alert"`, primer foco de la pantalla.
   - Texto: `Si estás en peligro en este momento, llama. Desenredo no es una línea de emergencia.`
4. **Acción secundaria (debajo, nunca encima del 123):** Línea 155 (orientación a mujeres víctimas de violencia).
5. **Mapa:** bloqueado hasta que la persona indique estar a salvo.
6. **Paso posterior (solo después de seguridad):** medida de protección en Comisaría de Familia — se muestra DESPUÉS, no reemplaza la llamada.
7. **Evidencia:** 123 (Policía Nacional) y 155 (Consejería Equidad de la Mujer), verificadas, 2026-12-12.

**Lo que la UI NO hace aquí:** no pide municipio antes de mostrar el 123, no muestra trámites antes que seguridad, no se pone en el medio de la emergencia.

---

## Estados globales de carga / falla

- **Loading:** esqueleto o spinner con `aria-busy`; nunca pantalla en blanco sin aviso.
- **Falla del motor de reglas:** mensaje honesto `No pudimos calcular tu ruta ahora.` + líneas nacionales verificadas como salida segura. Nunca una ruta inventada.
- **Sin cobertura:** patrón info (no error), alternativa nacional, invitación a reportar el dato faltante.
- **Offline:** banner `status`, acciones de red deshabilitadas con motivo, seguimiento local intacto.
