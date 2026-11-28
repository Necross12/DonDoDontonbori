import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY, of } from 'rxjs';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { TagRepository } from '../../../shared/repositories/tag-repository';
import { ComicForm } from './comic-form';

const repositoryStub = {
  getAll: () => of([]),
  getById: () => EMPTY,
  create: () => EMPTY,
  update: () => EMPTY,
  remove: () => EMPTY,
  exists: () => of(false),
};

describe('ComicForm', () => {
  let component: ComicForm;
  let fixture: ComponentFixture<ComicForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComicForm],
      providers: [
        provideRouter([]),
        { provide: ComicRepository, useValue: repositoryStub },
        { provide: TagRepository, useValue: { getAll: () => of([]) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ComicForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('empieza inválido y en estado "En publicación"', () => {
    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.status.value).toBe('ongoing');
  });

  it('asocia una etiqueta visible a cada campo del formulario', () => {
    const fields = fixture.nativeElement.querySelectorAll(
      'input[id], textarea[id], select[id]',
    ) as NodeListOf<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

    for (const field of fields) {
      expect(fixture.nativeElement.querySelector(`label[for="${field.id}"]`)).not.toBeNull();
    }
  });

  it('exige una sinopsis de al menos 20 caracteres', () => {
    component.form.controls.synopsis.setValue('muy corta');

    expect(component.form.controls.synopsis.hasError('minlength')).toBe(true);
  });

  it('exige al menos un tag', () => {
    expect(component.form.controls.genres.hasError('minSelected')).toBe(true);

    component.form.controls.genres.setValue(['Acción']);
    expect(component.form.controls.genres.valid).toBe(true);
  });

  it('rechaza una portada que no es imagen y acepta no subir ninguna', () => {
    const cover = component.form.controls.cover;
    expect(cover.valid).toBe(true);

    cover.setValue(new File(['x'], 'nota.txt', { type: 'text/plain' }));
    expect(cover.hasError('coverType')).toBe(true);
  });

  it('es válido con todos los datos obligatorios', async () => {
    component.form.patchValue({
      title: 'Mi cómic',
      synopsis: 'Una sinopsis con más de veinte caracteres.',
      publisher: 'Editorial',
      writers: 'Ana',
      artists: 'Luis',
      genres: ['Acción'],
    });
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 450));

    expect(component.form.valid).toBe(true);
  });
});
