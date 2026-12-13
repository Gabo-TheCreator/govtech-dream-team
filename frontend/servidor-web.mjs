// servidor-web.mjs — Desi como agente de DOS canales (WhatsApp + web).
//
// Principio (decisión del equipo, 13-dic): Desi es UN solo agente con dos canales.
// El cerebro (motor) es uno solo y vive en produccion (contenedor desi-motor). Este
// archivo es el CANAL WEB: sirve la interfaz de Gabriel (frontend/referencia/) y, en vez
// de importar una copia del motor, reenvia cada mensaje al MISMO motor de produccion por
// HTTP, con el flag de canal "web". Asi el web y WhatsApp comparten exactamente el mismo
// cerebro (mismos parches, mismas reglas) sin duplicar ni tocar el codigo del motor.
//
// No modifica el servidor.mjs de Gabriel: reusa `crearServidor(opts)` pasandole un
// `manejar` propio que hace el HTTP. Si el motor no responde, degrada con un mensaje claro.
//
// Arrancar:
//   DESI_MOTOR_URL=http://desi-motor:8153 PORT=8790 node frontend/servidor-web.mjs

import { crearServidor } from "./servidor.mjs";

const MOTOR = process.env.DESI_MOTOR_URL ?? "http://desi-motor:8153";
const RUTA_MOTOR = MOTOR.replace(/\/$/, "") + "/v1/desi/procesar";

// Adaptador: traduce la `entrada` del frontend al contrato del motor de produccion,
// hace el POST, y traduce la respuesta al shape que espera el servidor web
// ({ status, cuerpo: { version_contrato, request_id, mensajes, decision, ms } }).
async function manejarPorHTTP(entrada) {
  const t0 = Date.now();
  // El flag de canal va en el HEADER (X-Desi-Canal), no en el body: el schema de entrada
  // del motor es estricto (additionalProperties:false) y rechazaria un campo extra.
  const payload = {
    texto: entrada.texto,
    ubicacion_municipal: entrada.ubicacion_municipal ?? null,
    session_id: entrada.session_id,
    request_id: entrada.request_id,
    autorizacion_datos: entrada.autorizacion_datos === true,
  };
  let d;
  try {
    const r = await fetch(RUTA_MOTOR, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Desi-Contrato": "v1", "X-Desi-Canal": "web" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) {
      return { status: 502, cuerpo: { error: "motor_no_disponible" } };
    }
    d = await r.json();
  } catch {
    return { status: 502, cuerpo: { error: "motor_no_disponible" } };
  }
  // Mapear al contrato del frontend.
  const mensajes = [];
  if (d.texto) mensajes.push(d.texto);
  if (d.pregunta) mensajes.push(d.pregunta);
  const decision = {
    urgencia: d.urgencia ?? null,
    regla_id: d.regla_id ?? null,
    ruta_id: d.ruta_id ?? null,
    puerta: d.puerta ?? null,
    base_legal: d.base_legal ?? null,
    accion_primaria: d.accion_primaria ?? null,
    acciones_secundarias: d.acciones_secundarias ?? [],
    atributos_servicio: d.atributos_servicio ?? null,
  };
  return {
    status: 200,
    cuerpo: {
      version_contrato: "v1",
      request_id: entrada.request_id,
      mensajes,
      decision,
      ms: Date.now() - t0,
    },
  };
}

const puerto = Number(process.env.PORT ?? 8790);
crearServidor({ manejar: manejarPorHTTP }).listen(puerto, () => {
  console.log(`[Desenredo web] canal web en http://localhost:${puerto} -> motor ${MOTOR}`);
});
