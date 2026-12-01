// Pruebas de punta a punta del sistema de scroll y layout (sin Supabase real).
// Uso: (cd <repo> && python3 -m http.server 8130) y luego: node tests/e2e/scroll-layout/suite.cjs <carpeta-capturas>
// Pruebas visuales y funcionales del sistema de scroll/layout. Uso: node suite.cjs <carpeta-capturas> [etiqueta]
const { chromium, devices } = require("playwright");
const fs = require("fs");
const { open } = require("./harness.cjs");
const OUT = process.argv[2]; const TAG = process.argv[3] || "";
fs.mkdirSync(OUT, { recursive: true });
const seed = require("./mkseed.cjs");
const PID = seed.plans[0].id, CID = seed.plans[0].ciclos[1].id, TID = seed.trainings[0].id;
const seedFn = `(() => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded","1");
  localStorage.setItem("basketLab_planificacion_anual", ${JSON.stringify(JSON.stringify(seed.plans))});
  localStorage.setItem("basketLab_entrenamientos", ${JSON.stringify(JSON.stringify(seed.trainings))}); })()`;
const results = [];
const check = (name, ok, info) => { results.push({ name, ok: !!ok, info }); console.log((ok ? "ok   " : "FAIL ") + name + (info ? "  " + JSON.stringify(info) : "")); };
const shot = (page, n) => page.screenshot({ path: `${OUT}/${TAG}${n}.png` });
const st = (page) => page.evaluate(() => {
  const c = document.getElementById("content"); const brand = document.querySelector(".sidebar-brand").getBoundingClientRect();
  const top = document.querySelector(".trl-topbar"); const tr = top && top.getBoundingClientRect();
  return { body: document.body.scrollTop, doc: document.scrollingElement.scrollTop, brandTop: Math.round(brand.top), contTop: Math.round(document.querySelector(".container").getBoundingClientRect().top), contBottom: Math.round(document.querySelector(".container").getBoundingClientRect().bottom), vh: innerHeight,
    content: Math.round(c.scrollTop), topbarTop: tr ? Math.round(tr.top) : null, topbarBottom: tr ? Math.round(tr.bottom) : null,
    hOverflow: document.scrollingElement.scrollWidth - innerWidth, modalOpen: document.documentElement.classList.contains("bl-modal-open"), contentInlineOverflow: c.style.overflow };
});
const nav = async (page, r) => { await page.evaluate((r) => loadContent(r), r); await page.waitForTimeout(500); };
const shellOk = (s) => s.body === 0 && s.doc === 0 && s.contTop === 0 && s.hOverflow <= 1;

(async () => {
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  // ---------- Escritorio 1920x1080 ----------
  let { page, ctx, errors } = await open({ browser, viewport: { width: 1920, height: 1080 }, seed: seedFn });
  await nav(page, "dashboard"); await shot(page, "00-inicio-1920");
  // Caso 1: Training Lab directo
  await nav(page, "planificacion"); await shot(page, "01a-traininglab-inicio");
  await nav(page, "trlab_editor__" + TID); await page.waitForTimeout(500);
  let s = await st(page); check("C1 Training Lab directo: encabezado completo y sin corrimiento", shellOk(s) && s.topbarTop >= 0, s); await shot(page, "01-editor-directo-1920");
  // Bug de la captura: aviso + salto de foco
  await page.locator(".trl-lib button", { hasText: "Añadir" }).first().click(); await page.waitForTimeout(500);
  await page.evaluate(() => { const it = document.querySelectorAll(".trl-item"); it[it.length - 1].scrollIntoView({ block: "start" }); });
  await page.waitForTimeout(400); s = await st(page);
  check("Captura: tras un aviso y un salto de foco la app no se corre", shellOk(s) && s.brandTop > 0, s); await shot(page, "02-aviso-y-salto");
  // Caso 4: scroll de la biblioteca
  const lib = page.locator(".trl-lib"); const lb = await lib.boundingBox();
  await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2); await page.mouse.wheel(0, 900); await page.waitForTimeout(400);
  s = await st(page); const libTop = await page.evaluate(() => document.querySelector(".trl-lib").scrollTop);
  check("C4 Biblioteca se desplaza sola y el encabezado sigue visible", libTop > 0 && s.topbarTop >= 0 && shellOk(s), { libTop, ...s }); await shot(page, "04-biblioteca-scroll");
  const libBottom = await page.evaluate(() => { const r = document.querySelector(".trl-lib").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight }; });
  check("C4b Biblioteca empieza y termina dentro de la pantalla", libBottom.top >= 0 && libBottom.bottom <= libBottom.vh, libBottom);
  // Caso 8: muchos bloques: el último botón alcanzable
  await page.locator(".trl-addsec button").scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  const addVis = await page.locator(".trl-addsec button").boundingBox(); s = await st(page);
  check("C8 Entrenamiento largo: «Añadir bloque» alcanzable", addVis && addVis.y + addVis.height <= s.vh && shellOk(s), { y: addVis && addVis.y, ...s }); await shot(page, "08-muchos-bloques-final");
  // Menú contextual (se agrega al body)
  await page.locator(".trl-item [data-item-menu], .trl-item .trl-icon-btn").first().click().catch(() => {});
  await page.waitForTimeout(250);
  const menu = await page.evaluate(() => { const m = document.querySelector(".trl-menu"); if (!m) return null; const r = m.getBoundingClientRect(); return { pos: getComputedStyle(m).position, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight }; });
  check("Menú «…» se abre sobre la pantalla (fixed y visible)", menu && menu.pos === "fixed" && menu.top >= 0 && menu.bottom <= menu.vh, menu); await shot(page, "08b-menu");
  await page.keyboard.press("Escape");
  // Caso 2: desde Season Lab
  await nav(page, "season__" + PID + "__ciclo__" + CID + "__semanas");
  await page.evaluate(() => { document.getElementById("content").scrollTop = 700; }); await page.waitForTimeout(200);
  const seasonBefore = await page.evaluate(() => document.getElementById("content").scrollTop);
  await shot(page, "02a-season-semanas");
  const crear = page.locator("[data-create]").first();
  await crear.scrollIntoViewIfNeeded(); const seasonScrollAtClick = await page.evaluate(() => document.getElementById("content").scrollTop);
  await crear.click(); await page.waitForTimeout(900);
  s = await st(page); check("C2 Training Lab desde Season Lab: arriba de todo y sin corrimiento", shellOk(s) && s.topbarTop >= 0 && s.content === 0, s); await shot(page, "02-editor-desde-season");
  // Caso 3: volver
  await page.locator('.trl-topbar [aria-label^="Volver"]').first().click(); await page.waitForTimeout(700);
  const back = await page.evaluate(() => ({ top: document.getElementById("content").scrollTop, season: !!document.querySelector(".ssl-slot, [data-create]") })); s = await st(page);
  check("C3 Volver a Season Lab recupera la posición", back.season && Math.abs(back.top - seasonScrollAtClick) < 80 && shellOk(s), { back, seasonScrollAtClick, ...s }); await shot(page, "03-volver-season");
  // Caso 9 y 10
  await nav(page, "season__" + PID + "__mapa"); s = await st(page); check("C9 Mapa de temporada con 10 ciclos", shellOk(s), s); await shot(page, "09-mapa-temporada");
  await nav(page, "season__" + PID + "__contenidos");
  const mx = await page.evaluate(() => { const w = document.querySelector(".ssl-matrix-wrap, .ssl-gantt-wrap, .ssl-table-wrap"); if (!w) return null; const before = w.scrollLeft; w.scrollLeft = 400; return { cls: w.className, sw: w.scrollWidth, cw: w.clientWidth, left: w.scrollLeft, before }; });
  s = await st(page); check("C10 Matriz: desplazamiento horizontal local, sin desborde global", mx && (mx.sw <= mx.cw || mx.left > 0) && s.hOverflow <= 1, { mx, ...s }); await shot(page, "10-matriz");
  // Caso 5 y 6: modal desde la biblioteca de ejercicios
  await nav(page, "biblioteca_ejercicios"); await page.evaluate(() => { document.getElementById("content").scrollTop = 500; });
  for (let i = 0; i < 5; i++) {
    const b = page.getByRole("button", { name: "Añadir al entrenamiento" }).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(300);
    if (i === 0) await shot(page, "05-modal-anadir");
    const foot = await page.evaluate(() => { const ov = [...document.querySelectorAll(".bl-modal, .tb-modal")].pop(); if (!ov) return null; const btns = [...ov.querySelectorAll("button")]; const last = btns[btns.length - 1].getBoundingClientRect(); const card = ov.firstElementChild.getBoundingClientRect(); return { lastBottom: Math.round(last.bottom), cardTop: Math.round(card.top), cardBottom: Math.round(card.bottom), vh: innerHeight }; });
    if (i === 0) check("C15 Botones del modal visibles", foot && foot.lastBottom <= foot.vh && foot.cardTop >= 0, foot);
    await page.keyboard.press("Escape"); await page.waitForTimeout(250);
  }
  s = await st(page); check("C6 Abrir/cerrar el modal 5 veces deja todo limpio", !s.modalOpen && !s.contentInlineOverflow && shellOk(s), s);
  // C5: añadir de verdad desde la Academia
  const b5 = page.getByRole("button", { name: "Añadir al entrenamiento" }).first(); await b5.click(); await page.waitForTimeout(300);
  const confirm = page.locator(".bl-modal button.tb-btn--accent, .tb-modal button.tb-btn--accent").last(); await confirm.click().catch(() => {}); await page.waitForTimeout(500);
  await shot(page, "05b-anadido");
  const goT = page.locator(".bl-modal button, .tb-modal button", { hasText: /abrir|ir al entrenamiento|ver entrenamiento/i }).first();
  if (await goT.count()) { await goT.click(); await page.waitForTimeout(900); }
  s = await st(page); check("C5 Añadir desde la Academia y abrir el entrenamiento", shellOk(s) && !s.modalOpen && (s.topbarTop === null || s.topbarTop >= 0), s); await shot(page, "05c-editor-tras-academia");
  // Caso 7: navegar entre módulos con scroll
  const mods = ["dashboard", "fundamentos", "fund_area_dominio-balon", "tactical_lab", "tl_area_ataque", "planificacion", "trlab_calendario", "biblioteca_ejercicios", "planificacion_anual", "season__" + PID, "plays_library", "player_tracking", "shooting_training", "mi_progreso"];
  for (const m of mods) {
    await nav(page, m); s = await st(page);
    check("C7 " + m + ": abre arriba, sin corrimiento ni desborde", shellOk(s) && s.content === 0, s);
    await shot(page, "07-" + m.replace(/[^a-z0-9-]/gi, "_"));
    await page.evaluate(() => { document.getElementById("content").scrollTop = 600; });
  }
  // Caso 12: pizarra
  await page.evaluate(() => loadBoard()); await page.waitForTimeout(900); s = await st(page);
  const board = await page.evaluate(() => { const c = document.querySelector("canvas"); if (!c) return null; const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; });
  check("C12 Pizarra visible y sin corrimiento", board && board.w > 200 && shellOk(s), { board, ...s }); await shot(page, "12-pizarra");
  // Caso 14: recargar
  await nav(page, "trlab_editor__" + TID); await page.reload(); await page.waitForFunction(() => !document.getElementById("app-container").hidden); await page.waitForTimeout(800);
  s = await st(page); check("C14 Recargar después de navegar", shellOk(s), s);
  check("Sin errores de JavaScript (escritorio)", errors.length === 0, errors.slice(0, 3));
  await ctx.close();

  // ---------- Otros tamaños y zoom ----------
  const sizes = [["1600x900", { width: 1600, height: 900 }], ["1366x768", { width: 1366, height: 768 }], ["1280x720", { width: 1280, height: 720 }], ["zoom125-1536x864", { width: 1536, height: 864 }], ["zoom150-1280x720", { width: 1280, height: 720 }]];
  for (const [n, vp] of sizes) {
    ({ page, ctx } = await open({ browser, viewport: vp, seed: seedFn }));
    await nav(page, "trlab_editor__" + TID); await page.waitForTimeout(400); s = await st(page);
    check("C11 " + n + " editor: encabezado visible, sin corrimiento", shellOk(s) && (s.topbarTop === null || s.topbarTop >= 0) && s.contBottom === s.vh, s);
    await shot(page, "11-editor-" + n);
    if (n === "1280x720") {
      await page.evaluate(() => document.querySelectorAll(".sidebar-toggle[data-group]").forEach((t) => { const sub = document.getElementById(t.getAttribute("data-group")); if (sub && !sub.classList.contains("open")) t.click(); }));
      await page.waitForTimeout(500);
      const sb = await page.evaluate(() => { const n = document.querySelector(".sidebar-nav"); n.scrollTop = 1e5; const last = [...n.querySelectorAll("li, .sidebar-toggle")].pop().getBoundingClientRect(); const b = document.querySelector(".sidebar-brand").getBoundingClientRect(); return { navScroll: n.scrollTop, brandTop: Math.round(b.top), lastBottom: Math.round(last.bottom), vh: innerHeight, hScroll: n.scrollWidth - n.clientWidth }; });
      check("C16 Menú lateral con todo abierto: marca fija, navegación desplazable y último módulo alcanzable", sb.navScroll > 0 && sb.brandTop >= 0 && sb.lastBottom <= sb.vh && sb.hScroll <= 0, sb);
      await shot(page, "16-menu-lateral-abierto");
    }
    await nav(page, "planificacion"); await page.getByRole("button", { name: /nuevo entrenamiento/i }).first().click(); await page.waitForTimeout(400);
    const f = await page.evaluate(() => { const ov = [...document.querySelectorAll(".bl-modal, .tb-modal")].pop(); const btns = [...ov.querySelectorAll("button")]; const r = btns[btns.length - 1].getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: innerHeight }; });
    check("C15 " + n + " modal «Nuevo entrenamiento»: botón final visible", f.bottom <= f.vh, f);
    await ctx.close();
  }
  // Tablet y celular
  for (const [n, dev] of [["tablet", devices["iPad Mini"]], ["celular", devices["iPhone 13"]]]) {
    ({ page, ctx, errors } = await open({ browser, device: dev, seed: seedFn }));
    await nav(page, "dashboard"); await shot(page, "11-" + n + "-inicio");
    await nav(page, "trlab_editor__" + TID); await page.waitForTimeout(400);
    s = await st(page); check("C11 " + n + " editor sin desborde horizontal", s.hOverflow <= 1, s);
    const ct = await page.evaluate(() => Math.round(document.getElementById("content").getBoundingClientRect().top));
    check("C11 " + n + " al abrir una sección se ve su comienzo (no el menú)", ct <= 40 && ct >= -40, { contentTop: ct }); await shot(page, "11-" + n + "-editor");
    await nav(page, "season__" + PID + "__contenidos"); s = await st(page); check("C11 " + n + " Season Lab sin desborde horizontal", s.hOverflow <= 1, s); await shot(page, "11-" + n + "-season");
    await nav(page, "planificacion"); await page.getByRole("button", { name: /nuevo entrenamiento/i }).first().click(); await page.waitForTimeout(400);
    const f = await page.evaluate(() => { const ov = [...document.querySelectorAll(".bl-modal, .tb-modal")].pop(); const card = ov.firstElementChild.getBoundingClientRect(); const btns = [...ov.querySelectorAll("button")]; const r = btns[btns.length - 1].getBoundingClientRect(); return { cardTop: Math.round(card.top), bottom: Math.round(r.bottom), vh: innerHeight }; });
    check("C15 " + n + " modal: botón final visible", f.bottom <= f.vh && f.cardTop >= 0, f); await shot(page, "15-" + n + "-modal");
    await ctx.close();
  }
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(`${OUT}/${TAG}resultados.json`, JSON.stringify(results, null, 1));
  console.log(`\n${results.length - failed.length}/${results.length} ok`);
})();
