import type { Locator, Page } from '@playwright/test';

/**
 * Page Object de "Mis cómics" (/panel/comics, src/app/pages/admin/comic-list/), del buscador del
 * header que filtra la lista y del diálogo de confirmación que aparece al eliminar.
 */
export class ComicListPage {
  readonly buscador: Locator;
  readonly dialogo: Locator;
  readonly sinResultados: Locator;

  constructor(private readonly page: Page) {
    this.buscador = page.getByRole('searchbox', { name: 'Buscar' });
    this.dialogo = page.getByRole('dialog');
    this.sinResultados = page.getByText('Ningún cómic coincide con la búsqueda.');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/panel/comics');
  }

  /** La lista tiene páginas de 4; se filtra por título para encontrar el cómic. */
  async buscar(titulo: string): Promise<void> {
    await this.buscador.fill(titulo);
  }

  fila(titulo: string): Locator {
    return this.page.getByRole('row').filter({ hasText: titulo });
  }

  estadoDe(titulo: string): Locator {
    return this.fila(titulo).locator('.badge');
  }

  async editar(titulo: string): Promise<void> {
    await this.fila(titulo).getByRole('link', { name: 'Editar' }).click();
  }

  async pedirEliminar(titulo: string): Promise<void> {
    await this.fila(titulo).getByRole('button', { name: 'Eliminar' }).click();
  }

  async responderConfirmacion(respuesta: 'Sí' | 'No'): Promise<void> {
    await this.dialogo.getByRole('button', { name: respuesta, exact: true }).click();
  }

  aviso(texto: string): Locator {
    return this.page.locator('.toasts').getByText(texto);
  }
}
