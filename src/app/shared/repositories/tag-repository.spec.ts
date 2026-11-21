import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { HttpTagRepository } from './http-tag-repository';
import { TagRepository } from './tag-repository';

describe('TagRepository', () => {
  let service: TagRepository;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TagRepository, useClass: HttpTagRepository },
      ],
    });
    service = TestBed.inject(TagRepository);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
