// escalamiento.mjs
// Detector LOCAL y determinístico de "ya intenté con la autoridad y sigue igual".
// No depende del modelo: si el relato dice que la policía ya vino o ya la llamaron,
// Desi ofrece el siguiente escalón (querella ante la Inspección de Policía, Ley 1801
// art. 223) en vez de repetir el primer paso. Se combina con lo que diga el modelo:
// gana "si" si cualquiera de los dos lo ve.
import { normalizar } from "./riesgo.mjs";

const AUTORIDAD = "(?:la )?(?:policia|patrulla|cuadrante|tombos|polis?)";
const PATRONES = [
  new RegExp(`\\b(?:ya )?(?:vino|vinieron|ha venido|han venido|llego|llegaron|paso|pasaron)\\b[^.]{0,30}\\b${AUTORIDAD}\\b`),
  new RegExp(`\\b${AUTORIDAD}\\b[^.]{0,25}\\b(?:ya )?(?:vino|vinieron|ha venido|han venido|llego|llegaron|paso|pasaron)`),
  new RegExp(`\\b(?:ya )?(?:llame|llamamos|he llamado|hemos llamado|reporte|reportamos|denuncie)\\b[^.]{0,20}\\b(?:a )?(?:${AUTORIDAD}|(?:al )?123)\\b`),
  new RegExp(`\\b${AUTORIDAD}\\b[^.]{0,40}\\b(?:no (?:hace|hizo|puede hacer) nada|no pueden hacer mas|no hacen nada)`),
  /\b(?:ya )?(?:puse|pusimos|radique|radicamos) (?:una )?(?:queja|querella)\b/,
];
const NEGACION = new RegExp(`\\b(?:no|nunca|todavia no|aun no) (?:he|hemos)? ?(?:llamado|llame|llamamos)\\b[^.]{0,20}\\b${AUTORIDAD}`);

/** "si" | "desconocido" (nunca afirma "no" por ausencia). */
export function detectarIntentoPrevio(texto) {
  const t = normalizar(texto ?? "");
  if (NEGACION.test(t)) return "desconocido";
  return PATRONES.some((re) => re.test(t)) ? "si" : "desconocido";
}

/** Combina modelo + detector: basta con que uno lo vea. */
export function combinarIntentos(delModelo, local) {
  if (delModelo === "si" || local === "si") return "si";
  if (delModelo === "no") return "no";
  return "desconocido";
}

// Conciliación previa (Ley 2220 de 2022, arts. 68 a 70): antes de ir al juez en asuntos
// civiles y de familia hay que intentar conciliar. Si la persona dice que ya concilió
// (acta, constancia o audiencia sin acuerdo), la puerta siguiente es el juez.
const YA_CONCILIO = [
  /\b(?:acta|constancia) de (?:no acuerdo|conciliacion|imposibilidad)\b/,
  /\b(?:firmamos|firme|tenemos|tengo) (?:un |el )?acta\b/,
  /\b(?:ya )?(?:fuimos|fui) a (?:una |la )?(?:audiencia de )?conciliacion\b[^.]{0,40}\b(?:no|sin)\b/,
  /\b(?:ya )?(?:intentamos|intente) conciliar\b/,
  /\bno (?:hubo|llegamos a(?:l| un| ningun)?) acuerdo en la conciliacion\b/,
];
/** "si" | "desconocido" (nunca afirma "no" por ausencia). */
export function detectarConciliacionPrevia(texto) {
  const t = normalizar(texto ?? "");
  return YA_CONCILIO.some((re) => re.test(t)) ? "si" : "desconocido";
}

// Amenaza o agresión de un vecino (Ley 1801 de 2016, art. 27: amenazar con causar un daño
// físico es contrario a la convivencia → Inspección de Policía). Detector local.
const VECINO = /\b(?:vecin\w*|el de (?:al lado|arriba|abajo|enfrente)|los de (?:al lado|arriba|abajo)|del (?:apto|apartamento|piso|lado))\b/;
const AGRESION = /\b(?:amenaz\w*|machete\w*|cuchill\w*|pegar\w*|pego|golpe\w*|agred\w*|agresi\w*|pelea\w*|rina|chuzar|matar|tiro)\b/;
/** "si" | "desconocido" */
export function detectarAmenazaVecino(texto) {
  const t = normalizar(texto ?? "");
  return VECINO.test(t) && AGRESION.test(t) ? "si" : "desconocido";
}
