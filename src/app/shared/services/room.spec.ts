import { TestBed } from '@angular/core/testing';
import { Room, parseViewerCount } from './room';

describe('Room', () => {
  let service: Room;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Room);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('no tiene conteo antes de unirse a una sala', () => {
    expect(service.viewerCount()).toBeNull();
  });

  it('limpia el conteo al salir de la sala', () => {
    service.leave();
    expect(service.viewerCount()).toBeNull();
  });
});

describe('parseViewerCount', () => {
  it('extrae el conteo de un payload válido', () => {
    expect(parseViewerCount({ count: 3 })).toBe(3);
  });

  it('ignora payloads sin count numérico', () => {
    expect(parseViewerCount({ count: '3' })).toBeNull();
    expect(parseViewerCount({ count: -1 })).toBeNull();
    expect(parseViewerCount({ count: 1.5 })).toBeNull();
    expect(parseViewerCount(null)).toBeNull();
    expect(parseViewerCount('3')).toBeNull();
  });
});
