import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import type { IChapter } from '../models/comic';
import Comic from '../models/comic';
import { deleteObject, uploadObject } from '../config/s3';
import { MAX_CHAPTER_TOTAL_SIZE, MAX_IMAGES_PER_CHAPTER } from '../config/multer';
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
    Cada subida va a su propia carpeta en S3. Como un capítulo se puede renumerar, si las llaves
    dependieran solo del número, un capítulo nuevo con el número que quedó libre sobrescribiría
    (o al eliminarse, borraría) los archivos del capítulo renumerado.
*/
const uploadKeyBase = (comicId: string, number: number): string =>
  `${chapterKeyBase(comicId, number)}/${randomUUID()}`;

const fileExtension = (file: Express.Multer.File): string =>
  (file.originalname.split('.').pop() ?? 'jpg').toLowerCase();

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

  const size = files.reduce((total, file) => total + file.size, 0);
  if (size > MAX_CHAPTER_TOTAL_SIZE) {
    res.status(413).json({
      success: false,
      message: 'El capítulo (todas las imágenes juntas) no debe pesar más de 110 MB.',
    });
    return;
  }

  const keyBase = uploadKeyBase(comic.id, number);
  const imageUrls = await Promise.all(
    files.map((file, index) => {
      const page = String(index + 1).padStart(3, '0');
      const key = `${keyBase}/pagina-${page}.${fileExtension(file)}`;
      return uploadObject(key, file.buffer, file.mimetype);
    }),
  );

  const imageSizes = files.map((file) => file.size);
  const chapter: IChapter = { number, title, type: 'images', imageUrls, imageSizes, size };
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

  const key = `${uploadKeyBase(comic.id, number)}/capitulo.pdf`;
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

// Renombrar/renumerar un capítulo ya publicado (el esquema garantiza al menos un campo)

export const renameChapter = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;

  const number = Number(req.params.number);
  const chapter = comic.chapters.find((c) => c.number === number);
  if (!chapter) {
    res.status(404).json({ success: false, message: 'Capítulo no encontrado.' });
    return;
  }

  const { title, number: newNumber } = req.body as { title?: string; number?: number };
  if (
    newNumber !== undefined &&
    newNumber !== number &&
    comic.chapters.some((c) => c.number === newNumber)
  ) {
    res.status(409).json({ success: false, message: 'Ya existe un capítulo con ese número.' });
    return;
  }

  if (title !== undefined) chapter.title = title;
  if (newNumber !== undefined) chapter.number = newNumber;
  await comic.save();
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};

// ===== Páginas sueltas de un capítulo de imágenes ya publicado =====

type ChapterDoc = NonNullable<Awaited<ReturnType<typeof findOwnedComic>>>['chapters'][number];

/** Busca el capítulo de imágenes de la URL; si no existe o es PDF, responde y regresa null. */
function findImageChapter(
  comic: NonNullable<Awaited<ReturnType<typeof findOwnedComic>>>,
  req: Request,
  res: Response,
): ChapterDoc | null {
  const number = Number(req.params.number);
  const chapter = comic.chapters.find((c) => c.number === number);
  if (!chapter) {
    res.status(404).json({ success: false, message: 'Capítulo no encontrado.' });
    return null;
  }
  if (chapter.type !== 'images') {
    res.status(400).json({
      success: false,
      message: 'Solo los capítulos de imágenes tienen páginas sueltas.',
    });
    return null;
  }
  return chapter;
}

/** Índice de página de la URL; si no es válido para el capítulo, responde 404 y regresa null. */
function pageIndex(req: Request, res: Response, length: number): number | null {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || index < 0 || index >= length) {
    res.status(404).json({ success: false, message: 'Página no encontrada.' });
    return null;
  }
  return index;
}

/*
    Pesos por página solo si están completos: los capítulos creados antes de guardar
    `imageSizes` no los tienen, y con datos parciales el total saldría mal.
*/
function knownSizes(chapter: ChapterDoc): number[] | null {
  const urls = chapter.imageUrls ?? [];
  const sizes = chapter.imageSizes ?? [];
  return sizes.length === urls.length ? [...sizes] : null;
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

function setPages(chapter: ChapterDoc, imageUrls: string[], imageSizes: number[] | null): void {
  chapter.imageUrls = imageUrls;
  // Sin pesos por página (capítulos antiguos) se conserva el `size` aproximado que ya tenía
  if (!imageSizes) return;
  chapter.imageSizes = imageSizes;
  chapter.size = sum(imageSizes);
}

export const addChapterPages = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;
  const chapter = findImageChapter(comic, req, res);
  if (!chapter) return;

  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    res.status(400).json({ success: false, message: 'No se recibieron imágenes.' });
    return;
  }

  const urls = chapter.imageUrls ?? [];
  if (urls.length + files.length > MAX_IMAGES_PER_CHAPTER) {
    res.status(400).json({
      success: false,
      message: `Un capítulo admite máximo ${MAX_IMAGES_PER_CHAPTER} imágenes.`,
    });
    return;
  }

  const sizes = knownSizes(chapter);
  const added = files.map((file) => file.size);
  const currentTotal = sizes ? sum(sizes) : (chapter.size ?? 0);
  if (currentTotal + sum(added) > MAX_CHAPTER_TOTAL_SIZE) {
    res.status(413).json({
      success: false,
      message: 'El capítulo (todas las imágenes juntas) no debe pesar más de 110 MB.',
    });
    return;
  }

  const keyBase = uploadKeyBase(comic.id, chapter.number);
  const newUrls = await Promise.all(
    files.map((file, index) => {
      const page = String(urls.length + index + 1).padStart(3, '0');
      return uploadObject(
        `${keyBase}/pagina-${page}.${fileExtension(file)}`,
        file.buffer,
        file.mimetype,
      );
    }),
  );

  setPages(chapter, [...urls, ...newUrls], sizes ? [...sizes, ...added] : null);
  if (!sizes) chapter.size = currentTotal + sum(added);
  await comic.save();
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};

export const replaceChapterPage = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;
  const chapter = findImageChapter(comic, req, res);
  if (!chapter) return;

  const urls = [...(chapter.imageUrls ?? [])];
  const index = pageIndex(req, res, urls.length);
  if (index === null) return;

  const file = req.file as Express.Multer.File | undefined;
  if (!file) {
    res.status(400).json({ success: false, message: 'No se recibió la imagen.' });
    return;
  }

  const sizes = knownSizes(chapter);
  if (sizes) {
    sizes[index] = file.size;
    if (sum(sizes) > MAX_CHAPTER_TOTAL_SIZE) {
      res.status(413).json({
        success: false,
        message: 'El capítulo (todas las imágenes juntas) no debe pesar más de 110 MB.',
      });
      return;
    }
  }

  const page = String(index + 1).padStart(3, '0');
  const key = `${uploadKeyBase(comic.id, chapter.number)}/pagina-${page}.${fileExtension(file)}`;
  const newUrl = await uploadObject(key, file.buffer, file.mimetype);
  const oldUrl = urls[index];
  urls[index] = newUrl;

  setPages(chapter, urls, sizes);
  await comic.save();
  // Se borra el archivo anterior solo cuando el capítulo ya apunta al nuevo
  if (oldUrl) await deleteObject(oldUrl);
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};

export const removeChapterPage = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;
  const chapter = findImageChapter(comic, req, res);
  if (!chapter) return;

  const urls = [...(chapter.imageUrls ?? [])];
  const index = pageIndex(req, res, urls.length);
  if (index === null) return;

  if (urls.length === 1) {
    res.status(400).json({
      success: false,
      message: 'Un capítulo debe tener al menos una página; elimina el capítulo completo.',
    });
    return;
  }

  const sizes = knownSizes(chapter);
  const [removedUrl] = urls.splice(index, 1);
  sizes?.splice(index, 1);

  setPages(chapter, urls, sizes);
  await comic.save();
  if (removedUrl) await deleteObject(removedUrl);
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};

/*
    Recibe los índices actuales de las páginas en su nuevo orden. Igual que con los
    capítulos, debe ser una permutación exacta para no perder páginas por accidente.
*/
export const reorderChapterPages = async (req: Request, res: Response): Promise<void> => {
  const comic = await findOwnedComic(req, res);
  if (!comic) return;
  const chapter = findImageChapter(comic, req, res);
  if (!chapter) return;

  const order = (req.body as { order: number[] }).order;
  const urls = chapter.imageUrls ?? [];
  const isPermutation =
    order.length === urls.length &&
    [...order].sort((a, b) => a - b).every((value, i) => value === i);

  if (!isPermutation) {
    res.status(400).json({
      success: false,
      message: 'El nuevo orden no coincide con las páginas existentes.',
    });
    return;
  }

  const sizes = knownSizes(chapter);
  setPages(
    chapter,
    order.map((i) => urls[i] as string),
    sizes ? order.map((i) => sizes[i] as number) : null,
  );
  await comic.save();
  emitToAll('comic:updated', { comic: comic.toJSON() });

  res.status(200).json(comic);
};
