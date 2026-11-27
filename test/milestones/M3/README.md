# Hito 3 — Estrategia, plan y trazabilidad de pruebas

Ticket: **KAN-64** · Responsable: Carlos Olmedo · Épica: KAN-23 Pruebas de Software · Entrega de Pruebas: mié 2 dic, 11:00

| Documento                                          | Qué contiene                                                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`test-strategy.md`](test-strategy.md)             | Alcance, niveles, técnicas, herramientas, criterios de entrada y salida, metas, entornos y defectos   |
| [`test-plan.md`](test-plan.md)                     | Los 5 módulos con su responsable, funcionalidades, técnicas por módulo, calendario al 2 dic y riesgos |
| [`test-case-template.md`](test-case-template.md)   | Plantilla única de caso de prueba, prefijos de ID y un ejemplo                                        |
| [`traceability-matrix.md`](traceability-matrix.md) | RF y RNF → casos de prueba (98 casos planeados, 100 % de los RF cubiertos)                            |
| [`test-cases.md`](test-cases.md)                   | Índice de los casos de caja negra; cada módulo escribe en `casos/`                                    |
| [`test-data.md`](test-data.md)                     | Dónde viven los CSV y JSON, los usuarios de prueba y la BD en cada nivel                              |

Los datos de prueba compartidos están en [`test/compartido/datos/`](../../compartido/datos/) y los de cada elemento en la carpeta `datos/` junto a su prueba (ver [`test/README.md`](../../README.md)).

## Revisión del equipo

Cada integrante revisa el PR y marca su casilla (o deja comentarios):

- [ ] Diego Orozco (M1)
- [ ] Gonzalo Celis (M2)
- [ ] Diego Gómez (M4)
- [ ] Rogelio Sosa (M5)

## Pendientes para la revisión

1. **Prioridad MoSCoW:** copiar de la Entrega 1 de Diseño la prioridad de cada RF a la tabla 2 de la matriz.
2. **RF-09 y RF-13:** confirmar que van al M5 y al M4 (ver `test-plan.md` §2) y, si se aprueba, poner las etiquetas en Jira.
3. **Estado en el código:** reemplazar la columna de la matriz por la tabla de KAN-36 cuando esté lista.
4. **Calidad:** compartir la matriz con Carlos Cevallos para la RTM (KAN-54, vence el 26 nov).
