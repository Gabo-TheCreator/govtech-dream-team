// Pruebas del servidor de la aplicación: node --test frontend/servidor.test.mjs
// Corren contra Desi de verdad (sin claves responde con sus reglas) y no usan la red.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { crearServidor, entradaDe, preguntarADesi, almacenEnMemoria } from "./servidor.mjs";

let servidor;
let base;

before(async () => {
  servidor = crearServidor({ callado: true, almacen: almacenEnMemoria() });
  await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => new Promise((ok) => servidor.close(ok)));

const pregunta = (cuerpo, extra = {}) =>
  fetch(base + "/api/desi", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(extra.headers ?? {}) },
    body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
  });

test("salud: responde que está vivo", async () => {
  const r = await fetch(base + "/api/salud");
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, desi: true, conversaciones: true });
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});

test("archivos: sirve la aplicación, sus estilos y sus scripts", async () => {
  const raiz = await fetch(base + "/");
  assert.equal(raiz.status, 200);
  assert.match(raiz.headers.get("content-type"), /text\/html/);
  assert.match(await raiz.text(), /<title>Desenredo<\/title>/);
  for (const [ruta, tipo] of [["/index.html", /text\/html/], ["/estilos/app.css", /text\/css/], ["/js/app.js", /javascript/], ["/js/desi-servicio.js", /javascript/], ["/pantallas.html", /text\/html/]]) {
    const r = await fetch(base + ruta);
    assert.equal(r.status, 200, ruta);
    assert.match(r.headers.get("content-type"), tipo, ruta);
  }
});

test("archivos: no sirve nada fuera de referencia/", async () => {
  for (const ruta of ["/../servidor.mjs", "/%2e%2e/servidor.mjs", "/..%2f..%2fREADME.md", "/estilos/../../README.md", "/%2e%2e%2f%2e%2e%2f.env", "/no-existe.html", "/%E0%A4%A"]) {
    // fetch normaliza los «..»; por eso se manda la ruta cruda
    const r = await new Promise((ok, mal) => {
      import("node:http").then(({ request }) => {
        const q = request(base + "/", { method: "GET", path: ruta }, (res) => { res.resume(); res.on("end", () => ok(res)); });
        q.on("error", mal);
        q.end();
      });
    });
    assert.equal(r.statusCode, 404, ruta);
  }
});

test("Desi: un caso real de ruido llega con su plan y sin eco de datos de más", async () => {
  const r = await pregunta({ texto: "Mi vecino pone música a todo volumen de madrugada, vivo en Engativá", session_id: "web_prueba_ruido_1", autorizacion_datos: true });
  assert.equal(r.status, 200);
  const c = await r.json();
  assert.equal(c.version_contrato, "v1");
  assert.ok(Array.isArray(c.mensajes) && c.mensajes.length >= 1);
  assert.equal(c.decision.puerta, "inspeccion_policia");
  assert.match(c.mensajes.join("\n"), /Inspección de Policía/);
  assert.ok(typeof c.request_id === "string" && c.request_id.length > 8);
  assert.equal(r.headers.get("cache-control"), "no-store");
});

test("Desi: el peligro inmediato sale como urgencia máxima", async () => {
  const r = await pregunta({ texto: "Mi novio está afuera gritando que me va a matar", session_id: "web_prueba_peligro_1" });
  assert.equal(r.status, 200);
  const c = await r.json();
  assert.equal(c.decision.urgencia, "P0");
  assert.match(c.mensajes[0], /123/);
});

test("Desi: la conversación sigue con el mismo identificador de sesión", async () => {
  const sesion = "web_prueba_sigue_1";
  await pregunta({ texto: "Mi novio está afuera gritando que me va a matar", session_id: sesion });
  const r = await pregunta({ texto: "ya estoy a salvo", session_id: sesion });
  const c = await r.json();
  assert.equal(c.decision.razon_codigo, "pregunta_vinculo");
});

test("rechazos: JSON malo, cuerpo grande, método, tipo y campos de más", async () => {
  assert.equal((await pregunta("{esto no es json")).status, 400);
  assert.equal((await pregunta({ texto: "x".repeat(20000), session_id: "web_prueba_grande" })).status, 413);
  assert.equal((await fetch(base + "/api/desi")).status, 405);
  assert.equal((await fetch(base + "/api/salud", { method: "POST" })).status, 405);
  assert.equal((await pregunta({ texto: "hola", session_id: "web_prueba_tipo_1" }, { headers: { "Content-Type": "text/plain" } })).status, 415);
  assert.equal((await pregunta({ texto: "hola", session_id: "web_prueba_campo", cedula: "123" })).status, 400);
  assert.equal((await pregunta({ texto: "   ", session_id: "web_prueba_vacio1" })).status, 400);
  assert.equal((await pregunta({ texto: "hola", session_id: "corto" })).status, 400);
  assert.equal((await pregunta({ texto: "hola", session_id: "web con espacios y ñ" })).status, 400);
  assert.equal((await fetch(base + "/api/otra")).status, 404);
  assert.equal((await fetch(base + "/index.html", { method: "DELETE" })).status, 405);
});

test("entradaDe: arma la entrada del contrato y nunca manda la ubicación del aparato", () => {
  const e = entradaDe({ texto: "hola", session_id: "web_abcdefgh" });
  assert.equal(e.ubicacion_municipal, null);
  assert.equal(e.autorizacion_datos, false);
  assert.equal(entradaDe({ texto: "hola", session_id: "web_abcdefgh", autorizacion_datos: true }).autorizacion_datos, true);
  assert.equal(entradaDe({ texto: "hola", session_id: "web_abcdefgh", autorizacion_datos: "si" }), null);
  assert.equal(entradaDe(null), null);
  assert.equal(entradaDe([]), null);
});

test("si Desi falla por dentro, no se devuelve el error crudo", async () => {
  const s = crearServidor({ callado: true, manejar: async () => { throw new Error("el relato: mi vecino…"); } });
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/desi`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texto: "hola", session_id: "web_prueba_falla" }) });
  assert.equal(r.status, 500);
  assert.deepEqual(await r.json(), { error: "interno" });
  await new Promise((ok) => s.close(ok));
});

test("preguntarADesi: sin HTTP también valida", async () => {
  assert.equal((await preguntarADesi({ texto: "" })).status, 400);
});

// ---------- «Mis enredos»: guardar y volver a abrir ----------
const DUENO = "d_" + "ab".repeat(16);
const conDueno = (dueno = DUENO) => ({ headers: { "X-Desenredo-Dueno": dueno } });
const lista = (dueno = DUENO) => fetch(base + "/api/conversaciones", conDueno(dueno)).then((r) => r.json());

test("conversaciones: sin aviso aceptado no se guarda nada", async () => {
  const d = "d_" + "01".repeat(16);
  const r = await pregunta({ texto: "Mi vecino pone música a todo volumen", session_id: "web_" + "1".repeat(24), autorizacion_datos: false }, conDueno(d));
  assert.equal(r.status, 200);
  assert.deepEqual(await lista(d), { conversaciones: [] });
});

test("conversaciones: con aviso se guarda cada turno y se vuelve a abrir", async () => {
  const sesion = "web_" + "2".repeat(24);
  await pregunta({ texto: "Mi vecino pone música a todo volumen a las 4 de la mañana", session_id: sesion, autorizacion_datos: true }, conDueno());
  await pregunta({ texto: "Estoy en Bogotá, en Suba", session_id: sesion, autorizacion_datos: true }, conDueno());
  const { conversaciones } = await lista();
  assert.equal(conversaciones.length, 1);
  assert.equal(conversaciones[0].id, sesion);
  assert.match(conversaciones[0].nombre, /^Mi vecino pone música/);
  assert.match(conversaciones[0].detalle, /Inspección de Policía · hoy/);
  const c = await fetch(base + "/api/conversaciones/" + sesion, conDueno()).then((r) => r.json());
  assert.equal(c.turnos.length, 2);
  assert.equal(c.turnos[1].texto, "Estoy en Bogotá, en Suba");
  assert.ok(c.turnos[0].respuesta.mensajes.length > 0);
});

test("conversaciones: otro dueño no ve ni borra las ajenas", async () => {
  const otro = "d_" + "cd".repeat(16);
  const sesion = "web_" + "2".repeat(24);
  assert.deepEqual(await lista(otro), { conversaciones: [] });
  assert.equal((await fetch(base + "/api/conversaciones/" + sesion, conDueno(otro))).status, 404);
  assert.equal((await fetch(base + "/api/conversaciones/" + sesion, { method: "DELETE", ...conDueno(otro) })).status, 404);
});

test("conversaciones: sin dueño válido, 400; y se puede borrar", async () => {
  assert.equal((await fetch(base + "/api/conversaciones")).status, 400);
  assert.equal((await fetch(base + "/api/conversaciones", conDueno("d_corto"))).status, 400);
  const sesion = "web_" + "2".repeat(24);
  assert.equal((await fetch(base + "/api/conversaciones/" + sesion, { method: "DELETE", ...conDueno() })).status, 200);
  assert.deepEqual(await lista(), { conversaciones: [] });
});

test("conversaciones en archivos: sobreviven a reiniciar el servidor y el nombre no lleva el dueño", async () => {
  const { mkdtemp, readdir, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { almacenEnArchivos } = await import("./servidor.mjs");
  const dir = await mkdtemp(join(tmpdir(), "desenredo-"));
  try {
    const uno = crearServidor({ callado: true, almacen: almacenEnArchivos(dir) });
    await new Promise((ok) => uno.listen(0, "127.0.0.1", ok));
    const b1 = `http://127.0.0.1:${uno.address().port}`;
    await fetch(b1 + "/api/desi", { method: "POST", headers: { "Content-Type": "application/json", "X-Desenredo-Dueno": DUENO }, body: JSON.stringify({ texto: "Mi vecino pone música a todo volumen", session_id: "web_" + "3".repeat(24), autorizacion_datos: true }) });
    await new Promise((ok) => uno.close(ok));
    const archivos = await readdir(dir);
    assert.equal(archivos.length, 1);
    assert.ok(!archivos[0].includes(DUENO));
    const dos = crearServidor({ callado: true, almacen: almacenEnArchivos(dir) });
    await new Promise((ok) => dos.listen(0, "127.0.0.1", ok));
    const l = await fetch(`http://127.0.0.1:${dos.address().port}/api/conversaciones`, conDueno()).then((r) => r.json());
    await new Promise((ok) => dos.close(ok));
    assert.equal(l.conversaciones.length, 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
