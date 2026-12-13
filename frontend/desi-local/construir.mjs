// construir.mjs — Empaqueta a Desi para el navegador (desi-local.js) y arma el artefacto
// de una sola página (artefacto.html) con la referencia de Gabriel + Desi local.
//
//   node frontend/desi-local/construir.mjs        (desde la raíz; usa esbuild con npx)
//
// Cómo funciona: los módulos de Desi leen sus datos con readFileSync(new URL(..., import.meta.url)).
// Aquí cada import.meta.url se cambia por una ruta fija dentro del repo y node:fs se cambia por
// un mapa con los JSON y MD de brain/agente/desi embebidos. process.env queda vacío: sin claves.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../..");
const DESI = path.join(RAIZ, "brain/agente/desi");
const SALIDA_JS = path.join(RAIZ, "frontend/referencia/js/desi-local.js");
const SALIDA_HTML = path.join(AQUI, "artefacto.html");
const virtual = (abs) => "/repo/" + path.relative(RAIZ, abs).split(path.sep).join("/");

// 1. Los datos que Desi lee del disco (sin eval/ ni fixtures/: no se usan para responder).
const archivos = {};
(function recorrer(dir) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) { if (!["eval", "fixtures", "node_modules"].includes(n)) recorrer(p); continue; }
    if (/\.(json|md)$/.test(n)) archivos[virtual(p)] = readFileSync(p, "utf8");
  }
})(DESI);

const shimFs = `
const A = globalThis.__DESI_ARCHIVOS__;
const ruta = (p) => { const s = typeof p === "string" ? p : String(p && p.href || p); return s.startsWith("file://") ? new URL(s).pathname : s; };
export function existsSync(p) { return Object.prototype.hasOwnProperty.call(A, ruta(p)); }
export function readFileSync(p) { const r = ruta(p); if (!existsSync(r)) { const e = new Error("ENOENT " + r); e.code = "ENOENT"; throw e; } return A[r]; }
export default { existsSync, readFileSync };`;
const shimPath = `
const norm = (s) => { const out = []; for (const x of s.split("/")) { if (!x || x === ".") continue; if (x === "..") out.pop(); else out.push(x); } return "/" + out.join("/"); };
export const sep = "/";
export function join(...p) { return norm(p.join("/")); }
export function dirname(p) { const n = norm(p); return n.slice(0, n.lastIndexOf("/")) || "/"; }
export function resolve(...p) { return norm(p.join("/")); }
export function basename(p) { return norm(p).split("/").pop(); }
export default { sep, join, dirname, resolve, basename };`;
const shimUrl = `export function fileURLToPath(u) { return new URL(String(u)).pathname; } export default { fileURLToPath };`;
const shimVacio = `export function createServer() { throw new Error("sin servidor en el navegador"); } export function timingSafeEqual() { return false; } export default {};`;

const plugin = {
  name: "desi-navegador",
  setup(b) {
    b.onResolve({ filter: /^node:(fs|path|url|http|crypto)$/ }, (a) => ({ path: a.path, namespace: "shim" }));
    b.onLoad({ filter: /.*/, namespace: "shim" }, (a) => ({
      contents: { "node:fs": shimFs, "node:path": shimPath, "node:url": shimUrl }[a.path] ?? shimVacio,
      loader: "js",
    }));
    b.onLoad({ filter: /\.mjs$/ }, (a) => ({
      // El bloque "si se corre directo" (con await de primer nivel) no aplica en el navegador.
      contents: readFileSync(a.path, "utf8").replaceAll("import.meta.url === `file://${process.argv[1]}`", "false").replaceAll("import.meta.url", JSON.stringify("file://" + virtual(a.path))),
      loader: "js",
    }));
  },
};

const version = execSync("git rev-parse --short HEAD", { cwd: RAIZ }).toString().trim();
const esbuildDir = process.env.ESBUILD_DIR; // carpeta con node_modules/esbuild; si no, se instala con npx
const { build } = await import(esbuildDir ? pathToFileURL(path.join(esbuildDir, "node_modules/esbuild/lib/main.js")).href : "esbuild");
const r = await build({
  entryPoints: [path.join(AQUI, "entrada.mjs")],
  bundle: true, format: "iife", platform: "browser", target: "es2020", write: false, minify: false,
  define: { "process.env": "{}", "process.argv": "[]" },
  plugins: [plugin],
  logLevel: "warning",
});
const cabecera = `/* desi-local.js — GENERADO por frontend/desi-local/construir.mjs (commit ${version}). No editar a mano.
   Desi completo en el navegador, solo reglas y planes fijos, sin claves ni red. Atiende api/salud y api/desi. */\n`;
const js = cabecera + `globalThis.__DESI_ARCHIVOS__ = ${JSON.stringify(archivos)};\n` + r.outputFiles[0].text.replace("__VERSION__", version);
writeFileSync(SALIDA_JS, js);

// 2. El artefacto: index.html de la referencia con CSS y JS en línea, desi-local antes de desi-servicio.
const REF = path.join(RAIZ, "frontend/referencia");
let html = readFileSync(path.join(REF, "index.html"), "utf8");
html = html.replace(/<link[^>]+href="([^"]+\.css)"[^>]*>/g, (m, href) => `<style>\n${readFileSync(path.join(REF, href), "utf8")}\n</style>`);
html = html.replace('<script src="js/desi-servicio.js"></script>', '<script src="js/desi-local.js"></script>\n  <script src="js/desi-servicio.js"></script>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => `<script>\n${readFileSync(path.join(REF, src), "utf8").replaceAll("</script", "<\\/script")}\n</script>`);
html = html.replace(/(<title>[^<]*<\/title>)/, '$1\n  <meta name="claude:search" content="Aplicación de chat de Desenredo: la persona le cuenta su enredo a Desi y recibe a qué entidad acudir, un plan paso a paso y la sede. Pantalla de chat con mascota, en modo día y noche. Desi corre dentro de la página con sus reglas y planes fijos, sin modelo ni servidor.">');
writeFileSync(SALIDA_HTML, html);
console.log(`desi-local.js ${(js.length / 1024).toFixed(0)} KB · artefacto.html ${(html.length / 1024).toFixed(0)} KB · commit ${version}`);
