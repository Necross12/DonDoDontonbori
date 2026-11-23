import type { Request, Response } from 'express';
import type { IUser, Role, UserStatus } from '../models/user';
import User, { toPublicUser } from '../models/user';

// Remplazar numeros magicos
const BANNED: UserStatus = 'banned';
const MAX_USERS_LIST = 500;

const MESSAGES = {
  idRequired: 'El ID es requerido',
  notFound: 'User no encontrado',
  deleted: 'User eliminado correctamente',
  selfRole: 'No puedes cambiar tu propio rol.',
  selfStatus: 'No puedes suspender tu propia cuenta.',
  selfDelete: 'No puedes eliminar tu propia cuenta.',
} as const;

//  Respuestas HTTP
const badRequest = (res: Response, message: string): void => {
  res.status(400).json({ success: false, message });
};

const notFound = (res: Response): void => {
  res.status(404).json({ success: false, message: MESSAGES.notFound });
};

// Vista de administración: sin password, sin tokenVersion, sin googleID
const toAdminUser = (user: IUser) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  creationDate: user.creationDate,
});

// Antes se repetía en getUserById, updateRole y updateStatus
const sendAdminUser = (res: Response, user: IUser): void => {
  res.status(200).json({ success: true, data: toAdminUser(user) });
};

// Validación del parámetro :id
const getStringParam = (param: string | string[] | undefined): string | null => {
  if (!param) return null;
  return Array.isArray(param) ? param[0] : param;
};

const requireIdParam = (req: Request, res: Response): string | null => {
  const id = getStringParam(req.params.id);
  if (!id) badRequest(res, MESSAGES.idRequired);
  return id;
};

// Antes se repetía en updateRole, updateStatus y deleteUserById.
// Un admin no puede actuar sobre su propia cuenta para no quedarse sin administradores.
const requireOtherUserId = (req: Request, res: Response, selfMessage: string): string | null => {
  const id = requireIdParam(req, res);
  if (!id) return null;

  if (id === req.Usuario?.id) {
    badRequest(res, selfMessage);
    return null;
  }
  return id;
};

// Al suspender se invalidan sus sesiones abiertas
const applyStatus = (user: IUser, status: UserStatus): void => {
  user.status = status;
  if (status === BANNED) user.tokenVersion += 1;
};

// Mostrar todos los users (solo admin)
export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await User.find({}).sort({ creationDate: -1 }).limit(MAX_USERS_LIST);
  res.status(200).json({ success: true, data: users.map(toAdminUser) });
};

// Mostrar usuario por ID (solo admin)
export const getUserById = async (req: Request, res: Response): Promise<void> => {
  const id = requireIdParam(req, res);
  if (!id) return;

  const user = await User.findById(id);
  if (!user) return notFound(res);

  sendAdminUser(res, user);
};

// Cambiar rol (solo admin)
export const updateRole = async (req: Request, res: Response): Promise<void> => {
  const id = requireOtherUserId(req, res, MESSAGES.selfRole);
  if (!id) return;

  const user = await User.findById(id);
  if (!user) return notFound(res);

  user.role = (req.body as { role: Role }).role;
  await user.save();
  sendAdminUser(res, user);
};

// Suspender o reactivar (solo admin)
export const updateStatus = async (req: Request, res: Response): Promise<void> => {
  const id = requireOtherUserId(req, res, MESSAGES.selfStatus);
  if (!id) return;

  const user = await User.findById(id).select('+tokenVersion');
  if (!user) return notFound(res);

  applyStatus(user, (req.body as { status: UserStatus }).status);
  await user.save();
  sendAdminUser(res, user);
};

// Eliminar usuario por ID (solo admin)
export const deleteUserById = async (req: Request, res: Response): Promise<void> => {
  const id = requireOtherUserId(req, res, MESSAGES.selfDelete);
  if (!id) return;

  const user = await User.findByIdAndDelete(id);
  if (!user) return notFound(res);

  res.status(200).json({ success: true, message: MESSAGES.deleted });
};

// Actualizar el propio perfil. El correo y el rol no se pueden cambiar desde aquí.
export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByIdAndUpdate(req.Usuario?.id, req.body as object, {
    new: true,
    runValidators: true,
  });

  if (!user) return notFound(res);

  res.status(200).json({ success: true, user: toPublicUser(user) });
};
