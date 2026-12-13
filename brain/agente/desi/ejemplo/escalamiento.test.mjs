// escalamiento.test.mjs — premisas del equipo (12-dic): escalar cuando la policía ya
// vino, y pedir datos solo cuando hacen falta (guion = dirección; radicar = identidad).
import { test } from "node:test";
import assert from "node:assert/strict";
import { detectarIntentoPrevio, combinarIntentos } from "./escalamiento.mjs";
import { decidir, OFERTAS } from "./motor-reglas.mjs";
import { CATALOGO } from "./catalogo.mjs";
import { procesar } from "./index.example.mjs";
import { manejar, manejarGuion } from "../servicio/servidor.mjs";
import { guionPolicia } from "../servicio/guion.mjs";

const RUIDO = {
  tema_principal: "convivencia_ruido_vecinos", municipio_explicito: "Bogotá", senal_peligro_actual: false,
  faltantes_decisivos: [], tono: null, contiene_datos_personales: false,
};
const entrada = (texto) => ({ texto, ubicacion_municipal: null, session_id: "s", request_id: "r", autorizacion_datos: false });

test("detector: reconoce que ya acudió a la policía; nunca afirma 'no'", () => {
  for (const t of ["La policía ya vino 3 veces y no puede hacer más", "Ya llamé al 123 dos veces", "Ya vinieron los del cuadrante y nada", "la patrulla pasó anoche y siguen"]) {
    assert.equal(detectarIntentoPrevio(t), "si", t);
  }
  for (const t of ["mi vecino pone música a todo volumen", "todavía no he llamado a la policía", "pasó la tarde y el ruido sigue"]) {
    assert.equal(detectarIntentoPrevio(t), "desconocido", t);
  }
  assert.equal(combinarIntentos("no", "si"), "si");
  assert.equal(combinarIntentos(undefined, "desconocido"), "desconocido");
});

test("motor: ruido por primera vez -> guía + 123 en Bogotá + oferta de guion (solo dirección)", () => {
  const d = decidir(RUIDO);
  assert.equal(d.regla_id, "R04");
  assert.equal(d.pregunta, OFERTAS.guion);
  assert.doesNotMatch(d.pregunta, /c[eé]dula|nombre/i);
  assert.ok(d.acciones_secundarias.some((a) => a.tipo === "reportar_en_curso" && a.canal.canal_target === "123"));
  const fuera = decidir({ ...RUIDO, municipio_explicito: null });
  assert.equal(fuera.acciones_secundarias[0].canal.canal_target, "123", "el 123 es nacional: se da aunque no sepamos el municipio");
});

test("motor: la policía ya vino -> querella ante la Inspección y luego Personería", () => {
  const d = decidir({ ...RUIDO, intentos_previos: "si" });
  assert.equal(d.ruta_id, "convivencia_querella_inspeccion");
  assert.equal(d.accion_primaria.tipo, "generar_borrador");
  assert.equal(d.pregunta, OFERTAS.querella);
  assert.match(d.fuentes[0].url, /gestornormativo\/norma\.php\?i=80538$/);
  assert.equal(d.acciones_secundarias[0].canal.canal_target, "https://www.personeriabogota.gov.co");
  const otro = decidir({ ...RUIDO, municipio_explicito: "Chocontá", intentos_previos: "si" });
  assert.equal(otro.acciones_secundarias[0].canal.modo_accion, "instruccion", "fuera de Bogotá no se inventa URL");
});

test("motor: el catálogo es inyectable (mañana ClickHouse con la misma forma)", () => {
  const propio = { ...CATALOGO, ruido: () => ({ ...CATALOGO.ruido(), ruta_id: "ruido_desde_otra_fuente" }) };
  assert.equal(decidir(RUIDO, { catalogo: propio }).ruta_id, "ruido_desde_otra_fuente");
  assert.equal(decidir(RUIDO).ruta_id, "convivencia_ruido_policia");
});

test("pipeline + servicio: los dos flujos pasan la guardia y no piden cédula de entrada", async () => {
  const uno = await manejar(entrada("Mi vecino pone música a todo volumen de madrugada, vivo en Kennedy, Bogotá"));
  assert.equal(uno.status, 200);
  assert.equal(uno.cuerpo.decision.uso_plantilla, false);
  assert.doesNotMatch(uno.cuerpo.mensajes[0], /c[eé]dula/i);
  assert.match(uno.cuerpo.mensajes[0], /llama al 123/);
  const dos = await manejar(entrada("El vecino lleva 3 días con música a todo volumen en Bogotá, la policía ya vino 3 veces y no puede hacer más"));
  assert.equal(dos.cuerpo.decision.uso_plantilla, false);
  assert.match(dos.cuerpo.mensajes[0], /querella ante la Inspección de Policía/);
  assert.match(dos.cuerpo.mensajes[0], /Personería/);
  const d = await procesar(entrada("la policía ya vino y siguen con la música, Bogotá"), {
    adaptador: { extraer: async () => ({ ...RUIDO, intentos_previos: "desconocido" }) },
  });
  assert.equal(d.ruta_id, "convivencia_querella_inspeccion", "el detector local escala aunque el modelo no lo vea");
});

test("guion: solo con dirección; no acepta cédula ni nombre", () => {
  const g = guionPolicia({ direccion: "Calle 45 # 12-30, Kennedy", reiterado: true });
  assert.match(g.texto, /Calle 45 # 12-30, Kennedy/);
  assert.match(g.texto, /Ya han venido antes/);
  assert.equal(guionPolicia({ direccion: "" }), null);
  assert.equal(guionPolicia({ direccion: "x".repeat(500) }), null);
  assert.doesNotMatch(guionPolicia({ direccion: "Cra 7 <script>" }).texto, /<script>/);
  assert.equal(manejarGuion({ request_id: "r", direccion: "Calle 1" }).status, 200);
  assert.equal(manejarGuion({ request_id: "r", direccion: "Calle 1", cedula: "1012345678" }).status, 400);
  assert.equal(manejarGuion({ request_id: "r" }).status, 400);
});
