import { Component, DestroyRef, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ChapterItem } from '../../../shared/components/chapter-item/chapter-item';
import { DataState } from '../../../shared/components/data-state/data-state';
import { Heart } from '../../../shared/components/heart/heart';
import { NotFound } from '../../not-found/not-found';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { Room } from '../../../shared/services/room';
import { Toast } from '../../../shared/services/toast/toast';
import { loadResource } from '../../../shared/utils/load-resource';
import { Viewers } from '../../../shared/components/viewers/viewers';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Realtime } from '../../../shared/services/realtime/realtime';

@Component({
  selector: 'app-detail',
  imports: [ChapterItem, DataState, Heart, NotFound, Viewers, RouterLink],
  templateUrl: './detail.html',
  styleUrl: './detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Detail {
  private readonly route = inject(ActivatedRoute);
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

    // Al recuperar la conexión se vuelve a pedir el cómic para no quedarse con datos viejos
    this.realtime.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => this.reload());
    this.destroyRef.onDestroy(() => this.room.leave());
  }

  protected reload(): void {
    this.resource.reload();
  }
}
