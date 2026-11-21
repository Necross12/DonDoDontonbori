import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiError } from '../api/api-error';
import { Tag } from '../models/tag';
import { TagRepository } from '../repositories/tag-repository';

/*
const SEED_TAGS = [
  'Acción',
  'Aventura',
  'Ciencia ficción',
  'Crimen',
  'Deportes',
  'Drama',
  'Superhéroes',
];
*/

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

@Injectable({ providedIn: 'root' })
export class TagServices {
  private readonly repository = inject(TagRepository);

  private readonly _tags = signal<readonly Tag[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _error = signal<ApiError | null>(null);

  readonly tags = this._tags.asReadonly();
  readonly status = this._status.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isLoading = computed(() => this._status() === 'idle' || this._status() === 'loading');

  load(force = false): void {
    if (!force && (this._status() === 'loading' || this._status() === 'loaded')) return;

    this._status.set('loading');
    this._error.set(null);
    this.repository.getAll().subscribe({
      next: (list) => {
        this._tags.set(list);
        this._status.set('loaded');
      },
      error: (error: ApiError) => {
        this._error.set(error);
        this._status.set('error');
      },
    });
  }

  async create(name: string): Promise<Tag> {
    const tag = await firstValueFrom(this.repository.create(name));
    this._tags.update((list) => [...list, tag].sort((a, b) => a.name.localeCompare(b.name)));
    return tag;
  }

  async rename(id: string, name: string): Promise<Tag> {
    const tag = await firstValueFrom(this.repository.rename(id, name));
    this._tags.update((list) =>
      list.map((t) => (t.id === id ? tag : t)).sort((a, b) => a.name.localeCompare(b.name)),
    );
    return tag;
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.repository.remove(id));
    this._tags.update((list) => list.filter((t) => t.id !== id));
  }
}
