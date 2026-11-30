import { createBdd, test as base } from 'playwright-bdd';
import { DetailPage } from '../../paginas/detail-page';
import { ReaderPage } from '../../paginas/reader-page';

/**
 * Fixtures de los pasos de lectura: cada escenario recibe sus propios Page Objects.
 * playwright-bdd detecta este `test` porque está dentro de los archivos de pasos (pasos/*.ts).
 */
export const test = base.extend<{ detalle: DetailPage; lector: ReaderPage }>({
  detalle: async ({ page }, use) => use(new DetailPage(page)),
  lector: async ({ page }, use) => use(new ReaderPage(page)),
});

export const { Given, When, Then } = createBdd(test);
