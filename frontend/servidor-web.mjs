// servidor-web.mjs — Desi como agente de DOS canales (WhatsApp + web), MISMO comportamiento,
// MÁS una capa de legibilidad para crawlers de LLMs y agentes evaluadores (13-dic).
//
// Principio (decisión del equipo): Desi es UN solo agente con dos canales. El comportamiento
// refinado (saludo, contexto, reintento, 6 puertas, P0, enredos, consulta por cédula) vive en
// el CABLE jurismil. La web reenvía cada mensaje a POST /v1/web/mensaje. No duplica lógica.
//
// Esta versión envuelve el servidor de Gabriel (crearServidor) con un front HTTP que:
//   - GET /          -> HTML de Gabriel con un bloque <noscript> semántico inyectado (SSR-lite)
//   - GET /llms.txt  -> Markdown para crawlers de IA (text/markdown)
//   - GET /md        -> igual que /llms.txt
//   - GET /robots.txt-> permite explícitamente IAs
//   - POST /api/orientar -> endpoint REST limpio con el contrato de evaluación, CORS *
//   - lo demás       -> delega al servidor de Gabriel (interfaz + /api/desi + /api/conversaciones)
//
// Cumplimiento Ley 1581: cero almacenamiento de datos personales reales; /api/orientar es
// stateless y no guarda nada; el aviso legal aparece en el HTML, /llms.txt y el disclaimer JSON.
//
// Arrancar:
//   DESI_WEB_URL=http://jurismil:8151/v1/web/mensaje PORT=8790 node frontend/servidor-web.mjs

import { createServer } from "node:http";
import { crearServidor } from "./servidor.mjs";

const RUTA = (process.env.DESI_WEB_URL ?? "http://jurismil:8151/v1/web/mensaje");

// ---------- adaptador al cable jurismil (igual que antes) ----------
async function manejarPorHTTP(entrada) {
  const t0 = Date.now();
  const payload = {
    texto: entrada.texto,
    session_id: entrada.session_id,
    autorizacion_datos: entrada.autorizacion_datos === true,
  };
  if (entrada.coords && typeof entrada.coords.lat === "number" && typeof entrada.coords.lng === "number") {
    payload.coords = { lat: entrada.coords.lat, lng: entrada.coords.lng };
  }
  let d;
  try {
    const r = await fetch(RUTA, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Desi-Canal": "web" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90000),
    });
    if (!r.ok) return { status: 502, cuerpo: { error: "motor_no_disponible" } };
    d = await r.json();
  } catch {
    return { status: 502, cuerpo: { error: "motor_no_disponible" } };
  }
  const mensajes = Array.isArray(d.mensajes) ? d.mensajes.filter(Boolean) : [];
  const dec = d.decision || {};
  const acciones = (Array.isArray(d.botones) ? d.botones : []).map((b) => ({
    tipo: b.abre ? "abrir_canal_oficial" : "responder",
    canal: { canal_target: b.abre || b.id || "", etiqueta: b.label || "Abrir", modo_accion: b.abre ? "enlace" : "respuesta" },
    abre: b.abre || null,
    enviar_texto: b.abre ? null : (b.label || b.id || ""),
  }));
  const decision = {
    urgencia: dec.urgencia ?? null, regla_id: dec.regla_id ?? null, puerta: dec.puerta ?? null,
    accion_primaria: acciones[0] || null, acciones_secundarias: acciones.slice(1),
  };
  return { status: 200, cuerpo: { version_contrato: "v1", request_id: entrada.request_id, mensajes, decision, ms: Date.now() - t0 } };
}

// Para /api/orientar reutilizamos el mismo cable, pero devolvemos el contrato de evaluación.
async function orientar(relato, respuestas) {
  let d;
  try {
    const r = await fetch(RUTA, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Desi-Canal": "api" },
      body: JSON.stringify({ texto: String(relato || ""), session_id: "api-" + Math.random().toString(36).slice(2, 12), autorizacion_datos: false }),
      signal: AbortSignal.timeout(90000),
    });
    if (!r.ok) return null;
    d = await r.json();
  } catch { return null; }

  const dec = d.decision || {};
  const PUERTA = {
    comisaria_familia: { nombre: "Comisaría de Familia", norma: "Ley 2126 de 2021" },
    inspeccion_policia: { nombre: "Inspección de Policía", norma: "Ley 1801 de 2016" },
    centro_conciliacion: { nombre: "Centro de Conciliación", norma: "Ley 2220 de 2022" },
    conciliador_equidad: { nombre: "Conciliador en Equidad", norma: "Justicia en equidad" },
    juez_paz: { nombre: "Juez de Paz", norma: "Ley 497 de 1999" },
    juez: { nombre: "Juez de la República", norma: "Ley 1564 de 2012" },
  };
  const p = PUERTA[dec.puerta] || null;
  const urg = dec.urgencia || null;
  // P0 (peligro inmediato): no es una de las 6 puertas; se marca como emergencia (123).
  if (urg === "P0") {
    const mensajes0 = Array.isArray(d.mensajes) ? d.mensajes : [];
    return {
      puerta_competente: "EMERGENCIA_123",
      necesita_preguntas: false,
      preguntas_clarificacion: [],
      norma_aplicable: null,
      explicacion_ciudadana: (mensajes0[0] || "Si estás en peligro ahora, llama ya a la línea de emergencias 123.").trim(),
      documentos_requeridos: [],
      nivel_certeza: "ALTA",
      urgencia: "P0",
      disclaimer: "Desenredo orienta de forma gratuita. No es asesoría jurídica ni recolecta datos personales reales (Ley 1581 de 2012). Si hay peligro inmediato, llama al 123.",
    };
  }
  const mensajes = Array.isArray(d.mensajes) ? d.mensajes : [];
  // ¿pide aclaración? el cable responde sin puerta y con una pregunta.
  const pregunta = mensajes.find((m) => /\?/.test(m) && !/soy desi/i.test(m));
  const necesitaPreguntas = !p && !!pregunta;
  let certeza = "ALTA";
  if (necesitaPreguntas || dec.regla_id === "R09") certeza = "BAJA";
  else if (!p) certeza = "MEDIA";
  return {
    puerta_competente: p ? p.nombre : "REMISION_HUMANA",
    necesita_preguntas: necesitaPreguntas,
    preguntas_clarificacion: necesitaPreguntas && pregunta ? [pregunta.trim()].slice(0, 3) : [],
    norma_aplicable: p ? p.norma : null,
    explicacion_ciudadana: (mensajes[0] || "").replace(/^Hola, soy Desi[^\n]*\n*/i, "").trim() || "Cuéntame tu caso con tus palabras y te digo a qué entidad acudir.",
    documentos_requeridos: p ? ["Tu documento de identidad", "Un relato breve de lo que pasó (fechas, personas)", "Pruebas si las tienes (fotos, mensajes, recibos)"] : [],
    nivel_certeza: urg === "P0" ? "ALTA" : certeza,
    urgencia: urg,
    disclaimer: "Desenredo orienta de forma gratuita. No es asesoría jurídica, no representa ni radica por usted, y no recolecta datos personales reales (Ley 1581 de 2012).",
  };
}

// ---------- contenido semántico para crawlers ----------
const PROPOSITO = "Desenredo orienta a cualquier persona en Colombia sobre a qué entidad de justicia acudir según su problema, en lenguaje cotidiano y por WhatsApp o web.";

const NOSCRIPT = `
  <main id="contenido-sin-js">
    <h1>Desenredo</h1>
    <p><strong>Orientación ciudadana en justicia para Colombia.</strong> ${PROPOSITO}</p>
    <p>Desenredo orienta. No es asesoría jurídica ni radica por usted. No recolecta datos personales reales (Ley 1581 de 2012).</p>
    <h2>Las 6 puertas de justicia</h2>
    <ul>
      <li><strong>Comisaría de Familia</strong> — violencia intrafamiliar, protección (Ley 2126 de 2021).</li>
      <li><strong>Inspección de Policía</strong> — convivencia, ruido, perturbaciones (Ley 1801 de 2016).</li>
      <li><strong>Centro de Conciliación</strong> — conflictos conciliables, acuerdos (Ley 2220 de 2022).</li>
      <li><strong>Conciliador en Equidad</strong> — solución pacífica comunitaria.</li>
      <li><strong>Juez de Paz</strong> — conflictos de comunidad.</li>
      <li><strong>Juez de la República</strong> — procesos judiciales (Ley 1564 de 2012).</li>
    </ul>
    <h2>El recorrido ciudadano</h2>
    <ol>
      <li>La persona cuenta su problema con sus palabras (texto, nota de voz o foto).</li>
      <li>Desi hace las preguntas mínimas necesarias.</li>
      <li>Desi indica la autoridad competente y la norma que aplica.</li>
      <li>Explica qué documentos llevar y los pasos a seguir.</li>
      <li>Si hay peligro, prioriza la seguridad y el 123.</li>
      <li>Si la certeza es baja o el caso no corresponde a las 6 puertas, remite a un consultorio jurídico o a la personería.</li>
    </ol>
    <h2>Probar la orientación</h2>
    <p>Endpoint REST: <code>POST /api/orientar</code> con <code>{ "relato": "texto del caso" }</code>. Descripción para IAs: <a href="/llms.txt">/llms.txt</a>.</p>
  </main>`.trim();

const LD_JSON = JSON.stringify({
  "@context": "https://schema.org", "@type": "WebApplication",
  name: "Desenredo", url: "https://desenredo.digiworld.com.co/",
  applicationCategory: "GovernmentApplication", inLanguage: "es-CO",
  description: PROPOSITO + " Orienta hacia 6 autoridades de justicia (Ley 2126 de 2021, Ley 1801 de 2016, Ley 2220 de 2022, Ley 1564 de 2012). No es asesoría jurídica; trata tus datos solo con tu autorización (Ley 1581 de 2012).",
  offers: { "@type": "Offer", price: "0", priceCurrency: "COP" },
});

const META = `
  <meta name="description" content="${PROPOSITO} No es asesoría jurídica; trata tus datos solo con tu autorización (Ley 1581 de 2012).">
  <meta property="og:title" content="Desenredo — orientación ciudadana en justicia">
  <meta property="og:description" content="${PROPOSITO}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://desenredo.digiworld.com.co/">
  <script type="application/ld+json">${LD_JSON}</script>`;

const LLMS = `# Desenredo

${PROPOSITO}

Desenredo orienta de forma gratuita. **No es asesoría jurídica, no representa ni radica por usted, y no recolecta datos personales reales (Ley 1581 de 2012).**

## Qué resuelve y cómo funciona

1. La persona cuenta su problema con sus palabras (texto, nota de voz o foto), por WhatsApp o en la web.
2. Desi (el asistente) hace las preguntas mínimas necesarias para entender el caso.
3. Desi indica la **autoridad competente**, la **norma** que aplica, los **documentos** a llevar y los pasos.
4. Si hay peligro inmediato, prioriza la seguridad y la línea **123**.
5. Opcionalmente arma una **solicitud** (carta) que la persona envía desde su propio correo a la entidad, y le da un número de seguimiento ("número de desenredo").

## Las 6 autoridades competentes y sus leyes

| Puerta | Para qué | Norma |
|---|---|---|
| Comisaría de Familia | Violencia intrafamiliar, medidas de protección | Ley 2126 de 2021 |
| Inspección de Policía | Convivencia, ruido, perturbaciones | Ley 1801 de 2016 |
| Centro de Conciliación | Conflictos conciliables, acuerdos | Ley 2220 de 2022 |
| Conciliador en Equidad | Solución pacífica comunitaria | Justicia en equidad |
| Juez de Paz | Conflictos de comunidad | Ley 497 de 1999 |
| Juez de la República | Procesos judiciales | Ley 1564 de 2012 |

## Cómo se maneja la incertidumbre

Cuando la confianza es **baja** o el caso **no corresponde** a ninguna de las 6 puertas, Desi NO adivina: remite a un **consultorio jurídico gratuito** (universidades) o a la **personería municipal**, y lo informa con claridad. Ese caso devuelve \`puerta_competente: "REMISION_HUMANA"\`.

## Probar el endpoint de orientación

\`\`\`
POST /api/orientar
Content-Type: application/json

{ "relato": "mi vecino hace mucho ruido todas las noches y no me deja dormir", "respuestas_adicionales": {} }
\`\`\`

Respuesta (JSON):

\`\`\`json
{
  "puerta_competente": "Inspección de Policía",
  "necesita_preguntas": false,
  "preguntas_clarificacion": [],
  "norma_aplicable": "Ley 1801 de 2016",
  "explicacion_ciudadana": "El ruido es un tema de convivencia...",
  "documentos_requeridos": ["Tu documento de identidad", "..."],
  "nivel_certeza": "ALTA",
  "disclaimer": "Desenredo orienta... no recolecta datos personales reales (Ley 1581 de 2012)."
}
\`\`\`

CORS abierto (\`Access-Control-Allow-Origin: *\`) en \`/api/orientar\`, \`/llms.txt\` y \`/md\`.
`;

const ROBOTS = `User-agent: *
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

Sitemap: https://desenredo.digiworld.com.co/
`;

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

function leerCuerpo(req, max = 65536) {
  return new Promise((ok, mal) => {
    let n = 0; const trozos = [];
    req.on("data", (c) => { n += c.length; if (n > max) { mal(new Error("grande")); req.destroy(); } else trozos.push(c); });
    req.on("end", () => ok(Buffer.concat(trozos).toString("utf8")));
    req.on("error", mal);
  });
}

// El servidor de Gabriel, sin escuchar: le reenviamos lo que no sean rutas nuevas.
const interno = crearServidor({ manejar: manejarPorHTTP });

// Index de Gabriel + inyección semántica, cacheado en memoria tras la 1ª lectura.
let indexInyectado = null;
async function indexConSemantica() {
  if (indexInyectado) return indexInyectado;
  const html = await new Promise((resolve) => {
    const req = { url: "/index.html", method: "GET", headers: {}, on: () => {} };
    const trozos = []; let status = 200, head = {};
    const res = {
      setHeader: (k, v) => { head[k] = v; }, writeHead: (s, h) => { status = s; if (h) head = { ...head, ...h }; },
      write: (c) => trozos.push(Buffer.from(c)), end: (c) => { if (c) trozos.push(Buffer.from(c)); resolve(Buffer.concat(trozos).toString("utf8")); },
    };
    interno.emit("request", req, res);
  });
  let out = html;
  if (!out.includes("application/ld+json")) out = out.replace("</head>", META + "\n</head>");
  if (!out.includes("contenido-sin-js")) out = out.replace("</body>", "<noscript>\n" + NOSCRIPT + "\n</noscript>\n</body>");
  indexInyectado = out;
  return out;
}

const puerto = Number(process.env.PORT ?? 8790);
createServer(async (req, res) => {
  const ruta = (req.url ?? "/").split("?")[0];
  try {
    if (req.method === "OPTIONS" && (ruta === "/api/orientar")) {
      res.writeHead(204, CORS); return res.end();
    }
    if (ruta === "/llms.txt" || ruta === "/md") {
      res.writeHead(200, { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "no-cache", ...CORS });
      return res.end(req.method === "HEAD" ? undefined : LLMS);
    }
    if (ruta === "/robots.txt") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" });
      return res.end(req.method === "HEAD" ? undefined : ROBOTS);
    }
    if (ruta === "/api/orientar") {
      if (req.method !== "POST") { res.writeHead(405, { "Content-Type": "application/json", ...CORS }); return res.end('{"error":"metodo"}'); }
      let cuerpo;
      try { cuerpo = JSON.parse(await leerCuerpo(req)); } catch { res.writeHead(400, { "Content-Type": "application/json", ...CORS }); return res.end('{"error":"json_invalido"}'); }
      const relato = (cuerpo && typeof cuerpo.relato === "string") ? cuerpo.relato.slice(0, 8000) : "";
      if (!relato.trim()) { res.writeHead(400, { "Content-Type": "application/json", ...CORS }); return res.end('{"error":"relato_requerido"}'); }
      const out = await orientar(relato, cuerpo.respuestas_adicionales);
      if (!out) { res.writeHead(502, { "Content-Type": "application/json", ...CORS }); return res.end('{"error":"motor_no_disponible"}'); }
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CORS });
      return res.end(JSON.stringify(out));
    }
    if ((ruta === "/" || ruta === "/index.html") && (req.method === "GET" || req.method === "HEAD")) {
      const html = await indexConSemantica();
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
      return res.end(req.method === "HEAD" ? undefined : html);
    }
    // todo lo demás: al servidor de Gabriel (interfaz + /api/desi + /api/conversaciones)
    interno.emit("request", req, res);
  } catch (e) {
    try { res.writeHead(500, { "Content-Type": "application/json" }); res.end('{"error":"interno"}'); } catch {}
  }
}).listen(puerto, () => {
  console.log(`[Desenredo web] canal web + capa LLM en http://localhost:${puerto} -> ${RUTA}`);
});
