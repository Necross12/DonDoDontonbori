import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { Confirm } from '../../services/confirm/confirm';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  host: {
    '(document:keydown.escape)': 'dismiss()',
    '(document:click)': 'dismissIfBackdrop($event)',
  },
})
export class ConfirmDialog {
  protected readonly confirm = inject(Confirm);
  private readonly backdrop = viewChild<ElementRef<HTMLElement>>('backdrop');

  // Escape o un clic en el fondo equivalen a responder "No"
  protected dismiss(): void {
    if (this.confirm.message() !== null) this.confirm.answer(false);
  }

  protected dismissIfBackdrop(event: Event): void {
    if (event.target === this.backdrop()?.nativeElement) this.dismiss();
  }
}
