import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { TagRepository } from '../../../shared/repositories/tag-repository';
import { TagManager } from './tag-manager';

const tagRepositoryStub = { getAll: () => of([]) };

describe('TagManager', () => {
  let component: TagManager;
  let fixture: ComponentFixture<TagManager>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TagManager],
      providers: [provideRouter([]), { provide: TagRepository, useValue: tagRepositoryStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(TagManager);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
