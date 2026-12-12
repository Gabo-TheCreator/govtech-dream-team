# Accesibilidad — Desenredo

> Estado: **Propuesta v1 / aprobable** (no confirmada por el equipo).
> Objetivo: **WCAG 2.1 AA**. En una app de justicia el acceso no es opcional: quien está en apuro o con baja visión tiene que poder actuar igual.

## 1. Contraste de color (ratios MEDIDOS)

Calculados con la fórmula de luminancia relativa de WCAG 2.1 sobre los valores exactos de [`tokens/tokens.css`](tokens/tokens.css). Objetivo: **4.5:1** texto normal, **3:1** texto grande (≥18px bold o ≥24px) y componentes de interfaz / bordes de estado.

| Par (texto sobre fondo) | Uso | Ratio | AA normal (4.5) | 3:1 UI/grande |
|---|---|---|---|---|
| tinta `#14283A` sobre marfil `#F8F7F2` | Cuerpo de texto | **14.04:1** | ✔ (AAA) | ✔ |
| tinta `#14283A` sobre blanco `#FFFFFF` | Texto en tarjeta | **15.06:1** | ✔ (AAA) | ✔ |
| texto-sutil `#55524A` sobre marfil | Metadatos (fuente/fecha) | **7.27:1** | ✔ (AAA) | ✔ |
| texto-sutil `#55524A` sobre blanco | Metadatos en tarjeta | **7.80:1** | ✔ (AAA) | ✔ |
| blanco `#FFFFFF` sobre petróleo `#006B63` | Texto en CTA primaria | **6.40:1** | ✔ | ✔ |
| blanco sobre acción-hover `#00544E` | CTA primaria hover | **8.83:1** | ✔ (AAA) | ✔ |
| blanco sobre peligro `#B3261E` | Texto en CTA emergencia | **6.54:1** | ✔ | ✔ |
| peligro-texto `#8C1D18` sobre peligro-suave `#FCECEA` | Texto en alerta de peligro | **7.95:1** | ✔ (AAA) | ✔ |
| peligro-texto `#8C1D18` sobre marfil | Texto de peligro sobre fondo | **8.50:1** | ✔ (AAA) | ✔ |
| advertencia `#8A5A00` sobre adv-suave `#FFF4D6` | Texto en alerta de advertencia | **5.41:1** | ✔ | ✔ |
| advertencia `#8A5A00` sobre marfil | Texto de advertencia sobre fondo | **5.53:1** | ✔ | ✔ |
| éxito `#1E6B4F` sobre éxito-suave `#E6F4EC` | Texto verificado | **5.66:1** | ✔ | ✔ |
| éxito `#1E6B4F` sobre blanco | Texto verificado en tarjeta | **6.42:1** | ✔ | ✔ |
| info `#0B5AA2` sobre info-suave `#E7F0FA` | Texto informativo | **6.08:1** | ✔ | ✔ |
| info `#0B5AA2` sobre blanco | Texto informativo en tarjeta | **7.00:1** | ✔ (AAA) | ✔ |
| petróleo `#006B63` sobre marfil | Enlaces | **5.96:1** | ✔ | ✔ |
| petróleo `#006B63` sobre blanco | Enlaces en tarjeta | **6.40:1** | ✔ | ✔ |
| blanco sobre tinta `#14283A` | Texto en barra superior | **15.06:1** | ✔ (AAA) | ✔ |
| borde-fuerte `#9A9484` sobre blanco | Borde de control (input) | **3.02:1** | — (no es texto) | ✔ |
| foco petróleo `#006B63` sobre marfil | Anillo de foco | **5.96:1** | — (no es texto) | ✔ |

**Lectura:** todos los pares de **texto** cumplen AA (≥4.5:1); todos los pares de **UI/borde/foco** cumplen 3:1. No hay par por debajo del umbral que le corresponde.

**Cómo re-medir** (deja evidencia al cambiar un color): ejecutar [`scripts/contraste.py`](scripts/contraste.py) → imprime el ratio de cada par y marca el que falle.

## 2. No depender del color para la criticidad

El color solo refuerza; nunca es el único canal. Cada nivel se distingue también por **icono + texto + forma**:

| Nivel | Color | Icono | Texto | Forma / refuerzo |
|---|---|---|---|---|
| Peligro inmediato (P0) | rojo | ◆ triángulo `⚠` | «Peligro inmediato» | franja lateral gruesa (3px) + CTA de emergencia grande, primero en el orden de lectura |
| Advertencia (dato dudoso) | ámbar | ● diamante `◆` | «Sin verificar» / «Desactualizado» / «En conflicto» | borde punteado 2px |
| Verificado | verde | ✓ check | «Verificado · [fecha]» | chip con contorno sólido |
| Info | azul | ℹ | texto del aviso | borde fino |

Prueba rápida: en escala de grises, el usuario sigue sabiendo qué es peligro (posición + tamaño + icono + palabra), no solo por el tono.

## 3. Teclado y foco

- **Todo** elemento interactivo es alcanzable y operable con teclado (Tab / Shift+Tab / Enter / Espacio). Orden de tabulación = orden visual = orden de lectura (riesgo primero).
- **Foco visible siempre**: anillo de `--foco-ancho` (3px) `--foco` (petróleo) con `--foco-offset` 2px. Nunca `outline:none` sin reemplazo equivalente.
- La **CTA de emergencia** recibe foco al entrar a una pantalla P0, para que `Tab`+`Enter` baste.
- Modales/hojas: foco atrapado dentro mientras están abiertos; `Esc` cierra; al cerrar, el foco vuelve al disparador.

## 4. Lector de pantalla y semántica

- HTML semántico: `<button>` para acciones, `<a href>` para navegación/enlaces oficiales, `<h1>…<h3>` jerárquicos, `<main>/<nav>/<section>`, listas reales para rutas y fuentes.
- Alertas de riesgo: contenedor con `role="alert"` (o `aria-live="assertive"` para P0) para que se anuncie sin requerir foco.
- Estados de carga: `aria-busy="true"` y texto («Buscando tu puerta…»), no solo un spinner.
- Cada **etiqueta de evidencia** se lee completa: «Fuente: [organismo], verificada el [fecha]» — no deja al lector adivinar el icono.
- El texto del enlace describe el destino («Abrir consulta oficial de la Fiscalía»), nunca «clic aquí».
- Iconos decorativos: `aria-hidden="true"`. Iconos con significado: `aria-label` con el texto equivalente.
- Imágenes/mapa: alternativa textual obligatoria (ver §6). El mapa es opcional; su información también va en texto.

## 5. Objetivo táctil y tamaño

- Objetivo táctil mínimo **44×44px** (`--tactil-min`) en todo control, con separación suficiente entre controles adyacentes.
- Tamaño de cuerpo mínimo **16px** (`--fs-base`); nada de texto esencial por debajo de 12px.
- La interfaz funciona con **zoom del navegador al 200%** sin pérdida de contenido ni funciones.

## 6. Responsivo 320 / 390 / desktop

- **320px (celular angosto):** una sola columna; sin scroll horizontal; la CTA primaria/emergencia visible sin hacer scroll en P0. Botones a ancho completo. Nada se desborda.
- **390px (celular de referencia):** misma estructura con más aire; mapa opcional visible bajo la ruta.
- **≥768px (desktop):** layout de dos zonas (relato/resultado), ancho de lectura limitado a `--contenido-max` (640px) para no estirar líneas. La jerarquía (riesgo primero) no cambia con el ancho.

## 7. Movimiento

- Respetar `prefers-reduced-motion: reduce`: transiciones y animaciones no esenciales a ~0ms (ya cableado en `tokens.css`). Ninguna animación esencial para entender el estado; el estado siempre se comunica por texto.

## 8. Checklist de verificación (por pantalla)

- [ ] Riesgo P0: CTA de emergencia primero en orden de lectura y foco inicial.
- [ ] Todos los pares texto/fondo usados cumplen su umbral (re-correr `scripts/contraste.py`).
- [ ] Criticidad legible en escala de grises (icono+texto+forma).
- [ ] Recorrido completo solo con teclado; foco visible en cada parada.
- [ ] Lector de pantalla anuncia alerta de riesgo sin foco (`role="alert"`).
- [ ] Controles ≥44px; sin scroll horizontal a 320px.
- [ ] Cada dato muestra fuente + fecha + estado; nada inventado.
