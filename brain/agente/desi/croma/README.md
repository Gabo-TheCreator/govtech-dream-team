---
title: "Croma en Desi: precarga con caché"
date: 2026-12-13
tags: [croma, desi, datos, cache]
---

# Croma en Desi: precarga con caché

Desi **no llama a Croma en cada mensaje**. Un script corre una vez en la máquina de alguien del equipo, guarda las respuestas en [`cache.json`](cache.json) (versionado) y Desi lee solo ese archivo. Si el caché está vacío, Desi funciona igual que antes.

Leyenda: **[C]** confirmado en la doc de Croma (leída el 13-dic-2026), **[I]** inferencia, **[NV]** no verificado: se confirma con la primera corrida real.

## Qué trae

| Uso | Endpoint | Costo | Qué guarda |
|---|---|---|---|
| Normas | `POST /co/funcion-publica/norms-search/v1` y `/norm/v1` | 1 crédito cada una [C] | Título, enlace oficial del Gestor Normativo, fecha, y el **texto de los artículos citados** (máx. 4.000 caracteres por artículo) |
| Entidades | `POST /co/sigep/entities-search/v1` | 1 crédito [C] | Nombre oficial, dirección, correo, teléfono, web, **latitud y longitud** |

- La lista de qué pedir está en [`consultas.json`](consultas.json): **39 normas** (las 35 de la hoja *Fuentes* del Excel de Juan, con los artículos de la hoja *Base*, más Ley 1801, 1755, 2126, 820, 1098 y 1257 que usa Desi) y **30 entidades** (las de la hoja *Entidades* con nombre propio, más 8 distritales de Bogotá, Policía, Fiscalía, ICBF y la CAR).
- No se llama a `/co/sigep/entity/v1`: la búsqueda ya trae contacto y coordenadas [C], así se ahorra 1 crédito por entidad.
- El texto completo de cada norma queda en `.crudo/` (no se versiona) para poder re-extraer artículos sin gastar.

## Cuánto cuesta

- Estimado para todo el lote: **~99 créditos** de los 20.000 de prueba; máximo teórico 408 si las normas largas vienen en varias páginas [I]. El script se detiene solo al llegar al tope (`--max-creditos`, por defecto 300).
- Cuenta 1 crédito por respuesta exitosa sin `X-Cache: HIT` (las fallidas y las de caché de Croma no cobran [C]) y muestra los que quedan según `X-RateLimit-Remaining` [C].
- Si Croma responde 402 (sin créditos) o pide esperar más de 2 minutos (429), guarda lo hecho y para. Al volver a correrlo **retoma donde quedó**.

## Cómo correrlo (en tu Mac)

```bash
cd ~/projects/govtech-dream-team
git pull origin freddy
# 1) Pon tu llave en .env (ya está en .gitignore):  CROMA_API_KEY=...
# 2) Ver el plan, sin red ni llave:
node brain/agente/desi/croma/precargar.mjs --plan
# 3) Probar con poquito (solo entidades, tope 40 créditos):
node --env-file=.env brain/agente/desi/croma/precargar.mjs --solo entidades --max-creditos 40
# 4) Todo:
node --env-file=.env brain/agente/desi/croma/precargar.mjs
# 5) Revisar y versionar:
git diff --stat brain/agente/desi/croma/cache.json
cd brain/agente/desi/ejemplo && node --test verificar.mjs && cd -
git add brain/agente/desi/croma/cache.json && git commit -m "Croma: caché de normas y entidades" && git push
```

Al final imprime **qué quedó para revisar a mano**: normas que no encontró o con dos candidatos, artículos que no pudo cortar del texto, entidades ambiguas. El script **nunca adivina**: si hay dos resultados parecidos, guarda los candidatos y deja `estado: "ambigua"`. Para arreglarlo, ajusta `debe_contener` o `query` en `consultas.json` y vuelve a correr (solo repite lo pendiente).

## Cómo lo usa Desi

- [`../ejemplo/croma-cache.mjs`](../ejemplo/croma-cache.mjs) lee el caché. `enriquecerConCroma(decision)` agrega, según la ruta:
  - la norma como **una fuente más** (url del Gestor Normativo + fecha de consulta);
  - el teléfono oficial de la entidad como acción secundaria `orientar_sede` (`llamada_voluntaria`).
  - Sin cambiar el contrato `respuesta-ui`. **P0 nunca recibe nada del caché.**
- El servicio HTTP lo aplica antes de armar el mensaje. El mensaje de WhatsApp suma dos líneas: `Contacto oficial: …, tel. …` y `Norma: Ley 1801 de 2016, art. 33: <enlace>`. Si no caben en 700 caracteres o la guardia las rechaza, se mandan sin ellas.
- **Guardia de salida:** acepta esos teléfonos y enlaces porque van dentro de la decisión (misma regla de siempre: solo lo que viene del catálogo). Para otra plantilla, por ejemplo el borrador de petición, `crearConsultaCroma().permitidos()` da todos los del caché. Cualquier otro número o enlace sigue bloqueado.
- `crearConsultaCroma().articulo("ley-1755-de-2015", "13")` devuelve el texto oficial del artículo con su enlace, para citarlo en el borrador.
- Latitud y longitud quedan en el caché para el mapa del frontend.

Qué ruta usa qué (en `RUTA_A_CROMA`, **propuesta; validar con abogado**):

| Ruta del motor | Entidad (SIGEP) | Norma |
|---|---|---|
| `convivencia_ruido_policia` (R04) | Secretaría Distrital de Gobierno (inspecciones de policía) [I] | Ley 1801 de 2016, art. 33 |
| `proteccion_comisaria_familia` (R03) | Secretaría Distrital de Integración Social (comisarías) [I] | Ley 2126 de 2021 (sin artículo) |

## Confirmado con llamadas reales (13-dic, 5 créditos)

- Croma envuelve todo en `data` (`data.results`, `data.norm.content.text`). La primera corrida leía `results` en la raíz y por eso todo salió `no_encontrada` (108 créditos gastados sin resultado). Corregido.
- `norms-search` con `document_type: "ley"`, `number`, `year` da el resultado exacto (Ley 1801 de 2016 → id 80538, el mismo `i=` del Gestor). Con texto libre trae cientos de resultados con ruido.
- El filtro `municipality: "Bogotá"` de SIGEP devuelve 0. Ahora se pide sin municipio (100 por página) y se filtra aquí.
- SIGEP trae coordenadas dañadas (latitud 4390358) y teléfonos "0": se descartan.

## Lo que falta confirmar con la primera corrida

- [NV] Valores exactos de `document_type` (enviamos `ley`, `decreto`, `decreto ley`; si no encuentra, reintenta sin tipo).
- [NV] Si el `id` de Croma o su `official_url` coincide con el `i=` del Gestor que trae el Excel de Juan (se usa para emparejar; si no, empareja por tipo, número y año).
- [NV] Que el texto traiga los encabezados como `ARTÍCULO 33.`; si no, los artículos salen en `articulos_no_encontrados` y el enlace sigue sirviendo.
- [I] SIGEP da la **sede principal** de cada entidad, no cada sede local (alcaldías locales, comisarías por localidad). Para eso siguen LegalApp y datos.gov.co ([`../../../../docs/legalapp-datos-y-huecos.md`](../../../../docs/legalapp-datos-y-huecos.md)).

## Pruebas

[`precargar.test.mjs`](precargar.test.mjs) corre dentro del GATE (`cd ../ejemplo && node --test verificar.mjs`) con respuestas simuladas: emparejamiento sin adivinar, corte de artículos, conteo de créditos y tope, 402 y 429, reanudación sin gastar, contrato válido, P0 intacto, guardia y servicio HTTP.

Fuentes: [Función Pública en Croma](https://docs.usecroma.com/guides/colombia/funcion-publica.md) · [SIGEP en Croma](https://docs.usecroma.com/guides/colombia/sigep) · [Créditos](https://docs.usecroma.com/credits.md) · [Límites](https://docs.usecroma.com/rate-limits.md) · [Errores](https://docs.usecroma.com/errors.md)
