import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Session } from '../../shared/services/session';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra la campanita solo con sesión', async () => {
    const bell = () => fixture.nativeElement.querySelector('app-notifications-bell');
    expect(bell()).toBeNull();

    TestBed.inject(Session).login('reader', 'Lector');
    await fixture.whenStable();

    expect(bell()).toBeTruthy();
  });
});
