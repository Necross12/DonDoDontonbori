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
  addImageChapter,
  addPdfChapter,
  removeChapter,
  reorderChapters,
} from '../controllers/chapterController';
import { uploadChapterImages, uploadChapterPdf } from '../config/multer';
import {
  chapterMetaSchema,
  chapterOrderSchema,
  comicInputSchema,
  comicUpdateSchema,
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
router.delete(
  '/:id/capitulos/:number',
  checkToken,
  requireRole('publisher', 'admin'),
  removeChapter,
);

export default router;
