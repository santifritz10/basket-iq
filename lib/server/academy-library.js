import "server-only";
import { ACADEMY_ARTICLES } from "@/lib/server/assistant/academy-registry";
import bibliotecaDominio from "@/js/academy-content/biblioteca-dominio.js";
import bibliotecaPase from "@/js/academy-content/biblioteca-pase.js";
import bibliotecaLanzamiento from "@/js/academy-content/biblioteca-lanzamiento.js";
import bibliotecaFinalizaciones from "@/js/academy-content/biblioteca-finalizaciones.js";
import bibliotecaPies from "@/js/academy-content/biblioteca-pies.js";
import bibliotecaPoste from "@/js/academy-content/biblioteca-poste.js";
import bibliotecaDefensa from "@/js/academy-content/biblioteca-defensa.js";
import bibliotecaRebote from "@/js/academy-content/biblioteca-rebote.js";
import fundBandeja from "@/js/academy-content/fund-bandeja.js";
import fundCatchShoot from "@/js/academy-content/fund-catch-shoot.js";
import fundCloseout from "@/js/academy-content/fund-closeout.js";
import fundCrossover from "@/js/academy-content/fund-crossover.js";
import fundExtension from "@/js/academy-content/fund-extension.js";
import fundFingerRoll from "@/js/academy-content/fund-finger-roll.js";
import fundLecturaPoste from "@/js/academy-content/fund-lectura-poste.js";
import fundPasePoste from "@/js/academy-content/fund-pase-poste.js";
import fundTrayectoria from "@/js/academy-content/fund-trayectoria.js";
import tl5Out from "@/js/academy-content/tl-5-out.js";
import tlAtaqueZona from "@/js/academy-content/tl-ataque-zona-2-3.js";
import tlBalance from "@/js/academy-content/tl-balance-defensivo.js";
import tlDrop from "@/js/academy-content/tl-drop.js";
import tlVentajas from "@/js/academy-content/tl-ventajas.js";
import BasketExercises from "@/js/exercises.js";
import { catalogFromArticles } from "@/lib/shooting/routines";

/**
 * Catálogo canónico de ejercicios de Basket Lab (los mismos módulos que carga
 * la app en app/page.js). Solo lectura: el servidor nunca copia ni reescribe
 * ejercicios, guarda referencias estables «artículo:ejercicio».
 * Al sumar una biblioteca nueva a app/page.js, sumala también acá.
 */
export const FUNDAMENTOS_ARTICLES = [
  bibliotecaDominio,
  bibliotecaPase,
  bibliotecaLanzamiento,
  bibliotecaFinalizaciones,
  bibliotecaPies,
  bibliotecaPoste,
  bibliotecaDefensa,
  bibliotecaRebote,
  fundBandeja,
  fundCatchShoot,
  fundCloseout,
  fundCrossover,
  fundExtension,
  fundFingerRoll,
  fundLecturaPoste,
  fundPasePoste,
  fundTrayectoria
];

const TACTICAL_LAB_ARTICLES = [tl5Out, tlAtaqueZona, tlBalance, tlDrop, tlVentajas];

/** Todos los artículos con ejercicios: valida cualquier clave de rutina o de trabajo planificado. */
export const LIBRARY_ARTICLES = [...ACADEMY_ARTICLES, ...TACTICAL_LAB_ARTICLES, ...FUNDAMENTOS_ARTICLES];

let shootingCatalog = null;
/** Ejercicios de las áreas relacionadas con el lanzamiento (se calcula una vez por proceso). */
export function getShootingCatalog() {
  if (!shootingCatalog) shootingCatalog = catalogFromArticles(FUNDAMENTOS_ARTICLES, BasketExercises);
  return shootingCatalog;
}
