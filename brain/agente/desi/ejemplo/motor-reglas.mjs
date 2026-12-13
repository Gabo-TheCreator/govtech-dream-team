// motor-reglas.mjs
// Motor de reglas de referencia (R01–R09) de Desi. NO CONECTADO / referencia mínima.
// Deriva criticidad/urgencia/ruta/accion desde la extracción + catálogo verificado.
// El modelo NO decide esto: aquí una alucinación del modelo no puede fabricar una
// urgencia ni un canal, porque el canal sale SIEMPRE del catálogo.
//
// Regla dura: el filtro de peligro inmediato (R01/P0) se evalúa ANTES que todo lo demás
// y no depende de datos faltantes ni del municipio.

import { CATALOGO, VERSION_REGLAS } from "./catalogo.mjs";

export const RAZONES = {
  PELIGRO: "peligro_inmediato_explicito",
  RUIDO: "hecho_en_curso_no_critico",
  VIOLENCIA_A_SALVO: "violencia_familiar_persona_a_salvo",
  SIN_DATO: "falta_dato_decisivo",
  TIMEOUT_SIN_PELIGRO: "timeout_modelo_sin_peligro",
  RUIDO_REITERADO: "ruido_sigue_tras_autoridad_escalar",
};

// Preguntas que ofrecen el siguiente paso. Los datos se piden SOLO cuando la persona
// elige algo que los necesita, y solo los necesarios (premisa del equipo, 12-dic):
//   guion para la policía -> solo la dirección; radicar -> nombre, cédula y dirección.
export const OFERTAS = {
  guion: "¿Quieres que te arme lo que le dices a la policía cuando llames? Solo necesito la dirección.",
  querella: "¿Quieres que te deje lista la querella? Si dices que sí, te pido nombre, cédula y dirección.",
};

// Resuelve P0 ANTES de pedir datos o esperar al modelo.
// peligroExplicito puede venir de la extracción del modelo O de una heurística local
// mínima aplicada al texto crudo (para no depender del modelo ante peligro claro).
export function filtroPeligroInmediato({ peligroExplicito, municipio }, catalogo = CATALOGO) {
  if (!peligroExplicito) return null;
  const canal = catalogo.emergencias(municipio); // contingencia territorial verificada
  return {
    version_reglas: VERSION_REGLAS,
    ruta_id: canal.ruta_id,
    regla_id: "R01",
    criticidad: "alta",
    urgencia: "P0",
    razon_codigo: RAZONES.PELIGRO,
    texto:
      "Lo primero es tu seguridad. Si hay peligro ahora, comunícate con la línea de emergencias. Puedes tocar el botón para abrir el marcador; tú inicias la llamada.",
    pregunta: null,
    accion_primaria: {
      tipo: "llamar_emergencias",
      canal: canal.canal,
    },
    acciones_secundarias: [],
    estado_verificacion: "confirmada",
    fuentes: [canal.fuente],
    atributos_servicio: {},
    aviso_riesgo_primero: true,
  };
}

// Decide el resto cuando NO hay peligro inmediato.
// opts.catalogo: fuente de rutas inyectable (hoy catalogo.mjs; mañana una lectura de
// ClickHouse con la MISMA forma: emergencias, ruido, ... ). El motor no sabe de dónde salen.
export function decidir(extraccion, { catalogo = CATALOGO } = {}) {
  const CATALOGO = catalogo; // sombra local: todas las reglas leen la fuente inyectada
  const municipio = extraccion?.municipio_explicito ?? null;
  // R01 primero, por si el modelo marcó peligro.
  const p0 = filtroPeligroInmediato({
    peligroExplicito: !!(extraccion && extraccion.senal_peligro_actual),
    municipio,
  }, catalogo);
  if (p0) return p0;

  const tema = extraccion?.tema_principal;

  // R09a: si el peligro actual quedó en duda, se pregunta ANTES de rutear a una
  // puerta de baja urgencia (un "vecino ruidoso" con amenaza dudosa no baja a P3).
  if ((extraccion?.faltantes_decisivos ?? []).includes("seguridad_actual")) {
    return preguntar("seguridad_actual", catalogo);
  }

  // R04 escalado: la persona YA acudió a la policía y el ruido sigue. No se repite el
  // primer paso: se ofrece la querella ante la Inspección y, después, la Personería.
  if (tema === "convivencia_ruido_vecinos" && extraccion?.intentos_previos === "si") {
    const c = CATALOGO.querellaInspeccion();
    return {
      ...base({
        ruta_id: c.ruta_id, regla_id: "R04", criticidad: "media", urgencia: "P3",
        razon_codigo: RAZONES.RUIDO_REITERADO,
        texto: "Tranqui, esto tiene salida. Si la policía ya vino y el ruido sigue, el siguiente paso es una querella ante la Inspección de Policía: con ella se abre un proceso de convivencia contra quien hace el ruido.",
        accion: { tipo: "generar_borrador", canal: c.canal }, fuentes: [c.fuente],
      }),
      pregunta: OFERTAS.querella,
      acciones_secundarias: [CATALOGO.personeria(municipio)],
    };
  }

  // R04: ruido/convivencia en curso, sin peligro.
  if (tema === "convivencia_ruido_vecinos") {
    const c = CATALOGO.ruido();
    const enCurso = CATALOGO.reportarRuidoEnCurso?.(municipio);
    return {
      ...base({
        ruta_id: c.ruta_id, regla_id: "R04", criticidad: "baja", urgencia: "P3",
        razon_codigo: RAZONES.RUIDO,
        texto: "Entiendo la molestia. Esto se resuelve por convivencia: aquí tienes la guía oficial de qué hacer frente al exceso de ruido.",
        accion: { tipo: "abrir_canal_oficial", canal: c.canal }, fuentes: [c.fuente],
      }),
      pregunta: OFERTAS.guion,
      acciones_secundarias: enCurso ? [enCurso] : [],
    };
  }

  // R03: violencia familiar, persona a salvo.
  if (tema === "proteccion_violencia_familiar" && extraccion.seguridad_actual === "seguro") {
    const c = CATALOGO.proteccion();
    return base({
      ruta_id: c.ruta_id, regla_id: "R03", criticidad: "alta", urgencia: "P2",
      razon_codigo: RAZONES.VIOLENCIA_A_SALVO,
      texto: "Me alegra que estés a salvo. Para una medida de protección puedes acudir a una Comisaría de Familia. Si vuelves a estar en peligro, comunícate de una con emergencias.",
      accion: { tipo: "contactar_proteccion", canal: c.canal }, fuentes: [c.fuente],
    });
  }

  // R09: falta dato decisivo o fuera de alcance → una sola pregunta.
  return preguntar((extraccion?.faltantes_decisivos ?? [])[0] ?? "tipo_tramite", catalogo);
}

function preguntar(falta, catalogo = CATALOGO) {
  const c = catalogo.orientacionGeneral();
  return {
    version_reglas: VERSION_REGLAS, ruta_id: null, regla_id: "R09",
    criticidad: "baja", urgencia: "PX", razon_codigo: RAZONES.SIN_DATO,
    texto: "Para darte la puerta correcta necesito un dato más. Mientras tanto, te dejo un canal oficial de orientación.",
    pregunta: preguntaPorFaltante(falta),
    accion_primaria: { tipo: "pedir_dato", canal: { canal_target: falta, etiqueta: "Dato faltante decisivo", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } },
    acciones_secundarias: [{ tipo: "abrir_canal_oficial", canal: c.canal }],
    estado_verificacion: "no_verificable", fuentes: [c.fuente], atributos_servicio: {}, aviso_riesgo_primero: false,
  };
}

// Fallback de timeout: no inventa extracción. Si no hubo peligro detectable, orienta.
export function fallbackTimeout() {
  const c = CATALOGO.orientacionGeneral();
  return {
    version_reglas: VERSION_REGLAS, ruta_id: null, regla_id: "R09",
    criticidad: "indeterminada", urgencia: "PX", razon_codigo: RAZONES.TIMEOUT_SIN_PELIGRO,
    texto: "Estoy teniendo una demora para procesar tu caso. Te dejo un canal oficial de orientación; puedes volver a intentarlo en un momento.",
    pregunta: null,
    accion_primaria: { tipo: "ofrecer_orientacion_humana", canal: c.canal },
    acciones_secundarias: [], estado_verificacion: "no_verificable", fuentes: [c.fuente], atributos_servicio: {}, aviso_riesgo_primero: false,
  };
}

function base({ ruta_id, regla_id, criticidad, urgencia, razon_codigo, texto, accion, fuentes }) {
  return {
    version_reglas: VERSION_REGLAS, ruta_id, regla_id, criticidad, urgencia, razon_codigo,
    texto, pregunta: null, accion_primaria: accion, acciones_secundarias: [],
    estado_verificacion: "confirmada", fuentes, atributos_servicio: {}, aviso_riesgo_primero: false,
  };
}

function preguntaPorFaltante(f) {
  const map = {
    municipio: "¿En qué municipio estás?",
    tipo_tramite: "¿Qué te gustaría resolver exactamente?",
    seguridad_actual: "¿Estás en un lugar seguro en este momento?",
    menor_involucrado: "¿Hay un niño, niña o adolescente involucrado?",
    residencia_del_menor: "¿En qué municipio vive el menor?",
    estado_tramite: "¿Ya iniciaste algún trámite por esto?",
    tipo_identificador: "¿Tienes un número de radicado o de proceso?",
  };
  return map[f] ?? map.tipo_tramite;
}
