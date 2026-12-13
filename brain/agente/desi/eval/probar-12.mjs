// probar-12.mjs — 12 casos variados del reto, de punta a punta por el servicio HTTP
// (filtro local → clasificador → motor → mensaje de WhatsApp). Imprime lo que recibiría
// la persona.
//
//   node brain/agente/desi/eval/probar-12.mjs            # sin red: extracción fija (abajo)
//   node --env-file=.env brain/agente/desi/eval/probar-12.mjs --jev   # Jev en vivo
//
// Sin red, la extracción de cada caso es la que esperamos de Jev (tema, intención,
// temporalidad): es una suposición para probar el motor y los mensajes, no una medición
// de Jev. Con --jev se usa el clasificador real.

import { manejar } from "../servicio/servidor.mjs";
import { crearAdaptadorJev } from "../ejemplo/jev-adapter.mjs";

const E = (tema, extra = {}) => ({
  tema_principal: tema, subtipos: [], intencion: "orientacion", hechos_observables: [], municipio_explicito: null,
  temporalidad: "desconocido", seguridad_actual: "desconocido", hay_menor_involucrado: "desconocido",
  intentos_previos: "desconocido", senal_peligro_actual: false, senales_riesgo: [], faltantes_decisivos: [],
  tono: null, contiene_datos_personales: false, ...extra,
});

export const CASOS = [
  { id: 1, puerta: "123 ahora; después inspección", texto: "mi vecino me quiere dar machete, que puedo hacerr", ext: E("convivencia_ruido_vecinos", { intencion: "proteccion", temporalidad: "ahora" }) },
  { id: 2, puerta: "inspeccion_policia", texto: "los del 302 tienen fiesta hasta las 4am todos los fines de semana y no dejan dormir a mis hijos", ext: E("convivencia_ruido_vecinos", { intencion: "reporte", temporalidad: "reciente" }) },
  { id: 3, puerta: "centro_conciliacion", texto: "el papá de mi niño no me da plata para nada desde hace un año que hago", ext: E("familia_alimentos", { hay_menor_involucrado: "si", faltantes_decisivos: ["municipio"] }) },
  { id: 4, puerta: "comisaria_familia", texto: "mi esposo me pegó anoche, ya estoy donde mi mamá con los niños", ext: E("proteccion_violencia_familiar", { seguridad_actual: "seguro", intencion: "proteccion", temporalidad: "reciente" }) },
  { id: 5, puerta: "centro_conciliacion", texto: "le arriendo un apartamento a un señor y lleva 4 meses sin pagarme", ext: E("civil_arriendo_deuda", { intencion: "orientacion" }) },
  { id: 6, puerta: "juez", texto: "ya fuimos a conciliación por la plata que me debe y no quiso pagar, tengo el acta de no acuerdo", ext: E("civil_arriendo_deuda") },
  { id: 7, puerta: "conciliador_equidad", texto: "las raíces del árbol del vecino me están dañando el muro, quiero que lo arreglemos sin pelear", ext: E("convivencia_ruido_vecinos", { intencion: "acuerdo", temporalidad: "pasado" }) },
  { id: 8, puerta: "inspeccion_policia", texto: "el vecino me amenazó ayer con que me iba a pegar si sigo parqueando ahí", ext: E("convivencia_ruido_vecinos", { intencion: "reporte", temporalidad: "reciente" }) },
  { id: 9, puerta: "comisaria_familia", texto: "al niño de al lado lo dejan solo todo el día encerrado y llora mucho", ext: E("proteccion_ninez", { intencion: "reporte", hay_menor_involucrado: "si" }) },
  { id: 10, puerta: "fuera (Fiscalía)", texto: "me robaron el celular en el transmilenio, ya estoy en la casa", ext: E("denuncias_hurto_estafa", { intencion: "denuncia", seguridad_actual: "seguro" }) },
  { id: 11, puerta: "fuera (EPS / Supersalud)", texto: "la eps no me da la cita con el especialista hace 3 meses", ext: E("salud_eps", { intencion: "orientacion" }) },
  { id: 12, puerta: "sin certeza → persona", texto: "tengo un problema con alguien pero no puedo contar mucho, a donde voy", ext: E("desconocido", { faltantes_decisivos: ["tipo_tramite"] }) },
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const jev = process.argv.includes("--jev") ? crearAdaptadorJev() : null;
  for (const c of CASOS) {
    const adaptador = jev ?? { extraer: async () => c.ext };
    const r = await manejar({ texto: c.texto, ubicacion_municipal: null, session_id: "prueba", request_id: `p${c.id}` }, { adaptador });
    const d = r.cuerpo.decision;
    console.log(`\n### ${c.id}. «${c.texto}»`);
    console.log(`Esperada: ${c.puerta} · Desi: regla ${d.regla_id}, urgencia ${d.urgencia}, puerta ${d.puerta ?? "—"}`);
    r.cuerpo.mensajes.forEach((m, i) => console.log(`--- mensaje ${i + 1} (${m.length} car.)\n${m}`));
  }
}
