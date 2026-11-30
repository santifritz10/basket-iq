# Biblioteca integral de ejercicios: seguimiento

Documento para retomar el trabajo entre sesiones. Los números de cobertura no se escriben acá a mano:
salen de `npm run audit:ejercicios`, que regenera `docs/cobertura-ejercicios.md` (matriz legible) y
`docs/cobertura-ejercicios.json` (datos).

Rama de trabajo: `claude/project-thread-rngln8`. Etapas 1 y 2 en `main` (PR #22). Cada entrega nueva va en un PR desde `main`, sin merge hasta que lo apruebe pili.

## Objetivo

Cada concepto técnico de Fundamentos (tarjeta de técnica o subfundamento) con al menos 3 ejercicios
completos (objetivo habitual: 5), cada uno con ficha, pizarra válida, secuencia animada cuando hace falta,
alta al entrenamiento y representación en el PDF.

## Cómo se mide

- **Fuente de verdad:** `js/fundamentos-catalog.js` (8 áreas, subáreas y conceptos) y `js/academy-content/*.js` (ejercicios y pizarras).
- **Relación ejercicio → concepto:** el ejercicio está en la ficha del concepto (`article.conceptId`) o lo declara en `meta.fundamentos`. Un mismo ejercicio puede servir a varios conceptos sin duplicarse.
- **Subárea:** cuenta los conceptos que viven en ella y los que la declaran en `also`.
- **Ejercicio completo** (`js/exercise-audit.js`): objetivo, organización, desarrollo, consignas, errores frecuentes, correcciones, criterios de éxito, duración, materiales, cantidad de jugadores, variantes, pizarra válida, alta al entrenamiento y pizarra para el PDF.
- **Pizarra válida:** se genera con el motor existente, todas las fases tienen nombre y explicación, los jugadores de los trazos existen, nunca hay más de un balón y nadie sale de la cancha.
- **Concepto completo:** al menos 3 ejercicios y todos completos.
- **Revisión humana** (no automatizable): que los ejercicios de un concepto sean etapas metodológicas distintas, que la pizarra coincida con el texto, la pertinencia del nivel y la calidad del PDF impreso.

`tests/exercise-audit.test.mjs` falla si un ejercicio queda incompleto, si aparece un problema automático
o si la cobertura baja del piso registrado. Al completar conceptos, subir el piso de ese test.

## Etapas

### Etapa 1: los 7 ejercicios sin pizarra (terminada el 28/11/2026)

| Ejercicio | Pizarra nueva | Fases |
| --- | --- | ---: |
| Bandeja paso a paso | `fund-bandeja/paso-a-paso` | 10 |
| Bandejas en dos filas | `fund-bandeja/dos-filas` | 7 |
| Tiro de recepción en parejas | `fund-catch-shoot/parejas` | 9 |
| Closeout a un cono | `fund-closeout/closeout-cono` | 8 |
| Closeout y uno contra uno | `fund-closeout/closeout-1c1` | 6 |
| Inversión en dos pases contra la zona | `tl-ataque-zona-2-3/inversion-dos-pases` | 4 |
| 2 contra 1: pasar o seguir | `tl-ventajas/2c1-decision` | 7 |

Validado con la app real y una cuenta simulada (sin tocar producción): ficha con pizarra, alta al
entrenamiento con sincronización, lectura desde la cuenta tras recargar con el almacenamiento local vacío,
y PDF con una pizarra por ejercicio.

También se completaron las explicaciones que faltaban en 4 fases de pizarras existentes
(`fund-catch-shoot/descarga-esquina`, `zona-1-3-1/ejercicio-deslizamientos`, `zona-2-3/ejercicio-espejo`).

**PDF:** una pizarra con más de 4 fases se exporta con 4 fotogramas representativos (inicio, dos intermedios
y final) y la secuencia completa numerada en texto, para que el documento no se vuelva pesado.

### Etapa 2: auditoría y matriz de cobertura (terminada el 28/11/2026)

- `js/exercise-audit.js`: auditoría pura, sin dependencias, usable desde Node y el navegador.
- `scripts/audit-ejercicios.mjs` (`npm run audit:ejercicios`, con `--strict` sale con error si falta cobertura).
- `docs/cobertura-ejercicios.md`: resumen, por fundamento, por subárea sin conceptos, por concepto y por ejercicio.

Hallazgos estructurales:

- Hay subáreas del menú sin ninguna tarjeta de concepto (ver la matriz). Hay que crear sus conceptos antes de cargarles ejercicios: hoy los ejercicios se asocian a conceptos, no a subáreas.
- Varios ejercicios del Laboratorio táctico declaran conceptos de Fundamentos en `meta.fundamentos` (por ejemplo, pase de pecho en un ejercicio contra zona). Cuentan para la cobertura, pero su pertinencia como ejercicio de enseñanza de la técnica requiere revisión humana.

### Etapa 3: arquitectura reutilizable (terminada el 28/11/2026)

- `js/exercises.js`: `STAGES` (iniciación, desarrollo técnico, aplicación dinámica, oposición, transferencia al juego) y `TASK_TYPES` (analítico, global, juego reducido, descubrimiento guiado, resolución de problemas, con restricciones, oposición progresiva, situación real de juego). `meta.etapa`, `meta.tipo` y `meta.opposition`.
- Filtros nuevos en la biblioteca: etapa metodológica (solo aparece si hay ejercicios con etapa) y oposición (con o sin; si el ejercicio no lo declara, se deduce de si la pizarra tiene defensores).
- La ficha muestra la etapa, el tipo de tarea y si hay oposición.
- `js/drill-templates.js` (`BasketDrillTemplates`): funciones puras para filas, conos, zigzag, puertas, carriles, zonas y entrenador. Devuelven el mismo `spec` de siempre; no hay motor nuevo.
- Biblioteca por fundamento: un artículo de datos con `libraryArea` (por ejemplo `js/academy-content/biblioteca-dominio.js`). No tiene página propia: sus ejercicios aparecen en las tarjetas de cada concepto y en la biblioteca, y «Volver» desde la ficha lleva al área.
- Página del concepto: sección «Ejercicios para entrenar este fundamento» arriba, con cantidad, ordenados por etapa, con nivel, jugadores, duración, etapa, pizarra y botón de añadir.
- Enlaces a ejercicios de biblioteca desde las fichas técnicas (`exerciseLink`) abren la ficha del ejercicio.

**Pendiente de la etapa 3:** cargar etapa y tipo en los 39 ejercicios anteriores (hoy solo los tiene la biblioteca nueva).

### Etapa 4: desarrollo por fundamento (terminada el 29/11/2026)

Orden pedido: dominio del balón, pase, lanzamiento, finalizaciones, juego de pies, poste, defensa y rebote.
Cada fundamento se da por terminado solo cuando todos sus conceptos alcanzan el mínimo en la matriz.
La cantidad que falta por fundamento está en `docs/cobertura-ejercicios.md`.

#### Dominio del balón (terminado el 28/11/2026)

27 ejercicios nuevos en `biblioteca-dominio.js`, cada uno con su pizarra (revisadas una por una: posiciones, mano de bote según el lado, superposiciones y textos). Con los 9 que ya existían, el área suma 36 ejercicios y sus 15 conceptos tienen el mínimo de 3 completos.

Validado en la app con una cuenta simulada: tarjeta del concepto con la sección de ejercicios, ficha con pizarra y chips de etapa, alta al entrenamiento sincronizada, lectura desde la cuenta tras recargar, PDF (una pizarra por ejercicio, como máximo 4 fotogramas), enlace desde el crossover y móvil sin desborde.

Fuente: las fichas dicen «Propuesta de Basket Lab.». No se citaron fuentes externas que no se verificaron.

#### Pase y recepción (terminado el 29/11/2026)

33 ejercicios nuevos en `biblioteca-pase.js`, cada uno con su pizarra (revisadas fase por fase). Los 15 conceptos del área tienen el mínimo de 3 completos: técnica (pecho, picado, por encima de la cabeza, béisbol), en movimiento (adelantado, en carrera, trenza), bajo oposición (sin mirar, gancho, por detrás de la espalda, picado envolvente) y lecturas (pocket pass, pase dejado, bombeado, pase cruzado, descarga). La recepción y la precisión se trabajan dentro de esos ejercicios (no tienen tarjeta propia).

Las bibliotecas usan `BasketDrillTemplates.exercise` y `BasketDrillTemplates.library` (comprobado que Dominio genera exactamente lo mismo que antes).

Validado en la app con una cuenta simulada: tarjeta de Pocket pass con su sección, 6 fichas, alta al entrenamiento sincronizada, lectura desde la cuenta tras recargar, PDF y móvil.

#### Lanzamiento (terminado el 29/11/2026)

23 ejercicios nuevos en `biblioteca-lanzamiento.js`, cada uno con su pizarra (revisadas fase por fase). Los 10 conceptos del área tienen el mínimo de 3 completos: tiro en apoyo, tiro en suspensión, tiro libre (rutina, con fatiga y con el rectángulo ocupado según el reglamento), catch and shoot (ya cumplido), tiro tras dribbling, paso adentro y tiro, step back, paso lateral, fadeaway y tiro con giro. Cada concepto pasa por al menos una etapa sin oposición y otra con oposición o transferencia.

Las consignas de mano y pie están escritas para un tirador diestro; lo aclara el encabezado del archivo.

#### Finalizaciones (terminado el 29/11/2026)

20 ejercicios nuevos en `biblioteca-finalizaciones.js`, cada uno con su pizarra (revisadas fase por fase). Los 8 conceptos del área tienen el mínimo de 3 completos: bandeja (ya cumplido), bandeja de potencia, pro hop, bandeja reversa, eurostep, elección de mano al finalizar, finalización alta al tablero y floater. Cada concepto pasa por una etapa sin oposición y otra con oposición o transferencia. La mano de finalización se nombra según el defensor («la mano lejos del defensor»), no como derecha o izquierda.

La subárea «Extensiones» no tenía concepto; se completó el 29/11/2026 (ver «Subáreas que estaban vacías»). «Lecturas según la posición defensiva» se cubre con la reversa y la elección de mano, que también figuran ahí.

#### Juego de pies (terminado el 29/11/2026)

16 ejercicios nuevos en `biblioteca-pies.js`, cada uno con su pizarra (revisadas fase por fase). Los 10 conceptos del área tienen el mínimo de 3 completos: parada en un tiempo, parada en dos tiempos, pivote frontal, pivote reverso, salida abierta, salida cruzada, salida directa, paso de amenaza, finta de tiro y triple amenaza. Cada concepto pasa por una etapa sin oposición y otra con oposición, juego reducido o transferencia.

Las salidas usan las definiciones que ya tenía la app (`fundamentos-data.js`). El catálogo mantiene pendiente validar con una fuente la diferencia entre salida abierta y salida directa; los ejercicios no amplían esa definición. Las subáreas «Equilibrio» y «Coordinación» no tienen concepto propio (la parada en un tiempo y la triple amenaza también figuran en «Equilibrio»).

#### Juego en el poste (terminado el 29/11/2026)

15 ejercicios nuevos en `biblioteca-poste.js`, cada uno con su pizarra (revisadas fase por fase). Los 7 conceptos del área tienen el mínimo de 3 completos: sellar, recepción en el poste, drop step, gancho, giro en el poste, up and under y dream shake. Cada concepto pasa por una etapa sin oposición (cono, escudo o pareja pasiva) y otra con oposición o 1 contra 1 / 2 contra 2. Los ejercicios con defensor enseñan a leer de qué lado está cargado antes de elegir el movimiento.

Las pizarras usan el poste bajo derecho; las variantes indican trabajar también el izquierdo.

#### Defensa individual (terminado el 29/11/2026)

10 ejercicios nuevos en `biblioteca-defensa.js`, cada uno con su pizarra (revisadas fase por fase). Los 6 conceptos del área tienen el mínimo de 3 completos: posición defensiva, desplazamiento defensivo, contención del dribbling, negación del pase, defensa de ayuda y closeout (posición, negación y ayuda eran los que faltaban; negación, ayuda, desplazamiento, contención y closeout llegan además al objetivo de 5). Hay trabajo sin oposición (señales, zigzag), con oposición progresiva (triple amenaza, negación, ayuda) y de transferencia (3 contra 3 con reglas). Las subáreas «Recuperaciones» y «Lecturas defensivas» no tienen concepto propio: muestran el closeout y la ayuda, que también figuran ahí.

La única referencia reglamentaria es el semicírculo de no carga del reglamento FIBA, en el ejercicio de ayuda.

#### Rebote (terminado el 29/11/2026)

12 ejercicios nuevos en `biblioteca-rebote.js`, cada uno con su pizarra (revisadas fase por fase). Los 4 conceptos del área tienen el objetivo de 5 o más: bloqueo de rebote, captura, palmeo y segundo salto. Hay trabajo analítico (captura al tablero, palmeos continuos, saltos encadenados), oposición progresiva (bloqueo en parejas, closeout y bloqueo, ganar el lado) y transferencia (3 contra 3 con salida, guerra de rebote 2 contra 2).

La subárea «Lectura de trayectoria» no tenía concepto propio; se completó el 29/11/2026 (ver «Subáreas que estaban vacías»).

**Etapa 4 completa:** los 75 conceptos de Fundamentos tienen al menos 3 ejercicios completos. Quedan las etapas 5 y 6.

#### Subáreas que estaban vacías (29/11/2026)

Tres subáreas no tenían ningún concepto: «Extensiones» (Finalizaciones), «Lecturas» (Juego en el poste) y «Lectura de trayectoria» (Rebote). Se agregaron 5 conceptos nuevos, cada uno con ficha completa como las fichas modelo (Aprender, Visualizar, Entrenar, Evaluar y Fuentes; modo jugador y entrenador; esquema SVG propio; pizarra de lectura) y 3 ejercicios con pizarra animada, etapa, tipo, planificador y PDF:

- Extensiones: **Bandeja en extensión** (`fund-extension.js`) y **Finger roll** (`fund-finger-roll.js`). Video oficial relacionado: FIBA WABC «Finishing Skills» (sin marcas de tiempo; contenido no revisado minuto a minuto).
- Lecturas del poste: **Lectura del defensor en el poste** (`fund-lectura-poste.js`) y **Pase desde el poste** (`fund-pase-poste.js`). Sin video: ninguno de los nueve capítulos de la serie WABC trata el juego en el poste.
- Lectura de trayectoria: **Lectura de la trayectoria del tiro** (`fund-trayectoria.js`). Sin video. Las tendencias de dónde cae el rebote se presentan como orientación, sin porcentajes.

Total: 80 conceptos, 210 ejercicios, 54 de 54 subáreas con conceptos y ejercicios.

### Etapa 5: experiencia en Fundamentos y planificación (terminada el 30/11/2026)

- **Tarjetas de ejercicio** en la página de cada concepto, en la vista «Ejercicios» de Fundamentos y en la biblioteca del planificador: cantidad, nivel, duración, jugadores, etapa, pizarra y botón «Añadir al entrenamiento» (ya existían) y ahora una **miniatura de la primera fase** de la pizarra.
- **Miniaturas diferidas**: `BasketExercises.thumbImg` deja un marcador y `lazyThumbs` la dibuja con `renderPhaseImage` (420 px, en caché) cuando la tarjeta se acerca a la pantalla (`IntersectionObserver`). La biblioteca ya no dibuja las 210 pizarras al abrir: solo las visibles.
- **Filtros**:
  - Vista «Ejercicios» de Fundamentos (antes listaba todo sin filtrar): búsqueda, área, subárea, nivel, etapa, tipo de tarea, oposición, jugadores, duración máxima, espacio y materiales disponibles. Se recuerdan en la sesión del navegador.
  - Biblioteca del planificador: se agregaron área, subárea y tipo de tarea a los que ya tenía (fundamento, objetivo, categoría, nivel, jugadores, duración, cancha, aros, visualización, etapa, oposición, materiales, guardados).
  - Las opciones salen de los datos (`facetValues`): no aparece un valor que ningún ejercicio tenga. Con un área elegida, la subárea muestra solo las de esa área.
  - Subáreas de un ejercicio: la principal y las secundarias (`also`) de cada concepto que trabaja (`subareasOf`).
- **Entrenamiento activo**: el abierto en Training Lab o, si no hay, el último al que se añadió un ejercicio en la sesión (`basketLab_lastAddTraining`). El modal de alta lo propone por defecto y una franja («Entrenamiento activo · nombre · fecha · N ejercicios · M min» y «Abrir el entrenamiento») aparece en la vista Ejercicios, en cada concepto y en la biblioteca, y se actualiza sola tras cada alta (evento `basketlab:active-training`).
- Pruebas: `tests/exercise-audit.test.mjs` cubre área, subárea (las 54 con ejercicios), concepto, tipo y etapa. Prueba en navegador de 22 comprobaciones (vista, filtros, miniaturas, franja, altas sucesivas, biblioteca, editor, móvil, sin errores de página).

### Etapa 6: exportación y control final (terminada el 30/11/2026)

- **Entrenamiento de prueba con los 8 fundamentos** (datos de desarrollo y cuenta simulada, nunca datos reales): un ejercicio de la biblioteca de cada área añadido por la interfaz, releído desde la cuenta con el almacenamiento local vacío (8 bloques, cada uno con su pizarra), abierto en el editor de Training Lab y descargado con el botón «Descargar» en formato completo: 8 ejercicios, 8 pizarras con 32 fotogramas, análisis por área de la Academia con las 8 áreas, 18 páginas A4. Resumen e informe también se generan.
- **Regresión**:
  - Pruebas en navegador de las 8 áreas (ficha, alta, persistencia, documento, móvil): sin fallos. Se actualizó la comprobación del documento a la estructura de Training Lab (`.board` en lugar de `bloquePdfPlay`).
  - Las 210 fichas abren con pizarra y sin errores.
  - Prueba general del alta (modal, condiciones, doble clic, variante, fallos de cuenta y de almacenamiento, Tactical Lab): 14 de 14. Su última parte usaba el planificador anterior, que Training Lab reemplazó; ese recorrido lo cubre ahora la prueba de esta etapa.
  - Laboratorio táctico, simuladores, desafíos, Shooting Lab, seguimiento de jugadores, libro de jugadas, planificación anual, progreso y Fundamentos cargan sin errores.
  - Autenticación y asistente (Gemini): no se tocaron. Se comprobó que `/login`, `/registro` y `/recuperar-contrasena` responden y que `/assistant`, `/shooting`, `/players` y `/trainings` redirigen al ingreso sin sesión. No se llamó a Gemini.
  - `npm test`: todas pasan.
- **Auditoría estricta**: `npm run audit:ejercicios -- --strict` → 8 áreas, 54 subáreas, 80 conceptos (todos con el mínimo), 210 ejercicios completos con pizarra, planificador y PDF, 0 problemas.

## Cómo seguir en una sesión nueva

1. `git status` y `git log` en la rama de trabajo.
2. `npm test` y `npm run audit:ejercicios`.
3. Elegir el siguiente fundamento según el orden de la etapa 4 y la matriz.
4. Antes de crear un ejercicio, buscar si ya existe uno que sirva (agregarle el concepto en `meta.fundamentos` en lugar de duplicarlo).
5. Cada ejercicio nuevo necesita su pizarra con el motor existente (`spec` con jugadores, conos, zonas y trazos).
6. Correr la auditoría y subir el piso de `tests/exercise-audit.test.mjs`.
