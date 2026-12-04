import { Routes } from '@angular/router';
import { guestGuard } from './shared/guards/guest-guard';
import { pendingChangesGuard } from './shared/guards/pending-changes-guard';
import { permissionGuard } from './shared/guards/permission-guard';

// Carga diferida (loadComponent): cada pantalla se descarga solo cuando se visita, así el
// bundle inicial no incluye el panel, el lector ni el gestor de capítulos.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing),
    title: 'DonDoDontonbori',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    title: 'Iniciar sesión',
    canActivate: [guestGuard],
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/register/register').then((m) => m.Register),
    title: 'Crear cuenta',
    canActivate: [guestGuard],
  },
  {
    path: 'catalogo',
    loadComponent: () => import('./pages/comics/home/home').then((m) => m.Home),
    title: 'Cómics',
  },
  {
    path: 'comics/:id',
    loadComponent: () => import('./pages/comics/detail/detail').then((m) => m.Detail),
    title: 'Detalle del cómic',
  },
  {
    path: 'comics/:id/leer/:chapter',
    loadComponent: () => import('./pages/comics/reader/reader').then((m) => m.Reader),
    title: 'Lector',
  },
  {
    path: 'favoritos',
    loadComponent: () => import('./pages/comics/favorites/favorites').then((m) => m.Favorites),
    title: 'Mis favoritos',
    canActivate: [permissionGuard],
    data: { roles: ['reader', 'publisher', 'admin'] },
  },
  {
    path: 'notificaciones',
    loadComponent: () => import('./pages/notifications/notifications').then((m) => m.Notifications),
    title: 'Notificaciones',
    canActivate: [permissionGuard],
    data: { roles: ['reader', 'publisher', 'admin'] },
  },

  {
    path: 'panel',
    canActivate: [permissionGuard],
    data: { roles: ['publisher', 'admin'] },
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Panel',
      },
      {
        path: 'comics',
        loadComponent: () => import('./pages/admin/comic-list/comic-list').then((m) => m.ComicList),
        title: 'Mis cómics',
      },
      {
        path: 'comics/nuevo',
        loadComponent: () => import('./pages/admin/comic-form/comic-form').then((m) => m.ComicForm),
        title: 'Nuevo cómic',
        canDeactivate: [pendingChangesGuard],
      },
      {
        path: 'comics/:id/editar',
        loadComponent: () => import('./pages/admin/comic-form/comic-form').then((m) => m.ComicForm),
        title: 'Editar cómic',
        canDeactivate: [pendingChangesGuard],
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./pages/admin/user-list/user-list').then((m) => m.UserList),
        title: 'Usuarios',
        canActivate: [permissionGuard],
        data: { roles: ['admin'] },
      },
      // Enlazado desde comic-list como /panel/comics/:id/capitulos (publicador o admin)
      {
        path: 'comics/:id/capitulos',
        loadComponent: () =>
          import('./pages/admin/chapter-manager/chapter-manager').then((m) => m.ChapterManager),
        title: 'Capítulos',
      },
      // Enlazado desde el dashboard como /panel/tags (solo admin)
      {
        path: 'tags',
        loadComponent: () =>
          import('./pages/admin/tag-manager/tag-manager').then((m) => m.TagManager),
        title: 'Tags',
        canActivate: [permissionGuard],
        data: { roles: ['admin'] },
      },
    ],
  },

  {
    path: 'acceso-denegado',
    loadComponent: () => import('./pages/forbidden/forbidden/forbidden').then((m) => m.Forbidden),
    title: 'Acceso denegado',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
    title: 'No encontrado',
  },
];
