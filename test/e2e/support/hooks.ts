import { After, Before, setDefaultTimeout, Status } from '@cucumber/cucumber';
import { Builder } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import { guardarCaptura, type Mundo } from './mundo';

// La primera vez Selenium descarga Chrome, y eso puede tardar.
setDefaultTimeout(60_000);

Before({ timeout: 300_000 }, async function (this: Mundo) {
  const opciones = new chrome.Options();
  opciones.addArguments('--headless=new', '--window-size=1280,800');
  this.driver = await new Builder().forBrowser('chrome').setChromeOptions(opciones).build();
});

// Si un escenario falla, queda la captura de dónde se quedó, por ejemplo FAV-01-fallo.png.
After(async function (this: Mundo, { pickle, result }) {
  if (!this.driver) return;
  if (result?.status !== Status.PASSED) {
    await guardarCaptura(this.driver, `${pickle.name.split(':')[0]}-fallo`);
  }
  await this.driver.quit();
});
