# Google Maps de la entidad por municipio (2026-12-13)

## Que hace
Cuando Desi ya sabe la **puerta** (ej. Comisaria de Familia) y el **municipio** del usuario,
genera un **boton "Ver en el mapa"** con un link de busqueda de Google Maps de esa entidad
en ese municipio. Sin API key ni coordenadas: es un link de busqueda publico.

Ejemplo: custodia + "estoy en Bosa" ->
`https://www.google.com/maps/search/?api=1&query=Centro+de+Conciliacion+Bosa+Colombia`

## Por que asi (y no GPS)
WhatsApp no entrega GPS automatico. La via real es **capturar el municipio/direccion que el
usuario escribe** (ya se detecta con lista cerrada) y armar la busqueda de Maps. Si el usuario
comparte su ubicacion (pin de WhatsApp), se puede leer tambien; eso queda para el siguiente paso.

## Prioridad de botones (WhatsApp permite 1 CTA por mensaje)
llamada (P0/entidad) > mapa (si hay municipio) > enlace de la ley > texto.
Cuando se usa el mapa, el enlace de la ley se agrega al texto para no perderlo.

## Pendiente
- Leer la ubicacion compartida (pin) de WhatsApp.
- Direccion exacta de la sede (hoy es busqueda por nombre+municipio; con el directorio
  `govtech_directorio` se puede dar la sede puntual).
- Caso "mi esposo me pega. estoy en Bosa": al concatenar el municipio, Jev re-clasifica y
  pierde la violencia (R09). El detector de violencia corre despues de la regla de seguridad;
  calibrar Jev/orden de reglas lo resuelve (Berlin/Gabo con el banco de 60 casos).
