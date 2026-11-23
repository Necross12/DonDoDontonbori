import { ComicStatus } from '../models/comic-status';
import { InvolvedRole } from '../models/involved/involved';
import { ChapterType } from '../models/chapter-type';

export interface InvolvedDto {
  name: string;
  role: InvolvedRole;
}

export interface ComicDto {
  id: string;
  title: string;
  description: string;
  cover: string;
  publisher: string;
  genres: string[];
  status: ComicStatus;
  involved: InvolvedDto[];
  chapters: ChapterDto[];
  ownerId?: string;
}

export interface ChapterDto {
  number: number;
  title: string;
  type: ChapterType;
  pdfUrl?: string;
  imageUrls?: string[];
  fileName?: string;
  size?: number;
}

// Lo que el formulario puede escribir y lo que el backend puede recibir, sin id ni capítulos.
export type ComicInput = Omit<ComicDto, 'id' | 'chapters' | 'ownerId'>;
