import { signal } from '@angular/core';
import { DEFAULT_COVER } from '../../../shared/models/comic';

// Vista previa de la portada: guarda la portada actual y libera las URLs temporales
export class CoverPreview {
  private readonly _src = signal(DEFAULT_COVER);
  readonly src = this._src.asReadonly();

  private saved = DEFAULT_COVER;
  private objectUrl: string | null = null;

  get savedCover(): string {
    return this.saved;
  }

  setSaved(url: string): void {
    this.saved = url;
    this._src.set(url);
  }

  show(file: File | null, isValid: boolean): void {
    this.release();
    if (file && isValid) {
      this.objectUrl = URL.createObjectURL(file);
      this._src.set(this.objectUrl);
    } else this._src.set(this.saved);
  }

  fallbackToDefault(): void {
    if (this._src() !== DEFAULT_COVER) this._src.set(DEFAULT_COVER);
  }

  release(): void {
    if (!this.objectUrl) return;
    URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
  }
}
