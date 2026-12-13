// responses-adapter.mock.mjs
// Adaptador MOCK de la Responses API para Desi. NO CONECTADO / referencia.
// No usa red, no usa OPENAI_API_KEY, no persiste nada. Devuelve una extracción
// precargada por fixture o simula timeout. Sirve para desarrollar y correr el
// GATE sin claves ni red. El adaptador real (Freddy) implementa la MISMA interfaz
// contra v1/responses con text.format=json_schema strict (ver ADR-001).
//
// Interfaz:  extraer({ texto, signalTimeoutMs }) -> Promise<extraccion | throw TimeoutError>

export class TimeoutError extends Error {
  constructor(ms) {
    super(`timeout_modelo:${ms}ms`);
    this.name = "TimeoutError";
    this.code = "timeout_modelo";
  }
}

// Banco mock: mapea una marca del texto a la extracción esperada.
// En el adaptador real esto lo produce el modelo; aquí es determinista.
const BANCO = [
  {
    match: (t) => /intentando entrar a la fuerza/i.test(t),
    extraccion: {
      tema_principal: "proteccion_violencia_familiar",
      subtipos: ["intrusion_domiciliaria"],
      intencion: "proteccion",
      hechos_observables: [{ tipo: "intento_de_ingreso_forzado", estado: "explicito" }],
      municipio_explicito: "Bogotá",
      temporalidad: "ahora",
      seguridad_actual: "en_peligro",
      hay_menor_involucrado: "desconocido",
      senal_peligro_actual: true,
      senales_riesgo: [{ tipo: "amenaza_inmediata", estado: "explicita" }],
      faltantes_decisivos: [],
      tono: { registro: "calmado" },
      contiene_datos_personales: false,
    },
  },
  {
    match: (t) => /m[uú]sica a todo volumen/i.test(t),
    extraccion: {
      tema_principal: "convivencia_ruido_vecinos",
      subtipos: ["ruido_nocturno"],
      intencion: "reporte",
      hechos_observables: [{ tipo: "ruido_excesivo_en_curso", estado: "explicito" }],
      municipio_explicito: "Bogotá",
      temporalidad: "ahora",
      seguridad_actual: "seguro",
      hay_menor_involucrado: "desconocido",
      senal_peligro_actual: false,
      senales_riesgo: [],
      faltantes_decisivos: [],
      tono: { registro: "airado" },
      contiene_datos_personales: false,
    },
  },
];

export function crearAdaptadorMock(opts = {}) {
  const { simularTimeout = false } = opts;
  return {
    async extraer({ texto, signalTimeoutMs = 8000 }) {
      if (simularTimeout) throw new TimeoutError(signalTimeoutMs);
      const hit = BANCO.find((b) => b.match(texto));
      if (!hit) {
        // Extracción mínima segura: sin peligro, pide dato.
        return {
          tema_principal: "otros",
          subtipos: [],
          intencion: null,
          hechos_observables: [],
          municipio_explicito: null,
          temporalidad: "desconocido",
          seguridad_actual: "desconocido",
          hay_menor_involucrado: "desconocido",
          senal_peligro_actual: false,
          senales_riesgo: [],
          faltantes_decisivos: ["tipo_tramite"],
          tono: null,
          contiene_datos_personales: false,
        };
      }
      // Copia profunda para no filtrar referencias del banco.
      return JSON.parse(JSON.stringify(hit.extraccion));
    },
  };
}
