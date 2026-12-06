import mongoose, { Schema } from 'mongoose';
import { coverPath, isInlineCover } from '../utils/cover';

export const COMIC_STATUSES = ['ongoing', 'paused', 'completed'] as const;

export const CHAPTER_TYPES = [
  { value: 'images', label: 'Imágenes' },
  { value: 'pdf', label: 'PDF' },
] as const;
export type ChapterType = (typeof CHAPTER_TYPES)[number]['value'];

// una página = a un capitulo
export interface IChapter {
  number: number;
  title: string;
  type: ChapterType;
  pdfUrl?: string;
  imageUrls?: string[];
  /*
  Peso (bytes) de cada entrada de imageUrls, en el mismo orden. Se usa para poder recalcular
  size` al reemplazar, agregar o quitar una sola página sin tener que volver a pedirle el
  peso a S3. Los capítulos creados antes de esto no lo tienen (queda undefined).
  */
  imageSizes?: number[];
  fileName?: string; // nombre original del PDF
  size?: number; // bytes (PDF, o suma de las imágenes)
}

export interface IComic {
  _id: string; // slug del título, igual que el "id" que ya usa el frontend
  title: string;
  description: string;
  cover: string;
  publisher: string;
  genres: string[];
  status: (typeof COMIC_STATUSES)[number];
  involved: { name: string; role: 'writer' | 'artist' }[];
  chapters: IChapter[];
  owner?: mongoose.Types.ObjectId;
}

// Sub-esquema propio: con un objeto en línea mongoose no tipa bien `_id: false` ni el campo `type`
const chapterSchema = new Schema<IChapter>(
  {
    number: Number,
    title: String,
    // Los capítulos anteriores a este cambio solo tenían PDF
    type: { type: String, enum: CHAPTER_TYPES.map((t) => t.value), default: 'pdf' },
    pdfUrl: String,
    imageUrls: { type: [String], default: undefined },
    imageSizes: { type: [Number], default: undefined },
    fileName: String,
    size: Number,
  },
  { _id: false },
);

const comicSchema = new Schema<IComic>(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    cover: { type: String, required: true },
    publisher: { type: String, required: true, trim: true },
    genres: { type: [String], default: [] },
    status: { type: String, enum: COMIC_STATUSES, default: 'ongoing' },
    involved: {
      type: [{ _id: false, name: String, role: { type: String, enum: ['writer', 'artist'] } }],
      default: [],
    },
    chapters: {
      type: [chapterSchema],
      default: [],
    },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const out: Record<string, unknown> = { ...ret };
        out['id'] = out['_id'];
        delete out['_id'];
        delete out['__v'];
        // La imagen en base64 se sirve aparte (GET /comics/:id/portada) para no inflar el JSON
        if (isInlineCover(out['cover'])) {
          const updatedAt = out['updatedAt'];
          const version = updatedAt instanceof Date ? updatedAt.getTime() : 0;
          out['cover'] = coverPath(String(out['id']), version);
        }
        const owner = out['owner'];
        if (owner instanceof mongoose.Types.ObjectId || typeof owner === 'string') {
          const ownerId = owner.toString();
          out['owner'] = ownerId;
          out['ownerId'] = ownerId; // nombre que espera el frontend
        }
        return out;
      },
    },
  },
);

export default mongoose.model<IComic>('Comic', comicSchema);
