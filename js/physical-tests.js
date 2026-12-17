/*
 * Basket Lab · Preparación física · Tests (window.BasketPhysicalTests, también requerible desde Node)
 *
 * - Yo-Yo de recuperación intermitente nivel 1 (YYIR1) y su versión infantil (YYIR1C, 16 m):
 *   cronograma de pitidos calculado de la tabla de referencia (theyoyotest.com: 91 tramos, de 10 a
 *   19 km/h, 3640 m) y un cronómetro con pitidos (Web Audio), anuncio de niveles y registro de faltas.
 * - Registro de resultados de cualquier test de la categoría «Evaluaciones y tests» (mejor intento,
 *   lado derecho e izquierdo cuando corresponde) e historial por jugador.
 *
 * Los resultados se guardan en este dispositivo (localStorage) y se pueden descargar como planilla.
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketPhysicalTests = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    // ------------------------------------------------------------------
    // Yo-Yo: tabla de niveles
    // ------------------------------------------------------------------
    /** [nivel de velocidad, km/h, tramos de 2 × 20 m]. Fuente: theyoyotest.com/table-YYIR1.htm */
    var YYIR1_LEVELS = [[5, 10, 1], [9, 12, 1], [11, 13, 2], [12, 13.5, 3], [13, 14, 4]];
    for (var lv = 14; lv <= 23; lv++) YYIR1_LEVELS.push([lv, 14.5 + (lv - 14) * 0.5, 8]);

    var YOYO_VERSIONS = {
        ir1: { id: "ir1", name: "Yo-Yo nivel 1 (20 m)", leg: 20, recoveryLeg: 5, recoverySec: 10 },
        ir1c: { id: "ir1c", name: "Yo-Yo infantil (16 m)", leg: 16, recoveryLeg: 4, recoverySec: 10 }
    };
    var LEAD_IN = 5; // segundos de cuenta regresiva antes del primer pitido

    /**
     * Cronograma completo. Los tiempos son los del audio original (20 m a la velocidad del nivel);
     * la versión infantil usa los mismos pitidos con tramos de 16 m, así que solo cambia la distancia.
     * → [{ n, level, shuttle, label: "14.3", kmh, legSec, start, turn, end, dist, cum }]
     */
    function yoyoSchedule(versionId) {
        var v = YOYO_VERSIONS[versionId] || YOYO_VERSIONS.ir1;
        var out = [];
        var t = LEAD_IN;
        var cum = 0;
        var n = 0;
        YYIR1_LEVELS.forEach(function (row) {
            var legSec = 20 / (row[1] / 3.6);
            for (var k = 1; k <= row[2]; k++) {
                n++;
                cum += 2 * v.leg;
                out.push({ n: n, level: row[0], shuttle: k, label: row[0] + "." + k, kmh: row[1], legSec: legSec,
                    start: t, turn: t + legSec, end: t + 2 * legSec, dist: 2 * v.leg, cum: cum });
                t += 2 * legSec + v.recoverySec;
            }
        });
        return out;
    }

    /** Estado del test en el segundo `t` (desde que se apretó «Empezar»). */
    function yoyoStateAt(schedule, t) {
        if (t < schedule[0].start) return { phase: "lead", idx: 0, next: schedule[0].start, from: 0 };
        for (var i = 0; i < schedule.length; i++) {
            var s = schedule[i];
            if (t < s.turn) return { phase: "ida", idx: i, next: s.turn, from: s.start };
            if (t < s.end) return { phase: "vuelta", idx: i, next: s.turn + s.legSec, from: s.turn };
            var nx = schedule[i + 1];
            if (nx && t < nx.start) return { phase: "recuperacion", idx: i, next: nx.start, from: s.end };
        }
        return { phase: "fin", idx: schedule.length - 1, next: null, from: schedule[schedule.length - 1].end };
    }

    /**
     * Distancia que se registra cuando un jugador sale del test en el segundo `t`.
     * - "falta": no llegó a tiempo por segunda vez → cuenta hasta el tramo anterior al que falló
     *   (el que está en curso o, durante la recuperación, el que acaba de terminar).
     * - "retiro": dejó por cansancio → cuenta el último tramo terminado.
     */
    function yoyoResultAt(schedule, t, reason) {
        var st = yoyoStateAt(schedule, t);
        if (st.phase === "lead") return { cum: 0, label: "—" };
        var failed = st.idx;
        var done = reason === "retiro" ? (st.phase === "recuperacion" || st.phase === "fin" ? st.idx : st.idx - 1) : failed - 1;
        if (done < 0) return { cum: 0, label: "—" };
        return { cum: schedule[done].cum, label: schedule[done].label };
    }

    function fmtClock(sec) {
        sec = Math.max(0, Math.round(sec));
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
    }

    // ------------------------------------------------------------------
    // Resultados (este dispositivo)
    // ------------------------------------------------------------------
    var STORE_KEY = "basketLab_physTests";

    function storage() { try { return root && root.localStorage; } catch (e) { return null; } }
    function loadSessions() {
        var ls = storage();
        if (!ls) return [];
        try { var v = JSON.parse(ls.getItem(STORE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    }
    function saveSessions(list) {
        var ls = storage();
        if (ls) ls.setItem(STORE_KEY, JSON.stringify(list));
    }
    function addSession(session) {
        var list = loadSessions();
        session.id = session.id || "pts_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        session.saved_at = new Date().toISOString();
        list.push(session);
        saveSessions(list);
        return session;
    }

    /** Mejor valor de una lista de intentos según el test (mayor o menor es mejor). */
    function best(values, better) {
        var nums = (values || []).map(Number).filter(function (x) { return isFinite(x) && x > 0; });
        if (!nums.length) return null;
        return better === "lower" ? Math.min.apply(null, nums) : Math.max.apply(null, nums);
    }

    /** Historial de un test por jugador: [{ name, results: [{date, value, side}] (más reciente primero) }]. */
    function history(sessions, testKey) {
        var by = {};
        sessions.filter(function (s) { return s.testKey === testKey; }).forEach(function (s) {
            (s.entries || []).forEach(function (e) {
                if (e.value == null || e.value === "") return;
                var k = String(e.name || "").trim();
                if (!k) return;
                (by[k.toLowerCase()] = by[k.toLowerCase()] || { name: k, results: [] }).results.push({ date: s.date, value: Number(e.value), side: e.side || "", version: s.version || "" });
            });
        });
        return Object.keys(by).map(function (k) {
            by[k].results.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
            return by[k];
        }).sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
    }

    function csv(sessions) {
        var rows = [["Fecha", "Test", "Versión", "Jugador", "Lado", "Resultado", "Unidad", "Detalle"]];
        sessions.forEach(function (s) {
            (s.entries || []).forEach(function (e) {
                rows.push([s.date, s.testName, s.versionName || "", e.name, e.side || "", e.value == null ? "" : e.value, s.unit || "", e.detail || ""]);
            });
        });
        return rows.map(function (r) {
            return r.map(function (c) { c = String(c == null ? "" : c); return /[";\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(";");
        }).join("\n");
    }

    function knownNames() {
        var set = {};
        loadSessions().forEach(function (s) { (s.entries || []).forEach(function (e) { if (e.name) set[String(e.name).trim()] = true; }); });
        return Object.keys(set).sort(function (a, b) { return a.localeCompare(b, "es"); });
    }

    // ------------------------------------------------------------------
    // Interfaz (solo navegador)
    // ------------------------------------------------------------------
    function esc(s) {
        return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function fmtDate(iso) { var p = String(iso || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso; }
    function unitLabel(u) { return u === "s" ? "s" : u === "m" ? "m" : u === "rep" ? "" : u || ""; }
    function fmtVal(v, unit) {
        if (v == null || v === "" || !isFinite(Number(v))) return "—";
        var n = Number(v);
        var txt = unit === "s" ? n.toFixed(2).replace(".", ",") : String(Math.round(n * 100) / 100).replace(".", ",");
        return txt + (unitLabel(unit) ? " " + unitLabel(unit) : "");
    }
    function parseNum(v) { var n = parseFloat(String(v || "").replace(",", ".")); return isFinite(n) ? n : null; }

    function download(name, text) {
        var blob = new root.Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" });
        var a = root.document.createElement("a");
        a.href = root.URL.createObjectURL(blob);
        a.download = name;
        root.document.body.appendChild(a);
        a.click();
        setTimeout(function () { root.URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }

    function namesFromText(txt) {
        var seen = {};
        return String(txt || "").split(/[\n,;]+/).map(function (x) { return x.trim(); }).filter(function (x) {
            if (!x || seen[x.toLowerCase()]) return false;
            seen[x.toLowerCase()] = true;
            return true;
        }).slice(0, 40);
    }

    function header(item, kicker) {
        return '<header class="pt-head"><p class="xf-kicker">Preparación física · ' + esc(kicker) + "</p><h2>" + esc(item.ex.name) + "</h2>" +
            '<p class="ac-muted">' + esc(item.ex.short || item.ex.meta.objetivo || "") + "</p></header>";
    }

    function namesField(prefill) {
        var known = knownNames();
        return '<label class="pt-field"><span>Jugadores (uno por renglón)</span><textarea name="names" rows="6" placeholder="Ej.:\nJuan\nSofía\nMateo">' + esc(prefill || "") + "</textarea></label>" +
            (known.length ? '<p class="ac-muted pt-known">Ya evaluados en este dispositivo: ' + known.slice(0, 40).map(function (n) { return '<button type="button" class="pt-name-chip" data-add-name="' + esc(n) + '">' + esc(n) + "</button>"; }).join("") + "</p>" : "");
    }

    function wireNames(scope) {
        scope.addEventListener("click", function (e) {
            var b = e.target.closest("[data-add-name]");
            if (!b) return;
            var ta = scope.querySelector("textarea[name=names]");
            var list = namesFromText(ta.value);
            if (list.map(function (x) { return x.toLowerCase(); }).indexOf(b.getAttribute("data-add-name").toLowerCase()) < 0) list.push(b.getAttribute("data-add-name"));
            ta.value = list.join("\n");
        });
    }

    // ---------- Yo-Yo ----------
    function Audio() {
        var Ctx = root.AudioContext || root.webkitAudioContext;
        var ctx = Ctx ? new Ctx() : null;
        return {
            ctx: ctx,
            now: function () { return ctx ? ctx.currentTime : root.performance.now() / 1000; },
            resume: function () { return ctx && ctx.state === "suspended" ? ctx.resume() : Promise.resolve(); },
            beep: function (at, freq, dur) {
                if (!ctx) return;
                var o = ctx.createOscillator();
                var g = ctx.createGain();
                o.type = "square";
                o.frequency.value = freq || 1046;
                g.gain.setValueAtTime(0.0001, at);
                g.gain.exponentialRampToValueAtTime(0.35, at + 0.01);
                g.gain.setValueAtTime(0.35, at + (dur || 0.18) - 0.03);
                g.gain.exponentialRampToValueAtTime(0.0001, at + (dur || 0.18));
                o.connect(g); g.connect(ctx.destination);
                o.start(at); o.stop(at + (dur || 0.18) + 0.02);
            },
            close: function () { if (ctx && ctx.close) ctx.close(); }
        };
    }

    function say(text, on) {
        if (!on || !root.speechSynthesis || !root.SpeechSynthesisUtterance) return;
        try {
            var u = new root.SpeechSynthesisUtterance(text);
            u.lang = "es-AR";
            u.rate = 1.05;
            root.speechSynthesis.speak(u);
        } catch (e) { /* sin voz */ }
    }

    function renderYoyo(container, host, item, opts) {
        opts = opts || {};
        var version = opts.version || (item.ex.physical.test && item.ex.physical.test.version) || "ir1";
        var V = YOYO_VERSIONS[version];
        var sched = yoyoSchedule(version);
        var total = sched[sched.length - 1].end;
        var run = null;

        function setup() {
            container.innerHTML = '<section class="pt pt--yoyo">' + header(item, "Tomar el test") +
                '<div class="pt-grid"><div class="pt-card">' +
                "<h3>Antes de empezar</h3>" +
                '<ol class="pt-steps"><li>Marcá con conos: cono A, línea de salida B a ' + V.recoveryLeg + " m de A y línea de giro C a " + V.leg + " m de B.</li>" +
                "<li>Entrada en calor de 10 minutos y los primeros niveles como práctica, si el grupo no conoce el test.</li>" +
                "<li>Subí el volumen del celular (o conectalo a un parlante) y dejá la pantalla encendida.</li>" +
                "<li>Un evaluador cada 4 o 5 jugadores, mirando las líneas.</li></ol>" +
                '<p class="ac-muted">Sonidos: <strong>dos pitidos</strong> = arranca la ida (termina el descanso) o empieza el descanso; <strong>un pitido</strong> = giro en la línea C. Al subir de nivel, los dos pitidos de salida son más agudos.</p>' +
                '<p class="ac-muted">' + esc(V.name) + ": " + sched.length + " tramos, de 10 a 19 km/h, hasta " + sched[sched.length - 1].cum + " m (" + fmtClock(total) + " si se completa).</p>" +
                "</div><div class=\"pt-card\"><form class=\"pt-form\">" +
                '<label class="pt-field"><span>Versión</span><select name="version">' + Object.keys(YOYO_VERSIONS).map(function (k) {
                    return '<option value="' + k + '"' + (k === version ? " selected" : "") + ">" + esc(YOYO_VERSIONS[k].name) + "</option>";
                }).join("") + "</select></label>" +
                '<label class="pt-field"><span>Fecha</span><input type="date" name="date" value="' + today() + '"></label>' +
                namesField(opts.names || "") +
                '<label class="pt-check"><input type="checkbox" name="voice" checked> Anunciar cada nivel con voz</label>' +
                '<div class="pt-actions"><button type="button" class="tb-btn" data-y="sound">Probar el sonido</button>' +
                '<button type="submit" class="tb-btn tb-btn--accent">Empezar el test</button>' +
                '<button type="button" class="tb-btn" data-y="back">Volver a la ficha</button></div>' +
                "</form></div></div>" +
                '<details class="pt-table-wrap"><summary>Ver la tabla de niveles y tiempos</summary>' + levelTable() + "</details></section>";
            var form = container.querySelector(".pt-form");
            wireNames(form);
            form.querySelector("select[name=version]").addEventListener("change", function (e) {
                renderYoyo(container, host, item, { version: e.target.value, names: form.querySelector("textarea").value });
            });
            container.querySelector("[data-y=sound]").addEventListener("click", function () {
                var a = Audio();
                a.resume().then(function () { var t = a.now() + 0.05; a.beep(t, 1046, 0.13); a.beep(t + 0.22, 1046, 0.13); a.beep(t + 1, 1046, 0.2); setTimeout(a.close, 1500); });
            });
            container.querySelector("[data-y=back]").addEventListener("click", function () { host.openExercise(item.key); });
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                var names = namesFromText(form.querySelector("textarea").value);
                if (!names.length) names = ["Jugador 1"];
                start(names, form.querySelector("input[name=date]").value || today(), form.querySelector("input[name=voice]").checked);
            });
        }

        function levelTable() {
            var byLevel = [];
            sched.forEach(function (s) {
                var last = byLevel[byLevel.length - 1];
                if (!last || last.level !== s.level) byLevel.push({ level: s.level, kmh: s.kmh, n: 1, legSec: s.legSec, from: s.cum, to: s.cum });
                else { last.n++; last.to = s.cum; }
            });
            return '<div class="xf-table-wrap"><table class="xf-table"><thead><tr><th>Nivel</th><th>Velocidad</th><th>Tramos</th><th>Cada ' + V.leg + " m</th><th>Distancia acumulada</th></tr></thead><tbody>" +
                byLevel.map(function (r) {
                    return "<tr><td>" + r.level + "</td><td>" + String(r.kmh).replace(".", ",") + " km/h</td><td>" + r.n + "</td><td>" + r.legSec.toFixed(2).replace(".", ",") + " s</td><td>" + r.from + (r.to !== r.from ? " a " + r.to : "") + " m</td></tr>";
                }).join("") + "</tbody></table></div>";
        }

        function start(names, date, voice) {
            var audio = Audio();
            audio.resume().then(function () {
                run = {
                    audio: audio, voice: voice, date: date, t0: audio.now() + 0.1, scheduledUpTo: -1, lastLevel: null, timer: null, lock: null,
                    players: names.map(function (n) { return { name: n, warnings: 0, out: false, cum: null, label: null, reason: "" }; })
                };
                if (root.navigator && root.navigator.wakeLock && root.navigator.wakeLock.request) {
                    root.navigator.wakeLock.request("screen").then(function (l) { if (run) run.lock = l; }).catch(function () {});
                }
                drawRunning();
                run.timer = setInterval(tick, 50);
                tick();
            });
        }

        function elapsed() { return run.audio.now() - run.t0; }

        function scheduleBeeps(t) {
            // Programa los pitidos de los próximos 0,4 s sobre el reloj de audio (precisión de milisegundos).
            var horizon = t + 0.4;
            sched.forEach(function (s, i) {
                [[s.start, "start"], [s.turn, "turn"], [s.end, "end"]].forEach(function (ev, j) {
                    var id = i * 3 + j;
                    if (id <= run.scheduledUpTo || ev[0] > horizon || ev[0] < t - 0.05) return;
                    run.scheduledUpTo = id;
                    var at = run.t0 + ev[0];
                    var newLevel = ev[1] === "start" && (i === 0 || sched[i - 1].level !== s.level);
                    var freq = newLevel ? 1318 : 1046;
                    if (ev[1] === "turn") {
                        run.audio.beep(at, freq, 0.2); // giro: un pitido
                    } else {
                        // Empieza el descanso (end) o termina y arranca la ida (start): dos pitidos.
                        // El tiempo cuenta desde el primero.
                        run.audio.beep(at, freq, 0.13);
                        run.audio.beep(at + 0.22, freq, 0.13);
                    }
                });
            });
            // Cuenta regresiva inicial
            for (var k = 3; k >= 1; k--) {
                var at2 = LEAD_IN - k;
                if (!run["c" + k] && at2 <= horizon && at2 >= t - 0.05) { run["c" + k] = true; run.audio.beep(run.t0 + at2, 660, 0.1); }
            }
        }

        function tick() {
            if (!run) return;
            var t = elapsed();
            scheduleBeeps(t);
            var st = yoyoStateAt(sched, t);
            var s = sched[st.idx];
            if (st.phase !== "lead" && run.lastLevel !== s.level && st.phase === "ida") {
                run.lastLevel = s.level;
                if (st.idx > 0) say("Nivel " + s.level, run.voice);
            }
            var active = run.players.filter(function (p) { return !p.out; }).length;
            if (st.phase === "fin" || !active) return finish();
            updateRunning(t, st);
        }

        function drawRunning() {
            container.innerHTML = '<section class="pt pt--run">' +
                '<div class="pt-big"><p class="pt-phase" data-r="phase">Preparados</p><p class="pt-level" data-r="level">—</p>' +
                '<p class="pt-sub" data-r="sub"></p><div class="pt-bar"><span data-r="bar"></span></div>' +
                '<p class="pt-sub" data-r="dist"></p></div>' +
                '<p class="ac-muted">Tocá el nombre cuando un jugador no llega a tiempo: la primera vez es advertencia y la segunda sale del test. «Se retira» es para quien deja por cansancio.</p>' +
                '<div class="pt-players" data-r="players"></div>' +
                '<div class="pt-actions"><button type="button" class="tb-btn" data-y="stop">Terminar el test</button></div></section>';
            if (container.scrollIntoView) container.scrollIntoView({ block: "start" });
            container.querySelector("[data-y=stop]").addEventListener("click", function () { finish(); });
            container.querySelector("[data-r=players]").addEventListener("click", function (e) {
                var b = e.target.closest("[data-p]");
                if (!b || !run) return;
                var p = run.players[+b.getAttribute("data-p")];
                if (!p || p.out) return;
                var t = elapsed();
                if (b.hasAttribute("data-retire")) { out(p, t, "retiro"); }
                else {
                    p.warnings++;
                    if (p.warnings >= 2) out(p, t, "falta");
                }
                drawPlayers();
            });
            drawPlayers();
        }

        function out(p, t, reason) {
            var r = yoyoResultAt(sched, t, reason);
            p.out = true;
            p.cum = r.cum;
            p.label = r.label;
            p.reason = reason;
        }

        function drawPlayers() {
            var box = container.querySelector("[data-r=players]");
            if (!box || !run) return;
            box.innerHTML = run.players.map(function (p, i) {
                return '<div class="pt-player' + (p.out ? " is-out" : p.warnings ? " is-warned" : "") + '">' +
                    '<button type="button" class="pt-player-main" data-p="' + i + '"' + (p.out ? " disabled" : "") + ">" +
                    "<strong>" + esc(p.name) + "</strong><span>" + (p.out ? "Afuera · " + esc(p.label) + " · " + p.cum + " m" : p.warnings ? "1 advertencia" : "En carrera") + "</span></button>" +
                    (p.out ? "" : '<button type="button" class="pt-retire" data-p="' + i + '" data-retire>Se retira</button>') + "</div>";
            }).join("");
        }

        var PHASES = { lead: "Preparados", ida: "Ida", vuelta: "Vuelta", recuperacion: "Recuperación", fin: "Fin" };
        function updateRunning(t, st) {
            var s = sched[st.idx];
            var q = function (k) { return container.querySelector("[data-r=" + k + "]"); };
            if (!q("phase")) return;
            q("phase").textContent = PHASES[st.phase];
            q("phase").className = "pt-phase pt-phase--" + st.phase;
            q("level").textContent = st.phase === "lead" ? fmtClock(s.start - t) : s.label;
            q("sub").textContent = st.phase === "lead" ? "Primer pitido en " + Math.ceil(s.start - t) + " s" : String(s.kmh).replace(".", ",") + " km/h · próximo pitido en " + Math.max(0, st.next - t).toFixed(1).replace(".", ",") + " s";
            var span = st.next - st.from;
            q("bar").style.width = (span > 0 ? Math.min(100, Math.max(0, (t - st.from) / span * 100)) : 100) + "%";
            q("dist").textContent = st.phase === "lead" ? "" : "Tramo " + s.n + " de " + sched.length + " · " + (st.phase === "recuperacion" ? s.cum : s.cum - s.dist) + " m completados · " + fmtClock(t);
        }

        function finish() {
            if (!run) return;
            var t = elapsed();
            clearInterval(run.timer);
            run.players.forEach(function (p) { if (!p.out) out(p, Math.min(t, total + 1), "retiro"); });
            if (run.lock && run.lock.release) run.lock.release().catch(function () {});
            run.audio.close();
            var players = run.players;
            var date = run.date;
            run = null;
            summary(players, date);
        }

        function summary(players, date) {
            container.innerHTML = '<section class="pt">' + header(item, "Resultados") +
                '<div class="pt-card"><p>Revisá los resultados antes de guardarlos: podés corregir la distancia de cualquier jugador.</p>' +
                '<div class="xf-table-wrap"><table class="xf-table pt-results"><thead><tr><th>Jugador</th><th>Último nivel completo</th><th>Distancia (m)</th><th>Motivo</th></tr></thead><tbody>' +
                players.map(function (p, i) {
                    return '<tr><td><input name="n' + i + '" value="' + esc(p.name) + '"></td><td>' + esc(p.label || "—") + '</td><td><input name="d' + i + '" inputmode="numeric" value="' + esc(p.cum) + '"></td><td>' +
                        (p.reason === "falta" ? "Dos faltas" : p.cum === sched[sched.length - 1].cum ? "Completó el test" : "Se retiró / fin") + "</td></tr>";
                }).join("") + "</tbody></table></div>" +
                '<div class="pt-actions"><button type="button" class="tb-btn tb-btn--accent" data-y="save">Guardar resultados</button>' +
                '<button type="button" class="tb-btn" data-y="discard">Descartar</button></div></div></section>';
            container.querySelector("[data-y=discard]").addEventListener("click", function () { setup(); });
            container.querySelector("[data-y=save]").addEventListener("click", function () {
                var entries = players.map(function (p, i) {
                    var d = parseNum(container.querySelector("[name=d" + i + "]").value);
                    return { name: container.querySelector("[name=n" + i + "]").value.trim() || p.name, value: d, detail: (p.label ? "Nivel " + p.label : "") + (p.reason === "falta" ? " · dos faltas" : "") };
                });
                addSession({ testKey: item.key, testName: item.ex.name, version: version, versionName: V.name, date: date, unit: "m", better: "higher", entries: entries });
                host.openResults(item.key);
            });
        }

        setup();
        return { stop: function () { if (run) { clearInterval(run.timer); run.audio.close(); run = null; } } };
    }

    // ---------- Registro genérico ----------
    function renderRecorder(container, host, item) {
        var t = item.ex.physical.test;
        var trials = Math.max(1, t.trials || 1);
        var sides = t.sides ? [["der", "Derecha"], ["izq", "Izquierda"]] : [["", ""]];
        function step1(prefill) {
            container.innerHTML = '<section class="pt">' + header(item, "Registrar resultados") +
                '<div class="pt-card"><form class="pt-form">' +
                '<label class="pt-field"><span>Fecha</span><input type="date" name="date" value="' + today() + '"></label>' +
                namesField(prefill) +
                '<p class="ac-muted">Se anota ' + (trials > 1 ? "cada intento (" + trials + ") y queda el mejor" : "un intento por jugador") + (t.sides ? ", del lado derecho y del izquierdo" : "") + ". " +
                (t.better === "lower" ? "Menos es mejor." : "Más es mejor.") + "</p>" +
                '<div class="pt-actions"><button type="submit" class="tb-btn tb-btn--accent">Armar la planilla</button><button type="button" class="tb-btn" data-y="back">Volver a la ficha</button></div></form></div></section>';
            var form = container.querySelector("form");
            wireNames(form);
            container.querySelector("[data-y=back]").addEventListener("click", function () { host.openExercise(item.key); });
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                var names = namesFromText(form.querySelector("textarea").value);
                if (!names.length) return;
                sheet(names, form.querySelector("[name=date]").value || today());
            });
        }
        function sheet(names, date) {
            var cols = [];
            sides.forEach(function (sd) { for (var k = 1; k <= trials; k++) cols.push({ side: sd[0], sideLabel: sd[1], k: k }); });
            container.innerHTML = '<section class="pt">' + header(item, "Planilla · " + fmtDate(date)) +
                '<div class="pt-card"><div class="xf-table-wrap"><table class="xf-table pt-sheet"><thead><tr><th>Jugador</th>' +
                cols.map(function (c) { return "<th>" + esc((c.sideLabel ? c.sideLabel + " · " : "") + "Intento " + c.k) + "</th>"; }).join("") + "</tr></thead><tbody>" +
                names.map(function (n, i) {
                    return "<tr><th scope=\"row\">" + esc(n) + "</th>" + cols.map(function (c, j) {
                        return '<td><input inputmode="decimal" aria-label="' + esc(n + " " + (c.sideLabel || "") + " intento " + c.k) + '" data-i="' + i + '" data-j="' + j + '" placeholder="' + esc(unitLabel(t.unit) || "0") + '"></td>';
                    }).join("") + "</tr>";
                }).join("") + "</tbody></table></div>" +
                '<p class="ac-muted">' + esc(t.label) + ". Usá coma o punto para los decimales. Dejá vacío lo que no se tomó.</p>" +
                '<div class="pt-actions"><button type="button" class="tb-btn tb-btn--accent" data-y="save">Guardar resultados</button><button type="button" class="tb-btn" data-y="back">Volver</button></div></div></section>';
            container.querySelector("[data-y=back]").addEventListener("click", function () { step1(names.join("\n")); });
            container.querySelector("[data-y=save]").addEventListener("click", function () {
                var entries = [];
                names.forEach(function (n, i) {
                    sides.forEach(function (sd) {
                        var vals = [];
                        cols.forEach(function (c, j) {
                            if (c.side !== sd[0]) return;
                            vals.push(parseNum(container.querySelector('[data-i="' + i + '"][data-j="' + j + '"]').value));
                        });
                        var b = best(vals, t.better);
                        if (b != null) entries.push({ name: n, side: sd[1], value: b, detail: vals.filter(function (v) { return v != null; }).join(" / ") });
                    });
                });
                if (!entries.length) return;
                addSession({ testKey: item.key, testName: item.ex.name, date: date, unit: t.unit, better: t.better, entries: entries });
                host.openResults(item.key);
            });
        }
        step1("");
    }

    // ---------- Resultados ----------
    function renderResults(container, host, opts) {
        opts = opts || {};
        var P = root.BasketPhysical;
        var tests = P ? P.collect().filter(function (it) { return it.ex.physical.test; }) : [];
        var sessions = loadSessions();
        var sel = opts.testKey || (tests[0] && tests[0].key) || "";
        var item = tests.filter(function (x) { return x.key === sel; })[0] || tests[0];
        var counts = {};
        sessions.forEach(function (s) { counts[s.testKey] = (counts[s.testKey] || 0) + 1; });
        var t = item ? item.ex.physical.test : null;
        var hist = item ? history(sessions, item.key) : [];
        var sideGroups = {};
        hist.forEach(function (h) {
            var bySide = {};
            h.results.forEach(function (r) { (bySide[r.side] = bySide[r.side] || []).push(r); });
            Object.keys(bySide).forEach(function (sd) { (sideGroups[sd] = sideGroups[sd] || []).push({ name: h.name, results: bySide[sd] }); });
        });
        function trend(rs) {
            if (rs.length < 2) return "";
            var d = rs[0].value - rs[1].value;
            if (!d) return '<span class="pt-trend">=</span>';
            var good = t.better === "lower" ? d < 0 : d > 0;
            return '<span class="pt-trend ' + (good ? "is-up" : "is-down") + '">' + (d > 0 ? "+" : "−") + fmtVal(Math.abs(d), t.unit) + "</span>";
        }
        container.innerHTML = '<section class="pt pt--results"><header class="pt-head"><p class="xf-kicker">Preparación física · Evaluaciones</p><h2>Resultados de los tests</h2>' +
            '<p class="ac-muted">Se guardan en este dispositivo. Descargá la planilla para tener una copia o compartirla.</p></header>' +
            '<div class="pt-tabs">' + tests.map(function (x) {
                return '<button type="button" class="pt-tab' + (item && x.key === item.key ? " is-on" : "") + '" data-test="' + esc(x.key) + '">' + esc(x.ex.name) + (counts[x.key] ? " <small>(" + counts[x.key] + ")</small>" : "") + "</button>";
            }).join("") + "</div>" +
            (item ? '<div class="pt-card"><div class="pt-actions">' +
                '<button type="button" class="tb-btn tb-btn--accent" data-y="take">' + (t.kind === "yoyo" ? "Tomar el test" : "Registrar resultados") + "</button>" +
                '<button type="button" class="tb-btn" data-y="ficha">Ver la ficha del test</button>' +
                (sessions.length ? '<button type="button" class="tb-btn" data-y="csv">Descargar todos los resultados</button>' : "") + "</div>" +
                (hist.length ? Object.keys(sideGroups).map(function (sd) {
                    return (sd ? "<h3>" + esc(sd) + "</h3>" : "") + '<div class="xf-table-wrap"><table class="xf-table pt-hist"><thead><tr><th>Jugador</th><th>Última toma</th><th>Cambio</th><th>Mejor marca</th><th>Tomas</th></tr></thead><tbody>' +
                        sideGroups[sd].map(function (h) {
                            var b = best(h.results.map(function (r) { return r.value; }), t.better);
                            return "<tr><th scope=\"row\">" + esc(h.name) + "</th><td>" + fmtVal(h.results[0].value, t.unit) + ' <span class="ac-muted">(' + esc(fmtDate(h.results[0].date)) + ")</span></td><td>" + trend(h.results) + "</td><td>" + fmtVal(b, t.unit) + "</td><td>" + h.results.length + "</td></tr>";
                        }).join("") + "</tbody></table></div>";
                }).join("") : '<p class="ac-muted">Todavía no hay resultados de este test en este dispositivo.</p>') + "</div>" : "<p>No hay tests cargados.</p>") +
            "</section>";
        container.querySelectorAll("[data-test]").forEach(function (b) {
            b.addEventListener("click", function () { renderResults(container, host, { testKey: b.getAttribute("data-test") }); });
        });
        var q = function (k) { return container.querySelector("[data-y=" + k + "]"); };
        if (q("take")) q("take").addEventListener("click", function () { host.runTest(item.key); });
        if (q("ficha")) q("ficha").addEventListener("click", function () { host.openExercise(item.key); });
        if (q("csv")) q("csv").addEventListener("click", function () { download("basketlab-tests-" + today() + ".csv", csv(loadSessions())); });
    }

    function renderRun(container, host, item) {
        if (!item || !item.ex.physical.test) { container.innerHTML = "<p>Este ejercicio no es un test.</p>"; return null; }
        if (item.ex.physical.test.kind === "yoyo") return renderYoyo(container, host, item);
        renderRecorder(container, host, item);
        return null;
    }

    return {
        YYIR1_LEVELS: YYIR1_LEVELS,
        YOYO_VERSIONS: YOYO_VERSIONS,
        LEAD_IN: LEAD_IN,
        yoyoSchedule: yoyoSchedule,
        yoyoStateAt: yoyoStateAt,
        yoyoResultAt: yoyoResultAt,
        best: best,
        history: history,
        csv: csv,
        namesFromText: namesFromText,
        loadSessions: loadSessions,
        addSession: addSession,
        STORE_KEY: STORE_KEY,
        renderRun: renderRun,
        renderResults: renderResults
    };
});
