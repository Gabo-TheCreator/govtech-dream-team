# Marca — Desenredo

> Estado: **Propuesta v1 / aprobable** (no confirmada por el equipo).
> El nombre, el símbolo y el copy de marca son una propuesta lista para aprobar, no una decisión cerrada. Si el equipo aprueba otra identidad (p. ej. desde Claude Design), se reconcilia y se enlaza, no se reemplaza sin evidencia. Ver [`../README.md`](../README.md).

## Identidad

- **Nombre:** Desenredo.
- **Promesa:** «Encuentra tu siguiente paso».
- **Frase de entrada (home):** «Cuéntanos qué pasó. Te ayudamos a encontrar a quién acudir».
- **Concepto:** «del nudo al camino» — alivio (desenredar el lío) + dirección (hacia dónde ir).
- **Qué NO es (disclaimer de marca, debe verse en la app):** Desenredo **no es oficial**, **no radica**, **no es un abogado** ni **sustituye a emergencias**. Orienta a la puerta competente con su fuente; la persona actúa.

Esto es coherente con el reto «¿A qué puerta toco?» (Ministerio de Justicia) y con `brain/06-taxonomia-y-ruteo.md`: la app orienta, cita la fuente y remite a una persona cuando no hay certeza.

## Logo y variantes (SVG editable, sin dependencias externas)

Todos los SVG son planos: sin `<script>`, sin `<image>`, sin fuentes embebidas (usan el stack de sistema). Se abren en navegador o editor de SVG y se editan como nodos.

| Archivo | Uso |
|---|---|
| [`simbolo.svg`](simbolo.svg) | Símbolo solo (el nudo que se endereza en camino). App icon grande, splash, sello. |
| [`wordmark.svg`](wordmark.svg) | Solo el nombre, con trazo-camino bajo la palabra. Encabezados donde el símbolo ya está presente. |
| [`lockup-horizontal.svg`](lockup-horizontal.svg) | Lockup principal: símbolo + «Desenredo» + promesa. Barra superior, pie, pitch deck. |
| [`lockup-mono.svg`](lockup-mono.svg) | Una sola tinta (`#14283A`) para impresión en negro, sellos, documentos. |
| [`lockup-inversa.svg`](lockup-inversa.svg) | Para fondo oscuro: símbolo en petróleo claro (`#5FD3C8`) + texto marfil. |
| [`favicon.svg`](favicon.svg) | Ícono cuadrado redondeado (favicon / app icon). |

### El símbolo

Un trazo continuo que a la izquierda se cruza sobre sí mismo (**nudo**: el problema enredado) y hacia la derecha se endereza y abre hasta un punto meta (**camino**: la dirección). El cruce (efecto «over-under») se logra tapando el punto de paso con una línea del color del fondo; si cambias el fondo, cambia también el color de esa línea de máscara (en `lockup-inversa.svg` es tinta; en los claros es marfil `#F8F7F2`, sobre papel blanco usar `#FFFFFF`).

### Reglas de uso

- **Área de respeto:** dejar alrededor del lockup un margen ≥ a la altura de la letra «D» del wordmark.
- **Tamaño mínimo legible:** símbolo ≥ 24px; lockup horizontal ≥ 120px de ancho.
- **No:** deformar, rotar, re-colorear fuera de la paleta de marca, poner el lockup petróleo sobre fondo oscuro (usar la variante inversa) ni añadir sombras duras.
- **Color del símbolo:** petróleo `#006B63` sobre claro; `#5FD3C8` sobre oscuro; tinta `#14283A` en mono.

## Tipografía

- **Fuente de marca:** **Atkinson Hyperlegible** (Braille Institute) — diseñada para máxima legibilidad y distinción de caracteres, idónea para una app de justicia con usuarios diversos. Licencia de libre uso (SIL OFL).
- **Dónde se obtiene:** <https://www.brailleinstitute.org/freefont>. **No se embebe el binario en este repo.** Para servirla, descargar los `.woff2` oficiales y usar el bloque `@font-face` documentado (comentado) en [`../tokens/tokens.css`](../tokens/tokens.css), apuntando a `/fonts/…` local.
- **Fallback de sistema (si no se carga la fuente):** `'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif`. El layout no se rompe sin la fuente.
- **Pesos:** Atkinson Hyperlegible trae Regular (400) y Bold (700). El token `--peso-medium` (600) cae a Bold si no se carga un peso intermedio.
- Escala, interlineado y uso: ver [`../tokens/tokens.json`](../tokens/tokens.json) → `tipografia`.

## Color de marca

- **Tinta** `#14283A` — texto principal, barras, encabezados.
- **Petróleo** `#006B63` — acción primaria (no peligro), enlaces, símbolo.
- **Marfil** `#F8F7F2` — fondo cálido, bajo deslumbramiento.
- **Rojo** `#B3261E` — **exclusivo de PELIGRO INMEDIATO (P0)**. No usar para nada más.
- **Ámbar** `#8A5A00` — advertencia (dato sin verificar / desactualizado / en conflicto).

**Regla transversal:** el color nunca comunica criticidad por sí solo; siempre va con icono + texto + forma (ver [`../accesibilidad.md`](../accesibilidad.md) §2). Paleta completa y ratios de contraste medidos en [`../tokens/`](../tokens/) y [`../accesibilidad.md`](../accesibilidad.md).

## Voz y tono (microcopy)

- **Claro y directo**, español colombiano, sin tecnicismos jurídicos innecesarios. Trata de «tú/usted» de forma consistente — la demo usa **tú** cercano pero respetuoso.
- **Honesto sobre los límites:** nunca afirmar que el Estado «ya recibió», que una sede «es la correcta» sin fuente, ni prometer tiempos del Estado.
- **Riesgo primero, sin alarmismo gratuito:** en peligro inmediato, instrucción corta y accionable; fuera de peligro, calma y orden.
- Siempre que se muestre un dato (dirección, teléfono, horario, competencia): **fuente + fecha + estado**. «No encontrado en la consulta pública» ≠ «no existe».
