import type { Request, Response } from 'express';
import Comic from '../models/comic';
import Favorite from '../models/favorite';

// Las rutas pasan por checkToken, así que req.Usuario siempre existe aquí
const userId = (req: Request): string => String(req.Usuario?.id);
const comicId = (req: Request): string => String(req.params.comicId);

export const getFavorites = async (req: Request, res: Response): Promise<void> => {
  const favorites = await Favorite.find({ userId: userId(req) }).sort({ addedAt: 1 });
  res.status(200).json(favorites.map(({ comicId, addedAt }) => ({ comicId, addedAt })));
};

// 201 si es nuevo, 200 si ya estaba
export const addFavorite = async (req: Request, res: Response): Promise<void> => {
  const key = { userId: userId(req), comicId: comicId(req) };
  if (!(await Comic.exists({ _id: key.comicId }))) {
    res.status(404).json({ success: false, message: 'Cómic no encontrado.' });
    return;
  }

  // upsert: dos peticiones iguales a la vez no crean dos entradas
  const result = await Favorite.updateOne(
    key,
    { $setOnInsert: { addedAt: new Date() } },
    { upsert: true },
  );
  const favorite = await Favorite.findOne(key).orFail();
  res
    .status(result.upsertedCount > 0 ? 201 : 200)
    .json({ comicId: favorite.comicId, addedAt: favorite.addedAt });
};

// Quitar algo que no estaba no es un error
export const removeFavorite = async (req: Request, res: Response): Promise<void> => {
  await Favorite.deleteOne({ userId: userId(req), comicId: comicId(req) });
  res.status(200).json({});
};
