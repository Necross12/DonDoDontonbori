import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppNotification, NotificationsServices } from '../../services/notifications-services';
import { NotificationItem } from './notification-item';

const chapter: AppNotification = {
  id: 'a',
  type: 'new_chapter',
  payload: { comicId: 'initial-d', comicTitle: 'Initial D', chapterTitle: 'La bajada' },
  readAt: null,
  createdAt: '2026-11-25T12:00:00.000Z',
};

describe('NotificationItem', () => {
  const markAsRead = vi.fn();
  let fixture: ComponentFixture<NotificationItem>;

  async function render(notification: AppNotification): Promise<void> {
    markAsRead.mockClear();
    await TestBed.configureTestingModule({
      imports: [NotificationItem],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: NotificationsServices, useValue: { markAsRead } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationItem);
    fixture.componentRef.setInput('notification', notification);
    await fixture.whenStable();
  }

  const item = (): HTMLElement => fixture.nativeElement.querySelector('.item');

  it('muestra el mensaje y lleva al cómic', async () => {
    await render(chapter);

    expect(item().textContent).toContain('Nuevo capítulo de Initial D: La bajada');
    expect(item().getAttribute('href')).toBe('/comics/initial-d');
  });

  it.each(['mouseenter', 'focus', 'click'])('se marca como leída con %s', async (event) => {
    await render(chapter);

    item().dispatchEvent(new MouseEvent(event, { cancelable: true }));

    expect(markAsRead).toHaveBeenCalledWith('a');
  });

  it.each([
    [null, true],
    ['2026-11-25T13:00:00.000Z', false],
  ])('con readAt %s se ve como no leída: %s', async (readAt, unread) => {
    await render({ ...chapter, readAt });

    expect(item().classList.contains('unread')).toBe(unread);
  });

  it('un aviso de cuenta no lleva a ningún cómic', async () => {
    await render({ ...chapter, type: 'role_changed', payload: { role: 'publisher' } });

    expect(item().tagName).toBe('BUTTON');
    expect(item().getAttribute('href')).toBeNull();
  });
});
