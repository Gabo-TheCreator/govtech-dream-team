// conversaciones.mjs — «Mis enredos»: guardar y volver a abrir las conversaciones con Desi.
//
// Sin imports de Node: lo usan frontend/servidor.mjs (guarda en archivos) y desi-local.js
// (guarda en el localStorage del navegador). Cada uno le pasa cómo leer y escribir.
//
// Quién es quién, sin login ni datos personales:
//   dueño   un identificador al azar que vive en el navegador de la persona (d_ + 32 hex).
//           Viaja en la cabecera X-Desenredo-Dueno. No dice nada de la persona.
//   sesión  el session_id de cada conversación (web_ + 24 hex), el mismo que ve Desi.
//
// Qué se guarda: por cada turno, lo que la persona escribió y la respuesta del servicio
// (mensajes, decision, solicitud), tal cual, para pintarla igual al volver a abrirla.
// Solo se guarda si la persona aceptó el aviso de datos (autorizacion_datos: true).
// Nunca va a los registros. La persona puede borrar cada conversación.

export const RE_DUENO = /^d_[0-9a-f]{32}$/;
export const RE_SESION = /^[A-Za-z0-9_-]{8,128}$/;
export const MAX_CONVERSACIONES = 50;
export const MAX_TURNOS = 200;

const PUERTAS = {
  comisaria_familia: "Comisaría de Familia", inspeccion_policia: "Inspección de Policía",
  centro_conciliacion: "Centro de Conciliación", conciliador_equidad: "Conciliador en equidad",
  juez_paz: "Juez de paz", juez: "Juez", icbf: "ICBF", personeria: "Personería",
};
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function titulo(texto) {
  const t = String(texto ?? "").replace(/\s+/g, " ").trim();
  return t.length <= 44 ? t : t.slice(0, 43).replace(/\s+\S*$/, "") + "…";
}

function fecha(ms, ahora) {
  const d = new Date(ms);
  const h = new Date(ahora);
  if (d.toDateString() === h.toDateString()) return "hoy";
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

/** Lo mínimo de la respuesta del servicio que hace falta para volver a pintarla. */
function respuestaGuardable(cuerpo) {
  return {
    mensajes: Array.isArray(cuerpo?.mensajes) ? cuerpo.mensajes.filter((m) => typeof m === "string") : [],
    decision: cuerpo?.decision && typeof cuerpo.decision === "object" ? cuerpo.decision : {},
    solicitud: cuerpo?.solicitud ?? null,
  };
}

/**
 * almacen: { leer(dueno) -> objeto o null, escribir(dueno, objeto), ahora?() }
 * leer y escribir pueden ser síncronos o devolver promesas.
 */
export function crearConversaciones(almacen) {
  const ahora = almacen.ahora ?? (() => Date.now());
  const cargar = async (dueno) => (await almacen.leer(dueno)) ?? { conversaciones: {} };

  return {
    /** Agrega un turno (texto de la persona + respuesta de Desi). Devuelve false si no se guardó. */
    async registrar(dueno, sesion, texto, cuerpo) {
      if (!RE_DUENO.test(String(dueno)) || !RE_SESION.test(String(sesion))) return false;
      const datos = await cargar(dueno);
      const t = ahora();
      let c = datos.conversaciones[sesion];
      if (!c) {
        c = { id: sesion, creada: t, actualizada: t, titulo: titulo(texto), puerta: null, urgencia: null, turnos: [] };
        datos.conversaciones[sesion] = c;
      }
      if (c.turnos.length >= MAX_TURNOS) return false;
      const r = respuestaGuardable(cuerpo);
      c.turnos.push({ t, texto: String(texto), respuesta: r });
      c.actualizada = t;
      if (r.decision.puerta) c.puerta = r.decision.puerta;
      if (r.decision.urgencia) c.urgencia = r.decision.urgencia;
      // Si hay demasiadas, se va la más vieja.
      const ids = Object.keys(datos.conversaciones);
      if (ids.length > MAX_CONVERSACIONES) {
        ids.sort((a, b) => datos.conversaciones[a].actualizada - datos.conversaciones[b].actualizada);
        for (const id of ids.slice(0, ids.length - MAX_CONVERSACIONES)) delete datos.conversaciones[id];
      }
      await almacen.escribir(dueno, datos);
      return true;
    },

    /** La lista para el menú, la más reciente primero: [{ id, nombre, detalle, actualizada }] */
    async listar(dueno) {
      if (!RE_DUENO.test(String(dueno))) return [];
      const datos = await cargar(dueno);
      const t = ahora();
      return Object.values(datos.conversaciones)
        .sort((a, b) => b.actualizada - a.actualizada)
        .map((c) => ({
          id: c.id,
          nombre: c.titulo || "Enredo",
          detalle: [c.urgencia === "P0" ? "Urgente" : PUERTAS[c.puerta] ?? "Sin puerta todavía", fecha(c.actualizada, t)].join(" · "),
          actualizada: c.actualizada,
        }));
    },

    /** Una conversación completa: { id, titulo, turnos: [{ t, texto, respuesta }] } o null */
    async leer(dueno, sesion) {
      if (!RE_DUENO.test(String(dueno)) || !RE_SESION.test(String(sesion))) return null;
      const c = (await cargar(dueno)).conversaciones[sesion];
      return c ? { id: c.id, titulo: c.titulo, turnos: c.turnos } : null;
    },

    /** Borra una conversación. Devuelve true si existía. */
    async borrar(dueno, sesion) {
      if (!RE_DUENO.test(String(dueno)) || !RE_SESION.test(String(sesion))) return false;
      const datos = await cargar(dueno);
      if (!datos.conversaciones[sesion]) return false;
      delete datos.conversaciones[sesion];
      await almacen.escribir(dueno, datos);
      return true;
    },
  };
}
