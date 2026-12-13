// precargar.test.mjs
// Pruebas de la integración con Croma SIN red: respuestas simuladas con la forma que
// describe la doc de Croma (13-dic-2026). Corre dentro del GATE (ejemplo/verificar.mjs).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  coordenadas, crearCliente, precargar, plan, cacheVacio, elegirNorma, elegirEntidad, extraerArticulos, telefonoDigitos,
  PresupuestoAgotado, CromaError, RUTA_CONSULTAS,
} from "./precargar.mjs";
import { crearConsultaCroma, enriquecerConCroma } from "../ejemplo/croma-cache.mjs";
import { armarMensaje } from "../servicio/mensaje.mjs";
import { revisarSalida } from "../ejemplo/guardia-salida.mjs";
import { validar } from "../ejemplo/validador.mjs";
import { decidir, filtroPeligroInmediato } from "../ejemplo/motor-reglas.mjs";
import { manejar } from "../servicio/servidor.mjs";

const RESPUESTA_UI = JSON.parse(readFileSync(new URL("../contratos/respuesta-ui.schema.json", import.meta.url), "utf8"));
const CONSULTAS = JSON.parse(readFileSync(RUTA_CONSULTAS, "utf8"));
const sinPausa = { dormir: async () => {}, pausaMs: 0 };

// ---------- respuestas simuladas ----------
const TEXTO_1801 = [
  "LEY 1801 DE 2016", "Por la cual se expide el Código Nacional de Seguridad y Convivencia Ciudadana.",
  "ARTÍCULO 27. COMPORTAMIENTOS QUE PONEN EN RIESGO LA VIDA E INTEGRIDAD. Texto del 27.",
  "ARTÍCULO 33. COMPORTAMIENTOS QUE AFECTAN LA TRANQUILIDAD Y RELACIONES RESPETUOSAS DE LAS PERSONAS. Los siguientes comportamientos afectan la tranquilidad...",
  "1. En el vecindario o lugar de habitación urbana o rural: a) Perturbar o permitir que se afecte el sosiego con: sonidos o ruidos en actividades, fiestas...",
  "PARÁGRAFO. Ver también el artículo 33. que es una referencia en línea, no un encabezado.",
  "ARTÍCULO 34. COMPORTAMIENTOS QUE AFECTAN LA CONVIVENCIA EN LOS ESTABLECIMIENTOS EDUCATIVOS. Texto del 34.",
].join("\n");

function normaSimulada(n, id) {
  return { id, title: `${n.nombre}`, document_type: n.tipo === "ley" ? "Ley" : n.tipo === "decreto ley" ? "Decreto Ley" : "Decreto", number: n.numero, year: n.anio, summary: "resumen", official_url: `https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=${n.gestor_i ?? id}`, document_url: null };
}

/** fetch falso que responde según la ruta. Cuenta llamadas. */
function fetchSimulado({ estado = 200, cabeceras = {}, porRuta = {} } = {}) {
  const llamadas = [];
  let restantes = 20000;
  const f = async (url, init) => {
    const ruta = new URL(url).pathname;
    const body = JSON.parse(init.body);
    llamadas.push({ ruta, body, auth: init.headers.Authorization });
    restantes--;
    const h = { "x-ratelimit-remaining": String(restantes), "x-ratelimit-limit": "20000", ...cabeceras };
    if (porRuta[ruta]) return porRuta[ruta](body, h);
    if (estado !== 200) return new Response(JSON.stringify({ error: { type: "x", code: "plan_limit_reached", message: "sin créditos" } }), { status: estado, headers: h });
    if (ruta === "/co/funcion-publica/norms-search/v1") {
      const n = CONSULTAS.normas.find((x) => x.numero === body.number && x.anio === body.year);
      return new Response(JSON.stringify({ data: { as_of: "2026-12-10", results: n ? [normaSimulada(n, `fp-${n.clave}`)] : [] } }), { headers: h });
    }
    if (ruta === "/co/funcion-publica/norm/v1") {
      const texto = body.norm_id === "fp-ley-1801-de-2016" ? TEXTO_1801 : "ARTÍCULO 1. Objeto.\nARTÍCULO 2. Otro.";
      return new Response(JSON.stringify({ data: { found: true, as_of: "2026-12-10", norm: { id: body.norm_id, content: { text: texto, offset: 0, total_length: texto.length, has_more: false, next_offset: null } } } }), { headers: h });
    }
    if (ruta === "/co/sigep/entities-search/v1") {
      const e = CONSULTAS.entidades.find((x) => x.query === body.query);
      const nombre = e.debe_contener.join(" ").toUpperCase();
      const fila = { id: 1, entity_id: 3098, name: nombre, status: "Activa", municipality: "BOGOTÁ, D.C.", department: "BOGOTÁ, D.C.", address: "Calle 11 # 8-17", email: "contacto@entidad.gov.co", phone: "(601) 338 7000 Ext. 1234", mobile: null, website: "https://www.entidad.gov.co", latitude: "4.5981", longitude: "-74.0760" };
      // Una homónima en otro municipio, con coordenadas dañadas: no debe elegirse para Bogotá.
      const otra = { ...fila, id: 2, municipality: "CARTAGENA", latitude: "4390358", phone: "0" };
      return new Response(JSON.stringify({ data: { as_of: "2026-12-01", results: e.municipality ? [otra, fila] : [fila] } }), { headers: h });
    }
    return new Response("{}", { status: 404, headers: h });
  };
  return { f, llamadas };
}

// ---------- unidades ----------
test("croma: consultas.json trae las normas de la base de Juan y las de Desi", () => {
  const claves = CONSULTAS.normas.map((n) => n.clave);
  for (const c of ["ley-1801-de-2016", "ley-1755-de-2015", "ley-142-de-1994", "ley-2126-de-2021"]) assert.ok(claves.includes(c), c);
  assert.deepEqual(CONSULTAS.normas.find((n) => n.clave === "ley-1801-de-2016").articulos, ["27", "33", "53", "206", "223"]);
  assert.equal(new Set(claves).size, claves.length, "claves repetidas");
});

test("croma: el plan sin red no pasa de 120 créditos estimados para todo el lote", () => {
  const p = plan(CONSULTAS, cacheVacio());
  assert.equal(p.normas.length, CONSULTAS.normas.length);
  assert.ok(p.creditos_estimados <= 120, `estimado ${p.creditos_estimados}`);
});

test("croma: elegirNorma prefiere el id del Gestor y no adivina si hay dos iguales", () => {
  const n = { tipo: "ley", numero: "1801", anio: 2016, gestor_i: "80538" };
  const a = { id: "x1", document_type: "Ley", number: "1801", year: 2016, official_url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=80538" };
  const b = { id: "x2", document_type: "Ley", number: "1801", year: 2016, official_url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=805381" };
  assert.equal(elegirNorma([b, a], n).elegido.id, "x1");
  const sinGestor = { ...n, gestor_i: null };
  assert.equal(elegirNorma([a, b], sinGestor).elegido, null);
  assert.equal(elegirNorma([a, b], sinGestor).motivo, "ambigua");
  assert.equal(elegirNorma([], n).motivo, "no_encontrada");
  // «Decreto 0223» = número 223; un decreto no se confunde con una ley del mismo número.
  assert.equal(elegirNorma([{ id: "d", document_type: "Decreto", number: "223", year: 2023 }, { id: "l", document_type: "Ley", number: "223", year: 2023 }], { tipo: "decreto", numero: "0223", anio: 2023 }).elegido.id, "d");
});

test("croma: elegirEntidad exige las palabras pedidas y no elige entre varias", () => {
  const e = { query: "personeria de bogota", debe_contener: ["personeria"] };
  assert.equal(elegirEntidad([{ name: "PERSONERÍA DE BOGOTÁ D.C." }, { name: "Secretaría de Gobierno" }], e).elegido.name, "PERSONERÍA DE BOGOTÁ D.C.");
  assert.equal(elegirEntidad([{ name: "Personería de Soacha" }, { name: "Personería de Bogotá" }], e).elegido.name, "Personería de Bogotá"); // nombre exacto
  assert.equal(elegirEntidad([{ name: "Personería de Soacha" }, { name: "Personería de Chía" }], e).motivo, "ambigua");
  assert.equal(elegirEntidad([{ name: "Secretaría de Gobierno" }], e).motivo, "no_encontrada");
});

test("croma: extraerArticulos corta en el encabezado siguiente e ignora referencias en línea", () => {
  const x = extraerArticulos(TEXTO_1801, ["33", "34", "999"]);
  assert.match(x.articulos["33"].texto, /^ARTÍCULO 33\. COMPORTAMIENTOS QUE AFECTAN LA TRANQUILIDAD/);
  assert.match(x.articulos["33"].texto, /sosiego/);
  assert.doesNotMatch(x.articulos["33"].texto, /ARTÍCULO 34/);
  assert.match(x.articulos["34"].texto, /^ARTÍCULO 34\./);
  assert.deepEqual(x.no_encontrados, ["999"]);
});

test("croma: telefonoDigitos limpia indicativos y extensiones", () => {
  assert.equal(telefonoDigitos("(601) 338 7000 Ext. 1234"), "6013387000");
  assert.equal(telefonoDigitos("+57 601 3387000"), "6013387000");
  assert.equal(telefonoDigitos("", "310 555 0000"), "3105550000");
  assert.equal(telefonoDigitos("Ext 12"), null);
});

// ---------- cliente: créditos, tope, errores ----------
test("croma: sin CROMA_API_KEY no arranca", () => {
  assert.throws(() => crearCliente({ apiKey: undefined }), /CROMA_API_KEY/);
});

test("croma: cuenta créditos, una respuesta X-Cache HIT no cobra y el tope detiene antes de pasarse", async () => {
  const s = fetchSimulado();
  const c = crearCliente({ apiKey: "k", fetch: s.f, maxCreditos: 2, ...sinPausa });
  await c.llamar("/co/sigep/entities-search/v1", { query: "personeria de bogota" });
  assert.equal(c.estado.creditosUsados, 1);
  assert.equal(c.estado.restantes, 19999);
  assert.equal(s.llamadas[0].auth, "Bearer k");
  const hit = fetchSimulado({ cabeceras: { "x-cache": "HIT" } });
  const c2 = crearCliente({ apiKey: "k", fetch: hit.f, maxCreditos: 1, ...sinPausa });
  await c2.llamar("/co/sigep/entities-search/v1", { query: "personeria de bogota" });
  assert.equal(c2.estado.creditosUsados, 0);
  await c.llamar("/co/sigep/entities-search/v1", { query: "personeria de bogota" });
  await assert.rejects(c.llamar("/co/sigep/entities-search/v1", { query: "x" }), PresupuestoAgotado);
  assert.equal(s.llamadas.length, 2, "no debe llamar cuando ya llegó al tope");
});

test("croma: 402 detiene la corrida y guarda lo hecho; 429 corto reintenta, 429 largo detiene", async () => {
  const s = fetchSimulado({ estado: 402 });
  const cache = cacheVacio();
  const r = await precargar({ cliente: crearCliente({ apiKey: "k", fetch: s.f, ...sinPausa }), consultas: { normas: [], entidades: CONSULTAS.entidades.slice(0, 2) }, cache });
  assert.match(r.detenido, /402/);
  assert.equal(s.llamadas.length, 1);

  let n = 0;
  const reintenta = fetchSimulado({ porRuta: { "/co/sigep/entities-search/v1": (b, h) => (n++ === 0 ? new Response("{}", { status: 429, headers: { ...h, "retry-after": "2" } }) : new Response(JSON.stringify({ results: [] }), { headers: h })) } });
  const c = crearCliente({ apiKey: "k", fetch: reintenta.f, ...sinPausa });
  await c.llamar("/co/sigep/entities-search/v1", { query: "x" });
  assert.equal(reintenta.llamadas.length, 2);
  assert.equal(c.estado.creditosUsados, 1);

  const largo = fetchSimulado({ porRuta: { "/co/sigep/entities-search/v1": (b, h) => new Response("{}", { status: 429, headers: { ...h, "retry-after": "3600" } }) } });
  await assert.rejects(crearCliente({ apiKey: "k", fetch: largo.f, ...sinPausa }).llamar("/co/sigep/entities-search/v1", {}), CromaError);
});

// ---------- extremo a extremo con respuestas simuladas ----------
async function cacheSimulado() {
  const s = fetchSimulado();
  const cache = cacheVacio();
  const crudoDir = mkdtempSync(join(tmpdir(), "croma-"));
  const cliente = crearCliente({ apiKey: "k", fetch: s.f, maxCreditos: 300, ...sinPausa });
  const r = await precargar({ cliente, consultas: CONSULTAS, cache, crudoDir });
  return { cache, r, s, crudoDir };
}

test("croma: la precarga simulada llena normas y entidades dentro del presupuesto y se puede retomar sin gastar", async () => {
  const { cache, r, s, crudoDir } = await cacheSimulado();
  assert.equal(r.detenido, null);
  assert.equal(r.entidades_ok, CONSULTAS.entidades.length);
  const ley = cache.normas["ley-1801-de-2016"];
  assert.equal(ley.estado, "ok");
  assert.equal(ley.official_url, "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=80538");
  assert.match(ley.articulos["33"].texto, /tranquilidad/i);
  assert.deepEqual(ley.articulos_no_encontrados, ["53", "206", "223"]); // el texto simulado no los trae
  const per = cache.entidades["secretaria-gobierno-bogota"];
  assert.equal(per.telefono_digitos, "6013387000");
  assert.equal(per.latitud, 4.5981);
  assert.equal(r.creditos.usados_ultima_corrida, s.llamadas.length);
  assert.ok(r.creditos.usados_ultima_corrida <= 120);
  // Segunda corrida: lo que está OK con los mismos artículos no se vuelve a pedir.
  const antes = s.llamadas.length;
  const s2 = fetchSimulado();
  await precargar({ cliente: crearCliente({ apiKey: "k", fetch: s2.f, ...sinPausa }), consultas: CONSULTAS, cache, crudoDir });
  const repetidas = s2.llamadas.filter((l) => l.ruta === "/co/sigep/entities-search/v1").length;
  assert.equal(repetidas, 0);
  assert.ok(s2.llamadas.length < antes, "solo reintenta normas con artículos sin hallar");
});

// ---------- en tiempo de ejecución ----------
test("croma en Desi: con caché vacío nada cambia", () => {
  const d = decidir({ tema_principal: "convivencia_ruido_vecinos", faltantes_decisivos: [] });
  assert.deepEqual(enriquecerConCroma(d, crearConsultaCroma({ normas: {}, entidades: {} })), d);
});

test("croma en Desi: ruido → agrega norma (fuente) y contacto oficial; sigue válido contra el contrato", async () => {
  const { cache } = await cacheSimulado();
  const q = crearConsultaCroma(cache);
  const d = enriquecerConCroma(decidir({ tema_principal: "convivencia_ruido_vecinos", faltantes_decisivos: [] }), q);
  assert.deepEqual(validar(d, RESPUESTA_UI, RESPUESTA_UI, "$", []), []);
  assert.equal(d.fuentes.length, 2);
  assert.equal(d.fuentes[1].servicio, "Ley 1801 de 2016, art. 33");
  assert.equal(d.acciones_secundarias.at(-1).canal.canal_target, "6013387000");
  assert.equal(q.articulo("ley-1801-de-2016", "33").url, d.fuentes[1].url);

  const m = armarMensaje(d);
  assert.equal(m.uso_plantilla, false, m.fallas.join());
  assert.match(m.texto, /tel\. 6013387000/);
  assert.ok(!m.texto.includes(d.fuentes[1].url), "la norma se menciona, sin enlace");
});

test("croma en Desi: P0 no recibe nada del caché", async () => {
  const { cache } = await cacheSimulado();
  const p0 = filtroPeligroInmediato({ peligroExplicito: true, municipio: "Bogotá" });
  assert.deepEqual(enriquecerConCroma({ ...p0, ruta_id: "convivencia_ruido_policia" }, crearConsultaCroma(cache)), { ...p0, ruta_id: "convivencia_ruido_policia" });
});

test("croma en Desi: la guardia acepta teléfonos y enlaces del caché y sigue rechazando los demás", async () => {
  const { cache } = await cacheSimulado();
  const p = crearConsultaCroma(cache).permitidos();
  assert.ok(revisarSalida("Llama a la Secretaría de Gobierno: 601 338 7000. Ley: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=80538", p).ok);
  const malo = revisarSalida("Llama al 601 999 9999 o entra a https://falso.example.com", p);
  assert.ok(malo.fallas.some((f) => f.startsWith("numero_no_autorizado")));
  assert.ok(malo.fallas.some((f) => f.startsWith("url_no_autorizada")));
});

test("croma en el servicio HTTP: el mensaje de ruido trae el contacto oficial del caché", async () => {
  const { cache } = await cacheSimulado();
  const extraccionRuido = { tema_principal: "convivencia_ruido_vecinos", faltantes_decisivos: [], senal_peligro_actual: false };
  const adaptador = { extraer: async () => extraccionRuido };
  const r = await manejar({ texto: "el vecino tiene música a todo volumen", ubicacion_municipal: { municipio: "Bogotá", fuente_dato: "declarada" }, session_id: "s", request_id: "r" }, { adaptador, croma: crearConsultaCroma(cache) });
  const fuera = await manejar({ texto: "el vecino tiene música a todo volumen", session_id: "s", request_id: "r" }, { adaptador, croma: crearConsultaCroma(cache) });
  assert.doesNotMatch(fuera.cuerpo.mensajes[0], /Contacto oficial/, "sin municipio no se muestran contactos de Bogotá");
  assert.equal(r.status, 200);
  assert.equal(r.cuerpo.decision.regla_id, "R04");
  assert.match(r.cuerpo.mensajes[0], /Contacto oficial: .*tel\. 6013387000/);
});

test("croma: lee la envoltura `data` de Croma y descarta coordenadas fuera de Colombia", async () => {
  const s = fetchSimulado({ porRuta: { "/co/sigep/entities-search/v1": (b, h) => new Response(JSON.stringify({ data: { results: [{ name: "X" }] } }), { headers: h }) } });
  const r = await crearCliente({ apiKey: "k", fetch: s.f, dormir: async () => {}, pausaMs: 0 }).llamar("/co/sigep/entities-search/v1", {});
  assert.deepEqual(r.results, [{ name: "X" }]);
  assert.deepEqual(coordenadas(4390358, -75.7), { latitud: null, longitud: null, coordenadas_descartadas: true });
  assert.deepEqual(coordenadas(4.6, -74.07), { latitud: 4.6, longitud: -74.07 });
});
