// Shooting Lab 2.0 · Etapa 3 (análisis) — pruebas de punta a punta y capturas.
// Requiere el mock (escenario «analisis») y next start, como las otras suites.
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite-etapa3.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out-etapa3");
fs.mkdirSync(OUT, { recursive: true });

const SOFIA = "10000000-0000-4000-8000-000000000001";
const results = [];
function check(name, ok, info = "") {
  results.push({ name, ok: !!ok, info });
  console.log(`${ok ? "✓" : "✗"} ${name}${info ? ` — ${info}` : ""}`);
}
async function scenario(name) {
  const r = await fetch(`${MOCK}/__scenario`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
  if (!r.ok) throw new Error("no se pudo cambiar de escenario");
}
const dump = async () => (await fetch(`${MOCK}/__dump`)).json();
const token = () => fs.readFileSync(process.env.MOCK_LOG || "/tmp/mock.log", "utf8").match(/token (\S+)/)[1];

async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: token(), url: BASE }]);
  await ctx.route(/\/\?seccion=|\/$/, (route) => {
    const u = new URL(route.request().url());
    if (u.pathname !== "/") return route.continue();
    return route.fulfill({ contentType: "text/html", body: `<title>app</title><p id="dest">${u.search}</p>` });
  });
  await ctx.route(/\/players\?/, (route) => route.fulfill({ contentType: "text/html", body: `<title>players</title><p id="dest">players</p>` }));
  return ctx;
}
async function shot(page, file, opts = {}) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, file), ...opts });
}
async function open(ctx, url) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, errors };
}
const kpiSub = (page, label) =>
  page.evaluate((l) => {
    const el = [...document.querySelectorAll("[class*='kpiLabel']")].find((x) => x.textContent.trim() === l);
    return el?.parentElement.querySelector("[class*='kpiSub']")?.textContent.trim() || "";
  }, label);

(async () => {
  const browser = await chromium.launch();
  await scenario("analisis");
  const db = await dump();
  let ctx = await context(browser);
  let { page, errors } = await open(ctx, "/shooting?view=analisis");
  await page.waitForSelector("text=Mapa de lanzamiento");

  // ------------------------------------------------ datos completos (> 1000 registros)
  const field = db.shooting_entries.filter((e) => !e.voided_at && e.player_id === SOFIA && e.zone_id !== "ft");
  const sum = field.reduce((a, e) => ({ attempts: a.attempts + e.attempts, made: a.made + Math.min(e.made, e.attempts) }), { attempts: 0, made: 0 });
  check("Escenario con más de 1000 registros", db.shooting_entries.length > 1000, `${db.shooting_entries.length}`);
  await page.selectOption("#lab-player", SOFIA);
  await page.click("[aria-label='Período'] >> text=Todo");
  await page.selectOption("#lab-source", "entries");
  await page.waitForTimeout(300);
  const sub = await kpiSub(page, "Tiros de campo");
  check("1. El análisis usa TODOS los registros (sin el corte de 1000 filas)", sub === `${sum.made}/${sum.attempts}`, `${sub} vs ${sum.made}/${sum.attempts}`);
  await shot(page, "01-analisis-jugadora.png");
  await shot(page, "01b-analisis-jugadora-completo.png", { fullPage: true });

  // ------------------------------------------------ evolución
  await page.click("[aria-label='Agrupar'] >> text=Por mes");
  await page.locator("#lab-trend-title").scrollIntoViewIfNeeded();
  const rowsMonth = await page.locator("section:has(#lab-trend-title) table tbody tr").count();
  check("2. Evolución por mes", rowsMonth >= 5 && rowsMonth <= 6, `${rowsMonth} meses`);
  await page.click("[aria-label='Métrica'] >> text=Triples");
  check("2b. Evolución de triples", /triples/.test(await page.locator("section:has(#lab-trend-title) [class*='cardHint']").textContent()));
  check("2c. Tendencia honesta (texto de tendencia presente)", /Tendencia|al menos dos puntos/.test(await page.locator("section:has(#lab-trend-title)").textContent()));
  await page.locator("section:has(#lab-trend-title)").screenshot({ path: path.join(OUT, "02-evolucion-mensual.png") });

  // ------------------------------------------------ características
  const tagText = await page.locator("section:has(#lab-tags-title)").textContent();
  check("3. Por característica: recepción vs. dribbling y oposición", /Desde recepción/.test(tagText) && /Después de dribbling/.test(tagText) && /Con oposición/.test(tagText));
  await page.locator("section:has(#lab-tags-title)").screenshot({ path: path.join(OUT, "03-caracteristicas.png") });

  // ------------------------------------------------ comparar jugadores
  await page.selectOption("[aria-label='Jugador para comparar']", "10000000-0000-4000-8000-000000000002");
  await page.waitForSelector("section:has(#lab-cmp-title) table");
  const cmp = await page.locator("section:has(#lab-cmp-title) table").textContent();
  check("4. Comparación entre jugadoras con diferencia por zona", /Martina Gómez/.test(cmp) && /pts|muestra chica/.test(cmp));
  await page.locator("section:has(#lab-cmp-title)").screenshot({ path: path.join(OUT, "04-comparar-jugadoras.png") });

  // ------------------------------------------------ evaluación
  await page.selectOption("#lab-source", "all");
  await page.waitForSelector("section:has(#lab-eval-title) >> text=Mecánica");
  const ev = await page.locator("section:has(#lab-eval-title)").textContent();
  check("5. Mediciones: compara con las mismas condiciones (+16 pts)", /\+16 pts/.test(ev), ev.match(/[+-]?\d+ pts/g)?.join(",") || "");
  check("5b. Mediciones: avisa si cambian las condiciones", /otras condiciones/.test(ev));
  check("5c. Evaluación técnica de Jugadores Lab (solo lectura, con la anterior)", /Mecánica/.test(ev) && /4\/5/.test(ev) && /antes 3/.test(ev));
  check("5d. Enlace a Jugadores Lab para cargar evaluaciones", (await page.locator("section:has(#lab-eval-title) a[href*='/players?player=']").count()) === 1);
  await page.locator("section:has(#lab-eval-title)").screenshot({ path: path.join(OUT, "05-evaluacion.png") });

  // ------------------------------------------------ mapa con puntos
  const marks = () => page.locator("section:has(#lab-map-title) svg g[pointer-events=none]").count();
  const before = await marks();
  await page.locator("text=puntos marcados").click();
  const after = await marks();
  check("6. Mapa: muestra los puntos marcados", after > before, `${before} → ${after}`);
  await page.locator("section:has(#lab-map-title)").screenshot({ path: path.join(OUT, "06-mapa-puntos.png") });

  // ------------------------------------------------ filtros
  await page.selectOption("#lab-player", "");
  await page.waitForSelector("#lab-group");
  await page.selectOption("#lab-group", "team:U17 Femenino");
  await page.waitForTimeout(300);
  check("7. Filtro por equipo cambia el alcance", (await page.locator("#content h1").first().textContent()).includes("U17 Femenino"));
  const fgTeam = await kpiSub(page, "Tiros de campo");
  await page.selectOption("#lab-type", "series");
  await page.waitForTimeout(200);
  const fgSeries = await kpiSub(page, "Tiros de campo");
  check("7b. Filtro por tipo de registro (solo series)", fgSeries !== fgTeam, `${fgTeam} → ${fgSeries}`);
  await page.selectOption("#lab-group", "");
  await page.waitForTimeout(200);
  check("7c. Avisa que el histórico queda afuera con ese filtro", (await page.locator("text=porque no registraban").count()) > 0);
  await page.selectOption("#lab-group", "team:U17 Femenino");
  await page.selectOption("#lab-mode", "evaluation");
  await page.waitForTimeout(200);
  check("7d. Filtro por modalidad: la jugadora de U17 no tiene evaluaciones", await page.locator("text=Sin lanzamientos con estos filtros").isVisible());
  await shot(page, "07-filtros-sin-datos.png");
  await page.click("[aria-label='Período'] >> text=Fechas");
  await page.fill("#lab-from", "2026-09-01");
  await page.fill("#lab-to", "2026-09-30");
  await page.waitForTimeout(200);
  const rangeText = await page.locator("section[aria-label='Filtros del análisis'] p[aria-live]").textContent();
  check("7e. Período con fechas", /^Del 1 .*2026 al 30 .*2026/.test(rangeText), rangeText);
  await page.locator("button:has-text('Quitar filtros')").first().click();
  await page.waitForTimeout(200);
  check("7f. «Quitar filtros» vuelve al estado inicial", (await page.locator("#lab-group").inputValue()) === "" && (await page.locator("#lab-type").inputValue()) === "all");
  await page.click("label:has-text('Comparar con el período anterior')");
  check("8. Comparación de períodos (90 días vs. anteriores)", /vs\. período anterior|Muestra insuficiente|Igual que/.test(await page.locator("[class*='kpis']").textContent()));
  await shot(page, "08-todos-comparar-periodo.png");
  check("Sin errores en consola", !errors.length, errors.join(" | "));
  await page.close();
  await ctx.close();

  // ------------------------------------------------ celular
  ctx = await context(browser, { ...devices["iPhone 13"] });
  ({ page, errors } = await open(ctx, `/shooting?view=analisis&player=${SOFIA}`));
  await page.waitForSelector("text=Mapa de lanzamiento");
  await page.locator("section[aria-label='Filtros del análisis']").scrollIntoViewIfNeeded();
  await shot(page, "09-celular-analisis.png");
  check("Celular: sin desplazamiento horizontal", await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1));
  await page.locator("#lab-eval-title").scrollIntoViewIfNeeded();
  await shot(page, "10-celular-evaluacion.png");
  check("Celular: sin errores en consola", !errors.length, errors.join(" | "));
  await page.close();
  await ctx.close();

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(path.join(OUT, "resultados.json"), JSON.stringify(results, null, 2));
  console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
