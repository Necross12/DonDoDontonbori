import type { HydratedDocument } from 'mongoose';
import type { IChapter, IComic } from '../models/comic';
import Favorite from '../models/favorite';
import Notification, { type INotification } from '../models/notification';
import { emitToUser } from './soket';

/** Forma en que una notificación sale del servidor, igual por REST que por socket. */
export const toPublicNotification = (notification: HydratedDocument<INotification>) => ({
  id: String(notification._id),
  type: notification.type,
  payload: notification.toObject().payload,
  readAt: notification.readAt,
  createdAt: notification.createdAt,
});

type NewNotification = Pick<INotification, 'userId' | 'type' | 'payload'>;

/** Guarda los avisos (para quien no esté conectado) y los envía a quien sí lo esté. */
async function deliver(notifications: NewNotification[]): Promise<void> {
  const saved = await Notification.insertMany(notifications);
  for (const notification of saved) {
    emitToUser(String(notification.userId), 'notification:new', toPublicNotification(notification));
  }
}

/**
 * Avisa del capítulo nuevo solo a quien tiene el cómic en favoritos, menos a quien lo publicó.
 * Un fallo aquí no debe afectar la publicación, así que se registra y no se propaga.
 */
export async function notifyNewChapter(
  comic: Pick<IComic, 'title'> & { id: string },
  chapter: Pick<IChapter, 'number' | 'title'>,
  publisherId?: string,
): Promise<void> {
  try {
    const favorites = await Favorite.find({ comicId: comic.id }).select('userId');
    const payload = {
      comicId: comic.id,
      comicTitle: comic.title,
      chapterNumber: chapter.number,
      chapterTitle: chapter.title,
    };

    await deliver(
      favorites
        .filter((favorite) => String(favorite.userId) !== publisherId)
        .map(({ userId }) => ({ userId, type: 'new_chapter', payload })),
    );
  } catch (error) {
    console.error('No se pudo avisar del capítulo nuevo:', error);
  }
}

/** Avisa de un cambio en la cuenta. Un fallo aquí no debe afectar el cambio, ya guardado. */
export async function notifyAccount(
  userId: INotification['userId'],
  type: 'role_changed' | 'account_suspended',
  payload: INotification['payload'] = {},
): Promise<void> {
  try {
    await deliver([{ userId, type, payload }]);
  } catch (error) {
    console.error('No se pudo avisar del cambio en la cuenta:', error);
  }
}
