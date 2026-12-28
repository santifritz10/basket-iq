// Descargar un entrenamiento cuando el navegador descarta las ventanas nuevas sin avisar.
// Uso: (cd <repo> && python3 -m http.server 8130) y luego: node tests/e2e/scroll-layout/descarga.cjs [carpeta-capturas]
const { open } = require("./harness.cjs");
const seed = require("./mkseed.cjs");
const OUT = process.argv[2];
const T = seed.trainings[0];
let failed = 0;
const check = (name, ok, info) => { if (!ok) failed++; console.log((ok ? "ok   " : "FAIL ") + name + (info ? "  " + JSON.stringify(info) : "")); };
// Corre también dentro del marco del documento: cuenta las impresiones de cada ventana.
const init = `localStorage.setItem("basketLab_entrenamientos", ${JSON.stringify(JSON.stringify(seed.trainings))});
window.open = function () { top.__opened = (top.__opened || 0) + 1; return null; };
window.print = function () { (top.__prints = top.__prints || []).push(document.title); };`;

(async () => {
  const { page, browser, errors } = await open({ seed: init, viewport: { width: 1366, height: 768 } });
  page.on("dialog", (d) => { errors.push("diálogo: " + d.message()); d.dismiss(); });
  await page.evaluate((id) => loadContent("trlab_editor__" + id), T.id);
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) await page.locator(".trl-lib button", { hasText: "Añadir" }).nth(i).click();
  const appTitle = await page.title();
  await page.locator("[data-pdf]").first().click();
  await page.locator(".trl-modal [data-ok]").click();
  const doc = page.frameLocator(".bl-print-frame");
  await doc.locator(".pr").first().waitFor();
  await page.waitForTimeout(600);
  const s = await page.evaluate(() => ({ prints: window.__prints || [], opened: window.__opened || 0, title: document.title }));
  check("Descargar muestra el documento y abre la impresión una vez, sin ventana nueva", s.prints.length === 1 && !s.opened, s);
  check("El título propone el nombre del PDF", s.title.includes(T.nombre), s.title);
  check("El documento tiene los ejercicios", (await doc.locator(".pr").count()) === T.bloques.length + 3);
  if (OUT) await page.screenshot({ path: OUT + "/visor-descarga.png" });
  await page.locator("[data-print-now]").click();
  check("«Imprimir o guardar» vuelve a imprimir el documento", (await page.evaluate(() => window.__prints)).length === 2);
  const dl = page.waitForEvent("download");
  await page.locator("[data-print-copy]").click();
  check("«Guardar una copia» baja un archivo", /\.html$/.test((await dl).suggestedFilename()), (await dl).suggestedFilename());
  await page.locator(".bl-print-modal [data-modal-x]").click();
  check("Al cerrar se restaura el título", (await page.title()) === appTitle);
  // Vista previa: no imprime sola.
  await page.locator("[data-pdf]").first().click();
  await page.locator("[data-dl-preview]").click();
  await doc.locator(".pr").first().waitFor();
  await page.waitForTimeout(400);
  check("Vista previa no imprime sola", (await page.evaluate(() => window.__prints)).length === 2);
  check("Sin errores en la página", !errors.length, errors);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
