import { slugify } from '../../../src/app/shared/utils/slugify';

describe('slugify', () => {
  test.each([
    ['Ben 10: Dynamite', 'ben-10-dynamite'],
    ['Spider-Man', 'spider-man'],
    ['  Maus  ', 'maus'],
    ['Batman: Año Uno', 'batman-ano-uno'],
    ['Camión Ñandú', 'camion-nandu'],
    ['A    B', 'a-b'],
    ['--a--', 'a'],
    ['MAYÚSCULAS', 'mayusculas'],
  ])('slugify(%j) -> %j', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  test.each([[''], ['   '], ['!!!'], ['¿?']])('devuelve cadena vacía para %j', (input) => {
    expect(slugify(input)).toBe('');
  });

  test('es idempotente', () => {
    const once = slugify('Ben 10: Dynamite');

    expect(slugify(once)).toBe(once);
  });
});
