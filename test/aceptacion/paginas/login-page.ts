import type { Locator, Page } from '@playwright/test';

/**
 * Page Object de la pantalla de inicio de sesión y del botón "Salir" del header.
 * Agrupa los selectores y las acciones; las aserciones (expect) se quedan en la prueba.
 * Si la pantalla cambia, solo se actualiza este archivo. Para una pantalla nueva, copiar
 * esta estructura en test/aceptacion/paginas/<pantalla>-page.ts.
 */
export class LoginPage {
  readonly correo: Locator;
  readonly contrasena: Locator;
  readonly iniciarSesion: Locator;
  readonly salir: Locator;
  readonly enlaceIniciarSesion: Locator;
  readonly avisoSesionCerrada: Locator;

  constructor(private readonly page: Page) {
    this.correo = page.getByLabel('Correo');
    this.contrasena = page.getByLabel('Contraseña');
    this.iniciarSesion = page.getByRole('button', { name: 'Iniciar sesión' });
    this.salir = page.getByRole('button', { name: 'Salir' });
    this.enlaceIniciarSesion = page.getByRole('link', { name: 'Iniciar sesión' });
    this.avisoSesionCerrada = page.getByText('Cerraste sesión.');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/login');
  }

  async entrar(email: string, password: string): Promise<void> {
    await this.correo.fill(email);
    await this.contrasena.fill(password);
    await this.iniciarSesion.click();
  }

  async cerrarSesion(): Promise<void> {
    await this.salir.click();
  }
}
