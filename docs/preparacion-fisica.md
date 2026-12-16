# Preparación física

Módulo de Basket Lab con 99 ejercicios de preparación física, integrado a la misma biblioteca,
ficha, pizarra y planificador que los ejercicios técnicos.

## Contenido

| Categoría | Ejercicios | Archivo |
| --- | --- | --- |
| Activación | 19 | `js/physical-content/pf-activacion.js` |
| Entrada en calor | 18 | `js/physical-content/pf-entrada-calor.js` |
| Propiocepción y estabilidad | 17 | `js/physical-content/pf-propiocepcion.js` |
| Fuerza (tren inferior, superior, core, general, unilateral, isométrica, dinámica, explosiva) | 26 | `js/physical-content/pf-fuerza.js` |
| Velocidad y agilidad | 19 | `js/physical-content/pf-velocidad.js` |

- 65 ejercicios sin materiales; el resto usa solo el material del club: conos tortuga, conos chicos,
  pelotas de tenis, dos escaleritas y dos vallas.
- Modalidades: individual, parejas y grupal.
- Cada ficha tiene los 20 campos pedidos y una tabla de carga por edad (U9 a Mayores). En U9 y U11
  no hay intensidades máximas; la pliometría con rebote empieza en U15.
- 34 ejercicios con pizarra (la pizarra suma escaleritas, vallas, tortugas de colores y pelotas de tenis).
  Los demás explican por qué no la necesitan.
- 5 videos de YouTube verificados por oEmbed (título y canal corresponden al ejercicio). El resto
  queda sin video a propósito.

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
