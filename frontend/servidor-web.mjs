// servidor-web.mjs — Desi como agente de DOS canales (WhatsApp + web), MISMO comportamiento.
//
// Principio (decisión del equipo, 13-dic): Desi es UN solo agente con dos canales. El
// comportamiento refinado (saludo, contexto, reintento, 6 puertas, P0, enredos con poder y
// consulta por cédula) vive en el CABLE jurismil. Para que la web se comporte IGUAL que
// WhatsApp, este canal web reenvía cada mensaje al endpoint neutral de jurismil
// (POST /v1/web/mensaje), que corre la misma máquina de estados y devuelve {mensajes, botones}.
// Antes la web iba directo al desi-motor (solo orientación, sin enredos ni flujo); ahora pasa
// por el mismo cerebro conversacional. No duplica lógica ni toca el motor.
//
// No modifica el servidor.mjs de Gabriel: reusa `crearServidor(opts)` con un `manejar` propio.
//
// Arrancar:
//   DESI_WEB_URL=http://jurismil:8151/v1/web/mensaje PORT=8790 node frontend/servidor-web.mjs

import { crearServidor } from "./servidor.mjs";

const RUTA = (process.env.DESI_WEB_URL ?? "http://jurismil:8151/v1/web/mensaje");

// Adaptador: traduce la `entrada` del frontend al endpoint web de jurismil, hace el POST, y
// traduce {mensajes, botones, decision} al shape que espera el servidor web
// ({ status, cuerpo: { version_contrato, request_id, mensajes, decision, ms } }).
async function manejarPorHTTP(entrada) {
  const t0 = Date.now();
  const payload = {
    texto: entrada.texto,
    session_id: entrada.session_id,
    autorizacion_datos: entrada.autorizacion_datos === true,
  };
  // Geolocalizacion del navegador (solo si la persona dio permiso). El front la pasa en
  // entrada.coords = {lat,lng}. Es exclusivo de la web (WhatsApp no da coords). jurismil la
  // usa para armar el link de mapa a la sede mas cercana; nunca se guarda sin consentimiento.
  if (entrada.coords && typeof entrada.coords.lat === "number" && typeof entrada.coords.lng === "number") {
    payload.coords = { lat: entrada.coords.lat, lng: entrada.coords.lng };
  }
  let d;
  try {
    const r = await fetch(RUTA, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Desi-Canal": "web" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90000),
    });
    if (!r.ok) return { status: 502, cuerpo: { error: "motor_no_disponible" } };
    d = await r.json();
  } catch {
    return { status: 502, cuerpo: { error: "motor_no_disponible" } };
  }

  const mensajes = Array.isArray(d.mensajes) ? d.mensajes.filter(Boolean) : [];
  const dec = d.decision || {};
  // botones de jurismil -> accion_primaria/acciones_secundarias que el frontend ya pinta.
  //   link-botón: { id, label, abre }           -> abre tel:/https: al tocar.
  //   reply-botón: { id, label } (sin abre)      -> envía su label como texto (hd_si, env_no…).
  const acciones = (Array.isArray(d.botones) ? d.botones : []).map((b) => ({
    tipo: b.abre ? "abrir_canal_oficial" : "responder",
    canal: { canal_target: b.abre || b.id || "", etiqueta: b.label || "Abrir", modo_accion: b.abre ? "enlace" : "respuesta" },
    abre: b.abre || null,
    enviar_texto: b.abre ? null : (b.label || b.id || ""),
  }));
  const decision = {
    urgencia: dec.urgencia ?? null,
    regla_id: dec.regla_id ?? null,
    puerta: dec.puerta ?? null,
    accion_primaria: acciones[0] || null,
    acciones_secundarias: acciones.slice(1),
  };
  return {
    status: 200,
    cuerpo: { version_contrato: "v1", request_id: entrada.request_id, mensajes, decision, ms: Date.now() - t0 },
  };
}

const puerto = Number(process.env.PORT ?? 8790);
crearServidor({ manejar: manejarPorHTTP }).listen(puerto, () => {
  console.log(`[Desenredo web] canal web en http://localhost:${puerto} -> ${RUTA}`);
});
