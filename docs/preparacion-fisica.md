# Preparación física

Módulo de Basket Lab con 159 ejercicios y tests de preparación física, integrado a la misma biblioteca,
ficha, pizarra y planificador que los ejercicios técnicos.

## Contenido

| Categoría | Ejercicios | Archivo |
| --- | --- | --- |
| Activación | 29 | `js/physical-content/pf-activacion.js` |
| Entrada en calor | 28 | `js/physical-content/pf-entrada-calor.js` |
| Propiocepción y estabilidad | 27 | `js/physical-content/pf-propiocepcion.js` |
| Fuerza (tren inferior, superior, core, general, unilateral, isométrica, dinámica, explosiva) | 36 | `js/physical-content/pf-fuerza.js` |
| Velocidad y agilidad | 29 | `js/physical-content/pf-velocidad.js` |
| Evaluaciones y tests (Yo-Yo IR1 y versión infantil, sprint 20 m, 5-10-5, test T, carrera de líneas, plancha, flexiones, saltos laterales, equilibrio) | 10 | `js/physical-content/pf-evaluacion.js` |

- 98 ejercicios sin materiales; el resto usa solo el material del club: conos tortuga, conos chicos,
  pelotas de tenis, dos escaleritas y dos vallas.
- Modalidades: individual, parejas y grupal.
- Cada ficha tiene los 20 campos pedidos y una tabla de carga por edad (U9 a Mayores). En U9 y U11
  no hay intensidades máximas; la pliometría con rebote empieza en U15.
- 61 ejercicios con pizarra (la pizarra suma escaleritas, vallas, tortugas de colores y pelotas de tenis).
  Los demás explican por qué no la necesitan.
- 5 videos de YouTube verificados por oEmbed (título y canal corresponden al ejercicio). El resto
  queda sin video a propósito.

## Evaluaciones

- Cada test cita su fuente en la ficha (pestaña Ejecución, «Cómo se registra el resultado»).
- Yo-Yo IR1: tabla de velocidades de theyoyotest.com (91 idas y vueltas, 3640 m, 2 × 20 m con 10 s
  de recuperación activa). Versión infantil IR1C: 2 × 16 m (Ahler y col., 2012). Pitidos generados
  en el navegador (`js/physical-tests.js`, `BasketPhysicalTests`), sin archivos de audio.
- Resultados guardados en el dispositivo (`localStorage` basketLab_physTests) y descarga en CSV.
  No se sincronizan con Supabase (haría falta ampliar data_type).

## Arquitectura

- `js/physical-core.js` (`BasketPhysical`): categorías, capacidades, materiales, edades, filtros,
  carga por edad. Registro propio: no se mezcla con Fundamentos ni con la biblioteca técnica.
- `js/physical-library.js`: ruta `preparacion_fisica` (y `preparacion_fisica__<categoría>`).
- Ficha: `js/exercise-ficha.js` (pestañas propias, tabla de carga, video). Clave `pf-<cat>:<id>`.
- Entrenamientos: el bloque guarda `procedencia: "fisica"`, `carga` (tiempo, repeticiones, series,
  recuperación, intensidad) y `carga_edad`; se edita en el inspector del Training Lab y sale en la
  descarga. Se ubica solo en la sección que corresponde (Activación, Entrada en calor, etc.).
- Estructura nueva del Training Lab: «Sesión completa con preparación física» (8 secciones).

## Pruebas

- `tests/physical.test.mjs` (pisos por categoría: nunca bajarlos).
- Prueba en navegador: biblioteca técnica intacta (210), biblioteca física, filtros, ficha, carga por
  edad, añadir al entrenamiento, inspector, descarga, modo cancha y celular.
