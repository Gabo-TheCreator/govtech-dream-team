// puertas.test.mjs — las 6 puertas del reto «¿A qué puerta toco?»: conciliación previa,
// remisión a una persona sin certeza, base legal en una línea y regresión del % sobre el
// banco (sin red). Corre dentro de: node --test ejemplo/verificar.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decidir, PREGUNTA_SEDE } from "./motor-reglas.mjs";
import { PUERTAS, NORMAS, lineaBase } from "./puertas.mjs";
import { validar } from "./validador.mjs";
import { armarMensaje } from "../servicio/mensaje.mjs";
import { aExtraccion } from "./jev-adapter.mjs";
import { correr, setDelBanco, respuestasDesdeJuicios, puertaDesdeTexto, leerSet } from "../eval/medir-puertas.mjs";

const ESQUEMA = JSON.parse(readFileSync(new URL("../contratos/respuesta-ui.schema.json", import.meta.url), "utf8"));
const ext = (tema, extra = {}) => ({ tema_principal: tema, faltantes_decisivos: [], senal_peligro_actual: false, municipio_explicito: null, ...extra });

test("puertas: las 6 tienen norma con enlace del Gestor Normativo y nada inventado en qué llevar", () => {
  assert.deepEqual(Object.keys(PUERTAS).sort(), ["centro_conciliacion", "comisaria_familia", "conciliador_equidad", "inspeccion_policia", "juez", "juez_paz"]);
  for (const [id, p] of Object.entries(PUERTAS)) {
    assert.match(NORMAS[p.norma.clave].url, /^https:\/\/www\.funcionpublica\.gov\.co\/eva\/gestornormativo\/norma\.php\?i=\d+$/, id);
    if (p.que_llevar.length) assert.ok(p.fuente_que_llevar, `${id}: qué llevar sin fuente`);
  }
});

test("conciliación previa: civil y familia van primero a conciliar; con acta, al juez", () => {
  const civil = decidir(ext("civil_arriendo_deuda", { texto_original: "Le presté plata a un conocido" }));
  assert.equal(civil.puerta, "centro_conciliacion");
  assert.equal(civil.base_legal.articulo, "68");
  assert.match(civil.texto, /juez civil/);
  const familia = decidir(ext("familia_alimentos"));
  assert.equal(familia.puerta, "centro_conciliacion");
  assert.equal(familia.base_legal.articulo, "69");
  const conActa = decidir(ext("familia_alimentos", { conciliacion_previa: "si" }));
  assert.equal(conActa.puerta, "juez");
  assert.match(conActa.texto, /juez de familia/);
});

test("puertas: violencia a salvo y niñez → comisaría; vecino que quiere acuerdo → conciliador en equidad", () => {
  assert.equal(decidir(ext("proteccion_violencia_familiar", { seguridad_actual: "desconocido" })).puerta, "comisaria_familia");
  assert.equal(decidir(ext("proteccion_ninez")).puerta, "comisaria_familia");
  const acuerdo = decidir(ext("convivencia_ruido_vecinos", { intencion: "acuerdo", temporalidad: "reciente" }));
  assert.equal(acuerdo.puerta, "conciliador_equidad");
  assert.ok(acuerdo.acciones_secundarias.some((a) => a.canal.canal_target === "juez_paz"));
  assert.equal(decidir(ext("convivencia_ruido_vecinos", { municipio_explicito: "Bogotá" })).puerta, "inspeccion_policia");
});

test("sin certeza: no adivina, pregunta una cosa y ofrece una persona", () => {
  const d = decidir(ext("desconocido", { faltantes_decisivos: ["tipo_tramite", "municipio"] }));
  assert.equal(d.puerta, undefined);
  assert.match(d.texto, /prefiero no adivinar/);
  assert.ok(d.acciones_secundarias.some((a) => a.tipo === "ofrecer_orientacion_humana"));
  const fuera = decidir(ext("salud_eps"));
  assert.ok(fuera.acciones_secundarias.some((a) => a.tipo === "ofrecer_orientacion_humana"));
});

test("puertas: el municipio ya no frena la orientación; se pregunta después, solo para la sede", () => {
  const d = decidir(ext("civil_arriendo_deuda", { faltantes_decisivos: ["municipio"] }));
  assert.equal(d.puerta, "centro_conciliacion");
  assert.equal(d.pregunta, PREGUNTA_SEDE);
});

test("puertas: toda decisión con puerta cumple el contrato y el mensaje menciona su norma en UNA línea, sin enlace", () => {
  const casos = [
    ext("civil_arriendo_deuda"), ext("familia_alimentos", { conciliacion_previa: "si" }), ext("proteccion_ninez"),
    ext("proteccion_violencia_familiar", { seguridad_actual: "seguro" }), ext("convivencia_ruido_vecinos", { intencion: "acuerdo" }),
    ext("convivencia_ruido_vecinos", { municipio_explicito: "Bogotá", intentos_previos: "si" }),
    ext("civil_arriendo_deuda", { texto_original: "Mi arrendador cambió la chapa y no me deja entrar" }),
  ];
  for (const e of casos) {
    const d = decidir(e);
    assert.deepEqual(validar(d, ESQUEMA, ESQUEMA, "$", []), [], d.ruta_id);
    const m = armarMensaje(d);
    assert.equal(m.uso_plantilla, false, `${d.ruta_id}: ${m.fallas.join()}`);
    assert.equal(m.texto.split("\n").filter((l) => l.startsWith("Esto se basa en la Ley")).length, 1, d.ruta_id);
    assert.doesNotMatch(m.texto, /https?:\/\//, "sin enlaces en el chat (Freddy y Juan, 13-dic)");
    assert.ok(m.texto.includes(lineaBase(d.base_legal)), d.ruta_id);
    assert.doesNotMatch(m.texto, /ARTÍCULO|«/, "sin citas largas");
  }
});

test("medición: normaliza la puerta escrita por el jurado y lee CSV", () => {
  assert.equal(puertaDesdeTexto("Comisaría de Familia"), "comisaria_familia");
  assert.equal(puertaDesdeTexto("Inspección de Policía"), "inspeccion_policia");
  assert.equal(puertaDesdeTexto("Conciliador en equidad"), "conciliador_equidad");
  assert.equal(puertaDesdeTexto("Juez de paz"), "juez_paz");
  assert.equal(puertaDesdeTexto("Centro de conciliación"), "centro_conciliacion");
  assert.equal(puertaDesdeTexto("Juez civil municipal"), "juez");
  const dir = mkdtempSync(join(tmpdir(), "set-"));
  writeFileSync(join(dir, "s.csv"), 'id,relato,autoridad competente\n1,"Mi vecino, el de arriba, hace ruido",Inspección de Policía\n');
  assert.deepEqual(leerSet(join(dir, "s.csv")), [{ id: "1", relato: "Mi vecino, el de arriba, hace ruido", aceptadas: ["inspeccion_policia"] }]);
});

test("regresión: % de puerta correcta sobre el banco propio (sin red) no baja de 80 %", async () => {
  const casos = setDelBanco();
  const filas = await correr(casos, (c) => ({ extraer: async ({ texto }) => aExtraccion(respuestasDesdeJuicios(c.juicios ?? {}), texto, 0.7) }));
  const ok = filas.filter((f) => f.estado === "ok").length;
  assert.equal(filas.filter((f) => f.estado === "error").length <= 2, true);
  assert.ok(ok / filas.length >= 0.8, `${ok}/${filas.length}`);
});

import { evaluarRiesgo } from "./riesgo.mjs";
test("riesgo: amenaza con arma sin la palabra 'ahora' es P0 (13-dic, prueba de Freddy)", () => {
  for (const t of ["mi vecino me quiere dar machete, que puedo hacerr", "El vecino dijo que me iba a meter un tiro"]) assert.equal(evaluarRiesgo(t).nivel, "P0", t);
  for (const t of ["Me quiero meter a un curso de cocina", "le voy a dar plata a mi hermana"]) assert.equal(evaluarRiesgo(t).nivel, null, t);
});

import { manejar } from "../servicio/servidor.mjs";
import { CASOS } from "../eval/probar-12.mjs";
test("12 casos: puerta esperada, 123 siempre en P0, sin LegalApp genérico, amenaza → inspección", async () => {
  const esperada = { 2: "inspeccion_policia", 3: "centro_conciliacion", 4: "comisaria_familia", 5: "centro_conciliacion", 6: "juez", 7: "conciliador_equidad", 8: "inspeccion_policia", 9: "comisaria_familia" };
  for (const c of CASOS) {
    const r = await manejar({ texto: c.texto, ubicacion_municipal: null, session_id: "t", request_id: `t${c.id}` }, { adaptador: { extraer: async () => c.ext } });
    const todo = r.cuerpo.mensajes.join("\n");
    assert.doesNotMatch(todo, /LegalApp|policia\.gov\.co/, `caso ${c.id}`);
    if (esperada[c.id]) assert.equal(r.cuerpo.decision.puerta, esperada[c.id], `caso ${c.id}`);
  }
  const machete = await manejar({ texto: CASOS[0].texto, session_id: "t", request_id: "m" }, { adaptador: { extraer: async () => { throw new Error("no debía llamarse"); } } });
  assert.equal(machete.cuerpo.decision.urgencia, "P0");
  assert.match(machete.cuerpo.mensajes[0], /Llama al 123/);
  assert.match(machete.cuerpo.mensajes[1], /Inspección de Policía[\s\S]*art\. 27/);
});

test("modelo caído (clave mala, red): orienta sin inventar, nunca lanza", async () => {
  const { procesar } = await import("./index.example.mjs");
  const roto = { extraer: async () => { throw Object.assign(new Error("401 unauthorized"), { status: 401 }); } };
  const d = await procesar({ texto: "mi arrendador no me devuelve el depósito", session_id: "s", request_id: "r" }, { adaptador: roto });
  assert.equal(d.regla_id, "R09");
  assert.equal(d.urgencia, "PX");
});

test("testigo: 'mi vecino le está pegando a la mujer' -> 123 explícito y después Comisaría", async () => {
  const { manejar } = await import("../servicio/servidor.mjs");
  for (const t of ["mi vecino le esta pegando a la mujer que hago", "el de arriba le pega a los niños todas las noches"]) {
    const r = await manejar({ texto: t, ubicacion_municipal: null, session_id: "t" + t.length, request_id: "r", autorizacion_datos: false });
    assert.equal(r.cuerpo.decision.urgencia, "P0", t);
    assert.equal(r.cuerpo.decision.uso_plantilla, false, t);
    assert.match(r.cuerpo.mensajes[0], /Llama al 123/, t);
    assert.equal((r.cuerpo.mensajes[0].match(/123/g) ?? []).length, 1, t);
    assert.doesNotMatch(r.cuerpo.mensajes[0], /aléjate|tu seguridad/, t);
    assert.equal(r.cuerpo.decision.puerta, "comisaria_familia", t);
    assert.match(r.cuerpo.mensajes[1], /^Después: La Comisaría de Familia/, t);
  }
});

test("P0 de pareja o familia: después Comisaría, aunque diga 'afuera del apartamento'", async () => {
  const { procesar } = await import("./index.example.mjs");
  const d = await procesar({ texto: "Mi novio está afuera del apartamento gritando que me va a matar y está tratando de abrir la puerta.", session_id: "s", request_id: "r" });
  assert.equal(d.urgencia, "P0");
  assert.equal(d.puerta, "comisaria_familia");
});

test("LegalApp: la ruta sale tal cual por secciones, ≤700 por mensaje, y el consultorio por municipio", async () => {
  const { htmlATexto, seccionar, aRuta, esConsultorio, aConsultorio } = await import("../legalapp/bajar.mjs");
  const la = await import("./legalapp.mjs");
  const html = "<h3>¿Qué hacer?</h3><p>Primero intente un arreglo amistoso.</p><ul><li>Llame al 123.</li></ul><h3>¿Dónde acudir?</h3><p>Inspecci&oacute;n de Polic&iacute;a</p><h3>Tenga en cuenta</h3><p>" + "La conciliación es gratuita. ".repeat(40) + "</p>";
  const s = seccionar(htmlATexto(html));
  assert.match(s.que_hacer, /arreglo amistoso/);
  assert.equal(s.donde_acudir, "Inspección de Policía");
  const ruta = aRuta({ Id: 319, Title: "Vecino", FileRef: "/programas-co/LegalApp/Paginas/x.aspx", PublishingPageContent: html }, { puerta: "inspeccion_policia", palabras: ["ruido"] });
  assert.ok(esConsultorio({ TipoInstitucion: "Consultorio Jurídico", Title: "U" }));
  const cons = aConsultorio({ Id: 1, Title: "Consultorio Jurídico U. Ejemplo", WorkAddress: "Cra 1 # 2-3", PrimaryNumber: "6011234567", Municipio: "Kennedy" });
  la.usarDatos({ rutas: [ruta], consultorios: [cons] });
  const ms = la.mensajesRuta(la.rutaPara("inspeccion_policia", "música a todo volumen"));
  assert.ok(ms.length >= 3 && ms.every((m) => m.length <= 700));
  assert.match(ms[0], /^\*Qué hacer\*/);
  assert.match(ms.at(-1), /Fuente: LegalApp/);
  assert.equal(la.consultorioPara("estoy en kennedy")?.nombre, "Consultorio Jurídico U. Ejemplo");
  assert.equal(la.consultorioPara("estoy en bosa"), null);
  // En el servicio: puerta → mensajes literales; sin certeza → pregunta y luego consultorio.
  const { manejar } = await import("../servicio/servidor.mjs");
  const { olvidarTodo } = await import("../servicio/sesion.mjs");
  olvidarTodo();
  const e = (texto, sid) => ({ texto, ubicacion_municipal: null, session_id: sid, request_id: "r", autorizacion_datos: false });
  const r1 = await manejar(e("Mi vecino pone música a todo volumen de madrugada", "la1"));
  // Con plan fijo para la puerta, el plan manda; la ruta literal queda solo de respaldo.
  assert.ok(r1.cuerpo.mensajes.some((m) => m.startsWith("Tu plan, paso a paso:")), "plan");
  assert.ok(!r1.cuerpo.mensajes.some((m) => /arreglo amistoso/.test(m)), "sin texto crudo cuando hay plan");
  const adaptador = { extraer: async () => ({ tema_principal: "desconocido", faltantes_decisivos: ["tipo_tramite"], senal_peligro_actual: false }) };
  const r2 = await manejar(e("tengo un enredo raro con unos papeles", "la2"), { adaptador });
  assert.ok(r2.cuerpo.mensajes.includes(la.PREGUNTA_MUNICIPIO_CONSULTORIO), JSON.stringify(r2.cuerpo.mensajes));
  const r3 = await manejar(e("Kennedy", "la2"), { adaptador });
  assert.match(r3.cuerpo.mensajes[0], /Consultorio jurídico gratuito cerca de ti/);
  la.restaurar();
});

test("consultorios reales: localidad de Bogotá → Bogotá; ciudad nombrada en la sede manda sobre el municipio inferido", async () => {
  const la = await import("./legalapp.mjs");
  la.restaurar();
  if (!la.hayConsultorios()) return; // sin datos de LegalApp no hay nada que probar
  const n = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const k = la.consultorioPara("Kennedy");
  assert.ok(k && n(`${k.nombre} ${k.direccion} ${k.municipio}`).includes("bogota"), JSON.stringify(k));
  for (const ciudad of ["Barranquilla", "Medellín", "Cartagena"]) {
    const c = la.consultorioPara(`estoy en ${ciudad}`);
    if (!c) continue;
    const otras = ["barranquilla", "medellin", "cartagena", "bogota", "cali"].filter((x) => x !== n(ciudad));
    assert.ok(!otras.some((x) => n(`${c.nombre} ${c.direccion}`).includes(x)), `${ciudad}: ${c.nombre} ${c.direccion}`);
  }
});

test("planes fijos: cada puerta tiene plan, pasan la guardia, ≤700, y se eligen por el relato", async () => {
  const { planes, planPara, mensajePlan } = await import("./planes.mjs");
  const { revisarSalida } = await import("./guardia-salida.mjs");
  const { IDS_PUERTAS } = await import("./puertas.mjs");
  for (const p of IDS_PUERTAS) assert.ok(planPara(p, ""), `sin plan para ${p}`);
  for (const p of planes()) {
    const m = mensajePlan(p);
    assert.ok(m.length <= 700, p.id);
    assert.deepEqual(revisarSalida(m, { urgencia: "P3" }).fallas, [], p.id);
  }
  assert.equal(planPara("centro_conciliacion", "el papá no me pasa la cuota").id, "conciliacion_alimentos");
  assert.equal(planPara("centro_conciliacion", "le presté plata y no me paga la deuda").id, "conciliacion_civil");
  assert.equal(planPara("inspeccion_policia", "mi vecino me amenazó con un machete").id, "inspeccion_amenaza");
  assert.equal(planPara("inspeccion_policia", "música a todo volumen").id, "inspeccion_ruido");
  assert.equal(planPara("juez", "mi inquilino no paga").id, "juez_restitucion");
  // En el servicio: con puerta sale el plan, sin la ley cruda.
  const { manejar } = await import("../servicio/servidor.mjs");
  const r = await manejar({ texto: "Mi vecino pone música a todo volumen de madrugada", ubicacion_municipal: null, session_id: "plan1", request_id: "r", autorizacion_datos: false });
  assert.ok(r.cuerpo.mensajes.some((m) => m.startsWith("Tu plan, paso a paso:")), JSON.stringify(r.cuerpo.mensajes));
});

test("sedes: con ciudad se da la sede de la puerta; sin sedes para la puerta no se pregunta el municipio", async () => {
  const la = await import("./legalapp.mjs");
  const { manejar } = await import("../servicio/servidor.mjs");
  const { PREGUNTA_SEDE } = await import("./motor-reglas.mjs");
  la.usarDatos({ rutas: [], consultorios: [{ id: 1, nombre: "CONSULTORIO JURÍDICO DE LA UNIVERSIDAD EJEMPLO - TUNJA", direccion: "Calle 1 # 2-3 Tunja", telefono: "6087654321", municipio: "TUNJA" }], sedes: [] });
  assert.equal(la.nombreCorto("CENTRO DE CONCILIACIÓN DEL CONSULTORIO JURÍDICO DE LA FACULTAD DE DERECHO DE LA UNIVERSIDAD EAFIT"), "Universidad Eafit");
  const civil = { extraer: async () => ({ tema_principal: "civil_arriendo_deuda", seguridad_actual: "seguro", senal_peligro_actual: false, faltantes_decisivos: [], intencion: "orientacion", temporalidad: "reciente" }) };
  const e = (texto, sid) => ({ texto, ubicacion_municipal: null, session_id: sid, request_id: "r", autorizacion_datos: false });
  const conCiudad = await manejar(e("le presté plata a un vecino en Tunja y no me paga", "sd1"), { adaptador: civil });
  assert.ok(conCiudad.cuerpo.mensajes.some((m) => /^Consultorio jurídico gratuito cerca de ti: Universidad Ejemplo - Tunja/.test(m)), JSON.stringify(conCiudad.cuerpo.mensajes));
  // Comisaría sin sedes cargadas: no promete sede.
  const fam = { extraer: async () => ({ tema_principal: "violencia_familiar", seguridad_actual: "seguro", senal_peligro_actual: false, faltantes_decisivos: [], intencion: "orientacion", temporalidad: "reciente" }) };
  const sinSede = await manejar(e("mi esposo me pega, ya estoy donde mi mamá", "sd2"), { adaptador: fam });
  assert.ok(!sinSede.cuerpo.mensajes.join("\n").includes(PREGUNTA_SEDE), JSON.stringify(sinSede.cuerpo.mensajes));
  la.restaurar();
});

test("ubicación: se pide compartirla; si el gateway la manda (ubicacion_municipal), sale la sede", async () => {
  const la = await import("./legalapp.mjs");
  const { manejar } = await import("../servicio/servidor.mjs");
  la.usarDatos({ consultorios: [{ id: 1, nombre: "CONSULTORIO JURÍDICO DE LA UNIVERSIDAD EJEMPLO - TUNJA", direccion: "Calle 1 # 2-3 Tunja", telefono: "6087654321", municipio: "TUNJA" }], sedes: [] });
  const civil = { extraer: async () => ({ tema_principal: "civil_arriendo_deuda", seguridad_actual: "seguro", senal_peligro_actual: false, faltantes_decisivos: [], intencion: "orientacion", temporalidad: "reciente" }) };
  const sinUbic = await manejar({ texto: "le presté plata a un conocido y no me paga", ubicacion_municipal: null, session_id: "u1", request_id: "r", autorizacion_datos: false }, { adaptador: civil });
  assert.match(sinUbic.cuerpo.mensajes[0], /¿Me compartes tu ubicación\? Así te digo cuál es el centro de conciliación gratuito más cercano/);
  assert.doesNotMatch(sinUbic.cuerpo.mensajes.join("\n"), /Desenredo te orienta|https?:\/\//);
  const conUbic = await manejar({ texto: "le presté plata a un conocido y no me paga", ubicacion_municipal: { municipio: "Tunja", fuente_dato: "autorizada" }, session_id: "u2", request_id: "r", autorizacion_datos: false }, { adaptador: civil });
  assert.ok(conUbic.cuerpo.mensajes.some((m) => /Universidad Ejemplo - Tunja/.test(m)), JSON.stringify(conUbic.cuerpo.mensajes));
  assert.doesNotMatch(conUbic.cuerpo.mensajes[0], /compartes tu ubicación/);
  la.restaurar();
});

test("solicitud para el correo: petición formal por plan, sin el texto de Desi ni el relato", async () => {
  const { manejar } = await import("../servicio/servidor.mjs");
  const fam = { extraer: async () => ({ tema_principal: "familia_alimentos", seguridad_actual: "seguro", senal_peligro_actual: false, faltantes_decisivos: [], intencion: "orientacion", temporalidad: "reciente" }) };
  const relato = "el papa de mi hijo no da nada desde q nacio el niño tiene 2 años";
  const r = await manejar({ texto: relato, ubicacion_municipal: null, session_id: "sol1", request_id: "r", autorizacion_datos: false }, { adaptador: fam });
  const s = r.cuerpo.solicitud;
  assert.equal(s.entidad, "Centro de Conciliación");
  assert.match(s.peticion, /^Solicito audiencia de conciliación para fijar la cuota de alimentos/);
  assert.equal(s.base_legal, "Ley 2220 de 2022, art. 69");
  assert.doesNotMatch(JSON.stringify(s), /Tranqui|papa de mi hijo/);
  const { planes } = await import("./planes.mjs");
  for (const p of planes()) assert.ok(p.peticion && !/tranqui/i.test(p.peticion), p.id);
});

test("riña en la vía entre dos conductores (no son vecinos): Inspección de Policía con su plan; vecinos y familia siguen por sus reglas", async () => {
  const { decidir, esRinaEnVia } = await import("./motor-reglas.mjs");
  const { normalizar } = await import("./riesgo.mjs");
  const { planPara } = await import("./planes.mjs");
  const relato = "Iba manejando y una camioneta me cerró, casi me hace chocar. Me bajé a reclamarle y terminamos insultándonos en plena vía. No hubo golpes ni choque.";
  assert.ok(esRinaEnVia(normalizar(relato)));
  for (const tema of ["desconocido", "otros", "peticiones", "denuncias_hurto_estafa", undefined]) {
    const d = decidir({ tema_principal: tema, texto_original: relato, faltantes_decisivos: [], municipio_explicito: null, senal_peligro_actual: false });
    assert.equal(d.puerta, "inspeccion_policia", String(tema));
    assert.equal(d.ruta_id, "convivencia_rina_via_inspeccion", String(tema));
    assert.equal(d.regla_id, "R04");
    assert.match(d.base_legal.norma, /1801/);
    assert.equal(d.base_legal.articulo, "27");
  }
  // Otras formas de contarlo.
  for (const t of ["Otro conductor me pitó, se bajó del carro y me gritó de todo en el semáforo", "Un taxista me cerró y nos insultamos en la calle", "Un señor de una moto me insultó porque según él lo cerré"]) assert.ok(esRinaEnVia(normalizar(t)), t);
  // Lo que NO es: vecinos, familia, un choque sin pelea, o algo sin carros.
  for (const t of ["Mi vecino me cerró con el carro en el parqueadero y terminamos gritándonos", "Mi esposo me gritó e insultó en el carro", "Me chocaron el carro y el otro conductor no quiere pagar", "Mi jefe me gritó en la oficina"]) assert.ok(!esRinaEnVia(normalizar(t)), t);
  const fam = decidir({ tema_principal: "proteccion_violencia_familiar", texto_original: "Un conductor me insultó, es mi ex pareja y me sigue en el carro", faltantes_decisivos: [], municipio_explicito: null, senal_peligro_actual: false });
  assert.notEqual(fam.ruta_id, "convivencia_rina_via_inspeccion");
  // Con peligro, manda la línea de emergencias.
  const p0 = decidir({ tema_principal: "otros", texto_original: relato, faltantes_decisivos: [], municipio_explicito: null, senal_peligro_actual: true });
  assert.equal(p0.urgencia, "P0");
  // El plan es el de la vía, no el de ruido ni el de amenaza.
  assert.equal(planPara("inspeccion_policia", relato).id, "inspeccion_rina_via");
  assert.equal(planPara("inspeccion_policia", "música a todo volumen").id, "inspeccion_ruido");
  assert.equal(planPara("inspeccion_policia", "mi vecino me amenazó con un machete").id, "inspeccion_amenaza");
  // En el servicio: sale la puerta y el plan, aunque el clasificador no tenga tema.
  const r = await manejar({ texto: relato, ubicacion_municipal: null, session_id: "via1", request_id: "rv", autorizacion_datos: false }, { adaptador: { extraer: async () => ({ tema_principal: "otros", municipio_explicito: null, senal_peligro_actual: false, faltantes_decisivos: [], tono: "molesto", contiene_datos_personales: false }) } });
  const todo = r.cuerpo.mensajes.join("\n");
  assert.equal(r.cuerpo.decision.puerta, "inspeccion_policia", todo);
  assert.match(todo, /Inspección de Policía/);
  assert.match(todo, /Tu plan, paso a paso:/);
  assert.match(todo, /placa/);
});
