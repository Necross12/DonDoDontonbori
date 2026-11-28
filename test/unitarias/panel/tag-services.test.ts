/*
TagServices (src/app/shared/services/tag-services.ts): guarda la lista de tags del panel y la
mantiene ordenada al crear, renombrar y eliminar. El repositorio HTTP se sustituye por uno falso.
*/
import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { ApiError } from '../../../src/app/shared/api/api-error';
import type { Tag } from '../../../src/app/shared/models/tag';
import { TagRepository } from '../../../src/app/shared/repositories/tag-repository';
import { TagServices } from '../../../src/app/shared/services/tag-services';

const accion: Tag = { id: '1', name: 'Acción' };
const drama: Tag = { id: '2', name: 'Drama' };

describe('TagServices', () => {
  const repositorio = {
    getAll: jest.fn(),
    create: jest.fn(),
    rename: jest.fn(),
    remove: jest.fn(),
  };
  let servicio: TagServices;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TagRepository, useValue: repositorio }],
    });
    servicio = TestBed.inject(TagServices);
  });

  afterEach(() => jest.resetAllMocks());

  function conTags(...tags: Tag[]): void {
    repositorio.getAll.mockReturnValue(of(tags));
    servicio.load();
  }

  it('empieza cargando y sin tags', () => {
    expect(servicio.isLoading()).toBe(true);
    expect(servicio.tags()).toEqual([]);
  });

  it('TAG-01 carga los tags de la API', () => {
    conTags(accion, drama);

    expect(servicio.status()).toBe('loaded');
    expect(servicio.isLoading()).toBe(false);
    expect(servicio.tags()).toEqual([accion, drama]);
  });

  it('no vuelve a pedirlos si ya están cargados, salvo con force', () => {
    conTags(accion);

    servicio.load();
    expect(repositorio.getAll).toHaveBeenCalledTimes(1);

    servicio.load(true);
    expect(repositorio.getAll).toHaveBeenCalledTimes(2);
  });

  it('no repite la petición mientras sigue cargando', () => {
    repositorio.getAll.mockReturnValue(new Subject<Tag[]>());

    servicio.load();
    servicio.load();

    expect(servicio.status()).toBe('loading');
    expect(repositorio.getAll).toHaveBeenCalledTimes(1);
  });

  it('guarda el error si la API falla', () => {
    const error = new ApiError('Error en el servidor.', 500);
    repositorio.getAll.mockReturnValue(throwError(() => error));

    servicio.load();

    expect(servicio.status()).toBe('error');
    expect(servicio.error()).toBe(error);
  });

  it('TAG-01 crea un tag y deja la lista en orden alfabético', async () => {
    conTags(drama);
    repositorio.create.mockReturnValue(of(accion));

    await expect(servicio.create('Acción')).resolves.toEqual(accion);

    expect(repositorio.create).toHaveBeenCalledWith('Acción');
    expect(servicio.tags().map((tag) => tag.name)).toEqual(['Acción', 'Drama']);
  });

  it('PAN-03 un tag repetido regresa el error de la API y no cambia la lista', async () => {
    conTags(accion);
    const repetido = new ApiError('Ya existe un registro con esos datos.', 409);
    repositorio.create.mockReturnValue(throwError(() => repetido));

    await expect(servicio.create('acción')).rejects.toBe(repetido);
    expect(servicio.tags()).toEqual([accion]);
  });

  it('TAG-01 renombra un tag y lo reordena', async () => {
    conTags(accion, drama);
    const renombrado = { id: '1', name: 'Zombis' };
    repositorio.rename.mockReturnValue(of(renombrado));

    await servicio.rename('1', 'Zombis');

    expect(repositorio.rename).toHaveBeenCalledWith('1', 'Zombis');
    expect(servicio.tags()).toEqual([drama, renombrado]);
  });

  it('TAG-01 elimina un tag de la lista', async () => {
    conTags(accion, drama);
    repositorio.remove.mockReturnValue(of(undefined));

    await servicio.remove('1');

    expect(repositorio.remove).toHaveBeenCalledWith('1');
    expect(servicio.tags()).toEqual([drama]);
  });

  it('si eliminar falla, el tag se queda en la lista', async () => {
    conTags(accion);
    repositorio.remove.mockReturnValue(throwError(() => new ApiError('Sin permiso.', 403)));

    await expect(servicio.remove('1')).rejects.toBeInstanceOf(ApiError);
    expect(servicio.tags()).toEqual([accion]);
  });
});
