/** Último segmento de una URL, ya decodificado: "/uploads/mi%20pdf.pdf" -> "mi pdf.pdf". */
export function fileNameFromUrl(url: string, fallback = 'archivo'): string {
  const last = url.split('?')[0].split('/').pop() ?? '';
  try {
    return decodeURIComponent(last) || fallback;
  } catch {
    return last || fallback;
  }
}
