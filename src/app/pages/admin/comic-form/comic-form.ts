import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { ComicInput } from '../../../shared/api/comic.dto';
import { DataState } from '../../../shared/components/data-state/data-state';
import { FormField } from '../../../shared/components/form-field/form-field';
import { PendingChanges } from '../../../shared/guards/pending-changes-guard';
import { Comic } from '../../../shared/models/comic';
import { COMIC_STATUSES, ComicStatus } from '../../../shared/models/comic-status';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { ComicStore } from '../../../shared/services/comic-store';
import { TagServices } from '../../../shared/services/tag-services';
import { Toast } from '../../../shared/services/toast/toast';
import { compressImage } from '../../../shared/utils/image';
import { loadResource } from '../../../shared/utils/load-resource';
import { slugify } from '../../../shared/utils/slugify';
import {
  coverFile,
  minSelected,
  namesList,
  notBlank,
  uniqueComicId,
} from '../../../shared/validators/form-validators';
import { toComicInput, toFormValue } from './comic-form.mapper';
import {
  COMICS_PANEL_ROUTE,
  DEFAULT_SLUG,
  MESSAGES,
  MIN_GENRES,
  SYNOPSIS_MAX_LENGTH,
  SYNOPSIS_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from './comic-form.rules';
import { CoverPreview } from './cover-preview';

@Component({
  selector: 'app-comic-form',
  imports: [ReactiveFormsModule, RouterLink, FormField, DataState],
  templateUrl: './comic-form.html',
  styleUrl: './comic-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComicForm implements PendingChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(ComicRepository);
  private readonly store = inject(ComicStore);
  private readonly toast = inject(Toast);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly tags = inject(TagServices).tags;
  protected readonly statuses = COMIC_STATUSES;
  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  private readonly coverPreview = new CoverPreview();
  protected readonly cover = this.coverPreview.src;
  private readonly editingId = this.route.snapshot.paramMap.get('id'); // null = alta; con valor = edición.
  protected readonly isEdit = this.editingId !== null;

  readonly form = this.fb.group({
    title: [
      '',
      [
        Validators.required,
        notBlank,
        Validators.minLength(TITLE_MIN_LENGTH),
        Validators.maxLength(TITLE_MAX_LENGTH),
      ],
    ],
    synopsis: [
      '',
      [
        Validators.required,
        notBlank,
        Validators.minLength(SYNOPSIS_MIN_LENGTH),
        Validators.maxLength(SYNOPSIS_MAX_LENGTH),
      ],
    ],
    publisher: ['', [Validators.required, notBlank]],
    writers: ['', [Validators.required, notBlank, namesList]],
    artists: ['', [Validators.required, notBlank, namesList]],
    status: this.fb.control<ComicStatus>('ongoing'),
    genres: this.fb.control<string[]>([], minSelected(MIN_GENRES)),
    cover: new FormControl<File | null>(null, coverFile),
  });

  private readonly resource = this.editingId
    ? loadResource(of(this.editingId), (id) => this.repository.getById(id))
    : null;
  protected readonly loading = computed(() => this.resource?.loading() ?? false);
  protected readonly loadError = computed(() => this.resource?.error() ?? null);

  constructor() {
    this.destroyRef.onDestroy(() => this.coverPreview.release());

    if (!this.isEdit) this.form.controls.title.addAsyncValidators(uniqueComicId(this.repository));

    effect(() => {
      const comic = this.resource?.data();
      if (comic) this.fillForm(comic);
    });
  }

  hasPendingChanges(): boolean {
    return this.form.dirty;
  }

  protected reload(): void {
    this.resource?.reload();
  }

  protected slugPreview(): string {
    return slugify(this.form.controls.title.value) || DEFAULT_SLUG;
  }

  protected isSelected(name: string): boolean {
    return this.form.controls.genres.value.includes(name);
  }

  protected toggleTag(name: string): void {
    const control = this.form.controls.genres;
    const next = this.isSelected(name)
      ? control.value.filter((tag) => tag !== name)
      : [...control.value, name];
    this.setByUser(control, next);
  }

  protected onCoverChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.item(0) ?? null;
    const control = this.form.controls.cover;
    this.setByUser(control, file);
    this.coverPreview.show(file, control.valid);
  }

  protected onCoverError(): void {
    this.coverPreview.fallbackToDefault();
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) return;

    if (!this.isReadyToSubmit()) {
      this.rejectInvalidForm();
      return;
    }

    this.startSubmit();
    try {
      await this.save(await this.buildInput());
      await this.onSaveSuccess();
    } catch (error) {
      this.onSaveError(error);
    } finally {
      this.submitting.set(false);
    }
  }

  // Aquí ivan los metodos extraidos, a hora hay fe

  private isReadyToSubmit(): boolean {
    return this.form.valid && !this.form.pending;
  }

  private rejectInvalidForm(): void {
    this.form.markAllAsTouched();
    this.toast.show(MESSAGES.invalidForm, 'error');
  }

  private startSubmit(): void {
    this.submitting.set(true);
    this.submitError.set(null);
  }

  private save(input: ComicInput): Promise<Comic> {
    return this.editingId
      ? this.store.update(this.editingId, input)
      : this.store.create(slugify(input.title), input);
  }

  private async onSaveSuccess(): Promise<void> {
    this.form.markAsPristine();
    this.toast.show(this.isEdit ? MESSAGES.updated : MESSAGES.created);
    await this.router.navigate(COMICS_PANEL_ROUTE);
  }

  private onSaveError(error: unknown): void {
    const message = error instanceof Error ? error.message : MESSAGES.saveFailed;
    this.submitError.set(message);
    this.toast.show(message, 'error');
  }

  // Elementos de apoyo

  private async buildInput(): Promise<ComicInput> {
    const value = this.form.getRawValue();
    const cover = value.cover ? await compressImage(value.cover) : this.coverPreview.savedCover;
    return toComicInput(value, cover);
  }

  private fillForm(comic: Comic): void {
    this.form.reset(toFormValue(comic));
    this.coverPreview.setSaved(comic.cover);
  }

  // Antes se repetía en toggleTag y onCoverChange
  private setByUser<T>(control: AbstractControl<T>, value: T): void {
    control.setValue(value);
    control.markAsDirty();
    control.markAsTouched();
  }
}
