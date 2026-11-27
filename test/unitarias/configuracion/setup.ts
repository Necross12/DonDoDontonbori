import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule } from '@angular/platform-browser/testing';
import { ServerModule, platformServer } from '@angular/platform-server';

// DOM en memoria de platform-server: no hace falta instalar un entorno de navegador.
getTestBed().initTestEnvironment([BrowserTestingModule, ServerModule], platformServer());
