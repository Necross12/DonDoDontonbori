# Resultados de las pruebas de rendimiento (KAN-71)

Ejecutado por: Rogelio Sosa. Fecha: 2026-11-26.

## Resumen

| Requerimiento | Meta                                  | Medido                                             | ¿Se cumple?  |
| ------------- | ------------------------------------- | -------------------------------------------------- | ------------ |
| RNF-01        | Primera página del capítulo en ≤1.5 s | En 5 de 5 corridas no era visible a los 1.5 s      | No           |
| RNF-02        | Aviso de capítulo en menos de 500 ms  | P95 5.8 ms, máximo 11.7 ms (1 seguidor, sin carga) | Sí, en local |
| RNF-05        | 500 usuarios con P95 de la API ≤2 s   | P95 7.0 s con 86.23 % de errores                   | No           |

Todo se midió **en una sola computadora local**, no en Render. Los números no representan producción.

## Entorno de pruebas

- Aplicación: DonDoDontonbori, código de la API del commit `4ef1ff4` (`feat/KAN-15-notificaciones`).
- Máquina: Apple M2, 8 núcleos, 8 GB, macOS 27.0. La API y JMeter corren en la misma máquina.
- Node 24.19.0, JMeter 5.6.3.
- Base de datos: MongoDB en memoria con 3 usuarios y 103 cómics (3 de prueba y 100 copias).
- Cambios solo en el entorno de pruebas (`test/compartido/entorno-local.ts`):
  - El limitador de login (20 intentos cada 15 min por IP) está desactivado.
  - La subida a S3 se sustituye (solo se usa al medir RNF-02).

## Endpoints medidos

- `GET /comics`, `GET /comics/:id` y `POST /auth/login`.
- Lector: no tiene un endpoint propio. Toma los datos del capítulo de `GET /comics/:id` y muestra el PDF o las
  imágenes desde su dirección. La espera de la primera página se mide en RNF-01.

## Prueba de carga

Plan `load-test.jmx`: subida en 30 s, duración de 5 min y pausa de 2 a 5 s antes de cada petición.
Este plan no tiene tiempo límite por petición. El promedio y el P95 incluyen las peticiones fallidas.

### 100 usuarios (3 462 peticiones)

| Endpoint           | Promedio (ms) | P95 (ms)   | Peticiones/s | Error      |
| ------------------ | ------------- | ---------- | ------------ | ---------- |
| `GET /comics`      | 5 178         | 21 192     | 3.9          | 1.36 %     |
| `GET /comics/:id`  | 3 600         | 18 361     | 3.9          | 2.34 %     |
| `POST /auth/login` | 5 545         | 16 542     | 3.8          | 1.50 %     |
| **Total**          | **4 772**     | **19 131** | **11.4**     | **1.73 %** |

Uso de CPU de la API: 94 % de un núcleo en promedio (máximo 112 %). Memoria máxima: 254 MB.

### 500 usuarios (26 633 peticiones)

| Endpoint           | Promedio (ms) | P95 (ms)  | Peticiones/s | Error       |
| ------------------ | ------------- | --------- | ------------ | ----------- |
| `GET /comics`      | 1 935         | 12 785    | 29.3         | 85.65 %     |
| `GET /comics/:id`  | 1 602         | 2 968     | 29.0         | 86.06 %     |
| `POST /auth/login` | 2 061         | 11 443    | 28.6         | 87.01 %     |
| **Total**          | **1 865**     | **7 041** | **86.1**     | **86.23 %** |

Los promedios bajan respecto a 100 usuarios porque la mayoría de las peticiones fallan pronto. Contando solo las
exitosas, el promedio es 13 400 ms y el P95 58 707 ms. Las peticiones por segundo también incluyen las fallidas.

CPU de la API: 97 % en promedio. Memoria máxima: 314 MB.

## Prueba de estrés

Plan `stress-test.jmx`: 50 usuarios más cada 60 s hasta 500, con límite de 10 s por petición.

| Endpoint           | Promedio (ms) | P95 (ms)   | Peticiones/s | Error       |
| ------------------ | ------------- | ---------- | ------------ | ----------- |
| `GET /comics`      | 1 296         | 10 001     | 18.7         | 90.33 %     |
| `GET /comics/:id`  | 1 308         | 10 001     | 18.5         | 90.30 %     |
| `POST /auth/login` | 1 389         | 10 001     | 18.4         | 90.61 %     |
| **Total**          | **1 330**     | **10 001** | **55.3**     | **90.41 %** |

Por escalón (sin contar los 10 s de subida de cada uno):

| Usuarios | Promedio (ms) | P95 (ms) | Peticiones/s | Error   |
| -------- | ------------- | -------- | ------------ | ------- |
| 50       | 1 203         | 3 494    | 10.6         | 0.00 %  |
| 100      | 4 474         | 10 002   | 13.0         | 23.30 % |
| 150      | 3 126         | 10 002   | 21.7         | 62.62 % |
| 200      | 2 596         | 10 001   | 33.7         | 90.16 % |
| 250      | 2 074         | 10 001   | 43.5         | 91.92 % |
| 300      | 1 118         | 10 001   | 66.1         | 91.80 % |
| 350      | 1 285         | 10 001   | 73.9         | 97.21 % |
| 400      | 1 021         | 10 001   | 87.9         | 97.82 % |
| 450      | 1 069         | 10 002   | 97.2         | 98.87 % |
| 500      | 562           | 10 001   | 114.1        | 95.76 % |

**Punto de quiebre: 100 usuarios.** La primera ventana de 10 s con más del 5 % de error (6.9 %) fue a los 60 s,
al empezar el segundo escalón. Con 50 usuarios no hubo errores, pero el P95 (3.5 s) ya superaba los 2 s.

CPU de la API: 97 % en promedio. Memoria máxima: 261 MB.

## Prueba de picos

Plan `spike-test.jmx`: base de 50 usuarios durante 5 min; a los 120 s entran 250 más durante 60 s.
Límite de 10 s por petición.

| Endpoint           | Promedio (ms) | P95 (ms)   | Peticiones/s | Error       |
| ------------------ | ------------- | ---------- | ------------ | ----------- |
| `GET /comics`      | 1 189         | 6 716      | 7.1          | 48.05 %     |
| `GET /comics/:id`  | 619           | 2 253      | 6.8          | 45.33 %     |
| `POST /auth/login` | 2 140         | 10 002     | 6.5          | 55.67 %     |
| **Total**          | **1 301**     | **10 001** | **20.1**     | **49.56 %** |

| Fase                          | Promedio (ms) | P95 (ms) | Error   |
| ----------------------------- | ------------- | -------- | ------- |
| Antes (0 a 120 s)             | 1 283         | 3 830    | 0.08 %  |
| Durante el pico (120 a 180 s) | 1 289         | 10 002   | 83.60 % |
| Primeros 30 s después         | 1 570         | 4 691    | 0.36 %  |
| Resto (210 s al final)        | 1 288         | 3 548    | 0.11 %  |

La API no se cayó y se recuperó al volver a 50 usuarios, pero durante el pico fallaron la mayoría de las
peticiones. CPU de la API: 89 % en promedio. Memoria máxima: 377 MB.

## RNF-01: primera página del capítulo

Detalle en [PERF-01.txt](../../evidencia/PERF-01.txt). Se midió con capturas de pantalla en un solo navegador
(Chrome 156), con el PDF ya en caché y sin red. El archivo pesa 32.1 MB y tiene 44 páginas. La página se veía a
los 4.5 s en solo 2 de las 5 corridas.

## RNF-02: aviso de capítulo nuevo

Detalle en [PERF-02.txt](../../evidencia/PERF-02.txt). 20 publicaciones con un seguidor conectado. No incluye la
subida real a S3, la red ni la carga de otros usuarios, así que no asegura la meta en producción.

## Problemas encontrados

### 1. El login satura la API

- **Severidad:** alta.
- **Impacto:** no se cumple RNF-05; hay errores desde 100 usuarios, en los tres endpoints.
- **Causa:** la contraseña se verifica con `bcryptjs` (JavaScript puro) con costo 12, en el hilo principal de la
  API. Una verificación tarda 251 ms en esta máquina: unos 4 logins por segundo como máximo. Los planes piden
  mucho más (con 100 usuarios, unos 9.5 por segundo).
- **Evidencia:** en las corridas se lograron entre 3.4 y 3.8 logins por segundo. Una variante del plan de carga
  sin la petición de login (90 s, subida de 30 s; no incluida en el repositorio) dio:

| Usuarios | Login | P95 (ms) | Error   |
| -------- | ----- | -------- | ------- |
| 100      | no    | 21       | 0.00 %  |
| 500      | no    | 15       | 0.00 %  |
| 500      | sí    | —        | 76.92 % |

JMeter usó en promedio entre 1 y 3 % de CPU, así que no fue el límite.

### 2. Las conexiones se cortan en lugar de esperar

- **Severidad:** media.
- **Impacto:** todos los errores son de conexión (`Connection reset`, `Broken pipe`, o `Read timed out` al pasar los
  10 s). La API no devolvió ningún código HTTP de error.
- **Causa:** **no determinada.** Aparece cuando el login satura la API. No se explica por las conexiones
  reutilizadas (sin ellas hubo 82.33 % de error), y el contador de desbordes de la cola de conexiones de macOS
  marcó 0.

### 3. La primera página del lector tarda

- **Severidad:** media.
- **Impacto:** no se cumple RNF-01 ni siquiera sin red.
- **Causa probable, sin comprobar:** el visor procesa PDF grandes sin linealizar. Los 26 PDF de `public/comics`
  pesan de 18.0 a 68.5 MB (mediana 51.7 MB) y ninguno está linealizado. Descargar el archivo de prueba del
  servidor local tardó 0.04 s.
- **Cálculo, no medido:** a 10 Mbit/s, descargar esos 32.1 MB tomaría unos 26 s.

## Recomendaciones

Ninguna se ha probado todavía.

**Prioridad alta**

1. Sacar la verificación de contraseñas del hilo principal (`bcrypt` nativo o _worker threads_) y repetir la
   prueba de carga. Bajar el costo también aceleraría, pero debilita la seguridad.
2. Repartir la carga en varios procesos o instancias. Con Socket.IO se necesitan además sesiones fijas y un
   adaptador compartido.

**Prioridad media**

3. Reducir y linealizar los PDF, o publicar los capítulos como imágenes y cargar primero las primeras páginas.
4. Repetir las pruebas en Render (KAN-29) con una base de datos de pruebas, para saber si los cortes de conexión
   también ocurren ahí.

**Prioridad baja**

5. Poner en el plan de carga el mismo límite de 10 s por petición que tienen estrés y picos.

## Casos de prueba

| Caso    | Qué prueba                       | Resultado              | Evidencia                                             |
| ------- | -------------------------------- | ---------------------- | ----------------------------------------------------- |
| PERF-01 | RNF-01, primera página           | Falla                  | [PERF-01](../../evidencia/PERF-01.txt)                |
| PERF-02 | RNF-02, aviso de capítulo        | Pasa (en local)        | [PERF-02](../../evidencia/PERF-02.txt)                |
| PERF-03 | Carga con 500 usuarios           | Falla                  | [Reporte](../../rendimiento/evidencia/carga-500.html) |
| PERF-04 | Estrés hasta más de 5 % de error | Pasa (quiebre: 100)    | [Reporte](../../rendimiento/evidencia/estres.html)    |
| PERF-05 | Pico y recuperación              | Pasa con observaciones | [Reporte](../../rendimiento/evidencia/picos.html)     |

## Reportes y cómo repetir las pruebas

Reportes HTML en `test/rendimiento/evidencia/` (se abren en el navegador desde una copia del repositorio):
[carga con 100 usuarios](../../rendimiento/evidencia/carga-100.html),
[carga con 500](../../rendimiento/evidencia/carga-500.html),
[estrés](../../rendimiento/evidencia/estres.html) y
[picos](../../rendimiento/evidencia/picos.html).
Cada uno tiene las tablas del reporte HTML de JMeter (estadísticas, errores y APDEX) como página fija, sin gráficas.
Se generaron con `jmeter -g` y `-Jjmeter.reportgenerator.statistic_window=100000`; sin esa opción, JMeter calcula
los percentiles solo con las últimas 20 000 muestras.

```bash
npx tsx test/compartido/entorno-local.ts
```

En otra terminal:

```bash
jmeter -n -t test/rendimiento/load-test.jmx -l test/docs/jmeter/carga.jtl -e -o test/docs/jmeter/carga
jmeter -n -t test/rendimiento/load-test.jmx -Jusers=500 -l test/docs/jmeter/carga500.jtl -e -o test/docs/jmeter/carga500
jmeter -n -t test/rendimiento/stress-test.jmx -l test/docs/jmeter/estres.jtl -e -o test/docs/jmeter/estres
jmeter -n -t test/rendimiento/spike-test.jmx -l test/docs/jmeter/picos.jtl -e -o test/docs/jmeter/picos
npx tsx test/rendimiento/aviso-capitulo.ts
```
