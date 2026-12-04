import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { Subject } from 'rxjs';

import { Realtime } from '../../shared/services/realtime/realtime';
import { Session } from '../../shared/services/session';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        // sin red: ni peticiones ni socket reales al iniciar sesión
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: Realtime,
          useValue: {
            status: signal('disconnected'),
            on: () => new Subject(),
            reconnected$: new Subject(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('abre y cierra el menú con estado accesible actualizado', () => {
    const toggle = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    const nav = fixture.nativeElement.querySelector('#primary-nav') as HTMLUListElement;

    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Abrir menú');

    toggle.click();
    fixture.detectChanges();
    expect(nav.classList.contains('is-open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Cerrar menú');

    toggle.click();
    fixture.detectChanges();
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('muestra la campanita solo con sesión', async () => {
    const bell = () => fixture.nativeElement.querySelector('app-notifications-bell');
    expect(bell()).toBeNull();

    TestBed.inject(Session).login('reader', 'Lector');
    await fixture.whenStable();

    expect(bell()).toBeTruthy();
  });
});
