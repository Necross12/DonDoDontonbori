import type { Locator, Page } from '@playwright/test';

/**
 * Page Object del catálogo (/catalogo, src/app/pages/comics/home/) y del buscador del header
 * (src/app/layout/header/). Agrupa los selectores y las acciones; las aserciones van en los pasos.
 */
export class CatalogoPage {
  readonly criterio: Locator;
  readonly texto: Locator;
  readonly tarjetas: Locator;
  readonly paginacion: Locator;
  readonly anterior: Locator;
  readonly siguiente: Locator;

  constructor(private readonly page: Page) {
    this.criterio = page.getByLabel('Buscar por:');
    this.texto = page.getByRole('searchbox', { name: 'Buscar' });
    this.tarjetas = page.locator('app-comic-card');
    this.paginacion = page.getByRole('navigation', { name: 'Paginación' });
    this.anterior = this.paginacion.getByRole('button', { name: 'Anterior', exact: true });
    this.siguiente = this.paginacion.getByRole('button', { name: 'Siguiente', exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto('/catalogo');
    await this.page.waitForLoadState('networkidle');
    await this.tarjetas.first().waitFor();
  }

  /** Busca desde el header: elige el criterio ("Cómic", "Persona", "Editorial" o "Género"). */
  async buscar(texto: string, criterio: string): Promise<void> {
    await this.criterio.selectOption({ label: criterio });
    await this.texto.fill(texto);
  }

  /** Botón con el número de la última página (el que está antes de "Siguiente"). */
  async irALaUltimaPagina(): Promise<void> {
    await this.paginacion.getByRole('button').nth(-2).click();
  }

  titulos(): Locator {
    return this.tarjetas.locator('.title');
  }

  editoriales(): Locator {
    return this.tarjetas.locator('.publisher');
  }

  mensaje(texto: string): Locator {
    return this.page.getByText(texto, { exact: true });
  }
}
