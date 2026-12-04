import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';
import { DataState } from '../../../shared/components/data-state/data-state';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { Room } from '../../../shared/services/room';
import { loadResource } from '../../../shared/utils/load-resource';

@Component({
  selector: 'app-reader',
  imports: [DataState, PdfViewer, RouterLink],
  templateUrl: './reader.html',
  styleUrl: './reader.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Reader {
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(ComicRepository);
  private readonly room = inject(Room);
  private readonly destroyRef = inject(DestroyRef);

  private readonly params = toSignal(this.route.paramMap, { requireSync: true });

  readonly viewerCount = this.room.viewerCount;

  private readonly resource = loadResource(
    this.route.paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      distinctUntilChanged(),
    ),
    (id) => this.repository.getById(id),
  );

  readonly comic = this.resource.data;
  readonly loading = this.resource.loading;
  readonly error = this.resource.error;

  readonly chapter = computed(() => this.comic()?.getChapter(Number(this.params().get('chapter'))));

  // Usar una enumeracion por lista y no el nombre del capítulo para evitar problemas con capítulos eliminados o reordenados.
  readonly previous = computed(() => this.neighbor(-1));
  readonly next = computed(() => this.neighbor(1));

  private neighbor(delta: number) {
    const comic = this.comic();
    const current = this.chapter();
    if (!comic || !current) return undefined;
    const index = comic.chapters.findIndex((c) => c.number === current.number);
    return index === -1 ? undefined : comic.chapters[index + delta];
  }

  constructor() {
    effect(() => {
      const id = this.params().get('id');
      if (id) this.room.join(id);
    });
    this.destroyRef.onDestroy(() => this.room.leave());
  }

  reload(): void {
    this.resource.reload();
  }
}
