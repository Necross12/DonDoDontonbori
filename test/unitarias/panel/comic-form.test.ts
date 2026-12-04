/*
Formulario de cómic del panel (src/app/pages/admin/comic-form/comic-form.ts) sin plantilla:
se crea la clase con sus dependencias falsas y se usa su FormGroup directamente.
PAN-08 revisa el lado del componente (hasPendingChanges); el guard que pregunta antes de salir
ya se prueba en test/unitarias/guards/pending-changes-guard.test.ts.
*/
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ComicForm } from '../../../src/app/pages/admin/comic-form/comic-form';
import { ApiError } from '../../../src/app/shared/api/api-error';
import { DataState } from '../../../src/app/shared/components/data-state/data-state';
import { FormField } from '../../../src/app/shared/components/form-field/form-field';
import type { Comic } from '../../../src/app/shared/models/comic';
import { ComicRepository } from '../../../src/app/shared/repositories/comic-repository';
import { ComicStore } from '../../../src/app/shared/services/comic-store';
import { TagServices } from '../../../src/app/shared/services/tag-services';
import { Toast } from '../../../src/app/shared/services/toast/toast';

interface FormularioDePrueba {
  form: ComicForm['form'];
  hasPendingChanges(): boolean;
  submit(): Promise<void>;
  submitError(): string | null;
  slugPreview(): string;
  toggleTag(nombre: string): void;
  isSelected(nombre: string): boolean;
  loading(): boolean;
  loadError(): ApiError | null;
  reload(): void;
  cover(): string;
  onCoverChange(event: Event): void;
  onCoverError(): void;
}

const comicGuardado = {
  id: 'ben-10-dynamite',
  title: 'Ben 10: Dynamite',
  description: 'Ben vuelve a usar el Omnitrix en una aventura nueva.',
  publisher: 'DonDo Pruebas',
  cover: '/comics/ben-10/cover.jpg',
  status: 'paused',
  genres: ['Acción'],
  writers: [{ name: 'Gon', role: 'writer' }],
  artists: [{ name: 'Ana', role: 'artist' }],
} as unknown as Comic;

describe('Formulario de cómic', () => {
  const repositorio = { exists: jest.fn(), getById: jest.fn() };
  const store = { create: jest.fn(), update: jest.fn() };
  const router = { navigate: jest.fn() };
  const toast = { show: jest.fn() };
  const tags = { tags: signal([{ id: '1', name: 'Acción' }]), load: jest.fn() };

  function crear(id: string | null = null): FormularioDePrueba {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
        { provide: Router, useValue: router },
        { provide: ComicRepository, useValue: repositorio },
        { provide: ComicStore, useValue: store },
        { provide: Toast, useValue: toast },
        { provide: TagServices, useValue: tags },
      ],
    });
    return TestBed.runInInjectionContext(() => new ComicForm()) as unknown as FormularioDePrueba;
  }

  async function abrirFixtureDOM(): Promise<ComponentFixture<ComicForm>> {
    jest.useRealTimers();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'ben-10-dynamite' }) } },
        },
        { provide: Router, useValue: router },
        { provide: ComicRepository, useValue: repositorio },
        { provide: ComicStore, useValue: store },
        { provide: Toast, useValue: toast },
        { provide: TagServices, useValue: tags },
      ],
    });
    TestBed.overrideComponent(ComicForm, {
      set: {
        template: readFileSync(
          join('src', 'app', 'pages', 'admin', 'comic-form', 'comic-form.html'),
          'utf8',
        ),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });
    TestBed.overrideComponent(FormField, {
      set: {
        template: readFileSync(
          join('src', 'app', 'shared', 'components', 'form-field', 'form-field.html'),
          'utf8',
        ),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });
    TestBed.overrideComponent(DataState, {
      set: {
        template: readFileSync(
          join('src', 'app', 'shared', 'components', 'data-state', 'data-state.html'),
          'utf8',
        ),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });

    const fixture = TestBed.createComponent(ComicForm);
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  // Llena todos los campos con datos válidos y espera al validador asíncrono del título.
  function llenar(formulario: FormularioDePrueba): void {
    formulario.form.setValue({
      title: '  Cómic de Prueba  ',
      synopsis: 'Un cómic hecho solo para las pruebas unitarias.',
      publisher: 'DonDo Pruebas',
      writers: 'Gon, Luis',
      artists: 'Ana',
      status: 'ongoing',
      genres: ['Acción'],
      cover: null,
    });
    formulario.form.markAsDirty();
    jest.advanceTimersByTime(400);
  }

  beforeEach(() => {
    jest.useFakeTimers();
    repositorio.exists.mockReturnValue(of(false));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('carga los tags al abrirse', () => {
    crear();

    expect(tags.load).toHaveBeenCalled();
  });

  it('PAN-08 sin cambios no hay nada pendiente', () => {
    expect(crear().hasPendingChanges()).toBe(false);
  });

  it('PAN-08 al escribir en un campo hay cambios pendientes', () => {
    const formulario = crear();

    formulario.form.controls.title.setValue('Otro título');
    formulario.form.controls.title.markAsDirty();

    expect(formulario.hasPendingChanges()).toBe(true);
  });

  it('PAN-08 marcar un tag también cuenta como cambio', () => {
    const formulario = crear();

    formulario.toggleTag('Acción');
    expect(formulario.isSelected('Acción')).toBe(true);
    expect(formulario.hasPendingChanges()).toBe(true);

    formulario.toggleTag('Acción');
    expect(formulario.isSelected('Acción')).toBe(false);
  });

  it('PAN-07 un título con solo espacios marca blank y no se envía', async () => {
    const formulario = crear();
    llenar(formulario);
    formulario.form.controls.title.setValue('     ');

    await formulario.submit();

    expect(formulario.form.controls.title.hasError('blank')).toBe(true);
    expect(store.create).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith('Revisa los campos marcados.', 'error');
  });

  it('PAN-01 un título que ya existe marca idTaken', () => {
    repositorio.exists.mockReturnValue(of(true));
    const formulario = crear();

    llenar(formulario);

    expect(formulario.form.controls.title.hasError('idTaken')).toBe(true);
  });

  it('PAN-01 muestra el identificador que tendrá el cómic', () => {
    const formulario = crear();

    expect(formulario.slugPreview()).toBe('mi-comic');
    formulario.form.controls.title.setValue('Cómic de Prueba');
    expect(formulario.slugPreview()).toBe('comic-de-prueba');
  });

  it('PAN-01 un cómic válido se guarda, ya no queda pendiente y regresa a la lista', async () => {
    store.create.mockResolvedValue({});
    const formulario = crear();
    llenar(formulario);

    await formulario.submit();

    expect(store.create).toHaveBeenCalledWith('comic-de-prueba', {
      title: 'Cómic de Prueba',
      description: 'Un cómic hecho solo para las pruebas unitarias.',
      publisher: 'DonDo Pruebas',
      cover: '/recursos/portada-default.jpg',
      status: 'ongoing',
      genres: ['Acción'],
      involved: [
        { name: 'Gon', role: 'writer' },
        { name: 'Luis', role: 'writer' },
        { name: 'Ana', role: 'artist' },
      ],
    });
    expect(formulario.hasPendingChanges()).toBe(false);
    expect(toast.show).toHaveBeenCalledWith('Cómic creado correctamente.');
    expect(router.navigate).toHaveBeenCalledWith(['/panel/comics']);
  });

  it('PAN-01 si la API rechaza el cómic se muestra el motivo y no sale del formulario', async () => {
    store.create.mockRejectedValue(new Error('Ya existe un registro con esos datos.'));
    const formulario = crear();
    llenar(formulario);

    await formulario.submit();

    expect(formulario.submitError()).toBe('Ya existe un registro con esos datos.');
    expect(toast.show).toHaveBeenCalledWith('Ya existe un registro con esos datos.', 'error');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(formulario.hasPendingChanges()).toBe(true);
  });

  it('EST-01 al editar carga el cómic, cambia el estado y guarda con update', async () => {
    repositorio.getById.mockReturnValue(of(comicGuardado));
    store.update.mockResolvedValue({});
    const formulario = crear('ben-10-dynamite');
    TestBed.tick();

    expect(formulario.form.getRawValue()).toMatchObject({
      title: 'Ben 10: Dynamite',
      writers: 'Gon',
      artists: 'Ana',
      status: 'paused',
    });
    expect(formulario.hasPendingChanges()).toBe(false);

    formulario.form.controls.status.setValue('completed');
    await formulario.submit();

    expect(repositorio.exists).not.toHaveBeenCalled(); // al editar no se valida el id
    expect(store.update).toHaveBeenCalledWith(
      'ben-10-dynamite',
      expect.objectContaining({ status: 'completed', cover: '/comics/ben-10/cover.jpg' }),
    );
    expect(toast.show).toHaveBeenCalledWith('Cómic actualizado correctamente.');
  });

  describe('Portada', () => {
    const elegir = (formulario: FormularioDePrueba, archivo: File | null) =>
      formulario.onCoverChange({ target: { files: { item: () => archivo } } } as unknown as Event);

    beforeEach(() => {
      URL.createObjectURL = jest.fn(() => 'blob:portada');
      URL.revokeObjectURL = jest.fn();
    });

    it('PAN-09 una imagen válida se muestra como vista previa', () => {
      const formulario = crear();

      elegir(formulario, new File([new Uint8Array(10)], 'p.png', { type: 'image/png' }));

      expect(formulario.cover()).toBe('blob:portada');
      expect(formulario.hasPendingChanges()).toBe(true);
    });

    it('PAN-09 un archivo que no es imagen marca coverType y deja la portada anterior', () => {
      const formulario = crear();

      elegir(formulario, new File(['hola'], 'notas.txt', { type: 'text/plain' }));

      expect(formulario.form.controls.cover.hasError('coverType')).toBe(true);
      expect(formulario.cover()).toBe('/recursos/portada-default.jpg');
    });

    it('PAN-09 al cambiar de imagen y al salir se libera la vista previa anterior', () => {
      const formulario = crear();
      const imagen = new File([new Uint8Array(10)], 'p.png', { type: 'image/png' });

      elegir(formulario, imagen);
      elegir(formulario, null);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:portada');

      elegir(formulario, imagen);
      TestBed.resetTestingModule(); // destruye el componente
      expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
    });

    it('si la imagen de la portada no carga se usa la portada por defecto', () => {
      const formulario = crear();
      elegir(formulario, new File([new Uint8Array(10)], 'p.png', { type: 'image/png' }));

      formulario.onCoverError();

      expect(formulario.cover()).toBe('/recursos/portada-default.jpg');
    });

    it('PAN-09 si la imagen no se puede procesar se muestra el error y no se guarda', async () => {
      // createImageBitmap no existe fuera del navegador, como cuando la imagen está dañada
      const formulario = crear();
      llenar(formulario);
      elegir(formulario, new File([new Uint8Array(10)], 'p.png', { type: 'image/png' }));

      await formulario.submit();

      expect(formulario.submitError()).toBe('No se pudo procesar la imagen seleccionada.');
      expect(store.create).not.toHaveBeenCalled();
    });
  });

  it('no envía dos veces mientras se está guardando', async () => {
    let terminar = () => undefined as void;
    store.create.mockReturnValue(new Promise<void>((listo) => (terminar = listo)));
    const formulario = crear();
    llenar(formulario);

    const primero = formulario.submit();
    await formulario.submit();
    terminar();
    await primero;

    expect(store.create).toHaveBeenCalledTimes(1);
  });

  it('renderiza en el DOM el error del título inválido después de intentar enviar', async () => {
    repositorio.getById.mockReturnValue(of(comicGuardado));
    const fixture = await abrirFixtureDOM();
    fixture.componentInstance.form.controls.title.setValue('');
    fixture.detectChanges();

    await (fixture.componentInstance as unknown as { submit(): Promise<void> }).submit();
    await fixture.whenStable();
    fixture.detectChanges();

    const error = fixture.nativeElement
      .querySelector('#comic-title')
      ?.closest('.field')
      ?.querySelector('[role="alert"]');
    expect(error?.textContent).toContain('Este campo es obligatorio.');
  });

  it('deshabilita en el DOM el botón mientras se guarda el cómic', async () => {
    let terminar!: () => void;
    store.update.mockReturnValue(new Promise<void>((resolve) => (terminar = resolve)));
    repositorio.getById.mockReturnValue(of(comicGuardado));
    const fixture = await abrirFixtureDOM();
    const boton = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;

    const guardado = (
      fixture.componentInstance as unknown as {
        submit(): Promise<void>;
      }
    ).submit();
    fixture.detectChanges();

    expect(boton.disabled).toBe(true);

    terminar();
    await guardado;
    fixture.detectChanges();
  });

  it('un error que no es Error muestra un mensaje genérico', async () => {
    store.create.mockRejectedValue('sin red');
    const formulario = crear();
    llenar(formulario);

    await formulario.submit();

    expect(formulario.submitError()).toBe('No se pudo guardar el cómic.');
  });

  it('al editar, "Reintentar" vuelve a pedir el cómic', () => {
    repositorio.getById.mockReturnValue(of(comicGuardado));
    const formulario = crear('ben-10-dynamite');
    TestBed.tick();

    formulario.reload();

    expect(repositorio.getById).toHaveBeenCalledTimes(2);
  });

  it('al editar un cómic que no existe muestra el error en vez de "cargando"', () => {
    const noExiste = new ApiError('Cómic no encontrado.', 404);
    repositorio.getById.mockReturnValue(throwError(() => noExiste));
    const formulario = crear('no-existe');
    TestBed.tick();

    expect(formulario.loading()).toBe(false);
    expect(formulario.loadError()).toBe(noExiste);
  });
});
