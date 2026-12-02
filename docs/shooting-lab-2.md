# Shooting Lab 2.0

Reforma por etapas de Shooting Lab. Cada etapa se revisa y aprueba antes de pasar a la siguiente.

## Etapa 1 — Arquitectura y experiencia de entrada (este cambio)

### Auditoría (estado al 2026-12-02)

| Tema | Hallazgo |
|---|---|
| Ruta `/shooting` | Página de Next en `app/(lab)/` con layout propio de pantalla completa (`#lab-scroll`, 100dvh) y su propio encabezado (logo, Panel/Historial/+Sesión). No usaba la barra lateral. |
| Por qué era "otra app" | La barra lateral solo existe en el marcado de `index.html`, que `app/page.js` inyecta en `/`. Las páginas de Next (`/shooting`, `/players`, `/assistant`, `/trainings`…) se construyeron aparte, cada una con su marco. |
| Estado inicial | La vista por defecto era el **panel de estadísticas** (todos los jugadores, 90 días) con «Para retomar» y «Sesiones recientes» mezclados con los números. No se abría ni creaba ninguna sesión sola, no se restauraba una sesión desde el navegador: la sensación de "sesión abierta" venía del diseño de la entrada. |
| Persistencia local | Solo los umbrales de color (`shootingLab.settings`) y la cola de registros pendientes de cada sesión (`lib/shooting/offline-queue.js`, dentro de la sesión abierta). |
| Consultas | La entrada llamaba a `GET /api/shooting-lab`, que trae hasta 300 sesiones **y todos los registros individuales** de todas. PostgREST corta en 1000 filas: con más de ~1000 tiros las estadísticas pueden quedar incompletas sin aviso (a resolver en la etapa 3 con agregados/paginación). |
| Estados de sesión | `draft`, `in_progress`, `completed`, `archived` (SQL 011). No existen «pausada» ni «cancelada» (etapa 2, requiere ampliar el CHECK con una migración aditiva). |
| Datos | Relacional: `players`, `player_members` (permisos), `shooting_sessions` + `shooting_session_players` (001), `shooting_entries` (011, idempotente por `client_entry_id`, anulación con `voided_at`), `player_goals`, `player_evolution_events` (actividad), `training_routines` (014). Legado: blobs `shooting_heatmap` y `players_tracking` en `user_app_data`, solo los usa el módulo viejo (`js/shooting-zones-heatmap.js`) con el modo relacional apagado; en modo relacional no se escriben. `PLAYER_CENTRIC_ENABLED` está activo en producción. No hay una tercera estructura. |
| Permisos / RLS | RLS en las tablas de tiro (002, 011). La API usa la clave de servicio y verifica todo en `lib/shooting/lab-core.js` contra `player_members`. Pendiente de la auditoría general: `shooting_session_legacy_id_map` sin RLS. |
| Mapa | SVG con zonas rectangulares en la media distancia y las esquinas (etapa 3). |
| Clasificación | 8 características propias (`SHOT_TAGS`), no conectadas a la taxonomía de la Academia (etapa 3). |
| Plan sugerido | `suggestShootingPlan`: por zona, muestra mínima y objetivos de texto libre (etapa 4). |
| Rutinas | `training_routines` (se crean en Jugadores Lab › Entrenamiento; Training Lab las copia como bloques con `rutina_ref`). |
| Exportaciones | Shooting Lab no exporta; los informes viven en Jugadores Lab (etapa 5). |
| Error previo ajeno | El script `sidebar-ui-enhancer` de `app/page.js` tira un `SyntaxError` (comillas). No cambia nada visible; no se tocó. |

### Decisiones

- **Una sola barra lateral.** `components/app-shell/AppShell.js` toma el `<aside class="sidebar">` del mismo `index.html` (`getLegacySidebarMarkup`) y usa las clases de estructura de siempre (`.container`, `.sidebar`, `#content`), así hereda `css/app-shell.css`: logo, responsive, barras de desplazamiento y `#content` como área de desplazamiento. Nada se copia.
- **Los clics del menú** llaman a `loadContent('…')`. En las pantallas de Next, `AppShellBridge` define esas funciones para ir a `/?seccion=<id>`; `js/main.js` (`openRequestedSection`) abre esa sección al iniciar y limpia la dirección. Shooting Lab y Jugadores van directo a su página.
- **Grupo de rutas `app/(shell)`**: pantallas de Next dentro de la estructura principal. Hoy solo `/shooting`; `/players` puede sumarse después con una línea.
- **Entrada**: `/shooting` siempre abre el **Inicio**. Una sesión solo se abre si la dirección la nombra (`?session=`) o el entrenador la elige. `?player=` (enlace desde el perfil del jugador) abre el Análisis de ese jugador. Las direcciones viejas (`?view=history`, `?view=new`) siguen funcionando.
- **Inicio liviano**: `GET /api/shooting-lab/home` no lee registros individuales; usa el resumen por zonas que cada sesión ya guarda (`shooting_sessions.zones`). En sesiones compartidas con jugadores que el usuario no ve, suma solo los registros visibles. Por eso los totales del inicio son de **tiros de campo** y se rotulan así.
- **Análisis e Historial** cargan los registros recién cuando se abren.
- **Sesión pendiente** = sesión nueva en `draft` o `in_progress`. Se muestra en una tarjeta con Continuar / Ver detalles / Finalizar (con confirmación). Los históricos nunca cuentan como pendientes.

### Pruebas

- `tests/shooting-lab-home.test.mjs` (13 pruebas): navegación, barra lateral, estados, resumen, permisos en sesiones compartidas, que entrar no escribe nada.
- `tests/e2e/shooting-lab/` (33 comprobaciones de punta a punta con un Supabase falso): ver encabezado de `suite.cjs` para correrlas.

### Pendiente para próximas etapas

Asistente de creación y modo cancha (2), estados pausada/cancelada (2), mapa FIBA y estadísticas con agregados (3), biblioteca y constructor de rutinas, desafíos (4), Season Lab, perfiles, informes, IA (5), validación (6).
