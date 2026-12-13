---
titulo: ADR-003 · Clasificar con Jev (TypeSafe AI), redactar con GPT-6 Luna
estado: aceptado por Freddy (13-dic-2026); latencia real sin medir
fecha: 2026-12-13
---

# ADR-003 · Clasificar con Jev, redactar con Luna

## Contexto

Desi necesita **muy baja latencia** en WhatsApp (Freddy) y un camino de decisión que
el jurado pueda auditar (Gabriel López valora pruebas determinísticas y fuentes).
Con GPT-6 Luna (ADR-001), el modelo genera todo el JSON de extracción: es flexible
pero es generación de texto, más lenta, y su certeza no se ve.

## Decisión

1. **Jev** (TypeSafe AI, `POST https://api.typesafe.ai/v1/systemone`, modelo
   `jev-latest`) clasifica el relato con **preguntas cerradas fijas**: 7 de sí/no
   (`noul`) y 3 de opción múltiple (`choice`). Cada respuesta trae probabilidad.
2. Un **umbral de certeza** (`DESI_JEV_CERTEZA`, 0.7 por defecto, rango 0.55–0.95,
   como la plantilla oficial `croma-labs/croma-jev`) convierte cada probabilidad en
   `si`, `no` o `abierta`.
3. Una **tabla de reglas determinística** (`ejemplo/jev-adapter.mjs`, R-J1 a R-J7)
   arma la extracción del contrato `contratos/extraccion.schema.json`. Lo abierto se
   vuelve pregunta (`faltantes_decisivos`) o `desconocido`; nunca una suposición.
4. El municipio **no** lo decide Jev: lo saca un detector local con lista cerrada.
5. **GPT-6 Luna** queda solo para redactar el borrador de petición
   (`prompt-redactor.es-CO.md`), fuera del camino rápido. Gemini sigue de respaldo.
6. Orden en `adaptadorPorDefecto()`: Jev si hay `TYPESAFE_API_KEY`; si no, Luna;
   si no, Gemini; si no, mock.

| Regla | Si… | Entonces… |
|---|---|---|
| R-J1 | peligro `abierta` y no dice "a salvo" | se pregunta seguridad primero |
| R-J2 | tema bajo el umbral | `desconocido` y se pregunta el trámite |
| R-J3 | tema de familia y Jev no afirma menor | se pregunta si hay menor |
| R-J4 | no hay municipio en la lista | se pregunta municipio |
| R-J5 | "a salvo" explícito | `seguro`, gana sobre peligro |
| R-J6 | peligro `si` y no "a salvo" | `senal_peligro_actual = true` → R01 |
| R-J7 | datos personales `abierta` | se trata como PII (más cuidado) |
| R-J8 | menor con probabilidad baja | `desconocido`, nunca `no`: no mencionarlo no prueba que no haya |
| R-J9 | ya acudió a la autoridad con certeza | `intentos_previos = si` → escalamiento (querella); si no, `desconocido` |

También se agregó al motor la regla **R09a**: si la seguridad quedó en duda, Desi
pregunta antes de mandar el caso a una puerta de baja urgencia. Aplica a todos los
adaptadores.

## Por qué

- **Auditable:** cada decisión queda como probabilidades (`_juicios`, no
  enumerable, no sale por JSON) + umbral + regla. Se puede calibrar el umbral con los
  60 casos del banco.
- **Más seguro ante inyección:** Jev solo responde preguntas fijas; no puede escribir
  texto libre que llegue al ciudadano.
- **Latencia:** se espera menor que generar JSON con un LLM. **No verificado**: la
  red de esta sesión bloquea `api.typesafe.ai`. Medir con
  `PROBAR_VECES=5 node --env-file=.env brain/agente/desi/ejemplo/probar-modelo.mjs`.

## Medición (Freddy, 12-dic 10:18 p.m., 5 llamadas, 1 relato tranquilo, vía proxy)

| Modelo | p50 | p95 |
|---|---|---|
| jev-latest | 163 ms | 381 ms |
| gpt-6-luna | 2.445 ms | 2.784 ms |

Ambos: convivencia_ruido_vecinos, Bogotá, ahora, sin peligro. Diferencia: menor
"no" (Jev, p=0,04) vs "desconocido" (Luna) → se corrigió con R-J8. Mide velocidad,
no calidad de clasificación.

## Riesgos y pendientes

- Sin medir latencia ni precisión reales. Calibrar `DESI_JEV_CERTEZA` con el banco.
- Jev no extrae `subtipos`, `hechos_observables` ni `tono` (quedan vacíos o `null`);
  el motor actual no los usa para decidir.
- Revisar con TypeSafe dónde procesan y cuánto guardan los relatos (Ley 1581:
  transferencia internacional). **Validar con abogado.**
- El filtro local de riesgo (`riesgo.mjs`) sigue corriendo ANTES de Jev: si Jev
  falla o tarda, los P0 explícitos no dependen de él.
