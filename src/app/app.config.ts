import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { errorInterceptor } from './shared/api/error-interceptor';
import { ComicRepository } from './shared/repositories/comic-repository';
import { HttpComicRepository } from './shared/repositories/http-comic-repository';
import { authInterceptor } from './interceptors/auth-interceptor';
import { Auth } from './shared/services/auth/auth';
import { ChapterRepository } from './shared/repositories/chapter-repository';
import { HttpChapterRepository } from './shared/repositories/http-chapter-repository';
import { HttpTagRepository } from './shared/repositories/http-tag-repository';
import { TagRepository } from './shared/repositories/tag-repository';
import { Realtime } from './shared/services/realtime/realtime';
import { NotificationsServices } from './shared/services/notifications-services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, errorInterceptor])),
    { provide: ComicRepository, useClass: HttpComicRepository },
    { provide: TagRepository, useClass: HttpTagRepository },
    { provide: ChapterRepository, useClass: HttpChapterRepository },

    // Recupera la sesión del usuario al iniciar la aplicación
    provideAppInitializer(() => inject(Auth).restoreSession()),
    provideAppInitializer(() => {
      inject(Realtime); // Inicia la conexión de tiempo real si hay sesión
      inject(NotificationsServices); // Escucha los avisos en cualquier pantalla
    }),
  ],
};
