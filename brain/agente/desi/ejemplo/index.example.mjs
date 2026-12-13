// index.example.mjs
// Esqueleto de backend AISLADO de Desi. NO CONECTADO / referencia. OFF por defecto.
// Orquesta: filtro de peligro (local) -> extracción (modelo o mock) -> motor de reglas.
// No red, no claves, no persistencia. DESI_ENABLED debe ser "true" para "encender"
// (aquí solo cambia el mensaje; nunca abre red).

import { crearAdaptadorMock, TimeoutError } from "./responses-adapter.mock.mjs";
import { decidir, filtroPeligroInmediato, fallbackTimeout } from "./motor-reglas.mjs";
import { evaluarRiesgo } from "./riesgo.mjs";
import { detectarIntentoPrevio, combinarIntentos, detectarConciliacionPrevia, detectarAmenazaVecino, detectarTestigoVif, detectarAgresorFamiliar } from "./escalamiento.mjs";
import { AMENAZA, TESTIGO_POR_QUE } from "./motor-reglas.mjs";
import { camposPuerta } from "./puertas.mjs";

// Municipio con el que se decidió (no va en el contrato): el servicio lo usa para no
// mostrar contactos de Bogotá a quien no dijo que está en Bogotá.
const MUNICIPIO = new WeakMap();
export const municipioDe = (decision) => MUNICIPIO.get(decision) ?? null;
// Etiquetas de la extracción (nunca el relato) para continuar la conversación.
const ETIQUETAS = new WeakMap();
export const etiquetasDe = (decision) => ETIQUETAS.get(decision) ?? null;
const etiquetar = (ex) => ({
  tema_principal: ex.tema_principal, intencion: ex.intencion ?? null, temporalidad: ex.temporalidad ?? "desconocido",
  seguridad_actual: ex.seguridad_actual ?? "desconocido", hay_menor_involucrado: ex.hay_menor_involucrado ?? "desconocido",
  intentos_previos: ex.intentos_previos ?? "desconocido", conciliacion_previa: ex.conciliacion_previa ?? "desconocido",
  amenaza_vecino: ex.amenaza_vecino ?? "desconocido", municipio_explicito: ex.municipio_explicito ?? null,
  senal_peligro_actual: false, faltantes_decisivos: [], contiene_datos_personales: false,
});
import { crearAdaptadorOpenAI } from "./openai-adapter.mjs";
import { crearAdaptadorGemini } from "./gemini-adapter.mjs";
import { crearAdaptadorJev } from "./jev-adapter.mjs";

// Adaptador: solo con Desi encendido y clave en el servidor. Jev (ADR-003) primero
// para clasificar rápido; si no hay su clave, GPT-6 Luna (ADR-001); luego Gemini
// (ADR-002); si no, mock. Luna sigue siendo quien redacta el borrador de petición.
export function adaptadorPorDefecto() {
  if (DESI_ENABLED && process.env.TYPESAFE_API_KEY) return crearAdaptadorJev();
  if (DESI_ENABLED && process.env.OPENAI_API_KEY) return crearAdaptadorOpenAI();
  if (DESI_ENABLED && process.env.GEMINI_API_KEY) return crearAdaptadorGemini();
  return crearAdaptadorMock();
}

// Respaldo: si el primero falla (clave mala, red, 5xx), se prueba el siguiente con clave.
// Nunca se devuelve un 500 por culpa del modelo: si todos fallan, se orienta sin inventar.
function adaptadoresDeRespaldo() {
  if (!DESI_ENABLED) return [];
  const l = [];
  if (process.env.TYPESAFE_API_KEY) l.push(crearAdaptadorJev);
  if (process.env.OPENAI_API_KEY) l.push(crearAdaptadorOpenAI);
  if (process.env.GEMINI_API_KEY) l.push(crearAdaptadorGemini);
  return l.slice(1).map((f) => f());
}

const DESI_ENABLED = (process.env.DESI_ENABLED ?? "false") === "true";

// Heurística LOCAL de peligro inmediato: no sustituye al modelo, pero garantiza
// que una amenaza explícita dispare R01 aunque el modelo falle o tarde.
// Las 4 frases fijas originales no detectaban ningún P0 del banco (ni CASO-010);
// ahora usa riesgo.mjs (normaliza tildes, entiende "a salvo"). Ver ../eval/.
const PATRONES_PELIGRO = [
  /intentando entrar a la fuerza/i,
  /me va a matar/i,
  /tiene un arma/i,
  /me est[aá]n? agrediendo ahora/i,
];
export function peligroLocal(texto) {
  return PATRONES_PELIGRO.some((re) => re.test(texto)) || evaluarRiesgo(texto).nivel === "P0";
}

// Redacción de PII: el texto es dato; nunca se copia crudo a la salida ni a logs.
// La salida se arma solo con campos del catálogo + plantillas, nunca con el relato.
export function logSeguro(decision) {
  // Solo etiquetas/operacional. Sin relato, sin PII.
  return {
    version_reglas: decision.version_reglas,
    regla_id: decision.regla_id,
    criticidad: decision.criticidad,
    urgencia: decision.urgencia,
    razon_codigo: decision.razon_codigo,
    ruta_id: decision.ruta_id,
    // Para el panel de la entidad: a qué puerta se mandó y si hubo certeza. Solo etiquetas.
    puerta: decision.puerta ?? null,
    remitio_persona: (decision.acciones_secundarias ?? []).some((a) => a.tipo === "ofrecer_orientacion_humana"),
  };
}

// Pipeline principal. adaptador inyectable (mock por defecto).
export async function procesar(entrada, opts = {}) {
  const adaptador = opts.adaptador ?? adaptadorPorDefecto();
  const timeoutMs = Number(process.env.DESI_REQUEST_TIMEOUT_MS ?? 8000);

  // 1) Filtro de peligro inmediato ANTES del modelo (R01/P0), con municipio si lo hay.
  const testigo = detectarTestigoVif(entrada.texto) === "si";
  if (testigo || peligroLocal(entrada.texto)) {
    const municipio = entrada.ubicacion_municipal?.municipio ?? null;
    let d = filtroPeligroInmediato({ peligroExplicito: true, municipio, testigo });
    // Testigo de violencia en otra familia: 123 ya, y después la Comisaría (cualquiera puede avisar).
    if (testigo) {
      const { _fuente_norma, ...campos } = camposPuerta("comisaria_familia");
      d = { ...d, ...campos, por_que: TESTIGO_POR_QUE };
    } else if (detectarAgresorFamiliar(entrada.texto) === "si") {
      // Pareja o familia: 123 ya, y cuando esté a salvo la Comisaría de Familia.
      const { _fuente_norma, ...campos } = camposPuerta("comisaria_familia");
      d = { ...d, ...campos };
    } else if (detectarAmenazaVecino(entrada.texto) === "si") {
    // Amenaza de un vecino: además del 123, la puerta para cuando esté a salvo.
      const { _fuente_norma, ...campos } = camposPuerta("inspeccion_policia", AMENAZA);
      d = { ...d, ...campos };
    }
    MUNICIPIO.set(d, municipio);
    ETIQUETAS.set(d, etiquetar({ tema_principal: "desconocido", amenaza_vecino: detectarAmenazaVecino(entrada.texto), municipio_explicito: municipio }));
    return d;
  }

  // 2) Extracción (modelo real o mock). Timeout -> fallback sin inventar.
  let extraccion;
  try {
    extraccion = await adaptador.extraer({ texto: entrada.texto, signalTimeoutMs: timeoutMs });
  } catch (e) {
    // Solo el código del error, nunca el mensaje (puede traer eco del relato).
    console.error(JSON.stringify({ evento: "desi_modelo_error", adaptador: adaptador.nombre ?? null, code: e?.code ?? e?.name ?? "desconocido", status: e?.status ?? null }));
    for (const otro of opts.adaptador ? [] : adaptadoresDeRespaldo()) {
      try { extraccion = await otro.extraer({ texto: entrada.texto, signalTimeoutMs: timeoutMs }); break; }
      catch (e2) { console.error(JSON.stringify({ evento: "desi_modelo_error", adaptador: otro.nombre ?? null, code: e2?.code ?? e2?.name ?? "desconocido", status: e2?.status ?? null })); }
    }
    // Timeout, salida inválida, clave mala o red caída -> orientar sin inventar (nunca 500).
    if (!extraccion) return fallbackTimeout();
  }

  // 2b) Intento previo ante la autoridad: modelo + detector local (basta con uno).
  extraccion = { ...extraccion, intentos_previos: combinarIntentos(extraccion.intentos_previos, detectarIntentoPrevio(entrada.texto)) };
  // 2c) Conciliación previa (Ley 2220): detector local. El relato solo se usa aquí y en
  // el motor para reglas deterministas; nunca se copia a la salida ni a los logs.
  extraccion = { ...extraccion, conciliacion_previa: detectarConciliacionPrevia(entrada.texto), amenaza_vecino: detectarAmenazaVecino(entrada.texto), texto_original: entrada.texto };
  if (!extraccion.municipio_explicito && entrada.ubicacion_municipal?.municipio) extraccion.municipio_explicito = entrada.ubicacion_municipal.municipio;
  // 2d) Red de seguridad: si el filtro local ve violencia en la familia ("mi esposo me pegó")
  // y el modelo no la marcó, gana el filtro (solo puede subir la urgencia, nunca bajarla).
  const sinTemaUtil = ["desconocido", "otros", undefined, null].includes(extraccion.tema_principal);
  if (sinTemaUtil && evaluarRiesgo(entrada.texto).senales.includes("violencia_familiar")) extraccion = { ...extraccion, tema_principal: "proteccion_violencia_familiar" };

  // 3) Motor de reglas deriva criticidad/urgencia/ruta/accion.
  const d = decidir(extraccion, { catalogo: opts.catalogo });
  MUNICIPIO.set(d, extraccion.municipio_explicito ?? null);
  ETIQUETAS.set(d, etiquetar(extraccion));
  return d;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const estado = DESI_ENABLED ? "ENABLED (referencia, sin red)" : "DISABLED (OFF por defecto)";
  console.log(`[Desi ejemplo] DESI_ENABLED=${DESI_ENABLED} -> ${estado}`);
  const demo = await procesar({ texto: "Mi vecino pone música a todo volumen de madrugada", ubicacion_municipal: { municipio: "Bogotá" }, session_id: "demo", request_id: "demo" });
  console.log("[Desi ejemplo] decisión demo:", logSeguro(demo));
}
