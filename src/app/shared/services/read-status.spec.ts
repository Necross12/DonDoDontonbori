import { TestBed } from '@angular/core/testing';

import { ReadStatus } from './read-status';

describe('ReadStatus', () => {
  let service: ReadStatus;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReadStatus);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
