import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError } from '../../../shared/api/api-error';
import { DataState } from '../../../shared/components/data-state/data-state';
import { Confirm } from '../../../shared/services/confirm/confirm';
import { TagServices } from '../../../shared/services/tag-services';
import { Toast } from '../../../shared/services/toast/toast';

@Component({
  selector: 'app-tag-manager',
  imports: [DataState, FormsModule],
  templateUrl: './tag-manager.html',
  styleUrl: './tag-manager.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagManager {
  protected readonly store = inject(TagServices);
  private readonly confirm = inject(Confirm);
  private readonly toast = inject(Toast);

  protected readonly newName = signal('');
  protected readonly editingId = signal<string | null>(null);
  protected readonly editingName = signal('');
  protected readonly busyId = signal<string | null>(null);
  protected readonly creating = signal(false);

  constructor() {
    this.store.load();
  }

  protected async create(): Promise<void> {
    const name = this.newName().trim();
    if (!name || this.creating()) return;

    this.creating.set(true);
    try {
      await this.store.create(name);
      this.newName.set('');
      this.toast.show('Tag creado correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo crear el tag.',
        'error',
      );
    } finally {
      this.creating.set(false);
    }
  }

  protected startEdit(id: string, name: string): void {
    this.editingId.set(id);
    this.editingName.set(name);
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected async saveEdit(id: string): Promise<void> {
    const name = this.editingName().trim();
    if (!name) return;

    this.busyId.set(id);
    try {
      await this.store.rename(id, name);
      this.editingId.set(null);
      this.toast.show('Tag actualizado correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo renombrar el tag.',
        'error',
      );
    } finally {
      this.busyId.set(null);
    }
  }

  protected async remove(id: string, name: string): Promise<void> {
    const ok = await this.confirm.ask(
      `¿Deseas eliminar el tag "${name}"? Se quitará de todos los cómics que lo tengan.`,
    );
    if (!ok) return;

    this.busyId.set(id);

    try {
      await this.store.remove(id);
      this.toast.show(`Tag "${name}" eliminado correctamente.`);
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo eliminar el tag.',
        'error',
      );
    } finally {
      this.busyId.set(null);
    }
  }
}
