import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Toast } from '../../services/toast/toast';

@Component({
  selector: 'app-toast-container',
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainer {
  protected readonly toast = inject(Toast);
}
