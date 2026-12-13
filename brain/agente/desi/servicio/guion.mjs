// guion.mjs
// Guion para llamar a la policía por ruido. Determinístico, SIN modelo.
// Premisa del equipo (12-dic): para el guion basta la DIRECCIÓN. No se pide nombre ni
// cédula: pedirlos solo para esto sería recoger datos sin necesidad (Ley 1581,
// principio de finalidad y necesidad). Los datos de identidad se piden solo al radicar.
//
// La dirección es dato personal: no se loguea, no va al modelo y solo vuelve a la
// misma persona dentro del guion.

const MAX_DIRECCION = 120;

/** Limpia la dirección: sin saltos, sin caracteres de control, sin comillas angulares, tope de largo. */
export function limpiarDireccion(d) {
  if (typeof d !== "string") return null;
  const x = d.replace(/[\u0000-\u001f\u007f«»<>]/g, " ").replace(/\s+/g, " ").trim();
  if (x.length < 3 || x.length > MAX_DIRECCION) return null;
  return x;
}

/**
 * @param {{ direccion: string, reiterado?: boolean }} p
 * @returns {{ texto: string } | null}  null si la dirección no sirve.
 */
export function guionPolicia({ direccion, reiterado = false }) {
  const dir = limpiarDireccion(direccion);
  if (!dir) return null;
  const lineas = [
    "Esto es lo que puedes decir cuando llames:",
    `«Buenas. Quiero reportar ruido excesivo de un vecino en ${dir}. Está pasando en este momento.${reiterado ? " Ya han venido antes y el ruido sigue." : ""} Pido que envíen una patrulla.»`,
    "Si te piden más datos, tú decides qué compartir.",
  ];
  return { texto: lineas.join("\n\n") };
}
