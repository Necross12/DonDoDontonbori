export const CHAPTER_TYPES = [
  { value: 'images', label: 'Imágenes' },
  { value: 'pdf', label: 'PDF' },
] as const;

export type ChapterType = (typeof CHAPTER_TYPES)[number]['value'];
