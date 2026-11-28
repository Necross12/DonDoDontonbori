/*
Esquemas de zod que revisan el cómic y el tag antes de llegar al controlador
(backend/src/validators/schemas.ts). Valores límite sin base de datos; los mismos límites se
prueban contra la API en test/integracion/panel/.

Datos: datos/esquemas-panel.csv (campo y cantidad: caracteres de un texto o elementos de una lista)
*/
import { join } from 'node:path';
import {
  comicInputSchema,
  comicUpdateSchema,
  tagSchema,
} from '../../../backend/src/validators/schemas';
import { leerCsv } from '../../compartido/leer-csv';

const casos = leerCsv(join(__dirname, 'datos', 'esquemas-panel.csv'));

const comicValido = {
  title: 'Cómic de Prueba',
  description: 'Un cómic hecho solo para las pruebas unitarias.',
  publisher: 'DonDo Pruebas',
  cover: '/recursos/portada-default.jpg',
  status: 'ongoing',
  genres: ['Acción'],
  involved: [{ name: 'gon', role: 'writer' }],
};

/** Texto de n caracteres o lista de n géneros distintos, según el campo. */
function valorDe(campo: string, cantidad: number): string | string[] {
  if (campo === 'genres') return Array.from({ length: cantidad }, (_, i) => `Género ${i + 1}`);
  return 'a'.repeat(cantidad);
}

describe('Validar los datos del cómic y del tag', () => {
  it.each(casos)('$caso $descripcion', ({ esquema, campo, cantidad, valido }) => {
    const valor = valorDe(campo!, Number(cantidad));
    const resultado =
      esquema === 'tag'
        ? tagSchema.safeParse({ name: valor })
        : comicInputSchema.safeParse({ ...comicValido, [campo!]: valor });

    expect(resultado.success).toBe(valido === 'si');
  });

  it('PAN-01 un cómic válido pasa y se le quitan los espacios', () => {
    const limpio = comicInputSchema.parse({ ...comicValido, title: '  Cómic de Prueba  ' });

    expect(limpio.title).toBe('Cómic de Prueba');
  });

  it('PAN-07 un título con solo espacios no pasa (trim antes de contar)', () => {
    expect(comicInputSchema.safeParse({ ...comicValido, title: '      ' }).success).toBe(false);
  });

  it.each(['ongoing', 'paused', 'completed'])('EST-01 acepta el estado %s', (status) => {
    expect(comicUpdateSchema.safeParse({ status }).success).toBe(true);
  });

  it.each(['deleted', 'ONGOING', ''])('EST-02 rechaza el estado "%s"', (status) => {
    expect(comicUpdateSchema.safeParse({ status }).success).toBe(false);
  });

  it('TAG-02 un tag con solo espacios no pasa', () => {
    expect(tagSchema.safeParse({ name: '   ' }).success).toBe(false);
  });

  it('TAG-02 el tag no acepta campos extra', () => {
    expect(tagSchema.safeParse({ name: 'Acción', id: 'x' }).success).toBe(false);
  });
});
