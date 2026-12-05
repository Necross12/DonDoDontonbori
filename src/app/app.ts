import { DOCUMENT } from '@angular/common';
import { Component, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { environment } from '../environments/environment';
import { preconnect } from './shared/utils/preconnect';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';
import { ToastContainer } from './shared/components/toast-container/toast-container';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, ToastContainer, ConfirmDialog],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly title = signal('DonDoDontonbori');

  constructor() {
    preconnect(inject(DOCUMENT), environment.authUrl);
  }
}

/*
cerrar porto
netstat -ano | findstr :4200
 */
