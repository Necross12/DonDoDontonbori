import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Session } from '../../services/session';
import { Toast } from '../../services/toast/toast';
import { Heart } from './heart';

describe('Heart', () => {
  let fixture: ComponentFixture<Heart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Heart],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    TestBed.inject(Session).logout();
    fixture = TestBed.createComponent(Heart);
    fixture.componentRef.setInput('comicId', 'comic-1');
    await fixture.whenStable();
  });

  function click(): HTMLButtonElement {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();
    return button;
  }

  it('toggles the favorite state', () => {
    TestBed.inject(Session).login('reader', 'Lector');
    TestBed.tick();

    const button = click();

    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('invita al visitante a iniciar sesión sin marcar el favorito', () => {
    const button = click();

    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(TestBed.inject(Toast).messages()[0]?.text).toContain('Inicia sesión');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });
});
