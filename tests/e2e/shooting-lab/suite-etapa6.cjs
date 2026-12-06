// Shooting Lab 2.0 · Etapa 6 (validación): responsive en cinco tamaños, modo cancha táctil,
// accesibilidad (axe-core + teclado) y humo de los otros módulos que tocamos.
// Requiere el mock y next start, como las otras suites.
// Uso: BASE=http://127.0.0.1:3100 OUT=/ruta/capturas node tests/e2e/shooting-lab/suite-etapa6.cjs
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const MOCK = process.env.MOCK || "http://127.0.0.1:54321";
const OUT = process.env.OUT || path.join(__dirname, "out-etapa6");
const ROOT = path.resolve(__dirname, "../../..");
fs.mkdirSync(OUT, { recursive: true });
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const SOFIA = "10000000-0000-4000-8000-000000000001";
const USER_ID = "aaaaaaaa-0000-4000-8000-000000000001";
const PENDING = "20000000-0000-4000-8000-000000000003";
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
const token = () => fs.readFileSync(process.env.MOCK_LOG || "/tmp/mock.log", "utf8").match(/token (\S+)/)[1];

const SIZES = [
  { id: "escritorio", label: "Escritorio 1440", opts: { viewport: { width: 1440, height: 900 } } },
  { id: "notebook", label: "Notebook 1280×800", opts: { viewport: { width: 1280, height: 800 } } },
  { id: "tablet-h", label: "Tablet horizontal", opts: devices["iPad (gen 7) landscape"] },
  { id: "tablet-v", label: "Tablet vertical", opts: devices["iPad (gen 7)"] },
  { id: "celular", label: "Celular", opts: devices["iPhone 13"] },
  { id: "celular-chico", label: "Celular chico 360", opts: devices["Galaxy S9+"] ? { ...devices["Galaxy S9+"], viewport: { width: 360, height: 740 } } : { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } }
];
const PAGES = [
  { id: "inicio", url: "/shooting", wait: "text=Cada lanzamiento cuenta" },
  { id: "registrar", url: "/shooting?view=registrar", wait: "text=Nueva sesión de tiro" },
  { id: "analisis", url: `/shooting?view=analisis&player=${SOFIA}`, wait: "text=Procedencia" },
  { id: "rutinas", url: "/shooting?view=rutinas", wait: "text=Rutinas y desafíos" },
  { id: "plan", url: `/shooting?view=rutinas&tab=plan&player=${SOFIA}`, wait: "text=Plan de tiro sugerido" },
  { id: "historial", url: "/shooting?view=historial", wait: "text=Rutina de triples" },
  { id: "informe", url: `/shooting/informe?tipo=jugador&player=${SOFIA}&from=2026-11-01&to=2026-11-30`, wait: "text=Rutina sugerida" },
  { id: "perfil", url: `/players?player=${SOFIA}&tab=shooting`, wait: "text=Última sesión" },
  { id: "plantel", url: "/players", wait: "text=Sofía Pereyra" }
];

async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
  await ctx.addCookies([{ name: "bl_access_token", value: token(), url: BASE }]);
  return ctx;
}
async function appContext(browser, opts = {}) {
  const ctx = await context(browser, opts);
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
async function open(ctx, url, wait) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  if (wait) await page.waitForSelector(wait, { timeout: 15000 });
  await page.waitForTimeout(250);
  return { page, errors };
}
const overflowOf = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
/** Elementos más anchos que la ventana (para explicar un desborde). */
const wideOnes = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 && getComputedStyle(el).position !== "fixed")
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`)
      .join(", ")
  );
async function axe(page, selector = "main") {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(
    async (sel) => {
      const r = await window.axe.run(document.querySelector(sel) || document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, resultTypes: ["violations"] });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, target: v.nodes[0]?.target?.join(" ") }));
    },
    selector
  );
}

(async () => {
  const browser = await chromium.launch();
  const axeReport = {};

  // ------------------------------------------------ 1. Responsive: todas las áreas en seis tamaños
  await scenario("ecosistema");
  for (const size of SIZES) {
    const ctx = await context(browser, size.opts);
    const bad = [];
    const errs = [];
    for (const pg of PAGES) {
      const { page, errors } = await open(ctx, pg.url, pg.wait);
      const ov = await overflowOf(page);
      if (ov > 1) bad.push(`${pg.id} +${ov}px (${await wideOnes(page)})`);
      if (errors.length) errs.push(`${pg.id}: ${errors[0].slice(0, 120)}`);
      if (["inicio", "registrar", "analisis", "historial"].includes(pg.id)) await page.screenshot({ path: path.join(OUT, `${size.id}-${pg.id}.png`), fullPage: true });
      await page.close();
    }
    check(`${size.label}: ninguna pantalla desborda a lo ancho (${PAGES.length} pantallas)`, !bad.length, bad.join(" | "));
    check(`${size.label}: sin errores en la consola`, !errs.length, errs.join(" | "));
    await ctx.close();
  }

  // ------------------------------------------------ 1b. Jugadores Lab dentro de la estructura principal (como Shooting Lab)
  for (const size of [SIZES[0], SIZES[3], SIZES[4]]) {
    const ctx = await context(browser, size.opts);
    const { page, errors } = await open(ctx, "/players", "text=Sofía Pereyra");
    const h = await page.evaluate(() => {
      const side = document.querySelector(".bl-next-shell .sidebar");
      const active = side?.querySelector(".sidebar-submenu li.is-active");
      const head = document.querySelector("#content header");
      const brand = head?.querySelector("button");
      const tab = head?.querySelector("nav a[aria-current=page]");
      const other = head?.querySelector("nav a:not([aria-current])");
      const cs = (el) => (el ? getComputedStyle(el) : {});
      return {
        sidebar: Boolean(side) && side.getBoundingClientRect().height > 100,
        active: active?.textContent.trim() || null,
        brand: brand?.textContent.trim().replace(/\s+/g, " "),
        tab: tab?.textContent.trim(),
        underline: cs(other).textDecorationLine,
        otherBg: cs(other).backgroundColor,
        mains: document.querySelectorAll("main").length
      };
    });
    check(`${size.label}: Jugadores con la barra lateral de Basket Lab y su sección marcada`, h.sidebar && h.active === "Perfiles y evolución", JSON.stringify(h));
    check(`${size.label}: encabezado de Jugadores como el de Shooting Lab (nombre + áreas, sin estilos del navegador)`, h.brand === "Jugadores Lab" && h.tab === "Plantel" && h.underline === "none" && /rgba\(0, 0, 0, 0\)/.test(h.otherBg) && h.mains === 1, JSON.stringify(h));
    await page.click("#content header nav a:has-text('Comparar')");
    await page.waitForTimeout(300);
    check(`${size.label}: las áreas de Jugadores cambian la vista y la dirección`, /view=compare/.test(page.url()));
    check(`${size.label}: Jugadores sin errores`, !errors.length, errors.join(" | ").slice(0, 200));
    await page.goto(BASE + "/players", { waitUntil: "networkidle" });
    await page.waitForSelector("text=Sofía Pereyra");
    await page.screenshot({ path: path.join(OUT, `${size.id}-jugadores.png`) });
    await ctx.close();
  }

  // ------------------------------------------------ 2. Modo cancha: nunca se corta, controles táctiles grandes
  await scenario("pendiente");
  for (const size of SIZES) {
    const ctx = await context(browser, size.opts);
    const { page, errors } = await open(ctx, `/shooting?session=${PENDING}&cancha=1`, "[role=dialog][aria-label^='Modo cancha']");
    const m = await page.evaluate(() => {
      const d = document.querySelector("[role=dialog][aria-label^='Modo cancha']");
      // El modo cancha usa una grilla de zonas (no un dibujo): tiene que entrar entera a lo ancho.
      const court = d.querySelector("[aria-label=Zona]");
      const r = court.getBoundingClientRect();
      const btns = [...d.querySelectorAll("button")].filter((b) => b.offsetParent && !b.closest("[aria-hidden=true]"));
      const small = btns.filter((b) => {
        const br = b.getBoundingClientRect();
        return Math.min(br.width, br.height) < 44 && !b.closest("svg");
      });
      const main = [...d.querySelectorAll("button")].filter((b) => /Convertido|Fallado/.test(b.textContent));
      return {
        court: { top: r.top, left: r.left, bottom: r.bottom, right: r.right, w: r.width, h: r.height },
        vw: window.innerWidth,
        vh: window.innerHeight,
        scrollW: d.scrollWidth - d.clientWidth,
        small: small.map((b) => `${(b.getAttribute("aria-label") || b.textContent).trim().slice(0, 24)} ${Math.round(b.getBoundingClientRect().width)}×${Math.round(b.getBoundingClientRect().height)}`),
        mainBottom: Math.max(...main.map((b) => b.getBoundingClientRect().bottom)),
        mainMin: Math.min(...main.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)))
      };
    });
    const c = m.court;
    check(`${size.label}: las zonas entran completas a lo ancho (sin corte ni desborde)`, c.left >= -1 && c.right <= m.vw + 1 && c.w > 200 && m.scrollW <= 1, `${Math.round(c.w)}×${Math.round(c.h)} en ${m.vw}×${m.vh}`);
    check(`${size.label}: Convertido/Fallado visibles sin desplazar la pantalla`, m.mainBottom <= m.vh + 1, `borde inferior ${Math.round(m.mainBottom)} de ${m.vh}`);
    check(`${size.label}: Convertido/Fallado de al menos 44 px`, m.mainMin >= 44, `${Math.round(m.mainMin)} px`);
    if (size.opts.hasTouch) check(`${size.label}: todos los botones del modo cancha miden 44 px o más`, !m.small.length, m.small.slice(0, 5).join(" | "));
    check(`${size.label}: modo cancha sin errores`, !errors.length, errors.join(" | ").slice(0, 200));
    await page.screenshot({ path: path.join(OUT, `${size.id}-cancha.png`) });
    await ctx.close();
  }

  // ------------------------------------------------ 3. Accesibilidad (axe-core, WCAG 2.1 A/AA)
  await scenario("ecosistema");
  {
    const ctx = await context(browser);
    for (const pg of PAGES) {
      const { page } = await open(ctx, pg.url, pg.wait);
      axeReport[pg.id] = await axe(page, pg.id === "informe" ? "body" : "main");
      await page.close();
    }
    await scenario("pendiente");
    const { page } = await open(ctx, `/shooting?session=${PENDING}&cancha=1`, "[role=dialog][aria-label^='Modo cancha']");
    axeReport.cancha = await axe(page, "[role=dialog]");
    await page.close();
    await ctx.close();
    fs.writeFileSync(path.join(OUT, "axe.json"), JSON.stringify(axeReport, null, 2));
    Object.entries(axeReport).forEach(([id, v]) => {
      const grave = v.filter((x) => x.impact === "critical" || x.impact === "serious");
      check(`Accesibilidad ${id}: sin problemas graves (axe)`, !grave.length, grave.map((x) => `${x.id}×${x.n} ${x.target}`).join(" | ") || `${v.length} menores`);
    });
  }

  // ------------------------------------------------ 4. Teclado y resultados sin depender del color
  await scenario("pendiente");
  {
    const ctx = await context(browser);
    const { page, errors } = await open(ctx, "/shooting", "text=Cada lanzamiento cuenta");
    // Las áreas se recorren con Tab y se ve el foco.
    const nav = page.locator("nav button, nav a").filter({ hasText: "Historial" }).first();
    await nav.focus();
    const ring = await nav.evaluate((el) => {
      const s = getComputedStyle(el);
      return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
    });
    check("Teclado: el foco se ve en la navegación de Shooting Lab", ring);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    check("Teclado: Enter abre el área", /view=historial/.test(page.url()));

    await page.goto(`${BASE}/shooting?session=${PENDING}&cancha=1`, { waitUntil: "networkidle" });
    const court = page.locator("[role=dialog][aria-label^='Modo cancha']");
    await court.waitFor();
    const zone = court.locator("[aria-label=Zona] button").first();
    await zone.focus();
    await page.keyboard.press("Enter");
    const made = court.locator("button:has-text('Convertido')").first();
    await made.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => /Todo guardado/.test(document.querySelector("[role=dialog][aria-label^='Modo cancha'] header")?.textContent || ""), null, { timeout: 10000 });
    const logText = await court.innerText();
    check("Teclado: se registra un tiro sin mouse (zona + Convertido con Enter)", /Todo guardado/.test(logText));
    const pressed = await zone.evaluate((el) => el.getAttribute("aria-pressed") || el.getAttribute("aria-checked") || el.getAttribute("aria-current"));
    check("La zona elegida se anuncia (aria-pressed/checked), no solo con color", Boolean(pressed) && pressed !== "false", String(pressed));
    check("El resultado se lee en texto (Convertido/Fallado, %), no solo con color", /Convertido/.test(logText) && /%/.test(logText));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    check("Escape no borra lo registrado (el diálogo queda o pide confirmar)", !(await page.locator("text=Error").count()));
    check("Teclado: sin errores", !errors.length, errors.join(" | ").slice(0, 200));
    await ctx.close();
  }

  // ------------------------------------------------ 5. Humo de los módulos vecinos (app principal)
  await scenario("ecosistema");
  for (const size of [SIZES[0], SIZES[4]]) {
    const app = await appContext(browser, size.opts);
    for (const [label, sec, sel] of [
      ["Season Lab › ciclo › Lanzamiento", `season__${PLAN}__ciclo__c1__lanzamiento`, ".ssl-shoot"],
      ["Training Lab › Mis entrenamientos", "trlab_lista", "#content"],
      ["Academia › Biblioteca de ejercicios", "biblioteca_ejercicios", "#content"]
    ]) {
      const p = await app.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(`${BASE}/?seccion=${sec}`, { waitUntil: "networkidle" });
      const found = await p.waitForSelector(sel, { timeout: 20000 }).then(() => true, () => false);
      await p.waitForTimeout(800);
      const textLen = await p.evaluate((q) => (document.querySelector(q)?.innerText || "").trim().length, sel);
      const ov = await overflowOf(p);
      check(`${size.label} · ${label}: carga, sin desborde ni errores`, found && textLen > 80 && ov <= 1 && !errs.length, `${found && textLen > 80 ? "" : "no cargó "}${ov > 1 ? `+${ov}px ${await wideOnes(p)} ` : ""}${errs.join(" | ").slice(0, 160)}`);
      if (size.id === "celular") await p.screenshot({ path: path.join(OUT, `celular-app-${sec.split("__")[0]}.png`) });
      await p.close();
    }
    await app.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} OK`);
  fs.writeFileSync(path.join(OUT, "resultados.json"), JSON.stringify(results, null, 2));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
