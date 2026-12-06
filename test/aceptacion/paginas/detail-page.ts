import type { Locator, Page } from '@playwright/test';

/**
 * Page Object del detalle de un cómic (/comics/:id, src/app/pages/comics/detail/) y de la
 * página 404. Agrupa los selectores y las acciones; las aserciones se quedan en los pasos.
 */
export class DetailPage {
  readonly titulo: Locator;
  readonly portada: Locator;
  readonly sinopsis: Locator;
  readonly capitulos: Locator;
  readonly paginaNoEncontrada: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByRole('heading', { level: 1 });
    this.portada = page.locator('img.cover');
    this.sinopsis = page.locator('.description');
    this.capitulos = page.locator('app-chapter-item');
    this.paginaNoEncontrada = page.getByRole('heading', { name: '404', exact: true });
  }

  async abrir(id: string): Promise<void> {
    await this.page.goto(`/comics/${id}`);
  }

  /** Valor de un dato de la ficha (Estado, Editorial, Escritor…): el <dd> junto a su <dt>. */
  dato(nombre: string): Locator {
    return this.page.locator(`dl.facts dt:text-is("${nombre}") + dd`);
  }

  /** Etiqueta ("Capítulo 01") del capítulo en la posición indicada, empezando en 0. */
  etiquetaDelCapitulo(posicion: number): Locator {
    return this.capitulos.nth(posicion).locator('.label');
  }

  estadoDelCapitulo(posicion: number): Locator {
    return this.capitulos.nth(posicion).locator('.badge-read');
  }

  /** El ojo de la fila alterna leído/no leído sin abrir el capítulo. */
  async alternarLecturaDelCapitulo(posicion: number): Promise<void> {
    await this.estadoDelCapitulo(posicion).click();
  }

  async elegirCapitulo(etiqueta: string): Promise<void> {
    await this.capitulos.getByRole('link').filter({ hasText: etiqueta }).click();
  }

  mensaje(texto: string): Locator {
    return this.page.getByText(texto, { exact: true });
  }
}
