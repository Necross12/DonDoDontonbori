/*
Formulario de "Crear cuenta" (src/app/pages/register). Revisa en el navegador, antes de llamar a la
API, los mismos datos del registro: el usuario gon y sus variantes inválidas.
Lo único que solo existe aquí es "Repetir contraseña": la API no recibe ese campo (AUTH-15).

Datos: datos/formulario-registro.csv (un campo_con_error vacío significa que el formulario es válido)
*/

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, Subject } from 'rxjs';
import { Register } from '../../../src/app/pages/register/register';
import { AuthUserDto } from '../../../src/app/shared/api/auth.dto';
import { FormField } from '../../../src/app/shared/components/form-field/form-field';
import { Auth } from '../../../src/app/shared/services/auth/auth';
import { Toast } from '../../../src/app/shared/services/toast/toast';
import { leerCsv, type FilaCsv } from '../../compartido/leer-csv';

type Campo = 'name' | 'email' | 'password' | 'confirm';

const casos = leerCsv(join(__dirname, 'datos', 'formulario-registro.csv'));
const gon = casos.find((fila) => !fila['campo_con_error']) as FilaCsv;
const gonConOtraContrasena = casos.find((fila) => fila['caso'] === 'AUTH-15') as FilaCsv;

// Lo que el usuario escribe en el formulario, con las condiciones ya aceptadas.
const valoresDe = (fila: FilaCsv) => ({
  name: fila['name'] ?? '',
  email: fila['email'] ?? '',
  password: fila['password'] ?? '',
  confirm: fila['confirm'] ?? '',
  accepted: true,
});

describe('Crear usuario desde el formulario', () => {
  const auth = { register: jest.fn(), goAfterAuth: jest.fn() };
  const toast = { show: jest.fn() };

  function abrirFormulario(): Register {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: auth },
        { provide: Toast, useValue: toast },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({}) } },
        },
      ],
    });

    // Solo interesa la lógica del formulario, no su HTML ni los componentes que usa
    TestBed.overrideComponent(Register, {
      set: { imports: [], template: '', templateUrl: undefined, styleUrl: undefined },
    });

    return TestBed.createComponent(Register).componentInstance;
  }

  async function abrirFixtureDOM(): Promise<ComponentFixture<Register>> {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: auth },
        { provide: Toast, useValue: toast },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({}) } },
        },
      ],
    });
    TestBed.overrideComponent(Register, {
      set: {
        template: readFileSync(join('src', 'app', 'pages', 'register', 'register.html'), 'utf8'),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });
    TestBed.overrideComponent(FormField, {
      set: {
        template: readFileSync(
          join('src', 'app', 'shared', 'components', 'form-field', 'form-field.html'),
          'utf8',
        ),
        templateUrl: undefined,
        styleUrl: undefined,
      },
    });

    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => jest.clearAllMocks());

  it.each(casos)('$caso llenar el formulario con "$email", "$password" y "$confirm"', (fila) => {
    const { form } = abrirFormulario();

    form.setValue(valoresDe(fila));

    const campo = fila['campo_con_error'] as Campo | '';
    if (campo) {
      expect(form.valid).toBe(false);
      expect(form.controls[campo].hasError(fila['error_esperado'] ?? '')).toBe(true);
    } else {
      expect(form.valid).toBe(true);
    }
  });

  it('AUTH-15 (inválido) con contraseñas que no coinciden no se envía nada a la API', () => {
    const formulario = abrirFormulario();
    formulario.form.setValue(valoresDe(gonConOtraContrasena));

    formulario.submit();

    expect(auth.register).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith('Revisa los campos marcados.', 'error');
  });

  it('al corregir la contraseña se vuelve a revisar "Repetir contraseña"', () => {
    const { form } = abrirFormulario();
    form.setValue(valoresDe(gonConOtraContrasena));
    expect(form.controls.confirm.hasError('mismatch')).toBe(true);

    form.controls.password.setValue(gonConOtraContrasena['confirm'] ?? '');

    expect(form.controls.confirm.hasError('mismatch')).toBe(false);
  });

  it('crear usuario de manera correcta envía nombre, correo y contraseña (sin repetirla)', () => {
    auth.register.mockReturnValue(of({ id: '1', name: gon['name'], email: gon['email'] }));
    const formulario = abrirFormulario();
    formulario.form.setValue({ ...valoresDe(gon), name: ` ${gon['name']} ` });

    formulario.submit();

    expect(auth.register).toHaveBeenCalledWith({
      name: gon['name'],
      email: gon['email'],
      password: gon['password'],
    });
    expect(toast.show).toHaveBeenCalledWith('Cuenta creada correctamente.');
  });

  it('muestra en el DOM el error de correo cuando se intenta enviar un formulario inválido', async () => {
    const fixture = await abrirFixtureDOM();
    fixture.componentInstance.form.controls.email.setValue('no-es-un-correo');
    fixture.detectChanges();

    fixture.componentInstance.submit();
    await fixture.whenStable();
    fixture.detectChanges();

    const error = fixture.nativeElement
      .querySelector('#reg-email')
      ?.closest('.field')
      ?.querySelector('[role="alert"]');
    expect(error?.textContent).toContain('Escribe un correo válido.');
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('deshabilita en el DOM el botón durante el envío del registro', async () => {
    const respuesta = new Subject<AuthUserDto>();
    auth.register.mockReturnValue(respuesta.asObservable());
    const fixture = await abrirFixtureDOM();
    fixture.componentInstance.form.setValue(valoresDe(gon));
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(boton.disabled).toBe(true);

    respuesta.next({
      id: 'reader-1',
      name: gon['name'] ?? '',
      email: gon['email'] ?? '',
      role: 'reader',
    });

    respuesta.complete();
    fixture.detectChanges();
    expect(boton.disabled).toBe(false);
  });
});
