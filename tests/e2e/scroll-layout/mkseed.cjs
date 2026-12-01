const S = require("../../../js/season-lab-core.js");
const T = require("../../../js/training-lab-core.js");
const U15 = require("../../../tests/fixtures/season-u15.cjs");
const p = S.normalizePlan(U15.plan());
const r = S.proposeStructure(p, { semanasPorCiclo: 4 });
p.periodos = r.periodos; p.ciclos = r.ciclos;
let t = T.newTraining({ nombre: "U15 · Sesión larga de prueba", fecha: "2027-03-08", hora: "18:30", categoria: "U15", duracion_objetivo: 120, objetivo: "Dribbling", estructura: "tecnico-tactica" }, { newId: 1900000000777 });
for (let i = 0; i < 14; i++) {
  const sec = t.secciones[i % t.secciones.length];
  t = T.addItem(t, T.customItem({ titulo: "Actividad " + (i + 1) + " con un nombre bastante largo para probar", duracion_minutos: 8 }), sec.id).training;
}
module.exports = { plans: [p], trainings: [t] };

