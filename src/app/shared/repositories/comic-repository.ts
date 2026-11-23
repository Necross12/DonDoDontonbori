import { Observable } from 'rxjs';
import { ComicInput } from '../api/comic.dto';
import { Comic } from '../models/comic';

// paguinas de lectura
export abstract class ComicReader {
  abstract getAll(): Observable<Comic[]>;
  abstract getById(id: string): Observable<Comic>;
  abstract exists(id: string): Observable<boolean>;
}

// pagina de escritura (publicadores ya dmins)
export abstract class ComicWriter {
  abstract create(id: string, input: ComicInput): Observable<Comic>;
  abstract update(id: string, input: ComicInput): Observable<Comic>;
  abstract remove(id: string): Observable<void>;
}

// Repositorio completo
export abstract class ComicRepository implements ComicReader, ComicWriter {
  abstract getAll(): Observable<Comic[]>;
  abstract getById(id: string): Observable<Comic>;
  abstract exists(id: string): Observable<boolean>;
  abstract create(id: string, input: ComicInput): Observable<Comic>;
  abstract update(id: string, input: ComicInput): Observable<Comic>;
  abstract remove(id: string): Observable<void>;
}
