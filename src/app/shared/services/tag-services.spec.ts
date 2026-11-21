import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { TagRepository } from '../repositories/tag-repository';
import { TagServices } from './tag-services';

const tagRepositoryStub = { getAll: () => of([]) };

describe('TagServices', () => {
  let service: TagServices;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TagRepository, useValue: tagRepositoryStub }],
    });
    service = TestBed.inject(TagServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
