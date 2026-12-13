// motor-reglas.mjs
// Motor de reglas de referencia (R01–R09) de Desi. NO CONECTADO / referencia mínima.
// Deriva criticidad/urgencia/ruta/accion desde la extracción + catálogo verificado.
// El modelo NO decide esto: aquí una alucinación del modelo no puede fabricar una
// urgencia ni un canal, porque el canal sale SIEMPRE del catálogo.
//
// Regla dura: el filtro de peligro inmediato (R01/P0) se evalúa ANTES que todo lo demás
// y no depende de datos faltantes ni del municipio.

import { CATALOGO, VERSION_REGLAS } from "./catalogo.mjs";
import { camposPuerta } from "./puertas.mjs";
import { normalizar } from "./riesgo.mjs";

export const RAZONES = {
  PELIGRO: "peligro_inmediato_explicito",
  RUIDO: "hecho_en_curso_no_critico",
  VIOLENCIA_A_SALVO: "violencia_familiar_persona_a_salvo",
  SIN_DATO: "falta_dato_decisivo",
  TIMEOUT_SIN_PELIGRO: "timeout_modelo_sin_peligro",
  RUIDO_REITERADO: "ruido_sigue_tras_autoridad_escalar",
  CONCILIAR_PRIMERO: "conciliacion_previa_antes_del_juez",
  YA_CONCILIO: "conciliacion_intentada_sigue_juez",
  ACUERDO_COMUNIDAD: "acuerdo_entre_vecinos",
  PERTURBACION: "le_impiden_entrar_a_su_vivienda",
  NINEZ: "posible_vulneracion_ninez",
  AGRESION_SEXUAL: "agresion_sexual_salud_primero",
  FUERA_DE_LAS_6: "tramite_fuera_de_las_seis_puertas",
  SIN_CERTEZA: "sin_certeza_remitir_persona",
  AMENAZA_VECINO: "amenaza_o_agresion_entre_vecinos",
  RINA_VIA: "confrontacion_en_la_via_entre_no_vecinos",
};

// Amenaza entre vecinos: la puerta y su porqué (también se usa después de un P0).
export const AMENAZA = {
  norma: { clave: "ley-1801-de-2016", articulo: "27" },
  por_que: "amenazar a alguien con hacerle daño va contra la convivencia, y la inspección puede abrir un proceso contra quien lo hizo. Si la amenaza fue seria, también puedes denunciarla en la Fiscalía",
};

// Riña o cruce de insultos en la vía entre personas que NO son vecinas (dos conductores,
// por ejemplo). Misma norma que la amenaza: Ley 1801 de 2016, art. 27, num. 1 («Reñir,
// incitar o incurrir en confrontaciones violentas que puedan derivar en agresiones
// físicas»). El clasificador no tiene un tema para esto: se reconoce por el relato.
export const RINA_VIA = {
  norma: { clave: "ley-1801-de-2016", articulo: "27" },
  por_que: "reñir o provocar una pelea que puede terminar en golpes va contra la convivencia, y la inspección puede citar a la otra persona y ponerle una medida",
};
const EN_LA_VIA = /\b(conductor\w*|taxista\w*|motociclista\w*|camioneta|carro|moto|taxi|bus|buseta|semaforo|trancon|en (?:la|plena) via|en la calle|(?:me|nos|lo|la) cerr\w+|me pito|pitazo\w*)\b/;
const CHOQUE_DE_PALABRAS = /\b(insult\w*|grit\w*|pelea\w*|pelear\w*|rina\w*|discusion\w*|discuti\w*|groser\w*|alegar\w*|alegamos|se bajo|me baje|nos bajamos)\b/;
const ENTRE_CONOCIDOS = /\b(vecin\w*|espos\w*|marido|pareja|novi[oa]|mi ex|ex ?pareja|hij[oa]s?|papa|mama|herman\w*|jef[ea]|companer\w*)\b/;
// Temas donde mandan las reglas de protección y de familia, aunque el relato pase en un carro.
const TEMAS_QUE_MANDAN = new Set(["proteccion_violencia_familiar", "proteccion_violencia_sexual", "proteccion_ninez", "familia_alimentos", "custodia_visitas"]);
/** El relato (ya normalizado) cuenta una pelea o cruce de insultos en la vía entre desconocidos. */
export function esRinaEnVia(textoNormalizado) {
  const t = textoNormalizado ?? "";
  return EN_LA_VIA.test(t) && CHOQUE_DE_PALABRAS.test(t) && !ENTRE_CONOCIDOS.test(t);
}

// Pregunta opcional después de dar la puerta: el municipio solo cambia la SEDE, no la
// puerta. Por eso ya no se pregunta ANTES de orientar (antes R-J4 frenaba 39 de 60).
export const PREGUNTA_SEDE = "¿En qué municipio estás? Así te digo la sede que te queda.";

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
// Quien escribe ve violencia contra otra persona (no es la víctima).
export const TEXTO_TESTIGO = "Si está pasando ahora, no te metas tú en la pelea: llama y cuéntales dónde está pasando.";
export const TESTIGO_POR_QUE = "La Comisaría de Familia atiende la violencia dentro de una familia, y cualquier persona que la vea puede avisar allá.";

export function filtroPeligroInmediato({ peligroExplicito, municipio, testigo = false }, catalogo = CATALOGO) {
  if (!peligroExplicito) return null;
  const canal = catalogo.emergencias(municipio); // contingencia territorial verificada
  return {
    version_reglas: VERSION_REGLAS,
    ruta_id: canal.ruta_id,
    regla_id: "R01",
    criticidad: "alta",
    urgencia: "P0",
    razon_codigo: RAZONES.PELIGRO,
    texto: testigo ? TEXTO_TESTIGO : "Lo primero es tu seguridad. Si estás en peligro ahora, aléjate si puedes y pide ayuda; tú inicias la llamada.",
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

  const texto = normalizar(extraccion?.texto_original ?? "");
  const quiereAcuerdo = extraccion?.intencion === "acuerdo" || /\b(?:acuerdo|arreglar|arreglemos|hablar con (?:el|la) vecin|conciliar|mediar|media)\b/.test(texto);

  // R04 riña en la vía: dos personas que no son vecinas se insultan o van a pelear en la
  // calle (si hubiera peligro ahora, R01 ya respondió arriba). Va antes de las reglas por
  // tema porque el clasificador no tiene uno para esto. Puerta: Inspección de Policía.
  if (!TEMAS_QUE_MANDAN.has(tema) && esRinaEnVia(texto)) {
    return puertaSinCanal("inspeccion_policia", {
      ruta_id: "convivencia_rina_via_inspeccion", regla_id: "R04", criticidad: "media", urgencia: "P3",
      razon_codigo: RAZONES.RINA_VIA,
      texto: "Tranqui, esto tiene salida. Una pelea o un cruce de insultos en la vía es un tema de convivencia: si está pasando ahora, llama a la Policía; después, le toca a la Inspección de Policía.",
    }, extraccion, catalogo, { ...RINA_VIA, secundarias: [alternativa("centro_conciliacion", "Si hubo daños y quieren arreglarlo entre ustedes: un Centro de Conciliación")] });
  }

  // R05 convivencia: la persona quiere un acuerdo con el vecino (no es ruido en curso).
  if (tema === "convivencia_ruido_vecinos" && quiereAcuerdo && extraccion?.temporalidad !== "ahora") {
    return puertaSinCanal("conciliador_equidad", {
      ruta_id: "convivencia_acuerdo_equidad", regla_id: "R05", criticidad: "baja", urgencia: "P3",
      razon_codigo: RAZONES.ACUERDO_COMUNIDAD,
      texto: "Tranqui, esto tiene salida. Si lo que buscas es un acuerdo con tu vecino, un conciliador en equidad les ayuda a hablar y a dejarlo por escrito, sin costo.",
    }, extraccion, catalogo, {
      secundarias: [alternativa("juez_paz", "Si prefieren que alguien de la comunidad decida: un juez de paz"), alternativa("inspeccion_policia", "Si no hay acuerdo y el problema sigue: la Inspección de Policía")],
    });
  }

  // R04 amenaza: un vecino amenazó o agredió y no hay peligro ahora (si lo hubiera, R01
  // ya respondió arriba). Puerta: Inspección de Policía (Ley 1801, art. 27).
  if (extraccion?.amenaza_vecino === "si") {
    const d = puertaSinCanal("inspeccion_policia", {
      ruta_id: "convivencia_amenaza_inspeccion", regla_id: "R04", criticidad: "media", urgencia: "P2",
      razon_codigo: RAZONES.AMENAZA_VECINO,
      texto: "Tranqui, esto tiene salida. Amenazar a alguien con hacerle daño va contra la convivencia: le toca a la Inspección de Policía, que puede abrir un proceso contra tu vecino. Si la amenaza fue seria, también puedes denunciarla en la Fiscalía.",
    }, extraccion, catalogo, AMENAZA);
    return { ...d, acciones_secundarias: [CATALOGO.reportarRuidoEnCurso(municipio), ...d.acciones_secundarias].filter(Boolean) };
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
      ...camposSinNorma("inspeccion_policia", { norma: { clave: "ley-1801-de-2016", articulo: "223" }, por_que: "la policía ya vino y el ruido sigue: la querella abre un proceso de convivencia contra quien lo hace" }),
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
        texto: "Entiendo la molestia. El ruido es un tema de convivencia: si se repite, le toca a la Inspección de Policía.",
        accion: { tipo: "abrir_canal_oficial", canal: c.canal }, fuentes: [c.fuente],
      }),
      ...camposSinNorma("inspeccion_policia"),
      pregunta: OFERTAS.guion,
      acciones_secundarias: enCurso ? [enCurso] : [],
    };
  }


  // R03: violencia familiar sin peligro ahora (P0 ya se resolvió arriba). Antes exigía
  // "a salvo" explícito y, si no, preguntaba el trámite: ahora va a la Comisaría.
  if (tema === "proteccion_violencia_familiar" && extraccion.seguridad_actual !== "en_peligro") {
    const c = CATALOGO.proteccion(municipio);
    return conPuerta(base({
      ruta_id: c.ruta_id, regla_id: "R03", criticidad: "alta", urgencia: "P2",
      razon_codigo: RAZONES.VIOLENCIA_A_SALVO,
      texto: "Lo primero es que estés bien. Para pedir una medida de protección, acude a la Comisaría de Familia. Si vuelves a estar en peligro, llama al 123.",
      accion: { tipo: "contactar_proteccion", canal: c.canal }, fuentes: [c.fuente],
    }), "comisaria_familia", extraccion);
  }

  // R03 niñez: posible vulneración de derechos de un niño, sin emergencia.
  if (tema === "proteccion_ninez") {
    const c = CATALOGO.proteccion(municipio);
    return conPuerta(base({
      ruta_id: "proteccion_ninez_comisaria", regla_id: "R03", criticidad: "alta", urgencia: "P2",
      razon_codigo: RAZONES.NINEZ,
      texto: "Gracias por avisar. Cuéntaselo a la Comisaría de Familia o al ICBF, que protegen a los niños. Si el niño está en peligro ahora, llama al 123.",
      accion: { tipo: "contactar_proteccion", canal: c.canal }, fuentes: [c.fuente],
    }), "comisaria_familia", extraccion, { por_que: "protege a niños, niñas y adolescentes cuando sus derechos están en riesgo dentro de la familia" });
  }

  // R02: agresión sexual sin peligro ahora: salud primero, sin exigir denuncia previa.
  if (tema === "proteccion_violencia_sexual") {
    const c = CATALOGO.proteccion(municipio);
    return {
      ...base({
        ruta_id: "proteccion_violencia_sexual_salud", regla_id: "R02", criticidad: "alta", urgencia: "P1",
        razon_codigo: RAZONES.AGRESION_SEXUAL,
        texto: "Lamento mucho lo que pasó. Lo primero es tu salud: puedes ir a urgencias aunque no hayas denunciado. Aquí tienes los canales oficiales de atención.",
        accion: { tipo: "contactar_proteccion", canal: c.canal }, fuentes: [c.fuente],
      }),
      acciones_secundarias: [CATALOGO.orientacionHumana()],
    };
  }

  // Le cambiaron la chapa o no lo dejan entrar a su vivienda: perturbación, Inspección.
  if (tema === "civil_arriendo_deuda" && /\b(?:cambio|cambiaron) (?:la )?(?:chapa|guarda|cerradura)\b|\bno me deja(?:n)? entrar\b/.test(texto) && !/\bpuedo cambiar\b/.test(texto)) {
    return puertaSinCanal("inspeccion_policia", {
      ruta_id: "vivienda_perturbacion_inspeccion", regla_id: "R04", criticidad: "media", urgencia: "P2",
      razon_codigo: RAZONES.PERTURBACION,
      texto: "Tranqui, esto tiene salida. Que no te dejen entrar a donde vives lo atiende la Inspección de Policía: puede ordenar que se respete tu tenencia mientras se resuelve el conflicto.",
    }, extraccion, catalogo, { por_que: "protege a quien tiene la vivienda frente a quien le impide entrar por su cuenta" });
  }

  // R05: civil (arriendo, deudas, contratos) y familia (cuota, custodia, visitas).
  // Conciliación previa: antes del juez hay que intentar conciliar (Ley 2220, arts. 68-69).
  const esFamilia = tema === "familia_alimentos" || tema === "custodia_visitas";
  if (esFamilia || tema === "civil_arriendo_deuda") {
    const art = esFamilia ? "69" : "68";
    const juez = esFamilia ? "un juez de familia" : "un juez civil";
    // Restitución: el arrendatario no paga y el dueño quiere recuperar el inmueble → juez civil
    // (proceso de restitución, Ley 1564 art. 384). Tabla de calibración, reglas A1/A1b.
    if (!esFamilia && /\b(inquilin\w*|arrendatari\w*)\b.*\b(no (me )?paga\w*|dejo de pagar|sin pagar|no ha pagado)|\b(recuperar|me entregue|que me devuelva)\b.{0,20}\b(apartamento|apto|inmueble|local|casa|bodega)\b/.test(texto)) {
      return puertaSinCanal("juez", {
        ruta_id: "civil_restitucion", regla_id: "R05", criticidad: "media", urgencia: "P3",
        razon_codigo: RAZONES.YA_CONCILIO,
        texto: "Tranqui, esto tiene salida. Para recuperar el inmueble cuando el arrendatario no paga, el camino es un proceso de restitución ante un juez civil. No cambies la chapa ni saques sus cosas por tu cuenta. Un consultorio jurídico gratuito te puede ayudar con la demanda.",
      }, extraccion, catalogo, { norma: { clave: "ley-1564-de-2012", articulo: "384" }, por_que: "recuperar un inmueble arrendado por falta de pago se decide en un proceso de restitución" });
    }
    if (extraccion?.conciliacion_previa === "si") {
      return puertaSinCanal("juez", {
        ruta_id: esFamilia ? "familia_juez" : "civil_juez", regla_id: "R05", criticidad: "media", urgencia: "P3",
        razon_codigo: RAZONES.YA_CONCILIO,
        texto: `Tranqui, esto tiene salida. Como ya intentaron conciliar o ya hay un acuerdo firmado, el siguiente paso es ${juez}. Un consultorio jurídico gratuito te puede ayudar a preparar la demanda.`,
      }, extraccion, catalogo, { por_que: `ya pasaron por la conciliación y ahora decide ${juez}` });
    }
    return puertaSinCanal("centro_conciliacion", {
      ruta_id: esFamilia ? "familia_conciliacion" : "civil_conciliacion", regla_id: "R05", criticidad: "baja", urgencia: "P3",
      razon_codigo: RAZONES.CONCILIAR_PRIMERO,
      texto: `Tranqui, esto tiene salida. El primer paso es conciliar en un Centro de Conciliación: ahí buscan un acuerdo con ayuda de un conciliador. Si no hay acuerdo, sigue ${juez}, y ya llevas cumplido el paso previo que te pide.`,
    }, extraccion, catalogo, {
      norma: { clave: "ley-2220-de-2022", articulo: art },
      secundarias: [alternativa("conciliador_equidad", "Otra opción, gratis: un conciliador en equidad de tu comunidad")],
    });
  }

  // R06/R07: denuncias, salud, servicios, peticiones: no son de estas 6 puertas. Se dice
  // a dónde ir en palabras; sin enlaces genéricos.
  const FUERA = {
    denuncias_hurto_estafa: ["R06", "Lo que cuentas puede ser un delito: la denuncia se pone ante la Fiscalía, en una sede o por su canal en línea. No necesitas abogado para denunciar."],
    salud_eps: ["R07", "Esto se reclama primero ante tu EPS, por escrito, y pide número de radicado. Si no te responde o te lo niega, puedes quejarte ante la Superintendencia de Salud."],
    servicios_consumo: ["R07", "Esto se reclama primero ante la empresa, por escrito. Si no te resuelve: la Superintendencia de Servicios Públicos (agua, luz, gas) o la Superintendencia de Industria y Comercio (compras y garantías)."],
    peticiones: ["R07", "Puedes presentar un derecho de petición ante la entidad, por escrito o por su canal en línea; la entidad está obligada a responderte."],
    seguimiento_tramite: ["R08", "Para saber cómo va, consulta con tu número de radicado en la entidad donde lo pusiste (Fiscalía, juzgado o la entidad del trámite)."],
  };
  if (FUERA[tema]) {
    const [regla, texto] = FUERA[tema];
    const c = CATALOGO.orientacionGeneral();
    return {
      ...base({
        ruta_id: null, regla_id: regla, criticidad: "baja", urgencia: "P3", razon_codigo: RAZONES.FUERA_DE_LAS_6,
        texto, accion: { tipo: "abrir_canal_oficial", canal: c.canal }, fuentes: [c.fuente],
      }),
      estado_verificacion: "condicionada",
      acciones_secundarias: [CATALOGO.orientacionHumana()],
    };
  }

  // Tema dudoso pero la persona dice con certeza que quiere conciliar o llegar a un
  // acuerdo: esa es justamente la puerta del Centro de Conciliación.
  if (tema === "desconocido" && extraccion?.intencion === "acuerdo") {
    return puertaSinCanal("centro_conciliacion", {
      ruta_id: "acuerdo_conciliacion", regla_id: "R05", criticidad: "baja", urgencia: "P3",
      razon_codigo: RAZONES.CONCILIAR_PRIMERO,
      texto: "Tranqui, esto tiene salida. Si lo que buscas es un acuerdo, el lugar es un Centro de Conciliación: un conciliador les ayuda a llegar a un arreglo y dejarlo por escrito.",
    }, extraccion, catalogo, { secundarias: [alternativa("conciliador_equidad", "Otra opción, gratis: un conciliador en equidad de tu comunidad")] });
  }

  // Capa de palabras clave (determinista) cuando el clasificador duda del tema: solo
  // señales inequívocas del relato, amarradas a su norma. Si nada aplica, R09.
  if (tema === "desconocido" || tema === "otros" || !tema) {
    if (/\b(anden|andenes|espacio publico|invad\w* (?:el|la|los) (?:anden|calle|via|parque|anden\w*))\b/.test(texto)) {
      return puertaSinCanal("inspeccion_policia", {
        ruta_id: "espacio_publico_inspeccion", regla_id: "R04", criticidad: "baja", urgencia: "P3",
        razon_codigo: RAZONES.PERTURBACION,
        texto: "Tranqui, esto tiene salida. Ocupar el andén o el espacio público es un tema de convivencia: le toca a la Inspección de Policía.",
      }, extraccion, catalogo, { norma: { clave: "ley-1801-de-2016", articulo: "140" }, por_que: "protege el espacio público, como los andenes" });
    }
    if (/\b(separar\w*|divorci\w*|union libre|union marital)\b/.test(texto)) {
      return puertaSinCanal("centro_conciliacion", {
        ruta_id: "familia_conciliacion", regla_id: "R05", criticidad: "baja", urgencia: "P3",
        razon_codigo: RAZONES.CONCILIAR_PRIMERO,
        texto: "Tranqui, esto tiene salida. Para separarse de mutuo acuerdo y dejar por escrito lo de los hijos y los bienes, el primer paso es un Centro de Conciliación. Si no hay acuerdo, sigue un juez de familia.",
      }, extraccion, catalogo, { norma: { clave: "ley-2220-de-2022", articulo: "69" } });
    }
    if (/\bconcili(ar|acion|ador|emos)\b/.test(texto)) {
      return puertaSinCanal("centro_conciliacion", {
        ruta_id: "acuerdo_conciliacion", regla_id: "R05", criticidad: "baja", urgencia: "P3",
        razon_codigo: RAZONES.CONCILIAR_PRIMERO,
        texto: "Tranqui, esto tiene salida. La conciliación se hace en un Centro de Conciliación: un conciliador les ayuda a llegar a un acuerdo y dejarlo por escrito.",
      }, extraccion, catalogo, { norma: { clave: "ley-2220-de-2022", articulo: null }, secundarias: [alternativa("conciliador_equidad", "Otra opción, gratis: un conciliador en equidad de tu comunidad")] });
    }
  }

  // R09: falta dato decisivo o fuera de alcance → una sola pregunta, y salida a una persona.
  return preguntar((extraccion?.faltantes_decisivos ?? []).filter((f) => f !== "municipio")[0] ?? "tipo_tramite", catalogo);
}

// ---------- Puertas del reto ----------

function alternativa(puerta, etiqueta) {
  return { tipo: "orientar_sede", canal: { canal_target: puerta, etiqueta, modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } };
}

/** Agrega puerta, por qué, base legal y qué llevar; y la pregunta de sede si falta municipio. */
function conPuerta(decision, puerta, extraccion, opts = {}) {
  const { _fuente_norma, ...campos } = camposPuerta(puerta, opts);
  const d = { ...decision, ...campos, fuentes: [...(decision.fuentes ?? []), _fuente_norma] };
  if (!d.pregunta && !extraccion?.municipio_explicito) d.pregunta = PREGUNTA_SEDE;
  return d;
}

/** Puerta sin sede verificada todavía: instrucción + orientación oficial como enlace. */
function puertaSinCanal(puerta, { ruta_id, regla_id, criticidad, urgencia, razon_codigo, texto }, extraccion, catalogo, opts = {}) {
  const CATALOGO = catalogo;
  const g = CATALOGO.orientacionGeneral();
  const d = {
    version_reglas: VERSION_REGLAS, ruta_id, regla_id, criticidad, urgencia, razon_codigo, texto, pregunta: null,
    accion_primaria: { tipo: "orientar_sede", canal: { canal_target: puerta, etiqueta: null, modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } },
    acciones_secundarias: [...(opts.secundarias ?? []), { tipo: "abrir_canal_oficial", canal: g.canal }],
    estado_verificacion: "condicionada", fuentes: [], atributos_servicio: {}, aviso_riesgo_primero: false,
  };
  return conPuerta(d, puerta, extraccion, opts);
}

function camposSinNorma(puerta, opts) {
  const { _fuente_norma, ...campos } = camposPuerta(puerta, opts);
  return campos;
}

function preguntar(falta, catalogo = CATALOGO) {
  const c = catalogo.orientacionGeneral();
  const sinCerteza = falta === "tipo_tramite";
  return {
    version_reglas: VERSION_REGLAS, ruta_id: null, regla_id: "R09",
    criticidad: "baja", urgencia: "PX", razon_codigo: sinCerteza ? RAZONES.SIN_CERTEZA : RAZONES.SIN_DATO,
    texto: sinCerteza
      ? "No tengo certeza de a quién le toca y prefiero no adivinar. Cuéntame un poco más o, si prefieres, habla con una persona."
      : "Para darte la puerta correcta necesito un dato más. Mientras tanto, te dejo un canal oficial de orientación.",
    pregunta: preguntaPorFaltante(falta),
    accion_primaria: { tipo: "pedir_dato", canal: { canal_target: falta, etiqueta: "Dato faltante decisivo", modo_accion: "instruccion", disponibilidad: null, origen_catalogo: "catalogo_oficial" } },
    acciones_secundarias: [{ tipo: "abrir_canal_oficial", canal: c.canal }, ...(catalogo.orientacionHumana ? [catalogo.orientacionHumana()] : [])],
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
