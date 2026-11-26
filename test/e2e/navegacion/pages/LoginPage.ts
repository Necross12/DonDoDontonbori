import { By, type WebDriver } from 'selenium-webdriver';
import { ESPERA_MS, visible, WEB } from '../../support/mundo';

export class LoginPage {
  private readonly correo = By.id('login-email');
  private readonly contrasena = By.css('input[formcontrolname="password"]');
  private readonly entrar = By.css('form button[type="submit"]');
  private readonly enlaceDelMenu = By.css('.nav-links a[href="/login"]');

  constructor(private readonly driver: WebDriver) {}

  async abrir(): Promise<void> {
    await this.driver.get(`${WEB}/login`);
  }

  /** El encabezado solo ofrece iniciar sesión cuando no hay una. */
  async esperarSinSesion(): Promise<void> {
    await this.driver.get(`${WEB}/catalogo`);
    await visible(this.driver, this.enlaceDelMenu);
  }

  /** Llena el formulario y espera a salir del login. */
  async iniciarSesion(email: string, password: string): Promise<void> {
    await (await visible(this.driver, this.correo)).sendKeys(email);
    await this.driver.findElement(this.contrasena).sendKeys(password);
    await this.driver.findElement(this.entrar).click();
    await this.driver.wait(
      async () => !new URL(await this.driver.getCurrentUrl()).pathname.startsWith('/login'),
      ESPERA_MS,
      'El inicio de sesión no salió de /login.',
    );
  }
}
