// bajar.mjs — baja de LegalApp (MinJusticia) las rutas elegidas y los consultorios
// jurídicos, y los deja en JSON para que Desi los muestre TAL CUAL (sin red en la demo).
//
// Correr en un equipo que llegue a minjusticia.gov.co (la nube de Claude no llega):
//   node brain/agente/desi/legalapp/bajar.mjs
// o desde una descarga que ya tengas (JSON de la API, lista Páginas e Instituciones):
//   node brain/agente/desi/legalapp/bajar.mjs --desde data/legalapp
//   (busca paginas.json / Paginas.json e instituciones.json / Instituciones.json; acepta
//    un arreglo o {value:[...]} o {d:{results:[...]}})
//
// Escribe:
//   legalapp/rutas.json         rutas elegidas, por secciones (qué hacer, dónde acudir, ...)
//   legalapp/consultorios.json  consultorios jurídicos: nombre, dirección, teléfono, correo,
//                               municipio/departamento. SIN coordenadas de personas: solo se
//                               bajan instituciones de tipo consultorio jurídico.
//
// Nada de esto tiene datos de ciudadanos. Fuente pública: API REST de SharePoint de LegalApp.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = "https://www.minjusticia.gov.co/programas-co/LegalApp/_api/web/lists";
const PUBLICO = "https://www.minjusticia.gov.co";
const H = { Accept: "application/json;odata=nometadata" };
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

// ---------- HTML → texto ----------
const ENT = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&aacute;": "á", "&eacute;": "é", "&iacute;": "í", "&oacute;": "ó", "&uacute;": "ú", "&ntilde;": "ñ", "&Aacute;": "Á", "&Eacute;": "É", "&Iacute;": "Í", "&Oacute;": "Ó", "&Uacute;": "Ú", "&Ntilde;": "Ñ", "&iquest;": "¿", "&iexcl;": "¡", "&uuml;": "ü", "&ordm;": "º", "&ordf;": "ª", "&#160;": " " };
export function htmlATexto(html) {
  return String(html ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<(br|\/p|\/div|\/h\d|\/li|\/tr|p|div|h\d)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-zA-Z]+;|&#\d+;/g, (e) => ENT[e] ?? (e.startsWith("&#") ? String.fromCharCode(Number(e.slice(2, -1))) : " "))
    .replace(/​/g, "")
    .split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter((l, i, a) => l || (a[i - 1] ?? "") !== "")
    .join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ---------- Pestañas de LegalApp (Bootstrap: <nav> con enlaces + <div class="tab-pane">) ----------
// La barra de pestañas sale en una sola línea ("¿Qué hacer?¿Dónde acudir?Tenga en cuenta...") y el
// texto de cada una vive en su panel. Se quita la barra y se pone el título al inicio de su panel,
// en línea propia, para que seccionar() lo reconozca.
export function marcarPestanas(html) {
  const s = String(html ?? "");
  const titulos = new Map();
  for (const m of s.matchAll(/<a\b([^>]*data-toggle="tab"[^>]*)>([\s\S]*?)<\/a>/gi)) {
    const titulo = htmlATexto(m[2]).replace(/\s+/g, " ").trim();
    const href = m[1].match(/href="#([^"]+)"/i)?.[1];
    const id = m[1].match(/\bid="([^"]+)"/i)?.[1];
    if (titulo && href) titulos.set(href, titulo);
    if (titulo && id) titulos.set(id, titulo);
  }
  if (!titulos.size) return s;
  return s.replace(/<nav\b[\s\S]*?<\/nav>/gi, "").replace(/<div\b([^>]*class="[^"]*tab-pane[^"]*"[^>]*)>/gi, (div, attrs) => {
    const t = titulos.get(attrs.match(/\bid="([^"]+)"/i)?.[1]) ?? titulos.get(attrs.match(/aria-labelledby="([^"]+)"/i)?.[1]);
    return t ? `${div}<br>${t}<br>` : div;
  });
}

// ---------- Secciones de una ruta ----------
// Los títulos de pestaña de LegalApp. Se reconoce la línea que ES el título (sola).
const SECCIONES = [
  ["que_hacer", /^¿?\s*qu[eé] (hacer|debo hacer|puedo hacer)\s*\??:?$/i],
  ["donde_acudir", /^¿?\s*d[oó]nde (acudir|ir)\s*\??:?$/i],
  ["alternativas", /^alternativas\s*(\.{3}|…)?\s*:?$/i],
  ["tenga_en_cuenta", /^tenga en cuenta\s*(\.{3}|…)?\s*:?$/i],
  ["costo", /^¿?\s*(el tr[aá]mite tiene costo|tiene (alg[uú]n )?costo|cu[aá]nto cuesta|costo)\s*\??:?$/i],
  ["abogado", /^¿?\s*(necesita|necesito|requiere|se necesita) (de )?(un )?abogado\s*\??:?$/i],
  ["virtual", /^¿?\s*(se puede hacer en l[ií]nea|es virtual|en l[ií]nea|se puede hacer virtual\w*|tr[aá]mite en l[ií]nea)\s*\??:?$/i],
  ["normativa", /^(normativa|normatividad|marco (normativo|legal)|fundamento legal|normas)\s*:?$/i],
];
export function seccionar(texto) {
  const out = {}; let actual = null;
  for (const linea of texto.split("\n")) {
    const s = SECCIONES.find(([, re]) => re.test(linea.trim()));
    if (s) { actual = s[0]; out[actual] = out[actual] ?? ""; continue; }
    if (actual) out[actual] += (out[actual] ? "\n" : "") + linea;
  }
  for (const k of Object.keys(out)) { out[k] = out[k].trim(); if (!out[k]) delete out[k]; }
  if (!Object.keys(out).length && texto.trim()) out.que_hacer = texto.trim(); // sin pestañas reconocibles
  return out;
}

export function aRuta(item, elegida) {
  const texto = htmlATexto(marcarPestanas(item.PublishingPageContent ?? item.LegalApp_Content ?? ""));
  const secciones = seccionar(texto);
  return {
    id: item.Id ?? item.ID,
    puerta: elegida.puerta,
    titulo: item.Title ?? elegida.titulo,
    palabras: elegida.palabras ?? [],
    url: item.FileRef ? PUBLICO + item.FileRef : null,
    secciones,
    // Indicadores de LegalApp: poco fiables (ver docs/legalapp-datos-y-huecos.md); el texto manda.
    indicadores: { costo: item.LegalApp_Costo ?? null, abogado: item.LegalApp_Abogado ?? null, en_linea: item.LegalApp_Linea ?? null },
  };
}

// ---------- Consultorios ----------
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function esConsultorio(i) { return /consultorio/.test(norm(i.TipoInstitucion?.Label ?? i.TipoInstitucion ?? "")) || /consultorio juridico/.test(norm(i.Title)); }
// LegalApp no publica municipio: LegalApp_Departamento es un término de taxonomía (solo Id y GUID; la
// lista TaxonomyHiddenList no está expuesta). Si hay un mapa GUID → municipio (el que infiere
// data/legalapp/scraper.mjs por las direcciones), se usa y se marca como inferido.
export function aConsultorio(i, terminos = {}) {
  const v = (k) => { const x = i[k]; return x == null ? null : typeof x === "object" ? (x.Label ?? x.Title ?? x.Description ?? null) : String(x).trim() || null; };
  const directo = v("LegalApp_Municipio") ?? v("Municipio") ?? v("Ciudad") ?? v("WorkCity") ?? null;
  const guid = i.LegalApp_Departamento?.TermGuid ?? null;
  const inferido = guid ? terminos[guid]?.municipio_inferido ?? null : null;
  const depto = v("Departamento");
  return {
    id: i.Id ?? i.ID, nombre: v("Title"), direccion: v("WorkAddress"), telefono: v("PrimaryNumber"), correo: v("EMail"),
    horario: v("LegalApp_Horario"), municipio: directo ?? inferido,
    municipio_origen: directo ? "legalapp" : inferido ? "inferido_por_direcciones" : null,
    departamento: depto && !/^\d+$/.test(depto) ? depto : null, termino_ubicacion: guid,
    actualizado: v("Modified"),
  };
}

// ---------- Sedes por puerta (instituciones, no personas) ----------
// Conciliadores en equidad y jueces de paz son personas: no se bajan.
export const TIPOS_SEDE = [
  ["comisaria_familia", /comisar/],
  ["inspeccion_policia", /inspecc/],
  ["centro_conciliacion", /centro de conciliaci/],
  ["casa_justicia", /casa de justicia/],
  ["juez", /juzgado (civil|promiscuo|de familia|de pequenas causas)/],
];
export function tipoSede(i) {
  const t = norm(i.TipoInstitucion?.Label ?? i.TipoInstitucion ?? "");
  if (/conciliador|juez de paz|jueces de paz/.test(t)) return null;
  return TIPOS_SEDE.find(([, re]) => re.test(t))?.[0] ?? null;
}

// ---------- Descarga ----------
async function pedir(url) {
  const r = await fetch(url, { headers: H });
  if (!r.ok) throw new Error(`LegalApp respondió ${r.status} en ${url}`);
  return r.json();
}
async function todas(url) {
  const out = []; let u = url;
  while (u) { const j = await pedir(u); out.push(...(j.value ?? j.d?.results ?? [])); u = j["odata.nextLink"] ?? j["@odata.nextLink"] ?? j.d?.__next ?? null; }
  return out;
}
function leerLocal(dir, nombres) {
  for (const n of nombres) {
    const p = join(dir, n);
    if (existsSync(p)) { const j = JSON.parse(readFileSync(p, "utf8")); return Array.isArray(j) ? j : j.value ?? j.d?.results ?? j.items ?? []; }
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const conf = JSON.parse(readFileSync(join(AQUI, "rutas-elegidas.json"), "utf8"));
  const desde = arg("--desde");
  let paginas, instituciones;
  if (desde) {
    paginas = leerLocal(desde, ["paginas.json", "Paginas.json", "páginas.json", "rutas.json"]);
    instituciones = leerLocal(desde, ["instituciones.json", "Instituciones.json"]);
    if (!paginas) throw new Error(`No encontré paginas.json en ${desde}`);
  } else {
    const sel = "$select=Id,Title,FileRef,PublishingPageContent,LegalApp_Costo,LegalApp_Abogado,LegalApp_Linea";
    paginas = await todas(`${BASE}/getbytitle('P%C3%A1ginas')/items?${sel}&$top=500`);
    // Sin $select SharePoint omite la taxonomía (LegalApp_Departamento), que es la única pista de ubicación.
    const selInst = "$select=Id,Title,TipoInstitucion,WorkAddress,PrimaryNumber,EMail,LegalApp_Horario,LegalApp_Departamento,Modified";
    instituciones = await todas(`${BASE}/getbytitle('Instituciones')/items?${selInst}&$filter=substringof('Consultorio',TipoInstitucion)&$top=5000`).catch(() => null);
    if (!instituciones?.length) instituciones = (await todas(`${BASE}/getbytitle('Instituciones')/items?${selInst}&$top=5000`)).filter(esConsultorio);
  }
  const porId = new Map(paginas.map((p) => [Number(p.Id ?? p.ID), p]));
  const rutas = [];
  for (const e of conf.rutas) {
    const p = porId.get(e.id);
    if (!p) { console.warn(`Falta la ruta ${e.id} (${e.titulo})`); continue; }
    rutas.push(aRuta(p, e));
  }
  // Puertas sin Id fijo: se buscan por título.
  for (const [puerta, frases] of Object.entries(conf.buscar_por_titulo ?? {})) {
    const hallada = paginas.filter((p) => frases.some((f) => norm(p.Title).includes(f))).slice(0, 3);
    for (const p of hallada) if (!rutas.some((r) => r.id === p.Id)) rutas.push(aRuta(p, { puerta, palabras: [] }));
    if (!hallada.length) console.warn(`Sin ruta por título para ${puerta}`);
  }
  writeFileSync(join(AQUI, "rutas.json"), JSON.stringify({ _meta: { fuente: "API abierta de LegalApp (MinJusticia)", bajado: new Date().toISOString() }, rutas }, null, 1));
  const rutaTerminos = arg("--terminos") ?? join(AQUI, "../../../../data/legalapp/crudo/terminos-ubicacion.json");
  const terminos = existsSync(rutaTerminos) ? JSON.parse(readFileSync(rutaTerminos, "utf8")) : {};
  if (!Object.keys(terminos).length) console.warn(`Sin mapa de ubicaciones (${rutaTerminos}): los consultorios quedan sin municipio. Corre antes data/legalapp/scraper.mjs.`);
  const consultorios = (instituciones ?? []).filter(esConsultorio).map((i) => aConsultorio(i, terminos)).filter((c) => c.nombre && (c.direccion || c.telefono));
  writeFileSync(join(AQUI, "consultorios.json"), JSON.stringify({ _meta: { fuente: "LegalApp, lista Instituciones (tipo consultorio jurídico)", bajado: new Date().toISOString(), nota: "Verificar a mano los de la demo antes de mostrarlos." }, consultorios }, null, 1));
  // Sedes: comisarías, inspecciones, centros de conciliación, casas de justicia y juzgados.
  let todasInst = instituciones;
  if (!desde) {
    const selInst = "$select=Id,Title,TipoInstitucion,WorkAddress,PrimaryNumber,EMail,LegalApp_Horario,LegalApp_Departamento,Modified";
    todasInst = [];
    for (const f of ["Comisar", "Inspecc", "Centro de Concilia", "Casa de Justicia", "Juzgado"]) {
      todasInst.push(...(await todas(`${BASE}/getbytitle('Instituciones')/items?${selInst}&$filter=substringof('${f}',TipoInstitucion)&$top=5000`).catch((e) => { console.warn(`sedes ${f}: ${e.message}`); return []; })));
    }
  }
  const sedes = (todasInst ?? []).map((i) => ({ i, tipo: tipoSede(i) })).filter((x) => x.tipo)
    .map(({ i, tipo }) => ({ tipo, ...aConsultorio(i, terminos) })).filter((c) => c.nombre && c.direccion && c.telefono);
  writeFileSync(join(AQUI, "sedes.json"), JSON.stringify({ _meta: { fuente: "LegalApp, lista Instituciones (comisarías, inspecciones, centros de conciliación, casas de justicia, juzgados)", bajado: new Date().toISOString(), nota: "Sin conciliadores en equidad ni jueces de paz (son personas). Verificar a mano las de la demo." }, sedes }, null, 1));
  const porTipo = {}; for (const s of sedes) porTipo[s.tipo] = (porTipo[s.tipo] ?? 0) + 1;
  console.log(`sedes: ${sedes.length}`, porTipo, `(con municipio: ${sedes.filter((s) => s.municipio).length})`);
  const sinSecciones = rutas.filter((r) => Object.keys(r.secciones).length <= 1).map((r) => r.id);
  console.log(`rutas: ${rutas.length} (sin pestañas reconocidas: ${sinSecciones.join(", ") || "ninguna"}) · consultorios: ${consultorios.length} (con municipio: ${consultorios.filter((c) => c.municipio).length})`);
  if (!consultorios.length && instituciones?.length) {
    const tipos = {}; for (const i of instituciones) { const t = i.TipoInstitucion?.Label ?? i.TipoInstitucion ?? "?"; tipos[t] = (tipos[t] ?? 0) + 1; }
    console.log("Tipos de institución vistos:", tipos);
  }
}
