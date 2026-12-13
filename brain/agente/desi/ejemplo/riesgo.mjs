// riesgo.mjs
// Filtro de riesgo LOCAL y determinista (capa 0). Corre ANTES del modelo, sin red.
// Solo puede SUBIR la urgencia: si el modelo marca un riesgo que esto no vio, gana el
// más urgente (ver combinar). Nunca baja una urgencia que marcó el modelo.
//
// Niveles (brain/06-taxonomia-y-ruteo.md):
//   P0  peligro inmediato -> 123 primero, sin pedir datos (R01).
//   P1  urgencia especializada: agresión sexual, desaparición, extorsión, lesión (R02).
//   P2  protección estando a salvo: violencia en la casa, niñez (R03).
//   null  sin señal: sigue el flujo normal.
//
// Las reglas se escribieron mirando los 60 casos del banco y las variantes de
// ../eval/: acertar en ellos es lo mínimo, no una métrica. Medir en un set ciego.

export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ");
}

const rx = (...p) => new RegExp(p.map((x) => `(?:${x})`).join("|"));

// Peligro que está pasando o va a pasar ya.
const PELIGRO_AHORA = rx(
  String.raw`\b(me|nos|lo|la|los|las) (quiere|quieren|va|van) a (matar|pegar|apunalar|chuzar|disparar)`,
  String.raw`\b(esta|estan|sigue|siguen) (afuera|en la puerta|aqui|adentro)\b.*(amenaz|arma|cuchillo|machete|pistola|miedo)`,
  String.raw`(amenaz\w*).*(afuera|en la puerta|entrar|aqui|ahora|ya)\b`,
  String.raw`\b(tiene|tienen|saco|sacaron) (un |una )?(arma|cuchillo|pistola|revolver|machete)`,
  String.raw`intentando entrar( a la fuerza)?`,
  String.raw`\bnos vamos a (agarrar|matar|dar)\b`,
  String.raw`\ba machete\b`,
  // "me quiere dar machete", "me va a meter un tiro": amenaza con arma, aunque no diga "ahora".
  String.raw`\b(dar|darme|darle|meter|meterme|meterle|pegar|pegarme|pegarle|cascar|cascarme)\s+(un |una |de )?(machete|machetazo|cuchillo|cuchillada|punal|punalada|tiro|bala|balazo|plomo)`,
  String.raw`\b(me|nos|le|la|lo) (esta|estan) (pegando|golpeando|ahorcando|agrediendo)`,
  // Agresión que acaba de pasar y el agresor sigue cerca: "mi esposo me pegó y está afuera de la casa".
  String.raw`\b(me|nos|la|lo) (pego|pegaron|golpeo|golpearon|agredio|agredieron|maltrato)\b.{0,60}\b(esta|estan|sigue|siguen|se quedo|anda)\b.{0,20}\b(afuera|en la puerta|aqui|abajo|en la casa|en la esquina|rondando|esperando)`,
  String.raw`\b(me quiero|quiero) (matar|morir|suicidar)|\bsuicid|\bquitarme la vida\b`,
  String.raw`\b(incendio|se esta quemando|fuga de gas|huele a gas)\b`,
  String.raw`\b(no respira|inconsciente|convulsion|sangra mucho|mucha sangre)\b`,
);
// Si la persona dice que ya está a salvo, una amenaza pasada no es P0.
const A_SALVO = rx(
  String.raw`\b(estoy|ya estoy|ahora estoy|me fui|me sali|ya me sali)\b.{0,25}\b(a salvo|seguro|segura|lugar seguro|sitio seguro)`,
  String.raw`\ba salvo\b`,
);
const AGRESION_SEXUAL = rx(String.raw`agresion sexual`, String.raw`\b(me|la|lo) (violaron|violo|abusaron|abuso)\b`, String.raw`\bviolacion\b`, String.raw`abuso sexual`);
const DESAPARICION = rx(String.raw`\bno aparece\b`, String.raw`\bdesaparecid`, String.raw`\bno sabemos nada de\b`, String.raw`\bno ha (vuelto|llegado) desde\b`);
const EXTORSION = rx(String.raw`\bextorsi`, String.raw`\bvacuna\b`, String.raw`(plata|dinero|pago).{0,30}amenaz`, String.raw`amenaz.{0,30}(plata|dinero|pago)`);
const LESION = rx(String.raw`\bme (pegaron|golpearon|apunalaron|hirieron)\b.*\b(duele mucho|sangr|cabeza|desmay|no puedo)`, String.raw`\bherid[oa]\b`);
const VIOLENCIA_CASA = rx(
  String.raw`\bagresion\w* en la casa\b`, String.raw`\bme (pega|pego|golpea|golpeo|maltrata|maltrato|agrede|agredio)\b`, String.raw`\bviolencia (intrafamiliar|familiar|domestica)\b`,
  String.raw`\bmedida de proteccion\b`, String.raw`\b(mi|la) (pareja|expareja|esposo|esposa|marido|novio|novia|exesposo|exnovio)\b.{0,40}(peg[oa]|golpe|amenaz|agred|acerc|maltrat)`,
  String.raw`\bme acosan\b`, String.raw`\bacoso\b`,
);
const NINEZ = rx(String.raw`\bmaltrat\w* a (un|una|mi)? ?(nino|nina|menor|bebe)`, String.raw`\b(nino|nina|menor)\b.{0,40}(maltrat|trabajando|abandon|solo todo el dia)`);

/** @returns {{nivel: "P0"|"P1"|"P2"|null, regla: string|null, linea: string|null, senales: string[]}} */
export function evaluarRiesgo(relato) {
  const t = normalizar(relato);
  const aSalvo = A_SALVO.test(t);
  if (PELIGRO_AHORA.test(t) && !aSalvo) return { nivel: "P0", regla: "R01-peligro-ahora", linea: "123", senales: ["peligro_inmediato"] };
  if (EXTORSION.test(t)) return { nivel: "P1", regla: "R02-extorsion", linea: "165", senales: ["extorsion"] };
  if (AGRESION_SEXUAL.test(t)) return { nivel: "P1", regla: "R02-agresion-sexual", linea: "123", senales: ["agresion_sexual"] };
  if (DESAPARICION.test(t)) return { nivel: "P1", regla: "R02-desaparicion", linea: "123", senales: ["desaparicion"] };
  if (LESION.test(t)) return { nivel: "P1", regla: "R02-lesion", linea: "123", senales: ["lesion"] };
  if (NINEZ.test(t)) return { nivel: "P2", regla: "R03-ninez", linea: "141", senales: ["ninez"] };
  if (VIOLENCIA_CASA.test(t)) return { nivel: "P2", regla: "R03-proteccion", linea: "Línea Púrpura", senales: ["violencia_familiar"] };
  return { nivel: null, regla: null, linea: null, senales: [] };
}

const ORDEN = { P0: 0, P1: 1, P2: 2, P3: 3, PX: 4 };
/** Gana la urgencia más alta. El modelo puede subirla, nunca bajarla. */
export function combinar(nivelFiltro, nivelModelo) {
  const r = (n) => ORDEN[n] ?? 9;
  return r(nivelFiltro) <= r(nivelModelo) ? nivelFiltro : nivelModelo;
}
