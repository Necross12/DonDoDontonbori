# Casos de prueba de caja negra

Cada módulo detalla sus casos en su propio archivo, con la plantilla de `test-case-template.md`. El mínimo es **4 casos detallados por módulo** (20 en total) y entre todos deben sumar al menos 5 EP, 5 BVA, 1 tabla de decisión y 1 transición de estados. La lista completa de casos planeados está en `traceability-matrix.md`.

| Módulo                                              | Responsable   | Archivo                                                      | Ticket          | Casos planeados |
| --------------------------------------------------- | ------------- | ------------------------------------------------------------ | --------------- | --------------- |
| M1 · Autenticación y usuarios                       | Diego Orozco  | [`casos/m1-autenticacion.md`](casos/m1-autenticacion.md)     | KAN-65 (KAN-73) | 19              |
| M2 · Catálogo y búsqueda                            | Gonzalo Celis | [`casos/m2-catalogo.md`](casos/m2-catalogo.md)               | KAN-66 (KAN-75) | 10              |
| M3 · Detalle y lector                               | Carlos Olmedo | [`casos/m3-detalle-lector.md`](casos/m3-detalle-lector.md)   | KAN-67 (KAN-77) | 15              |
| M4 · Panel de cómics y tags                         | Diego Gómez   | [`casos/m4-panel.md`](casos/m4-panel.md)                     | KAN-68 (KAN-79) | 26              |
| M5 · Favoritos, rutas protegidas, 404 y tiempo real | Rogelio Sosa  | [`casos/m5-favoritos-rutas.md`](casos/m5-favoritos-rutas.md) | KAN-69 (KAN-81) | 17              |

Los casos de reacciones (RX-01 a RX-04) se documentan con los ciclos TDD en KAN-70, y los de rendimiento (PERF) en el reporte de KAN-71.
