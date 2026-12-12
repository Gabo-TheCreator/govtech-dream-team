# Fixtures sintéticos — Desenredo

> **Estado:** Propuesta v1 / aprobable
> **Todos los datos de esta carpeta son SINTÉTICOS y FICTICIOS.** Existen solo para diseñar y probar la interfaz. Ninguna dirección, nombre o teléfono de demostración representa una sede real, salvo las **líneas públicas nacionales** (123, 155), que van rotuladas con su `evidencia_fuente`.

## Para qué sirven

Cada fixture es un ejemplo del **contrato de datos** que el diseño espera del backend (ver `brain/06-taxonomia-y-ruteo.md`). Gabriel puede consumirlos tal cual para montar las pantallas sin esperar el motor de reglas real.

No describen la lógica de ruteo; describen **la forma del resultado** que la UI debe saber pintar.

## Contrato (resumen)

Todo fixture trae, como mínimo:

- `hechos` — los cuatro ejes **independientes** extraídos del relato: tema/subtipo, señales de criticidad, temporalidad/urgencia, estado del trámite. Son ejes separados: una criticidad alta no implica un trámite avanzado, ni al revés.
- `decision` — `{ criticidad, urgencia (P0–P4), ruta_id, regla_id, version_reglas, razon_codigo, accion_primaria, acciones_secundarias[] }`.
- `evidencia_fuente[]` — cada dato mostrable lleva `{ organismo, servicio, territorio, url, fecha_consulta, estado }`. **Sin fuente + fecha + estado, el dato no se pinta como verificado.**
- `ui_hints` — señales para la interfaz (mostrar riesgo primero, bloquear mapa, CTA de emergencia, disclaimer).

## Reglas que ejercen los fixtures

| Fixture | Caso | Urgencia | Regla | Qué prueba en la UI |
|---|---|---|---|---|
| `caso-010-peligro-inmediato.json` | Peligro inmediato | **P0** | R01 | Seguridad primero: CTA **Llamar al 123** visible sin scroll, mapa bloqueado hasta seguridad, paso de protección DESPUÉS. |
| `caso-019-ruido-en-curso.json` | Ruido en curso | P3 | R04 | Reporte de hecho en curso, sin dramatizar; aclaración de localidad **opcional** (no bloquea). |
| `caso-sin-cobertura.json` | Linderos, municipio sin dato local | P4 | R08 | Estado **SIN COBERTURA**: no se inventa sede, honestidad > falso dato, alternativa nacional verificada. |

## Lo que estos fixtures NO hacen

- No radican ni inician ningún trámite.
- No contienen PII real.
- No enrutan a un candidato de OpenStreetMap sin verificar (ver `caso-sin-cobertura`).
- No reemplazan la línea de emergencia: en P0 la app manda al 123, no se pone en el medio.

## Validación

Los tres JSON validan con:

```bash
for f in brain/diseno/desenredo/fixtures/*.json; do python3 -m json.tool "$f" > /dev/null && echo "OK $f"; done
```
