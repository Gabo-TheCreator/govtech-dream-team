// sesion.mjs — memoria corta de la conversación (solo etiquetas, nunca el relato).
// Desi decide mensaje a mensaje; sin esto, «ya estoy a salvo» después de un P0 no tenía
// contexto y caía en «no tengo certeza». Se guarda por session_id (id opaco del gateway)
// durante 30 minutos, en memoria del proceso: si se reinicia, se pierde y no pasa nada.
import { decidir } from "../ejemplo/motor-reglas.mjs";
import { detectarMunicipio } from "../ejemplo/jev-adapter.mjs";
import { normalizar } from "../ejemplo/riesgo.mjs";
import { CATALOGO, VERSION_REGLAS } from "../ejemplo/catalogo.mjs";

const TTL_MS = 30 * 60 * 1000;
const MAX = 10000;
const SESIONES = new Map();

export const PREGUNTA_VINCULO = "Qué bueno que estés a salvo. Para decirte a dónde ir: ¿quién te amenazó o te agredió? ¿Tu pareja o alguien de tu familia, un vecino u otra persona? Si vuelves a estar en peligro, llama al 123.";

export function recordar(sessionId, decision, etiquetas) {
  if (!sessionId) return;
  if (SESIONES.size >= MAX) SESIONES.delete(SESIONES.keys().next().value);
  SESIONES.set(sessionId, { ts: Date.now(), urgencia: decision.urgencia, puerta: decision.puerta ?? null, razon: decision.razon_codigo, etiquetas: etiquetas ?? null });
}

export function previo(sessionId) {
  const p = SESIONES.get(sessionId);
  if (!p) return null;
  if (Date.now() - p.ts > TTL_MS) { SESIONES.delete(sessionId); return null; }
  return p;
}

export function olvidarTodo() { SESIONES.clear(); }

/**
 * Si el mensaje nuevo no se entiende solo (R09) pero sigue a uno anterior, continúa:
 *  - después de un P0: según quién fue (pareja/familia → comisaría; vecino → inspección;
 *    otra persona → Fiscalía) o, si no lo dice, UNA pregunta para saberlo;
 *  - después de dar una puerta y preguntar el municipio: la misma puerta con el municipio.
 * Devuelve una decisión nueva o null.
 */
export function continuar(p, texto) {
  if (!p) return null;
  const t = normalizar(texto ?? "");
  const municipio = detectarMunicipio(texto ?? "");
  const base = { ...(p.etiquetas ?? {}), municipio_explicito: municipio ?? p.etiquetas?.municipio_explicito ?? null, faltantes_decisivos: [], senal_peligro_actual: false };

  if (p.urgencia === "P0" || p.razon === "pregunta_vinculo") {
    const familia = /\b(pareja|esposo|esposa|novio|novia|marido|mujer|ex\w*|familia|papa|mama|padrastro|madrastra|hermano|hermana|hijo|hija|tio|tia|suegr\w*|cunad\w*)\b/.test(t);
    const vecino = p.etiquetas?.amenaza_vecino === "si" || /\bvecin\w*/.test(t);
    const otro = /\b(otra persona|desconocid\w*|un tipo|un man|ladron\w*|en la calle|alguien que no conozco)\b/.test(t);
    if (familia) return decidir({ ...base, tema_principal: "proteccion_violencia_familiar", seguridad_actual: "seguro" });
    if (vecino) return decidir({ ...base, tema_principal: "convivencia_ruido_vecinos", amenaza_vecino: "si", seguridad_actual: "seguro" });
    if (otro) return decidir({ ...base, tema_principal: "denuncias_hurto_estafa", seguridad_actual: "seguro" });
    return preguntarVinculo();
  }
  if (p.puerta && municipio && p.etiquetas) return decidir(base);
  return null;
}

function preguntarVinculo() {
  const c = CATALOGO.emergencias(null);
  return {
    version_reglas: VERSION_REGLAS, ruta_id: null, regla_id: "R09", criticidad: "alta", urgencia: "PX",
    razon_codigo: "pregunta_vinculo", texto: "", pregunta: PREGUNTA_VINCULO,
    accion_primaria: { tipo: "pedir_dato", canal: { canal_target: "vinculo", etiqueta: "Quién fue", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } },
    acciones_secundarias: [],
    estado_verificacion: "no_verificable", fuentes: [], atributos_servicio: {}, aviso_riesgo_primero: false,
  };
}
