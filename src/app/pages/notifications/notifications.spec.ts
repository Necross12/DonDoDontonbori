import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  AppNotification,
  NotificationsServices,
} from '../../shared/services/notifications-services';
import { Notifications } from './notifications';

const notice = (id: string): AppNotification => ({
  id,
  type: 'account_suspended',
  payload: {},
  readAt: null,
  createdAt: '2026-11-25T12:00:00.000Z',
});

describe('Notifications', () => {
  const service = {
    items: signal<AppNotification[]>([]),
    unreadCount: signal(0),
    status: signal<'loading' | 'error' | 'ready'>('ready'),
    load: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
  };
  let fixture: ComponentFixture<Notifications>;

  beforeEach(async () => {
    service.items.set(Array.from({ length: 8 }, (_, i) => notice(`n${i}`)));
    service.unreadCount.set(8);
    service.status.set('ready');
    service.load.mockClear();
    service.markAllAsRead.mockClear();
    await TestBed.configureTestingModule({
      imports: [Notifications],
      providers: [provideRouter([]), { provide: NotificationsServices, useValue: service }],
    }).compileComponents();
    fixture = TestBed.createComponent(Notifications);
    await fixture.whenStable();
  });

  const element = (): HTMLElement => fixture.nativeElement;
  const markAll = () => element().querySelector<HTMLButtonElement>('.mark-all')!;

  it('lista todas, no solo las 6 recientes', () => {
    expect(element().querySelectorAll('app-notification-item')).toHaveLength(8);
  });

  it('permite marcar todas como leídas', () => {
    markAll().click();

    expect(service.markAllAsRead).toHaveBeenCalled();
  });

  it('desactiva el botón si no queda ninguna sin leer', async () => {
    service.unreadCount.set(0);
    await fixture.whenStable();

    expect(markAll().disabled).toBe(true);
  });

  it('muestra el estado vacío', async () => {
    service.items.set([]);
    await fixture.whenStable();

    expect(element().textContent).toContain('No tienes notificaciones.');
  });

  it('muestra el error y permite reintentar', async () => {
    service.items.set([]);
    service.status.set('error');
    await fixture.whenStable();

    element().querySelector<HTMLButtonElement>('app-data-state button')!.click();

    expect(service.load).toHaveBeenCalled();
  });
});
