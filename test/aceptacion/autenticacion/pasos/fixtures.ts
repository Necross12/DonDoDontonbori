import { createBdd } from 'playwright-bdd';
import { RegistroPage } from '../../paginas/registro-page';
import { test as panel } from '../../panel/pasos/fixtures';

/**
 * Fixtures de los pasos de autenticación. Se extienden de los del panel para reutilizar su paso
 * "que inicié sesión como {string}" y su LoginPage (`login`) sin duplicarlos.
 */
export const test = panel.extend<{ registro: RegistroPage }>({
  registro: async ({ page }, use) => use(new RegistroPage(page)),
});

export const { Given, When, Then } = createBdd(test);
