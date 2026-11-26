import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { World } from '@cucumber/cucumber';
import { By, until, type WebDriver, type WebElement } from 'selenium-webdriver';

export const WEB = process.env['E2E_WEB'] ?? 'http://localhost:4200';
export const API = process.env['E2E_API'] ?? 'http://localhost:3000';
export const ESPERA_MS = 10_000;
const EVIDENCIA = join(__dirname, '../../../docs/evidencia');

export interface Mundo extends World {
  driver: WebDriver;
}

/** Espera a que el elemento exista y se vea. */
export async function visible(
  driver: WebDriver,
  selector: By,
  espera = ESPERA_MS,
): Promise<WebElement> {
  const elemento = await driver.wait(until.elementLocated(selector), espera);
  return driver.wait(until.elementIsVisible(elemento), espera);
}

/** Ruta actual sin el dominio, por ejemplo "/login?returnUrl=%2Ffavoritos". */
export async function rutaActual(driver: WebDriver): Promise<string> {
  const url = new URL(await driver.getCurrentUrl());
  return `${url.pathname}${url.search}`;
}

export async function guardarCaptura(driver: WebDriver, nombre: string): Promise<void> {
  const captura = await driver.takeScreenshot();
  mkdirSync(EVIDENCIA, { recursive: true });
  writeFileSync(join(EVIDENCIA, `${nombre}.png`), captura, 'base64');
}
