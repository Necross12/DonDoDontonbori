# Reflexión individual — Rogelio Sosa

Proyecto: DonDoDontonbori · Materia: Pruebas de Software (otoño 2026) · Hito 7

## Conclusiones

A mí me tocó el módulo de favoritos, rutas protegidas y las páginas de error, además de las pruebas de rendimiento. Lo que más me ayudó fue partir todo en Jira en una subtarea por tipo de prueba, porque así no me perdía y cada prueba quedaba con su ID y se sabía qué estaba revisando. Me sorprendió que con solo pensar los casos antes de programar me di cuenta de que los favoritos no se guardaban en la cuenta, y eso lo tuve que arreglar antes de poder probar lo demás. También aprendí que cada cosa se prueba donde tiene sentido: los guards y los roles con unitarias, la API con Supertest y el flujo completo con E2E, y que la cobertura hay que medirla con todos los archivos del módulo, porque al principio dejaba fuera tres páginas y al agregarlas quedó todo al 100 %. Lo que más me abrió los ojos fue el rendimiento, porque todo pasaba en las pruebas normales, pero con JMeter el login tronaba la API desde 100 usuarios. Lo que me faltó fue mantener Jira al día: había tareas hechas sin marcar, KAN-92 seguía pidiendo Selenium cuando el equipo ya usaba Playwright (Carlos tuvo que pasar mis escenarios) y no subí como bugs lo que encontré en rendimiento. Al final me quedo con que una prueba sirve mucho más cuando se sabe de dónde viene y qué revisa.
