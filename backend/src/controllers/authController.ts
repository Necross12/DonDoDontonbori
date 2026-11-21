import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { IUser } from '../models/user';
import User, { toPublicUser } from '../models/user';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

// Se compara contra este hash cuando el correo no existe, para que tardar lo mismo y asi no delate qué correos están registrados :)
const DUMMY_HASH = bcrypt.hashSync('contraseña-que-nadie-usa', 12);

const BAD_CREDENTIALS =
  'Correo o contraseña incorrectos. Si te registraste con Google, usa "Continuar con Google".';

// esLint lo pide
export interface IGoogleIdentity {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

// Extraer el proveedor para facilitar cambios o pruebas de google
const verifyGoogleIdToken = async (idToken: string): Promise<IGoogleIdentity | null> => {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email || !payload.email_verified) return null;

    return {
      sub: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name,
      picture: payload.picture,
    };
  } catch {
    return null;
  }
};

// El token solo lleva el id (sub) y la versión (tv). El rol se lee direcamente en la BD.
const signToken = (user: IUser): string =>
  jwt.sign({ tv: user.tokenVersion }, env.JWT_SECRET, {
    subject: String(user._id),
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

const sendSession = (res: Response, status: number, user: IUser): void => {
  res.status(status).json({
    success: true,
    token: signToken(user),
    user: toPublicUser(user),
  });
};

// Registro con credenciales locales
export const register = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

  if (await User.exists({ email })) {
    res.status(409).json({ success: false, message: 'Ya existe una cuenta con ese correo.' });
    return;
  }

  // el role, status y tokenVersion no se toman del body y se ponene por defecto
  const user = new User({ name, email });
  await user.setPassword(password);
  await user.save();

  sendSession(res, 201, user);
};

// Login con credenciales locales
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await User.findOne({ email }).select('+password +tokenVersion');
  const valid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  // Ojala eslinter no hiciera problemas con los if simples que no me gustas estos que se pueden resumir en una linea, pero bueno, es lo que hay. Se hace así para que tarde lo mismo si el correo no existe o la contraseña es incorrecta.
  if (!user || !user.password || !valid) {
    res.status(401).json({ success: false, message: BAD_CREDENTIALS });
    return;
  }

  if (user.status !== 'active') {
    res.status(403).json({ success: false, message: 'Tu cuenta está suspendida.' });
    return;
  }

  sendSession(res, 200, user);
};

// Login con Google, el frontend manda el ID token y aquí se valida
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  const { idToken } = req.body as { idToken: string };
  const identity = await verifyGoogleIdToken(idToken);

  if (!identity) {
    res.status(401).json({ success: false, message: 'No se pudo autenticar la cuenta.' });
    return;
  }

  let user =
    (await User.findOne({ googleID: identity.sub }).select('+tokenVersion')) ??
    (await User.findOne({ email: identity.email }).select('+tokenVersion'));

  if (!user) {
    user = await User.create({
      name: identity.name ?? identity.email.split('@')[0],
      email: identity.email,
      googleID: identity.sub,
      photo: identity.picture ?? undefined,
    });
  } else if (!user.googleID) {
    // Misma cuenta de correo verificada por Google: se vincula a la cuenta local
    user.googleID = identity.sub;
    await user.save();
  }

  if (user.status !== 'active') {
    res.status(403).json({ success: false, message: 'Tu cuenta está suspendida.' });
    return;
  }

  sendSession(res, 200, user);
};

// Usuario actual (el frontend lo usa al recargar la página para recuperar la sesión y el rol)
export const me = (req: Request, res: Response): void => {
  res.status(200).json({ success: true, user: req.Usuario });
};

// Cerrar sesión: subir tokenVersion invalida este token y cualquier otro emitido antes
export const logout = async (req: Request, res: Response): Promise<void> => {
  await User.updateOne({ _id: req.Usuario?.id }, { $inc: { tokenVersion: 1 } });
  res.status(200).json({ success: true, message: 'Sesión cerrada.' });
};
