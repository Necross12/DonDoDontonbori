/**
 * La API, el socket y las portadas viven en otro dominio (AUTH_URL). Con SSR el <link> sale en el
 * HTML, así el navegador resuelve DNS, TCP y TLS mientras descarga el JavaScript (mejora LCP en
 * móvil). En las rutas que solo se renderizan en el cliente se agrega igual, sin duplicarse.
 */
export function preconnect(doc: Document, url: string): void {
  let origin: string;
  try {
    origin = new URL(url).origin;
  } catch {
    return; // URL de entorno vacía o inválida: no hay a dónde conectarse
  }
  if (doc.head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;

  /*
  Dos conexiones: las peticiones de HttpClient y el socket usan CORS (crossorigin) y las
  // imágenes de portada no; el navegador no reutiliza una conexión entre ambos modos.
  */
  for (const crossOrigin of ['anonymous', null]) {
    const link = doc.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    if (crossOrigin) link.crossOrigin = crossOrigin;
    doc.head.appendChild(link);
  }
}
