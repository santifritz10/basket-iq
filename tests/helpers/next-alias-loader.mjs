// Permite importar desde las pruebas módulos del servidor de Next:
// resuelve el alias «@/» a la raíz del repo y reemplaza «server-only» por un módulo vacío.
import { pathToFileURL } from "node:url";
import path from "node:path";

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname);

export async function resolve(specifier, context, next) {
  if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
  if (specifier.startsWith("@/")) {
    const file = path.join(ROOT, specifier.slice(2));
    return next(pathToFileURL(/\.\w+$/.test(file) ? file : `${file}.js`).href, context);
  }
  return next(specifier, context);
}
