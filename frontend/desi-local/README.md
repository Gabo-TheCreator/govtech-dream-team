# Desi en el navegador (provisional)

Para que el front avance sin depender del backend de producción: Desi completo corre **dentro de la página**, con sus reglas y planes fijos, sin modelo, sin claves y sin red.

- `entrada.mjs`: atiende `api/salud` y `api/desi` dentro de la página (intercepta `fetch`). La respuesta es la misma de `POST /v1/desi/procesar`: `mensajes`, `decision`, `solicitud`. Por eso `referencia/js/desi-servicio.js` funciona sin cambios.
- `construir.mjs`: empaqueta `brain/agente/desi` con esbuild y genera
  - `frontend/referencia/js/desi-local.js` (Desi empaquetado, ~720 KB con los datos de LegalApp, planes y caché de Croma);
  - `frontend/desi-local/artefacto.html` (la referencia de Gabriel en un solo archivo, con Desi local) para publicarla como artefacto.
- `paridad.test.mjs`: el paquete responde igual que el servicio de Node en los 60 casos del banco.

## Usarlo

En cualquier HTML del front, cargar `desi-local.js` **antes** de `desi-servicio.js`:

```html
<script src="js/desi-local.js"></script>
<script src="js/desi-servicio.js"></script>
```

Sin servidor: basta un servidor de archivos o el artefacto. Con `frontend/servidor.mjs` no hace falta (ese sí puede usar el modelo).

## Reconstruir después de cambiar a Desi

```sh
D=$(mktemp -d) && npm i --prefix "$D" esbuild@0.24 && ESBUILD_DIR="$D" node frontend/desi-local/construir.mjs
node --test frontend/desi-local/paridad.test.mjs
```

## Límites

- Sin modelo: es el clasificador de respaldo. Lo que el modelo entendería mejor, aquí cae en "sin certeza".
- La sesión vive en la memoria de la pestaña; al recargar, Desi olvida la conversación.
- En un artefacto de claude.ai no hay micrófono: la voz no funciona ahí, solo el texto.
- Es provisional: cuando el backend de producción esté, se quita la línea de `desi-local.js`.
