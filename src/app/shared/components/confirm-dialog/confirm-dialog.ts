import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { Confirm } from '../../services/confirm/confirm';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  host: {
    '(document:keydown.escape)': 'dismiss()',
    '(document:click)': 'dismissIfBackdrop($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  protected readonly confirm = inject(Confirm);
  private readonly backdrop = viewChild<ElementRef<HTMLElement>>('backdrop');
  private readonly denyButton = viewChild<ElementRef<HTMLButtonElement>>('denyButton');

  constructor() {
    effect(() => {
      if (this.confirm.message() !== null) {
        queueMicrotask(() => this.denyButton()?.nativeElement.focus());
      }
    });
  }

  // Escape o un clic en el fondo equivalen a responder "No"
  protected dismiss(): void {
    if (this.confirm.message() !== null) this.confirm.answer(false);
  }

  protected dismissIfBackdrop(event: Event): void {
    if (event.target === this.backdrop()?.nativeElement) this.dismiss();
  }
}
