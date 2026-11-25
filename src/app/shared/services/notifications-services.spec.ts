import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { NotificationsServices } from './notifications-services';
import { Realtime } from './realtime/realtime';
import { Toast } from './toast/toast';

const notice = {
  type: 'new_chapter',
  comicId: 'initial-d',
  comicTitle: 'Initial D',
  chapterNumber: 5,
  chapterTitle: 'La bajada',
};

describe('NotificationsServices', () => {
  const incoming = new Subject<unknown>();
  let router: Router;
  let toast: Toast;

  beforeEach(() => {
    const realtime = {
      on: (event: string) => (event === 'notification:new' ? incoming : new Subject<unknown>()),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: Realtime, useValue: realtime },
      ],
    });
    TestBed.inject(NotificationsServices);
    router = TestBed.inject(Router);
    toast = TestBed.inject(Toast);
    vi.spyOn(toast, 'show');
  });

  it.each(['/catalogo', '/comics/absolute-batman', '/comics/initial-d/leer/1'])(
    'avisa del capítulo nuevo estando en %s',
    async (url) => {
      await router.navigateByUrl(url);

      incoming.next(notice);

      expect(toast.show).toHaveBeenCalledWith('Nuevo capítulo de Initial D: La bajada', 'info');
    },
  );

  it('no repite el aviso en el detalle de ese cómic, que ya muestra el suyo', async () => {
    await router.navigateByUrl('/comics/initial-d?origen=catalogo');

    incoming.next(notice);

    expect(toast.show).not.toHaveBeenCalled();
  });
});
