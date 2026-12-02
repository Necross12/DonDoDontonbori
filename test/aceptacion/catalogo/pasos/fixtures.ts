import { createBdd } from 'playwright-bdd';
import { CatalogoPage } from '../../paginas/catalogo-page';
import { test as panel } from '../../panel/pasos/fixtures';

/**
 * Fixtures de los pasos del catálogo. Se extienden de los del panel, igual que autenticación y
 * favoritos, para que todos compartan el mismo paso de inicio de sesión.
 */
export const test = panel.extend<{ catalogo: CatalogoPage }>({
  catalogo: async ({ page }, use) => use(new CatalogoPage(page)),
});

export const { Given, When, Then } = createBdd(test);
