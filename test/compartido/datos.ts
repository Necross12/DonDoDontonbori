// Datos de prueba compartidos por integración, aceptación y rendimiento.
// Solo datos de prueba: dominio reservado .test; estas contraseñas no se usan en ninguna cuenta real.
import { join } from 'node:path';
import { leerCsv, lista } from './leer-csv';

export type Rol = 'reader' | 'publisher' | 'admin';
export type Estado = 'active' | 'banned';

export interface UsuarioPrueba {
  /** base: las tres cuentas del README; extra: casos especiales (otro dueño, suspendido). */
  grupo: 'base' | 'extra';
  name: string;
  email: string;
  password: string;
  role: Rol;
  status: Estado;
}

export interface CapituloPrueba {
  number: number;
  title: string;
  pdfUrl: string;
}

export interface ComicPrueba {
  id: string;
  title: string;
  description: string;
  cover: string;
  publisher: string;
  status: string;
  genres: string[];
  involved: { name: string; role: string }[];
  chapters: CapituloPrueba[];
}

const carpeta = join(__dirname, 'datos');

export function usuariosDePrueba(): UsuarioPrueba[] {
  return leerCsv(join(carpeta, 'usuarios.csv')).map((fila) => ({
    grupo: fila['grupo'] as UsuarioPrueba['grupo'],
    name: fila['name'] ?? '',
    email: fila['email'] ?? '',
    password: fila['password'] ?? '',
    role: fila['role'] as Rol,
    status: fila['status'] as Estado,
  }));
}

/** Busca una cuenta de prueba por correo; falla si no existe para no probar con datos vacíos. */
export function usuarioDePrueba(email: string): UsuarioPrueba {
  const usuario = usuariosDePrueba().find((candidato) => candidato.email === email);
  if (!usuario) throw new Error(`No existe el usuario de prueba ${email}`);
  return usuario;
}

export function comicsDePrueba(): ComicPrueba[] {
  const capitulos = leerCsv(join(carpeta, 'capitulos.csv'));

  return leerCsv(join(carpeta, 'comics.csv')).map((fila) => ({
    id: fila['id'] ?? '',
    title: fila['title'] ?? '',
    description: fila['description'] ?? '',
    cover: fila['cover'] ?? '',
    publisher: fila['publisher'] ?? '',
    status: fila['status'] ?? '',
    genres: lista(fila['genres']),
    involved: lista(fila['involved']).map((persona) => {
      const [name = '', role = ''] = persona.split(':');
      return { name, role };
    }),
    chapters: capitulos
      .filter((capitulo) => capitulo['comic_id'] === fila['id'])
      .map((capitulo) => ({
        number: Number(capitulo['number']),
        title: capitulo['title'] ?? '',
        pdfUrl: capitulo['pdfUrl'] ?? '',
      })),
  }));
}
