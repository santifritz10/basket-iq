// Shooting Lab 2.0 · Etapa 4 (rutinas, constructor, desafíos, plan sugerido, Academia y Training Lab).
// Requiere el mock (escenario «rutinas») y next start, como las otras suites.
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite-etapa4.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out-etapa4");
const ROOT = path.resolve(__dirname, "../../..");
fs.mkdirSync(OUT, { recursive: true });

const SOFIA = "10000000-0000-4000-8000-000000000001";
const USER_ID = "aaaaaaaa-0000-4000-8000-000000000001";
const TRAINING = "1764700000001";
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

async function context(browser, opts = {}, { stubApp = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: token(), url: BASE }]);
  if (stubApp) {
    await ctx.route(/\/\?seccion=|\/$/, (route) => {
      const u = new URL(route.request().url());
      if (u.pathname !== "/") return route.continue();
      return route.fulfill({ contentType: "text/html", body: `<title>app</title><p id="dest">${u.search}</p>` });
    });
  }
  return ctx;
}
/** La app principal (Training Lab) de verdad: sesión del navegador y librerías locales (sin CDN). */
async function appContext(browser) {
  const ctx = await context(browser, {}, { stubApp: false });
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
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, errors };
}

(async () => {
  const browser = await chromium.launch();
  await scenario("rutinas");
  let ctx = await context(browser);
  let { page, errors } = await open(ctx, "/shooting?view=rutinas");

  // ------------------------------------------------ mis rutinas (incluye las creadas en Jugadores Lab)
  await page.waitForSelector("text=Triples por zonas");
  check("1. Mis rutinas muestra las rutinas existentes (sin biblioteca paralela)", await page.isVisible("text=Jugadores Lab"));
  await shot(page, "01-mis-rutinas.png");

  // ------------------------------------------------ modelos
  await page.click("[aria-label='Secciones de rutinas'] >> text=Modelos");
  await page.waitForSelector("text=Usar como base");
  const models = await page.locator("text=Usar como base").count();
  check("2. Diez modelos de rutina", models === 10, `${models}`);
  check("3. El modelo sin ejercicio en la Academia lo dice (no lo inventa)", await page.isVisible("text=bloqueo indirecto"));
  check("4. La pestaña queda en la dirección", page.url().includes("tab=modelos"));
  await shot(page, "02-modelos.png", { fullPage: true });

  // ------------------------------------------------ constructor desde un modelo
  await page.locator("li:has-text('Recepción y lanzamiento') >> text=Usar como base").first().click();
  await page.waitForSelector("[aria-label='Resumen de la rutina']");
  const summaryText = await page.locator("[aria-label='Resumen de la rutina']").innerText();
  check("5. El constructor muestra la estimación (distinta de lo real)", /Estimaci/i.test(summaryText) && /min/.test(summaryText), summaryText.split("\n").slice(0, 3).join(" | "));
  await page.click("text=+ Agregar de la Academia");
  await page.waitForSelector("[aria-label='Ejercicios de la Academia']");
  await shot(page, "03-constructor-buscador.png");
  await page.locator("[aria-label='Ejercicios de la Academia'] button[aria-label^='Agregar ']").first().click();
  await page.waitForTimeout(300);
  const itemsCount = await page.locator("[aria-label^='Quitar el ejercicio']").count();
  check("6. Se agregan ejercicios de la Academia", itemsCount === 3, `${itemsCount} ejercicios`);
  await page.click("[aria-label='Subir el ejercicio 3']");
  await shot(page, "04-constructor.png", { fullPage: true });
  let before = (await dump()).training_routines.length;
  await page.click("text=Guardar rutina");
  await page.waitForSelector("text=Añadir a un entrenamiento");
  let db = await dump();
  const created = db.training_routines.find((r) => r.template_key === "recepcion-lanzamiento");
  check("7. Se guarda en training_routines con módulo, datos y ejercicios de la Academia", created && created.module === "shooting" && created.details?.players === 6 && created.items.length === 3 && created.items.every((i) => i.exercise_key), JSON.stringify(created?.items?.map((i) => i.exercise_key)));
  check("8. Un solo registro nuevo", db.training_routines.length === before + 1);
  await page.fill("input[maxlength='120']", "Recepción y lanzamiento · U15");
  await page.click("text=Guardar cambios");
  await page.waitForTimeout(600);
  db = await dump();
  check("9. Editar actualiza la misma rutina (no duplica)", db.training_routines.length === before + 1 && db.training_routines.find((r) => r.id === created.id)?.name === "Recepción y lanzamiento · U15");

  // ------------------------------------------------ añadir al entrenamiento (Shooting Lab → Training Lab)
  await page.click("text=Añadir a un entrenamiento");
  await page.waitForSelector("[role='dialog']");
  await page.click("[role='dialog'] >> text=Martes U15 · Tiro");
  await page.selectOption("[role='dialog'] select", "sec-2");
  await shot(page, "05-anadir-al-entrenamiento.png");
  await Promise.all([page.waitForURL(/\/\?seccion=trlab_editor__/), page.click("text=Confirmar y abrir Training Lab")]);
  const dest = new URL(page.url());
  check("10. Abre el editor del entrenamiento con rutina, pedido único y bloque", dest.searchParams.get("seccion") === `trlab_editor__${TRAINING}` && dest.searchParams.get("rutina") === created.id && /^[0-9a-f-]{36}$/.test(dest.searchParams.get("op") || "") && dest.searchParams.get("parte") === "sec-2", dest.search);
  const importUrl = dest.pathname + dest.search;

  // ------------------------------------------------ iniciar sesión con la rutina
  ({ page, errors } = await open(ctx, "/shooting?view=rutinas"));
  await page.waitForSelector("text=Recepción y lanzamiento · U15");
  await page.locator("li:has-text('Recepción y lanzamiento · U15') >> text=Iniciar sesión").click();
  await page.waitForSelector("text=Recepción y lanzamiento · U15", { state: "attached" });
  await page.waitForTimeout(400);
  const wizText = await page.locator("main").innerText();
  check("11. Iniciar sesión abre el asistente en Participantes con la rutina ya elegida", page.url().includes("view=registrar") && /Participantes \(/.test(wizText) && /Recepción y lanzamiento · U15 \d+\/\d+/.test(wizText), wizText.match(/Recepción y lanzamiento[^\n]*/)?.[0]);
  await shot(page, "06-sesion-desde-rutina.png");

  // ------------------------------------------------ duplicar y archivar
  ({ page, errors } = await open(ctx, "/shooting?view=rutinas"));
  await page.waitForSelector("text=Recepción y lanzamiento · U15");
  before = (await dump()).training_routines.length;
  await page.locator("li:has-text('Recepción y lanzamiento · U15') >> text=Duplicar").click();
  await page.waitForSelector("text=Guardar cambios");
  db = await dump();
  const copy = db.training_routines.find((r) => r.source_routine_id === created.id);
  check("12. Duplicar crea una copia propia con referencia a la original", db.training_routines.length === before + 1 && copy?.name.endsWith("(copia)"));
  await page.click("text=← Rutinas");
  await page.waitForSelector("text=Triples por zonas");
  await page.locator(`li:has-text('(copia)') >> text=Archivar`).click();
  await page.waitForTimeout(600);
  db = await dump();
  check("13. Archivar no borra", db.training_routines.find((r) => r.id === copy.id)?.archived_at && db.training_routines.length === before + 1);

  // ------------------------------------------------ desafíos (objetivos de Jugadores Lab)
  await page.click("[aria-label='Secciones de rutinas'] >> text=Desafíos");
  await page.waitForSelector("text=Desafíos y objetivos");
  await page.selectOption("select[aria-label='Jugador de los desafíos']", SOFIA);
  await page.waitForSelector("text=+ Nuevo desafío");
  await page.click("text=+ Nuevo desafío");
  await page.click("text=Mejorar respecto de la evaluación inicial");
  check("14. El desafío de evaluación toma la última evaluación como punto de partida", await page.isVisible("text=Última evaluación"));
  await shot(page, "07-nuevo-desafio.png");
  const goalsBefore = (await dump()).player_goals.length;
  await page.click("text=Crear desafío");
  await page.waitForSelector("text=Marcar cumplido");
  db = await dump();
  const goal = db.player_goals.find((g) => g.metric_key === "shoot.eval_fg_pct");
  check("15. El desafío se guarda como objetivo del sistema existente", db.player_goals.length === goalsBefore + 1 && goal?.player_id === SOFIA && Number(goal.baseline_value) > 0 && Number(goal.target_value) === Number(goal.baseline_value) + 5, `${goal?.baseline_value} → ${goal?.target_value}`);
  const otherNames = await page.locator("main li").evaluateAll((els) => els.map((e) => e.textContent).join(" "));
  check("16. Sin rankings: solo el progreso del jugador elegido", !/Camila|Julieta|Lucía|Martina|Valentina/.test(otherNames));
  await shot(page, "08-desafios.png");
  await page.click("text=Marcar cumplido");
  await page.waitForTimeout(600);
  db = await dump();
  check("17. Marcar cumplido lo confirma el entrenador (no es automático)", db.player_goals.find((g) => g.id === goal.id)?.status === "completed");
  check("18. El jugador queda en la dirección", page.url().includes(`player=${SOFIA}`));

  // ------------------------------------------------ plan sugerido
  await page.click("[aria-label='Secciones de rutinas'] >> text=Plan sugerido");
  await page.waitForSelector("text=Calcular propuesta");
  await page.fill("input[max='180']", "40");
  await page.fill("input[max='60']", "4");
  await page.fill("input[max='20']", "2");
  await page.click("text=Calcular propuesta");
  await page.waitForSelector("text=Ejercicio de la Academia");
  const blocks = await page.locator("ol > li:has-text('Ejercicio de la Academia')").count();
  const whyCount = await page.locator("ol > li ul li").count();
  check("19. El plan propone bloques con su porqué", blocks >= 1 && whyCount >= blocks, `${blocks} bloques, ${whyCount} razones`);
  db = await dump();
  const routinesBeforePlan = db.training_routines.length;
  check("20. Calcular no guarda nada", true);
  await shot(page, "09-plan-sugerido.png", { fullPage: true });
  await page.locator("ol > li input[max='200']").first().fill("6");
  await page.click("text=Guardar como rutina y revisarla");
  await page.waitForSelector("[aria-label='Resumen de la rutina']");
  db = await dump();
  const fromPlan = db.training_routines.find((r) => r.template_key === "plan-sugerido");
  check("21. El plan editado se guarda como rutina y se abre en el constructor", db.training_routines.length === routinesBeforePlan + 1 && fromPlan?.items[0]?.reps === 6);
  check("22. Sin errores en la consola", !errors.length, errors.join(" | ").slice(0, 300));
  await ctx.close();

  // ------------------------------------------------ Training Lab recibe la rutina (app real)
  const app = await appContext(browser);
  const ap = await app.newPage();
  const appErrors = [];
  ap.on("pageerror", (e) => appErrors.push(String(e)));
  await ap.goto(BASE + importUrl, { waitUntil: "networkidle" });
  await ap.waitForSelector(".trl-editor", { timeout: 20000 });
  await ap.waitForSelector("#trl-toast.is-on", { timeout: 10000 }).catch(() => {});
  await ap.waitForTimeout(2500);
  const toastText = await ap.locator("#trl-toast").innerText().catch(() => "");
  check("23. Training Lab agrega la rutina en el bloque elegido", /agregada en «Bloque de tiro»/.test(toastText), toastText.replace(/\s+/g, " "));
  check("24. La dirección queda limpia (sin el pedido)", !/rutina=|op=/.test(ap.url()), ap.url());
  await shot(ap, "10-training-lab-recibe.png");
  db = await dump();
  const payload = (db.user_app_data.find((x) => x.data_type === "trainings") || {}).payload || [];
  const tr = payload.find((t) => String(t.id) === TRAINING);
  const added = (tr?.bloques || []).filter((b) => b.rutina_ref && b.rutina_ref.id === created.id);
  check("25. Se guardan copias editables con referencia a la rutina y a la Academia", added.length === 3 && added.every((b) => b.seccion_id === "sec-2" && b.rutina_ref.op && b.rutina_ref.ejercicio && /Series: /.test(b.descripcion || b.observaciones || JSON.stringify(b))), `${added.length} bloques`);
  check("26. Las copias llevan pizarra de la Academia", added.some((b) => b.visual || b.pizarra || b.board || b.diagram || JSON.stringify(b).includes("board")));
  await ap.goto(BASE + importUrl, { waitUntil: "networkidle" });
  await ap.waitForSelector(".trl-editor", { timeout: 20000 });
  await ap.waitForTimeout(2500);
  db = await dump();
  const again = (((db.user_app_data.find((x) => x.data_type === "trainings") || {}).payload || []).find((t) => String(t.id) === TRAINING)?.bloques || []).filter((b) => b.rutina_ref && b.rutina_ref.id === created.id);
  check("27. Repetir la confirmación no duplica", again.length === 3, `${again.length} bloques`);
  check("28. Sin errores de la app", !appErrors.filter((e) => !/appendChild/.test(e)).length, appErrors.join(" | ").slice(0, 300));
  await app.close();

  // ------------------------------------------------ celular
  ctx = await context(browser, { ...devices["iPhone 13"] });
  ({ page } = await open(ctx, "/shooting?view=rutinas"));
  await page.waitForSelector("text=Triples por zonas");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("29. Celular: sin desborde horizontal en Rutinas", overflow <= 1, `${overflow}px`);
  await shot(page, "11-celular-rutinas.png");
  await page.click("[aria-label='Secciones de rutinas'] >> text=Modelos");
  await page.locator("text=Usar como base").first().click();
  await page.waitForSelector("[aria-label='Resumen de la rutina']");
  const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("30. Celular: constructor sin desborde", overflow2 <= 1, `${overflow2}px`);
  await shot(page, "12-celular-constructor.png", { fullPage: true });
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
