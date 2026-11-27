# Estrategia de pruebas — DonDoDontonbori

|            |                                                        |
| ---------- | ------------------------------------------------------ |
| Versión    | 1.0 (24 nov 2026)                                      |
| Ticket     | KAN-64 · épica KAN-23 Pruebas de Software              |
| Autor      | Carlos Olmedo                                          |
| Revisores  | Diego Orozco, Gonzalo Celis, Diego Gómez, Rogelio Sosa |
| Referencia | `team-project/milestones/milestone-3-black-box.md` §1  |

## 1. Propósito

Este documento fija **qué se prueba, en qué nivel, con qué técnica y herramienta, y cuándo se da por terminada la prueba**. Así los cinco integrantes trabajan igual y los resultados de cada módulo se pueden sumar en el reporte final (KAN-72).

## 2. Alcance

### 2.1 Dentro del alcance

- Los requerimientos funcionales **RF-01 a RF-15** de la Entrega 1 de Diseño, con el alcance acordado el 18 nov (por ejemplo, se mantiene el login con credenciales y las reacciones son predefinidas).
- El RF nuevo **"mostrar el nombre del usuario con sesión"** (KAN-25), pendiente de numerar en KAN-36.
- Los requerimientos no funcionales **RNF-01, RNF-02 y RNF-05** (rendimiento), **RNF-03 y RNF-04** (despliegue) y **RNF-06** (seguridad de acceso: 401 sin sesión y 403 sin permiso).
- El frontend Angular (`src/app/`) y la API Express (`backend/src/`): validación de datos, permisos por rol, endpoints REST y eventos de Socket.IO.

### 2.2 Fuera del alcance

- Lo que está en Backlog con la etiqueta `si-hay-tiempo`: destacados (KAN-4), modo oscuro (KAN-19), reacciones personalizadas (KAN-31), audio y pantalla de carga (KAN-32). También la configuración de perfil, que salió del alcance el 18 nov.
- Pruebas de penetración. El análisis estático de seguridad lo cubre Calidad con SonarQube (KAN-56).
- Pruebas de usabilidad y el recorrido con Playwright de Calidad (KAN-60).
- Los servicios externos reales en las pruebas unitarias y de integración: Google Identity, Amazon S3 y MongoDB Atlas se simulan. Solo se usan de verdad en las E2E de humo y en rendimiento, siempre con datos de prueba.
- La API simulada con json-server (`api/db.json`), que ya no se usa desde la Entrega 4.

## 3. Niveles de prueba

| Nivel         | Qué se prueba                                                                                                         | Herramienta                                                             | Dónde vive                     | Quién                          | Hito del curso |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------ | ------------------------------ | -------------- |
| Estática      | Estilo, olores de código y vulnerabilidades                                                                           | ESLint, SonarQube, Husky                                                | CI                             | Calidad (KAN-55, KAN-56)       | M2             |
| Unitaria      | Servicios, validadores, modelos, mapper, guards, utilidades y controladores con sus dependencias simuladas            | Jest + ts-jest, `jest.mock`, `test.each` con datos CSV                  | `test/unitarias/<elemento>/`   | Responsable de cada módulo     | M4             |
| Integración   | Endpoints REST con el middleware real (`checkToken`, `requireRole`, `validate`, multer) y una base de datos de prueba | Jest + Supertest + mongodb-memory-server (o una BD `dondo_test` aparte) | `test/integracion/<elemento>/` | Responsable de cada módulo     | M4             |
| Sistema / E2E | Flujos completos en el navegador                                                                                      | Playwright (Chromium), a pedido del cliente                             | `test/aceptacion/<elemento>/`  | Responsable de cada módulo     | M6             |
| Rendimiento   | Carga, estrés y picos de la API                                                                                       | k6 (JMeter como alternativa)                                            | `test/rendimiento/`            | Rogelio Sosa (KAN-71)          | M7             |
| TDD           | Reacciones (RF-08) con ciclos RED → GREEN → REFACTOR                                                                  | Jest                                                                    | `test/unitarias/reacciones/`   | Gonzalo Celis (KAN-14, KAN-70) | M5             |

La estructura `test/` y los scripts de npm los define KAN-63 (Diego Gómez). Si ahí se elige Behave en lugar de WebDriver para JS, cambia la herramienta de E2E, pero no lo demás.

**Nota sobre Vitest.** Los `.spec.ts` que ya existen en `src/` corren con Vitest (`ng test`) en `unit-tests.yml`. Se conservan como pruebas de regresión, pero **la evidencia del curso son las pruebas de Jest en `test/`**. No se migran ni se borran.

**Tipos de prueba:** funcionales (camino feliz y caminos de error), de valores límite, de transición de estados, de permisos, de manejo de errores (sin red, 4xx y 5xx), de tiempo real y de rendimiento.

## 4. Técnicas de diseño

| Técnica                          | Cuándo se usa                           | Dónde se aplica en el proyecto                                                                                                                                                                                                                       |
| -------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Partición de equivalencia (EP)   | Entradas con clases válidas e inválidas | Correo válido o inválido, búsqueda con o sin coincidencias, tipo de archivo permitido o no, con o sin sesión                                                                                                                                         |
| Análisis de valores límite (BVA) | Entradas con mínimo o máximo            | Contraseña de 7/8/72/73 caracteres, título de 2/3/80/81, descripción de 19/20/500/501, géneros 0/1/10/11, imagen de 8 MiB ± 1 byte, 80/81 imágenes, PDF de 50 MiB ± 1 byte, tag de 40/41, primera y última página o capítulo, intento 20/21 de login |
| Tabla de decisión (DT)           | Varias condiciones combinadas           | Permisos por rol (visitante, lector, publicador, administrador) por acción; dueño o no dueño al editar                                                                                                                                               |
| Transición de estados (ST)       | Entidades con estados                   | Cómic (ongoing, paused, completed), cuenta (active, banned), sesión (anónima, iniciada, cerrada) y conexión en tiempo real (conectado, reconectando, desconectado)                                                                                   |
| Manejo de errores                | Fallas del entorno                      | API apagada, imagen que no carga, 404, 413, 429                                                                                                                                                                                                      |
| Caja blanca                      | Unitarias                               | Cobertura de sentencias y de ramas, dependencias simuladas                                                                                                                                                                                           |

Cada módulo aplica por lo menos EP y BVA. Además, el módulo 1 hace la **tabla de decisión de permisos** y el módulo 4 el **diagrama de transición de estados del cómic**.

## 5. Herramientas

| Herramienta                       | Para qué                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Jest + ts-jest                    | Pruebas unitarias y de integración. Cobertura en texto, HTML y `lcov` con umbral del 80 %                   |
| Supertest                         | Peticiones HTTP a la app de Express sin abrir un puerto                                                     |
| mongodb-memory-server             | Base de datos efímera para integración, distinta en cada suite                                              |
| `jest.mock` / aws-sdk-client-mock | Simular Google (`google-auth-library`), S3 y servicios del frontend                                         |
| Playwright                        | Pruebas de aceptación en Chromium, con reporte HTML y capturas en `test/docs/` (no se suben al repositorio) |
| k6 (o JMeter)                     | Carga, estrés y picos, con reporte HTML como evidencia                                                      |
| GitHub Actions                    | Corre Jest (`jest.yml`), Playwright (`playwright.yml`) y los specs de Angular (`unit-tests.yml`) en cada PR |
| SonarQube                         | Lee el `lcov` de Jest para la cobertura y la calidad (Calidad)                                              |
| Jira                              | Tickets de módulo con su tabla de casos y registro de defectos                                              |

## 6. Criterios de entrada

Un integrante empieza a **ejecutar** un nivel de su módulo cuando se cumple todo esto:

1. La funcionalidad está en `main`, o en una rama con PR abierto, y su ticket de desarrollo está en _Revisar_ o _Finalizada_.
2. El entorno de KAN-63 funciona: la prueba de ejemplo de ese nivel pasa en local y en CI.
3. Los casos de caja negra del módulo están escritos con la plantilla única (`test-case-template.md`) y aparecen en la matriz de trazabilidad.
4. Los datos de prueba del módulo están en la carpeta `datos/` de su elemento (o en `test/compartido/datos/`) y el seed corre sin errores (`test-data.md`).
5. Solo para rendimiento: la app está desplegada en Render (KAN-29) o hay un entorno local equivalente que el equipo acordó.

El **diseño** de casos puede empezar antes de que exista el código, como lo permite el hito 3.

## 7. Criterios de salida

Las pruebas se dan por terminadas el **2 dic** cuando se cumple todo esto:

1. Se ejecutó el 100 % de los casos de prioridad Alta.
2. Al menos el **90 % de los casos ejecutados pasan**.
3. La **cobertura es de al menos el 80 %** de líneas y de ramas en el código bajo prueba de cada módulo, y de al menos el **90 % en autenticación** (componente crítico, KAN-65).
4. El 100 % de los RF _Must_ está trazado a por lo menos un caso ejecutado (ver la matriz).
5. No hay defectos de severidad Crítica abiertos. Los de severidad Alta que sigan abiertos tienen ticket y justificación en el reporte final.
6. El CI está en verde en `main`.

**Casos bloqueados.** Un caso cuya funcionalidad no se terminó a tiempo se marca _Bloqueado_, con el ticket de desarrollo del que depende. No cuenta como fallado. El reporte final da dos porcentajes: sobre los casos ejecutados y sobre los planeados.

## 8. Suspensión y reanudación

- **Se suspende** la ejecución de un nivel si el CI no corre, si la base de datos de prueba no levanta o si un defecto crítico bloquea más del 30 % de los casos del módulo.
- **Se reanuda** cuando se corrige la causa y vuelve a pasar la prueba de humo de ese nivel.

## 9. Metas

| Indicador                                 | Meta                                                      |
| ----------------------------------------- | --------------------------------------------------------- |
| Casos ejecutados que pasan                | ≥ 90 %                                                    |
| Cobertura de líneas y ramas por módulo    | ≥ 80 % (autenticación ≥ 90 %)                             |
| RF _Must_ trazados a casos                | 100 %                                                     |
| Casos de caja negra detallados por módulo | ≥ 4 (en total ≥ 20, con ≥ 5 EP, ≥ 5 BVA, ≥ 1 DT y ≥ 1 ST) |
| Pruebas unitarias por módulo              | ≥ 10, parametrizadas con CSV o JSON                       |
| Pruebas de integración por módulo         | ≥ 4 con Supertest                                         |
| E2E por módulo                            | 1 `.feature` con ≥ 3 escenarios y su Page Object          |
| Defectos críticos abiertos al cierre      | 0                                                         |

## 10. Entornos

| Entorno             | Para qué                                                                 | Base de datos                                                                           | Servicios externos                                                 |
| ------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Local               | Escribir y correr unitarias, integración y E2E                           | mongodb-memory-server en integración; BD local o `dondo_test` con `npm run seed` en E2E | Simulados. S3 real solo en las E2E de subida, con cómics de prueba |
| CI (GitHub Actions) | Unitarias e integración con cobertura, y E2E en modo headless en cada PR | mongodb-memory-server                                                                   | Simulados                                                          |
| Render (KAN-29)     | E2E de humo y rendimiento                                                | Una BD de prueba acordada. Nunca la de producción sin acuerdo del equipo                | Reales                                                             |

Navegador de referencia: Chrome (headless en CI). Node ≥ 20.19 en local y 22 en CI.

Todos los datos son sintéticos y sin datos personales (detalle en `test-data.md`).

## 11. Gestión de defectos

- Cada fallo se registra en Jira como **Tarea** con título en infinitivo ("Corregir …"), las etiquetas `correccion`, el `rf-xx` afectado y la del nivel (`pruebas-unitarias`, `pruebas-integracion`, `pruebas-e2e`…), en la épica del desarrollo (normalmente KAN-20). Así se siguen las convenciones de KAN-24.
- La descripción lleva el ID del caso, los pasos para reproducirlo, el resultado esperado y el obtenido, el entorno y la evidencia (captura, log o respuesta HTTP).
- En la matriz, el caso pasa a _Falla_ con la llave del defecto. Cuando se corrige, se vuelve a ejecutar (prueba de confirmación) y se corre la regresión del módulo.

| Severidad | Criterio                                                       | Ejemplo                                         |
| --------- | -------------------------------------------------------------- | ----------------------------------------------- |
| Crítica   | Bloquea un flujo principal o rompe la seguridad de acceso      | Un lector puede borrar un cómic                 |
| Alta      | Un RF no cumple su criterio de aceptación y no hay alternativa | No se puede subir ningún capítulo               |
| Media     | Falla con alternativa o en un caso poco frecuente              | La portada de 1 MB se rechaza sin mensaje claro |
| Baja      | Texto, estilo o mejora                                         | Falta un acento en un mensaje                   |

## 12. Reporte de resultados

- **Estado de cada caso:** en la columna _Estado_ de `traceability-matrix.md` y en la tabla de pruebas del ticket de cada módulo, con el mismo ID.
- **Cobertura:** el reporte HTML y `lcov` de Jest se guarda como artefacto del CI; SonarQube lo lee.
- **Reporte final (KAN-72, Diego Orozco):** totales por módulo y nivel, porcentaje de casos pasando, cobertura, defectos por severidad, resultados de rendimiento contra los RNF y lecciones aprendidas.
