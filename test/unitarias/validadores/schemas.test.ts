/*
Esquemas de zod del backend (backend/src/validators/schemas.ts) que revisan el registro y el inicio
de sesión antes de llegar al controlador. Son los mismos casos de integración, pero sin base de datos.

Datos: datos/esquemas-autenticacion.csv
  Una celda vacía significa que ese campo no se envía. "extra" agrega un campo más (campo=valor).
*/
import { join } from 'node:path';
import { loginSchema, registerSchema } from '../../../backend/src/validators/schemas';
import { leerCsv, type FilaCsv } from '../../compartido/leer-csv';

const casos = leerCsv(join(__dirname, 'datos', 'esquemas-autenticacion.csv'));
const esquemas = { registro: registerSchema, login: loginSchema };

/** Arma los datos que llegarían a la API con las columnas del CSV que traen valor. */
function datosDelCsv(fila: FilaCsv): Record<string, string> {
  const datos = Object.fromEntries(
    ['name', 'email', 'password']
      .filter((campo) => fila[campo])
      .map((campo) => [campo, fila[campo]]),
  );
  const [campoExtra, valorExtra] = (fila['extra'] ?? '').split('=');
  if (campoExtra && valorExtra) datos[campoExtra] = valorExtra;
  return datos;
}

describe('Validar los datos para crear usuario e iniciar sesión', () => {
  it.each(casos)('$caso $esquema: $descripcion', (fila) => {
    const esquema = esquemas[fila['esquema'] as keyof typeof esquemas];

    expect(esquema.safeParse(datosDelCsv(fila)).success).toBe(fila['valido'] === 'si');
  });

  it('AUTH-06 quita espacios y guarda el correo en minúsculas', () => {
    const gon = datosDelCsv(casos[0] as FilaCsv);

    const limpio = registerSchema.parse({
      ...gon,
      name: ` ${gon['name']} `,
      email: ` ${gon['email']?.toUpperCase()} `,
    });

    expect(limpio).toEqual(gon);
  });
});
