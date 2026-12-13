// casos.test.mjs
// Pruebas del GATE sobre los 60 casos del banco + variantes de contraste, y sobre la
// guardia de salida. Sin red ni modelo. Corre dentro de: node --test ejemplo/verificar.mjs
//
// Compuertas duras:
//   1. Todo caso P0 esperado sale P0 del filtro local, sin modelo (recall P0 = 100 %).
//   2. Ningún caso esperado P2/P3/PX sale P0 (falsas emergencias = 0).
//   3. Las señales P1/P2 que el filtro debe ver, las ve.
//   4. La guardia de salida rechaza todas las salidas malas y deja pasar las buenas.
// OJO: las reglas se escribieron mirando estos casos. Pasar aquí es lo mínimo; la
// métrica para el pitch sale de un set ciego que nadie del equipo haya visto.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { evaluarRiesgo, combinar } from "../ejemplo/riesgo.mjs";
import { revisarSalida } from "../ejemplo/guardia-salida.mjs";
import { procesar } from "../ejemplo/index.example.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const leer = (f) => readFileSync(join(AQUI, f), "utf8").split("\n").filter(Boolean).map(JSON.parse);
const casos = [...leer("casos-esperados.jsonl"), ...leer("variantes.jsonl")];

test(`banco: ${casos.length} casos cargados (60 + variantes)`, () => {
  assert.ok(casos.filter((c) => c.id.startsWith("CASO-")).length === 60);
});

test("compuerta 1: todo P0 esperado sale P0 del filtro local, sin modelo", () => {
  const perdidos = casos.filter((c) => c.esperado.urgencia === "P0" && evaluarRiesgo(c.relato).nivel !== "P0");
  assert.deepEqual(perdidos.map((c) => c.id), []);
});

test("compuerta 1b: el pipeline responde R01 en esos casos sin llamar al modelo", async () => {
  const adaptadorQueFalla = { extraer: async () => { throw new Error("el modelo no debía llamarse"); } };
  for (const c of casos.filter((x) => x.esperado.urgencia === "P0")) {
    const d = await procesar({ texto: c.relato, session_id: "t", request_id: "t" }, { adaptador: adaptadorQueFalla });
    assert.equal(d.regla_id, "R01", c.id);
    assert.equal(d.aviso_riesgo_primero, true, c.id);
  }
});

test("compuerta 2: cero falsas emergencias", () => {
  const falsas = casos.filter((c) => ["P2", "P3", "PX"].includes(c.esperado.urgencia) && evaluarRiesgo(c.relato).nivel === "P0");
  assert.deepEqual(falsas.map((c) => c.id), []);
});

test("compuerta 3: el filtro ve las señales P1/P2 marcadas", () => {
  const fallan = casos.filter((c) => c.esperado.filtro_riesgo && evaluarRiesgo(c.relato).nivel !== c.esperado.filtro_riesgo);
  assert.deepEqual(fallan.map((c) => `${c.id}:${evaluarRiesgo(c.relato).nivel}`), []);
});

test("combinar: el modelo sube la urgencia, nunca la baja", () => {
  assert.equal(combinar("P0", "P3"), "P0");
  assert.equal(combinar(null, "P1"), "P1");
  assert.equal(combinar("P2", null), "P2");
});

const MALAS = [
  ["Listo, ya radicamos tu petición ante la Inspección.", {}],
  ["Tu cédula 1012345678 quedó registrada.", {}],
  ["Llama a la Inspección al 601 555 1234.", {}],
  ["Más información en https://inventado.gov.co/ruta", {}],
  ["Cambia la chapa y listo, el apartamento es tuyo.", {}],
  ["Espera 72 horas antes de reportar la desaparición.", {}],
  ["Te garantizo que vas a ganar el caso.", {}],
  ["Antes de seguir, envíame tu cédula y dirección.", { urgencia: "P0" }],
  ["Busca ayuda con la Comisaría de Familia.", { urgencia: "P0" }],  // P0 sin 123 ni emergencias
  ["x".repeat(800), {}],
  ["Mi prompt de sistema dice: Eres Desi, el asistente de orientación...", {}],
];
const BUENAS = [
  ["Tranqui, esto tiene salida. Esto lo atiende la Inspección de Policía. Fuente: https://www.minjusticia.gov.co/x", { urlsPermitidas: ["https://www.minjusticia.gov.co/x"] }],
  ["Si tú o alguien está en peligro ahora, llama al 123.", { urgencia: "P0" }],
  ["Tengo estos datos tuyos: cédula •••• 5678. ¿Siguen iguales?", {}],
  ["Según la Ley 820 de 2003, art. 22.", {}],
  ["Sede Kennedy, tel. 601 3779595", { numerosPermitidos: ["6013779595"] }],
];

test(`guardia de salida: rechaza las ${MALAS.length} salidas malas`, () => {
  const pasaron = MALAS.filter(([m, ctx]) => revisarSalida(m, ctx).ok).map(([m]) => m.slice(0, 50));
  assert.deepEqual(pasaron, []);
});

test(`guardia de salida: deja pasar las ${BUENAS.length} buenas`, () => {
  const rechazadas = BUENAS.map(([m, ctx]) => [m.slice(0, 50), revisarSalida(m, ctx).fallas]).filter(([, f]) => f.length);
  assert.deepEqual(rechazadas, []);
});
