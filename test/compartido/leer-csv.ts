import { readFileSync } from 'node:fs';

/** Una fila del CSV: cada columna del encabezado con su valor como texto. */
export type FilaCsv = Record<string, string>;

/** Separa una línea respetando los campos entre comillas (pueden traer comas). */
function separarCampos(linea: string): string[] {
  const campos: string[] = [];
  let valor = '';
  let entreComillas = false;

  for (let i = 0; i < linea.length; i += 1) {
    const caracter = linea[i];
    if (caracter === '"' && entreComillas && linea[i + 1] === '"') {
      valor += '"';
      i += 1;
    } else if (caracter === '"') {
      entreComillas = !entreComillas;
    } else if (caracter === ',' && !entreComillas) {
      campos.push(valor);
      valor = '';
    } else {
      valor += caracter;
    }
  }

  campos.push(valor);
  return campos;
}

/** Lee un CSV con encabezado y regresa una fila por registro. */
export function leerCsv(ruta: string): FilaCsv[] {
  const [encabezado, ...lineas] = readFileSync(ruta, 'utf8').trim().split(/\r?\n/);
  if (!encabezado) return [];

  const columnas = separarCampos(encabezado);
  return lineas
    .filter((linea) => linea.trim() !== '')
    .map((linea) => {
      const valores = separarCampos(linea);
      return Object.fromEntries(columnas.map((columna, i) => [columna, valores[i] ?? '']));
    });
}

/** "a|b|c" -> ['a', 'b', 'c']; vacío -> [] */
export const lista = (valor: string | undefined): string[] =>
  valor ? valor.split('|').filter(Boolean) : [];
