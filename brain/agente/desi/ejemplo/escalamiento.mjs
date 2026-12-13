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
// Testigo de violencia en otra familia ("mi vecino le está pegando a la mujer"): quien
// escribe no es la víctima. Detector local.
const TERCERO = /\b(?:vecin\w*|el de (?:al lado|arriba|abajo|enfrente)|la de (?:al lado|arriba|abajo|enfrente)|un senor|una senora|el senor|la senora)\b/;
const PEGA_A = /\b(?:esta |estan )?(?:pegando|golpeando|cascando|maltratando|agrediendo|pegandole|golpeandole|le pega|les pega|la golpea|lo golpea|los golpea|las golpea|le da|maltrata)\b.{0,25}\b(?:mujer|esposa|novia|pareja|senora|esposo|marido|hij\w*|nin\w*|bebe|mama|mam[aá]|papa|pelad\w*|chin\w*|muchach\w*)\b/;
/** "si" | "desconocido" */
export function detectarTestigoVif(texto) {
  const t = normalizar(texto ?? "");
  if (/\b(estan|esta|creo que|vi que|vi como)\b.{0,30}\b(maltrat\w*|pegando|golpeando)\b.{0,10}\ba (un|una|unos|unas) (nin\w*|menor\w*|bebe\w*|pelad\w*)/.test(t)) return "si";
  return TERCERO.test(t) && PEGA_A.test(t) ? "si" : "desconocido";
}

// La persona en peligro habla de su pareja o de alguien de su familia: después del 123 va
// a la Comisaría de Familia (Ley 2126). Detector local.
const FAMILIA = /\b(?:mi|su) (?:novi[oa]|pareja|espos[oa]|marido|mujer|ex|expareja|exnovi[oa]|exespos[oa]|compa[nñ]er[oa]|papa|mama|padre|madre|padrastro|madrastra|hij[oa]|herman[oa]|tio|tia|abuel[oa]|suegr[oa]|cunad[oa]|primo|prima)\b|\b(?:el|la) (?:papa|mama) de mi(?:s)? (?:hij|nin)\w*/;
/** "si" | "desconocido" */
export function detectarAgresorFamiliar(texto) {
  return FAMILIA.test(normalizar(texto ?? "")) ? "si" : "desconocido";
}

/** "si" | "desconocido" */
export function detectarAmenazaVecino(texto) {
  const t = normalizar(texto ?? "");
  return VECINO.test(t) && AGRESION.test(t) ? "si" : "desconocido";
}
