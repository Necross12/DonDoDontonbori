import { createBdd } from 'playwright-bdd';
import { EstadoPage } from '../../paginas/estado-page';
import { FavoritosPage } from '../../paginas/favoritos-page';
import { test as catalogo } from '../../catalogo/pasos/fixtures';

/**
 * Fixtures de los pasos de favoritos. Se extienden de los del catálogo (que a su vez extienden los
 * del panel) para reutilizar "que inicié sesión como…", "que estoy en el catálogo" y "busco…".
 */
export const test = catalogo.extend<{ favoritos: FavoritosPage; estado: EstadoPage }>({
  favoritos: async ({ page }, use) => use(new FavoritosPage(page)),
  estado: async ({ page }, use) => use(new EstadoPage(page)),
});

export const { Given, When, Then } = createBdd(test);

/** API del entorno de pruebas (test/compartido/entorno-local.ts escucha en el puerto 3000). */
export const API = 'http://localhost:3000';
