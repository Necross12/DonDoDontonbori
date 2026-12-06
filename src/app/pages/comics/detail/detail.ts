import { Component, DestroyRef, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ChapterItem } from '../../../shared/components/chapter-item/chapter-item';
import { DataState } from '../../../shared/components/data-state/data-state';
import { Heart } from '../../../shared/components/heart/heart';
import { NotFound } from '../../not-found/not-found';
import { ComicDto } from '../../../shared/api/comic.dto';
import { toComic } from '../../../shared/api/comic.mapper';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { Room } from '../../../shared/services/room';
import { Toast } from '../../../shared/services/toast/toast';
import { loadResource } from '../../../shared/utils/load-resource';
import { Viewers } from '../../../shared/components/viewers/viewers';
import { Realtime } from '../../../shared/services/realtime/realtime';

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

@Component({
  selector: 'app-detail',
  imports: [ChapterItem, DataState, Heart, NotFound, Viewers, RouterLink],
  templateUrl: './detail.html',
  styleUrl: './detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Detail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly repository = inject(ComicRepository);
  private readonly room = inject(Room);
  private readonly realtime = inject(Realtime);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toast = inject(Toast);

  private readonly comicId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { requireSync: true },
  );

  protected readonly viewerCount = this.room.viewerCount;

  private readonly resource = loadResource(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    (id) => this.repository.getById(id),
  );

  protected readonly comic = this.resource.data;
  protected readonly loading = this.resource.loading;
  protected readonly error = this.resource.error;

  constructor() {
    effect(() => this.room.join(this.comicId()));
    effect(() => {
      const added = this.room.chapterAdded();
      if (added) {
        this.toast.show(`Nuevo capítulo disponible: ${added.title}`, 'info');
        this.reload();
      }
    });

    /* 
    Otro usuario editó este cómic (título, portada, estado, capítulos...) mientras lo tenemos
     abierto: se refleja al instante, sin que el usuario tenga que recargar la página.
     */
    this.realtime
      .on('comic:updated')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        if (isComicPayload(payload) && payload.comic.id === this.comicId()) {
          this.resource.applyExternal(toComic(payload.comic));
        }
      });

    /* 
    Si lo eliminan mientras alguien lo está viendo, se manda al catálogo con un aviso en
     vez de dejarlo en una página que ya no existe.
     */
    this.realtime
      .on('comic:deleted')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        if (isIdPayload(payload) && payload.id === this.comicId()) {
          this.toast.show('Este cómic fue eliminado.', 'info');
          void this.router.navigateByUrl('/catalogo');
        }
      });

    // Al recuperar la conexión se vuelve a pedir el cómic para no quedarse con datos viejos
    this.realtime.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => this.reload());
    this.destroyRef.onDestroy(() => this.room.leave());
  }

  protected reload(): void {
    this.resource.reload();
  }
}
