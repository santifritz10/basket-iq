// Arnés: sirve el repo y simula la estructura de producción (Next envuelve el markup en un div).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const REPO = process.env.REPO || path.resolve(__dirname, "../../..");
const BASE = "http://localhost:" + (process.env.PORT || 8130);
const HERE = __dirname;

function prodHtml() {
  const full = fs.readFileSync(path.join(REPO, "index.html"), "utf8");
  const head = full.match(/<head[^>]*>([\s\S]*?)<\/head>/i)[1];
  const body = full.match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1];
  const scripts = body.match(/<script[\s\S]*?<\/script>/gi).join("\n");
  const markup = body.replace(/<script[\s\S]*?<\/script>/gi, "");
  return `<!doctype html><html lang="es"><head>${head}<style>${fs.readFileSync(path.join(REPO, "app/globals.css"), "utf8")}</style></head><body class="app-body"><div>${markup}</div>${scripts}<next-route-announcer style="position:absolute"></next-route-announcer></body></html>`;
}

async function open(opts = {}) {
  const browser = opts.browser || (await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] }));
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1920, height: 960 }, deviceScaleFactor: opts.dsf || 1, ...(opts.device || {}) });
  await ctx.route("https://cdn.jsdelivr.net/**", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(HERE, "fake-supabase.js")) }));
  await ctx.route("https://unpkg.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: "window.lucide={createIcons:function(){}};" }));
  await ctx.route(BASE + "/js/supabase-config.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(HERE, "supabase-config.js")) }));
  await ctx.route(BASE + "/app", (r) => r.fulfill({ contentType: "text/html", body: prodHtml() }));
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
  if (opts.seed) await ctx.addInitScript(opts.seed);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE + "/app");
  await page.waitForFunction(() => !document.getElementById("app-container").hidden && typeof loadContent === "function");
  await page.waitForTimeout(400);
  return { browser, ctx, page, errors };
}

async function metrics(page) {
  return page.evaluate(() => {
    const se = document.scrollingElement;
    const c = document.getElementById("content");
    const brand = document.querySelector(".sidebar-brand").getBoundingClientRect();
    const cont = document.querySelector(".container").getBoundingClientRect();
    return {
      docScrollTop: se.scrollTop, docScrollHeight: se.scrollHeight, vh: innerHeight,
      bodyScrollTop: document.body.scrollTop, bodyScrollH: document.body.scrollHeight,
      containerTop: Math.round(cont.top), containerBottom: Math.round(cont.bottom),
      brandTop: Math.round(brand.top),
      contentScrollTop: c.scrollTop, contentScrollH: c.scrollHeight, contentClientH: c.clientHeight,
      hOverflow: se.scrollWidth - innerWidth,
      bodyKids: [...document.body.children].filter((e) => e.tagName !== "SCRIPT").map((e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "") + ":" + getComputedStyle(e).position + ":" + Math.round(e.getBoundingClientRect().height))
    };
  });
}
module.exports = { open, metrics, BASE };
