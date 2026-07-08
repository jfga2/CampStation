/**
 * Imágenes placeholder de Unsplash (URLs estables del CDN) mientras no haya
 * fotografía propia. Selección DETERMINISTA por id para que cada camping
 * conserve siempre la misma foto entre recargas.
 *
 * TODO: sustituir por las imágenes reales (camping.imageUrl) cuando existan.
 */
const PHOTOS = [
  'photo-1504280390367-361c6d9f38f4', // tienda junto al lago
  'photo-1537565266759-34bbc16b6223', // tienda iluminada de noche
  'photo-1496545672447-f699b503d270', // acampada en montaña
  'photo-1510312305653-8ed496efae75', // campamento al atardecer
  'photo-1471115853179-bb1d604434e0', // tienda en el bosque
  'photo-1455496231601-e6195da1f841', // campamento alpino
  'photo-1517824806704-9040b037703b', // sillas de camping
  'photo-1444090542259-0af8fa96557e', // lago y naturaleza
];

const unsplash = (id, w, q = 70) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

/** Foto de camping estable para un id dado (tarjetas sin imagen propia). */
export const campingImage = (id, w = 800) => {
  const n = Number(id) || String(id).length;
  return unsplash(PHOTOS[Math.abs(n) % PHOTOS.length], w);
};

/** Foto ancha para el hero. */
export const heroImage = unsplash('photo-1504280390367-361c6d9f38f4', 1920, 75);
