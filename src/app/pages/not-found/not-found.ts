import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

  /** Lleva el foco al "404" para que el lector de pantalla lo anuncie al llegar a la página. */
  readonly focusHeading = (): void => this.heading().nativeElement.focus();

  constructor() {
    // Solo corre en el navegador (no en el SSR ni en el DOM de platform-server de las pruebas)
    afterNextRender(this.focusHeading);
  }
}
