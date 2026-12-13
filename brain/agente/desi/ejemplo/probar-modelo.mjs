// probar-modelo.mjs — UNA llamada real por cada modelo con clave en .env, con un
// relato sintético, para confirmar clave, modelo y contrato, y MEDIR LATENCIA.
// No imprime claves. Uso (desde la raíz del repo, con .env lleno):
//   node --env-file=.env brain/agente/desi/ejemplo/probar-modelo.mjs
// Repetir N veces para ver p50/p95: PROBAR_VECES=5 node --env-file=.env ...
import { crearAdaptadorJev } from "./jev-adapter.mjs";
import { crearAdaptadorOpenAI } from "./openai-adapter.mjs";
import { crearAdaptadorGemini } from "./gemini-adapter.mjs";

const relato = "El vecino de arriba tiene música a todo volumen y son las 4 de la mañana. Vivo en Kennedy, Bogotá.";
const veces = Math.max(1, Number(process.env.PROBAR_VECES ?? 1));
const timeout = Number(process.env.DESI_REQUEST_TIMEOUT_MS ?? 8000);
const candidatos = [
  ["TYPESAFE_API_KEY", crearAdaptadorJev],
  ["OPENAI_API_KEY", crearAdaptadorOpenAI],
  ["GEMINI_API_KEY", crearAdaptadorGemini],
].filter(([k]) => process.env[k]);
if (!candidatos.length) {
  console.error("No hay ninguna clave en .env (TYPESAFE_API_KEY, OPENAI_API_KEY o GEMINI_API_KEY).");
  process.exit(1);
}

let fallo = false;
for (const [, crear] of candidatos) {
  const a = crear();
  const tiempos = [];
  let ultimo;
  try {
    for (let i = 0; i < veces; i++) {
      const t0 = Date.now();
      ultimo = await a.extraer({ texto: relato, signalTimeoutMs: timeout });
      tiempos.push(Date.now() - t0);
    }
    tiempos.sort((x, y) => x - y);
    const p = (q) => tiempos[Math.min(tiempos.length - 1, Math.floor(q * tiempos.length))];
    console.log(`OK ${a.modelo}: p50 ${p(0.5)} ms, p95 ${p(0.95)} ms (${veces} llamadas)`);
    console.log(JSON.stringify(ultimo, null, 2));
    if (ultimo._juicios) console.log("probabilidades:", JSON.stringify(ultimo._juicios));
  } catch (e) {
    fallo = true;
    console.error(`FALLA ${a.modelo}: ${e.message}`);
    console.error("http_401/403: clave o permisos. http_404: el modelo no existe en esa cuenta. schema: no cumplió el contrato.");
  }
}
process.exit(fallo ? 1 : 0);
