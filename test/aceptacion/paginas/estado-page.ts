import type { Locator, Page } from '@playwright/test';

/**
 * Page Object de las páginas de estado: 404 (src/app/pages/not-found/) y 403
 * (src/app/pages/forbidden/). Las dos muestran el código en un <h1> y "Volver al catálogo".
 */
export class EstadoPage {
  readonly volverAlCatalogo: Locator;

  constructor(private readonly page: Page) {
    this.volverAlCatalogo = page.getByRole('link', { name: 'Volver al catálogo' });
  }

  codigo(codigo: string): Locator {
    return this.page.locator('section.status').getByRole('heading', { name: codigo, exact: true });
  }
}
