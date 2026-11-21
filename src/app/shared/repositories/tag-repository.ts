import { Observable } from 'rxjs';
import { Tag } from '../models/tag';

export abstract class TagRepository {
  abstract getAll(): Observable<Tag[]>;
  abstract create(name: string): Observable<Tag>;
  abstract rename(id: string, name: string): Observable<Tag>;
  abstract remove(id: string): Observable<void>;
}
