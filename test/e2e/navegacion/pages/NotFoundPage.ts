import { By, type WebDriver } from 'selenium-webdriver';
import { visible } from '../../support/mundo';

export class NotFoundPage {
  private readonly codigo = By.css('section.status h1');
  private readonly mensaje = By.css('section.status p');
  private readonly volver = By.linkText('Volver al catálogo');

  constructor(private readonly driver: WebDriver) {}

  async textoDelCodigo(): Promise<string> {
    return (await visible(this.driver, this.codigo)).getText();
  }

  async textoDelMensaje(): Promise<string> {
    return (await visible(this.driver, this.mensaje)).getText();
  }

  async volverAlCatalogo(): Promise<void> {
    await (await visible(this.driver, this.volver)).click();
  }
}
