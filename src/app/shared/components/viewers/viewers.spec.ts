import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Viewers } from './viewers';

describe('Viewers', () => {
  let component: Viewers;
  let fixture: ComponentFixture<Viewers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Viewers],
    }).compileComponents();

    fixture = TestBed.createComponent(Viewers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
