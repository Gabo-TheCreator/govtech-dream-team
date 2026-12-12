# QA, criterios de aceptación e integración — Desenredo

> **Estado:** Propuesta v1 / aprobable
> Checklist para validar la implementación contra el sistema de diseño y contra los contratos de `brain/06-taxonomia-y-ruteo.md`. Pensado para que Gabriel pueda aceptar/rechazar con criterios concretos.

## 1. Criterios de aceptación (lo que debe cumplirse SÍ o SÍ)

### Seguridad primero
- [ ] Ante P0 (`decision.criticidad = peligro_inmediato`), el CTA **Llamar al 123** aparece **antes del mapa y sin scroll**.
- [ ] El bloque de emergencia se anuncia con `role="alert"` y es el **primer** elemento en el orden de foco.
- [ ] El mapa queda bloqueado hasta que la persona indique estar a salvo.
- [ ] El paso de protección (Comisaría) se muestra **después**, nunca encima del 123.

### Ejes independientes
- [ ] Tema/subtipo, criticidad, urgencia (P0–P4) y siguiente acción se muestran como **dimensiones separadas**, no fundidas en un solo semáforo.
- [ ] En la ficha de trámite, costo / abogado / en línea son **chips independientes**.

### Evidencia obligatoria
- [ ] Todo dato factual muestra `Fuente: {organismo} · {fecha} · {estado}`.
- [ ] Un dato sin fuente+fecha+estado **no** se pinta como verificado.
- [ ] Estados `por_confirmar` / `vencida` se ven distintos de `verificada` (forma, no solo color).

### Nunca mentir sobre ubicación
- [ ] Con `ruta_id = null` (SIN COBERTURA) **no** se muestra sede ni pin.
- [ ] No se pinta jamás un candidato de OSM sin verificar.
- [ ] Se ofrece alternativa nacional verificada + "avísanos qué falta".

### Encuadre del producto
- [ ] Disclaimer visible: Desenredo **no radica, no es autoridad, no es abogado, no reemplaza emergencias**.
- [ ] Competencia antes que cercanía (HU-02): se rotula cuando la entidad competente no es la más cercana.
- [ ] Máximo **una pregunta de aclaración por turno** (R09).

## 2. Checklist de accesibilidad (AA)
- [ ] Todos los pares de color usados pasan su umbral (`accesibilidad.md`; verificar con `scripts/contraste.py`, exit 0).
- [ ] La criticidad se distingue por **icono + texto + forma**, no solo color.
- [ ] Foco visible en todo control (outline `--color-foco`).
- [ ] Objetivos táctiles ≥ 44×44 px.
- [ ] Todo operable con teclado; orden de foco lógico; `Volver` siempre disponible.
- [ ] Labels reales (`<label for>`), no solo placeholder; errores con `aria-describedby` + `aria-invalid`.
- [ ] Alertas de seguridad con `role="alert"`; info/advertencia con `role="status"`.
- [ ] Respeta `prefers-reduced-motion`.
- [ ] Layout correcto en 320 / 390 / escritorio.

## 3. Checklist de tokens y marca
- [ ] No hay colores hardcodeados; todo viene de `tokens.css` / `tokens.json`.
- [ ] El rojo de peligro **solo** se usa en el CTA de emergencia y alertas de peligro.
- [ ] Nombres de token en CSS y JSON coinciden 1:1.
- [ ] Tipografía Atkinson Hyperlegible con fallback de sistema; la fuente **no** va embebida en el repo.
- [ ] Logo: se usa una variante aprobada; respeta área de respeto y tamaños mínimos (`marca/README.md`).

## 4. Checklist de estados por componente
Para cada componente de `componentes/`, verificar los estados que apliquen:
- [ ] default / hover / focus / disabled / loading / error / vacío / sin cobertura / offline.
- [ ] Microcopy real (no "lorem"), en español claro, sin jerga legal innecesaria.

## 5. Validación técnica (ejecutable)
```bash
# JSON (tokens + fixtures)
for f in brain/diseno/desenredo/tokens/*.json brain/diseno/desenredo/fixtures/*.json; do \
  python3 -m json.tool "$f" > /dev/null && echo "OK $f" || echo "FALLA $f"; done

# SVG
for f in brain/diseno/desenredo/marca/*.svg; do \
  xmllint --noout "$f" && echo "OK $f" || echo "FALLA $f"; done

# Contraste WCAG
python3 brain/diseno/desenredo/scripts/contraste.py   # exit 0 = todos pasan
```

---

## 6. Integración para Gabriel

### 6.1 Consumir tokens en CSS
```html
<link rel="stylesheet" href="brain/diseno/desenredo/tokens/tokens.css">
<style>
  .cta-primario {
    background: var(--color-accion);
    color: var(--color-accion-texto);
    min-block-size: 48px;
    padding: var(--sp-3) var(--sp-5);
    border-radius: var(--radio-md);
  }
  .cta-primario:focus-visible {
    outline: var(--foco-ancho) solid var(--color-foco);
    outline-offset: var(--foco-offset);
  }
</style>
```

### 6.2 Consumir tokens en JS (JSON)
```js
import tokens from './brain/diseno/desenredo/tokens/tokens.json' assert { type: 'json' };
const petroleo = tokens.color.marca.petroleo; // mismo nombre que en CSS
```

### 6.3 Incrustar un SVG de marca
```html
<!-- Inline para poder colorear con currentColor / CSS -->
<img src="brain/diseno/desenredo/marca/lockup-horizontal.svg" alt="Desenredo — Encuentra tu siguiente paso" width="220">
```

### 6.4 Pintar una decisión (contrato de fixture)
```js
// fixture = caso-010-peligro-inmediato.json
if (fixture.ui_hints.mostrar_riesgo_primero) {
  renderBloqueEmergencia(fixture.ui_hints.cta_emergencia); // ANTES del mapa, sin scroll
  bloquearMapa();
}
renderAccionPrimaria(fixture.decision.accion_primaria);
fixture.evidencia_fuente.forEach(renderCita); // Fuente: organismo · fecha · estado
```

### 6.5 Frontera diseño ↔ backend
- **El diseño asume** que el backend entrega `decision` + `evidencia_fuente` + `ui_hints` con la forma de los fixtures.
- **El diseño NO decide** la ruta ni las reglas; solo sabe pintar el resultado y sus estados.
- Si el backend aún no existe, los fixtures de `fixtures/` sirven como datos de desarrollo.
- Cualquier dato sin `estado: "verificada"` debe pintarse como no confiable; esa decisión es del diseño y es innegociable.

## 7. Pendientes conocidos (honestidad de alcance)
- Identidad en estado **aprobable v1**, no confirmada por Esteban.
- Falta reconciliar con artefactos de Claude Design si/cuando existan (no se encontraron a la fecha).
- Galería HTML es estática y local; no sustituye pruebas en el dispositivo real.
