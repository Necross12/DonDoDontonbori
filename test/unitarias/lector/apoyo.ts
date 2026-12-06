/*
Apoyo compartido por las pruebas unitarias del detalle y del lector (M3, KAN-78).

- Lee los datos de prueba de datos/ (CSV y JSON) y de test/compartido/datos/.
- Pone las plantillas HTML reales a los componentes: con Jest no se cargan solas por templateUrl.
- Arma los dobles de prueba de las dependencias externas (repositorio de cómics, sala de Socket.IO,
  conexión en tiempo real, toasts, favoritos y sesión) para que las pruebas no usen red.
*/
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { signal, type Provider, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Detail } from '../../../src/app/pages/comics/detail/detail';
import { Reader } from '../../../src/app/pages/comics/reader/reader';
import type { ComicDto } from '../../../src/app/shared/api/comic.dto';
import { toComic } from '../../../src/app/shared/api/comic.mapper';
import { ChapterItem } from '../../../src/app/shared/components/chapter-item/chapter-item';
import { DataState } from '../../../src/app/shared/components/data-state/data-state';
import { Heart } from '../../../src/app/shared/components/heart/heart';
import { PdfViewer } from '../../../src/app/shared/components/pdf-viewer/pdf-viewer';
import { Viewers } from '../../../src/app/shared/components/viewers/viewers';
import { NotFound } from '../../../src/app/pages/not-found/not-found';
import type { Comic } from '../../../src/app/shared/models/comic';
import { ComicRepository } from '../../../src/app/shared/repositories/comic-repository';
import { FavoritesServices } from '../../../src/app/shared/services/favorites-services';
import { Realtime } from '../../../src/app/shared/services/realtime/realtime';
import { Room } from '../../../src/app/shared/services/room';
import { Session } from '../../../src/app/shared/services/session';
import { Toast } from '../../../src/app/shared/services/toast/toast';
import { comicsDePrueba } from '../../compartido/datos';
import { leerCsv, type FilaCsv } from '../../compartido/leer-csv';

const raiz = join(__dirname, '..', '..', '..');

/** Filas de test/unitarias/lector/datos/<archivo>.csv */
export const datosCsv = (archivo: string): FilaCsv[] => leerCsv(join(__dirname, 'datos', archivo));

type NombreDto = 'completo' | 'sinListas' | 'sinCapitulos' | 'variosAutores' | 'desordenado';

/** Copia nueva de un DTO de datos/comics-dto.json (como lo manda la API). */
export function dtoDePrueba(nombre: NombreDto): ComicDto {
  const todos = JSON.parse(readFileSync(join(__dirname, 'datos', 'comics-dto.json'), 'utf8'));
  return todos[nombre] as ComicDto;
}

/** Uno de los cómics de test/compartido/datos/ (Initial D trae 18 capítulos) ya como modelo. */
export function comicCompartido(id: string): Comic {
  const comic = comicsDePrueba().find((candidato) => candidato.id === id);
  if (!comic) throw new Error(`No existe el cómic de prueba ${id}`);
  return toComic(comic as unknown as ComicDto);
}

/** Celda vacía del CSV → undefined (el campo no viene en el DTO). */
export const opcional = (valor: string | undefined): string | undefined => valor || undefined;

const plantillas: [Type<unknown>, string][] = [
  [Detail, 'src/app/pages/comics/detail/detail.html'],
  [Reader, 'src/app/pages/comics/reader/reader.html'],
  [ChapterItem, 'src/app/shared/components/chapter-item/chapter-item.html'],
  [DataState, 'src/app/shared/components/data-state/data-state.html'],
  [Heart, 'src/app/shared/components/heart/heart.html'],
  [PdfViewer, 'src/app/shared/components/pdf-viewer/pdf-viewer.html'],
  [Viewers, 'src/app/shared/components/viewers/viewers.html'],
  [NotFound, 'src/app/pages/not-found/not-found.html'],
];

/** Cambia templateUrl por el HTML real de cada componente. Se llama después de configurar TestBed. */
export function usarPlantillasReales(): void {
  for (const [componente, archivo] of plantillas) {
    TestBed.overrideComponent(componente, {
      set: {
        template: readFileSync(join(raiz, archivo), 'utf8'),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });
  }
}

/** Dobles de prueba de las dependencias de Detail y Reader. Cada prueba recibe unos nuevos. */
export function crearDobles() {
  const repositorio = { getById: jest.fn() };
  const sala = {
    viewerCount: signal<number | null>(null),
    chapterAdded: signal<{ title: string } | null>(null),
    join: jest.fn(),
    leave: jest.fn(),
  };
  // Un Subject por evento ('comic:updated', 'comic:deleted'...) para emitirlos desde la prueba
  const eventos = new Map<string, Subject<unknown>>();
  const evento = (nombre: string): Subject<unknown> => {
    if (!eventos.has(nombre)) eventos.set(nombre, new Subject<unknown>());
    return eventos.get(nombre) as Subject<unknown>;
  };
  const tiempoReal = {
    reconnected$: new Subject<void>(),
    on: jest.fn((nombre: string) => evento(nombre).asObservable()),
    emitir: (nombre: string, payload: unknown) => evento(nombre).next(payload),
  };
  const toast = { show: jest.fn() };

  const providers: Provider[] = [
    { provide: ComicRepository, useValue: repositorio },
    { provide: Room, useValue: sala },
    { provide: Realtime, useValue: tiempoReal },
    { provide: Toast, useValue: toast },
    { provide: FavoritesServices, useValue: { isFavorite: () => false, toggle: jest.fn() } },
    { provide: Session, useValue: { isLoggedIn: () => false } },
  ];

  return { repositorio, sala, tiempoReal, toast, providers };
}

/** Texto visible sin espacios repetidos, para comparar sin depender del formato del HTML. */
export const texto = (elemento: Element | null | undefined): string =>
  (elemento?.textContent ?? '').replace(/\s+/g, ' ').trim();
