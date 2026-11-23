import { ComicInput } from '../../../shared/api/comic.dto';
import { Comic } from '../../../shared/models/comic';
import { ComicStatus } from '../../../shared/models/comic-status';
import { parseNames } from '../../../shared/validators/form-validators';

export interface ComicFormValue {
  title: string;
  synopsis: string;
  publisher: string;
  writers: string;
  artists: string;
  status: ComicStatus;
  genres: string[];
}

const joinNames = (people: readonly { name: string }[]): string =>
  people.map((person) => person.name).join(', ');

export function toComicInput(value: ComicFormValue, cover: string): ComicInput {
  return {
    title: value.title.trim(),
    description: value.synopsis.trim(),
    publisher: value.publisher.trim(),
    cover,
    status: value.status,
    genres: value.genres,
    involved: [
      ...parseNames(value.writers).map((name) => ({ name, role: 'writer' as const })),
      ...parseNames(value.artists).map((name) => ({ name, role: 'artist' as const })),
    ],
  };
}

export function toFormValue(comic: Comic): ComicFormValue {
  return {
    title: comic.title,
    synopsis: comic.description,
    publisher: comic.publisher,
    writers: joinNames(comic.writers),
    artists: joinNames(comic.artists),
    status: comic.status,
    genres: [...comic.genres],
  };
}
