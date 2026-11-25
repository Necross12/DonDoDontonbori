import type { IChapter, IComic } from '../models/comic';
import Favorite from '../models/favorite';
import { emitToUser } from './soket';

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
    const notice = {
      type: 'new_chapter',
      comicId: comic.id,
      comicTitle: comic.title,
      chapterNumber: chapter.number,
      chapterTitle: chapter.title,
    };

    for (const favorite of favorites) {
      const userId = String(favorite.userId);
      if (userId !== publisherId) emitToUser(userId, 'notification:new', notice);
    }
  } catch (error) {
    console.error('No se pudo avisar del capítulo nuevo:', error);
  }
}
