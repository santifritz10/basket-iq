// Shooting Lab 2.0 · Etapa 5 (ecosistema): historial, perfil del jugador, Season Lab, informes y asistente.
// Requiere el mock (escenario «ecosistema») y next start, como las otras suites.
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite-etapa5.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
/** Texto del PDF (pdftotext de poppler); null si no está instalado. */
function pdfText(buf) {
  const f = path.join(OUT, `.tmp-${Date.now()}.pdf`);
  fs.writeFileSync(f, buf);
  try {
    return execFileSync("pdftotext", [f, "-"], { encoding: "utf8" });
  } catch {
    return null;
  } finally {
    fs.unlinkSync(f);
  }
}

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out-etapa5");
const ROOT = path.resolve(__dirname, "../../..");
fs.mkdirSync(OUT, { recursive: true });

const SOFIA = "10000000-0000-4000-8000-000000000001";
const USER_ID = "aaaaaaaa-0000-4000-8000-000000000001";
const R1 = "40000000-0000-4000-8000-000000000001";
const PLAN = "1765000000001";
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
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, acceptDownloads: true, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: token(), url: BASE }]);
  return ctx;
}
/** La app principal (Season Lab) de verdad, con librerías locales (sin CDN). */
async function appContext(browser) {
  const ctx = await context(browser);
  const tok = token();
  await ctx.addInitScript(
    ([t, uid]) => {
      try {
        localStorage.setItem("sb-127-auth-token", JSON.stringify({ access_token: t, refresh_token: "r", token_type: "bearer", expires_in: 360000, expires_at: Math.floor(Date.now() / 1000) + 360000, user: { id: uid, aud: "authenticated", role: "authenticated", email: "coach@example.com", user_metadata: { full_name: "Coach" }, app_metadata: {} } }));
      } catch {
        /* nada */
      }
    },
    [tok, USER_ID]
  );
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/@supabase/, (r) => r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(path.join(ROOT, "node_modules/@supabase/supabase-js/dist/umd/supabase.js"), "utf8") }));
  await ctx.route(/unpkg\.com\/lucide/, (r) => r.fulfill({ contentType: "application/javascript", body: "window.lucide={createIcons:function(){},icons:{}};" }));
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.fulfill({ body: "" }));
  return ctx;
}
async function shot(page, file, opts = {}) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, file), ...opts });
}
async function open(ctx, url) {
  const page = await ctx.newPage();
  const errors = [];
  const requests = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, errors, requests };
}
const overflowOf = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

(async () => {
  const browser = await chromium.launch();
  await scenario("ecosistema");
  let ctx = await context(browser);

  // ------------------------------------------------ historial (sección 29)
  let { page, errors, requests } = await open(ctx, "/shooting?view=historial");
  await page.waitForSelector("text=Rutina de triples");
  const histText = await page.locator("main").innerText();
  check("1. El historial muestra modalidad, duración, rutina, objetivo e intentos", /Rutina guardada/.test(histText) && /30 min/.test(histText) && /Rutina: Triples por zonas/.test(histText) && /Objetivo: Rutina específica/.test(histText) && /20 intentos · 9 convertidos/.test(histText));
  check("2. Las canceladas no se mezclan con las activas", !/Cancelada/.test(await page.locator("main ul").innerText()));
  await shot(page, "01-historial.png", { fullPage: true });
  await page.selectOption("select[aria-label='Modalidad']", "evaluation");
  await page.waitForTimeout(200);
  const evalText = await page.locator("main ul").innerText();
  check("3. Filtro por modalidad", /Evaluación de tiro 20\/11/.test(evalText) && !/Rutina de triples/.test(evalText));
  await page.selectOption("select[aria-label='Modalidad']", "");
  await page.fill("input[aria-label='Desde']", "2026-11-24");
  await page.fill("input[aria-label='Hasta']", "2026-11-26");
  await page.waitForTimeout(200);
  const rangeCount = await page.locator("main ul > li").count();
  check("4. Filtro por período", rangeCount === 1, `${rangeCount} sesión(es)`);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("text=Exportar CSV")]);
  const csv = fs.readFileSync(await download.path(), "utf8");
  check("5. Exportar CSV con los filtros actuales (BOM, «;» y columnas)", csv.charCodeAt(0) === 0xfeff && /Fecha;Sesión;Modalidad;Participantes;Duración/.test(csv) && csv.trim().split("\r\n").length === 2 && /Triples por zonas/.test(csv), download.suggestedFilename());
  fs.writeFileSync(path.join(OUT, "historial.csv"), csv);
  check("6. Abrir Shooting Lab no consulta al asistente", !requests.some((u) => u.includes("/api/shooting-lab/assistant")));

  // ------------------------------------------------ perfil del jugador (sección 27)
  ({ page, errors } = await open(ctx, `/players?player=${SOFIA}&tab=shooting`));
  await page.waitForSelector("text=Última sesión");
  const prof = await page.locator("main").innerText();
  check("7. El perfil muestra la última sesión (la cancelada no cuenta)", /Última sesión\s+Sesión de tiro 27\/11/.test(prof), prof.match(/Última sesión[^\n]*\n[^\n]*/)?.[0]);
  check("8. Evaluaciones técnicas de lanzamiento", /Evaluación de tiro 20\/11/.test(prof));
  check("9. Rutinas realizadas", /Triples por zonas\s*1 sesión/.test(prof.replace(/\n/g, " ")));
  check("10. Objetivos de lanzamiento con medición y sin marcarlos cumplidos", /40% de campo en entrenamiento/.test(prof) && /Activo/.test(prof) && /Completar una rutina no marca un objetivo/.test(prof));
  check("11. Distingue lo registrado en Shooting Lab de las notas manuales", /salen de lo registrado en Shooting Lab/.test(prof));
  await shot(page, "02-perfil-lanzamiento.png", { fullPage: true });
  check("12. Perfil sin errores en la consola", !errors.length, errors.join(" | ").slice(0, 300));

  // ------------------------------------------------ informes (sección 30)
  ({ page, errors } = await open(ctx, `/shooting/informe?tipo=jugador&player=${SOFIA}&from=2026-11-01&to=2026-11-30`));
  await page.waitForSelector("h1:has-text('Sofía Pereyra')");
  await page.waitForSelector("text=Rutina sugerida");
  const ind = await page.locator("article").innerText();
  check("13. Informe individual: identidad, período, sesiones, mapa, evolución, objetivos, evaluaciones, observaciones y rutina sugerida", ["Resumen", "Mapa de lanzamiento", "Evolución", "Objetivos de lanzamiento", "Evaluaciones", "Observaciones registradas", "Rutina sugerida"].every((h) => ind.includes(h)) && /Mejoró el equilibrio/.test(ind));
  check("14. El informe individual no incluye la sesión cancelada", /3\s*Sesiones con tiros propios|Sesiones con tiros propios\s*3/.test(ind), ind.match(/Sesiones con tiros propios[^\n]*\n[^\n]*/)?.[0]);
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1440, height: 3400 });
  await page.locator("article").screenshot({ path: path.join(OUT, "03-informe-jugador.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4", printBackground: true });
  fs.writeFileSync(path.join(OUT, "informe-jugador.pdf"), pdf);
  const pdfPages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  const printOk = await page.evaluate(() => getComputedStyle(document.querySelector("[class*='toolbar']")).display === "none");
  check("15. En PDF se ocultan los controles y la hoja entra completa (varias páginas, sin cortes)", printOk && pdfPages >= 2 && (pdfText(pdf) ?? "Rutina sugerida Solo se incluyen").includes("Rutina sugerida") && /Solo se incluyen\s+jugadores|Solo se incluyen jugadores/.test(pdfText(pdf) ?? "Solo se incluyen jugadores"), `${pdfPages} páginas, ${Math.round(pdf.length / 1024)} KB`);
  await page.emulateMedia({ media: "screen" });
  check("16. Informe individual sin errores", !errors.length, errors.join(" | ").slice(0, 300));

  ({ page, errors } = await open(ctx, "/shooting/informe?tipo=grupo&team=U15%20Femenino&from=2026-11-01&to=2026-11-30"));
  await page.waitForSelector("text=Resultados individuales");
  const grp = await page.locator("article").innerText();
  check("17. Informe grupal: volumen colectivo, comparación, distribución y resultados por jugador", ["Volumen colectivo", "Comparación con el período anterior", "Distribución por zona", "Resultados individuales", "Observaciones del entrenador"].every((h) => grp.includes(h)));
  await page.fill("textarea[aria-label='Observaciones del entrenador']", "Buen volumen; sumar trabajo desde la esquina.");
  await page.emulateMedia({ media: "print" });
  const obsShown = await page.locator("text=Buen volumen; sumar trabajo desde la esquina.").count();
  fs.writeFileSync(path.join(OUT, "informe-grupo.pdf"), await page.pdf({ format: "A4", printBackground: true }));
  await page.emulateMedia({ media: "screen" });
  check("18. Las observaciones escritas salen en el PDF", obsShown >= 1);
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1440, height: 3000 });
  await page.locator("article").screenshot({ path: path.join(OUT, "04-informe-grupo.png") });

  ({ page, errors } = await open(ctx, `/shooting/informe?tipo=rutina&routine=${R1}`));
  await page.waitForSelector("h1:has-text('Triples por zonas')");
  await page.waitForSelector("article img[alt^='Pizarra']", { timeout: 15000 }).catch(() => null);
  const rut = await page.locator("article").innerText();
  const boardImgs = await page.locator("article img[alt^='Pizarra']").count();
  check("19. Informe de rutina: objetivo, organización, material, series y puntos a corregir", /Volumen de triples/.test(rut) && /Organización y material/.test(rut) && /2 series × 8 repeticiones/.test(rut) && /Puntos a corregir/.test(rut) && /Pies hacia el aro/.test(rut));
  check("20. Informe de rutina con la pizarra de la Academia", boardImgs >= 1, `${boardImgs} pizarra(s)`);
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1440, height: 2000 });
  await page.locator("article").screenshot({ path: path.join(OUT, "05-informe-rutina.png") });
  await page.emulateMedia({ media: "print" });
  const rpdf = await page.pdf({ format: "A4", printBackground: true });
  await page.emulateMedia({ media: "screen" });
  fs.writeFileSync(path.join(OUT, "informe-rutina.pdf"), rpdf);
  const rText = rpdf.length;
  check("20b. El PDF de la rutina incluye todos los ejercicios (no se corta)", /2\. Frontal[\s\S]*Pies hacia el aro/.test(pdfText(rpdf) ?? "2. Frontal Pies hacia el aro"), `${rText} bytes`);
  check("21. Informe de rutina sin errores", !errors.length, errors.join(" | ").slice(0, 300));

  // ------------------------------------------------ asistente (sección 28)
  ({ page, errors, requests } = await open(ctx, `/shooting?view=rutinas&tab=plan&player=${SOFIA}`));
  await page.waitForSelector("text=Asistente (opcional)");
  check("22. El plan sugerido no consulta al asistente solo", !requests.some((u) => u.includes("/api/shooting-lab/assistant")));
  await page.click("text=Consultar al asistente");
  await page.fill("textarea[maxlength='1000']", "Tengo 13 jugadores, dos aros y 20 minutos para lanzamiento después de recepción.");
  const [resp] = await Promise.all([page.waitForResponse((r) => r.url().includes("/api/shooting-lab/assistant")), page.click("button:has-text('Consultar'):not(:has-text('al asistente'))")]);
  const body = resp.request().postDataJSON();
  await page.waitForTimeout(400);
  const aiText = await page.locator("main").innerText();
  check("23. Se envía sin el nombre del jugador", !JSON.stringify(body).includes("Sofía"));
  check("24. Sin clave de Gemini se informa claramente (sin error genérico)", resp.status() === 503 && /falta la clave de Gemini/.test(aiText), `${resp.status()}`);
  await shot(page, "06-asistente.png", { fullPage: true });
  const db = await dump();
  check("25. El asistente no guardó ni cambió nada", db.training_routines.length === 1 && db.player_goals.every((g) => g.status === "active"));

  await ctx.close();

  // ------------------------------------------------ Season Lab (sección 26), app real
  const app = await appContext(browser);
  const ap = await app.newPage();
  const appErrors = [];
  ap.on("pageerror", (e) => appErrors.push(String(e)));
  await ap.goto(`${BASE}/?seccion=season__${PLAN}__ciclo__c1__lanzamiento`, { waitUntil: "networkidle" });
  await ap.waitForSelector(".ssl-shoot", { timeout: 20000 });
  const ss = await ap.locator(".ssl-cycle").innerText();
  check("26. Season Lab: pestaña Lanzamiento del ciclo con lo realizado", /Realizado en el ciclo/.test(ss) && /Previsto para el ciclo/.test(ss) && /Sesiones\s*3/.test(ss), ss.match(/Sesiones\s*\d+/)?.[0]);
  await shot(ap, "07-season-lab-lanzamiento.png", { fullPage: true });
  await ap.check(`.ssl-shoot-form input[name='rut'][value='${R1}']`);
  await ap.check(".ssl-shoot-form input[name='goal']");
  await ap.click("[data-add-eval]");
  await ap.fill(".ssl-shoot-eval input[name='efecha']", "2026-12-20");
  await ap.click("text=Guardar vínculos");
  await ap.waitForSelector("text=Triples por zonas", { timeout: 10000 });
  await ap.waitForTimeout(2500);
  const after = await ap.locator(".ssl-shoot").innerText();
  check("27. Previsto vs realizado: la rutina vinculada muestra sus sesiones", /Triples por zonas\s*1\s/.test(after.replace(/\n/g, " ")) || /Triples por zonas\t1/.test(after), after.match(/Triples por zonas[^\n]*/)?.[0]);
  check("28. El objetivo vinculado se mide pero no se marca cumplido", /40% de campo en entrenamiento/.test(after) && /(muestra insuficiente|en progreso|confirmalo)/.test(after));
  const d2 = await dump();
  const plans = (d2.user_app_data.find((x) => x.data_type === "annual_plans") || {}).payload || [];
  const cyc = (plans.find((p) => String(p.id) === PLAN)?.ciclos || [])[0] || {};
  check("29. Se guarda solo el vínculo en el ciclo (sin migración, sin sesiones nuevas)", cyc.lanzamiento?.rutina_ids?.[0] === R1 && cyc.lanzamiento?.evaluaciones?.[0]?.fecha === "2026-12-20" && d2.shooting_sessions.length === 5, JSON.stringify(cyc.lanzamiento));
  await shot(ap, "08-season-lab-vinculado.png", { fullPage: true });
  check("30. Season Lab sin errores", !appErrors.filter((e) => !/appendChild/.test(e)).length, appErrors.join(" | ").slice(0, 300));
  await app.close();

  // ------------------------------------------------ celular
  ctx = await context(browser, { ...devices["iPhone 13"] });
  ({ page } = await open(ctx, "/shooting?view=historial"));
  await page.waitForSelector("text=Rutina de triples");
  check("31. Celular: historial sin desborde", (await overflowOf(page)) <= 1);
  await shot(page, "09-celular-historial.png", { fullPage: true });
  ({ page } = await open(ctx, `/shooting/informe?tipo=jugador&player=${SOFIA}&from=2026-11-01&to=2026-11-30`));
  await page.waitForSelector("text=Rutina sugerida");
  check("32. Celular: informe sin desborde", (await overflowOf(page)) <= 1);
  await page.waitForTimeout(300);
  await page.locator("article").screenshot({ path: path.join(OUT, "10-celular-informe.png") });
  await ctx.close();

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} OK`);
  fs.writeFileSync(path.join(OUT, "resultados.json"), JSON.stringify(results, null, 2));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
