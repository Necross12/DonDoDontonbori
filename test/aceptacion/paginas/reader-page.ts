import type { APIResponse, Locator, Page } from '@playwright/test';

/**
 * Page Object del lector de capítulos (/comics/:id/leer/:chapter, src/app/pages/comics/reader/).
 * Los capítulos de los datos de prueba son PDF, así que el visor es un <iframe>.
 */
export class ReaderPage {
  readonly capituloActual: Locator;
  readonly visor: Locator;
  readonly anterior: Locator;
  readonly siguiente: Locator;
  readonly volverAlComic: Locator;

  constructor(private readonly page: Page) {
    // .first(): hoy la barra repite la etiqueta del capítulo (LEC-07, KAN-96)
    this.capituloActual = page.locator('.toolbar .current').first();
    this.visor = page.locator('app-pdf-viewer iframe');
    this.anterior = page.getByRole('link', { name: 'Anterior', exact: true });
    this.siguiente = page.getByRole('link', { name: 'Siguiente', exact: true });
    this.volverAlComic = page.getByRole('link', { name: 'Volver al cómic', exact: true });
  }

  async abrir(id: string, capitulo: number): Promise<void> {
    await this.page.goto(`/comics/${id}/leer/${capitulo}`);
  }

  async irAlSiguiente(): Promise<void> {
    await this.siguiente.click();
  }

  async irAlComic(): Promise<void> {
    await this.volverAlComic.click();
  }

  enlace(nombre: string): Locator {
    return this.page.getByRole('link', { name: nombre, exact: true });
  }

  /** Pide al servidor el archivo que tiene cargado el visor, para revisar que exista y sea un PDF. */
  async descargarArchivoDelVisor(): Promise<APIResponse> {
    const src = await this.visor.getAttribute('src');
    return this.page.request.get(src ?? 'about:blank');
  }

  mensaje(texto: string): Locator {
    return this.page.getByText(texto, { exact: true });
  }
}
