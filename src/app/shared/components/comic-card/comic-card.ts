import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Comic } from '../../models/comic';
import { Heart } from '../heart/heart';
import { Viewers } from '../viewers/viewers';

@Component({
  selector: 'app-comic-card',
  imports: [Heart, Viewers, RouterLink, NgOptimizedImage],
  templateUrl: './comic-card.html',
  styleUrl: './comic-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComicCard {
  readonly comic = input.required<Comic>();
  readonly viewerCount = input<number | null>(null);
  /** true para las portadas visibles al cargar (candidatas a LCP): sin lazy y con fetchpriority alta. */
  readonly priority = input(false);

  /**
   * La prioridad de la portada se decide una sola vez, al pintar la tarjeta. El catálogo reutiliza
   * la tarjeta de un cómic (track comic.id) cuando el filtro o la página lo mueven de posición, y
   * con eso `priority` cambia; NgOptimizedImage no acepta ese cambio después de iniciar (NG02953)
   * y en desarrollo lanza un error que corta el render: quedaban tarjetas en blanco.
   */
  protected readonly loadPriority = computed(() => untracked(this.priority));

  /**
   * Las portadas subidas desde el panel se guardan como data URL (base64). NgOptimizedImage no las
   * admite (lanza NG02952), así que solo se usa con URLs reales (S3 o /comics/...).
   */
  protected readonly inlineCover = computed(() => /^(data|blob):/i.test(this.comic().cover));

  protected readonly coverState = signal<'loading' | 'loaded' | 'error'>('loading');
  private readonly image = viewChild<ElementRef<HTMLImageElement>>('cover');

  constructor() {
    // Con SSR la imagen puede terminar de cargar antes de que Angular escuche (load)
    afterNextRender(() => {
      const img = this.image()?.nativeElement;
      if (img?.complete) {
        this.coverState.set(img.naturalWidth > 0 ? 'loaded' : 'error');
      }
    });
  }
}
