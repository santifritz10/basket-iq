/*
 * Basket Lab · Training Lab — documento para descargar (window.BasketTrainingPdf)
 *
 * Arma el HTML imprimible de un entrenamiento en cuatro formatos:
 *   "practica"  Práctica (el principal): nombre, tiempo, explicación y pizarras de cada ejercicio
 *   "completo"  Con todo el detalle: la ficha entera de cada ejercicio
 *   "resumen"   Resumen de cancha: una o dos hojas para tener a mano
 *   "informe"   Informe técnico: planificación, distribución y contenidos; la evaluación
 *               posterior y la duración real figuran como pendientes hasta que existan
 *
 * Es una función pura sobre (entrenamiento, opciones, entorno): no toca el DOM ni guarda nada.
 * El entorno (env) le pasa lo que vive en la app: Core, pizarras, jugadas, catálogo y textos.
 * Se prueba desde Node: tests/training-pdf.test.mjs.
 *
 * Opciones (todas tienen efecto real en el documento):
 *   pizarras       pizarras de los ejercicios de la Academia y jugadas adjuntas
 *   correcciones   errores frecuentes, cómo intervenir y qué observar (de la ficha del ejercicio)
 *   variantes      otras variantes y progresiones del ejercicio (la variante elegida sale siempre)
 *   observaciones  observaciones de cada ejercicio y notas generales del entrenador
 *   analisis       distribución del tiempo por bloque y por área (siempre incluida en el informe)
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketTrainingPdf = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    var FORMATS = {
        practica: { label: "Práctica", hint: "Corto, para imprimir: nombre, tiempo, explicación y pizarras de cada ejercicio." },
        completo: { label: "Con todo el detalle", hint: "Cada ejercicio con su explicación, organización, consignas, pizarras y observaciones." },
        resumen: { label: "Resumen de cancha", hint: "Una o dos hojas: horarios, ejercicios y consignas principales." },
        informe: { label: "Informe técnico", hint: "Planificación, distribución del tiempo y contenidos. La evaluación queda pendiente si todavía no existe." }
    };

    var OPTIONS = {
        pizarras: "Pizarras",
        correcciones: "Correcciones",
        variantes: "Otras variantes",
        observaciones: "Observaciones personales",
        analisis: "Análisis de la sesión",
        evaluacion: "Evaluación posterior"
    };

    var RATING_LABELS = { 1: "Muy floja", 2: "Floja", 3: "Regular", 4: "Buena", 5: "Muy buena" };
    var RESULT_LABELS = { logrado: "Logrado", parcial: "Parcialmente logrado", no_logrado: "No logrado", no_observado: "No observado" };

    // Qué opciones tienen sentido en cada formato y su valor inicial.
    var FORMAT_OPTIONS = {
        practica: { pizarras: true, observaciones: false },
        completo: { pizarras: true, correcciones: true, variantes: true, observaciones: true, analisis: false, evaluacion: true },
        resumen: { pizarras: false, observaciones: true },
        informe: { observaciones: true }
    };

    function defaults(format) {
        return Object.assign({}, FORMAT_OPTIONS[format] || FORMAT_OPTIONS.practica);
    }

    /** Opciones efectivas: solo las que aplican al formato, con sus valores por defecto. */
    function resolveOptions(format, given) {
        var base = defaults(format);
        given = given || {};
        Object.keys(base).forEach(function (k) { if (typeof given[k] === "boolean") base[k] = given[k]; });
        if (format === "informe") base.analisis = true;
        return base;
    }

    // Títulos que usa el resumen guardado en cada actividad de la Academia (exercises.js · buildBlock).
    var SNAPSHOT_HEADINGS = {
        "OBJETIVO PRINCIPAL": "objetivo",
        "OBJETIVOS SECUNDARIOS": "secundarios",
        "ADAPTACIÓN ELEGIDA": "adaptacion",
        "VARIANTE ELEGIDA": "variante",
        "ORGANIZACIÓN": "organizacion",
        "DESARROLLO": "desarrollo",
        "REGLAS": "reglas",
        "CONSIGNAS": "consignas",
        "MATERIALES": "materiales",
        "VARIANTES": "variantes",
        "OBSERVACIONES": "observaciones"
    };

    /**
     * Separa el texto guardado de una actividad en partes. Si no tiene los títulos conocidos
     * (actividad propia o entrenamiento anterior) queda todo en "texto", tal cual.
     */
    function parseSnapshot(text) {
        var out = { texto: [], fuente: "" };
        var current = "texto";
        var found = false;
        String(text || "").split(/\r?\n/).forEach(function (raw) {
            var line = raw.trim();
            if (SNAPSHOT_HEADINGS[line]) { current = SNAPSHOT_HEADINGS[line]; found = true; out[current] = out[current] || []; return; }
            if (/^Fuente: Basket Lab/.test(line)) { out.fuente = line; return; }
            if (!line) return;
            out[current] = out[current] || [];
            out[current].push(line.replace(/^•\s*/, ""));
        });
        out.estructurado = found;
        if (!found) out.texto = String(text || "").trim() ? [String(text || "").trim()] : [];
        return out;
    }

    function list(v) { return Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []; }

    /** Carga de trabajo de un ejercicio de preparación física (b.carga), en líneas y en una frase. */
    var LOAD_LABELS = [["t", "Tiempo de trabajo"], ["r", "Repeticiones"], ["s", "Series"], ["rec", "Recuperación"], ["i", "Intensidad"]];
    function loadLines(c) {
        if (!c || typeof c !== "object") return [];
        return LOAD_LABELS.filter(function (f) { return String(c[f[0]] || "").trim(); }).map(function (f) { return f[1] + ": " + String(c[f[0]]).trim(); });
    }
    function loadShort(c) {
        if (!c || typeof c !== "object") return "";
        var parts = [];
        // Series numéricas ("3", "2 a 3") se combinan con las repeticiones: "3 × 10". Si no, van tal cual.
        var num = /^\d+( a \d+)?$/.test(String(c.s || "").trim());
        if (num && c.r) parts.push(c.s + " × " + c.r);
        else {
            if (c.s) parts.push(num ? c.s + " series" : c.s);
            if (c.r) parts.push(c.r);
        }
        if (c.t) parts.push(c.t);
        if (c.rec) parts.push("rec. " + c.rec);
        if (c.i) parts.push(c.i);
        return parts.join(" · ");
    }
    function plainText(s) { return String(s == null ? "" : s).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[(S\d+)\]/g, "").trim(); }
    function cssString(s) { return '"' + String(s || "").replace(/["\\\n\r<>]/g, " ") + '"'; }
    function pct(part, total) { return total > 0 ? Math.round(part / total * 100) : 0; }

    /** Consignas principales para el resumen: las propias de esta sesión o, si no hay, las de la ficha. */
    function mainCues(b, snap, max) {
        var own = list(b.consignas_propias).map(String);
        var cues = own.length ? own : list(snap.consignas);
        return cues.slice(0, max || 3);
    }

    function build(ent, opts, env) {
        opts = opts || {};
        env = env || {};
        var format = FORMATS[opts.formato] ? opts.formato : "practica";
        var inc = resolveOptions(format, opts.incluir);
        var Core = env.Core;
        var esc = env.esc || function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
        var fmtDate = env.fmtDate || function (s) { return s || "—"; };
        var norm = Core ? Core.normalize(ent) : ent;
        var tl = Core ? Core.timeline(norm) : null;
        var items = (norm.bloques || []).slice();
        if (!Core) items.sort(function (a, b) { return (a.orden || 0) - (b.orden || 0); });
        var clockOf = {}, sectionOf = {};
        if (tl) tl.sections.forEach(function (s) {
            s.items.forEach(function (x) { clockOf[String(x.item.id)] = Core.fmtClock(x.start) + "–" + Core.fmtClock(x.end); sectionOf[String(x.item.id)] = s; });
        });
        var isPause = function (b) { return Core ? Core.isPause(b) : b && b.tipo_bloque === "pausa"; };
        var total = items.reduce(function (s, b) { return s + (Number(b.duracion_minutos) || 0); }, 0);
        var target = Number(ent.duracion_objetivo) || 0;
        var obj = ent.objetivos || {};
        var objList = [obj.principal].concat(list(obj.secundarios)).filter(Boolean);
        var cond = env.describeConditions ? env.describeConditions(ent) : "";
        var c = ent.condiciones || {};
        var exercisesCount = items.filter(function (b) { return !isPause(b); }).length;
        var docTitle = [ent.fecha || "", ent.nombre || "Entrenamiento", FORMATS[format].label].filter(Boolean).join(" · ");
        var sectionColor = function (s) { return Core && s ? Core.colorHex(s.section.color) : "#ff9800"; };

        // ---------- piezas comunes ----------
        function header() {
            var when = fmtDate(ent.fecha) + (ent.hora ? " · " + esc(ent.hora) : "");
            return '<header class="doc-head">' +
                (env.logo ? '<img class="doc-logo" src="' + esc(env.logo) + '" alt="Basket Lab" />' : "") +
                '<div class="doc-hgroup"><p class="doc-kicker">' + esc(FORMATS[format].label) + "</p>" +
                "<h1>" + esc(ent.nombre || "Entrenamiento") + "</h1>" +
                '<p class="doc-sub"><span class="doc-badge">' + esc(ent.categoria || "Sin categoría") + "</span>" +
                "<span>" + when + "</span><span>" + total + " min" + (target ? " de " + target + " planificados" : "") + "</span>" +
                (ent.lugar ? "<span>" + esc(ent.lugar) + "</span>" : "") + "</p>" +
                (env.coach ? '<p class="doc-coach">Entrenador/a: <strong>' + esc(env.coach) + "</strong></p>" : "") +
                "</div></header>";
        }

        function objetivosHtml(compact) {
            var extra = [];
            if (list(obj.contenidos).length) extra.push(["Contenidos", list(obj.contenidos).join(" · ")]);
            if (list(obj.reforzar).length) extra.push(["A reforzar", list(obj.reforzar).join(" · ")]);
            if (!objList.length && !extra.length) return compact ? "" : '<p class="muted">Sin objetivos cargados.</p>';
            return (objList.length ? '<ul class="obj">' + objList.map(function (x, i) { return "<li" + (i === 0 && obj.principal ? ' class="obj-main"' : "") + ">" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
                (compact ? "" : extra.map(function (r) { return '<p class="kv"><strong>' + esc(r[0]) + ":</strong> " + esc(r[1]) + "</p>"; }).join(""));
        }

        function cronologia() {
            if (!tl) return "";
            var secs = tl.sections.filter(function (s) { return s.minutes > 0; });
            if (!secs.length) return "";
            return '<div class="crono">' + secs.map(function (s) {
                return '<div class="crono-row"><span class="dot" style="background:' + sectionColor(s) + '"></span><span class="clock">' + Core.fmtClock(s.start) + "–" + Core.fmtClock(s.end) + "</span><strong>" + esc(s.section.nombre) + '</strong><span class="crono-min">' + s.minutes + " min · " + s.count + (s.count === 1 ? " ejercicio" : " ejercicios") + "</span></div>";
            }).join("") + "</div>";
        }

        function analisis() {
            var secs = tl ? tl.sections.filter(function (s) { return s.minutes > 0; }) : [];
            var topics = {}, own = 0, pauses = 0, academy = 0;
            items.forEach(function (b) {
                var m = Number(b.duracion_minutos) || 0;
                if (isPause(b)) { pauses += m; return; }
                var t = env.topicOf ? env.topicOf(b) : null;
                if (t) topics[t] = (topics[t] || 0) + m;
                if (b.academy_ref) academy += m; else own += m;
            });
            var tk = Object.keys(topics).sort(function (a, b) { return topics[b] - topics[a] || a.localeCompare(b); });
            var bars = function (rows) {
                return '<div class="bars">' + rows.map(function (r) {
                    return '<div class="bar-row"><span class="bar-label">' + esc(r[0]) + '</span><span class="bar"><span style="width:' + pct(r[1], total) + "%;background:" + (r[2] || "#ff9800") + '"></span></span><span class="bar-val">' + r[1] + " min · " + pct(r[1], total) + "%</span></div>";
                }).join("") + "</div>";
            };
            return '<div class="grid2">' +
                '<div><h3 class="h3">Por bloque</h3>' + (secs.length ? bars(secs.map(function (s) { return [s.section.nombre, s.minutes, sectionColor(s)]; })) : '<p class="muted">Sin bloques con minutos.</p>') + "</div>" +
                '<div><h3 class="h3">Por área de la Academia</h3>' + (tk.length ? bars(tk.map(function (k) { return [k, topics[k]]; })) : '<p class="muted">Ninguna actividad viene de la Academia.</p>') + "</div>" +
                "</div>" +
                '<p class="kv">Ejercicios de la Academia: <strong>' + academy + " min</strong> · Actividades propias: <strong>" + own + " min</strong>" + (pauses ? " · Pausas: <strong>" + pauses + " min</strong>" : "") + "</p>" +
                metodologia();
        }

        // Características metodológicas (fase 7): solo con los datos de cada ficha; lo demás, sin clasificar.
        function metodologia() {
            if (!Core || !Core.methodology || !env.methodInfo) return "";
            var m = Core.methodology(ent, env.methodInfo);
            if (!m.active) return "";
            var row = function (label, parts) {
                return "<tr><td>" + esc(label) + "</td>" + parts.map(function (p) { return "<td>" + esc(p[0]) + ": <strong>" + p[1] + " min</strong> (" + pct(p[1], m.active) + "%)</td>"; }).join("") + "</tr>";
            };
            var tipos = m.tipos.map(function (x) { return (env.taskTypeLabel ? env.taskTypeLabel(x.id) || x.id : x.id) + " " + x.minutes + " min"; });
            if (m.tipoNone) tipos.push("sin clasificar " + m.tipoNone + " min");
            return '<h3 class="h3">Características metodológicas</h3><table class="tbl"><tbody>' +
                row("Trabajo", [["Individual", m.work.individual], ["Colectivo", m.work.colectivo], ["Sin clasificar", m.work.none]]) +
                row("Oposición", [["Con", m.opposition.con], ["Sin", m.opposition.sin], ["Sin clasificar", m.opposition.none]]) +
                row("Toma de decisiones", [["En la ficha", m.decision.si], ["No figura", m.decision.no], ["Sin clasificar", m.decision.none]]) +
                '</tbody></table><p class="kv">Tipo de tarea: ' + esc(tipos.join(" · ")) + "</p>" +
                (m.presence.length ? '<p class="kv">Contenidos presentes (se superponen): ' + esc(m.presence.slice(0, 8).map(function (p) { return p.label + " " + p.minutes + " min"; }).join(" · ")) + "</p>" : "") +
                '<p class="muted">Datos de las fichas de la Academia. Sin porcentajes ideales: es para mirar la sesión, no para calificarla.</p>';
        }

        function notasGenerales() {
            var n = String(ent.notas_generales || "").trim();
            return n ? '<div class="note">' + esc(n) + "</div>" : '<p class="muted">Sin notas generales.</p>';
        }

        function boardHtml(b, max, width) {
            var bf = env.boardFrames ? env.boardFrames(b, max, width) : null;
            if (!bf || !bf.frames || !bf.frames.length) return "";
            var partial = bf.frames.length < bf.total;
            return '<div class="board"><p class="board-head"><strong>' + esc(bf.title) + "</strong> · pizarra del ejercicio" + (b.academy_ref && b.academy_ref.variant_label ? " (" + esc(b.academy_ref.variant_label) + ")" : "") + " · " + bf.total + (bf.total === 1 ? " paso" : " pasos") + (partial ? ", se muestran " + bf.frames.length : "") + "</p>" +
                '<div class="frames">' + bf.frames.map(function (f) {
                    return '<figure class="frame"><figcaption>Paso ' + f.n + (f.name ? " · " + esc(f.name) : "") + "</figcaption>" +
                        '<img src="' + f.src + '" alt="Paso ' + f.n + '" />' + (f.note ? "<p>" + esc(f.note) + "</p>" : "") + "</figure>";
                }).join("") + "</div>" +
                (partial ? '<ol class="seq">' + (bf.phases || []).map(function (p) { return "<li><strong>" + esc(p.name) + "</strong>" + (p.note ? ": " + esc(p.note) : "") + "</li>"; }).join("") + "</ol>" : "") +
                "</div>";
        }

        function field(title, lines, cls) {
            lines = list(lines);
            if (!lines.length) return "";
            return '<div class="field' + (cls ? " " + cls : "") + '"><h4>' + esc(title) + "</h4>" +
                (lines.length === 1 ? "<p>" + esc(lines[0]) + "</p>" : "<ul>" + lines.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") + "</div>";
        }

        function corrections(b) {
            var hit = env.exerciseFor ? env.exerciseFor(b) : null;
            var ex = hit && hit.ex;
            var out = "";
            if (!ex) return out;
            var errs = list(ex.errors).map(plainText), cors = list(ex.corrections).map(plainText);
            if (errs.length && errs.length === cors.length) {
                out += '<div class="field"><h4>Errores frecuentes y cómo intervenir</h4><table class="tbl"><thead><tr><th>Error</th><th>Intervención</th></tr></thead><tbody>' +
                    errs.map(function (e, i) { return "<tr><td>" + esc(e) + "</td><td>" + esc(cors[i]) + "</td></tr>"; }).join("") + "</tbody></table></div>";
            } else {
                out += field("Errores frecuentes", errs) + field("Correcciones", cors);
            }
            out += field("Qué observar", list(ex.evaluation).map(plainText));
            return out;
        }

        // ---------- formato completo ----------
        function exerciseCard(b, n) {
            var snap = parseSnapshot(b.descripcion);
            var sec = sectionOf[String(b.id)];
            var obs = String(b.observaciones || "").trim();
            var obsLines = list(snap.observaciones);
            if (obs && obsLines.join(" ").indexOf(obs) < 0) obsLines = obsLines.concat([obs]);
            var body = "";
            if (b.academy_ref && b.academy_ref.variant_label) body += '<p class="variant">' + esc(b.academy_ref.variant_label) + "</p>";
            if (loadLines(b.carga).length) body += field("Carga de trabajo" + (b.carga_edad ? " (" + b.carga_edad + ")" : ""), loadLines(b.carga), "field--load");
            if (snap.estructurado) {
                body += field("Objetivo", snap.objetivo) + field("Objetivos secundarios", snap.secundarios) +
                    field("Adaptación elegida", snap.adaptacion) + field("Variante elegida", snap.variante) +
                    field("Organización", snap.organizacion) + field("Desarrollo", snap.desarrollo) +
                    field("Reglas", snap.reglas) + field("Consignas", snap.consignas) + field("Materiales", snap.materiales) +
                    (snap.texto.length ? field("Notas", snap.texto) : "") +
                    (inc.variantes ? field("Otras variantes y progresiones", snap.variantes) : "");
            } else {
                body += snap.texto.length ? '<div class="field"><p class="pre">' + esc(snap.texto[0]) + "</p></div>" : '<p class="muted">Sin descripción.</p>';
            }
            if (list(b.consignas_propias).length) body += field("Tus consignas para esta sesión", list(b.consignas_propias).map(String));
            if (inc.correcciones) body += corrections(b);
            if (inc.observaciones && obsLines.length) body += field("Observaciones de esta sesión", obsLines, "field--obs");
            if (inc.pizarras) {
                var boards = boardHtml(b, 4, 900) + (env.playsHtml ? env.playsHtml(b) : "");
                if (boards) body += '<div class="boards">' + boards + "</div>";
            }
            if (snap.fuente) body += '<p class="source">' + esc(snap.fuente) + "</p>";
            return '<article class="ex">' +
                '<div class="ex-keep"><div class="ex-bar"><span class="ex-num">' + n + "</span>" +
                '<span class="ex-when">' + (clockOf[String(b.id)] || "") + (sec ? " · " + esc(sec.section.nombre) : "") + "</span>" +
                '<span class="ex-min">' + (Number(b.duracion_minutos) || 0) + " min</span></div>" +
                '<h3 class="ex-title">' + esc(b.titulo || "Sin título") + "</h3></div>" +
                body + "</article>";
        }

        function planCompleto() {
            var n = 0, last = null;
            var html = items.map(function (b) {
                var sec = sectionOf[String(b.id)];
                var head = "";
                if (sec && sec !== last) {
                    last = sec;
                    head = '<h2 class="sec" style="--c:' + sectionColor(sec) + '"><span class="dot" style="background:' + sectionColor(sec) + '"></span>' + esc(sec.section.nombre) + '<span class="sec-meta">' + Core.fmtClock(sec.start) + "–" + Core.fmtClock(sec.end) + " · " + sec.minutes + " min</span></h2>";
                }
                if (isPause(b)) return head + '<div class="pause"><span>' + (clockOf[String(b.id)] || "") + "</span><strong>" + esc(b.titulo || "Pausa") + "</strong><span>" + (Number(b.duracion_minutos) || 0) + " min</span></div>";
                n++;
                return head + exerciseCard(b, n);
            }).join("");
            return html || '<p class="muted">No hay actividades cargadas.</p>';
        }

        function infoGeneral() {
            var rows = [
                ["Equipo o categoría", ent.categoria || "—"],
                ["Fecha", fmtDate(ent.fecha) + (ent.hora ? " · " + ent.hora : "")],
                ["Duración", total + " min" + (target ? " (objetivo " + target + " min)" : "")],
                ["Ejercicios", String(exercisesCount)]
            ];
            if (ent.lugar) rows.push(["Lugar", ent.lugar]);
            if (ent.estado && Core && Core.statusLabel) rows.push(["Estado", Core.statusLabel(ent.estado)]);
            var mats = list(c.materiales).slice();
            if (c.balones != null && c.balones !== "") mats.push(c.balones + " balones");
            if (c.conos != null && c.conos !== "") mats.push(c.conos + " conos");
            if (c.otros) mats.push(c.otros);
            return '<div class="facts">' + rows.map(function (r) { return '<div class="fact"><span>' + esc(r[0]) + "</span><strong>" + esc(r[1]) + "</strong></div>"; }).join("") + "</div>" +
                (cond || c.restricciones ? '<p class="kv"><strong>Condiciones:</strong> ' + esc([cond, c.restricciones].filter(Boolean).join(" · ")) + "</p>" : "") +
                (mats.length ? '<p class="kv"><strong>Materiales:</strong> ' + esc(mats.join(" · ")) + "</p>" : "");
        }

        // ---------- formato práctica ----------
        /**
         * Solo la explicación. La ubicación la muestran las pizarras; si no hay, se suma la
         * organización para que se entienda cómo se arranca.
         */
        function shortText(b, hasBoard) {
            var snap = parseSnapshot(b.descripcion);
            if (!snap.estructurado) return snap.texto;
            var out = hasBoard ? [] : list(snap.organizacion);
            out = out.concat(list(snap.desarrollo), list(snap.adaptacion));
            return out.length ? out : list(snap.organizacion).concat(snap.texto);
        }

        function planPractica() {
            var n = 0, last = null;
            return items.map(function (b) {
                var sec = sectionOf[String(b.id)];
                var head = "";
                if (sec && sec !== last) {
                    last = sec;
                    head = '<h2 class="sec"><span class="dot" style="background:' + sectionColor(sec) + '"></span>' + esc(sec.section.nombre) + '<span class="sec-meta">' + sec.minutes + " min</span></h2>";
                }
                var min = (Number(b.duracion_minutos) || 0) + " min";
                if (isPause(b)) return head + '<div class="pause"><strong>' + esc(b.titulo || "Pausa") + "</strong><span>" + min + "</span></div>";
                n++;
                var imgs = [], tall = false;
                if (inc.pizarras) {
                    var bf = env.boardFrames ? env.boardFrames(b, "utiles", 480) : null;
                    if (bf && bf.frames) {
                        tall = !!bf.tall;
                        bf.frames.forEach(function (f, i) {
                            imgs.push('<figure><div class="pr-board"><img src="' + f.src + '" alt="Pizarra, paso ' + (i + 1) + '" /></div>' +
                                (bf.frames.length > 1 ? "<figcaption>" + (i + 1) + (f.name ? ". " + esc(f.name) : "") + "</figcaption>" : "") + "</figure>");
                        });
                    }
                    (env.playImages ? env.playImages(b, 480) : []).forEach(function (src) { imgs.push('<figure><img src="' + src + '" alt="Jugada adjunta" /></figure>'); });
                }
                // Una o dos pizarras van al costado del texto; más, en fila debajo.
                var boardsCls = "pr-boards" + (imgs.length > 4 || tall ? " pr-boards--5" : "");
                var variant = b.academy_ref && b.academy_ref.variant_label && !b.academy_ref.adaptation_id ? b.academy_ref.variant_label : "";
                var obs = inc.observaciones ? String(b.observaciones || "").trim() : "";
                return head + '<article class="pr' + (imgs.length > 2 ? " pr--row" : "") + '">' +
                    '<div class="pr-text"><h3 class="pr-title"><span>' + n + ". " + esc(b.titulo || "Sin título") + '</span><span class="pr-min">' + min + "</span></h3>" +
                    (variant ? '<p class="variant">' + esc(variant) + "</p>" : "") +
                    (loadShort(b.carga) ? '<p class="variant">' + esc(loadShort(b.carga)) + "</p>" : "") +
                    shortText(b, imgs.length > 0).map(function (x) { return '<p class="pre">' + esc(x) + "</p>"; }).join("") +
                    (obs ? '<p class="sum-obs">' + esc(obs) + "</p>" : "") + "</div>" +
                    (imgs.length ? '<div class="' + boardsCls + '">' + imgs.join("") + "</div>" : "") +
                    "</article>";
            }).join("") || '<p class="muted">No hay actividades cargadas.</p>';
        }

        // ---------- formato resumen ----------
        function planResumen() {
            var n = 0, last = null, rows = "";
            items.forEach(function (b) {
                var sec = sectionOf[String(b.id)];
                if (sec && sec !== last) {
                    last = sec;
                    rows += '<tr class="sum-sec"><td colspan="4"><span class="dot" style="background:' + sectionColor(sec) + '"></span>' + esc(sec.section.nombre) + ' <span class="sec-meta">' + sec.minutes + " min</span></td></tr>";
                }
                var clock = clockOf[String(b.id)] || "";
                if (isPause(b)) { rows += '<tr class="sum-pause"><td class="clock">' + clock + "</td><td colspan=\"2\">" + esc(b.titulo || "Pausa") + '</td><td class="min">' + (Number(b.duracion_minutos) || 0) + "’</td></tr>"; return; }
                n++;
                var snap = parseSnapshot(b.descripcion);
                var cues = mainCues(b, snap, 3);
                var obs = inc.observaciones ? String(b.observaciones || "").trim() : "";
                var thumb = inc.pizarras ? (function () { var bf = env.boardFrames ? env.boardFrames(b, 1, 420) : null; return bf && bf.frames.length ? '<img class="thumb" src="' + bf.frames[0].src + '" alt="Pizarra inicial" />' : ""; })() : "";
                var org = !cues.length && snap.organizacion ? snap.organizacion.slice(0, 1) : [];
                var fallback = !snap.estructurado && snap.texto.length ? [snap.texto[0].split(/\n/)[0].slice(0, 160)] : [];
                var lines = cues.length ? cues : org.length ? org : fallback;
                rows += "<tr><td class=\"clock\">" + clock + '</td><td class="sum-ex"><strong>' + n + ". " + esc(b.titulo || "Sin título") + "</strong>" +
                    (b.academy_ref && b.academy_ref.variant_label ? '<span class="variant">' + esc(b.academy_ref.variant_label) + "</span>" : "") +
                    (loadShort(b.carga) ? '<span class="variant">' + esc(loadShort(b.carga)) + "</span>" : "") + thumb + "</td>" +
                    '<td class="sum-cues">' + (lines.length ? "<ul>" + lines.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<span class="muted">—</span>') +
                    (obs ? '<p class="sum-obs">' + esc(obs) + "</p>" : "") + "</td>" +
                    '<td class="min">' + (Number(b.duracion_minutos) || 0) + "’</td></tr>";
            });
            return rows ? '<table class="sum"><thead><tr><th>Horario</th><th>Ejercicio</th><th>Consignas principales</th><th>Min</th></tr></thead><tbody>' + rows + "</tbody></table>" : '<p class="muted">No hay actividades cargadas.</p>';
        }

        // ---------- formato informe ----------
        function contenidos() {
            var rows = items.filter(function (b) { return !isPause(b); }).map(function (b, i) {
                var t = env.topicOf ? env.topicOf(b) : null;
                return "<tr><td>" + (i + 1) + "</td><td>" + esc(b.titulo || "Sin título") + (b.academy_ref && b.academy_ref.variant_label ? '<span class="variant">' + esc(b.academy_ref.variant_label) + "</span>" : "") + "</td><td>" + esc(t || (b.academy_ref ? "Academia" : "Actividad propia")) + '</td><td class="min">' + (Number(b.duracion_minutos) || 0) + "’</td></tr>";
            }).join("");
            return rows ? '<table class="tbl"><thead><tr><th>#</th><th>Ejercicio</th><th>Área</th><th>Min</th></tr></thead><tbody>' + rows + "</tbody></table>" : '<p class="muted">No hay ejercicios cargados.</p>';
        }

        function observacionesInforme() {
            var per = items.filter(function (b) { return !isPause(b) && String(b.observaciones || "").trim(); }).map(function (b) {
                return "<li><strong>" + esc(b.titulo || "Sin título") + ":</strong> " + esc(String(b.observaciones).trim()) + "</li>";
            }).join("");
            return notasGenerales() + (per ? '<h3 class="h3">Por ejercicio</h3><ul class="obj">' + per + "</ul>" : "");
        }

        // ---------- ejecución y evaluación posterior (modo cancha) ----------
        var ev = ent.evaluacion && typeof ent.evaluacion === "object" ? ent.evaluacion : null;
        var realMin = Core && Core.realMinutesOf ? Core.realMinutesOf(ent) : (ev && Number(ev.duracion_real_min) > 0 ? Number(ev.duracion_real_min) : null);
        var realOrigin = ev && ev.duracion_real_min && ev.duracion_real_origen === "manual" ? "cargada a mano" : "medida con el cronómetro";
        var exSum = Core && Core.executionSummary && ent.ejecucion ? Core.executionSummary(ent, Date.now()) : null;
        var titleOf = function (id) { var b = items.filter(function (x) { return String(x.id) === String(id); })[0]; return b ? b.titulo || "Sin título" : null; };
        var idsDone = ev && Array.isArray(ev.realizados) ? ev.realizados : exSum ? exSum.done : null;
        var idsSkip = ev && Array.isArray(ev.omitidos) ? ev.omitidos : exSum ? exSum.skipped : null;

        function realHtml() {
            if (realMin == null) return '<p class="pending">Sin registrar. Este documento muestra la duración planificada (' + total + " min).</p>";
            var diff = realMin - total;
            var exec = "";
            if (idsDone || idsSkip) {
                var names = function (ids) { return (ids || []).map(titleOf).filter(Boolean).map(esc).join(", "); };
                exec = "<p>Ejercicios realizados: <strong>" + (idsDone ? idsDone.length : 0) + "</strong>" + (idsDone && idsDone.length ? " (" + names(idsDone) + ")" : "") + "</p>" +
                    (idsSkip && idsSkip.length ? "<p>Omitidos: <strong>" + idsSkip.length + "</strong> (" + names(idsSkip) + ")</p>" : "");
            }
            return "<p>Real: <strong>" + realMin + " min</strong>, " + realOrigin + ". Planificado: " + total + " min" + (diff ? " (" + (diff > 0 ? "+" : "") + diff + " min)" : "") + ".</p>" + exec;
        }

        function evaluationHtml() {
            if (!ev) return '<p class="pending">Pendiente: todavía no hay una evaluación registrada para esta sesión.</p>';
            var objs = Array.isArray(ev.objetivos) ? ev.objetivos : [];
            var text = function (label, v) { return String(v || "").trim() ? '<h3 class="h3">' + label + '</h3><p class="pre">' + esc(String(v).trim()) + "</p>" : ""; };
            return "<p>Valoración general: <strong>" + (RATING_LABELS[ev.valoracion] ? esc(RATING_LABELS[ev.valoracion]) : "sin valorar") + "</strong>" + (ev.fecha ? ' <span class="muted">· evaluada el ' + esc(fmtDate(String(ev.fecha).slice(0, 10))) + "</span>" : "") + "</p>" +
                (objs.length ? '<table class="tbl"><thead><tr><th>Objetivo</th><th>Resultado</th></tr></thead><tbody>' + objs.map(function (o) {
                    return "<tr><td>" + esc(o.texto || "") + "</td><td>" + esc(RESULT_LABELS[o.resultado] || RESULT_LABELS.no_observado) + "</td></tr>";
                }).join("") + "</tbody></table>" : "") +
                text("Dificultades observadas", ev.dificultades) +
                text("Aspectos positivos", ev.positivos) +
                (inc.observaciones ? text("Observaciones personales", ev.observaciones) : "");
        }

        function retomarHtml() {
            if (ev && String(ev.retomar || "").trim()) return '<p class="pre">' + esc(String(ev.retomar).trim()) + "</p>";
            return '<p class="pending">' + (ev ? "No se anotaron contenidos a retomar." : "Pendiente: se completan con la evaluación posterior.") + "</p>";
        }

        function section(title, body, extraClass) {
            return '<section class="block' + (extraClass ? " " + extraClass : "") + '"><h2 class="block-title">' + esc(title) + "</h2>" + body + "</section>";
        }

        var main = "";
        if (format === "practica") {
            main = planPractica() +
                (inc.observaciones && String(ent.notas_generales || "").trim() ? section("Notas", notasGenerales()) : "");
        } else if (format === "completo") {
            main = section("Información general", infoGeneral()) +
                section("Objetivos", objetivosHtml(false)) +
                (cronologia() ? section("Cronología", cronologia()) : "") +
                (inc.analisis ? section("Análisis de la sesión", analisis()) : "") +
                section("Plan de la sesión · " + exercisesCount + (exercisesCount === 1 ? " ejercicio" : " ejercicios"), planCompleto(), "block--plan") +
                (inc.observaciones ? section("Notas generales", notasGenerales()) : "") +
                (ev && inc.evaluacion !== false ? section("Duración real", realHtml()) + section("Evaluación posterior", evaluationHtml()) + section("Aspectos a retomar", retomarHtml()) : "");
        } else if (format === "resumen") {
            var o = objetivosHtml(true);
            main = (o || cronologia() ? '<div class="grid2 sum-top">' + (o ? '<div><h2 class="block-title">Objetivos</h2>' + o + "</div>" : "") + (cronologia() ? '<div><h2 class="block-title">Cronología</h2>' + cronologia() + "</div>" : "") + "</div>" : "") +
                planResumen() +
                (inc.observaciones && String(ent.notas_generales || "").trim() ? section("Notas", notasGenerales()) : "");
        } else {
            main = section("Planificación", infoGeneral() + cronologia()) +
                section("Objetivos", objetivosHtml(false)) +
                section("Distribución metodológica", analisis()) +
                section("Contenidos trabajados", contenidos()) +
                section("Duración real", realHtml()) +
                section("Evaluación posterior", evaluationHtml()) +
                (inc.observaciones ? section("Observaciones", observacionesInforme()) : "") +
                section("Aspectos a retomar", retomarHtml());
        }

        var footerLeft = cssString("Basket Lab · " + (ent.nombre || "Entrenamiento"));
        return "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n" +
            "<title>" + esc(docTitle) + "</title>\n<style>" + css(footerLeft) + "</style>\n</head>\n<body class=\"fmt-" + format + "\">\n" +
            (opts.offline ? '<div class="preview-bar"><span>Copia para usar sin conexión · ' + esc(env.generatedAt || "") + '</span><button type="button" onclick="window.print()">Imprimir</button></div>' : opts.preview ? '<div class="preview-bar"><span>Vista previa · ' + esc(FORMATS[format].label) + '</span><button type="button" onclick="window.print()">Descargar</button></div>' : "") +
            '<div class="page">' + header() + main +
            '<footer class="doc-foot"><span>Basket Lab · By Coach Fritz</span><span>Generado: ' + esc(env.generatedAt || "") + "</span></footer>" +
            (opts.offline ? '<p class="hint">Copia guardada en este dispositivo: se abre sin internet. Los cambios que hagas en Basket Lab no se actualizan acá; descargá una copia nueva si cambiás la sesión.</p>' : '<p class="hint">Se abre el diálogo de impresión: en «Destino» elegí <strong>Guardar como PDF</strong>.</p>') +
            "</div>\n" +
            (opts.preview || opts.offline ? "" : "<script>window.addEventListener('load', function () { setTimeout(function () { window.focus(); window.print(); }, 150); });<\/script>") +
            "\n</body>\n</html>";
    }

    function css(footerLeft) {
        return [
            ":root{--ink:#111827;--muted:#5b6472;--line:#e5e7eb;--soft:#f8f9fb;--accent:#ff9800;--deep:#c2410c}",
            "*{box-sizing:border-box}",
            "body{margin:0;padding:28px;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;color:var(--ink);background:#fff;font-size:13px;line-height:1.45}",
            ".page{max-width:860px;margin:0 auto}",
            ".doc-head{display:flex;gap:18px;align-items:center;padding-bottom:14px;border-bottom:3px solid var(--accent)}",
            ".doc-logo{width:68px;height:68px;flex:0 0 auto;object-fit:contain}",
            ".doc-hgroup{min-width:0}",
            ".doc-kicker{margin:0;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--deep)}",
            "h1{margin:2px 0 0;font-size:24px;line-height:1.15;letter-spacing:-.01em}",
            ".doc-sub{margin:8px 0 0;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;color:var(--muted);font-size:13px}",
            ".doc-badge{padding:3px 10px;border-radius:999px;border:1px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:700;font-size:12px}",
            ".doc-coach{margin:6px 0 0;color:var(--muted);font-size:12px}",
            ".block{margin-top:18px}",
            ".block-title{margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--deep);break-after:avoid;page-break-after:avoid}",
            ".h3{margin:4px 0 6px;font-size:12.5px;font-weight:700;break-after:avoid}",
            ".facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}",
            ".fact{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--soft)}",
            ".fact span{display:block;font-size:11px;color:var(--muted)}",
            ".fact strong{font-size:13px}",
            ".kv{margin:8px 0 0}",
            ".obj{margin:0;padding-left:18px}",
            ".obj li{margin:2px 0}",
            ".obj-main{font-weight:700}",
            ".muted{color:var(--muted);font-style:italic;margin:0}",
            ".pending{margin:0;padding:8px 12px;border-left:3px solid #94a3b8;background:var(--soft);color:#334155}",
            ".note{white-space:pre-wrap;padding:10px 12px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a}",
            ".dot{display:inline-block;width:10px;height:10px;border-radius:999px;flex:0 0 auto;margin-right:6px;vertical-align:middle}",
            ".crono{display:grid;gap:4px}",
            ".crono-row{display:flex;align-items:center;gap:8px}",
            ".clock{font-variant-numeric:tabular-nums;color:var(--muted);font-weight:700;white-space:nowrap}",
            ".crono-row .clock{min-width:92px}",
            ".crono-min{margin-left:auto;color:var(--muted);font-size:12px}",
            ".grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}",
            ".bars{display:grid;gap:5px}",
            ".bar-row{display:grid;grid-template-columns:130px 1fr 92px;gap:8px;align-items:center;font-size:12px}",
            ".bar-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
            ".bar{height:8px;border-radius:4px;background:#eef0f3;overflow:hidden}",
            ".bar span{display:block;height:100%;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
            ".bar-val{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums}",
            ".sec{display:flex;align-items:center;margin:20px 0 10px;padding-bottom:5px;border-bottom:2px solid var(--line);font-size:15px;break-after:avoid;page-break-after:avoid}",
            ".sec-meta{margin-left:auto;color:var(--muted);font-size:12px;font-weight:700}",
            ".block--plan .sec:first-of-type{margin-top:4px}",
            ".ex{margin:0 0 14px;border:1px solid #fdba74;border-left:4px solid var(--accent);border-radius:10px;padding:0 14px 12px}",
            ".ex-keep{break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}",
            ".ex-bar{display:flex;align-items:center;gap:10px;margin:0 -14px;padding:8px 14px;border-bottom:1px solid #fed7aa;background:#fff7ed;border-radius:9px 9px 0 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
            ".ex-num{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:999px;border:2px solid var(--accent);color:var(--deep);font-weight:800;font-size:12px}",
            ".ex-when{color:#7c2d12;font-weight:700;font-size:12px}",
            ".ex-min{margin-left:auto;font-weight:800;color:var(--deep);font-size:14px}",
            ".ex-title{margin:10px 0 4px;font-size:16px}",
            ".variant{display:block;margin:0 0 6px;font-size:12px;font-weight:700;color:#9a3412}",
            ".field{margin:8px 0 0;break-inside:avoid;page-break-inside:avoid}",
            ".field h4{margin:0 0 2px;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}",
            ".field p{margin:0}",
            ".field ul{margin:0;padding-left:18px}",
            ".field--obs{padding:8px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a}",
            ".pre{white-space:pre-line}",
            ".source{margin:10px 0 0;font-size:11px;color:var(--muted)}",
            ".tbl{width:100%;border-collapse:collapse;font-size:12px}",
            ".tbl th,.tbl td{border:1px solid var(--line);padding:5px 7px;text-align:left;vertical-align:top}",
            ".tbl th{background:var(--soft);font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}",
            ".tbl tr{break-inside:avoid;page-break-inside:avoid}",
            ".boards{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line)}",
            ".board,.bloquePdfPlay{margin-top:8px}",
            ".board-head{margin:0 0 6px;font-size:12px;color:#1e3a5f;break-after:avoid}",
            ".frames,.bloquePdfPlaySteps{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
            ".frame{margin:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff;break-inside:avoid;page-break-inside:avoid}",
            ".frame figcaption,.bloquePdfPlayStepNum{display:block;padding:4px 8px;font-size:11px;font-weight:700;color:#1e3a5f;background:#eef4fb;border-bottom:1px solid var(--line);-webkit-print-color-adjust:exact;print-color-adjust:exact}",
            ".frame img,.bloquePdfPlayStep img{display:block;width:100%;height:auto}",
            ".frame p{margin:0;padding:5px 8px;font-size:11.5px}",
            ".seq{margin:6px 0 0 18px;padding:0;font-size:11.5px}",
            ".bloquePdfPlayHead{display:flex;gap:8px;align-items:baseline;margin-bottom:4px;font-size:12.5px;color:#1e3a5f;break-after:avoid}",
            ".bloquePdfPlayMeta{font-size:11px;color:var(--muted)}",
            ".bloquePdfPlayDesc{margin:0 0 6px;font-size:12px;white-space:pre-wrap}",
            ".bloquePdfPlayStep{border:1px solid var(--line);border-radius:8px;overflow:hidden;break-inside:avoid;page-break-inside:avoid}",
            ".bloquePdfPlayEmpty{margin:0;color:var(--muted);font-style:italic}",
            ".pause{display:flex;gap:12px;align-items:center;margin:0 0 12px;padding:7px 12px;border:1px dashed #cbd5e1;border-radius:8px;break-inside:avoid}",
            ".pause span:last-child{margin-left:auto;font-weight:700}",
            ".sum-top{margin:14px 0 4px;grid-template-columns:1fr 1.35fr}",
            ".sum-top .crono-row strong{white-space:nowrap}",
            ".sum-top .crono-row .clock{min-width:84px}",
            ".sum{width:100%;margin-top:12px;border-collapse:collapse;font-size:12.5px}",
            ".sum th{padding:6px 8px;border-bottom:2px solid var(--accent);text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}",
            ".sum td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}",
            ".sum tr{break-inside:avoid;page-break-inside:avoid}",
            ".sum .min{text-align:right;font-weight:800;white-space:nowrap}",
            ".sum-ex{width:36%}",
            ".sum-ex .variant{margin:2px 0 0;font-weight:600}",
            ".sum-cues ul{margin:0;padding-left:16px}",
            ".sum-obs{margin:4px 0 0;font-size:11.5px;color:#92400e}",
            ".sum-sec td{padding-top:12px;font-weight:800;border-bottom:1px solid #fed7aa;color:#7c2d12;break-after:avoid;page-break-after:avoid}",
            ".sum-pause td{color:var(--muted);font-style:italic}",
            ".thumb{display:block;width:150px;max-width:100%;height:auto;margin-top:6px;border:1px solid var(--line);border-radius:6px}",
            ".pr{display:flex;gap:14px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);break-inside:avoid;page-break-inside:avoid}",
            ".pr-text{flex:1 1 auto;min-width:0}",
            ".pr-text p{margin:0 0 3px}",
            ".pr-title{display:flex;justify-content:space-between;gap:10px;margin:0 0 3px;font-size:14px}",
            ".pr-min{flex:0 0 auto;color:var(--deep)}",
            ".pr--row{display:block}",
            ".pr-boards{--w:156px;flex:0 0 auto;display:flex;flex-wrap:wrap;gap:6px 8px}.pr-boards--5{--w:129px}",
            ".pr--row .pr-boards{margin-top:5px}",
            ".pr-boards figure{margin:0;width:var(--w)}.pr-boards figcaption{font-size:10px;line-height:1.25;color:var(--muted)}",
            ".pr-boards img{display:block;width:100%;height:auto;border-radius:4px}",
            // La pizarra de la app trae un marco oscuro: se recorta para que la cancha se vea más grande.
            ".pr-board{overflow:hidden;border-radius:4px}.pr-board img{width:112%;max-width:none;margin:-6% -6% -2.5%}",
            ".fmt-practica .doc-head{padding-bottom:8px}.fmt-practica .doc-logo{width:46px;height:46px}.fmt-practica .doc-kicker{display:none}.fmt-practica h1{font-size:20px}.fmt-practica .doc-sub{margin-top:4px}",
            "@media print{.fmt-practica .doc-foot{display:none}}",
            ".fmt-practica .sec{margin:12px 0 2px;font-size:13px}.fmt-practica .pause{margin:8px 0;padding:4px 10px}",
            ".doc-foot{margin-top:22px;padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;color:var(--muted);font-size:11.5px}",
            ".hint{margin-top:12px;padding:8px 12px;border:1px dashed #cbd5e1;border-radius:8px;color:var(--muted);font-size:12px}",
            ".preview-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:10px;margin:-28px -28px 18px;padding:10px 28px;background:#1f2937;color:#fff;font-size:13px}",
            ".preview-bar button{font:inherit;font-weight:700;padding:8px 16px;border:0;border-radius:8px;background:#ff9800;color:#1a1206;cursor:pointer}",
            "@page{size:A4;margin:14mm 13mm 16mm;@bottom-left{content:" + footerLeft + ";font:9pt 'Segoe UI',system-ui,sans-serif;color:#6b7280}@bottom-right{content:\"Página \" counter(page) \" de \" counter(pages);font:9pt 'Segoe UI',system-ui,sans-serif;color:#6b7280}}",
            "@media print{body{padding:0}.page{max-width:none}.preview-bar,.hint{display:none}}",
            "@media (max-width:640px){body{padding:16px}.preview-bar{margin:-16px -16px 14px;padding:10px 16px}.facts{grid-template-columns:1fr 1fr}.grid2,.frames,.bloquePdfPlaySteps{grid-template-columns:1fr}.bar-row{grid-template-columns:96px 1fr 80px}}"
        ].join("\n");
    }

    return {
        FORMATS: FORMATS,
        OPTIONS: OPTIONS,
        FORMAT_OPTIONS: FORMAT_OPTIONS,
        defaults: defaults,
        resolveOptions: resolveOptions,
        parseSnapshot: parseSnapshot,
        loadLines: loadLines,
        loadShort: loadShort,
        build: build
    };
});
