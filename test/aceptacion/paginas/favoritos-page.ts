import type { Locator, Page } from '@playwright/test';

/**
 * Page Object de favoritos: el corazón de las tarjetas (catálogo y favoritos) y la página
 * "Mis favoritos" (/favoritos, src/app/pages/comics/favorites/). Adaptado de la versión con
 * Selenium de la rama test/KAN-92-e2e-navegacion.
 */
export class FavoritosPage {
  readonly enlaceDelMenu: Locator;
  readonly titulo: Locator;

  constructor(private readonly page: Page) {
    this.enlaceDelMenu = page.locator('.nav-links').getByRole('link', { name: 'Favoritos' });
    this.titulo = page.getByRole('heading', { level: 1, name: 'Mis favoritos' });
  }

  /** Navega con el enlace del encabezado, como lo haría el usuario. */
  async abrirDesdeElMenu(): Promise<void> {
    await this.enlaceDelMenu.click();
  }

  /** Corazón de la tarjeta de un cómic (sirve en el catálogo y en favoritos). */
  corazon(titulo: string): Locator {
    return this.page
      .locator('app-comic-card')
      .filter({ has: this.page.getByRole('heading', { name: titulo, exact: true }) })
      .locator('button.heart');
  }

  /** Tarjeta del cómic dentro de "Mis favoritos". */
  tarjeta(titulo: string): Locator {
    return this.page
      .locator('section', { has: this.titulo })
      .getByRole('heading', { name: titulo, exact: true });
  }
}
