import type { Request, Response } from 'express';
import type { IChapter } from '../models/comic';
import Comic from '../models/comic';
import { deleteObject, uploadObject } from '../config/s3';
import { emitToAll, emitToComic } from '../core/soket';
import { notifyNewChapter } from '../core/notifications';

const idParam = (req: Request): string => String(req.params.id);

const notFound = (res: Response): void => {
  res.status(404).json({ success: false, message: 'Cómic no encontrado.' });
};

const forbidden = (res: Response): void => {
  res.status(403).json({ success: false, message: 'No tienes permiso para realizar esta acción.' });
};

async function findOwnedComic(req: Request, res: Response) {
  const comic = await Comic.findById(idParam(req));
  if (!comic) {
    notFound(res);
    return null;
  }

  const isOwner = comic.owner?.toString() === req.Usuario?.id;
  if (req.Usuario?.role !== 'admin' && !isOwner) {
    forbidden(res);
    return null;
  }

  return comic;
}

const chapterKeyBase = (comicId: string, number: number): string =>
  `comics/${comicId}/capitulos/${number}`;

/*
    Capítulo de imágenes: cada archivo llega en el orden exacto en que se subió (imagen 1 =
    página 1). Ese orden nunca se recalcula desde S3: se respeta el orden del array `files`
    tal como llega del formulario.
*/

export const addImageChapter = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;

  const number = Number(req.body.number);
  const title = String(req.body.title ?? '').trim();
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];

  if (!number || !title || files.length === 0) {
    res.status(400).json({ success: false, message: 'Faltan datos del capítulo o imágenes.' });
    return;
  }

  if (comic.chapters.some((c) => c.number === number)) {
    res.status(409).json({ success: false, message: 'Ya existe un capítulo con ese número.' });
    return;
  }

  const imageUrls = await Promise.all(
    files.map((file, index) => {
      const ext = (file.originalname.split('.').pop() ?? 'jpg').toLowerCase();
      const page = String(index + 1).padStart(3, '0');
      const key = `${chapterKeyBase(comic.id, number)}/pagina-${page}.${ext}`;
      return uploadObject(key, file.buffer, file.mimetype);
    }),
  );

  const size = files.reduce((total, file) => total + file.size, 0);
  const chapter: IChapter = { number, title, type: 'images', imageUrls, size };
  comic.chapters.push(chapter);
  await comic.save();

  emitToComic(comic.id, 'comic:chapter-added', { comicId: comic.id, chapter });
  emitToAll('comic:updated', { comic: comic.toJSON() });
  void notifyNewChapter(comic, chapter, req.Usuario?.id);
  res.status(201).json(comic);
};

export const addPdfChapter = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;

  const number = Number(req.body.number);
  const title = String(req.body.title ?? '').trim();
  const file = req.file as Express.Multer.File | undefined;

  if (!number || !title || !file) {
    res.status(400).json({ success: false, message: 'Faltan datos del capítulo o el PDF.' });
    return;
  }

  if (comic.chapters.some((c) => c.number === number)) {
    res.status(409).json({ success: false, message: 'Ya existe un capítulo con ese número.' });
    return;
  }

  const key = `${chapterKeyBase(comic.id, number)}/capitulo.pdf`;
  const pdfUrl = await uploadObject(key, file.buffer, file.mimetype);

  const chapter: IChapter = {
    number,
    title,
    type: 'pdf',
    pdfUrl,
    fileName: file.originalname,
    size: file.size,
  };
  comic.chapters.push(chapter);
  await comic.save();

  emitToComic(comic.id, 'comic:chapter-added', { comicId: comic.id, chapter });
  emitToAll('comic:updated', { comic: comic.toJSON() });
  void notifyNewChapter(comic, chapter, req.Usuario?.id);
  res.status(201).json(comic);
};

/*
    Recibe la nueva secuencia completa de `number`s y reordena el array sin tocar su
    contenido. Se valida que sea exactamente una permutación de los capítulos actuales
    (ni falta ni sobra ninguno) para no perder capítulos por accidente.
*/

export const reorderChapters = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;

  const order = (req.body as { order: number[] }).order;
  const current = comic.chapters.map((c) => c.number).sort((a, b) => a - b);
  const requested = [...order].sort((a, b) => a - b);
  const sameSet =
    current.length === requested.length && current.every((n, i) => n === requested[i]);

  if (!sameSet) {
    res.status(400).json({
      success: false,
      message: 'El nuevo orden no coincide con los capítulos existentes.',
    });
    return;
  }

  const byNumber = new Map(comic.chapters.map((c) => [c.number, c]));
  comic.chapters = order.map((number) => byNumber.get(number)!) as typeof comic.chapters;
  await comic.save();
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};

export const removeChapter = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;

  const number = Number(req.params.number);
  const chapter = comic.chapters.find((c) => c.number === number);
  if (!chapter) return notFound(res);

  const urls =
    chapter.type === 'images'
      ? (chapter.imageUrls ?? [])
      : ([chapter.pdfUrl].filter(Boolean) as string[]);
  await Promise.all(urls.map((url) => deleteObject(url)));

  comic.chapters = comic.chapters.filter((c) => c.number !== number) as typeof comic.chapters;
  await comic.save();
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};
