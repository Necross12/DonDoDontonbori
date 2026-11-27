import multer from 'multer';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import path from 'node:path';

const storage = multer.memoryStorage();
// export const TAMANO_MAXIMO = 10 * 1024 * 1024; // 10 MB para el archivo
export const TAMANO_MAXIMO = 1048576;
const NUMERO_ARCHIBOS = 5;

export const upload = multer({
  storage,
  limits: {
    fileSize: TAMANO_MAXIMO, // tamaño del archibo
    files: NUMERO_ARCHIBOS, // archibos para subir
  },
  fileFilter: function (req, file, cb) {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const allowedExtensions = ['.jpeg', '.jpg', '.png', '.pdf'];
    const mimetype = allowedMimeTypes.includes(file.mimetype.toLowerCase());
    const extname = allowedExtensions.includes(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) return cb(null, true);

    cb(new Error('Solo se permiten archivos JPEG, JPG, PNG y PDF'));
  },
});

// ===== Capítulos de cómic: imágenes y PDF siempre aislados (nunca mezclados) =====

export const MAX_IMAGE_SIZE = 8 * 1024 * 1024; // 8 MiB
export const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50 MiB
export const MAX_IMAGES_PER_CHAPTER = 80;

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'];
const IMAGE_EXTENSIONS = ['.jpeg', '.jpg', '.png'];

function isAllowed(file: Express.Multer.File, mimeTypes: string[], extensions: string[]): boolean {
  const ext = path.extname(file.originalname).toLowerCase();
  return mimeTypes.includes(file.mimetype.toLowerCase()) && extensions.includes(ext);
}

function toClientError(
  err: unknown,
  tooLargeMessage: string,
): Error & { status: number; publicMessage: boolean } {
  const tooLarge = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE';
  let message = 'No se pudo procesar el archivo.';
  if (tooLarge) message = tooLargeMessage;
  else if (err instanceof Error) message = err.message;

  // publicMessage: el errorHandler puede mostrar este mensaje tal cual al usuario
  return Object.assign(new Error(message), { status: tooLarge ? 413 : 400, publicMessage: true });
}

const imagesUpload = multer({
  storage,
  // eslint-disable-next-line sonarjs/content-length -- Multer limita cada archivo a 8 MiB y la cantidad a 80.
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES_PER_CHAPTER },
  fileFilter: (req, file, cb) => {
    if (!isAllowed(file, IMAGE_MIME_TYPES, IMAGE_EXTENSIONS))
      return cb(new Error('Solo se permiten imágenes JPEG, JPG o PNG.'));
    cb(null, true);
  },
}).array('images', MAX_IMAGES_PER_CHAPTER);

const pdfUpload = multer({
  storage,
  // eslint-disable-next-line sonarjs/content-length -- Multer limita el PDF a 50 MiB y permite un solo archivo.
  limits: { fileSize: MAX_PDF_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!isAllowed(file, ['application/pdf'], ['.pdf']))
      return cb(new Error('Solo se permite un archivo PDF.'));
    cb(null, true);
  },
}).single('pdf');

export const uploadChapterImages: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  imagesUpload(req, res, (err: unknown) => {
    if (err) return next(toClientError(err, 'Cada imagen debe pesar máximo 8 MB.'));
    next();
  });
};

export const uploadChapterPdf: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  pdfUpload(req, res, (err: unknown) => {
    if (err) return next(toClientError(err, 'El PDF debe pesar máximo 50 MB.'));
    next();
  });
};
