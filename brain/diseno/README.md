# diseno/ — Mockups de pantallas y sistema de diseño

Diagramas **estáticos y editables** de las cuatro pantallas principales de la demo, mapeadas a las historias de [`../05-historias-usuario.md`](../05-historias-usuario.md), y el **sistema de diseño completo** de Desenredo.

## Sistema de diseño

- **[`desenredo/`](desenredo/)** — Sistema de diseño de Desenredo (**Propuesta v1 / aprobable**): tokens (CSS + JSON), marca (símbolo/wordmark/lockups/favicon), accesibilidad con contrastes medidos, componentes, flujos/contratos de interfaz, fixtures sintéticos, galería estática y QA. Codifica los contratos de [`../06-taxonomia-y-ruteo.md`](../06-taxonomia-y-ruteo.md) (peligro primero, cuatro ejes independientes, evidencia obligatoria, nunca enrutar sin verificar). Ver [`desenredo/README.md`](desenredo/README.md).
  - Los mockups lo-fi de abajo (`pantallas-hu.svg`) se **conservan**; el sistema de diseño los complementa, no los reemplaza.

## Archivos

- **[`pantallas-hu.svg`](pantallas-hu.svg)** — SVG estático con cuatro pantallas móviles, una por historia:
  - **P1 — Contar el caso** (HU-01, entrada del relato)
  - **P2 — Ruta / puerta competente** (HU-01, resultado; muestra el **aviso de riesgo primero** cuando aplica)
  - **P3 — Sede competente en el mapa** (HU-02, competencia antes que cercanía; horario, qué llevar, contacto)
  - **P4 — Borrador de la petición** (HU-03, revisar y enviar, **sin radicar**)
  - La pantalla **P5 — Siguiente paso / seguimiento** (HU-04) está **descrita** en las historias; aquí se diagraman las cuatro primeras.

## Reglas de estos mockups

- **Estático y sin dependencias:** SVG plano, sin scripts, sin fuentes externas, sin imágenes embebidas. Se abre en cualquier navegador o editor de SVG (Inkscape, Figma import, editor de texto).
- **Editable:** formas y texto son nodos SVG normales; cualquiera puede moverlos o cambiar el copy.
- **Sin PII:** cualquier cédula o dato mostrado es **ficticio/sintético**. No hay datos reales, ni credenciales, ni URLs privadas.
- **Baja fidelidad a propósito:** son wireframes para alinear el flujo, no el diseño visual final.

## Cómo editarlo

1. Abrir `pantallas-hu.svg` en un editor de SVG o de texto.
2. El archivo está organizado por grupos `<g>` (uno por pantalla). El `<title>` de cada grupo indica la pantalla.
3. Mantener el `viewBox` y la grilla de 4 columnas para que las cuatro pantallas sigan alineadas.
4. Al cambiar el flujo, actualizar también [`../05-historias-usuario.md`](../05-historias-usuario.md) para que historia y pantalla no se desalineen.
