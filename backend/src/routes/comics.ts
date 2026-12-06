import { Router } from 'express';
import {
  createComic,
  deleteComic,
  getComic,
  getComicCover,
  getComics,
  updateComic,
} from '../controllers/comicController';
import { checkToken } from '../middleware/checkToken';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import {
  addChapterPages,
  addImageChapter,
  addPdfChapter,
  removeChapter,
  removeChapterPage,
  renameChapter,
  reorderChapterPages,
  reorderChapters,
  replaceChapterPage,
} from '../controllers/chapterController';
import {
  uploadChapterImages,
  uploadChapterImagesAppend,
  uploadChapterPdf,
  uploadSinglePage,
} from '../config/multer';
import {
  chapterMetaSchema,
  chapterOrderSchema,
  chapterRenameSchema,
  comicInputSchema,
  comicUpdateSchema,
  pageOrderSchema,
} from '../validators/schemas';

const router = Router();

router.get('/', getComics);
router.get('/:id', getComic);
router.get('/:id/portada', getComicCover);
router.post(
  '/',
  checkToken,
  requireRole('publisher', 'admin'),
  validate(comicInputSchema),
  createComic,
);

// El dueño (o admin) se comprueba dentro del controlador
router.patch(
  '/:id',
  checkToken,
  requireRole('publisher', 'admin'),
  validate(comicUpdateSchema),
  updateComic,
);

router.delete('/:id', checkToken, requireRole('admin'), deleteComic);

router.post(
  '/:id/capitulos/imagenes',
  checkToken,
  requireRole('publisher', 'admin'),
  uploadChapterImages,
  validate(chapterMetaSchema),
  addImageChapter,
);

router.post(
  '/:id/capitulos/pdf',
  checkToken,
  requireRole('publisher', 'admin'),
  uploadChapterPdf,
  validate(chapterMetaSchema),
  addPdfChapter,
);

router.patch(
  '/:id/capitulos/orden',
  checkToken,
  requireRole('publisher', 'admin'),
  validate(chapterOrderSchema),
  reorderChapters,
);

/*
 IMPORTANTE: va antes de '/:id/capitulos/:number' para que "orden" (arriba) no quede
 atrapada por el parámetro dinámico — Express resuelve por orden de registro.
 */
router.patch(
  '/:id/capitulos/:number',
  checkToken,
  requireRole('publisher', 'admin'),
  validate(chapterRenameSchema),
  renameChapter,
);

router.delete(
  '/:id/capitulos/:number',
  checkToken,
  requireRole('publisher', 'admin'),
  removeChapter,
);

// Páginas sueltas dentro de un capítulo de imágenes ya existente

router.post(
  '/:id/capitulos/:number/paginas',
  checkToken,
  requireRole('publisher', 'admin'),
  uploadChapterImagesAppend,
  addChapterPages,
);

router.put(
  '/:id/capitulos/:number/paginas/:index',
  checkToken,
  requireRole('publisher', 'admin'),
  uploadSinglePage,
  replaceChapterPage,
);

router.delete(
  '/:id/capitulos/:number/paginas/:index',
  checkToken,
  requireRole('publisher', 'admin'),
  removeChapterPage,
);

router.patch(
  '/:id/capitulos/:number/paginas/orden',
  checkToken,
  requireRole('publisher', 'admin'),
  validate(pageOrderSchema),
  reorderChapterPages,
);

export default router;
