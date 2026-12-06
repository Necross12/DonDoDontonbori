/*
Portadas guardadas como data URL (base64) dentro del documento del cómic.
La API ya no las manda dentro del JSON: en su lugar publica la ruta GET /comics/:id/portada,
que el navegador puede cachear y cargar en diferido. Así /comics pesa unos kB en lugar de
cientos (cada portada mide hasta ~1 MB) y el HTML del SSR ya no las incrusta.
*/

// Solo formatos de imagen rasterizada: nunca SVG ni HTML, para no servir contenido ejecutable.
const INLINE_COVER = /^data:(image\/(?:jpeg|png|webp|gif|avif));base64,([A-Za-z0-9+/=\s]+)$/;

/** Indica si la portada es una imagen incrustada en base64. */
export const isInlineCover = (cover: unknown): cover is string =>
  typeof cover === 'string' && cover.startsWith('data:');

/** Ruta pública de la portada; `version` cambia cuando se edita el cómic (rompe la caché). */
export const coverPath = (comicId: string, version: number): string =>
  `/comics/${encodeURIComponent(comicId)}/portada?v=${version}`;

/** Indica si el valor es una ruta generada por coverPath (el formulario la devuelve al editar). */
export const isCoverPath = (cover: unknown): boolean =>
  typeof cover === 'string' && /\/comics\/[^/?#]+\/portada(?:[?#]|$)/.test(cover);

/** Decodifica la data URL; null si no es una imagen permitida. */
export const decodeInlineCover = (cover: string): { mime: string; data: Buffer } | null => {
  const match = INLINE_COVER.exec(cover);
  if (!match) return null;
  return { mime: match[1]!, data: Buffer.from(match[2]!, 'base64') };
};
