import type { Locator, Page } from '@playwright/test';

/**
 * Page Object del registro de cuenta (/registro, src/app/pages/register/).
 * Agrupa los selectores y las acciones; las aserciones se quedan en los pasos.
 */
export class RegistroPage {
  readonly nombre: Locator;
  readonly correo: Locator;
  readonly contrasena: Locator;
  readonly repetirContrasena: Locator;
  readonly condiciones: Locator;
  readonly crearCuenta: Locator;

  constructor(private readonly page: Page) {
    this.nombre = page.getByLabel('Nombre o nickname');
    this.correo = page.getByLabel('Correo');
    this.contrasena = page.getByLabel('Contraseña', { exact: true });
    this.repetirContrasena = page.getByLabel('Repetir contraseña');
    this.condiciones = page.getByLabel('Estoy de acuerdo con las condiciones de uso');
    this.crearCuenta = page.getByRole('button', { name: 'Aceptar y crear cuenta' });
  }

  async abrir(): Promise<void> {
    await this.page.goto('/registro');
  }

  async llenar(datos: { nombre: string; correo: string; contrasena: string }): Promise<void> {
    await this.nombre.fill(datos.nombre);
    await this.correo.fill(datos.correo);
    await this.contrasena.fill(datos.contrasena);
    await this.repetirContrasena.fill(datos.contrasena);
    await this.condiciones.check();
  }

  async enviar(): Promise<void> {
    await this.crearCuenta.click();
  }

  /** Mensaje de error que muestra el campo (app-form-field lo pone con role="alert"). */
  errorDe(campo: Locator): Locator {
    return campo.locator('xpath=ancestor::div[contains(@class,"field")][1]').getByRole('alert');
  }
}
