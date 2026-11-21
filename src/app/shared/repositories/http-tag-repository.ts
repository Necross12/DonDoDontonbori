import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Tag } from '../models/tag';
import { TagRepository } from './tag-repository';

@Injectable({ providedIn: 'root' })
export class HttpTagRepository extends TagRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.authUrl}/tags`;

  getAll(): Observable<Tag[]> {
    return this.http.get<Tag[]>(this.url);
  }

  create(name: string): Observable<Tag> {
    return this.http.post<Tag>(this.url, { name });
  }

  rename(id: string, name: string): Observable<Tag> {
    return this.http.patch<Tag>(`${this.url}/${encodeURIComponent(id)}`, { name });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
