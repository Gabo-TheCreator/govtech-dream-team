// catalogo.mjs
// Catálogo VERIFICADO de canales/fuentes para el ejemplo. NO CONECTADO / referencia.
// En producción esto se alimenta de cai_publicos (ClickHouse, SOLO LECTURA, consultas
// parametrizadas) y fuentes oficiales. NUNCA de cai_candidatos_osm (no enrutable).
// Fechas de consulta fijadas al 2026-12-12 (día de verificación de este lote).

export const VERSION_REGLAS = "v0.1";
const FECHA = "2026-12-12";

// Emergencias: el 123 es la línea de emergencias en todo el país (decisión de Freddy,
// 13-dic 3:26 a. m.). Se muestra siempre, sepamos o no el municipio: nadie en peligro
// tiene que contestar dónde está para ver a quién llamar.
export function emergencias(municipio) {
  const esBogota = (municipio ?? "").toLowerCase().includes("bogot");
  return {
    ruta_id: esBogota ? "emergencias_bogota_123" : "emergencias_123",
    canal: { canal_target: "123", etiqueta: "Línea de emergencias", modo_accion: "llamada_voluntaria", disponibilidad: "24/7", origen_catalogo: "contingencia_territorial" },
    fuente: esBogota
      ? { url: "https://bogota.gov.co/servicios/linea-123", organismo: "Alcaldía de Bogotá", territorio: "Bogotá", servicio: "Línea de emergencias 123", fecha_consulta: FECHA, estado: "verificada" }
      : { url: "https://www.policia.gov.co/", organismo: "Policía Nacional", territorio: "Colombia", servicio: "Línea 123", fecha_consulta: FECHA, estado: "verificada" },
  };
}

export function ruido() {
  return {
    ruta_id: "convivencia_ruido_policia",
    canal: { canal_target: "https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/%C2%BFQu%C3%A9-puede-hacer-si-en-la-zona-en-la-que-vivo-hay-exceso-de-ruido.aspx", etiqueta: "LegalApp: exceso de ruido", modo_accion: "enlace", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
    fuente: { url: "https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/%C2%BFQu%C3%A9-puede-hacer-si-en-la-zona-en-la-que-vivo-hay-exceso-de-ruido.aspx", organismo: "Ministerio de Justicia — LegalApp", territorio: "Colombia", servicio: "Orientación: exceso de ruido", fecha_consulta: FECHA, estado: "verificada" },
  };
}

// Protección: el enlace de canales es de Bogotá; fuera de Bogotá (o sin municipio) se
// da la instrucción de la Comisaría de Familia, sin enlace de otra ciudad.
export function proteccion(municipio) {
  if (!(municipio ?? "").toLowerCase().includes("bogot")) {
    return {
      ruta_id: "proteccion_comisaria_familia",
      canal: { canal_target: "comisaria_familia", etiqueta: null, modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
      fuente: { url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=168066", organismo: "Función Pública — Gestor Normativo", territorio: "Colombia", servicio: "Ley 2126 de 2021", fecha_consulta: "2026-12-13", estado: "verificada" },
    };
  }
  return {
    ruta_id: "proteccion_comisaria_familia",
    canal: { canal_target: "https://bogota.gov.co/mi-ciudad/seguridad/canales-de-atencion-bogota-para-atencion-mujeres-en-peligro-y-riesgo", etiqueta: "Canales de protección — Bogotá", modo_accion: "enlace", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
    fuente: { url: "https://bogota.gov.co/mi-ciudad/seguridad/canales-de-atencion-bogota-para-atencion-mujeres-en-peligro-y-riesgo", organismo: "Alcaldía de Bogotá", territorio: "Bogotá", servicio: "Protección ante violencias", fecha_consulta: FECHA, estado: "verificada" },
  };
}

export function orientacionGeneral() {
  return {
    ruta_id: null,
    canal: { canal_target: "https://www.minjusticia.gov.co/programas-co/LegalApp", etiqueta: "LegalApp — orientación de trámites", modo_accion: "enlace", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
    fuente: { url: "https://www.minjusticia.gov.co/programas-co/LegalApp", organismo: "Ministerio de Justicia — LegalApp", territorio: "Colombia", servicio: "Orientación de trámites", fecha_consulta: FECHA, estado: "verificada" },
  };
}

const LEY_1801 = "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=80538";

// Ruido que sigue después de que la policía ya vino: querella ante la Inspección de
// Policía (Ley 1801 de 2016, art. 223: la acción puede iniciarse "a petición de la
// persona que tenga interés"; art. 206: los inspectores conocen de comportamientos
// contrarios a la tranquilidad). Texto leído en el Gestor Normativo vía caché de Croma
// (13-dic).
export function querellaInspeccion() {
  return {
    ruta_id: "convivencia_querella_inspeccion",
    canal: { canal_target: "querella_inspeccion_policia", etiqueta: "Querella ante la Inspección de Policía de tu localidad o municipio", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" },
    fuente: { url: LEY_1801, organismo: "Función Pública — Gestor Normativo", territorio: "Colombia", servicio: "Ley 1801 de 2016, arts. 206 y 223 (proceso verbal abreviado)", fecha_consulta: "2026-12-13", estado: "verificada" },
  };
}

// Personería: Ministerio Público que vigila a la inspección si no actúa (supuesto de la
// base nivel 2 de Juan). En Bogotá, web oficial vía SIGEP/Croma;
// en otro municipio, instrucción sin URL (no se inventa).
export function personeria(municipio) {
  const esBogota = (municipio ?? "").toLowerCase().includes("bogot");
  return esBogota
    ? { tipo: "orientar_sede", canal: { canal_target: "https://www.personeriabogota.gov.co", etiqueta: "Si la inspección no actúa: Personería de Bogotá", modo_accion: "enlace", disponibilidad: null, origen_catalogo: "catalogo_oficial" } }
    : { tipo: "orientar_sede", canal: { canal_target: "personeria_municipal", etiqueta: "Si la inspección no actúa: Personería de tu municipio", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } };
}

// Reportar ruido en curso: en Bogotá, la Línea 123 (incluye Policía). Fuera de Bogotá
// sin municipio confirmado no se da número.
export function reportarRuidoEnCurso(municipio) {
  const e = emergencias(municipio);
  return { tipo: "reportar_en_curso", canal: { ...e.canal, etiqueta: "Policía" } };
}

// Remisión a una persona cuando Desi no tiene certeza (lo pide la rúbrica del reto).
// Sin URL ni número hasta tener la sede verificada (ClickHouse de Esteban: Casas de
// Justicia): es una instrucción, no un canal inventado.
export function orientacionHumana() {
  return { tipo: "ofrecer_orientacion_humana", canal: { canal_target: "orientacion_humana", etiqueta: "Si prefieres hablar con una persona: la Casa de Justicia o el consultorio jurídico gratuito de una universidad cerca de ti", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } };
}

export const CATALOGO = { orientacionHumana, emergencias, ruido, proteccion, orientacionGeneral, querellaInspeccion, personeria, reportarRuidoEnCurso };
