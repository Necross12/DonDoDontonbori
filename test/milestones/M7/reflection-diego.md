# Reflexión individual - Diego Orozco

## 1. Rol y responsabilidades

**Rol principal:** Responsable del módulo de autenticación y usuarios, y de calidad / CI (fullstack de apoyo).

La verdad no tuve un único rol concreto en el proyecto, ya que hice muchas cosas en él. En la parte que corresponde a esta materia, mis responsabilidades fueron:

- Probar el módulo de **autenticación y usuarios** en todos los niveles: unitarias, integración y aceptación (KAN-65).
- Diseñar e implementar las **GitHub Actions** de pruebas (unitarias, integración, aceptación, ESLint y conventional commits) y las pruebas estáticas.
- Mejorar la **calidad del código** con ESLint, pre-commit y las sugerencias de SonarQube.
- Organizar al equipo: armar y mantener el **Jira**, dar seguimiento a lo que faltaba y resolver problemas dentro del grupo.
- Revisar los PRs de pruebas de mis compañeros e integrarlos a `main`.
- Entregable común: reporte final, README de pruebas y presentación (KAN-72).

Fuera de esta materia también hice el diseño y la documentación interna junto con Gonzalo, por lo que en el proyecto completo fui un fullstack developer que dio soporte en varias áreas.

## 2. Contribuciones

### Contribuciones de código

Números tomados de GitHub, solo de mis PRs de esta materia: #16 `test/auth` y #17 `refactor/implementar-calidad`.

- **Commits:** 31 (17 en #16 y 14 en #17)
- **Líneas agregadas:** +20,739 (+19,884 en #16 y +855 en #17)
- **Líneas eliminadas:** -2,197 (-1,560 en #16 y -637 en #17)
- **Archivos modificados:** 152 (100 en #16 y 52 en #17)
- **PRs creados:** 3: #16 y #17 (mergeados) y #10 `refactor/olores-de-codigo` (abierto)
- **PRs revisados:** 4: #9, #14, #15 y #20. Los revisé y los integré a `main`; la retroalimentación la dimos por el grupo de WhatsApp del equipo, no como comentarios en GitHub.

> El número alto de líneas del PR #16 se debe sobre todo a la actualización de `package-lock.json`, la reorganización de las carpetas de `test/` y la documentación, no solo a código de pruebas.

### Features clave que implementé

1. **GitHub Actions del proyecto** (M2): primeros workflows el 15 nov y, después, los de pruebas unitarias, de integración y de aceptación (`jest.yml`, `unit-tests.yml`, `playwright.yml`, `eslint.yml`, `conventional-commits.yml`).
2. **Reorganización de la carpeta `test/`** (M3–M4): una sola estructura en español (`unitarias/`, `integracion/`, `aceptacion/`, `compartido/`) con datos y utilidades compartidas para todo el equipo.
3. **Pruebas del módulo de autenticación y usuarios** (M4 y M6, PR #16): registro, inicio y cierre de sesión, esquemas de validación y roles.
4. **Calidad de código** (M7, PR #17): sugerencias de SonarQube, accesibilidad en formularios (`<label>`, `<dialog>`, `<progress>`), eliminación de código comentado y CSS duplicado, y modelos de usuario que heredan de `BaseUser`.

### Contribuciones a pruebas

- **Pruebas unitarias:** 24 (registro, esquemas de autenticación y modelos de usuario; parametrizadas con `it.each` y datos desde CSV/JSON).
- **Pruebas de integración:** 42 con Supertest: 26 de `/auth` (login válido e inválido, registro, rol de administrador rechazado, sesión) y 16 de creación de cómics y capítulos.
- **Pruebas de aceptación:** 3 con Playwright y el Page Object `LoginPage` (AUTH-11: el lector entra y sale; portada).
- **Casos de caja negra:** casos AUTH en forma corta en `test/milestones/M3/casos/m1-autenticacion.md` (EP y BVA).
- **CI y pruebas estáticas:** 5 workflows de GitHub Actions, ESLint y pre-commit.

## 3. Retos enfrentados

### Reto 1: Coordinar un equipo grande

**Problema:** Al ser un grupo grande con una app en desarrollo y cada quien con su propia forma de hacer las cosas, nos costó sincronizarnos. No fue por falta de voluntad ni por algún percance en particular. También hubo cambios de herramientas a mitad del camino: empezamos con las pruebas de Angular y con Selenium planeado, y terminamos con Jest y Playwright.

**Solución:** Tomé acciones más "de gestión": armé el Jira, llevé nota de lo que faltaba y apoyé en distintas cosas. Reorganicé elementos para que todo fuera más coherente y dialogué para llegar a acuerdos, tanto con el equipo como con el profesor (por ejemplo, usar Playwright o qué hacer con las pruebas de Angular que Gonzalo y yo teníamos en desarrollo).

**Aprendizaje:** Aprendí a moverme en grupos grandes y en terrenos fuera de mi zona de confort. No fue imposible, pero sí cansado, por los diversos cambios que tuve que hacer para trabajar y adaptarme mejor a mi equipo.

### Reto 2: Git, GitHub Actions y las herramientas de equipo

**Problema:** Mi formación en Git no era muy sólida. Las GitHub Actions, crear el repositorio, definir reglas, los PRs y los commits correctos los fui descubriendo sobre la marcha, a la par de la configuración de Render y Jira. Hubo momentos en que las pruebas fallaban en CI porque las configuré mal o porque no subí el `package-lock.json`.

**Solución:** Fui corrigiendo los workflows (por ejemplo, "ajustar los workflows de GitHub Actions para que no fallen en el PR"), subí el lockfile y adopté conventional commits con su propio workflow de validación.

**Aprendizaje:** En comparación con mi proyecto pasado, siento que evolucioné mucho en las herramientas de trabajo en equipo. Estos aprendizajes fueron muy valiosos, tanto para mí como para mi equipo y para quien lo revise.

## 4. Habilidades desarrolladas

### Técnicas

- **GitHub Actions / CI:** nulo → intermedio
- **Git (ramas, PRs, conventional commits):** básico → intermedio
- **Jest con TypeScript:** básico → intermedio
- **Supertest (pruebas de integración de API):** nulo → intermedio
- **Playwright (aceptación con Page Objects):** nulo → básico
- **ESLint, pre-commit y SonarQube:** básico → intermedio
- **Jira (planeación y seguimiento):** básico → intermedio

Empezamos con los tests de Angular, pero por la falta de conocimiento del equipo cambiamos a Jest y Playwright. Playwright era más fácil de usar que Selenium y daba menos problemas, lo que nos dio mejor control de esta parte. Como el proyecto se hizo en TypeScript, tuvimos que aprender a usar estas herramientas en ese lenguaje para que todo fuera consistente.

### Blandas

- **Revisión de código:** aprendí a revisar de forma más óptima el código de mis compañeros. Aunque no usamos GitHub de forma exhaustiva para esto, usamos mucho el chat del equipo para mencionar cambios y cosas por mejorar.
- **Organización y manejo del tiempo:** planear tareas en Jira y dar seguimiento a varios equipos a la vez.
- **Colaboración y comunicación:** llegar a acuerdos y pasar feedback de un equipo a otro.

## 5. Qué salió bien

1. **Calidad del código:** cómo evolucionó y mejoró gracias a SonarQube, y haber implementado pre-commit y ESLint desde un inicio. El semestre pasado apenas teníamos estándares y eran poco entendibles.
2. **CI funcionando:** las GitHub Actions corren las pruebas unitarias, de integración y de aceptación en cada PR.
3. **Las pruebas como herramienta de revisión:** ayudaron mucho a evaluar el código de los demás y a detectar problemas de forma más eficaz y rápida.
4. **Una estructura común de pruebas:** reorganizar `test/` en una sola estructura con datos compartidos hizo que todos trabajáramos igual.

No sé si esté bien decirlo, pero me siento muy orgulloso de este proyecto, aunque varias cosas tuvieron que quedar fuera del alcance por distintos motivos.

## 6. Qué se pudo mejorar

1. **Documentación:** en su mayoría, el equipo la realizó de forma rápida, sin cumplir del todo su función de simplificar el proceso, y esto se presentó tanto en el código como en las pruebas. Esto nos llevó a tener que retrabajar esta parte para mejorarla y, aun así, siento que quedó mucho mejor que mis otros trabajos, pero todavía me falta.
2. **Completar el módulo al 100 %:** quedaron pendientes los casos de caja negra detallados con la plantilla y la tabla de decisión (KAN-73), y el `.feature` de autenticación con 3 escenarios (KAN-84).
3. **Comunicación de ideas:** al ser de quienes diseñan y planifican las tareas, suelo sobreestimar las habilidades de los demás y no siempre comunico bien las cosas. No fue un problema grave porque el equipo fue paciente y comunicaba sus dudas, pero debo mejorarlo.
4. **Ser más consciente de los tiempos:** estimar mejor cuánto toma cada tarea, tanto mía como del equipo.

## 7. Conclusiones clave (Key Takeaways)

1. **Las pruebas sirven para revisar, no solo para validar:** con ellas detectamos errores en el código de los demás más rápido que leyéndolo.
2. **La organización es parte del trabajo técnico:** en un proyecto tan grande y caótico como este (con 4 equipos a los que daba seguimiento), ordenar a los equipos evitó que nos estorbáramos.
3. **El feedback se aprende a absorber y a transmitir:** aprendí a implementar lo que me decían mis compañeros y a pasar el feedback de un equipo a otro.
4. **Automatizar desde el inicio vale la pena:** ESLint, pre-commit y las GitHub Actions nos ahorraron errores que antes llegaban hasta `main`.

Me gustaría decir que soy perfecto, lo cual sería mentira, pero este proyecto fue difícil, único y muy divertido a la vez.

## 8. Autoevaluación de calificación

- **Funcionalidad: 10.** Hice las pruebas que me correspondían, como me correspondían y en el momento en que me correspondían, y además refactoricé código e implementé herramientas de calidad.
- **Pruebas: 10.** Cubrí mi módulo con pruebas unitarias, de integración y de aceptación, apoyé con pruebas de integración de cómics y capítulos, y monté la CI que corre las pruebas de todo el equipo.
- **Colaboración: 10.** Organicé el Jira, revisé e integré los PRs de mis compañeros, resolví dudas y fui un punto de apoyo para el equipo.
- **Documentación: 10.** Fue mi parte más débil, porque me tardé mucho en hacerla. Aun así, al meterle tiempo y dedicación terminó en el nivel en que debería estar.

**General: 10**

Aunque no fui la persona cuyas aportaciones se ven más directamente en el código, me esforcé al máximo junto a los demás para lograr la mejor aplicación posible. Tomé medidas que no me correspondían para mejorar la organización, refactoricé código, implementé herramientas y resolví dudas. Además, creé la presentación de Canva, aporté notas y datos al grupo y gestioné los accesos para que todos tuvieran acceso a la app y a los documentos internos.

## 9. Agradecimientos

La verdad no se me ocurre nada mejor que decir a mis compañeros de pruebas más que gracias. Se hace un buen trabajo cuando no se tiene nada que reclamar, y este es uno de esos casos: todos apoyaron a su manera, encontraron errores que yo no hubiera visto, señalaron errores en el código y trataron de hacer sus tareas en sus tiempos y de la mejor manera posible.

Gracias a cómo trabajamos, pudimos enfocarnos en varios puntos del desarrollo, y la comunicación abierta permitió todo tipo de creatividad. Aunque la planeación se movió (tanto requerimientos como herramientas), nunca sentí que nadie se lo tomara personal; todos entendían y ponían la mejor cara. Dieron herramientas, consejo, tiempo y actitud, y eso es más de lo que puedo decir de cualquier otro equipo. Siento que este proyecto es más que la suma de sus partes: la disposición, la actitud y la amistad fueron únicas.

Gracias también al profesor por su guía y por la flexibilidad para ajustar las herramientas del proyecto.

¡Viva nosotros, somos un equipo, y hay que ir por otra hamburguesa!
