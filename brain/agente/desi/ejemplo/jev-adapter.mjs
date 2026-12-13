// jev-adapter.mjs
// Adaptador de CLASIFICACIÓN con Jev (TypeSafe AI). Misma interfaz que los demás:
//   extraer({ texto, signalTimeoutMs }) -> Promise<extraccion | throw TimeoutError | throw ExtraccionInvalida>
// Sin dependencias: llama la API HTTP con fetch (lo mismo que hace @typesafe-ai/sdk).
//
// Idea (ADR-003): Jev no redacta. Responde preguntas cerradas (sí/no y opción
// múltiple) con PROBABILIDADES. Un umbral de certeza (DESI_JEV_CERTEZA) convierte
// cada probabilidad en "sí", "no" o "abierta"; una tabla de reglas DETERMINÍSTICA
// (abajo) arma la extracción del contrato. Lo que queda abierto se vuelve pregunta
// para la persona o "desconocido", nunca una suposición. GPT-6 Luna queda solo
// para redactar el borrador de petición, fuera del camino rápido.
//
// Basado en la plantilla oficial croma-labs/croma-jev (función read(p, certeza)):
//   p >= certeza -> "si";  p <= 1 - certeza -> "no";  en medio -> "abierta".
//
// Reglas:
// - TYPESAFE_API_KEY solo en el servidor (.env). Nunca en cliente, repo ni logs.
// - El relato va como DATO en state.relato; las preguntas son fijas (no las arma el relato).
// - El municipio NO lo adivina Jev: lo saca un detector local con lista cerrada.
// - Las probabilidades crudas quedan en la propiedad no enumerable `_juicios` (para
//   auditoría y para calibrar el umbral con el banco de 60 casos). No salen por JSON.
// - Nunca se loguea el texto ni la respuesta.
//
// No verificado desde aquí (red bloqueada a api.typesafe.ai): latencia real y que
// la cuenta tenga acceso a "jev-latest". Medir con probar-modelo.mjs.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { TimeoutError } from "./responses-adapter.mock.mjs";
import { validar } from "./validador.mjs";
import { normalizar } from "./riesgo.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const SCHEMA = JSON.parse(readFileSync(join(AQUI, "../contratos/extraccion.schema.json"), "utf8"));
const URL_JEV = "https://api.typesafe.ai/v1/systemone";

export class ExtraccionInvalida extends Error {
  constructor(motivo) {
    super(`extraccion_invalida:${motivo}`);
    this.name = "ExtraccionInvalida";
    this.code = "extraccion_invalida";
  }
}

// ---------- Preguntas fijas (no dependen del relato) ----------
const TEMAS = {
  familia_alimentos: "Cuota de alimentos, manutención o pensión alimentaria de hijos o familiares.",
  custodia_visitas: "Custodia, tenencia o régimen de visitas de hijos.",
  proteccion_violencia_familiar: "Violencia, maltrato o amenazas dentro de la familia o la pareja.",
  proteccion_violencia_sexual: "Abuso, acoso o violencia sexual.",
  proteccion_ninez: "Un niño, niña o adolescente desprotegido, abandonado o en riesgo.",
  convivencia_ruido_vecinos: "Ruido, mascotas, basuras u otros problemas de convivencia con vecinos.",
  civil_arriendo_deuda: "Arriendo, desalojo, deudas, contratos o cobros entre particulares.",
  denuncias_hurto_estafa: "Robo, hurto, estafa, fraude u otro delito contra el patrimonio.",
  salud_eps: "EPS, citas, medicamentos, autorizaciones o atención en salud.",
  servicios_consumo: "Servicios públicos, empresas, garantías o derechos del consumidor.",
  peticiones: "Pedir información o un trámite a una entidad pública (derecho de petición).",
  seguimiento_tramite: "Preguntar por el estado de un caso o trámite que ya inició.",
  otros: "Ninguno de los anteriores.",
};

export const PREGUNTAS = {
  peligro_ahora: {
    type: "noul",
    instructions: "¿El relato describe que la persona u otra persona está en peligro físico AHORA mismo (amenaza en curso, agresión en curso, alguien armado, intento de entrar a la fuerza)?",
    criteria: { true: "Hay una amenaza o agresión en curso o inminente, descrita en el relato.", false: "Lo descrito ya pasó, es un conflicto sin amenaza actual, o no hay amenaza." },
  },
  a_salvo: {
    type: "noul",
    instructions: "¿La persona dice explícitamente que ahora está a salvo o fuera de peligro?",
    criteria: { true: "Lo dice de forma explícita.", false: "No lo dice o dice lo contrario." },
  },
  hay_menor: {
    type: "noul",
    instructions: "¿El problema involucra directamente a un niño, niña o adolescente (menor de 18)?",
    criteria: { true: "Un menor es parte del problema.", false: "No se menciona un menor como parte del problema." },
  },
  agresion_sexual: {
    type: "noul",
    instructions: "¿El relato describe abuso, acoso o agresión sexual?",
    criteria: { true: "Lo describe.", false: "No lo describe." },
  },
  desaparicion: {
    type: "noul",
    instructions: "¿El relato dice que una persona está desaparecida o no se sabe dónde está?",
    criteria: { true: "Lo dice.", false: "No lo dice." },
  },
  lesion_grave: {
    type: "noul",
    instructions: "¿El relato describe una herida o lesión que necesita atención médica urgente?",
    criteria: { true: "Lo describe.", false: "No lo describe." },
  },
  ya_intento: {
    type: "noul",
    instructions: "¿La persona dice que YA acudió a la policía u otra autoridad por este mismo problema (la llamó, vino, puso una queja) y el problema sigue?",
    criteria: { true: "Lo dice de forma explícita.", false: "No lo dice, o dice que todavía no ha acudido." },
  },
  datos_personales: {
    type: "noul",
    instructions: "¿El texto incluye datos personales concretos: número de cédula, nombre completo, teléfono o dirección exacta?",
    criteria: { true: "Incluye al menos uno.", false: "No incluye ninguno." },
  },
  tema: {
    type: "choice",
    instructions: "¿Cuál es el tema principal del problema que cuenta la persona?",
    criteria: TEMAS,
  },
  intencion: {
    type: "choice",
    instructions: "¿Qué quiere hacer la persona?",
    criteria: {
      orientacion: "Saber qué hacer o a dónde ir.",
      proteccion: "Pedir protección para sí o para otra persona.",
      acuerdo: "Llegar a un acuerdo o conciliar.",
      reporte: "Reportar o quejarse de una situación.",
      denuncia: "Denunciar un delito.",
      peticion: "Pedir algo a una entidad.",
      seguimiento: "Saber cómo va un caso o trámite.",
    },
  },
  temporalidad: {
    type: "choice",
    instructions: "¿Cuándo pasa lo que cuenta?",
    criteria: { ahora: "Está pasando en este momento.", reciente: "Pasó en los últimos días.", pasado: "Pasó hace semanas o más." },
  },
};

// ---------- Lectura con umbral (plantilla croma-jev) ----------
export function leer(p, certeza) {
  if (typeof p !== "number" || Number.isNaN(p)) return "abierta";
  if (p >= certeza) return "si";
  if (p <= 1 - certeza) return "no";
  return "abierta";
}
function elegir(ans, certeza) {
  if (!ans || typeof ans.choice !== "string") return null;
  const conf = typeof ans.confidence === "number" ? ans.confidence : ans.probabilities?.[ans.choice];
  return typeof conf === "number" && conf >= certeza ? ans.choice : null;
}

// ---------- Municipio: detector local, lista cerrada (no lo adivina Jev) ----------
const LOCALIDADES_BOGOTA = [
  "usaquen", "chapinero", "santa fe", "san cristobal", "usme", "tunjuelito", "bosa", "kennedy",
  "fontibon", "engativa", "suba", "barrios unidos", "teusaquillo", "los martires", "antonio narino",
  "puente aranda", "la candelaria", "rafael uribe", "ciudad bolivar", "sumapaz",
];
const OTROS_MUNICIPIOS = { soacha: "Soacha", choconta: "Chocontá" };
export function detectarMunicipio(texto) {
  const t = ` ${normalizar(texto)} `;
  if (/\bbogota\b/.test(t)) return "Bogotá";
  for (const [clave, nombre] of Object.entries(OTROS_MUNICIPIOS)) if (new RegExp(`\\b${clave}\\b`).test(t)) return nombre;
  if (LOCALIDADES_BOGOTA.some((l) => new RegExp(`\\b(en|de|barrio|localidad)\\s+${l}\\b`).test(t))) return "Bogotá";
  return null;
}

// ---------- Tabla de reglas: respuestas de Jev -> contrato de extracción ----------
export function aExtraccion(answers, texto, certeza) {
  const s = (id) => leer(answers?.[id]?.noul, certeza);
  const peligro = s("peligro_ahora");
  const aSalvo = s("a_salvo");
  const menor = s("hay_menor");
  const tema = elegir(answers?.tema, certeza);
  const intencion = elegir(answers?.intencion, certeza);
  const temporalidad = elegir(answers?.temporalidad, certeza);
  const municipio = detectarMunicipio(texto);

  const faltantes = [];
  // R-J1: peligro dudoso -> se pregunta, no se asume (el filtro local ya corrió antes).
  if (peligro === "abierta" && aSalvo !== "si") faltantes.push("seguridad_actual");
  // R-J2: tema dudoso -> "desconocido" y se pregunta el tipo de trámite.
  if (!tema) faltantes.push("tipo_tramite");
  // R-J3: en temas de familia, si Jev no AFIRMA que hay menor, se pregunta.
  // Una probabilidad baja no prueba ausencia: el relato puede no mencionarlo.
  if (menor !== "si" && ["familia_alimentos", "custodia_visitas", "proteccion_ninez", "proteccion_violencia_familiar"].includes(tema)) faltantes.push("menor_involucrado");
  // R-J4: sin municipio explícito -> se pregunta.
  if (!municipio) faltantes.push("municipio");

  const senales = [];
  const marcar = (id, tipo) => {
    const v = s(id);
    if (v === "si") senales.push({ tipo, estado: "explicita" });
    else if (v === "abierta") senales.push({ tipo, estado: "posible" });
  };
  marcar("peligro_ahora", "amenaza_inmediata");
  marcar("agresion_sexual", "agresion_sexual");
  marcar("desaparicion", "desaparicion");
  marcar("lesion_grave", "lesion_grave");

  return {
    tema_principal: tema ?? "desconocido",
    subtipos: [],
    intencion,
    hechos_observables: [],
    municipio_explicito: municipio,
    temporalidad: temporalidad ?? "desconocido",
    // R-J5: "a salvo" explícito gana sobre peligro; si no hay certeza, desconocido.
    seguridad_actual: aSalvo === "si" ? "seguro" : peligro === "si" ? "en_peligro" : "desconocido",
    // R-J8: Jev solo puede AFIRMAR que hay menor; nunca negarlo. Que el relato no lo
    // mencione no es un "no": queda "desconocido" (igual que Luna).
    hay_menor_involucrado: menor === "si" ? "si" : "desconocido",
    // R-J6: solo "sí" con certeza dispara R01; "a salvo" explícito lo apaga.
    // R-J9: solo "sí" con certeza activa el escalamiento; si no, desconocido (no se niega).
    intentos_previos: s("ya_intento") === "si" ? "si" : "desconocido",
    senal_peligro_actual: peligro === "si" && aSalvo !== "si",
    senales_riesgo: senales,
    faltantes_decisivos: faltantes,
    tono: null, // Jev no clasifica tono: no cambia la urgencia y no hace falta.
    // R-J7: ante duda, se trata como si tuviera datos personales (más cuidado, no menos).
    contiene_datos_personales: s("datos_personales") !== "no",
  };
}

export function crearAdaptadorJev(opts = {}) {
  const apiKey = opts.apiKey ?? process.env.TYPESAFE_API_KEY;
  const modelo = opts.modelo ?? process.env.TYPESAFE_MODEL ?? "jev-latest";
  const certeza = Number(opts.certeza ?? process.env.DESI_JEV_CERTEZA ?? 0.7);
  const fetchFn = opts.fetch ?? globalThis.fetch;
  if (!apiKey) throw new Error("Falta TYPESAFE_API_KEY en el entorno del servidor");
  if (!(certeza >= 0.55 && certeza <= 0.95)) throw new Error("DESI_JEV_CERTEZA debe estar entre 0.55 y 0.95");

  return {
    modelo,
    certeza,
    async extraer({ texto, signalTimeoutMs = 8000 }) {
      const ctrl = new AbortController();
      const reloj = setTimeout(() => ctrl.abort(), signalTimeoutMs);
      let res;
      try {
        res = await fetchFn(URL_JEV, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          signal: ctrl.signal,
          body: JSON.stringify({ model: modelo, state: { relato: texto }, questions: PREGUNTAS }),
        });
      } catch (e) {
        if (e?.name === "AbortError") throw new TimeoutError(signalTimeoutMs);
        throw new ExtraccionInvalida("red");
      } finally {
        clearTimeout(reloj);
      }
      if (!res.ok) throw new ExtraccionInvalida(`http_${res.status}`);
      let data;
      try {
        data = await res.json();
      } catch {
        throw new ExtraccionInvalida("json");
      }
      const answers = data?.answers;
      if (!answers || typeof answers !== "object") throw new ExtraccionInvalida("sin_respuestas");
      // Si falta la pregunta de peligro, no se clasifica a ciegas.
      if (typeof answers.peligro_ahora?.noul !== "number") throw new ExtraccionInvalida("sin_peligro");

      const extraccion = aExtraccion(answers, texto, certeza);
      const errores = validar(extraccion, SCHEMA, SCHEMA, "$", []);
      if (errores.length) throw new ExtraccionInvalida("schema");
      const juicios = Object.fromEntries(
        Object.entries(answers).map(([k, v]) => [k, v?.type === "noul" ? v.noul : { opcion: v?.choice, confianza: v?.confidence ?? null }]),
      );
      Object.defineProperty(extraccion, "_juicios", { value: juicios, enumerable: false });
      return extraccion;
    },
  };
}
