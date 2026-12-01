import { readFileSync } from 'fs';
import { join } from 'path';
import {
  Criterion,
  SEARCH_CRITERIA,
  SearchServices,
} from '../../../src/app/shared/services/search-services';
import { COMICS } from './helpers';

interface SearchCase {
  description: string;
  criterion: Criterion;
  text: string;
  expected: string[];
}

const cases: SearchCase[] = JSON.parse(
  readFileSync(join(__dirname, 'test-data', 'search-cases.json'), 'utf-8'),
);

describe('SearchServices', () => {
  let service: SearchServices;

  beforeEach(() => {
    service = new SearchServices();
  });

  afterEach(() => {
    service.clear();
  });

  describe('apply (datos desde JSON)', () => {
    test.each(cases)('$description', ({ criterion, text, expected }) => {
      service.setCriterion(criterion);
      service.setText(text);

      const ids = service.apply(COMICS).map((c) => c.id);

      expect(ids).toEqual(expected);
    });
  });

  describe('estado', () => {
    test('valores iniciales: criterio título y texto vacío', () => {
      expect(service.criterion()).toBe('title');
      expect(service.text()).toBe('');
    });

    test('setCriterion y setText actualizan las señales', () => {
      service.setCriterion('genre');
      service.setText('drama');

      expect(service.criterion()).toBe('genre');
      expect(service.text()).toBe('drama');
    });

    test('clear vacía el texto y conserva el criterio', () => {
      service.setCriterion('publisher');
      service.setText('marvel');

      service.clear();

      expect(service.text()).toBe('');
      expect(service.criterion()).toBe('publisher');
    });

    test('expone los 4 criterios configurados', () => {
      expect(service.criteria).toBe(SEARCH_CRITERIA);
      expect(service.criteria.map((c) => c.value)).toEqual([
        'title',
        'person',
        'publisher',
        'genre',
      ]);
    });
  });

  describe('casos límite de apply', () => {
    test('con texto vacío devuelve una copia, no la misma referencia', () => {
      const result = service.apply(COMICS);

      expect(result).toEqual(COMICS);
      expect(result).not.toBe(COMICS);
    });

    test('lista vacía devuelve lista vacía', () => {
      service.setText('batman');

      expect(service.apply([])).toEqual([]);
    });

    test('criterio desconocido devuelve todos los cómics', () => {
      service.setCriterion('inexistente' as Criterion);
      service.setText('batman');

      expect(service.apply(COMICS)).toHaveLength(COMICS.length);
    });

    test('no modifica la lista original', () => {
      const copy = [...COMICS];
      service.setText('ben');

      service.apply(COMICS);

      expect(COMICS).toEqual(copy);
    });
  });
});
