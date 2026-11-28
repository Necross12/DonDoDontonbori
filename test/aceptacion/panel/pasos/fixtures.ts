import { createBdd, test as base } from 'playwright-bdd';
import { ComicFormPage } from '../../paginas/comic-form-page';
import { ComicListPage } from '../../paginas/comic-list-page';
import { LoginPage } from '../../paginas/login-page';

/** Lo que un escenario recuerda entre pasos: con qué cuenta entró y qué cómic está usando. */
export interface Escenario {
  email: string;
  password: string;
  /** Título real del cómic, ya con la hora al final para que sea único. */
  titulo: string;
}

/**
 * Fixtures de los pasos del panel: cada escenario recibe sus propios Page Objects y su estado.
 * playwright-bdd detecta este `test` porque está dentro de los archivos de pasos (pasos/*.ts).
 */
export const test = base.extend<{
  login: LoginPage;
  formulario: ComicFormPage;
  lista: ComicListPage;
  escenario: Escenario;
}>({
  login: async ({ page }, use) => use(new LoginPage(page)),
  formulario: async ({ page }, use) => use(new ComicFormPage(page)),
  lista: async ({ page }, use) => use(new ComicListPage(page)),
  // eslint-disable-next-line no-empty-pattern
  escenario: async ({}, use) => use({ email: '', password: '', titulo: '' }),
});

export const { Given, When, Then } = createBdd(test);
