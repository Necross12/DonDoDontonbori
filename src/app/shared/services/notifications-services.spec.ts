import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AppNotification,
  NotificationsServices,
  notificationMessage,
} from './notifications-services';
import { Realtime } from './realtime/realtime';
import { Session } from './session';
import { Toast } from './toast/toast';

const url = `${environment.authUrl}/notifications`;

const notice = (id: string, minute: number, readAt: string | null = null): AppNotification => ({
  id,
  type: 'new_chapter',
  payload: {
    comicId: 'initial-d',
    comicTitle: 'Initial D',
    chapterNumber: minute,
    chapterTitle: 'La bajada',
  },
  readAt,
  createdAt: new Date(Date.UTC(2026, 10, 25, 0, minute)).toISOString(),
});

describe('NotificationsServices', () => {
  let incoming: Subject<AppNotification>;
  let reconnected: Subject<void>;
  let service: NotificationsServices;
  let session: Session;
  let http: HttpTestingController;
  let router: Router;
  let toast: Toast;

  const ids = () => service.items().map((item) => item.id);

  // Inicia sesión y responde la carga inicial
  function logIn(saved: AppNotification[] = []): void {
    session.login('reader', 'Lector');
    TestBed.tick();
    http.expectOne({ method: 'GET', url }).flush(saved);
  }

  beforeEach(() => {
    incoming = new Subject();
    reconnected = new Subject();
    const realtime = {
      on: (event: string) => (event === 'notification:new' ? incoming : new Subject()),
      reconnected$: reconnected,
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
        { provide: Realtime, useValue: realtime },
      ],
    });
    service = TestBed.inject(NotificationsServices);
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    toast = TestBed.inject(Toast);
    vi.spyOn(toast, 'show');
    TestBed.tick();
  });

  afterEach(() => http.verify());

  describe('lista', () => {
    it('no pide notificaciones sin sesión', () => {
      http.expectNone(url);
      expect(service.items()).toEqual([]);
    });

    it('carga las de la cuenta al iniciar sesión y cuenta las no leídas', () => {
      logIn([notice('b', 2), notice('a', 1, '2026-11-25T01:00:00.000Z')]);

      expect(ids()).toEqual(['b', 'a']);
      expect(service.unreadCount()).toBe(1);
      expect(service.status()).toBe('ready');
    });

    it.each([
      [6, 6],
      [7, 6],
    ])('con %i avisos las recientes son %i', (total, expected) => {
      logIn(Array.from({ length: total }, (_, i) => notice(`n${i}`, total - i)));

      expect(service.recent()).toHaveLength(expected);
    });

    it('agrega arriba la que llega en vivo, sin repetirla', () => {
      logIn([notice('a', 1)]);

      incoming.next(notice('b', 2));
      incoming.next(notice('b', 2));

      expect(ids()).toEqual(['b', 'a']);
      expect(service.unreadCount()).toBe(2);
    });

    it('al reconectar vuelve a pedirlas para recuperar las perdidas', () => {
      logIn([notice('a', 1)]);

      reconnected.next();
      http.expectOne(url).flush([notice('b', 2), notice('a', 1)]);

      expect(ids()).toEqual(['b', 'a']);
    });

    it('las vacía al cerrar sesión', () => {
      logIn([notice('a', 1)]);

      session.logout();
      TestBed.tick();

      expect(service.items()).toEqual([]);
    });

    it('queda en error si no se pueden cargar y permite reintentar', () => {
      session.login('reader', 'Lector');
      TestBed.tick();
      http.expectOne(url).flush({}, { status: 500, statusText: 'Internal Server Error' });
      expect(service.status()).toBe('error');

      service.load();
      http.expectOne(url).flush([notice('a', 1)]);

      expect(service.status()).toBe('ready');
      expect(ids()).toEqual(['a']);
    });
  });

  describe('marcar como leídas', () => {
    it('marca una y la guarda en la API una sola vez', () => {
      logIn([notice('a', 1)]);

      service.markAsRead('a');
      service.markAsRead('a');

      http.expectOne({ method: 'PATCH', url: `${url}/a/read` }).flush({});
      expect(service.unreadCount()).toBe(0);
    });

    it('la regresa a no leída y avisa si la API falla', () => {
      logIn([notice('a', 1)]);

      service.markAsRead('a');
      http.expectOne(`${url}/a/read`).flush({}, { status: 500, statusText: 'Error' });

      expect(service.unreadCount()).toBe(1);
      expect(toast.show).toHaveBeenCalledWith('No se pudo marcar como leída.', 'error');
    });

    it('marca todas', () => {
      logIn([notice('b', 2), notice('a', 1)]);

      service.markAllAsRead();

      http.expectOne({ method: 'PATCH', url: `${url}/read-all` }).flush({});
      expect(service.unreadCount()).toBe(0);
    });
  });

  describe('aviso emergente', () => {
    it.each(['/catalogo', '/comics/absolute-batman', '/comics/initial-d/leer/1'])(
      'avisa del capítulo nuevo estando en %s',
      async (path) => {
        await router.navigateByUrl(path);

        incoming.next(notice('a', 1));

        expect(toast.show).toHaveBeenCalledWith('Nuevo capítulo de Initial D: La bajada', 'info');
      },
    );

    it('no repite el aviso en el detalle de ese cómic, que ya muestra el suyo', async () => {
      await router.navigateByUrl('/comics/initial-d?origen=catalogo');

      incoming.next(notice('a', 1));

      expect(toast.show).not.toHaveBeenCalled();
    });
  });
});

describe('notificationMessage', () => {
  const base = { id: 'a', readAt: null, createdAt: '2026-11-25T00:00:00.000Z' };

  it.each([
    [{ type: 'role_changed', payload: { role: 'publisher' } }, 'Tu rol cambió a Publicador.'],
    [{ type: 'account_suspended', payload: {} }, 'Tu cuenta fue suspendida.'],
  ] as const)('arma el texto de %o', (data, expected) => {
    expect(notificationMessage({ ...base, ...data })).toBe(expected);
  });
});
