import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounce, distinctUntilChanged, of, timer } from 'rxjs';
import { ComicCard } from '../../../shared/components/comic-card/comic-card';
import { DataState } from '../../../shared/components/data-state/data-state';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { ComicStore } from '../../../shared/services/comic-store';
import { SearchServices } from '../../../shared/services/search-services';
import { paginate } from '../../../shared/utils/paginate';

/** Espera tras la última tecla antes de filtrar el catálogo. */
export const SEARCH_DEBOUNCE_MS = 300;

/** Portadas que se cargan con prioridad alta (las que quedan arriba del pliegue en móvil). */
export const PRIORITY_COVERS = 2;

@Component({
  selector: 'app-home',
  imports: [ComicCard, DataState, Pagination],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly store = inject(ComicStore);
  private readonly search = inject(SearchServices);
  protected readonly priorityCovers = PRIORITY_COVERS;

  // Debounce: mientras se escribe no se filtra ni se re-pinta la rejilla en cada tecla.
  // Si el texto queda vacío (borrar / limpiar) se aplica al instante.
  private readonly query = toSignal(
    toObservable(this.search.text).pipe(
      debounce((text) => (text.trim() ? timer(SEARCH_DEBOUNCE_MS) : of(0))),
      distinctUntilChanged(),
    ),
    { initialValue: this.search.text() },
  );

  // Vuelve a la página 1 cada vez que cambia el texto (ya con debounce) o el criterio
  protected readonly page = linkedSignal({
    source: () => `${this.search.criterion()}|${this.query()}`,
    computation: () => 1,
  });

  protected readonly view = computed(() =>
    paginate(this.search.apply(this.store.comics(), this.query()), this.page()),
  );

  constructor() {
    this.store.load();
  }
}
