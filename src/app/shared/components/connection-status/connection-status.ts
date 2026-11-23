import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ConnectionStatus as Status, Realtime } from '../../services/realtime/realtime';

const LABELS: Record<Status, string> = {
  connected: 'Conectado',
  reconnecting: 'Reconectando…',
  disconnected: 'Desconectado',
};

const HINTS: Record<Status, string> = {
  connected: 'Los cambios de otros usuarios se ven al instante.',
  reconnecting: 'Intentando recuperar la conexión en tiempo real.',
  disconnected: 'Sin tiempo real. Los cambios no se actualizarán solos.',
};

@Component({
  selector: 'app-connection-status',
  templateUrl: './connection-status.html',
  styleUrl: './connection-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionStatus {
  protected readonly realtime = inject(Realtime);
  protected readonly label = computed(() => LABELS[this.realtime.status()]);
  protected readonly hint = computed(() => HINTS[this.realtime.status()]);
}
