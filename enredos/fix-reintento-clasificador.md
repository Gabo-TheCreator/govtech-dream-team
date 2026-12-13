# Fix: reintento por inconsistencia del clasificador (2026-12-13)

## Problema
Jev + GPT-6 Luna dan **probabilidades**. Con el umbral de certeza (`DESI_JEV_CERTEZA=0.7`),
un mismo caso claro a veces cae en **R09** ("no tengo certeza de a quién le toca") por quedar
bajo el umbral en esa corrida. Observado en vivo: el caso de violencia familiar
("mi ex viene a insultarme y amenaza con quitarme la niña") daba Comisaría de Familia
**4 de 6 veces** — las otras 2 respondían "no tengo certeza, cuéntame más".

Es variabilidad del clasificador, no del fraseo. El mismo texto, resultados distintos.

## Solución (en el cable jurismil, función `desi()`)
Si el motor devuelve **R09 sin puerta**, se **reintenta hasta 3 veces en total** antes de
rendirse. Como el fallo es intermitente, el reintento acierta casi siempre.

Guardarraíles del reintento:
- **P0 (emergencia, R01) y R02 NUNCA se reintentan** — van directo (la vida primero).
- **R09 por falta de seguridad** ("¿estás en un lugar seguro?") **no se reintenta** —
  esa pregunta es correcta y debe hacerse.

## Resultado
- Antes: 4/6 aciertos (intermitente).
- Después: **8/8 aciertos** en el caso de violencia familiar.
- P0 machete: intacto (R01, P0, no reintenta).

## Nota para Berlín/Gabo
El fix de raíz es **calibrar el umbral de Jev** o afinar las preguntas del clasificador con
el banco de 60 casos, para que estos casos claros no queden bajo el umbral. El reintento es
una red de seguridad en el cable mientras tanto; no reemplaza la calibración.
