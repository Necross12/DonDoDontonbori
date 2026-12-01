import { readFileSync } from 'fs';
import { join } from 'path';
import { PAGE_SIZE, paginate } from '../../../src/app/shared/utils/paginate';

interface PaginateCase {
  total: number;
  page: number;
  size: number;
  expectedPage: number;
  expectedTotalPages: number;
  expectedItemCount: number;
  expectedFirst: number | undefined;
  description: string;
}

function loadCases(): PaginateCase[] {
  const raw = readFileSync(join(__dirname, 'test-data', 'paginate-cases.csv'), 'utf-8');
  const [, ...rows] = raw.trim().split(/\r?\n/);
  return rows.map((row) => {
    const [
      total,
      page,
      size,
      expectedPage,
      expectedTotalPages,
      expectedItemCount,
      first,
      description,
    ] = row.split(',');
    return {
      total: Number(total),
      page: Number(page),
      size: Number(size),
      expectedPage: Number(expectedPage),
      expectedTotalPages: Number(expectedTotalPages),
      expectedItemCount: Number(expectedItemCount),
      expectedFirst: first === '' ? undefined : Number(first),
      description,
    };
  });
}

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);

describe('paginate', () => {
  let list: number[];

  afterEach(() => {
    list = [];
  });

  test.each(loadCases())('$description', (c) => {
    list = range(c.total);

    const result = paginate(list, c.page, c.size);

    expect(result.page).toBe(c.expectedPage);
    expect(result.totalPages).toBe(c.expectedTotalPages);
    expect(result.items).toHaveLength(c.expectedItemCount);
    expect(result.items[0]).toBe(c.expectedFirst);
    expect(result.total).toBe(c.total);
  });

  test('usa PAGE_SIZE cuando no se indica tamaño', () => {
    list = range(10);

    const result = paginate(list, 1);

    expect(result.items).toHaveLength(PAGE_SIZE);
    expect(result.totalPages).toBe(Math.ceil(10 / PAGE_SIZE));
  });

  test('no modifica la lista original', () => {
    list = range(10);
    const copy = [...list];

    paginate(list, 2);

    expect(list).toEqual(copy);
  });
});
