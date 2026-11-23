import { CHAPTER_TYPES, ChapterType } from './chapter-type';
import { fileNameFromUrl } from '../utils/file-name';

export class Chapter {
  constructor(
    public readonly number: number,
    public readonly title: string,
    public readonly pdfUrl?: string,
    public readonly type: ChapterType = 'pdf',
    public readonly imageUrls?: readonly string[],
    /** Metadatos opcionales: si el backend no los manda, la UI usa un respaldo. */
    public readonly fileName?: string,
    public readonly size?: number,
  ) {}

  get label(): string {
    return `Capítulo ${this.number.toString().padStart(2, '0')}`;
  }

  get typeLabel(): string {
    return CHAPTER_TYPES.find((t) => t.value === this.type)?.label ?? this.type;
  }

  /** Miniatura: primera página si es de imágenes (los PDF no tienen miniatura). */
  get thumbnail(): string | undefined {
    return this.type === 'images' ? this.imageUrls?.[0] : undefined;
  }

  get pageCount(): number {
    return this.imageUrls?.length ?? 0;
  }

  get displayName(): string {
    if (this.fileName) return this.fileName;
    if (this.type === 'pdf' && this.pdfUrl)
      return fileNameFromUrl(this.pdfUrl, `${this.label}.pdf`);
    return `${this.label}`;
  }
}
