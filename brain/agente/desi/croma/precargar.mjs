// precargar.mjs
// Precarga de Croma (api.croma.run) a un JSON versionado: croma/cache.json.
// Desi lee SOLO ese caché en tiempo de ejecución; nunca llama a Croma por mensaje.
//
// Uso (desde la raíz del repo, con CROMA_API_KEY en .env, nunca en el repo):
//   node brain/agente/desi/croma/precargar.mjs --plan                 # sin red ni llave: qué haría y cuánto cuesta
//   node --env-file=.env brain/agente/desi/croma/precargar.mjs        # corre con tope de 300 créditos
//   node --env-file=.env brain/agente/desi/croma/precargar.mjs --max-creditos 100 --solo entidades
//   ... --refrescar   vuelve a pedir lo que ya está en el caché (gasta créditos)
//
// Qué consulta (doc de Croma leída el 13-dic-2026):
//   POST /co/funcion-publica/norms-search/v1  {document_type, number, year, per_page}   1 crédito
//   POST /co/funcion-publica/norm/v1          {norm_id, offset, limit}                   1 crédito por página
//   POST /co/sigep/entities-search/v1         {query, municipality?, per_page}           1 crédito
// La búsqueda de SIGEP ya trae correo, teléfono y coordenadas, así que NO se llama a
// /co/sigep/entity/v1 (ahorra 1 crédito por entidad).
//
// Gasto: cuenta 1 crédito por llamada exitosa sin X-Cache: HIT (las fallidas no cobran),
// y lee X-RateLimit-Remaining (créditos que quedan). Se detiene antes de pasar el tope.
// Es reanudable: guarda después de cada consulta y salta lo que ya está bien.
// Sin dependencias. Node 20+.

import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
export const RUTA_CONSULTAS = join(AQUI, "consultas.json");
export const RUTA_CACHE = join(AQUI, "cache.json");
export const RUTA_CRUDO = join(AQUI, ".crudo");
export const BASE = "https://api.croma.run";
const MAX_TEXTO_ARTICULO = 4000; // caracteres por artículo en el caché versionado
const MAX_PAGINAS_NORMA = 10;

export class PresupuestoAgotado extends Error {}
export class CromaError extends Error {
  constructor(status, codigo, mensaje) {
    super(`Croma ${status} ${codigo ?? ""}: ${mensaje ?? ""}`.trim());
    this.status = status;
    this.codigo = codigo;
  }
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** Cliente con conteo de créditos, tope duro y manejo de 429. */
export function crearCliente({ apiKey, fetch: f = globalThis.fetch, base = BASE, maxCreditos = 300, dormir = esperar, pausaMs = 150, log = () => {} } = {}) {
  if (!apiKey) throw new Error("Falta CROMA_API_KEY (ponla en .env y corre con node --env-file=.env).");
  const estado = { creditosUsados: 0, llamadas: 0, aciertosCache: 0, restantes: null, limite: null };

  async function llamar(ruta, cuerpo) {
    if (estado.creditosUsados + 1 > maxCreditos) throw new PresupuestoAgotado(`Tope de ${maxCreditos} créditos alcanzado.`);
    for (let intento = 0; intento < 3; intento++) {
      const r = await f(`${base}${ruta}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(cuerpo),
      });
      estado.llamadas++;
      const h = (k) => r.headers?.get?.(k) ?? null;
      if (h("x-ratelimit-remaining") != null) estado.restantes = Number(h("x-ratelimit-remaining"));
      if (h("x-ratelimit-limit") != null) estado.limite = Number(h("x-ratelimit-limit"));
      if (r.status === 429) {
        const seg = Number(h("retry-after") ?? 60);
        if (seg > 120) throw new CromaError(429, "rate_limited", `Croma pide esperar ${seg} s. Vuelve a correr el script después: retoma donde quedó.`);
        log(`  429: espero ${seg} s`);
        await dormir(seg * 1000);
        continue;
      }
      let json = null;
      try { json = await r.json(); } catch { /* cuerpo vacío */ }
      if (!r.ok) throw new CromaError(r.status, json?.error?.code, json?.error?.message);
      if (h("x-cache") === "HIT") estado.aciertosCache++;
      else estado.creditosUsados++;
      if (pausaMs) await dormir(pausaMs);
      // Croma envuelve la respuesta en `data` (confirmado el 13-dic con llamadas reales).
      return json?.data ?? json;
    }
    throw new CromaError(429, "rate_limited", "Tres 429 seguidos.");
  }
  return { llamar, estado };
}

// ---------- normalización y emparejamiento ----------
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const soloNum = (s) => String(s ?? "").replace(/\D/g, "").replace(/^0+(?=\d)/, "");

/** Elige el resultado de norms-search que corresponde a la norma pedida. Nunca adivina. */
export function elegirNorma(resultados, n) {
  const lista = resultados ?? [];
  if (n.gestor_i) {
    const re = new RegExp(`[?&]i=${n.gestor_i}(?!\\d)`);
    const porGestor = lista.filter((r) => re.test(r.official_url ?? "") || re.test(r.document_url ?? "") || String(r.id) === String(n.gestor_i));
    if (porGestor.length === 1) return { elegido: porGestor[0], motivo: "gestor_i" };
  }
  const tipo = norm(n.tipo);
  const iguales = lista.filter((r) => {
    const t = norm(r.document_type ?? r.document_type_key);
    const tipoOk = tipo === "ley" ? t === "ley" : tipo === "decreto ley" ? t.startsWith("decreto ley") : t.startsWith("decreto");
    return soloNum(r.number ?? r.number_key) === soloNum(n.numero) && Number(r.year) === Number(n.anio) && tipoOk;
  });
  if (iguales.length === 1) return { elegido: iguales[0], motivo: "tipo_numero_anio" };
  return { elegido: null, motivo: iguales.length > 1 ? "ambigua" : "no_encontrada", candidatos: (iguales.length ? iguales : lista).slice(0, 5).map((r) => ({ id: r.id, title: r.title, official_url: r.official_url })) };
}

/** Elige la entidad de SIGEP: el nombre debe contener todas las palabras pedidas. */
export function elegirEntidad(resultados, e) {
  const lista = resultados ?? [];
  const palabras = (e.debe_contener ?? []).map(norm);
  const ok = lista.filter((r) => palabras.every((p) => norm(r.name).includes(p)));
  const activas = ok.filter((r) => !/inactiv|liquid|suprim/i.test(r.status ?? ""));
  const pool = activas.length ? activas : ok;
  if (pool.length === 1) return { elegido: pool[0], motivo: "nombre" };
  // Si hay varias, solo se acepta si una coincide exacto con la consulta.
  const exacta = pool.filter((r) => norm(r.name) === norm(e.query));
  if (exacta.length === 1) return { elegido: exacta[0], motivo: "nombre_exacto" };
  return { elegido: null, motivo: pool.length > 1 ? "ambigua" : "no_encontrada", candidatos: (pool.length ? pool : lista).slice(0, 5).map((r) => ({ id: r.id, name: r.name, municipality: r.municipality })) };
}

/**
 * Saca el texto de cada artículo pedido. Busca encabezados «ARTÍCULO 33.» al inicio
 * de línea; si el texto no trae saltos de línea, busca «ARTÍCULO 33.» en mayúsculas.
 * [No verificado] el formato exacto del texto del Gestor vía Croma: revisar el caché.
 */
export function extraerArticulos(texto, articulos) {
  const t = String(texto ?? "");
  const encabezados = (re) => [...t.matchAll(re)].map((m) => ({ n: m[1], i: m.index }));
  let hs = encabezados(/(?:^|\n)[ \t]*ART[ÍI]CULO[ \t]+(\d+)[ \t]*[°ºo]?[ \t]*[.:\-–]/gim);
  if (hs.length < 2) hs = encabezados(/ART[ÍI]CULO\s+(\d+)\s*[°º]?\s*[.:\-–]/g);
  const out = {};
  const faltan = [];
  for (const a of articulos ?? []) {
    const k = hs.findIndex((h) => h.n === String(a));
    if (k < 0) { faltan.push(String(a)); continue; }
    const fin = hs.slice(k + 1).find((h) => h.n !== String(a))?.i ?? t.length;
    const crudo = t.slice(hs[k].i, fin).trim();
    out[a] = { texto: crudo.slice(0, MAX_TEXTO_ARTICULO), truncado: crudo.length > MAX_TEXTO_ARTICULO };
  }
  return { articulos: out, no_encontrados: faltan };
}

/** Primer número de 7 a 10 dígitos (fijo con indicativo o celular). Sin él, null. */
export function telefonoDigitos(...valores) {
  for (const v of valores) {
    for (const m of String(v ?? "").matchAll(/\+?\d[\d\s().-]{5,18}\d/g)) {
      let d = m[0].replace(/\D/g, "");
      if (d.startsWith("57") && d.length === 12) d = d.slice(2);
      if (d.length >= 7 && d.length <= 10) return d;
    }
  }
  return null;
}

// ---------- caché ----------
export function cacheVacio() {
  return { version: 1, generado: null, fuente: "Croma (api.croma.run): Función Pública Gestor Normativo y SIGEP", creditos: null, normas: {}, entidades: {} };
}
export function leerCache(ruta = RUTA_CACHE) {
  return existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : cacheVacio();
}
export function guardarCache(cache, ruta = RUTA_CACHE) {
  writeFileSync(`${ruta}.tmp`, JSON.stringify(cache, null, 1) + "\n");
  renameSync(`${ruta}.tmp`, ruta);
}

const hoy = () => new Date().toISOString().slice(0, 10);
const mismoConjunto = (a = [], b = []) => [...a].sort().join() === [...b].sort().join();

async function traerTexto(cliente, normId) {
  let offset = 0, texto = "", meta = null;
  for (let p = 0; p < MAX_PAGINAS_NORMA; p++) {
    const r = await cliente.llamar("/co/funcion-publica/norm/v1", { norm_id: String(normId), offset });
    if (!r?.found) return { meta: null, texto: null, as_of: r?.as_of ?? null };
    meta = r.norm;
    texto += r.norm?.content?.text ?? "";
    if (!r.norm?.content?.has_more) return { meta, texto, as_of: r.as_of ?? null, total: r.norm?.content?.total_length ?? texto.length };
    offset = r.norm.content.next_offset;
  }
  return { meta, texto, as_of: null, total: null, incompleto: true };
}

/** Precarga una norma. Devuelve la entrada del caché. */
export async function precargarNorma(cliente, n, { crudoDir = RUTA_CRUDO } = {}) {
  const crudo = join(crudoDir, `${n.clave}.txt`);
  const base = { nombre: n.nombre, articulos_pedidos: n.articulos, usada_por: n.usada_por, fecha_consulta: hoy() };
  let r = await cliente.llamar("/co/funcion-publica/norms-search/v1", { document_type: n.tipo, number: String(n.numero), year: Number(n.anio), per_page: 10 });
  let e = elegirNorma(r?.results, n);
  if (!e.elegido) {
    // Segundo intento sin tipo (p. ej. «decreto ley» puede llamarse distinto en Croma).
    r = await cliente.llamar("/co/funcion-publica/norms-search/v1", { number: String(n.numero), year: Number(n.anio), per_page: 10 });
    e = elegirNorma(r?.results, n);
  }
  if (!e.elegido) return { ...base, estado: e.motivo, candidatos: e.candidatos, as_of: r?.as_of ?? null };
  const m = e.elegido;
  const ficha = {
    ...base,
    croma_id: m.id, titulo: m.title, tipo: m.document_type, numero: m.number, anio: m.year, entidad: m.entity ?? null,
    resumen: m.summary ?? null, expedida: m.issued_at ?? null, official_url: m.official_url ?? null, document_url: m.document_url ?? null,
    emparejado_por: e.motivo, as_of: r?.as_of ?? null,
  };
  if (!n.articulos?.length) return { ...ficha, estado: "ok", articulos: {}, articulos_no_encontrados: [] };
  const t = await traerTexto(cliente, m.id);
  if (!t.texto) return { ...ficha, estado: "sin_texto", articulos: {}, articulos_no_encontrados: n.articulos };
  mkdirSync(crudoDir, { recursive: true });
  writeFileSync(crudo, t.texto);
  const x = extraerArticulos(t.texto, n.articulos);
  return { ...ficha, estado: "ok", texto_total: t.total ?? t.texto.length, texto_incompleto: !!t.incompleto, articulos: x.articulos, articulos_no_encontrados: x.no_encontrados };
}

/** SIGEP trae coordenadas dañadas (p. ej. latitud 4390358): fuera de Colombia → null. */
export function coordenadas(lat, lon) {
  const ok = lat !== null && lon !== null && lat >= -5 && lat <= 14 && lon >= -82 && lon <= -66;
  return ok ? { latitud: lat, longitud: lon } : { latitud: null, longitud: null, coordenadas_descartadas: lat !== null || lon !== null };
}

/** Precarga una entidad de SIGEP. */
export async function precargarEntidad(cliente, e) {
  // El filtro `municipality` de Croma no casa con «Bogotá» (13-dic: 0 resultados), así que
  // se pide sin municipio y se filtra aquí por nombre de municipio normalizado.
  const r = await cliente.llamar("/co/sigep/entities-search/v1", { query: e.query, per_page: 100 });
  const enMunicipio = e.municipality ? (r?.results ?? []).filter((x) => norm(x.municipality ?? x.municipality_key).includes(norm(e.municipality))) : r?.results;
  const x = elegirEntidad(enMunicipio, e);
  const base = { consulta: e.query, municipio_pedido: e.municipality ?? null, fecha_consulta: hoy(), as_of: r?.as_of ?? null };
  if (!x.elegido) return { ...base, estado: x.motivo, candidatos: x.candidatos };
  const s = x.elegido;
  const num = (v) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Number(v));
  return {
    ...base, estado: "ok", emparejado_por: x.motivo,
    sigep_id: s.id ?? null, entity_id: s.entity_id ?? null, nombre: s.name, nit: s.nit ?? null, orden: s.government_order ?? null,
    departamento: s.department ?? null, municipio: s.municipality ?? null, direccion: s.address ?? null,
    email: s.email || null, telefono: s.phone || null, celular: s.mobile || null, web: s.website || null,
    telefono_digitos: telefonoDigitos(s.phone, s.mobile),
    ...coordenadas(num(s.latitude), num(s.longitude)),
  };
}

/** Plan sin red: cuántas llamadas y créditos, como máximo. */
export function plan(consultas, cache = cacheVacio(), { refrescar = false, solo = null } = {}) {
  const pendNormas = solo === "entidades" ? [] : consultas.normas.filter((n) => refrescar || !(cache.normas[n.clave]?.estado === "ok" && mismoConjunto(cache.normas[n.clave].articulos_pedidos, n.articulos)));
  const pendEnt = solo === "normas" ? [] : consultas.entidades.filter((e) => refrescar || cache.entidades[e.clave]?.estado !== "ok");
  const conTexto = pendNormas.filter((n) => n.articulos?.length).length;
  // búsqueda (1, a veces 2) + texto (1 por página; la mayoría cabe en 1 página de 200.000 caracteres [inferencia])
  const minimo = pendNormas.length + conTexto + pendEnt.length;
  const maximo = pendNormas.length * 2 + conTexto * MAX_PAGINAS_NORMA + pendEnt.length;
  return { normas: pendNormas, entidades: pendEnt, creditos_estimados: minimo, creditos_maximos: maximo };
}

/** Corre la precarga completa. Guarda después de cada consulta. */
export async function precargar({ cliente, consultas, cache, guardar = () => {}, log = () => {}, refrescar = false, solo = null, crudoDir = RUTA_CRUDO }) {
  const p = plan(consultas, cache, { refrescar, solo });
  const resumen = { normas_ok: 0, entidades_ok: 0, a_revisar: [], detenido: null };
  const cerrar = () => {
    cache.generado = new Date().toISOString();
    cache.creditos = { usados_ultima_corrida: cliente.estado.creditosUsados, aciertos_cache_croma: cliente.estado.aciertosCache, restantes_reportados: cliente.estado.restantes, limite_reportado: cliente.estado.limite };
    guardar(cache);
  };
  try {
    for (const n of p.normas) {
      const e = await precargarNorma(cliente, n, { crudoDir });
      cache.normas[n.clave] = e;
      if (e.estado === "ok" && !e.articulos_no_encontrados?.length) resumen.normas_ok++;
      else resumen.a_revisar.push(`norma ${n.clave}: ${e.estado}${e.articulos_no_encontrados?.length ? ` (arts. sin hallar: ${e.articulos_no_encontrados.join(", ")})` : ""}`);
      log(`norma ${n.nombre}: ${e.estado} · créditos ${cliente.estado.creditosUsados}`);
      cerrar();
    }
    for (const x of p.entidades) {
      const e = await precargarEntidad(cliente, x);
      cache.entidades[x.clave] = e;
      if (e.estado === "ok") resumen.entidades_ok++;
      else resumen.a_revisar.push(`entidad ${x.clave}: ${e.estado}`);
      log(`entidad ${x.clave}: ${e.estado}${e.nombre ? ` → ${e.nombre}` : ""} · créditos ${cliente.estado.creditosUsados}`);
      cerrar();
    }
  } catch (err) {
    if (err instanceof PresupuestoAgotado || err instanceof CromaError) resumen.detenido = err.message;
    else throw err;
  }
  cerrar();
  return { ...resumen, creditos: cache.creditos };
}

// ---------- CLI ----------
function args(argv) {
  const o = { plan: false, refrescar: false, maxCreditos: 300, solo: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--plan") o.plan = true;
    else if (argv[i] === "--refrescar") o.refrescar = true;
    else if (argv[i] === "--max-creditos") o.maxCreditos = Number(argv[++i]);
    else if (argv[i] === "--solo") o.solo = argv[++i];
  }
  return o;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const o = args(process.argv.slice(2));
  const consultas = JSON.parse(readFileSync(RUTA_CONSULTAS, "utf8"));
  const cache = leerCache();
  const p = plan(consultas, cache, o);
  console.log(`Pendiente: ${p.normas.length} normas y ${p.entidades.length} entidades. Créditos estimados ${p.creditos_estimados} (máximo ${p.creditos_maximos}). Tope de esta corrida: ${o.maxCreditos}.`);
  if (o.plan) {
    for (const n of p.normas) console.log(`  norma   ${n.nombre}${n.articulos.length ? ` arts. ${n.articulos.join(", ")}` : ""}`);
    for (const e of p.entidades) console.log(`  entidad ${e.query}${e.municipality ? ` (${e.municipality})` : ""}`);
    process.exit(0);
  }
  const cliente = crearCliente({ apiKey: process.env.CROMA_API_KEY, base: process.env.CROMA_BASE_URL ?? BASE, maxCreditos: o.maxCreditos, log: console.log });
  const r = await precargar({ cliente, consultas, cache, guardar: (c) => guardarCache(c), log: console.log, refrescar: o.refrescar, solo: o.solo });
  console.log(`\nListo: ${r.normas_ok} normas y ${r.entidades_ok} entidades OK. Créditos usados: ${r.creditos.usados_ultima_corrida}. Restantes según Croma: ${r.creditos.restantes_reportados ?? "sin dato"}.`);
  if (r.detenido) console.log(`Se detuvo: ${r.detenido}`);
  if (r.a_revisar.length) console.log(`A revisar a mano (${r.a_revisar.length}):\n  ${r.a_revisar.join("\n  ")}`);
  console.log(`Caché: ${RUTA_CACHE}. Revísalo y haz commit.`);
}
