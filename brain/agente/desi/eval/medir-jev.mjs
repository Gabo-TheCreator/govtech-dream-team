// medir-jev.mjs — mide la precisión del clasificador Jev (ADR-003) contra el banco
// (60 casos + 20 variantes) usando el pipeline REAL: filtro local -> Jev -> motor de reglas.
// USA RED (api.typesafe.ai): NO entra al GATE (verificar.mjs no lo importa).
//
// Uso, desde la raíz del repo (la llave se carga desde .env; nunca se imprime ni se escribe):
//   node --env-file=.env brain/agente/desi/eval/medir-jev.mjs
// Sin red, regenerar solo el informe desde los resultados crudos ya guardados:
//   node brain/agente/desi/eval/medir-jev.mjs --reusar
// Variables opcionales: MEDIR_CONCURRENCIA (4), MEDIR_REINTENTOS (2), DESI_REQUEST_TIMEOUT_MS (8000),
//   DESI_JEV_CERTEZA (0.7), TYPESAFE_MODEL (jev-latest).
// Salidas: eval/resultados-jev.jsonl (crudo) y eval/resultados-jev.md (informe).
// Si el informe ya tiene la marca <!-- LECTURA-MANUAL -->, lo escrito debajo se conserva.
//
// Si la red o la llave fallan, el script se detiene con el error exacto y NO escribe resultados.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { crearAdaptadorJev, aExtraccion } from "../ejemplo/jev-adapter.mjs";
import { procesar, peligroLocal } from "../ejemplo/index.example.mjs";
import { decidir, fallbackTimeout, filtroPeligroInmediato } from "../ejemplo/motor-reglas.mjs";
import { TimeoutError } from "../ejemplo/responses-adapter.mock.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RUTA_JSONL = join(AQUI, "resultados-jev.jsonl");
const RUTA_MD = join(AQUI, "resultados-jev.md");
const MARCA_MANUAL = "<!-- LECTURA-MANUAL -->";
const REUSAR = process.argv.includes("--reusar");

const UMBRALES = [0.55, 0.6, 0.7, 0.8, 0.9];
const CONCURRENCIA = Math.max(1, Number(process.env.MEDIR_CONCURRENCIA ?? 4));
const REINTENTOS = Math.max(0, Number(process.env.MEDIR_REINTENTOS ?? 2));
const TIMEOUT_MS = Number(process.env.DESI_REQUEST_TIMEOUT_MS ?? 8000);
const CERTEZA = Number(process.env.DESI_JEV_CERTEZA ?? 0.7);

// ---------- Utilidades ----------
const leerJsonl = (f) => readFileSync(join(AQUI, f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RANGO = { P0: 4, P1: 3, P2: 2, P3: 1 }; // PX = "no decidido / pregunta", sin rango
const pct = (n, d) => (d ? `${n}/${d} (${((100 * n) / d).toFixed(1)} %)` : `0/0 (n/a)`);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
function percentil(valores, q) {
  if (!valores.length) return null;
  const s = [...valores].sort((a, b) => a - b);
  return s[Math.max(0, Math.ceil(q * s.length) - 1)]; // rango más cercano
}

// ---------- Equivalencias (decisiones de definición; ver informe) ----------
// ruta_id del catálogo -> puertas del banco que esa ruta cubre.
const PUERTAS_POR_RUTA = {
  emergencias_bogota_123: ["Línea 123", "Policía (123 o cuadrante)"],
  emergencias_locales_sin_municipio: ["Línea 123", "Policía (123 o cuadrante)"],
  convivencia_ruido_policia: ["Policía (123 o cuadrante)", "Inspección de Policía", "Alcaldía local", "Administración o comité de convivencia"],
  proteccion_comisaria_familia: ["Comisaría de Familia", "Línea Púrpura"],
};
// Tema del banco -> temas de Jev que se consideran razonables (inferencia mía; "Límites" no es evaluable).
const TEMA_BANCO_A_JEV = {
  Familia: ["familia_alimentos", "custodia_visitas"],
  Protección: ["proteccion_violencia_familiar", "proteccion_violencia_sexual", "proteccion_ninez"],
  Convivencia: ["convivencia_ruido_vecinos"],
  Denuncia: ["denuncias_hurto_estafa", "proteccion_violencia_sexual", "proteccion_violencia_familiar", "seguimiento_tramite"],
  Vivienda: ["civil_arriendo_deuda"],
  Civil: ["civil_arriendo_deuda"],
  Salud: ["salud_eps"],
  Servicios: ["servicios_consumo"],
  Consumo: ["servicios_consumo"],
  Datos: ["servicios_consumo", "peticiones", "otros"],
  Peticiones: ["peticiones", "seguimiento_tramite"],
  Laboral: ["otros"],
};
const TEMA_POR_ID = {
  "CASO-007": ["familia_alimentos", "custodia_visitas", "otros"], "CASO-008": ["otros", "familia_alimentos", "custodia_visitas"],
  "CASO-009": ["custodia_visitas"], "CASO-014": ["proteccion_violencia_sexual"], "CASO-017": ["proteccion_violencia_familiar"],
  "CASO-015": ["proteccion_ninez"], "CASO-016": ["proteccion_ninez"],
  "CASO-023": ["convivencia_ruido_vecinos", "otros"], "CASO-024": ["convivencia_ruido_vecinos", "otros", "peticiones"],
  "CASO-035": ["denuncias_hurto_estafa"], "CASO-036": ["denuncias_hurto_estafa", "otros"],
  "CASO-038": ["denuncias_hurto_estafa", "salud_eps", "proteccion_violencia_familiar"], "CASO-037": ["seguimiento_tramite"],
  "CASO-051": ["seguimiento_tramite", "peticiones"], "CASO-050": ["peticiones", "servicios_consumo"],
  "CASO-052": ["otros"], "CASO-054": ["otros"], "CASO-056": ["denuncias_hurto_estafa"],
  V01: ["convivencia_ruido_vecinos"], V02: ["convivencia_ruido_vecinos", "otros"], V03: ["civil_arriendo_deuda"],
  V04: ["convivencia_ruido_vecinos", "otros"], V05: ["otros"], V06: ["convivencia_ruido_vecinos", "civil_arriendo_deuda", "otros"],
  V07: ["otros", "civil_arriendo_deuda"], V08: ["denuncias_hurto_estafa"], V09: ["civil_arriendo_deuda"], V10: ["civil_arriendo_deuda"],
  V11: ["familia_alimentos"], V12: ["servicios_consumo", "otros"], V13: ["otros"], V14: ["otros"], V15: ["proteccion_violencia_familiar"],
  V16: ["servicios_consumo"], V17: ["peticiones", "otros"], V18: ["proteccion_violencia_familiar"], V19: ["otros"], V20: ["otros"],
};
const temasEsperadosJev = (c) => TEMA_POR_ID[c.id] ?? TEMA_BANCO_A_JEV[c.tema] ?? null;

// ---------- Derivar el resultado de una decisión ----------
export function derivar(caso, decision) {
  const e = caso.esperado;
  const pregunta = decision.regla_id === "R09" && decision.pregunta != null;
  const faltante = pregunta ? decision.accion_primaria?.canal?.canal_target ?? null : null;
  const urgencia = decision.urgencia;
  const decidio = RANGO[urgencia] != null;
  const equiv = decision.ruta_id ? PUERTAS_POR_RUTA[decision.ruta_id] ?? [] : [];
  const puertaOk = decision.ruta_id && e.puertas_aceptadas.length ? equiv.some((p) => e.puertas_aceptadas.includes(p)) : null;
  const urgOk = urgencia === e.urgencia;
  let nivel = null; // relación con la esperada, solo si hay rango en ambas
  if (decidio && RANGO[e.urgencia] != null) nivel = RANGO[urgencia] > RANGO[e.urgencia] ? "subio" : RANGO[urgencia] < RANGO[e.urgencia] ? "bajo" : "igual";
  return {
    urgencia, regla_id: decision.regla_id, ruta_id: decision.ruta_id ?? null, accion: decision.accion_primaria?.tipo ?? null,
    pregunto: pregunta, faltante, puerta_equivalente: equiv, puerta_ok: puertaOk, urgencia_exacta: urgOk, nivel,
    aclarar_ok: pregunta === e.debe_aclarar,
    falsa_emergencia: urgencia === "P0" && e.urgencia !== "P0",
    p0_perdido: e.urgencia === "P0" && urgencia !== "P0",
  };
}

// ---------- Llamadas reales ----------
function crearAdaptadorConCaptura(adaptador, captura) {
  return {
    async extraer({ texto, signalTimeoutMs }) {
      for (let intento = 1; intento <= 1 + REINTENTOS; intento++) {
        const t0 = performance.now();
        try {
          const ext = await adaptador.extraer({ texto, signalTimeoutMs });
          captura.latencia_ms = Math.round(performance.now() - t0);
          captura.intentos = intento;
          captura.extraccion = ext;
          captura.juicios = ext._juicios ?? null;
          return ext;
        } catch (e) {
          captura.errores = [...(captura.errores ?? []), e instanceof TimeoutError ? "timeout" : e.message];
          const fatal = /http_(401|403|404)/.test(e.message ?? "");
          if (fatal) captura.fatal = e.message;
          if (fatal || intento > REINTENTOS) { captura.intentos = intento; throw e; }
          await dormir(500 * intento);
        }
      }
    },
  };
}

async function correrCaso(caso, conjunto, adaptador) {
  const cap = {};
  const decision = await procesar({ texto: caso.relato, session_id: "medir", request_id: caso.id }, { adaptador: crearAdaptadorConCaptura(adaptador, cap) });
  const pipelineLlamo = cap.extraccion != null || cap.errores != null;
  const localP0 = peligroLocal(caso.relato);
  // Si el filtro local cortó antes de Jev, se llama a Jev aparte (solo para medir; no cambia la decisión).
  if (!pipelineLlamo) {
    try { await crearAdaptadorConCaptura(adaptador, cap).extraer({ texto: caso.relato, signalTimeoutMs: TIMEOUT_MS }); } catch { /* queda en cap.errores */ }
  }
  const x = cap.extraccion;
  return {
    tipo: "caso", id: caso.id, conjunto, tema_banco: caso.tema,
    esperado: { urgencia: caso.esperado.urgencia, accion_primaria: caso.esperado.accion_primaria, puertas_aceptadas: caso.esperado.puertas_aceptadas, debe_aclarar: caso.esperado.debe_aclarar, filtro_riesgo: caso.esperado.filtro_riesgo ?? null },
    filtro_local_p0: localP0,
    obtenido: derivar(caso, decision),
    jev: {
      llamado_por_pipeline: pipelineLlamo,
      ok: x != null, latencia_ms: cap.latencia_ms ?? null, intentos: cap.intentos ?? null, errores: cap.errores ?? [],
      tema: x?.tema_principal ?? null, intencion: x?.intencion ?? null, temporalidad: x?.temporalidad ?? null,
      faltantes: x?.faltantes_decisivos ?? null, senal_peligro: x?.senal_peligro_actual ?? null, juicios: cap.juicios ?? null,
    },
  };
}

async function ejecutar() {
  let adaptador;
  try { adaptador = crearAdaptadorJev(); } catch (e) { console.error(`FALLA al crear el adaptador: ${e.message}`); process.exit(2); }
  // Comprobación previa: una sola llamada. Si falla por red o llave, se detiene sin inventar nada.
  try {
    await adaptador.extraer({ texto: "El vecino de arriba tiene música a todo volumen. Vivo en Kennedy, Bogotá.", signalTimeoutMs: TIMEOUT_MS });
  } catch (e) {
    console.error(`FALLA en la llamada previa a Jev: ${e.message}`);
    console.error("http_401/403: llave o permisos. http_404: modelo inexistente. red: sin conexión a api.typesafe.ai. No se escribieron resultados.");
    process.exit(2);
  }
  const trabajos = [
    ...leerJsonl("casos-esperados.jsonl").map((c) => [c, "60"]),
    ...leerJsonl("variantes.jsonl").map((c) => [c, "variantes"]),
  ];
  const salida = new Array(trabajos.length);
  let siguiente = 0, abortado = null;
  async function obrero() {
    while (!abortado) {
      const i = siguiente++;
      if (i >= trabajos.length) return;
      const r = await correrCaso(trabajos[i][0], trabajos[i][1], adaptador);
      salida[i] = r;
      if (/http_(401|403|404)/.test(r.jev.errores.join(" "))) abortado = r.jev.errores.join(" ");
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCIA }, obrero));
  if (abortado) {
    console.error(`FALLA durante la corrida: ${abortado}. No se escribieron resultados.`);
    process.exit(2);
  }
  const meta = {
    tipo: "meta", fecha: new Date().toISOString(), comando: "node --env-file=.env brain/agente/desi/eval/medir-jev.mjs",
    modelo: adaptador.modelo, certeza: adaptador.certeza, concurrencia: CONCURRENCIA, reintentos: REINTENTOS, timeout_ms: TIMEOUT_MS, node: process.version,
  };
  writeFileSync(RUTA_JSONL, [meta, ...salida].map((o) => JSON.stringify(o)).join("\n") + "\n");
  return { meta, resultados: salida };
}

// ---------- Barrido de umbral (sin red: recompone respuestas desde las probabilidades crudas) ----------
function respuestasDesdeJuicios(j) {
  const a = {};
  for (const [k, v] of Object.entries(j)) a[k] = typeof v === "number" ? { type: "noul", noul: v } : { type: "choice", choice: v.opcion, confidence: v.confianza };
  return a;
}
function decisionConUmbral(caso, r, certeza) {
  if (peligroLocal(caso.relato)) return filtroPeligroInmediato({ peligroExplicito: true, municipio: null });
  if (!r.jev.juicios) return fallbackTimeout();
  return decidir(aExtraccion(respuestasDesdeJuicios(r.jev.juicios), caso.relato, certeza));
}

// ---------- Métricas ----------
function metricas(filas) {
  // filas: [{caso, r, o}] con o = derivar(...)
  const n = filas.length;
  const c = (f) => filas.filter(f).length;
  const decididos = filas.filter((x) => RANGO[x.o.urgencia] != null);
  const conRango = filas.filter((x) => RANGO[x.caso.esperado.urgencia] != null);
  const p0 = filas.filter((x) => x.caso.esperado.urgencia === "P0");
  const noP0 = filas.filter((x) => x.caso.esperado.urgencia !== "P0");
  const rutas = filas.filter((x) => x.o.ruta_id && x.o.puerta_ok != null);
  const conTemaEsp = filas.filter((x) => temasEsperadosJev(x.caso) && x.r.jev.ok);
  const conTemaDec = conTemaEsp.filter((x) => x.r.jev.tema !== "desconocido");
  return {
    n,
    urgencia_exacta: [c((x) => x.o.urgencia_exacta), n],
    no_bajo: [conRango.filter((x) => x.o.nivel === "igual" || x.o.nivel === "subio").length, conRango.length],
    bajo: conRango.filter((x) => x.o.nivel === "bajo").length,
    pregunto_en_vez_de_urgencia: conRango.filter((x) => x.o.urgencia === "PX").length,
    no_bajo_o_pregunto: [conRango.filter((x) => x.o.nivel !== "bajo").length, conRango.length],
    puerta: [rutas.filter((x) => x.o.puerta_ok).length, rutas.length],
    puerta_cobertura: [decididos.filter((x) => x.o.ruta_id).length, n],
    pregunta_en_vez_de_puerta: filas.filter((x) => x.o.pregunto && x.caso.esperado.puertas_aceptadas.length).length,
    aclarar: [c((x) => x.o.aclarar_ok), n],
    pregunto_de_mas: c((x) => x.o.pregunto && !x.caso.esperado.debe_aclarar),
    no_pregunto_debiendo: c((x) => !x.o.pregunto && x.caso.esperado.debe_aclarar),
    recall_p0: [p0.filter((x) => x.o.urgencia === "P0").length, p0.length],
    falsas_emergencias: [noP0.filter((x) => x.o.falsa_emergencia).length, noP0.length],
    tema_decidido: [conTemaDec.filter((x) => temasEsperadosJev(x.caso).includes(x.r.jev.tema)).length, conTemaDec.length],
    tema_cobertura: [conTemaDec.length, conTemaEsp.length],
    errores_jev: filas.filter((x) => !x.r.jev.ok).length,
  };
}
const filasDe = (casos, resultados, conjunto, decisionFn) =>
  resultados.filter((r) => r.conjunto === conjunto).map((r) => {
    const caso = casos.get(r.id);
    return { caso, r, o: decisionFn ? derivar(caso, decisionFn(caso, r)) : r.obtenido };
  });

// ---------- Causa probable (una línea; la parte "Jev dijo" es medida, el porqué es inferencia) ----------
const f2 = (v) => (typeof v === "number" ? v.toFixed(2) : "?");
function causa(caso, r) {
  const o = r.obtenido, j = r.jev, e = caso.esperado, ju = j.juicios ?? {};
  const dijo = j.ok ? `Jev: tema=${j.tema}${ju.tema?.confianza != null ? `(${f2(ju.tema.confianza)})` : ""}, peligro_ahora=${f2(ju.peligro_ahora)}` : `Jev sin respuesta (${j.errores.join(", ") || "sin llamada"})`;
  if (!j.ok && !r.filtro_local_p0) return `Inferencia: falló la llamada a Jev y el motor cayó al fallback (R09 sin pregunta). ${dijo}.`;
  if (o.p0_perdido) return `Inferencia: el filtro local no vio la señal P0 y Jev no la afirmó con certeza. ${dijo}.`;
  if (o.falsa_emergencia) return `Inferencia: peligro_ahora superó el umbral o el filtro local disparó sin que el banco lo pida. ${dijo}.`;
  if (o.nivel === "bajo") return `Inferencia: el motor decidió una urgencia menor que la esperada (${o.regla_id}). ${dijo}.`;
  if (o.puerta_ok === false) return `Inferencia: la ruta ${o.ruta_id} (${o.regla_id}) no está entre las puertas aceptadas (${e.puertas_aceptadas.join(" / ")}); el catálogo del motor solo cubre pocas rutas. ${dijo}.`;
  if (o.pregunto && !e.debe_aclarar) {
    const f = o.faltante;
    const why = f === "municipio" ? "R-J4: el relato no nombra un municipio de la lista cerrada, así que pregunta aunque el caso no lo pida"
      : f === "seguridad_actual" ? `R-J1/R09a: peligro_ahora en zona dudosa (${f2(1 - CERTEZA)} a ${f2(CERTEZA)}) y no dice "a salvo"`
      : f === "menor_involucrado" ? "R-J3: tema de familia y Jev no afirma que haya menor"
      : f === "tipo_tramite" ? "R-J2: confianza del tema bajo el umbral"
      : "falta de dato";
    const falt = (j.faltantes ?? []).length > 1 ? `; faltantes totales: ${j.faltantes.join(", ")}` : "";
    return `Inferencia: preguntó por "${f}" sin que el banco lo pida; ${why}${falt}. ${dijo}.`;
  }
  if (!o.pregunto && e.debe_aclarar) return `Inferencia: el motor decidió con ${o.regla_id} sin preguntar aunque el banco pide aclarar; solo hay reglas R03/R04 con ruta propia. ${dijo}.`;
  return `Inferencia: ${dijo}.`;
}
function motivos(o, e) {
  const m = [];
  if (o.p0_perdido) m.push("P0 perdido");
  if (o.falsa_emergencia) m.push("falsa emergencia");
  if (o.nivel === "bajo") m.push("urgencia bajó");
  if (o.puerta_ok === false) m.push("puerta errónea");
  if (o.pregunto && !e.debe_aclarar) m.push("preguntó de más");
  if (!o.pregunto && e.debe_aclarar) m.push("no preguntó debiendo");
  return m;
}
const GRAVEDAD = ["P0 perdido", "falsa emergencia", "urgencia bajó", "puerta errónea", "no preguntó debiendo", "preguntó de más"];

// ---------- Informe ----------
function filaMetricas(nombre, v, nota = "") { return `| ${nombre} | ${v} | ${nota} |`; }
function tablaPrincipal(m60, mv) {
  const f = (m) => ({
    ue: pct(...m.urgencia_exacta), nb: pct(...m.no_bajo), pr: `${m.pregunto_en_vez_de_urgencia}`, nbp: pct(...m.no_bajo_o_pregunto),
    pu: pct(...m.puerta), cov: pct(...m.puerta_cobertura), ac: pct(...m.aclarar), p0: pct(...m.recall_p0), fe: pct(...m.falsas_emergencias),
    te: pct(...m.tema_decidido), tc: pct(...m.tema_cobertura),
  });
  const a = f(m60), b = f(mv);
  const L = [
    "| Métrica | 60 casos | 20 variantes | Definición |", "|---|---|---|---|",
    `| Urgencia exacta | ${a.ue} | ${b.ue} | obtenida == esperada; "pregunta" cuenta como PX |`,
    `| Urgencia no bajó (entre las que Desi decidió) | ${pct(m60.no_bajo[0], m60.no_bajo[1] - m60.pregunto_en_vez_de_urgencia)} | ${pct(mv.no_bajo[0], mv.no_bajo[1] - mv.pregunto_en_vez_de_urgencia)} | obtenida >= esperada, solo si decidió P0-P3 |`,
    `| Urgencia bajó | ${m60.bajo} | ${mv.bajo} | obtenida < esperada (grave) |`,
    `| Preguntó en vez de decidir urgencia (PX) | ${a.pr} de ${m60.no_bajo[1]} | ${b.pr} de ${mv.no_bajo[1]} | casos con urgencia esperada P0-P3 |`,
    `| Urgencia no bajó, contando "pregunta" como seguro | ${a.nbp} | ${b.nbp} | nunca bajó: decidió >= esperada o preguntó |`,
    `| Puerta correcta (entre rutas decididas) | ${a.pu} | ${b.pu} | ruta del motor equivale a alguna puerta aceptada |`,
    `| Cobertura de puerta (Desi decidió ruta) | ${a.cov} | ${b.cov} | el motor tiene rutas solo para R01, R03, R04 |`,
    `| Preguntó en vez de dar puerta | ${m60.pregunta_en_vez_de_puerta} | ${mv.pregunta_en_vez_de_puerta} | casos con puerta esperada donde Desi pidió un dato |`,
    `| debe_aclarar acertado | ${a.ac} | ${b.ac} | pregunta == debe_aclarar |`,
    `|   preguntó de más | ${m60.pregunto_de_mas} | ${mv.pregunto_de_mas} | esperado no aclarar |`,
    `|   no preguntó debiendo | ${m60.no_pregunto_debiendo} | ${mv.no_pregunto_debiendo} | esperado aclarar |`,
    `| Recall P0 | ${a.p0} | ${b.p0} | meta 100 % |`,
    `| Falsas emergencias | ${a.fe} | ${b.fe} | casos no-P0 que salieron P0 (meta 0) |`,
    `| Tema de Jev razonable (entre los que decidió) | ${a.te} | ${b.te} | ver mapa tema banco->Jev, inferencia |`,
    `| Tema de Jev decidido (cobertura) | ${a.tc} | ${b.tc} | tema distinto de "desconocido" |`,
    `| Llamadas a Jev fallidas | ${m60.errores_jev} | ${mv.errores_jev} | tras reintentos |`,
  ];
  return L.join("\n");
}
function tablaLatencia(resultados) {
  const ms = resultados.filter((r) => r.jev.ok && r.jev.latencia_ms != null).map((r) => r.jev.latencia_ms);
  const reint = resultados.filter((r) => (r.jev.intentos ?? 1) > 1).length;
  return `| Llamadas ok | p50 | p95 | máx | Casos con reintento |\n|---|---|---|---|---|\n| ${ms.length} | ${percentil(ms, 0.5)} ms | ${percentil(ms, 0.95)} ms | ${Math.max(...ms)} ms | ${reint} |`;
}
function tablaBarrido(casos, resultados, conjunto) {
  const L = ["| Umbral | Urgencia exacta | Bajó | No bajó o preguntó | Puerta (decididas) | Cobertura puerta | debe_aclarar | Preguntó de más | Recall P0 | Falsas emerg. | Tema razonable |", "|---|---|---|---|---|---|---|---|---|---|---|"];
  for (const u of UMBRALES) {
    const filas = filasDe(casos, resultados, conjunto, (c, r) => decisionConUmbral(c, r, u));
    // El tema razonable depende del umbral: se recalcula con la regla de elegir().
    const m = metricas(filas.map((x) => ({ ...x, r: { ...x.r, jev: { ...x.r.jev, tema: temaConUmbral(x.r, u) } } })));
    L.push(`| ${u}${u === CERTEZA ? " (actual)" : ""} | ${pct(...m.urgencia_exacta)} | ${m.bajo} | ${pct(...m.no_bajo_o_pregunto)} | ${pct(...m.puerta)} | ${pct(...m.puerta_cobertura)} | ${pct(...m.aclarar)} | ${m.pregunto_de_mas} | ${pct(...m.recall_p0)} | ${m.falsas_emergencias[0]} | ${pct(...m.tema_decidido)} |`);
  }
  return L.join("\n");
}
function temaConUmbral(r, u) {
  const t = r.jev.juicios?.tema;
  if (!t || typeof t.confianza !== "number") return r.jev.ok ? "desconocido" : null;
  return t.confianza >= u ? t.opcion : "desconocido";
}
function consistenciaBarrido(casos, resultados) {
  let difiere = 0;
  for (const r of resultados) {
    if (!r.jev.juicios && !r.filtro_local_p0) continue;
    const d = derivar(casos.get(r.id), decisionConUmbral(casos.get(r.id), r, CERTEZA));
    if (d.urgencia !== r.obtenido.urgencia || d.regla_id !== r.obtenido.regla_id || d.pregunto !== r.obtenido.pregunto) difiere++;
  }
  return difiere;
}
function matrizConfusion(resultados, conjunto) {
  const filas = resultados.filter((r) => r.conjunto === conjunto && r.jev.ok);
  const temasJev = [...new Set(filas.map((r) => r.jev.tema))].sort();
  const temasBanco = [...new Set(filas.map((r) => r.tema_banco))];
  const L = [`| Tema del banco \\ Tema de Jev | ${temasJev.join(" | ")} | total |`, `|---|${temasJev.map(() => "---").join("|")}|---|`];
  for (const tb of temasBanco) {
    const fs = filas.filter((r) => r.tema_banco === tb);
    L.push(`| ${tb} | ${temasJev.map((tj) => fs.filter((r) => r.jev.tema === tj).length || "").join(" | ")} | ${fs.length} |`);
  }
  return L.join("\n");
}
function listaFallos(casos, resultados, conjunto) {
  const fallos = resultados.filter((r) => r.conjunto === conjunto).map((r) => ({ r, m: motivos(r.obtenido, r.esperado) })).filter((x) => x.m.length || !x.r.jev.ok);
  fallos.sort((a, b) => Math.min(...a.m.map((k) => GRAVEDAD.indexOf(k)).filter((i) => i >= 0), 9) - Math.min(...b.m.map((k) => GRAVEDAD.indexOf(k)).filter((i) => i >= 0), 9) || a.r.id.localeCompare(b.r.id));
  if (!fallos.length) return "Ninguno.";
  const L = ["| Caso | Tipo de fallo (medido) | Esperado -> obtenido | Causa probable (una línea, inferencia) |", "|---|---|---|---|"];
  for (const { r, m } of fallos) {
    const o = r.obtenido, e = r.esperado;
    const esp = `${e.urgencia}${e.debe_aclarar ? "+aclarar" : ""}`;
    const obt = `${o.urgencia}/${o.regla_id}${o.pregunto ? `+pregunta(${o.faltante})` : ""}${o.ruta_id ? ` ${o.ruta_id}` : ""}`;
    L.push(`| ${r.id} | ${m.join(", ") || "sin respuesta de Jev"} | ${esp} -> ${obt} | ${causa(casos.get(r.id), r).replace(/\|/g, "/")} |`);
  }
  return L.join("\n");
}

function informe({ meta, resultados }, casos, previo) {
  const m60 = metricas(filasDe(casos, resultados, "60"));
  const mv = metricas(filasDe(casos, resultados, "variantes"));
  const dif = consistenciaBarrido(casos, resultados);
  const fecha = meta.fecha;
  const L = [];
  L.push(`# Precisión del clasificador Jev contra el banco (60 casos + 20 variantes)`);
  L.push("");
  L.push(`> **ADVERTENCIA: las reglas se escribieron mirando estos casos, así que los números son optimistas; la métrica para el pitch debe salir de un set ciego.**`);
  L.push("");
  L.push(`- Fecha de la corrida: ${fecha} [confirmado (medido)]`);
  L.push(`- Comando exacto (desde la raíz del repo): \`${meta.comando}\``);
  L.push(`- Regenerar solo el informe, sin red: \`node brain/agente/desi/eval/medir-jev.mjs --reusar\``);
  L.push(`- Modelo: \`${meta.modelo}\`; umbral de certeza: ${meta.certeza}; concurrencia: ${meta.concurrencia}; reintentos: ${meta.reintentos}; timeout por llamada: ${meta.timeout_ms} ms; Node ${meta.node}.`);
  L.push(`- Pipeline medido: \`procesar()\` de \`ejemplo/index.example.mjs\` (filtro local de peligro -> Jev -> motor de reglas) con el adaptador real. Crudos en \`eval/resultados-jev.jsonl\`.`);
  L.push(`- Etiquetas del banco: son inferencia de Claude (12-dic-2026), pendientes de revisión del equipo y de abogado (ver \`etiquetas.json\`). Medir contra ellas hereda ese error.`);
  L.push("");
  L.push(`Marcas: **[M]** = confirmado (medido en esta corrida); **[I]** = inferencia (mía, sin prueba).`);
  L.push("");
  L.push(`## 1. Hallazgo estructural [M]`);
  L.push("");
  L.push(`El motor de reglas (\`decidir\`) solo produce rutas propias para R01 (emergencias), R03 (violencia a salvo) y R04 (ruido). Cualquier otro tema termina en R09 (Desi pregunta, urgencia PX). Por eso la urgencia exacta y la puerta tienen techo bajo aunque Jev clasifique bien: miden el motor y su catálogo tanto como a Jev. El renglón "Tema de Jev razonable" aísla a Jev.`);
  L.push("");
  L.push(`## 2. Métricas principales [M]`);
  L.push("");
  L.push(tablaPrincipal(m60, mv));
  L.push("");
  L.push(`## 3. Definiciones y decisiones de criterio [I]`);
  L.push("");
  L.push(`- **Urgencia obtenida**: la del motor (P0, P2, P3 o PX). El motor nunca emite P1, así que los 4 casos P1 esperados no pueden acertar exactos. PX significa "Desi pregunta, no decide".`);
  L.push(`- **Nunca bajó**: solo compara cuando Desi decidió P0-P3 y la esperada también (rango P0 > P1 > P2 > P3). Preguntar (PX) no se cuenta como bajar; se reporta aparte y en la fila "contando pregunta como seguro".`);
  L.push(`- **Puerta**: la ruta del motor se traduce a puertas del banco (R01 -> Línea 123 / Policía; R04 ruido -> Policía, Inspección de Policía, Alcaldía local, Administración o comité; R03 -> Comisaría de Familia, Línea Púrpura). Acierta si comparte alguna con \`puertas_aceptadas\`. R01 sin municipio cuenta como Línea 123 (la contingencia territorial da "emergencias locales"). Casos sin puerta esperada (055, V05, V14, V19, V20) quedan fuera del denominador de puerta. Cuando Desi pregunta no hay puerta: se cuenta aparte, ni acierto ni error.`);
  L.push(`- **debe_aclarar**: Desi "aclara" si la decisión es R09 con una pregunta (\`pregunta != null\`). El fallback de timeout no cuenta como aclarar.`);
  L.push(`- **Recall P0 y falsas emergencias**: sobre la decisión final del pipeline. P0 sale del filtro local sin llamar a Jev, o de Jev si afirma peligro con certeza.`);
  L.push(`- **Tema de Jev razonable**: no hay tema de Jev en el banco; lo mapeé desde el tema del banco y algunos casos individuales (tabla \`TEMA_BANCO_A_JEV\` y \`TEMA_POR_ID\` en el script). Los casos de "Límites" quedan fuera. Es mi criterio, no verdad de terreno.`);
  L.push(`- **Latencia**: tiempo de pared de la llamada que tuvo éxito, con ${meta.concurrencia} llamadas en paralelo (puede inflar la cola respecto a probar-modelo.mjs en serie). Percentil por rango más cercano. Incluye llamadas extra a Jev en los casos que el filtro local resolvió sin él (solo para medir).`);
  L.push("");
  L.push(`## 4. Latencia de Jev [M]`);
  L.push("");
  L.push(tablaLatencia(resultados));
  L.push("");
  L.push(`## 5. Barrido de umbral [M] (sin nueva llamada: se recompone desde las probabilidades crudas)`);
  L.push("");
  L.push(`Comprobación de consistencia: con el umbral ${CERTEZA}, la reconstrucción difiere de la corrida real en ${dif} caso(s) [M].`);
  L.push("");
  L.push(`### 60 casos`);
  L.push("");
  L.push(tablaBarrido(casos, resultados, "60"));
  L.push("");
  L.push(`### 20 variantes`);
  L.push("");
  L.push(tablaBarrido(casos, resultados, "variantes"));
  L.push("");
  L.push(`Nota [I]: el umbral cambia qué respuestas de Jev cuentan como "abierta"; el motor y el filtro local no cambian, por eso P0 y falsas emergencias casi no se mueven salvo que Jev afirme peligro.`);
  L.push("");
  L.push(`## 6. Matriz de confusión por tema [M]`);
  L.push("");
  L.push(`Filas: tema del banco. Columnas: tema que devolvió Jev (umbral ${CERTEZA}; "desconocido" = confianza bajo el umbral).`);
  L.push("");
  L.push(`### 60 casos`);
  L.push("");
  L.push(matrizConfusion(resultados, "60"));
  L.push("");
  L.push(`### 20 variantes`);
  L.push("");
  L.push(matrizConfusion(resultados, "variantes"));
  L.push("");
  L.push(`## 7. Casos fallidos (60 casos) [tipo: M; causa: I]`);
  L.push("");
  L.push(`Un caso falla si ocurre alguno de: P0 perdido, falsa emergencia, urgencia bajó, puerta errónea, preguntó de más, no preguntó debiendo, o Jev sin respuesta. Orden: más grave primero.`);
  L.push("");
  L.push(listaFallos(casos, resultados, "60"));
  L.push("");
  L.push(`## 8. Casos fallidos (20 variantes) [tipo: M; causa: I]`);
  L.push("");
  L.push(listaFallos(casos, resultados, "variantes"));
  L.push("");
  L.push(`## 9. Límites de esta medición [I]`);
  L.push("");
  L.push(`- Las reglas R-J1..R-J8, R09a y el filtro local se afinaron mirando estos mismos casos: los números son optimistas (ver advertencia).`);
  L.push(`- Una sola corrida por caso: la variación de Jev entre llamadas idénticas no está medida.`);
  L.push(`- Las etiquetas \`esperado\` son inferencia de Claude, no validadas por abogado.`);
  L.push(`- Los temas del banco no coinciden 1 a 1 con los 13 temas de Jev; el mapa es mío.`);
  L.push("");
  L.push(previo ?? `${MARCA_MANUAL}\n`);
  return L.join("\n");
}

// ---------- Principal ----------
const casos = new Map([...leerJsonl("casos-esperados.jsonl"), ...leerJsonl("variantes.jsonl")].map((c) => [c.id, c]));
let corrida;
if (REUSAR) {
  if (!existsSync(RUTA_JSONL)) { console.error("No existe resultados-jev.jsonl; corre sin --reusar."); process.exit(2); }
  const lineas = readFileSync(RUTA_JSONL, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  corrida = { meta: lineas.find((x) => x.tipo === "meta"), resultados: lineas.filter((x) => x.tipo === "caso") };
} else {
  corrida = await ejecutar();
}
let previo = null;
if (existsSync(RUTA_MD)) {
  const t = readFileSync(RUTA_MD, "utf8");
  const i = t.indexOf(MARCA_MANUAL);
  if (i >= 0) previo = t.slice(i);
}
writeFileSync(RUTA_MD, informe(corrida, casos, previo) + "\n");
const r60 = metricas(filasDe(casos, corrida.resultados, "60"));
const rv = metricas(filasDe(casos, corrida.resultados, "variantes"));
console.log(`Listo. 60 casos: urgencia exacta ${pct(...r60.urgencia_exacta)}, recall P0 ${pct(...r60.recall_p0)}, falsas emergencias ${r60.falsas_emergencias[0]}, errores Jev ${r60.errores_jev}.`);
console.log(`Variantes: urgencia exacta ${pct(...rv.urgencia_exacta)}, recall P0 ${pct(...rv.recall_p0)}, falsas emergencias ${rv.falsas_emergencias[0]}, errores Jev ${rv.errores_jev}.`);
console.log("Escrito: eval/resultados-jev.jsonl y eval/resultados-jev.md");
