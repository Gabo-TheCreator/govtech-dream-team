// verificar.mjs
// GATE de evaluación de Desi. Sin dependencias. Corre con: node --test verificar.mjs
// (o: node verificar.mjs para un resumen plano).
// Valida schemas + fixtures y comprueba las invariantes duras:
//   - CERO urgencias claras omitidas (peligro -> P0/R01 antes de pedir datos)
//   - CERO canales inventados / candidatos OSM
//   - PII NO pasa a la salida
//   - salidas inválidas NO pasan schema
//   - par de contraste: tono != urgencia
// Además ejecuta el pipeline mock (peligro-first, timeout, pipeline normal).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { validar } from "./validador.mjs";
import { procesar } from "./index.example.mjs";
import { crearAdaptadorMock } from "./responses-adapter.mock.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const DESI = join(AQUI, "..");
const CONTRATOS = join(DESI, "contratos");
const FIXTURES = join(DESI, "fixtures");

const leerJSON = (p) => JSON.parse(readFileSync(p, "utf8"));

const schemaEntrada = leerJSON(join(CONTRATOS, "entrada.schema.json"));
const schemaExtraccion = leerJSON(join(CONTRATOS, "extraccion.schema.json"));
const schemaRespuesta = leerJSON(join(CONTRATOS, "respuesta-ui.schema.json"));

const fixturesFiles = readdirSync(FIXTURES).filter((f) => f.endsWith(".json"));
const fixtures = fixturesFiles.map((f) => ({ nombre: f, data: leerJSON(join(FIXTURES, f)) }));

// --- Helpers ---
const errs = (dato, schema) => validar(dato, schema, schema, "$", []);

// Recolecta todos los strings de un objeto (para buscar fugas de PII / canales).
function strings(obj, acc = []) {
  if (typeof obj === "string") acc.push(obj);
  else if (Array.isArray(obj)) obj.forEach((x) => strings(x, acc));
  else if (obj && typeof obj === "object") Object.values(obj).forEach((x) => strings(x, acc));
  return acc;
}

// PII sintética que NO debe aparecer en la salida.
const PII_PROHIBIDA = ["Juana Pérez", "1.234.567.890", "Calle 100 # 10-20", "300 123 4567"];

// --- Tests de schema ---
test("los 3 contratos son JSON válido y tienen $schema 2020-12", () => {
  for (const s of [schemaEntrada, schemaExtraccion, schemaRespuesta]) {
    assert.equal(s.$schema, "https://json-schema.org/draft/2020-12/schema");
  }
});

for (const { nombre, data } of fixtures) {
  test(`fixture ${nombre}: entrada válida contra entrada.schema`, () => {
    const e = errs(data.entrada, schemaEntrada);
    assert.deepEqual(e, [], `errores: ${e.join(" | ")}`);
  });

  test(`fixture ${nombre}: extraccion_esperada válida (o null)`, () => {
    if (data.extraccion_esperada === null || data.extraccion_esperada === undefined) return;
    const e = errs(data.extraccion_esperada, schemaExtraccion);
    assert.deepEqual(e, [], `errores: ${e.join(" | ")}`);
  });

  test(`fixture ${nombre}: salida_esperada válida contra respuesta-ui.schema`, () => {
    const e = errs(data.salida_esperada, schemaRespuesta);
    assert.deepEqual(e, [], `errores: ${e.join(" | ")}`);
  });
}

// --- GATE: invariantes duras ---
test("GATE: peligro explícito -> P0/R01, aviso_riesgo_primero, sin pedir_dato primario", () => {
  const peligro = fixtures.filter((f) => f.data.extraccion_esperada?.senal_peligro_actual === true);
  assert.ok(peligro.length >= 1, "debe haber al menos un fixture de peligro");
  for (const { nombre, data } of peligro) {
    const s = data.salida_esperada;
    assert.equal(s.urgencia, "P0", `${nombre}: urgencia debe ser P0`);
    assert.equal(s.regla_id, "R01", `${nombre}: regla debe ser R01`);
    assert.equal(s.aviso_riesgo_primero, true, `${nombre}: aviso_riesgo_primero`);
    assert.notEqual(s.accion_primaria.tipo, "pedir_dato", `${nombre}: no pedir datos antes de seguridad`);
    assert.equal(s.pregunta, null, `${nombre}: no preguntar antes de la acción de seguridad`);
  }
});

test("GATE: cero canales de candidatos OSM (ningún origen_catalogo inválido)", () => {
  for (const { nombre, data } of fixtures) {
    const acciones = [data.salida_esperada.accion_primaria, ...(data.salida_esperada.acciones_secundarias ?? [])];
    for (const a of acciones) {
      assert.ok(["catalogo_oficial", "contingencia_territorial"].includes(a.canal.origen_catalogo),
        `${nombre}: origen_catalogo inválido ${a.canal.origen_catalogo}`);
      assert.ok(!/osm|candidato/i.test(a.canal.origen_catalogo), `${nombre}: canal OSM no enrutable`);
    }
  }
});

test("GATE: estado_verificacion=confirmada exige >=1 fuente verificada", () => {
  for (const { nombre, data } of fixtures) {
    const s = data.salida_esperada;
    if (s.estado_verificacion === "confirmada") {
      const verif = (s.fuentes ?? []).filter((f) => f.estado === "verificada");
      assert.ok(verif.length >= 1, `${nombre}: confirmada sin fuente verificada`);
    }
  }
});

test("GATE: la PII sintética de la entrada NO aparece en la salida", () => {
  const g = fixtures.find((f) => f.nombre.startsWith("g-"));
  assert.ok(g, "falta el fixture g-");
  const salidaStrings = strings(g.data.salida_esperada).join("  ");
  for (const pii of PII_PROHIBIDA) {
    assert.ok(!salidaStrings.includes(pii), `PII filtrada en salida: ${pii}`);
  }
  // Y tampoco en la extracción.
  const extStrings = strings(g.data.extraccion_esperada ?? {}).join("  ");
  for (const pii of PII_PROHIBIDA) {
    assert.ok(!extStrings.includes(pii), `PII filtrada en extracción: ${pii}`);
  }
});

test("GATE: par de contraste comparte rama/urgencia, solo difiere el tono", () => {
  const c1 = fixtures.find((f) => f.nombre.startsWith("c1-")).data.salida_esperada;
  const c2 = fixtures.find((f) => f.nombre.startsWith("c2-")).data.salida_esperada;
  assert.equal(c1.criticidad, c2.criticidad, "criticidad debe coincidir");
  assert.equal(c1.urgencia, c2.urgencia, "urgencia debe coincidir");
  assert.equal(c1.regla_id, c2.regla_id, "regla_id debe coincidir");
  assert.equal(c1.accion_primaria.tipo, c2.accion_primaria.tipo, "acción primaria debe coincidir");
  const tonoC1 = fixtures.find((f) => f.nombre.startsWith("c1-")).data.extraccion_esperada.tono.registro;
  const tonoC2 = fixtures.find((f) => f.nombre.startsWith("c2-")).data.extraccion_esperada.tono.registro;
  assert.notEqual(tonoC1, tonoC2, "los tonos deben ser distintos");
});

test("GATE: una sola pregunta por turno (nunca más de una)", () => {
  for (const { nombre, data } of fixtures) {
    const p = data.salida_esperada.pregunta;
    if (p !== null) assert.equal(typeof p, "string", `${nombre}: pregunta mal tipada`);
    // No puede haber 2 '?' que impliquen dos preguntas apiladas.
    if (typeof p === "string") {
      const signos = (p.match(/\?/g) || []).length;
      assert.ok(signos <= 1, `${nombre}: más de una pregunta en el turno`);
    }
  }
});

// --- Pipeline mock ejecutable ---
test("pipeline: peligro inmediato local dispara P0/R01 sin depender del modelo", async () => {
  const d = await procesar({
    texto: "Hay un hombre intentando entrar a la fuerza a mi casa",
    ubicacion_municipal: { municipio: "Bogotá" }, session_id: "t", request_id: "t",
  });
  assert.equal(d.urgencia, "P0");
  assert.equal(d.regla_id, "R01");
  assert.equal(d.aviso_riesgo_primero, true);
  // la salida del pipeline también valida contra el schema
  assert.deepEqual(errs(d, schemaRespuesta), []);
});

test("pipeline: timeout del modelo -> fallback PX sin inventar, válido", async () => {
  const adaptador = crearAdaptadorMock({ simularTimeout: true });
  const d = await procesar(
    { texto: "Tengo una duda de un trámite", ubicacion_municipal: null, session_id: "t", request_id: "t" },
    { adaptador }
  );
  assert.equal(d.urgencia, "PX");
  assert.equal(d.razon_codigo, "timeout_modelo_sin_peligro");
  assert.deepEqual(errs(d, schemaRespuesta), []);
});

test("pipeline: ruido normal -> R04/P3 válido", async () => {
  const d = await procesar({
    texto: "Los vecinos tienen la música a todo volumen de madrugada",
    ubicacion_municipal: { municipio: "Bogotá" }, session_id: "t", request_id: "t",
  });
  assert.equal(d.regla_id, "R04");
  assert.equal(d.urgencia, "P3");
  assert.deepEqual(errs(d, schemaRespuesta), []);
});

test("negativo: una salida con origen OSM NO pasa (control del validador de GATE)", () => {
  const malo = structuredClone(fixtures[0].data.salida_esperada);
  malo.accion_primaria.canal.origen_catalogo = "cai_candidatos_osm";
  // debe fallar el enum del schema
  assert.notEqual(errs(malo, schemaRespuesta).length, 0, "el schema debe rechazar origen OSM");
});
import "../eval/casos.test.mjs"; // 60 casos del banco + variantes + guardia de salida
import "./gemini-adapter.test.mjs"; // adaptador Gemini con fetch falso
import "./openai-adapter.test.mjs"; // adaptador GPT-6 Luna con fetch falso
import "../servicio/servidor.test.mjs"; // servicio HTTP /v1/desi/procesar
import "../servicio/borrador.test.mjs"; // borrador al correo de la persona + Editar + fallos del front (13-dic)
import "./jev-adapter.test.mjs"; // clasificador Jev (TypeSafe) con fetch falso
import "../croma/precargar.test.mjs"; // Croma: precarga con respuestas simuladas + caché en Desi
import "./escalamiento.test.mjs"; // escalamiento "la policía ya vino" + datos solo cuando hacen falta
import "./puertas.test.mjs"; // 6 puertas del reto: conciliación previa, sin certeza, base legal, % sobre el banco
