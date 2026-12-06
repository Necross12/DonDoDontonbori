import { Component, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Chapter } from '../../models/chapter';
import { ReadStatus } from '../../services/read-status';
import { Viewers } from '../viewers/viewers';

@Component({
  selector: 'app-chapter-item',
  imports: [RouterLink, Viewers],
  templateUrl: './chapter-item.html',
  styleUrl: './chapter-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChapterItem {
  readonly comicId = input.required<string>();
  readonly chapter = input.required<Chapter>();

  private readonly readStatus = inject(ReadStatus);

  protected readonly readState = computed(() =>
    this.readStatus.isRead(this.comicId(), this.chapter().number) ? 'read' : 'unread',
  );

  /** El ojo alterna el estado sin abrir el capítulo; es el mismo estado que cambia el lector. */
  protected toggleRead(): void {
    this.readStatus.toggle(this.comicId(), this.chapter().number);
  }
}
