// Shooting Lab 2.0 · Etapa 1 — pruebas de punta a punta y capturas.
// Requiere: node tests/e2e/shooting-lab/mock-backend.mjs 54321  +  next start (build con SUPABASE_URL=http://127.0.0.1:54321).
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out");
const ONLY_SHOTS = process.env.ONLY_SHOTS === "1";
const PREFIX = process.env.PREFIX || "";
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function check(name, ok, info = "") {
  results.push({ name, ok: !!ok, info });
  console.log(`${ok ? "✓" : "✗"} ${name}${info ? ` — ${info}` : ""}`);
}

async function scenario(name) {
  const r = await fetch(`${MOCK}/__scenario`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
  if (!r.ok) throw new Error("no se pudo cambiar de escenario");
}
async function token() {
  const log = fs.readFileSync(process.env.MOCK_LOG || "/tmp/mock.log", "utf8");
  return log.match(/token (\S+)/)[1];
}

async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: await token(), url: BASE }]);
  // La app principal (/) no se levanta acá: se reemplaza por una página mínima que muestra la dirección pedida.
  await ctx.route(/\/\?seccion=|\/$/, (route) => {
    const u = new URL(route.request().url());
    if (u.pathname !== "/") return route.continue();
    return route.fulfill({ contentType: "text/html", body: `<title>app</title><p id="dest">${u.search}</p>` });
  });
  return ctx;
}

async function shot(page, file, { full = false } = {}) {
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, PREFIX + file), fullPage: full });
}

async function open(ctx, url = "/shooting") {
  const page = await ctx.newPage();
  const errors = [];
  const api = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("request", (r) => r.url().includes("/api/") && api.push(`${r.method()} ${new URL(r.url()).pathname}`));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, errors, api };
}

(async () => {
  const browser = await chromium.launch();

  // ------------------------------------------------------------ escritorio
  await scenario("finalizada");
  let ctx = await context(browser);
  let before = await (await fetch(`${MOCK}/__dump`)).json();
  let { page, errors, api } = await open(ctx);
  await page.waitForSelector("text=Cada lanzamiento cuenta.");
  await shot(page, "01-inicio-escritorio.png");
  await shot(page, "01b-inicio-escritorio-completo.png", { full: true });
  if (!ONLY_SHOTS) {
    check("1. La barra lateral de Basket Lab está presente", await page.locator("aside.sidebar .sidebar-nav").isVisible());
    check("2. Logo original en la barra lateral", await page.locator("aside.sidebar img.sidebar-logo[src*='logo-basketlab.svg']").isVisible());
    check("2b. Shooting Lab marcado como sección activa", (await page.locator(".sidebar-submenu li.is-active").textContent())?.trim() === "Shooting Lab");
    check("2c. #content es el área de desplazamiento (sistema global)", await page.evaluate(() => getComputedStyle(document.getElementById("content")).overflowY === "auto"));
    check("2d. Sin desplazamiento horizontal", await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth));
    check("3. Entrar no abre una sesión ni el registrador", !(await page.locator("text=Convirtió").count()) && new URL(page.url()).search === "");
    check("3b. El inicio no carga los registros individuales", !api.includes("GET /api/shooting-lab"), api.join(", "));
    const after = await (await fetch(`${MOCK}/__dump`)).json();
    check("3c. Entrar no crea ni modifica sesiones", JSON.stringify(before.shooting_sessions) === JSON.stringify(after.shooting_sessions));
    check("5. Con sesiones finalizadas: no hay tarjeta de pendiente", !(await page.locator("text=sesión de tiro pendiente").count()));
    check("5b. Estado claro: ninguna sesión en curso", await page.locator("text=No hay ninguna sesión en curso").isVisible());
    check("5c. Totales reales (239 tiros de campo)", await page.locator("text=239").first().isVisible());
    check("5d. Histórico grupal rotulado como sin atribución", await page.locator("text=Grupal sin atribución").isVisible());
  }

  // Navegación interna
  await page.click("nav[aria-label='Áreas de Shooting Lab'] >> text=Análisis");
  await page.waitForSelector("text=Mapa de lanzamiento");
  await shot(page, "05-analisis.png");
  if (!ONLY_SHOTS) check("7a. Análisis carga el panel (ahora a pedido)", api.includes("GET /api/shooting-lab") && page.url().includes("view=analisis"));
  await page.click("nav[aria-label='Áreas de Shooting Lab'] >> text=Historial");
  await page.waitForSelector("text=Sesión de tiro 27/11");
  await shot(page, "06-historial.png");
  await page.click("nav[aria-label='Áreas de Shooting Lab'] >> text=Rutinas");
  await page.waitForSelector("text=Triples por zonas"); // rutina guardada del escenario (training_routines)
  await shot(page, "07-rutinas.png");
  await page.click("nav[aria-label='Áreas de Shooting Lab'] >> text=Registrar");
  await page.waitForSelector("text=Nueva sesión de tiro");
  await shot(page, "08-registrar.png");
  await page.goBack();
  await page.waitForSelector("text=Rutinas y desafíos");
  if (!ONLY_SHOTS) check("7b. El botón Atrás del navegador vuelve al área anterior", page.url().includes("view=rutinas"));
  await page.click("nav[aria-label='Áreas de Shooting Lab'] >> text=Inicio");
  await page.waitForSelector("text=Cada lanzamiento cuenta.");
  // Abrir una sesión finalizada desde «Registros anteriores» y volver.
  await page.click("button:has-text('Sesión de tiro 27/11')");
  await page.waitForSelector("text=← Volver");
  await shot(page, "09-sesion-finalizada.png");
  if (!ONLY_SHOTS) check("16. Abrir una finalizada no la reactiva", (await (await fetch(`${MOCK}/__dump`)).json()).shooting_sessions.find((s) => s.nombre === "Sesión de tiro 27/11").status === "completed");
  await page.click("text=← Volver");
  await page.waitForSelector("text=Cada lanzamiento cuenta.");
  if (!ONLY_SHOTS) check("7c. «Volver» regresa al inicio", new URL(page.url()).search === "");

  // Clic en otro ítem de la barra lateral: lleva a la app principal con la sección.
  await page.click("aside.sidebar >> text=Planificación de Entrenamientos");
  await page.click("aside.sidebar >> text=Training Lab");
  await page.waitForSelector("#dest");
  if (!ONLY_SHOTS) check("1b. La barra lateral navega a la app principal (/?seccion=planificacion)", (await page.textContent("#dest")) === "?seccion=planificacion");
  if (!ONLY_SHOTS) check("Sin errores en consola (escritorio)", !errors.length, errors.join(" | "));
  await page.close();

  // ------------------------------------------------------- sesión pendiente
  await scenario("pendiente");
  ({ page, errors, api } = await open(ctx));
  await page.waitForSelector("text=Tenés una sesión de tiro pendiente");
  await shot(page, "02-inicio-con-pendiente.png");
  if (!ONLY_SHOTS) {
    check("4. Con una sesión pendiente: tarjeta discreta, sin abrirla", (await page.locator("text=Continuar sesión").count()) === 1 && !(await page.locator("text=Convirtió").count()));
  }
  await page.click("text=Ver detalles");
  await page.waitForSelector("text=Registrado hasta ahora");
  await shot(page, "03-pendiente-detalles.png");
  await page.click("text=Continuar sesión");
  await page.waitForSelector("text=← Volver");
  await shot(page, "04-continuar-sesion.png");
  await page.click("text=← Volver");
  await page.waitForSelector("text=Tenés una sesión de tiro pendiente");
  await page.click("button:has-text('Finalizar')");
  await page.click("text=Sí, finalizar");
  await page.waitForSelector("text=No hay ninguna sesión en curso");
  if (!ONLY_SHOTS) {
    const dump = await (await fetch(`${MOCK}/__dump`)).json();
    const s = dump.shooting_sessions.find((x) => x.nombre.startsWith("Recepción"));
    check("15. Finalizar desde la tarjeta (con confirmación)", s.status === "completed" && !!s.finished_at);
    check("15b. Los registros se conservan al finalizar", dump.shooting_entries.filter((e) => e.session_id === s.id).length === 10);
  }
  await page.reload({ waitUntil: "networkidle" });
  if (!ONLY_SHOTS) check("16b. Tras recargar, la finalizada no se reactiva", await page.locator("text=No hay ninguna sesión en curso").isVisible());
  await page.close();

  // ----------------------------------------------------------- estados vacíos
  await scenario("sin-sesiones");
  ({ page } = await open(ctx));
  await page.waitForSelector("text=Todavía no registraste lanzamientos");
  await shot(page, "10-vacio-sin-sesiones.png");
  if (!ONLY_SHOTS) check("Estado vacío: sin estadísticas ni gráficos ficticios", !(await page.locator("text=Tiros de campo registrados").count()));
  await page.close();
  await scenario("sin-jugadores");
  ({ page } = await open(ctx));
  await page.waitForSelector("text=Primero, tus jugadores");
  await shot(page, "11-vacio-sin-jugadores.png");
  if (!ONLY_SHOTS) check("Sin jugadores: acción principal deshabilitada y camino a Jugadores Lab", await page.locator("button:has-text('Iniciar sesión de tiro')").isDisabled());
  await page.close();

  // Enlace desde el perfil del jugador: abre el análisis de ese jugador.
  await scenario("finalizada");
  ({ page } = await open(ctx, "/shooting?player=10000000-0000-4000-8000-000000000001"));
  await page.waitForSelector("text=Mapa de lanzamiento");
  if (!ONLY_SHOTS) check("Enlace desde el perfil (?player=) abre el análisis del jugador", (await page.locator("#content h1").first().textContent()).includes("Sofía"));
  await page.close();
  await ctx.close();

  // -------------------------------------------------------- celular y tablet
  for (const [label, device] of [["celular", devices["iPhone 13"]], ["tablet", devices["iPad (gen 7)"]]]) {
    await scenario("pendiente");
    ctx = await context(browser, { ...device });
    ({ page, errors } = await open(ctx));
    await page.waitForSelector("text=Cada lanzamiento cuenta.");
    await page.waitForTimeout(600);
    await shot(page, `12-${label}-inicio.png`);
    if (!ONLY_SHOTS) {
      const landTop = await page.evaluate(() => Math.round(document.getElementById("content").getBoundingClientRect().top));
      check(`29b. ${label}: arranca en el contenido (menú arriba, a un desplazamiento)`, Math.abs(landTop) < 4, `top ${landTop}`);
    }
    await shot(page, `12b-${label}-inicio-completo.png`, { full: true });
    if (!ONLY_SHOTS) {
      check(`29. ${label}: sin desplazamiento horizontal`, await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1));
      check(`29c. ${label}: la barra lateral sigue disponible`, (await page.locator("aside.sidebar").count()) === 1);
      check(`${label}: sin errores en consola`, !errors.length, errors.join(" | "));
    }
    await page.close();
    await ctx.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(path.join(OUT, "resultados.json"), JSON.stringify(results, null, 2));
  console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
