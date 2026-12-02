# Reflexión individual — Diego Gómez

Proyecto: DonDoDontonbori · Materia: Pruebas de Software (otoño 2026) · Hito 7

## Rol y responsabilidades

**Rol principal:** entorno de pruebas del equipo y responsable del módulo 4 (panel de cómics y tags).

**Responsabilidades**

- Montar el entorno de Jest, Supertest y Playwright en `test/` y en CI, del que dependían las pruebas de todos (KAN-63).
- Probar en todos los niveles el panel de cómics y tags (KAN-68): caja negra (KAN-79), unitarias (KAN-80), integración (KAN-89) y aceptación (KAN-90).
- Cubrir RF-10 (crear y editar cómics), RF-11 (portadas), RF-12 (estado de publicación), RF-13 (retiro de contenido) y RF-14 (tags).
- Registrar los defectos y las dudas de requerimientos que salieran de las pruebas.

## Contribuciones

### En el repositorio

| Métrica                     | Valor                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Commits                     | 16 (5 del entorno de pruebas y 11 de las pruebas del panel)                           |
| Líneas agregadas            | Unas 2 440 (≈ 80 en KAN-63 y ≈ 2 350 en el panel)                                     |
| Archivos nuevos o cambiados | 9 en KAN-63 y 29 en el panel                                                          |
| Pull requests               | 2: #18 entorno de pruebas (KAN-63) y #19 pruebas del panel (KAN-68), ambos fusionados |
| Tickets                     | KAN-63; KAN-68 con sus subtareas KAN-79, KAN-80, KAN-89 y KAN-90                      |

### Entorno de pruebas (KAN-63)

- Jest con cobertura y umbral en el workflow de CI, y la ruta correcta del artefacto de Playwright.
- Umbral de 80 % de cobertura por archivo para los archivos del panel en `jest.config.js`.
- Page Object `LoginPage`, que reutilizan las pruebas de aceptación de autenticación y del panel.
- Documentación en `test/README.md` de cómo correr cada nivel de pruebas y el CI.

### Pruebas del módulo 4

| Nivel       | Resultado                                                                                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caja negra  | 30 casos planeados (PAN, EST, UP, RET y TAG) y 7 detallados con la plantilla común (PAN-02, 03, 04, 07, 09, EST-01 y EST-02); técnicas EP, BVA, DT y ST                          |
| Diagrama    | Diagrama de transición de estados del cómic (ongoing / paused / completed) para EST-01 y EST-02                                                                                  |
| Unitarias   | 107 pruebas en 4 suites: validadores, esquemas, `TagServices` y el componente del formulario; `it.each` con 4 archivos CSV                                                       |
| Integración | 64 pruebas en 3 suites con Supertest y MongoDB en memoria: valores límite al crear, edición con dueño y rol, y tags; datos en 2 archivos CSV                                     |
| Aceptación  | `panel.feature` con 4 escenarios en Gherkin (crear, formulario inválido, cambiar estado y eliminar con confirmación) ejecutados con playwright-bdd                               |
| Cobertura   | Umbral de 80 % por archivo en CI para los archivos del panel                                                                                                                     |
| Defectos    | 5 observaciones: portada por defecto rota, límites de portada distintos, RN-06 sin documentar, dibujantes obligatorios solo en el formulario y mensaje genérico de tag duplicado |

## Retos y cómo los resolví

### 1. El entorno bloqueaba a todo el equipo

**Reto:** KAN-63 vencía el 22 nov y nadie podía automatizar sus pruebas en CI hasta tenerlo. Además, las herramientas cambiaron a mitad del camino: empezamos con las pruebas de Angular y Selenium planeado, y terminamos con Jest y Playwright.
**Solución:** dejar primero lo mínimo para que cada quien pudiera trabajar (Jest con cobertura, Playwright en CI y el `LoginPage` compartido) y documentar en `test/README.md` cómo correr cada nivel.
**Aprendizaje:** el entorno de pruebas es una dependencia de todo el equipo, así que debe ser lo primero que se entregue, no lo último.

### 2. Que la app de integración se pareciera a la real

**Reto:** la app que usan las pruebas de integración no tenía montada la ruta `/tags` ni el límite de 1 MB del cuerpo JSON, así que los valores límite de la portada no se comportaban como en el backend.
**Solución:** montar `/tags` y el mismo límite de 1 MB que `backend/src/app.ts`, y cargar los tags en el entorno local de pruebas.
**Aprendizaje:** una prueba de integración solo vale si el entorno reproduce la configuración real; si no, prueba otra cosa.

### 3. Requerimientos que no estaban escritos

**Reto:** RF-12 dice que las transiciones de estado siguen RN-06, pero esa regla no está documentada en el repositorio, y el backend permite cualquier transición, incluso reabrir un cómic `completed`.
**Solución:** dibujar el diagrama de transición de estados con lo que se esperaba, detallar EST-01 y EST-02 a partir de él y registrar la diferencia como observación para que Diseño confirme la regla.
**Aprendizaje:** las técnicas de caja negra, como el diagrama de estados, sacan a la luz huecos en los requerimientos antes de escribir una sola prueba.

### 4. Escenarios Gherkin que se ejecutan de verdad

**Reto:** el `.feature` del panel tenía que ser ejecutable, no solo documentación, y las pruebas de aceptación chocaban entre sí cuando CI reintentaba un escenario.
**Solución:** ejecutar los `.feature` con playwright-bdd, escribir los step definitions sobre los Page Objects (`ComicFormPage`, `ComicListPage`) y agregar la hora al final de los títulos para que un reintento no choque con el intento anterior.
**Aprendizaje:** BDD sirve como puente entre el requerimiento y la prueba: el mismo escenario lo lee el cliente y lo ejecuta CI.

## Habilidades desarrolladas

**Técnicas**

- Configurar Jest, Supertest y Playwright en un proyecto Angular + Express con TypeScript, y correrlos en GitHub Actions.
- Pruebas data-driven con `it.each` y archivos CSV para valores límite.
- Pruebas de integración con Supertest y una base de datos en memoria que se limpia después de cada prueba.
- BDD con Gherkin en español (playwright-bdd), step definitions y Page Object Model.
- Diagramas de transición de estados y tablas de decisión para diseñar casos.
- Umbrales de cobertura por archivo en CI.

**Otras**

- Entender que mi trabajo bloqueaba el de otros y priorizar en consecuencia.
- Documentar para que otra persona pueda correr las pruebas sin preguntar.
- Registrar dudas de requerimientos en lugar de suponer la respuesta.

## Qué salió bien

1. Los valores límite del CSV (título de 2/3/80/81 caracteres, portada en 5 MB ± 1 byte) se prueban igual en la unitaria y en la integración, así que se ve en qué capa se aplica cada límite.
2. Las pruebas encontraron 5 defectos u observaciones reales del panel, entre ellos la portada por defecto rota y los límites de portada que no coinciden entre el formulario y la API.
3. Las 171 pruebas unitarias y de integración del panel pasan, y el PR #19 pasó los checks de CI.
4. El `.feature` del panel sirvió de modelo a otros módulos para sus pruebas de aceptación.

## Qué mejoraría

1. **Entregar el entorno a tiempo.** KAN-63 vencía el 22 nov y bloqueaba a todos; lo entregué el 28 nov, junto con las pruebas del panel.
2. **Repartir mejor el trabajo en el tiempo.** Casi todos mis commits son del mismo día; avanzar por partes habría permitido revisiones más tranquilas.
3. **Cubrir más casos planeados.** De 30 casos planeados detallé 7; quedaron pendientes los de subida de capítulos (UP), retiro (RET) y tags (TAG), en parte porque esas funcionalidades no estaban terminadas.

## Aprendizajes clave

1. La infraestructura de pruebas es trabajo de todo el equipo: si no está a tiempo, nadie puede automatizar.
2. Los valores límite están donde aparecen los defectos: los del panel salieron en 5 MB ± 1 byte y en 80/81 caracteres, no en valores del medio.
3. Diseñar los casos con técnicas formales (EP, BVA, DT, ST) antes de programar encuentra problemas en los requerimientos, no solo en el código.

## Autoevaluación

| Aspecto       | Calificación | Por qué                                                                                   |
| ------------- | ------------ | ----------------------------------------------------------------------------------------- |
| Pruebas       | A            | Los cuatro niveles cubiertos en el panel, 171 pruebas automatizadas y 4 escenarios E2E    |
| Documentación | A-           | Casos detallados, diagrama de estados y README del entorno; faltaron casos por detallar   |
| Colaboración  | B            | El entorno y el `LoginPage` los usó todo el equipo, pero el entorno llegó tarde y bloqueó |
| **General**   | **A-**       |                                                                                           |

## Agradecimientos

- Carlos Olmedo, por la estrategia, la plantilla y la matriz de trazabilidad, que dieron un ID a cada caso desde el inicio.
- Diego Orozco, por el Jira, los workflows de CI y la reorganización de `test/` que usé como base.
- Rogelio Sosa, por el entorno local con la API y MongoDB en memoria que usan las pruebas de aceptación.
- Gonzalo Celis, por su apoyo en el desarrollo de la app que probamos.
