# Reflexión individual — Carlos Olmedo

Proyecto: DonDoDontonbori · Materia: Pruebas de Software (otoño 2026) · Hito 7

## Rol y responsabilidades

**Rol principal:** planeación de pruebas y responsable del módulo 3 (detalle del cómic y lector).

**Responsabilidades**

- Escribir la estrategia, el plan de pruebas, la plantilla única de casos, la matriz de trazabilidad y los datos de prueba del equipo (KAN-64).
- Probar en todos los niveles el detalle del cómic, el lector y el progreso de lectura (KAN-67): caja negra (KAN-77), unitarias (KAN-78), integración (KAN-87) y E2E (KAN-88).
- Registrar en Jira los defectos encontrados y avisar a los responsables de los tickets relacionados.

## Contribuciones

### En el repositorio

| Métrica                     | Valor                                                                         |
| --------------------------- | ----------------------------------------------------------------------------- |
| Commits                     | 10 (2 del plan de pruebas y 8 de las pruebas del módulo 3)                    |
| Líneas agregadas            | Unas 3 000 (≈ 1 200 en KAN-64 y ≈ 1 850 en KAN-67)                            |
| Archivos nuevos o cambiados | 16 en KAN-64 y 26 en KAN-67                                                   |
| Pull requests               | 2: plan de pruebas (KAN-64) y pruebas del detalle y el lector (KAN-67)        |
| Tickets                     | KAN-64 (finalizado); KAN-67 con sus subtareas KAN-77, KAN-78, KAN-87 y KAN-88 |

### Pruebas del módulo 3

| Nivel       | Resultado                                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| Caja negra  | 17 casos planeados (DET, LEC y PRG), 10 detallados con la plantilla común; técnicas EP, BVA y manejo de errores |
| Unitarias   | 142 pruebas con Jest, datos en CSV y JSON, y dobles de prueba para la API, la sala de tiempo real y los toasts  |
| Integración | 20 pruebas con Supertest y MongoDB en memoria, más 2 bloqueadas hasta que exista el progreso de lectura         |
| E2E         | `lectura.feature` con 5 escenarios en Gherkin y los Page Objects `DetailPage` y `ReaderPage`                    |
| Cobertura   | Los 9 archivos del módulo al 100 % de líneas, con umbral de 80 % por archivo en CI                              |
| Defectos    | 4: dos nuevos (KAN-95 y KAN-96) y evidencia automatizada para dos que ya tenían ticket (KAN-27 y KAN-93)        |

## Retos y cómo los resolví

### 1. Probar las páginas de Angular con Jest

**Reto:** el detalle y el lector usan `templateUrl`, que Jest no carga, y dependen de la ruta, del repositorio de cómics y de Socket.IO.
**Solución:** cargar el HTML real de cada componente, navegar con `RouterTestingHarness` y sustituir solo las dependencias externas. Así las pruebas revisan los enlaces, los mensajes y el ciclo de vida que ve el usuario, y no detalles internos.
**Aprendizaje:** conviene simular lo que está fuera de mi control (la API, el tiempo real) y dejar real todo lo demás.

### 2. Defectos abiertos sin romper el CI

**Reto:** cuatro casos fallaban por defectos que corresponden a otros tickets, y el CI tiene que estar en verde para fusionar.
**Solución:** marcar esas pruebas con `it.failing` (Jest) y `@fail` (playwright-bdd), con la llave de Jira en un comentario. Pasan mientras el defecto siga y avisan cuando se corrige, para dejarlas como regresión. Lo documenté en `test/README.md` y lo comenté en KAN-27 y KAN-93.
**Aprendizaje:** una prueba que demuestra un defecto es mejor evidencia que una nota en el ticket.

### 3. Requerimientos que chocan

**Reto:** RF-04 / RN-07 piden mostrar los capítulos ordenados por número, pero el panel permite reordenarlos a mano y la API guarda ese orden.
**Solución:** probar cada capa con lo que hace hoy (la API conserva el orden guardado), dejar el orden por número como defecto de la interfaz (KAN-93) y pedir a Diseño que decida qué regla manda.
**Aprendizaje:** diseñar los casos antes de automatizar sirvió para encontrar huecos en los requerimientos, no solo en el código.

### 4. Funcionalidades que todavía no existen

**Reto:** el progreso de lectura (KAN-12) y la carga diferida del lector (KAN-11) no estaban terminados.
**Solución:** dejar los casos diseñados y marcados como _Bloqueado_ (`it.todo` en integración), como dice la estrategia, sin contarlos como fallados.
**Aprendizaje:** reportar dos porcentajes (sobre los casos ejecutados y sobre los planeados) da una imagen más honesta del avance.

## Habilidades desarrolladas

**Técnicas**

- Partición de equivalencia y valores límite aplicados a un caso real: capítulos 0, 1, 2, 17, 18, 19 y uno que no es número.
- Jest con TestBed y RouterTestingHarness; mocks de HTTP con `HttpTestingController`.
- Pruebas de integración con Supertest y una base de datos en memoria por suite.
- BDD con Gherkin en español (playwright-bdd) y Page Object Model.
- Cobertura por archivo con umbral en CI.

**Otras**

- Escribir casos de prueba que otra persona pueda ejecutar sin preguntar.
- Registrar defectos con pasos, resultado esperado, resultado obtenido y evidencia.
- Coordinarme con los responsables de otros tickets a través de Jira.

## Qué salió bien

1. La plantilla única y los IDs comunes de KAN-64 permitieron seguir cada prueba hasta su caso y su requerimiento: el nombre de cada `it()` empieza con el ID del caso.
2. Las pruebas encontraron 4 defectos reales del módulo antes de la entrega final.
3. El PR pasó todos los checks de CI, incluidos Jest con el umbral de cobertura y Playwright.
4. Las capturas de E2E confirmaron lo que midió Rogelio en RNF-01: los PDF de cada capítulo (60 MB aprox.) tardan varios segundos en mostrar la primera página.

## Qué mejoraría

1. **Empezar antes la automatización.** Los casos de caja negra vencían el 25 nov y las unitarias el 28 nov; los entregué el 29 nov junto con todo lo demás.
2. **Revisar los criterios de los tickets contra las decisiones del equipo.** KAN-88 pedía Selenium y rutas en inglés (`test/unit/`), pero el equipo ya había elegido Playwright y carpetas en español. Lo resolví siguiendo al equipo y documentándolo, pero habría sido mejor corregir los tickets.
3. **Pedir antes la decisión sobre el orden de los capítulos**, en cuanto la detecté en la planeación.

## Aprendizajes clave

1. Los valores límite son donde aparecen los casos interesantes; los valores del medio casi nunca fallan.
2. Probar el mismo comportamiento en el nivel correcto evita duplicar: la API se prueba con Supertest, la navegación con unitarias y el flujo completo con un E2E corto.
3. Un plan de pruebas compartido ahorra tiempo después: con la matriz ya hecha, cada prueba nueva solo tuvo que conectarse a su caso.

## Autoevaluación

| Aspecto       | Calificación | Por qué                                                                   |
| ------------- | ------------ | ------------------------------------------------------------------------- |
| Pruebas       | A            | Todos los niveles cubiertos, cobertura del módulo al 100 % de líneas      |
| Documentación | A            | Plan del equipo, 10 casos detallados y defectos registrados con evidencia |
| Colaboración  | B+           | Buena coordinación por Jira, pero entregué después de las fechas del plan |
| **General**   | **A-**       |                                                                           |

## Agradecimientos

- Diego Gómez, por el entorno de Jest y Playwright (KAN-63) y por el `.feature` del panel, que sirvió de modelo.
- Rogelio Sosa, por el entorno local con la API y MongoDB en memoria que usan las pruebas de aceptación.
- Diego Orozco, por el repositorio y el tablero de Jira, y Gonzalo Celis, por el lector de capítulos que probé.
