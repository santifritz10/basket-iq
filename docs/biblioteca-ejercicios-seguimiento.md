# Biblioteca integral de ejercicios: seguimiento

Documento para retomar el trabajo entre sesiones. Los números de cobertura no se escriben acá a mano:
salen de `npm run audit:ejercicios`, que regenera `docs/cobertura-ejercicios.md` (matriz legible) y
`docs/cobertura-ejercicios.json` (datos).

Rama de trabajo: `claude/project-thread-rngln8` (PR #22, sin merge a `main` hasta que lo apruebe pili).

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

### Etapa 3: arquitectura reutilizable (pendiente)

- Agregar a cada ejercicio `meta.etapa` (iniciación, desarrollo técnico, aplicación dinámica, oposición, transferencia) y `meta.tipo` (analítico, global, juego reducido, etc.) para los filtros y para medir progresiones.
- Plantillas de organización parametrizables (filas, parejas, circuito de conos, tiro con pasador, 1c1, 2c1, 2c2, 3c3) que devuelvan un `spec` base; cada ejercicio define sus propias posiciones y trazos.
- Contenido nuevo en archivos de datos por fundamento (por ejemplo `js/academy-content/biblioteca-dominio.js`), registrados como artículos de la Academia, para que el planificador, la ficha y el PDF funcionen sin código nuevo.

### Etapa 4: desarrollo por fundamento (pendiente)

Orden pedido: dominio del balón, pase, lanzamiento, finalizaciones, juego de pies, poste, defensa y rebote.
Cada fundamento se da por terminado solo cuando todos sus conceptos alcanzan el mínimo en la matriz.
La cantidad que falta por fundamento está en `docs/cobertura-ejercicios.md`.

### Etapa 5: experiencia en Fundamentos y planificación (pendiente)

- Sección «Ejercicios para entrenar este fundamento» en todas las tarjetas, con cantidad, nivel, duración, jugadores, pizarra y botón de añadir.
- Miniaturas estáticas generadas con `renderPhaseImage` de la primera fase, con carga diferida.
- Filtros por subárea, nivel, duración, jugadores, espacio, materiales, oposición, tipo y etapa (solo con datos existentes).
- Entrenamiento activo recordado entre altas, con cantidad de ejercicios y minutos acumulados.

### Etapa 6: exportación y control final (pendiente)

- Entrenamiento de prueba con ejercicios de los 8 fundamentos y verificación del PDF completo.
- Regresión de Tactical Lab, Shooting Lab, seguimiento de jugadores, Gemini y autenticación.
- `npm run audit:ejercicios -- --strict` sin faltantes.

## Cómo seguir en una sesión nueva

1. `git status` y `git log` en la rama de trabajo.
2. `npm test` y `npm run audit:ejercicios`.
3. Elegir el siguiente fundamento según el orden de la etapa 4 y la matriz.
4. Antes de crear un ejercicio, buscar si ya existe uno que sirva (agregarle el concepto en `meta.fundamentos` en lugar de duplicarlo).
5. Cada ejercicio nuevo necesita su pizarra con el motor existente (`spec` con jugadores, conos, zonas y trazos).
6. Correr la auditoría y subir el piso de `tests/exercise-audit.test.mjs`.
