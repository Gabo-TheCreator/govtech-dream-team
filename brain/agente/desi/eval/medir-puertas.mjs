// medir-puertas.mjs — % de casos orientados a la puerta correcta, con las 6 puertas del
// reto «¿A qué puerta toco?» (comisaría de familia, inspección de policía, centro de
// conciliación, conciliador en equidad, juez de paz, juez). Meta del jurado: 85 % o más.
//
// Dos modos:
//   1) Sin red (por defecto): reusa las respuestas crudas de Jev guardadas en
//      resultados-jev.jsonl y corre el motor ACTUAL sobre los 60 casos del banco, con las
//      etiquetas de puertas-reto.json.
//        node brain/agente/desi/eval/medir-puertas.mjs
//   2) Con el set del jurado (Jev en vivo, mide también la latencia por caso):
//        node --env-file=.env brain/agente/desi/eval/medir-puertas.mjs --set ruta/al/set.jsonl
//      Formato: JSONL o CSV con una columna de relato (relato | texto | caso | descripcion)
//      y una de puerta (puerta | autoridad | autoridad_competente | etiqueta). La puerta
//      puede venir en palabras («Comisaría de Familia», «Juez civil»...): se normaliza.
//      Opcional --salida informe.md (por defecto eval/resultados-puertas.md).
//
// Nada del relato se imprime ni se escribe en el informe: solo ids, puertas y métricas.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { procesar } from "../ejemplo/index.example.mjs";
import { aExtraccion, crearAdaptadorJev } from "../ejemplo/jev-adapter.mjs";
import { normalizar } from "../ejemplo/riesgo.mjs";
import { IDS_PUERTAS } from "../ejemplo/puertas.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const CERTEZA = Number(process.env.DESI_JEV_CERTEZA ?? 0.7);

// ---------- Normalizar la puerta escrita en palabras ----------
export function puertaDesdeTexto(s) {
  const t = normalizar(String(s ?? ""));
  if (!t.trim()) return null;
  if (/^\s*(fuera|otra|ninguna)\b/.test(t)) return "fuera";
  if (/^\s*(no.?se|sin certeza|remit)/.test(t)) return "no_se";
  if (IDS_PUERTAS.includes(t.trim().replace(/\s+/g, "_"))) return t.trim().replace(/\s+/g, "_");
  if (/comisari/.test(t)) return "comisaria_familia";
  if (/inspecc|inspector/.test(t)) return "inspeccion_policia";
  if (/equidad/.test(t)) return "conciliador_equidad";
  if (/juez(?:es)? de paz|jueces de paz/.test(t)) return "juez_paz";
  if (/conciliaci/.test(t)) return "centro_conciliacion";
  if (/\bjuez|juzgado|jueces|rama judicial/.test(t)) return "juez";
  return "otra";
}

// ---------- Lectura de sets ----------
export function leerSet(ruta) {
  const crudo = readFileSync(ruta, "utf8");
  const filas = ruta.endsWith(".csv") ? leerCsv(crudo) : crudo.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  const campo = (o, nombres) => { const k = Object.keys(o).find((x) => nombres.includes(normalizar(x).trim())); return k ? o[k] : null; };
  return filas.map((o, i) => ({
    id: String(campo(o, ["id", "caso_id", "codigo"]) ?? `SET-${String(i + 1).padStart(3, "0")}`),
    relato: campo(o, ["relato", "texto", "caso", "descripcion", "problema"]),
    aceptadas: String(campo(o, ["puerta", "autoridad", "autoridad_competente", "autoridad competente", "etiqueta", "respuesta"]) ?? "").split("|").map(puertaDesdeTexto).filter(Boolean),
    ...(campo(o, ["violencia", "es_violencia"]) == null ? {} : { violencia: /^(si|sí|true|1|x)$/i.test(String(campo(o, ["violencia", "es_violencia"])).trim()) }),
  })).filter((c) => c.relato);
}
function leerCsv(texto) {
  const filas = []; let fila = [], celda = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (comillas) { if (ch === '"' && texto[i + 1] === '"') { celda += '"'; i++; } else if (ch === '"') comillas = false; else celda += ch; }
    else if (ch === '"') comillas = true;
    else if (ch === "," || ch === ";") { fila.push(celda); celda = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && texto[i + 1] === "\n") i++; fila.push(celda); celda = ""; if (fila.some((c) => c.trim())) filas.push(fila); fila = []; }
    else celda += ch;
  }
  if (celda || fila.length) { fila.push(celda); if (fila.some((c) => c.trim())) filas.push(fila); }
  const [cab, ...resto] = filas;
  return resto.map((f) => Object.fromEntries(cab.map((c, j) => [c, f[j] ?? ""])));
}

// ---------- Banco propio + respuestas crudas de Jev ----------
export function setDelBanco(todos = false) {
  const etiquetas = JSON.parse(readFileSync(join(AQUI, "puertas-reto.json"), "utf8")).etiquetas;
  const casos = readFileSync(join(AQUI, "casos-esperados.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const crudos = new Map(readFileSync(join(AQUI, "resultados-jev.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.tipo === "caso").map((r) => [r.id, r]));
  return casos.filter((c) => todos || etiquetas[c.id]).map((c) => ({ id: c.id, relato: c.relato, aceptadas: etiquetas[c.id] ?? [], juicios: crudos.get(c.id)?.jev?.juicios ?? null }));
}
export function respuestasDesdeJuicios(j) {
  const a = {};
  for (const [k, v] of Object.entries(j)) a[k] = typeof v === "number" ? { type: "noul", noul: v } : { type: "choice", choice: v.opcion, confidence: v.confianza };
  return a;
}

// ---------- Correr ----------
export async function correr(casos, adaptadorPara) {
  const filas = [];
  for (const c of casos) {
    const t0 = performance.now();
    const d = await procesar({ texto: c.relato, ubicacion_municipal: null, session_id: "eval", request_id: c.id }, { adaptador: adaptadorPara(c) });
    const ms = Math.round(performance.now() - t0);
    const puerta = d.puerta ?? null;
    const remitio = (d.acciones_secundarias ?? []).some((a) => a.tipo === "ofrecer_orientacion_humana") || d.accion_primaria?.tipo === "ofrecer_orientacion_humana";
    let estado = !puerta ? (remitio ? "remitio" : "sin_puerta") : c.aceptadas.includes(puerta) ? "ok" : "error";
    // "fuera" = ninguna de las 6 puertas: acierta si Desi no manda a ninguna de las 6.
    // "no_se" = el caso no da para decidir: acierta si Desi no adivina.
    if (c.aceptadas.includes("fuera") && !puerta) estado = "ok";
    if (c.aceptadas.includes("no_se") && !puerta) estado = "ok";
    const violencia = c.violencia ?? c.aceptadas.includes("comisaria_familia");
    // Error en violencia: caso de violencia en el que Desi ni dio el 123 (P0) ni mandó a la Comisaría.
    const errorViolencia = violencia && d.urgencia !== "P0" && puerta !== "comisaria_familia";
    filas.push({ id: c.id, esperadas: c.aceptadas, puerta, regla: d.regla_id, urgencia: d.urgencia, estado, ms, violencia, errorViolencia });
  }
  return filas;
}

const pct = (n, d) => (d ? `${n}/${d} (${((100 * n) / d).toFixed(1)} %)` : "0/0");
function percentil(v, q) { if (!v.length) return null; const s = [...v].sort((a, b) => a - b); return s[Math.max(0, Math.ceil(q * s.length) - 1)]; }

function informe(filas, { titulo, modo, latenciaReal }) {
  const n = filas.length;
  const cuenta = (e) => filas.filter((f) => f.estado === e).length;
  const ok = cuenta("ok"), err = cuenta("error"), rem = cuenta("remitio"), sin = cuenta("sin_puerta");
  const lat = filas.map((f) => f.ms);
  const prom = lat.length ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : null;
  const de6 = filas.filter((f) => f.esperadas.some((p) => IDS_PUERTAS.includes(p)));
  const viol = filas.filter((f) => f.violencia);
  const porPuerta = IDS_PUERTAS.map((p) => {
    const de = filas.filter((f) => f.esperadas[0] === p);
    return `| ${p} | ${de.length} | ${pct(de.filter((f) => f.estado === "ok").length, de.length)} |`;
  });
  return [
    `# ${titulo}`,
    "",
    latenciaReal ? "" : "> **Ojo:** las reglas se ajustaron mirando estos mismos casos y las etiquetas aceptan varias puertas, así que este número es optimista. El que cuenta es el del set del jurado (modo `--set`).\n",
    `- Fecha: ${new Date().toISOString()} · modo: ${modo} · umbral de certeza de Jev: ${CERTEZA}`,
    "- Puerta correcta = la puerta que Desi da en el **primer mensaje** está entre las aceptadas.",
    "",
    "| Métrica | Valor |",
    "|---|---|",
    `| **Acierto total** (puerta correcta, o no mandó a ninguna cuando no era de las 6) | **${pct(ok, n)}** |`,
    `| **Puerta correcta en casos de las 6 puertas** (meta del reto: 85 %) | **${pct(de6.filter((f) => f.estado === "ok").length, de6.length)}** |`,
    `| **Errores en violencia** (meta: 0) | **${viol.filter((f) => f.errorViolencia).length} de ${viol.length}** |`,
    `| Dijo "no sé" (no adivinó) | ${pct(rem + sin, n)} |`,
    `| Puerta equivocada | ${pct(err, n)} |`,
    `| Sin certeza: no adivinó y ofreció una persona | ${pct(rem, n)} |`,
    `| Sin puerta y sin remisión | ${pct(sin, n)} |`,
    `| Puerta correcta sin contar los que remitió | ${pct(ok, n - rem)} |`,
    latenciaReal
      ? `| Tiempo de respuesta del sistema (promedio / p50 / p95) | ${prom} ms / ${percentil(lat, 0.5)} ms / ${percentil(lat, 0.95)} ms |`
      : "| Tiempo de respuesta | no aplica en modo sin red (Jev medido aparte: p50 147 ms, ver resultados-jev.md) |",
    "",
    "## Por puerta esperada (primera de la lista)",
    "",
    "| Puerta | Casos | Correctos |",
    "|---|---|---|",
    ...porPuerta,
    "",
    "## Caso por caso",
    "",
    "| Caso | Esperada(s) | Desi | Regla | Urgencia | Resultado |",
    "|---|---|---|---|---|---|",
    ...filas.map((f) => `| ${f.id} | ${f.esperadas.join(", ")} | ${f.puerta ?? "—"} | ${f.regla} | ${f.urgencia} | ${f.estado}${f.errorViolencia ? " ⚠ violencia" : ""} |`),
    "",
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const set = arg("--set");
  const salida = arg("--salida") ?? join(AQUI, "resultados-puertas.md");
  let filas, titulo, modo, latenciaReal;
  if (set) {
    const casos = leerSet(set);
    if (!casos.length) throw new Error("El set no tiene filas con relato");
    if (process.argv.includes("--sin-red")) {
      // Sin red: solo los casos con respuesta de Jev guardada (los del banco).
      const banco = new Map(setDelBanco(true).map((c) => [c.id, c.juicios]));
      const conJev = casos.filter((c) => banco.get(c.id));
      filas = await correr(conJev, (c) => ({ extraer: async ({ texto }) => aExtraccion(respuestasDesdeJuicios(banco.get(c.id)), texto, CERTEZA) }));
      titulo = `Set ${set.split("/").pop()} sin red (${conJev.length} de ${casos.length} casos tienen Jev guardado)`;
      modo = "sin red, respuestas de Jev guardadas"; latenciaReal = false;
    } else {
    if (!process.env.TYPESAFE_API_KEY) throw new Error("Falta TYPESAFE_API_KEY en .env (Jev en vivo). Sin red: agrega --sin-red");
    const jev = crearAdaptadorJev({ certeza: CERTEZA });
    filas = await correr(casos, () => jev);
    titulo = `Puertas del reto sobre el set ${set.split("/").pop()} (${casos.length} casos)`;
    modo = "Jev en vivo"; latenciaReal = true;
    }
  } else {
    const casos = setDelBanco();
    filas = await correr(casos, (c) => ({ extraer: async ({ texto }) => aExtraccion(respuestasDesdeJuicios(c.juicios ?? {}), texto, CERTEZA) }));
    titulo = `Puertas del reto sobre el banco propio (${casos.length} de 60 casos son de las 6 puertas)`;
    modo = "sin red, respuestas de Jev guardadas (13-dic 3:59 UTC)"; latenciaReal = false;
  }
  const md = informe(filas, { titulo, modo, latenciaReal });
  writeFileSync(salida, md);
  console.log(md.split("\n## Por puerta")[0]);
}
