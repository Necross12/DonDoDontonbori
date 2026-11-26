import { By, type WebDriver, type WebElement } from 'selenium-webdriver';
import { visible } from '../../support/mundo';

export class FavoritesPage {
  private readonly enlaceDelMenu = By.css('.nav-links a[href="/favoritos"]');

  constructor(private readonly driver: WebDriver) {}

  /** Navega con el enlace del encabezado, como lo haría el usuario. */
  async abrirDesdeElMenu(): Promise<void> {
    await (await visible(this.driver, this.enlaceDelMenu)).click();
  }

  /** Corazón de la tarjeta de un cómic (sirve en el catálogo y en favoritos). */
  corazon(titulo: string): Promise<WebElement> {
    return visible(
      this.driver,
      By.xpath(`//article[.//h3[normalize-space()="${titulo}"]]//button[contains(@class,"heart")]`),
    );
  }

  /** Espera la tarjeta dentro de "Mis favoritos"; falla si no llega en el tiempo dado. */
  async esperarTarjeta(titulo: string, espera: number): Promise<void> {
    await visible(
      this.driver,
      By.xpath(
        `//section[h1[normalize-space()="Mis favoritos"]]//h3[normalize-space()="${titulo}"]`,
      ),
      espera,
    );
  }
}
