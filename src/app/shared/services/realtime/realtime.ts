import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Observable, Subject, filter, map } from 'rxjs';
import { Socket, io } from 'socket.io-client';
import { environment } from '../../../../environments/environment';
import { Session } from '../session';
import { Toast } from '../toast/toast';

export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';

/**
 * ÚNICA conexión de tiempo real de toda la aplicación.
 * - Se abre sola cuando hay sesión (con el token) y se cierra al cerrar sesión.
 * - Reconecta automáticamente y avisa con `reconnected$` para que cada vista se resincronice.
 * - Los componentes NO usan socket.io directamente: usan `on()` y `emit()`.
 */
@Injectable({ providedIn: 'root' })
export class Realtime implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly session = inject(Session);
  private readonly toast = inject(Toast);

  private readonly _status = signal<ConnectionStatus>('disconnected');
  readonly status = this._status.asReadonly();
  readonly isConnected = computed(() => this._status() === 'connected');

  // Todos los eventos del servidor pasan por aquí: un solo listener en el socket, sin duplicados.
  private readonly incoming$ = new Subject<{ event: string; payload: unknown }>();
  private readonly reconnectedSubject = new Subject<void>();
  /** Emite cada vez que se recupera la conexión después de haberla perdido. */
  readonly reconnected$ = this.reconnectedSubject.asObservable();

  private socket?: Socket;
  private connectedToken = '';
  private hadConnection = false;

  constructor() {
    // Ligada a la sesión: login -> abre, logout/expiración -> cierra.
    effect(() => {
      const token = this.session.isLoggedIn() ? this.session.token() : '';
      untracked(() => (token ? this.connect(token) : this.close()));
    });
  }

  /** Eventos del servidor por nombre. Usar con takeUntilDestroyed(). */
  on<T = unknown>(event: string): Observable<T> {
    return this.incoming$.pipe(
      filter((message) => message.event === event),
      map((message) => message.payload as T),
    );
  }

  /** Envía un evento. Devuelve false (sin lanzar error) si no hay conexión. */
  emit(event: string, payload?: unknown): boolean {
    if (!this.socket?.connected) return false;
    this.socket.emit(event, payload);
    return true;
  }

  /** Para acciones que dependen de la conexión: si no hay, avisa en vez de fallar en silencio. */
  ensureConnected(action = 'realizar esta acción'): boolean {
    const status = this._status();
    if (status === 'connected') return true;

    this.toast.show(
      status === 'reconnecting'
        ? `Reconectando con el servidor… espera unos segundos para ${action}.`
        : `Sin conexión con el servidor. No se puede ${action} hasta que se restablezca.`,
      'error',
    );
    return false;
  }

  /** Reintento manual cuando el estado es "desconectado". */
  retry(): void {
    if (!this.socket || this.socket.connected) return;
    this._status.set('reconnecting');
    this.socket.connect();
  }

  ngOnDestroy(): void {
    this.close();
  }

  private connect(token: string): void {
    if (!isPlatformBrowser(this.platformId) || !environment.realtimeUrl) return;
    if (this.socket && this.connectedToken === token) return;

    this.close();
    this.connectedToken = token;
    this._status.set('reconnecting'); // conectando por primera vez

    const socket = io(environment.realtimeUrl, {
      // Función: en cada (re)conexión manda el token vigente (handshake.auth.token en el servidor)
      auth: (send) => send({ token: this.session.token() }),
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    this.socket = socket;

    socket.on('connect', () => {
      this._status.set('connected');
      if (this.hadConnection) this.reconnectedSubject.next(); // volvió: las vistas se resincronizan
      this.hadConnection = true;
    });

    socket.on('disconnect', (reason) => {
      // 'io client disconnect' = cierre nuestro; 'io server disconnect' = el servidor nos cerró
      const final = reason === 'io client disconnect' || reason === 'io server disconnect';
      this._status.set(final ? 'disconnected' : 'reconnecting');
    });

    // Si el servidor rechaza el handshake (token inválido) socket.active es false y no reintenta.
    socket.on('connect_error', () =>
      this._status.set(socket.active ? 'reconnecting' : 'disconnected'),
    );
    socket.io.on('reconnect_attempt', () => this._status.set('reconnecting'));
    socket.io.on('reconnect_failed', () => this._status.set('disconnected'));

    socket.onAny((event: string, payload: unknown) => this.incoming$.next({ event, payload }));
  }

  private close(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.offAny();
      this.socket.io.off();
      this.socket.disconnect();
    }
    this.socket = undefined;
    this.connectedToken = '';
    this.hadConnection = false;
    this._status.set('disconnected');
  }
}
