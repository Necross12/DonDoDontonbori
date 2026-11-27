import jwt from 'jsonwebtoken';
import Comic, { type IComic } from '../../../backend/src/models/comic';
import User, { type Role, type UserStatus } from '../../../backend/src/models/user';
import { comicsDePrueba, usuarioDePrueba } from '../../compartido/datos';

export interface TestUser {
  id: string;
  token: string;
}

export const bearer = (user: TestUser): [string, string] => [
  'Authorization',
  `Bearer ${user.token}`,
];

export const signToken = (id: string, tokenVersion = 0): string =>
  jwt.sign({ tv: tokenVersion }, process.env['JWT_SECRET'] as string, {
    subject: id,
    algorithm: 'HS256',
    expiresIn: '1h',
  });

/** Crea uno de los usuarios de test/compartido/datos/usuarios.csv, ya con su token. */
export async function createUser(email: string): Promise<TestUser> {
  const data = usuarioDePrueba(email);

  const user = await User.create({
    name: data.name,
    email: data.email,
    role: data.role as Role,
    status: data.status as UserStatus,
  });
  const id = String(user._id);
  return { id, token: signToken(id) };
}

export async function loadComics(): Promise<void> {
  const documents = comicsDePrueba().map(({ id, ...comic }) => ({ ...comic, _id: id }));
  // El CSV no conserva los tipos literales (status, role); mongoose valida al guardar
  await Comic.create(documents as unknown as IComic[]);
}
