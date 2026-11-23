import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ApiError } from '../api/api-error';
import { ComicDto, ComicInput } from '../api/comic.dto';
import { toComic } from '../api/comic.mapper';
import { Comic } from '../models/comic';
import { ComicRepository } from '../repositories/comic-repository';
import { Realtime } from './realtime/realtime';

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

function isComicPayload(payload: unknown): payload is { comic: ComicDto } {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'comic' in payload &&
    typeof (payload as { comic?: { id?: unknown } }).comic?.id === 'string'
  );
}

function isIdPayload(payload: unknown): payload is { id: string } {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as { id?: unknown }).id === 'string'
  );
}

@Injectable({ providedIn: 'root' })
export class ComicStore {
  private readonly repository = inject(ComicRepository);
  private readonly realtime = inject(Realtime);

  private readonly _comics = signal<readonly Comic[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _error = signal<ApiError | null>(null);

  readonly comics = this._comics.asReadonly();
  readonly status = this._status.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isLoading = computed(() => this._status() === 'idle' || this._status() === 'loading');

  constructor() {
    // Otro usuario creó / editó / eliminó un cómic: la lista se actualiza sin recargar.
    for (const event of ['comic:created', 'comic:updated']) {
      this.realtime
        .on(event)
        .pipe(takeUntilDestroyed())
        .subscribe((payload) => {
          if (isComicPayload(payload)) this.upsert(toComic(payload.comic));
        });
    }

    this.realtime
      .on('comic:deleted')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        if (isIdPayload(payload)) this.drop(payload.id);
      });

    // Se perdió la conexión y volvió: pudimos perdernos eventos, así que se vuelve a pedir la lista.
    this.realtime.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => this.refresh());
  }

  /** Carga la lista una vez; usa force = true para reintentar. */
  load(force = false): void {
    if (!force && (this._status() === 'loading' || this._status() === 'loaded')) return;

    this._status.set('loading');
    this._error.set(null);
    this.repository.getAll().subscribe({
      next: (list) => {
        this._comics.set(list);
        this._status.set('loaded');
      },
      error: (error: ApiError) => {
        this._error.set(error);
        this._status.set('error');
      },
    });
  }

  /** Resincroniza en silencio (sin spinner) si la lista ya se había cargado. */
  refresh(): void {
    if (this._status() !== 'loaded') return;
    this.repository.getAll().subscribe({
      next: (list) => this._comics.set(list),
      error: () => undefined,
    });
  }

  async create(id: string, input: ComicInput): Promise<Comic> {
    const created = await firstValueFrom(this.repository.create(id, input));
    this.upsert(created); // upsert: el evento 'comic:created' de nuestra propia acción no duplica
    return created;
  }

  async update(id: string, input: ComicInput): Promise<Comic> {
    const updated = await firstValueFrom(this.repository.update(id, input));
    this.upsert(updated);
    return updated;
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.repository.remove(id));
    this.drop(id);
  }

  private upsert(comic: Comic): void {
    this._comics.update((list) =>
      list.some((c) => c.id === comic.id)
        ? list.map((c) => (c.id === comic.id ? comic : c))
        : [...list, comic],
    );
  }

  private drop(id: string): void {
    this._comics.update((list) => list.filter((c) => c.id !== id));
  }
}
