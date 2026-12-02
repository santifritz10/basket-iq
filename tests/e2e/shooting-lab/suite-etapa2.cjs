// Shooting Lab 2.0 · Etapa 2 (registro) — pruebas de punta a punta y capturas.
// Requiere: node tests/e2e/shooting-lab/mock-backend.mjs 54321 > /tmp/mock.log  +  next start (build con SUPABASE_URL=http://127.0.0.1:54321).
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite-etapa2.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out-etapa2");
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
const dump = async () => (await fetch(`${MOCK}/__dump`)).json();
function token() {
  return fs.readFileSync(process.env.MOCK_LOG || "/tmp/mock.log", "utf8").match(/token (\S+)/)[1];
}

async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: token(), url: BASE }]);
  await ctx.route(/\/\?seccion=|\/$/, (route) => {
    const u = new URL(route.request().url());
    if (u.pathname !== "/") return route.continue();
    return route.fulfill({ contentType: "text/html", body: `<title>app</title><p id="dest">${u.search}</p>` });
  });
  return ctx;
}

async function shot(page, file, { full = false } = {}) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, file), fullPage: full });
}

async function open(ctx, url = "/shooting") {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, errors };
}

const court = (page) => page.locator("[role=dialog][aria-label^='Modo cancha']");
async function saved(page) {
  await page.waitForFunction(() => /Todo guardado/.test(document.querySelector("[role=dialog][aria-label^='Modo cancha'] header")?.textContent || ""), null, { timeout: 10000 });
}
async function score(page) {
  const dds = await court(page).locator("dl dd").allTextContents();
  return dds.map((t) => t.trim());
}
const live = (rows) => rows.filter((e) => !e.voided_at);

(async () => {
  const browser = await chromium.launch();
  let ctx = await context(browser);
  let page;
  let errors;
  let db;
  let sc;

  // Va primero: el servidor recuerda 60 s que la 018 está instalada (reiniciar next start antes de correr).
  // ------------------------------------------------ sin la migración 018
  await scenario("sin-018");
  ({ page, errors } = await open(ctx));
  await page.click("button:has-text('Sesión grupal')");
  await page.waitForSelector("text=Falta la migración");
  await shot(page, "15-sin-018-aviso.png");
  await page.click("button:has-text('Sofía Pereyra')");
  await page.click("button:has-text('Inicio rápido')");
  await court(page).waitFor();
  db = await dump();
  check("Sin 018: crea la sesión igual (sin configuración)", db.shooting_sessions.length === 1 && db.shooting_sessions[0].session_mode === undefined);
  await court(page).locator("[aria-label=Zona] button").first().click();
  await court(page).locator("button:has-text('Convertido')").click();
  await saved(page);
  await court(page).locator("button:has-text('Pausar')").click();
  await page.waitForSelector("text=falta la migración 018");
  check("Sin 018: la pausa es solo local y lo dice", (await dump()).shooting_sessions[0].status === "in_progress");
  await court(page).locator("[role=alertdialog] button:has-text('Reanudar')").click();
  check("Sin errores en consola (sin 018)", !errors.length, errors.join(" | "));
  await page.close();

  // ------------------------------------------------ 6. sesión individual
  await scenario("sin-sesiones");
  ({ page, errors } = await open(ctx));
  await page.click("button:has-text('Sesión individual')");
  await page.waitForSelector("text=Nueva sesión de tiro");
  await shot(page, "01-asistente-participantes.png");
  check("Asistente: «Sesión individual» arranca en el paso de participantes", (await page.locator("[aria-current=step]").textContent()).includes("Participantes"));
  await page.click("button:has-text('Siguiente')");
  check("Asistente: no avanza sin jugador", await page.locator("text=Elegí al jugador.").isVisible());
  await page.click("button:has-text('Sofía Pereyra')");
  await page.click("button:has-text('Martina Gómez')");
  check("Individual: un solo jugador seleccionado", (await page.locator("button[aria-pressed=true]:has-text('Martina Gómez')").count()) === 1 && (await page.locator("button[aria-pressed=true]:has-text('Sofía Pereyra')").count()) === 0);
  await page.click("button:has-text('Sofía Pereyra')");
  await page.click("button:has-text('Siguiente')");
  await page.click("button[role=radio]:has-text('Efectividad')");
  await page.fill("input[type=number] >> nth=0", "6");
  await shot(page, "02-asistente-objetivo.png");
  await page.click("button:has-text('Siguiente')");
  await shot(page, "03-asistente-configuracion.png");
  await page.click("button:has-text('Atrás')");
  await page.click("button:has-text('Siguiente')");
  await page.click("button:has-text('Crear y abrir modo cancha')");
  await court(page).waitFor();
  db = await dump();
  check("6. Crea una sesión individual (ida y vuelta en el asistente sin duplicar)", db.shooting_sessions.length === 1 && db.shooting_sessions[0].session_mode === "individual", `${db.shooting_sessions.length} sesión(es)`);
  check("6b. Guarda objetivo y configuración", db.shooting_sessions[0].config?.goal === "efficiency" && db.shooting_sessions[0].config?.target_attempts === 6);
  check("6c. Abre el modo cancha y lo deja en la dirección", new URL(page.url()).searchParams.get("cancha") === "1");
  check("Modo cancha: tapa la barra lateral (pantalla completa)", await page.evaluate(() => {
    const r = document.querySelector("[role=dialog][aria-label^='Modo cancha']").getBoundingClientRect();
    return r.left === 0 && r.top === 0 && r.width === innerWidth;
  }));
  await shot(page, "04-cancha-sin-zona-escritorio.png");
  check("Modo cancha: sin zona, Convertido está deshabilitado", await court(page).locator("button:has-text('Convertido')").isDisabled());

  // ------------------------------------------------ 7. convertido / fallado
  await court(page).locator("button:has-text('Triple frontal')").first().click();
  await court(page).locator("button:has-text('Convertido')").click();
  await court(page).locator("button:has-text('Fallado')").click();
  await court(page).locator("button:has-text('Convertido')").click();
  await saved(page);
  sc = await score(page);
  db = await dump();
  check("7. Registra convertidos y fallados", sc[0] === "3" && sc[1] === "2" && live(db.shooting_entries).length === 3, sc.join(" / "));
  check("7b. Efectividad y progreso del objetivo", sc[2].startsWith("67") && (await court(page).locator("text=3 de 6 intentos").isVisible()), sc[2]);
  await shot(page, "05-cancha-escritorio.png");

  // ------------------------------------------------ 8. deshacer
  await court(page).locator("button[aria-label='Deshacer el último registro']").first().click();
  await page.waitForFunction(() => document.querySelector("[role=dialog] dl dd")?.textContent.trim() === "2", null, { timeout: 8000 }).catch(() => {});
  sc = await score(page);
  db = await dump();
  check("8. Deshacer anula el último (sin borrarlo)", sc[0] === "2" && db.shooting_entries.length === 3 && live(db.shooting_entries).length === 2, sc.join(" / "));

  // Atajos de teclado
  await page.keyboard.press("c");
  await page.keyboard.press("f");
  await saved(page);
  sc = await score(page);
  check("Atajos: C convertido, F fallado", sc[0] === "4" && sc[1] === "2", sc.join(" / "));

  // ------------------------------------------------ 9. series
  await court(page).locator("button[role=radio]:has-text('Serie')").click();
  await court(page).locator("input[aria-label='Intentos']").fill("10");
  await court(page).locator("input[aria-label='Convertidos']").fill("7");
  await court(page).locator("button[aria-label='Sumar convertidos']").click();
  await page.keyboard.press("c"); // el atajo no actúa en modo serie
  await shot(page, "06-cancha-serie-escritorio.png");
  await court(page).locator("button:has-text('Guardar serie')").click();
  await saved(page);
  db = await dump();
  const series = live(db.shooting_entries).filter((e) => e.entry_type === "series");
  check("9. Registra una serie (convertidos ≤ intentos)", series.length === 1 && series[0].attempts === 10 && series[0].made === 8);
  sc = await score(page);
  check("9b. El marcador suma la serie", sc[0] === "14" && sc[1] === "10", sc.join(" / "));

  // Atajo con foco en un campo: no registra.
  const before = live((await dump()).shooting_entries).length;
  await court(page).locator("input[aria-label='Intentos']").focus();
  await page.keyboard.press("c");
  await page.waitForTimeout(400);
  check("Atajos: no interfieren con los campos", live((await dump()).shooting_entries).length === before);
  await court(page).locator("button[role=radio]:has-text('Tiro a tiro')").click();

  // ------------------------------------------------ 13. pausa / reanudar
  await court(page).locator("button:has-text('Pausar')").click();
  await page.waitForSelector("text=Sesión pausada");
  db = await dump();
  check("13. Pausar guarda el estado «pausada»", db.shooting_sessions[0].status === "paused" && db.shooting_sessions[0].paused_at);
  await shot(page, "07-cancha-pausa.png");
  check("13b. En pausa no se registra", await court(page).locator("button:has-text('Convertido')").isDisabled());
  await court(page).locator("[role=alertdialog] button:has-text('Reanudar')").click();
  await page.waitForSelector("text=Sesión pausada", { state: "detached" });
  check("13c. Reanudar vuelve a «en curso»", (await dump()).shooting_sessions[0].status === "in_progress");

  // ------------------------------------------------ 14. recarga en medio de la sesión
  await court(page).locator("button:has-text('Fallado')").click();
  await page.reload({ waitUntil: "networkidle" });
  await court(page).waitFor();
  await saved(page);
  sc = await score(page);
  check("14. Recargar vuelve al modo cancha, con la zona y los datos", sc[0] === "15" && (await court(page).locator("button[aria-pressed=true]:has-text('Triple frontal')").count()) === 1, sc.join(" / "));
  check("14b. Recargar no duplica registros", live((await dump()).shooting_entries).length === 6);

  // Sin señal: se guarda en el dispositivo y se envía al volver.
  await ctx.setOffline(true);
  await court(page).locator("button:has-text('Convertido')").click();
  await court(page).locator("button:has-text('Convertido')").click();
  await page.waitForFunction(() => /Sin conexión|pendiente/.test(document.querySelector("[role=dialog][aria-label^='Modo cancha'] header")?.textContent || ""), null, { timeout: 10000 });
  await shot(page, "08-cancha-sin-conexion.png");
  check("Sin conexión: avisa que hay pendientes en este dispositivo", /pendiente/.test(await court(page).locator("header").textContent()));
  await ctx.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await saved(page);
  check("Al volver la señal se envían, sin duplicar", live((await dump()).shooting_entries).length === 8);

  // ------------------------------------------------ 15. finalizar
  await court(page).locator("button:has-text('Finalizar')").click();
  await court(page).waitFor({ state: "detached" });
  db = await dump();
  check("15. Finalizar cierra la sesión y sale del modo cancha", db.shooting_sessions[0].status === "completed" && new URL(page.url()).searchParams.get("cancha") === null);
  check("Sin errores en consola (individual)", !errors.length, errors.join(" | "));
  await page.close();

  // ------------------------------------------------ 16. no se reactiva sola
  ({ page, errors } = await open(ctx));
  await page.waitForSelector("text=Cada lanzamiento cuenta.");
  check("16. Al volver a entrar no hay sesión pendiente ni modo cancha", !(await page.locator("text=Continuar sesión").count()) && !(await court(page).count()));
  check("16b. La sesión finalizada sigue finalizada", (await dump()).shooting_sessions[0].status === "completed");
  await page.close();

  // ------------------------------------------------ 10-12. sesión grupal por estaciones
  await scenario("sin-sesiones");
  ({ page, errors } = await open(ctx));
  await page.click("button:has-text('Iniciar sesión de tiro')");
  await page.click("button[role=radio]:has-text('Por estaciones')");
  await shot(page, "09-asistente-modalidad.png");
  await page.click("button:has-text('Siguiente')");
  await page.click("button:has-text('U15 Femenino')");
  await page.click("button:has-text('Agregar a todos')");
  for (const n of ["Valentina Ruiz", "Camila Torres", "Julieta Díaz"]) await page.click(`button[aria-pressed=true]:has-text('${n}')`);
  await page.click("button:has-text('Siguiente')");
  await page.click("button:has-text('Siguiente')");
  await page.fill("input[placeholder^='Estaciones de tiro']", "Estaciones martes");
  const stationNames = page.locator("label:has-text('Nombre de la estación') input");
  await stationNames.nth(0).fill("Esquinas");
  await stationNames.nth(1).fill("Libres");
  const stationTargets = page.locator("label:has-text('Intentos por jugador') input");
  await stationTargets.nth(0).fill("2");
  await stationTargets.nth(1).fill("2");
  await shot(page, "10-asistente-estaciones.png", { full: true });
  // Doble toque en «crear»: una sola sesión.
  await page.locator("button:has-text('Crear y abrir modo cancha')").dblclick();
  await court(page).waitFor();
  db = await dump();
  check("10. Crea una sesión grupal por estaciones (doble toque = una sola sesión)", db.shooting_sessions.length === 1 && db.shooting_sessions[0].session_mode === "stations" && db.shooting_session_players.length === 3, `${db.shooting_sessions.length} sesión(es), ${db.shooting_session_players.length} participantes`);
  check("10b. Guarda las estaciones", (db.shooting_sessions[0].config?.stations || []).map((s) => s.name).join(",") === "Esquinas,Libres");

  // Jugador 1 en la estación 1
  await court(page).locator("button[aria-pressed=true]:has-text('Esquinas')").waitFor();
  const zone1 = court(page).locator("[aria-label=Zona] button").first();
  await zone1.click();
  await court(page).locator("button:has-text('Convertido')").click();
  await court(page).locator("button:has-text('Convertido')").click();
  await saved(page);
  check("11. Estación cumplida para el jugador activo", await court(page).locator("text=Objetivo cumplido").isVisible());
  // 12. Cambio rápido de jugador con el teclado (2) y con N
  await page.keyboard.press("2");
  sc = await score(page);
  check("12. Cambiar de jugador con un toque: el marcador es del jugador nuevo", sc[0] === "0", sc.join(" / "));
  await page.keyboard.press("f");
  await page.keyboard.press("n");
  await page.keyboard.press("c");
  await saved(page);
  db = await dump();
  const by = (pid) => live(db.shooting_entries).filter((e) => e.player_id === pid);
  const pids = db.shooting_session_players.map((x) => x.player_id);
  check("11b. Resultados independientes por jugador", by(pids[0]).length === 2 && by(pids[1]).length === 1 && by(pids[2]).length === 1 && by(pids[1])[0].made === 0, pids.map((p) => by(p).length).join("/"));
  check("11c. Cada registro guarda su estación", live(db.shooting_entries).every((e) => e.station_key === "e1"));
  check("11d. Nadie recibe totales del grupo", live(db.shooting_entries).every((e) => e.player_id));
  await court(page).locator("button:has-text('Progreso')").click();
  await shot(page, "11-cancha-progreso-grupal.png");
  check("Progreso grupal: muestra quién no completó", /Sin completar: .+/.test(await court(page).locator("[aria-label='Progreso del grupo']").textContent()));
  await court(page).locator("button:has-text('Progreso')").click();
  await court(page).locator("button:has-text('Libres')").click();
  check("Estación «Libres»: muestra solo sus zonas", (await court(page).locator("[aria-label=Zona] button").count()) >= 1);
  await page.keyboard.press("Escape");
  await court(page).waitFor({ state: "detached" });
  await page.waitForSelector("text=Progreso por estación");
  await shot(page, "12-sesion-grupal-detalle.png", { full: true });
  check("Salir del modo cancha deja la sesión en curso con el progreso por estación", (await dump()).shooting_sessions[0].status === "in_progress");
  // Cancelar (con confirmación) conserva los registros.
  await page.click("button:has-text('Cancelar sesión')");
  await shot(page, "13-cancelar-confirmacion.png");
  await page.click("[role=alertdialog] button:has-text('Cancelar la sesión')");
  await page.waitForSelector("text=Sesión cancelada");
  db = await dump();
  check("Cancelar: queda «cancelada» y conserva los registros", db.shooting_sessions[0].status === "cancelled" && live(db.shooting_entries).length === 4);
  check("Cancelada: no se puede reanudar ni registrar", !(await page.locator("button:has-text('Reanudar')").count()) && !(await page.locator("button:has-text('Modo cancha')").count()));
  check("Sin errores en consola (grupal)", !errors.length, errors.join(" | "));
  await page.close();

  // ------------------------------------------------ rutina guardada
  await scenario("sin-sesiones");
  ({ page } = await open(ctx));
  await page.click("button:has-text('Iniciar sesión de tiro')");
  await page.click("button[role=radio]:has-text('Rutina guardada')");
  await page.click("button:has-text('Siguiente')");
  await page.click("button:has-text('Lucía Fernández')");
  await page.click("button:has-text('Siguiente')");
  await page.click("button[role=radio]:has-text('Triples por zonas')");
  await shot(page, "14-asistente-rutina.png");
  await page.click("button:has-text('Crear y registrar acá')");
  await page.waitForSelector("text=Progreso por estación");
  db = await dump();
  check("Rutina: crea estaciones a partir de la rutina guardada (sin inventar zonas)", JSON.stringify(db.shooting_sessions[0].config.stations.map((s) => s.zones)) === JSON.stringify([["t3_corner_l"], ["t3_front"]]) && db.shooting_sessions[0].config.routine_ref?.name === "Triples por zonas");
  await page.close();

  await ctx.close();

  // ------------------------------------------------ celular y tablet
  for (const [label, device] of [["celular", devices["iPhone 13"]], ["tablet", devices["iPad (gen 7)"]]]) {
    await scenario("pendiente");
    ctx = await context(browser, { ...device });
    ({ page, errors } = await open(ctx, "/shooting?session=20000000-0000-4000-8000-000000000003&cancha=1"));
    await court(page).waitFor();
    await court(page).locator("[aria-label=Zona] button").nth(4).click();
    await court(page).locator("button:has-text('Convertido')").tap();
    await court(page).locator("button:has-text('Fallado')").tap();
    await saved(page);
    await shot(page, `16-${label}-cancha.png`);
    const box = await court(page).locator("button:has-text('Convertido')").boundingBox();
    check(`${label}: botones grandes (≥ 64 px de alto)`, box.height >= 64, `${Math.round(box.height)} px`);
    check(`${label}: Convertido / Fallado / Deshacer visibles sin desplazar`, await page.evaluate(() => {
      const b = [...document.querySelectorAll("[role=dialog] footer button")].find((x) => /Convertido/.test(x.textContent)).getBoundingClientRect();
      return b.bottom <= innerHeight && b.top >= 0;
    }));
    check(`${label}: sin desplazamiento horizontal`, await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1));
    await court(page).locator("button[role=radio]:has-text('Serie')").tap();
    await shot(page, `17-${label}-cancha-serie.png`);
    await court(page).locator("button:has-text('Salir')").tap();
    await court(page).waitFor({ state: "detached" });
    await page.goto(BASE + "/shooting?view=registrar", { waitUntil: "networkidle" });
    await page.waitForSelector("text=Nueva sesión de tiro");
    await shot(page, `18-${label}-asistente.png`);
    check(`${label}: sin errores en consola`, !errors.length, errors.join(" | "));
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
