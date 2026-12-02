/*
Validadores del formulario de cómic: src/app/shared/validators/form-validators.ts (los usa el
formulario del panel) y comic-validators.ts (versión anterior con la misma idea).

Datos:
  datos/validadores-texto.csv  validador, valor y error esperado (vacío = válido; "(null)" = sin valor)
  datos/portada.csv            tipo y tamaño del archivo de portada (BVA en 5 MB)
  datos/rutas-portada.csv      rutas de portada dentro de /public
*/
import { FormControl, FormGroup, type ValidatorFn } from '@angular/forms';
import { firstValueFrom, isObservable, of, throwError, type Observable } from 'rxjs';
import { join } from 'node:path';
import type { ComicRepository } from '../../../src/app/shared/repositories/comic-repository';
import * as comic from '../../../src/app/shared/validators/comic-validators';
import * as form from '../../../src/app/shared/validators/form-validators';
import { leerCsv } from '../../compartido/leer-csv';

const datos = (archivo: string) => leerCsv(join(__dirname, 'datos', archivo));

const validadoresDeTexto: Record<string, ValidatorFn> = {
  'form.notBlank': form.notBlank,
  'form.namesList': form.namesList,
  'comic.noBlank': comic.noBlank,
  'comic.namesList': comic.namesList,
};

/** En los CSV, "(null)" representa un control sin valor (FormControl con null). */
const valorDelCsv = (valor: unknown): unknown => (valor === '(null)' ? null : valor);

/** Primer error que regresa el validador, o '' si el valor es válido. */
function errorDe(validador: ValidatorFn, valor: unknown): string {
  const errores = validador(new FormControl(valorDelCsv(valor)));
  return errores ? (Object.keys(errores)[0] ?? '') : '';
}

describe('Validadores de texto del formulario de cómic', () => {
  it.each(datos('validadores-texto.csv'))(
    '$caso $validador: $descripcion',
    ({ validador, valor, error }) => {
      expect(errorDe(validadoresDeTexto[validador!]!, valor)).toBe(error);
    },
  );

  it.each([form.parseNames, comic.parseNames])(
    'PAN-01 separa escritores por coma y quita espacios y vacíos (%#)',
    (parseNames) => {
      expect(parseNames(' Ana ,Luis,, ')).toEqual(['Ana', 'Luis']);
    },
  );
});

describe('Portada del formulario (coverFile, límite de 5 MB)', () => {
  it.each(datos('portada.csv'))('$caso $descripcion', ({ tipo, bytes, error }) => {
    const archivo = new File([new Uint8Array(Number(bytes))], 'portada', { type: tipo });

    expect(errorDe(form.coverFile, archivo)).toBe(error);
  });

  it('PAN-09 sin archivo no marca error (se usa la portada por defecto)', () => {
    expect(errorDe(form.coverFile, null)).toBe('');
  });

  it('PAN-09 el límite del formulario es de 5 MB', () => {
    expect(form.TAMAÑO_MAXIMO).toBe(5 * 1024 * 1024);
  });
});

describe('Ruta de portada dentro de /public (publicAsset)', () => {
  const rutaDePortada = comic.publicAsset(['jpg', 'jpeg', 'png', 'webp']);

  it.each(datos('rutas-portada.csv'))('$caso $descripcion', ({ valor, error }) => {
    expect(errorDe(rutaDePortada, valor)).toBe(error);
  });
});

describe.each([
  ['form-validators', form.minSelected],
  ['comic-validators', comic.minSelected],
])('minSelected de %s (al menos un tag)', (_archivo, minSelected) => {
  it.each([
    [[], false],
    [['Acción'], true],
    [['Acción', 'Drama'], true],
    [null, false],
  ])('PAN-06 con %j es válido: %s', (valor, valido) => {
    expect(minSelected(1)(new FormControl(valor))).toEqual(
      valido ? null : expect.objectContaining({ minSelected: expect.anything() }),
    );
  });
});

describe('sameAs (confirmar contraseña)', () => {
  // El validador lee al control hermano, así que se vuelve a correr ya dentro del grupo
  function grupo(password: string, confirmacion: string) {
    const formulario = new FormGroup({
      password: new FormControl(password),
      confirm: new FormControl(confirmacion, form.sameAs('password')),
    });
    formulario.controls.confirm.updateValueAndValidity();
    return formulario;
  }

  it('acepta las dos contraseñas iguales', () => {
    expect(grupo('Secreta123', 'Secreta123').controls.confirm.errors).toBeNull();
  });

  it('marca mismatch si no coinciden', () => {
    expect(grupo('Secreta123', 'Secreta124').controls.confirm.errors).toEqual({ mismatch: true });
  });

  it('no marca nada si el control no está en un grupo', () => {
    expect(form.sameAs('password')(new FormControl('x'))).toBeNull();
  });
});

describe.each([
  ['form-validators', form.uniqueComicId],
  ['comic-validators', comic.uniqueComicId],
])('uniqueComicId de %s (el slug del título no debe existir)', (_archivo, uniqueComicId) => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function validar(titulo: string, existe: () => Observable<boolean>) {
    const repositorio = { exists: jest.fn(existe) } as unknown as ComicRepository;
    const resultado = uniqueComicId(repositorio)(new FormControl(titulo));
    const observable = isObservable(resultado) ? resultado : of(resultado);
    const promesa = firstValueFrom(observable);
    jest.advanceTimersByTime(400); // el validador espera 400 ms antes de preguntar
    return { promesa, repositorio };
  }

  it('PAN-01 marca idTaken si el slug ya existe', async () => {
    const { promesa, repositorio } = validar('Ben 10: Dynamite', () => of(true));

    await expect(promesa).resolves.toEqual({ idTaken: true });
    expect(repositorio.exists).toHaveBeenCalledWith('ben-10-dynamite');
  });

  it('PAN-01 deja pasar un título nuevo', async () => {
    await expect(validar('Cómic nuevo', () => of(false)).promesa).resolves.toBeNull();
  });

  it('PAN-04 un título sin letras ni números no pregunta a la API', async () => {
    const { promesa, repositorio } = validar('¿¿??', () => of(true));

    await expect(promesa).resolves.toBeNull();
    expect(repositorio.exists).not.toHaveBeenCalled();
  });

  it('si la API falla no bloquea el formulario', async () => {
    const { promesa } = validar('Cómic nuevo', () => throwError(() => new Error('sin red')));

    await expect(promesa).resolves.toBeNull();
  });
});
