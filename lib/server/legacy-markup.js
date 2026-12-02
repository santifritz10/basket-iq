import "server-only";

import { promises as fs } from "fs";
import path from "path";

function rewriteAssetPaths(html) {
  return html.replace(
    /(src|href)=["'](images|js|css)\/([^"']+)["']/gi,
    (_m, attr, folder, file) => `${attr}="/assets/${folder}/${file}"`
  );
}

export async function getLegacyBodyMarkup() {
  const sourcePath = path.resolve(process.cwd(), "index.html");
  const fullHtml = await fs.readFile(sourcePath, "utf8");
  const bodyMatch = fullHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) return "";

  const withoutScripts = bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, "");
  const withoutTechNotice = withoutScripts.replace(
    /<p class="auth-local-notice"[\s\S]*?<\/p>/gi,
    ""
  );
  return rewriteAssetPaths(withoutTechNotice).trim();
}

/**
 * Solo la barra lateral de la app (<aside class="sidebar">), tomada del mismo
 * index.html. Las pantallas de Next que viven dentro de la estructura principal
 * (Shooting Lab) la reutilizan: hay una sola fuente para el menú.
 */
export async function getLegacySidebarMarkup() {
  const body = await getLegacyBodyMarkup();
  const match = body.match(/<aside class="sidebar"[\s\S]*?<\/aside>/i);
  return match ? match[0] : "";
}
