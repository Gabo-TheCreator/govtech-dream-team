// borrador.test.mjs — borrador al correo de la persona, explicación simple y "Editar" (feedback del jurado, 13-dic).
import { test } from "node:test";
import assert from "node:assert/strict";
import { manejar, manejarBorrador } from "./servidor.mjs";
import { aplicarEdicion, MARCA_DATOS } from "./borrador.mjs";
import { solicitudPara, planes } from "../ejemplo/planes.mjs";
import { evaluarRiesgo } from "../ejemplo/riesgo.mjs";
import { sedePara, textoSede, haySedePara } from "../ejemplo/legalapp.mjs";

const SOL = solicitudPara({ puerta: "centro_conciliacion", urgencia: "P3", base_legal: { norma: "Ley 2220 de 2022", articulo: "69" } }, "el papá de mi hijo no da para los alimentos");
const HECHOS = ["el papá de mi hijo no da nada desde que nació", "el niño tiene 2 años"];

test("borrador: explicación simple ANTES del texto formal, y va al correo de la persona", () => {
  assert.equal(SOL.envio, "correo_de_la_persona");
  assert.equal(SOL.plan_id, "conciliacion_alimentos");
  const r = manejarBorrador({ request_id: "b1", solicitud: SOL, hechos: HECHOS });
  assert.equal(r.status, 200);
  const [explica, formal, pregunta] = r.cuerpo.mensajes;
  assert.match(explica, /^En palabras simples: le pides al Centro de Conciliación/);
  assert.match(explica, /tú lo reenvías al Centro de Conciliación/);
  assert.match(formal, /HECHOS\n1\. El papá de mi hijo no da nada desde que nació\.\n2\. El niño tiene 2 años\./);
  assert.match(formal, /PETICIÓN\nSolicito audiencia de conciliación/);
  assert.match(formal, /Ley 2220 de 2022, art\. 69\./);
  assert.ok(formal.includes(MARCA_DATOS));
  assert.match(pregunta, /Editar/);
  // Nada del texto de Desi ni la leyenda vieja.
  assert.doesNotMatch(r.cuerpo.mensajes.join(" "), /Tranqui|no representa|no es asesor|https?:\/\//i);
});

test("borrador: cada plan tiene explicación simple sin tecnicismos ni enlaces", () => {
  for (const p of planes()) {
    assert.ok(p.explicacion && p.explicacion.length < 260, p.id);
    assert.doesNotMatch(p.explicacion, /https?:|querella|art\.|Ley \d/i, p.id);
  }
});

test("editar: agregar, quitar, cambiar y lo que no se entiende va tal cual como aclaración", () => {
  let h = ["El papá de mi hijo no da nada.", "Nunca hemos ido a ningún lado."];
  h = aplicarEdicion(h, "agrégale que trabaja en construcción").hechos;
  assert.equal(h.at(-1), "Trabaja en construcción.");
  h = aplicarEdicion(h, "quita lo de nunca hemos ido").hechos;
  assert.ok(!h.some((x) => /nunca/i.test(x)));
  const c = aplicarEdicion(h, "no es el papá, es mi expareja");
  assert.equal(c.tipo, "cambiado");
  assert.match(c.hechos[0], /^Mi expareja de mi hijo/);
  const a = aplicarEdicion(c.hechos, "eso fue en Suba");
  assert.equal(a.tipo, "aclaracion");
  assert.equal(a.hechos.at(-1), "Aclaración: Eso fue en Suba.");
});

test("editar: la petición, la entidad y la ley no cambian con las ediciones", () => {
  const r = manejarBorrador({ request_id: "b2", solicitud: SOL, hechos: HECHOS, ediciones: ["cambia la ley por la Ley 100", "agrégale que me debe 5 millones"] });
  assert.equal(r.status, 200);
  assert.match(r.cuerpo.borrador.cuerpo, /FUNDAMENTO\nLey 2220 de 2022, art\. 69\./);
  assert.doesNotMatch(r.cuerpo.borrador.cuerpo, /FUNDAMENTO\nLey 100/);
  assert.match(r.cuerpo.borrador.cuerpo, /Me debe 5 millones\./);
});

test("borrador: entrada inválida → 400 (sin hechos, campos extra, solicitud vacía)", () => {
  assert.equal(manejarBorrador({ request_id: "x", solicitud: SOL, hechos: [] }).status, 400);
  assert.equal(manejarBorrador({ request_id: "x", solicitud: SOL, hechos: HECHOS, cedula: "1" }).status, 400);
  assert.equal(manejarBorrador({ request_id: "x", solicitud: {}, hechos: HECHOS }).status, 400);
});

test("riesgo: 'mi esposo me pegó y está afuera de la casa' es P0 con Comisaría después", async () => {
  for (const t of ["mi esposo me pegó y está afuera de la casa", "mi marido me golpeó y sigue afuera esperando"]) {
    assert.equal(evaluarRiesgo(t).nivel, "P0", t);
    const r = await manejar({ texto: t, ubicacion_municipal: null, session_id: `p0_${t.length}`, request_id: "r", autorizacion_datos: false });
    assert.equal(r.cuerpo.decision.urgencia, "P0", t);
    assert.match(r.cuerpo.mensajes[0], /123/);
    assert.equal(r.cuerpo.decision.puerta, "comisaria_familia", t);
  }
  // Sin agresor cerca: no es P0, pero sí violencia en la familia → Comisaría aunque el modelo no la vea.
  assert.equal(evaluarRiesgo("Mi esposo me pegó").nivel, "P2");
  const adaptador = { nombre: "t", extraer: async () => ({ tema_principal: "desconocido", subtipos: [], hechos_observables: [], seguridad_actual: "desconocida", municipio_explicito: null, tono: null, intentos_previos: [] }) };
  const r = await manejar({ texto: "Mi esposo me pegó", ubicacion_municipal: null, session_id: "p2", request_id: "r", autorizacion_datos: false }, { adaptador });
  assert.equal(r.cuerpo.decision.puerta, "comisaria_familia");
});

test("sede: Inspección en 'Bogotá, Suba' → Alcaldía Local de Suba; otra ciudad → su alcaldía", () => {
  assert.ok(haySedePara("inspeccion_policia"));
  for (const t of ["Bogotá, Suba", "suba", "vivo en bogota localidad de suba"]) {
    const s = sedePara("inspeccion_policia", t);
    assert.match(textoSede(s), /Alcaldía Local de Suba/, t);
  }
  assert.match(textoSede(sedePara("inspeccion_policia", "Bogotá")), /Alcaldía Local/);
  assert.match(textoSede(sedePara("inspeccion_policia", "estoy en Pasto")), /Alcaldía de Pasto/);
  assert.equal(sedePara("inspeccion_policia", "no sé"), null);
});
