import type { Locator, Page } from '@playwright/test';

export interface DatosDeComic {
  titulo: string;
  sinopsis: string;
  editorial: string;
  escritores: string;
  dibujantes: string;
  /** Texto de la opción: "En publicación", "En pausa" o "Finalizado". */
  estado: string;
  tags: string[];
}

/** Page Object del formulario de cómic del panel (/panel/comics/nuevo y /panel/comics/:id/editar). */
export class ComicFormPage {
  readonly titulo: Locator;
  readonly sinopsis: Locator;
  readonly editorial: Locator;
  readonly escritores: Locator;
  readonly dibujantes: Locator;
  readonly estado: Locator;
  readonly guardar: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByLabel('Título');
    this.sinopsis = page.getByLabel('Sinopsis');
    this.editorial = page.getByLabel('Editorial');
    this.escritores = page.getByLabel('Escritor(es), separados por coma');
    this.dibujantes = page.getByLabel('Dibujante(s), separados por coma');
    this.estado = page.getByLabel('Estado');
    this.guardar = page.getByRole('button', { name: /^Guardar/ });
  }

  async abrirNuevo(): Promise<void> {
    await this.page.goto('/panel/comics/nuevo');
  }

  /** Mensaje de error que muestra el campo con esa etiqueta ("Título", "Sinopsis"...). */
  errorDe(etiqueta: string): Locator {
    return this.page
      .locator('.field')
      .filter({ has: this.page.getByText(etiqueta, { exact: true }) })
      .locator('.error');
  }

  tag(nombre: string): Locator {
    return this.page.getByRole('group', { name: 'Tags' }).getByRole('checkbox', { name: nombre });
  }

  /** Escribe el título y espera a que la API confirme que el identificador no existe. */
  async escribirTituloNuevo(titulo: string): Promise<void> {
    const verificado = this.page.waitForResponse(
      (respuesta) =>
        respuesta.request().method() === 'GET' && /\/comics\?id=/.test(respuesta.url()),
    );
    await this.titulo.fill(titulo);
    await verificado;
  }

  async llenarNuevo(datos: DatosDeComic): Promise<void> {
    await this.escribirTituloNuevo(datos.titulo);
    await this.sinopsis.fill(datos.sinopsis);
    await this.editorial.fill(datos.editorial);
    await this.escritores.fill(datos.escritores);
    await this.dibujantes.fill(datos.dibujantes);
    await this.estado.selectOption({ label: datos.estado });
    for (const nombre of datos.tags) await this.tag(nombre).check();
  }

  async cambiarEstado(estado: string): Promise<void> {
    await this.estado.selectOption({ label: estado });
  }
}
