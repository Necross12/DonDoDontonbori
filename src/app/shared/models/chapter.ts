import { ChapterType } from './chapter-type';

export class Chapter {
  constructor(
    public readonly number: number,
    public readonly title: string,
    public readonly pdfUrl?: string,
    public readonly type: ChapterType = 'pdf',
    public readonly imageUrls?: readonly string[],
  ) {}

  get label(): string {
    return `Capítulo ${this.number.toString().padStart(2, '0')}`;
  }
}
