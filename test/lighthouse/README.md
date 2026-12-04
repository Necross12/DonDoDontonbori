# Lighthouse

Guía de ejecución y evidencia Lighthouse de la Entrega 5. Esta carpeta forma parte del repositorio; no mover sus resultados a `docs`, que no se sube.

## Evidencia actual

```text
test/lighthouse/
├── README.md
├── resultador/
│   ├── antes/       # comic.json, catalogo.json, tag.json
│   └── despues/     # comic.json, catalogo.json, tag.json
└── capturas/
    ├── antes/       # comic.png, catalogo.png, tag.png
    └── despues/     # comic.png, catalogo.png, tag.png
```

Los seis JSON disponibles son reportes de **Navigation** en móvil, Lighthouse 13.5.0 y Chrome 158. Cada archivo contiene una sola corrida e incluye las categorías Performance, Accessibility, Best practices y SEO. No hay HTML guardado ni reportes timespan en la estructura actual.

| Vista          | Producción (Render)                                                             | Local (SSR)                                                      |
| -------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Lector         | `https://dondodontonbori.onrender.com/comics/scott-pilgrim-vs-the-world/leer/3` | `http://localhost:4200/comics/scott-pilgrim-vs-the-world/leer/3` |
| Catálogo       | `https://dondodontonbori.onrender.com/catalogo`                                 | `http://localhost:4200/catalogo`                                 |
| Tags del panel | `https://dondodontonbori.onrender.com/panel/tags`                               | `http://localhost:4200/panel/tags`                               |

En los archivos que existen, `resultador/antes/*.json` corresponde a **Render** y `resultador/despues/*.json` a **localhost:4200**. Por tanto, antes/después también cambia de entorno: aún no es una comparación controlada. Faltan los reportes de antes-local y después-Render. No sobrescribas los actuales al completar esos casos; distingue entorno y fase en el nombre del archivo.

Los JSON contienen LCP y CLS, pero no la auditoría INP. TBT sí aparece, pero es una métrica de laboratorio y **no** un Core Web Vital ni sustituto de INP. Para comparar INP se requiere otra medición de interacción, por ejemplo un informe timespan, que no está en la evidencia actual.

## Preparar el entorno local

Usa PowerShell y dos terminales. La primera instalación de dependencias se hace una vez (o cuando cambien los manifiestos).

**Terminal 1: backend**

```powershell
npm ci
npx tsx backend/src/app.ts
```

Deja el proceso ejecutándose mientras mides.

**Terminal 2: build y servidor SSR de producción**

```powershell
$env:NODE_ENV = "production"
npm run build
$env:PORT = "4200"
npm run serve:ssr:DonDoDontonbori
```

Deja también este proceso ejecutándose. Confirma que las páginas cargan desde `http://localhost:4200`. No uses `ng serve` (`npm start`): no representa el build SSR de producción solicitado.

## Ejecutar y guardar una medición

1. En Chrome, abre la URL correspondiente y confirma que la aplicación está cargada con la misma cuenta administradora en ambos entornos. Inicia sesión por separado en Render y localhost si es necesario.
2. No borres el almacenamiento del sitio durante la auditoría. En DevTools → Lighthouse, desmarca **Clear storage** para conservar la sesión y medir el panel autenticado.
3. Selecciona **Mobile** y el modo **Navigation**. Incluye las cuatro categorías **Performance**, **Accessibility**, **Best practices** y **SEO** para que el resultado coincida con los JSON existentes.
4. Ejecuta el análisis y guarda el JSON en `test/lighthouse/resultador/` dentro de la fase correspondiente. Conserva los archivos actuales y agrega el entorno al nombre de los nuevos reportes para no confundir Render con local.
5. Guarda una captura de la misma página en `test/lighthouse/capturas/`, con un nombre que identifique fase, entorno y vista cuando sea necesario.
6. Registra el entorno, URL, fecha, commit, versión de Chrome, versión de Lighthouse y si Render estaba frío o ya caliente. Si el primer acceso despierta Render, espera a que cargue antes de medir; no mezcles una corrida en frío con corridas calientes sin indicarlo.

El README principal resume las puntuaciones y las métricas de los seis JSON actuales. Si se hacen varias corridas para resumir con una mediana, conserva cada JSON individual y documenta explícitamente ese método; los datos actuales no son medianas.

## Interpretación y límites

- Metas declaradas: **Performance ≥ 80** y **Accessibility ≥ 90**. En los seis JSON actuales, Accessibility cumple; Performance no cumple.
- Si una medición local resulta peor que Render, considéralo posible ruido por saturación de la máquina local. Con una corrida y entornos distintos no puede afirmarse que sea una regresión del código.
- Para atribuir una diferencia a los cambios, compara la misma ruta, entorno, build, categorías y sesión. La evidencia actual no incluye las cuatro combinaciones fase/entorno; no presentes sus pares actuales como un antes/después controlado.
- LCP y CLS se informan desde los reportes actuales. INP no está disponible en ellos; no rellenes ese dato con TBT.

## Qué cambió respecto a la guía anterior

La guía previa describía artefactos que no existen en esta carpeta (`bundle/`, reportes HTML y subcarpetas `local/`/`render/`), otras vistas (búsqueda por Género y gestor de capítulos), reportes en `docs/lighthouse/` y un servidor local en el puerto 4000. También indicaba `npm run api:auth` y presentaba resultados como mediana de tres corridas. La evidencia y el proceso actuales usan tres rutas distintas, JSON/capturas en `test/lighthouse/`, backend iniciado con `npx tsx backend/src/app.ts` y SSR en el puerto 4200. Los JSON disponibles son corridas individuales, no medianas.
