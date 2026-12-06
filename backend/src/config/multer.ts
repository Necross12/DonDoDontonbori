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

// Unidades decimales (1 MB = 1 000 000 B), iguales a las que valida el frontend en
// chapter-manager.ts, para que un archivo aceptado allá nunca se rechace aquí.
export const MAX_IMAGE_SIZE = 8_000_000; // 8 MB por imagen individual
// Mismo margen para imágenes y PDF: el capítulo completo (todas sus páginas, o el PDF único)
// no debe pesar más de 110 MB. El PDF más pesado que tenemos hoy ronda los 70 MB, así que
// 110 MB deja colchón sin ser excesivo.
export const MAX_CHAPTER_TOTAL_SIZE = 110_000_000; // 110 MB por capítulo (suma total)
export const MAX_PDF_SIZE = MAX_CHAPTER_TOTAL_SIZE; // el PDF es un solo archivo: su tope = el del capítulo
export const MAX_IMAGES_PER_CHAPTER = 250;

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
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES_PER_CHAPTER },
  fileFilter: (req, file, cb) => {
    if (!isAllowed(file, IMAGE_MIME_TYPES, IMAGE_EXTENSIONS))
      return cb(new Error('Solo se permiten imágenes JPEG, JPG o PNG.'));
    cb(null, true);
  },
}).array('images', MAX_IMAGES_PER_CHAPTER);

const pdfUpload = multer({
  storage,
  // eslint-disable-next-line sonarjs/content-length -- Tope de negocio (PDF de capítulo ~70 MB); un solo archivo y el cuerpo se acota antes con rejectOversizedBody.
  limits: { fileSize: MAX_PDF_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!isAllowed(file, ['application/pdf'], ['.pdf']))
      return cb(new Error('Solo se permite un archivo PDF.'));
    cb(null, true);
  },
}).single('pdf');

// Una sola imagen: para reemplazar una página puntual de un capítulo ya subido.
const singleImageUpload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!isAllowed(file, IMAGE_MIME_TYPES, IMAGE_EXTENSIONS))
      return cb(new Error('Solo se permiten imágenes JPEG, JPG o PNG.'));
    cb(null, true);
  },
}).single('image');

/*
Multer usa memoryStorage y solo limita archivo por archivo: 250 imágenes de 8 MB serían ~2 GB
en RAM por petición. Antes de leer el cuerpo se rechaza lo que declara pesar más que un
capítulo completo (más un margen para los encabezados multipart).
*/
const MULTIPART_OVERHEAD = 1_000_000;

function rejectOversizedBody(req: Request, next: NextFunction): boolean {
  const declared = Number(req.headers['content-length']);
  if (declared > MAX_CHAPTER_TOTAL_SIZE + MULTIPART_OVERHEAD) {
    next(
      Object.assign(new Error('El capítulo no debe pesar más de 110 MB.'), {
        status: 413,
        publicMessage: true,
      }),
    );
    return true;
  }
  return false;
}

export const uploadChapterImages: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (rejectOversizedBody(req, next)) return;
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
  if (rejectOversizedBody(req, next)) return;
  pdfUpload(req, res, (err: unknown) => {
    if (err) return next(toClientError(err, 'El PDF no debe pesar más de 110 MB.'));
    next();
  });
};

/*
Página suelta: agregar una imagen al final de un capítulo existente (mismo límite por archivo
que una imagen normal; el total de 110 MB del capítulo se valida en el controlador, porque ahí
sí se conoce cuánto pesa ya lo que existe).
*/
export const uploadChapterImagesAppend: RequestHandler = uploadChapterImages;

export const uploadSinglePage: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  singleImageUpload(req, res, (err: unknown) => {
    if (err) return next(toClientError(err, 'La imagen debe pesar máximo 8 MB.'));
    next();
  });
};
