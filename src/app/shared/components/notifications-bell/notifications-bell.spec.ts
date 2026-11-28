import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppNotification, NotificationsServices } from '../../services/notifications-services';
import { NotificationsBell } from './notifications-bell';

const notice = (id: string): AppNotification => ({
  id,
  type: 'new_chapter',
  payload: { comicId: 'initial-d', comicTitle: 'Initial D', chapterTitle: id },
  readAt: null,
  createdAt: '2026-11-25T12:00:00.000Z',
});

describe('NotificationsBell', () => {
  const recent = signal<AppNotification[]>([]);
  const unreadCount = signal(0);
  const status = signal<'loading' | 'error' | 'ready'>('ready');
  let fixture: ComponentFixture<NotificationsBell>;

  beforeEach(async () => {
    recent.set([notice('a'), notice('b')]);
    unreadCount.set(2);
    status.set('ready');
    await TestBed.configureTestingModule({
      imports: [NotificationsBell],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: NotificationsServices,
          useValue: { recent, unreadCount, status, markAsRead: vi.fn() },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationsBell);
    await fixture.whenStable();
  });

  const find = <T extends HTMLElement>(selector: string): T | null =>
    fixture.nativeElement.querySelector(selector);
  const dialog = () => find<HTMLDialogElement>('dialog.panel');

  async function open(): Promise<void> {
    find('.bell')!.click();
    await fixture.whenStable();
  }

  it.each([
    [2, '2'],
    [0, undefined],
  ])('con %i sin leer el contador muestra %s', async (count, text) => {
    unreadCount.set(count);
    await fixture.whenStable();

    expect(find('.badge')?.textContent?.trim()).toBe(text);
  });

  it('abre un panel con las recientes en compacto y el enlace "Ver más"', async () => {
    expect(dialog()).toBeNull();

    await open();

    expect(dialog()!.querySelectorAll('app-notification-item')).toHaveLength(2);
    expect(dialog()!.querySelectorAll('.item.compact')).toHaveLength(2);
    const link = dialog()!.querySelector('.see-all')!;
    expect(link.getAttribute('href')).toBe('/notificaciones');
    expect(link.textContent?.trim()).toBe('Ver más →');
    expect(link.classList.contains('btn')).toBe(false);
  });

  it('avisa cuando no hay ninguna', async () => {
    recent.set([]);

    await open();

    expect(dialog()!.querySelector('output')?.textContent).toContain('No tienes notificaciones.');
  });

  it('muestra la carga en un output', async () => {
    recent.set([]);
    status.set('loading');

    await open();

    expect(dialog()!.querySelector('output')?.textContent).toContain('Cargando…');
  });

  it('no oscurece la pantalla ni se anuncia como modal', async () => {
    await open();

    expect(find('.backdrop')).toBeNull();
    expect(dialog()!.getAttribute('aria-modal')).toBeNull();
  });

  it('sigue abierto al hacer clic dentro del panel', async () => {
    await open();

    dialog()!.click();
    await fixture.whenStable();

    expect(dialog()).toBeTruthy();
  });

  it('se cierra al hacer clic fuera', async () => {
    await open();

    document.body.click();
    await fixture.whenStable();

    expect(dialog()).toBeNull();
  });

  it.each(['.bell', '.item', '.see-all'])('se cierra al pulsar %s', async (selector) => {
    await open();

    find(selector)!.click();
    await fixture.whenStable();

    expect(dialog()).toBeNull();
  });

  it('se cierra con Escape', async () => {
    await open();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(dialog()).toBeNull();
  });
});
