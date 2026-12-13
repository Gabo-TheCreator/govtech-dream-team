// probar-modelo.mjs — UNA llamada real al modelo con un relato sintético, para
// confirmar que la clave, el modelo y el esquema funcionan. No imprime la clave.
// Uso (desde la raíz del repo, con .env lleno):
//   node --env-file=.env brain/agente/desi/ejemplo/probar-modelo.mjs
import { crearAdaptadorOpenAI } from "./openai-adapter.mjs";
import { crearAdaptadorGemini } from "./gemini-adapter.mjs";

const relato = "El vecino de arriba tiene música a todo volumen y son las 4 de la mañana. Vivo en Kennedy, Bogotá.";
const a = process.env.OPENAI_API_KEY ? crearAdaptadorOpenAI() : crearAdaptadorGemini();
const t0 = Date.now();
try {
  const r = await a.extraer({ texto: relato, signalTimeoutMs: Number(process.env.DESI_REQUEST_TIMEOUT_MS ?? 8000) });
  console.log(`OK con ${a.modelo} en ${Date.now() - t0} ms`);
  console.log(JSON.stringify(r, null, 2));
} catch (e) {
  console.error(`FALLA con ${a.modelo}: ${e.message}`);
  console.error("http_401/403: clave o permisos. http_404: el modelo no existe en esa cuenta. schema: el modelo no cumplió el contrato.");
  process.exit(1);
}
