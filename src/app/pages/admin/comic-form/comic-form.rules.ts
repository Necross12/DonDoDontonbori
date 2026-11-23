// Reglas de captura del formulario de cómics (RF de alta/edición de cómic)
export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 80;
export const SYNOPSIS_MIN_LENGTH = 20;
export const SYNOPSIS_MAX_LENGTH = 500;
export const MIN_GENRES = 1;

export const DEFAULT_SLUG = 'mi-comic';
export const COMICS_PANEL_ROUTE = ['/panel/comics'];

export const MESSAGES = {
  invalidForm: 'Revisa los campos marcados.',
  created: 'Cómic creado correctamente.',
  updated: 'Cómic actualizado correctamente.',
  saveFailed: 'No se pudo guardar el cómic.',
} as const;
