import { Comic } from '../../../src/app/shared/models/comic';

/** Crea un Comic de prueba; solo se llenan los campos que usa el catálogo. */
export function makeComic(overrides: Record<string, unknown> = {}): Comic {
  return {
    id: 'x',
    title: 'Título',
    involved: [],
    publisher: 'Editorial',
    genres: [],
    ...overrides,
  } as unknown as Comic;
}

export const COMICS: Comic[] = [
  makeComic({
    id: 'c1',
    title: 'Ben 10: Dynamite',
    involved: [{ name: 'Ana Pérez' }],
    publisher: 'Marvel',
    genres: ['Acción', 'Aventura'],
  }),
  makeComic({
    id: 'c2',
    title: 'Batman: Año Uno',
    involved: [{ name: 'Frank Miller' }],
    publisher: 'DC Comics',
    genres: ['Acción', 'Crimen'],
  }),
  makeComic({
    id: 'c3',
    title: 'Spider-Man',
    involved: [{ name: 'Stan Lee' }],
    publisher: 'Marvel',
    genres: ['Superhéroes', 'Aventura'],
  }),
  makeComic({
    id: 'c4',
    title: 'Maus',
    involved: [{ name: 'Art Spiegelman' }],
    publisher: 'Pantheon',
    genres: ['Drama', 'Historia'],
  }),
];
