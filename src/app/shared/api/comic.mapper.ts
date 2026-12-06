import { environment } from '../../../environments/environment';
import { Chapter } from '../models/chapter';
import { Comic } from '../models/comic';
import { Involved } from '../models/involved/involved';
import { ComicDto } from './comic.dto';

/*
La API publica las portadas subidas desde el panel como /comics/:id/portada (ya no en base64
dentro del JSON). Esa ruta es del backend, no del frontend: se completa con su URL.
*/
const API_COVER = /^\/comics\/[^/?#]+\/portada(?:[?#]|$)/;

export function resolveCover(cover: string): string {
  return API_COVER.test(cover) ? `${environment.authUrl}${cover}` : cover;
}

export function toComic(dto: ComicDto): Comic {
  return new Comic(
    dto.id,
    dto.title,
    dto.description,
    resolveCover(dto.cover),
    dto.publisher,
    dto.genres ?? [],
    (dto.involved ?? []).map((i) => new Involved(i.name, i.role)),
    (dto.chapters ?? []).map(
      (c) => new Chapter(c.number, c.title, c.pdfUrl, c.type, c.imageUrls, c.fileName, c.size),
    ),
    dto.status,
    dto.ownerId,
  );
}
