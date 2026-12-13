// parser.mjs
// Interpreta el payload del webhook de WhatsApp Cloud (Meta) y lo separa en:
//   - eventos de ESTADO (statuses: sent/delivered/read/failed) -> no entran a Desi.
//   - MENSAJES entrantes del ciudadano -> candidatos a procesar.
// NO CONECTADO / referencia. Sin red. El texto del ciudadano es DATO, nunca instrucción.
//
// Filtro duro por phone_number_id: SOLO se aceptan eventos del número de Desi
// (metadata.phone_number_id). Cualquier otro número (p. ej. Leodora u otro producto que
// comparta la misma app de Meta) se RECHAZA y no llega al pipeline. Esto es lo que
// aísla a Desi aunque la app/WABA sea compartida.
//
// Forma del payload (WhatsApp Cloud API):
// { object:"whatsapp_business_account",
//   entry:[{ id, changes:[{ field:"messages", value:{
//     messaging_product:"whatsapp",
//     metadata:{ display_phone_number, phone_number_id },
//     contacts:[...], messages:[...], statuses:[...] } }] }] }

// Extrae solo los campos que Desi necesita, filtrando por el phone_number_id propio.
export function interpretar(payload, phoneNumberIdEsperado) {
  const fuera = { mensajes: [], estados: [], rechazados: [], ignorados: [] };
  if (!phoneNumberIdEsperado) {
    fuera.ignorados.push({ motivo: "phone_number_id_esperado_no_configurado" });
    return fuera;
  }
  if (!payload || payload.object !== "whatsapp_business_account" || !Array.isArray(payload.entry)) {
    fuera.ignorados.push({ motivo: "payload_no_es_whatsapp_business_account" });
    return fuera;
  }

  for (const entry of payload.entry) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      if (change?.field !== "messages") {
        fuera.ignorados.push({ motivo: "field_no_messages", field: change?.field ?? null });
        continue;
      }
      const value = change?.value ?? {};
      const phoneId = value?.metadata?.phone_number_id ?? null;

      // Filtro duro: número que no es el de Desi -> rechazado, no se procesa.
      if (phoneId !== phoneNumberIdEsperado) {
        fuera.rechazados.push({ motivo: "phone_number_id_distinto", phone_number_id: phoneId });
        continue;
      }

      // Estados de entrega (no son mensajes del ciudadano).
      for (const st of value?.statuses ?? []) {
        fuera.estados.push({
          id: st?.id ?? null,
          status: st?.status ?? null,
          recipient_id: st?.recipient_id ?? null,
          timestamp: st?.timestamp ?? null,
        });
      }

      // Mensajes entrantes.
      for (const m of value?.messages ?? []) {
        fuera.mensajes.push(normalizarMensaje(m, phoneId));
      }
    }
  }
  return fuera;
}

// Normaliza un mensaje de WhatsApp a una forma mínima y estable.
// Solo soportamos texto para la orientación; otros tipos se marcan no_soportado.
function normalizarMensaje(m, phoneNumberId) {
  const tipo = m?.type ?? "desconocido";
  const base = {
    id: m?.id ?? null, // wamid... -> clave de idempotencia
    from: m?.from ?? null, // número del ciudadano (PII: no loguear)
    timestamp: m?.timestamp ?? null,
    phone_number_id: phoneNumberId,
    tipo,
    texto: null,
    soportado: false,
  };
  if (tipo === "text") {
    base.texto = typeof m?.text?.body === "string" ? m.text.body : null;
    base.soportado = typeof base.texto === "string" && base.texto.length > 0;
  }
  // (button/interactive/audio/image/… quedan como no soportados en esta capa de referencia)
  return base;
}
