# Componentes — Desenredo

> **Estado:** Propuesta v1 / aprobable
> Matriz implementable de componentes con estados, jerarquía, accesibilidad y **microcopy real** en español claro. Todos los colores y medidas salen de `../tokens/tokens.css` / `../tokens/tokens.json`; aquí no se inventan valores.

## Principios que atan a todos los componentes

1. **La criticidad nunca depende solo del color.** Peligro, advertencia y verificado se distinguen por **icono + texto + forma**, no por el matiz. (Ver `../accesibilidad.md §2`.)
2. **Rojo = PELIGRO INMEDIATO, y nada más.** Un botón destructivo de formulario no usa el rojo de peligro.
3. **Todo dato mostrable cita su fuente.** Si no hay `fuente + fecha + estado`, no se pinta como verificado.
4. **Foco siempre visible**, objetivo táctil **≥ 44×44 px**, y todo operable con teclado.
5. **Honestidad antes que completitud:** es válido —y a veces obligatorio— mostrar "no lo sabemos con certeza".

## Estados que cada componente debe contemplar

`default` · `hover` · `focus` (visible) · `disabled` · `loading` · `error` · `vacío` · `sin cobertura` · `offline`

No todos los componentes usan los nueve; cada ficha marca cuáles aplican.

---

## 1. CTA primario — `c-btn--primario`

Acción principal de una pantalla. Uno por vista (jerarquía clara).

- **Colores:** fondo `--color-accion` (petróleo), texto `--color-accion-texto` (marfil). Contraste 7.03:1 ✓.
- **Tamaño:** alto mínimo 48px, padding `--sp-3 --sp-5`, radio `--radio-md`.
- **Estados:**
  - `hover`: oscurece a `--color-accion-hover`.
  - `focus`: outline `--foco-ancho` `--color-foco` con `--foco-offset`.
  - `disabled`: `--color-neutro-200` fondo, `--color-neutro-500` texto, cursor `not-allowed`, `aria-disabled="true"`. (Contraste reducido es aceptable en deshabilitado.)
  - `loading`: texto se mantiene, se añade spinner y `aria-busy="true"`; el botón no se puede volver a pulsar.
- **Microcopy (ejemplos):** `Ver a quién acudir` · `Continuar` · `Mostrar la ruta`.

## 2. CTA de EMERGENCIA — `c-btn--peligro`

**Único componente que usa el rojo de peligro.** Aparece cuando `decision.criticidad = peligro_inmediato` (P0), **antes del mapa y sin scroll**.

- **Colores:** fondo `--color-peligro`, texto blanco. Contraste 5.9:1 ✓. Icono de teléfono + texto; borde grueso para distinguir por forma.
- **Acción:** `tel:123` (llamada directa).
- **Microcopy:** **`Llamar al 123 ahora`**. Debajo, en texto normal: `Si estás en peligro en este momento, llama. Desenredo no es una línea de emergencia.`
- **Accesibilidad:** se anuncia con `role="alert"` el bloque contenedor; el botón es lo primero en el orden de foco de la pantalla.
- **Regla dura:** nunca se muestra atenuado, nunca detrás de un scroll, nunca compite con otro CTA rojo.

## 3. Botón secundario / terciario — `c-btn--secundario`, `c-btn--texto`

- **Secundario:** borde `--borde-fuerte` petróleo, fondo transparente, texto petróleo.
- **Terciario (texto):** solo texto petróleo subrayado al hover; para acciones de bajo peso (`Volver`, `Editar mi relato`).
- Mismos estados de foco/disabled que el primario.

## 4. Textarea del relato — `c-relato`

Campo donde la persona cuenta qué pasó. Es la entrada principal del producto.

- **Label visible:** `Cuéntanos qué pasó` (nunca solo placeholder).
- **Placeholder:** `Por ejemplo: "Me despidieron sin pagarme la liquidación" o "Hay un vecino amenazándome".`
- **Ayuda:** `Escribe con tus palabras. No necesitas términos legales.`
- **Estados:**
  - `focus`: borde `--color-foco`, outline visible.
  - `error`: borde `--color-peligro`, mensaje bajo el campo con icono: `Necesitamos que nos cuentes algo para poder orientarte.` Enlazado con `aria-describedby`.
  - `loading` (al enviar): botón en loading, textarea `readonly`.
- **Accesibilidad:** `<label for>` real, `aria-invalid` en error, contador opcional no bloqueante.

## 5. Selector / opción única — `c-opcion`

Para aclaraciones de un solo turno (R09: **máximo una pregunta por turno**).

- Radios o tarjetas pulsables grandes (≥44px), texto a la izquierda, estado seleccionado por **borde grueso + check + fondo**, no solo color.
- **Microcopy ejemplo (aclaración territorial):** pregunta `¿En qué municipio ocurrió?` con opciones y una salida `No estoy seguro`.
- `focus` recorre opciones con teclado (flechas); `Enter`/`Espacio` selecciona.

## 6. Tarjeta de ENTIDAD — `c-tarjeta-entidad`

A quién acudir. Resultado central del ruteo.

- **Contenido:** nombre de la entidad, qué resuelve, canal (línea/sede/en línea), y **etiqueta de evidencia** (ver §9).
- **Jerarquía:** nombre (xl, tinta) → servicio (base) → canal (acción) → fuente (xs, neutro).
- **Competencia antes que cercanía (HU-02):** si la entidad competente no es la más cercana, se rotula: `Esta es la entidad que atiende tu caso, aunque no sea la más cerca.`
- **Estados:** `vacío` (sin resultados aún), `sin cobertura` (§ estado abajo), `offline`.

## 7. Tarjeta de TRÁMITE — `c-tarjeta-tramite`

Qué hacer. Los atributos son **ejes independientes**, cada uno con su propio indicador (no se mezclan en un solo semáforo):

- **Costo:** `Gratuito` / `Tiene costo` / `No verificado` — icono de moneda + texto.
- **¿Necesita abogado?:** `No necesitas abogado` / `Requiere abogado` / `No verificado`.
- **¿En línea?:** `Se puede en línea` / `Presencial` / `Mixto`.
- Cada eje se muestra como chip propio con icono+texto; un dato `No verificado` se ve distinto (forma punteada), nunca se disfraza de confirmado.
- **Microcopy de borde:** `Confírmalo en la fuente antes de desplazarte.`

## 8. Etiqueta de EVIDENCIA / cita de fuente — `c-evidencia`

Acompaña todo dato factual.

- **Formato:** `Fuente: {organismo} · {fecha_consulta} · {estado}`.
- **Estados de `estado`:**
  - `verificada`: icono de check, texto `Verificada`.
  - `por_confirmar`: icono de reloj, texto `Por confirmar`, forma punteada.
  - `vencida`: icono de alerta, texto `Puede estar desactualizada ({fecha})`.
- Es un `<cite>`/enlace cuando hay URL; abre la fuente oficial en pestaña nueva con `rel="noopener"`.
- **Nunca** se oculta por estética: sin evidencia visible, el dato no es confiable.

## 9. Alertas — `c-alerta`

Tres niveles, distinguibles sin color:

| Nivel | Token fondo | Icono | Rol ARIA | Uso |
|---|---|---|---|---|
| Info | `--color-info-suave` | ℹ (círculo) | `status` | Contexto, siguiente paso. |
| Advertencia | `--color-advertencia-suave` | △ (triángulo) | `status` | "Dato por confirmar", plazo cercano. |
| Peligro | `--color-peligro-suave` | ◆/⬢ (icono fuerte) | `alert` | Solo seguridad: P0, arma, amenaza. |

- Advertencia usa `--color-advertencia-base` (#8A5A00) para texto: 5.41:1 sobre su fondo ✓.
- La forma del icono (círculo/triángulo/rombo) distingue el nivel aunque no haya color.

## 10. Barra de navegación / encabezado — `c-nav`

- Logo (lockup o símbolo), título de paso, y acción de volver.
- `Volver` siempre disponible y operable con teclado; el foco entra primero al encabezado al cambiar de pantalla (anuncio para lector de pantalla).
- En móvil (320/390) colapsa a símbolo + título corto.

## 11. Mapa opcional + alternativa en texto — `c-mapa`

- El mapa es **complemento, no requisito**. Siempre existe una **lista/ficha en texto** con la misma información (dirección, horario, cómo llegar).
- **Estado `offline` / sin tiles:** se oculta el mapa y se muestra la ficha en texto con aviso: `No pudimos cargar el mapa. Aquí tienes los datos en texto.`
- **Nunca** se pinta un pin de un candidato no verificado (ver estado SIN COBERTURA).
- Accesible: la información no vive solo en el mapa; el mapa no es foco obligatorio.

---

## Estado transversal: SIN COBERTURA

Cuando `decision.ruta_id = null` por falta de fuente local verificada (regla R08):

- **No** se muestra ninguna sede ni pin.
- Mensaje honesto: `Todavía no tenemos una sede verificada para esto en tu municipio. No vamos a mandarte a una dirección sin confirmar.`
- Se ofrece alternativa nacional verificada (p. ej. LegalApp) y la opción `Avísanos qué falta`.
- Visualmente usa el patrón de alerta **info**, no de error: no es una falla de la persona.

## Estado transversal: offline

- Banner `status`: `Estás sin conexión. Mostramos lo último que guardamos; algunos datos pueden haber cambiado.`
- Acciones que requieren red quedan `disabled` con motivo visible.
- El seguimiento local del caso sigue legible (es local).

## Resumen de accesibilidad por componente

- Todo control interactivo: foco visible (`--foco-ancho`/`--color-foco`), ≥44px, operable con teclado.
- Mensajes de error enlazados con `aria-describedby`; campos inválidos con `aria-invalid`.
- Alertas de seguridad (P0) con `role="alert"`; info/advertencia con `role="status"`.
- Orden de foco lógico; en P0 el CTA de emergencia es el primer parada.
- Contrastes medidos en `../accesibilidad.md`.
