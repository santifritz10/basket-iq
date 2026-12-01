/*
 * Basket Lab · Diálogos superpuestos (window.BasketModal)
 *
 * Un solo lugar para abrir diálogos accesibles sobre toda la aplicación:
 * - Se agregan al final de <body> (fuera de los contenedores con scroll o transform).
 * - Encabezado y botones siempre visibles; solo el cuerpo se desplaza.
 * - Mientras está abierto, la página de fondo no se desplaza; al cerrar se restaura la posición.
 * - Escape cierra, el foco queda dentro del diálogo y vuelve al botón que lo abrió.
 *
 * Reutiliza los estilos de .tb-modal (css/tactical-board.css) y agrega .bl-modal (css/academy.css).
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketModal = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    var stack = [];
    var lockState = null;
    var uid = 0;

    var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    /** Contenedores que se pueden desplazar (la app usa <main id="content"> además del documento). */
    function scrollers() {
        var doc = root.document;
        var list = [doc.scrollingElement || doc.documentElement];
        doc.querySelectorAll("#content, .content, .main-content").forEach(function (el) {
            if (list.indexOf(el) < 0) list.push(el);
        });
        return list;
    }

    function lockScroll() {
        if (lockState) return;
        lockState = scrollers().map(function (el) {
            return { el: el, top: el.scrollTop, left: el.scrollLeft, overflow: el.style.overflow };
        });
        lockState.navSeq = root.__basketLabNavSeq || 0;
        lockState.forEach(function (s) { s.el.style.overflow = "hidden"; });
        root.document.documentElement.classList.add("bl-modal-open");
    }

    function unlockScroll() {
        if (!lockState) return;
        // Si desde el diálogo se navegó a otra sección, no se le aplica la posición de la anterior.
        var sameView = (root.__basketLabNavSeq || 0) === lockState.navSeq;
        lockState.forEach(function (s) {
            s.el.style.overflow = s.overflow;
            if (sameView && s.el.isConnected !== false) {
                s.el.scrollTop = s.top;
                s.el.scrollLeft = s.left;
            }
        });
        lockState = null;
        root.document.documentElement.classList.remove("bl-modal-open");
    }

    function focusables(el) {
        return Array.prototype.filter.call(el.querySelectorAll(FOCUSABLE), function (n) {
            return n.offsetParent !== null || n === root.document.activeElement;
        });
    }

    /*
     * open({ title, subtitle (html), body (html | Node), footer (html | Node), size: "md"|"lg",
     *        className, onClose(reason), closeOnBackdrop (true) })
     * Devuelve { el, card, body, footer, close(reason), setBusy(on), isOpen() }.
     */
    function open(opts) {
        opts = opts || {};
        var doc = root.document;
        var opener = doc.activeElement;
        var id = "bl-modal-" + (++uid);
        var overlay = doc.createElement("div");
        overlay.className = "tb-modal bl-modal" + (opts.className ? " " + opts.className : "");
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-labelledby", id + "-title");
        overlay.innerHTML =
            '<div class="tb-modal-card bl-modal-card' + (opts.size === "lg" ? " bl-modal-card--lg" : "") + '">' +
            '<header class="bl-modal-head"><div class="bl-modal-titles">' +
            '<h3 class="tb-modal-title" id="' + id + '-title"></h3>' +
            (opts.subtitle ? '<p class="bl-modal-sub">' + opts.subtitle + "</p>" : "") +
            '</div><button type="button" class="bl-modal-x" data-modal-x aria-label="Cerrar">×</button></header>' +
            '<div class="bl-modal-body"></div>' +
            '<footer class="bl-modal-foot"></footer>' +
            "</div>";
        overlay.querySelector(".tb-modal-title").textContent = opts.title || "";
        var card = overlay.querySelector(".bl-modal-card");
        var body = overlay.querySelector(".bl-modal-body");
        var footer = overlay.querySelector(".bl-modal-foot");
        if (typeof opts.body === "string") body.innerHTML = opts.body;
        else if (opts.body) body.appendChild(opts.body);
        if (typeof opts.footer === "string") footer.innerHTML = opts.footer;
        else if (opts.footer) footer.appendChild(opts.footer);
        if (!opts.footer) footer.hidden = true;

        var closed = false;
        var busy = false;
        var api = {
            el: overlay,
            card: card,
            body: body,
            footer: footer,
            close: close,
            setBusy: function (on) {
                busy = !!on;
                overlay.classList.toggle("is-busy", busy);
                card.setAttribute("aria-busy", busy ? "true" : "false");
            },
            isOpen: function () { return !closed; }
        };

        function close(reason) {
            if (closed) return;
            // Mientras se guarda no se cierra por accidente (Escape o clic afuera).
            if (busy && reason !== "force") return;
            closed = true;
            doc.removeEventListener("keydown", onKey, true);
            overlay.remove();
            var i = stack.indexOf(api);
            if (i >= 0) stack.splice(i, 1);
            if (!stack.length) unlockScroll();
            if (opener && typeof opener.focus === "function" && doc.contains(opener)) {
                try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); }
            }
            if (opts.onClose) opts.onClose(reason || "close");
        }

        function onKey(e) {
            if (stack[stack.length - 1] !== api) return;
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                close("escape");
                return;
            }
            if (e.key === "Tab") {
                var f = focusables(card);
                if (!f.length) { e.preventDefault(); return; }
                var first = f[0];
                var last = f[f.length - 1];
                if (e.shiftKey && (doc.activeElement === first || !card.contains(doc.activeElement))) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && (doc.activeElement === last || !card.contains(doc.activeElement))) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }

        // Solo un clic realmente fuera de la tarjeta cierra. (Un clic sobre un botón deshabilitado
        // llega con el fondo como destino: por eso se comprueba la posición, no solo el destino.)
        function outsideCard(e) {
            var r = card.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        }
        overlay.addEventListener("mousedown", function (e) { overlay._downOnBackdrop = e.target === overlay && outsideCard(e); });
        overlay.addEventListener("click", function (e) {
            if (e.target.closest("[data-modal-x]") || e.target.closest("[data-modal-close]")) { close("cancel"); return; }
            if (e.target === overlay && overlay._downOnBackdrop && outsideCard(e) && opts.closeOnBackdrop !== false) close("backdrop");
        });
        doc.addEventListener("keydown", onKey, true);

        lockScroll();
        doc.body.appendChild(overlay);
        stack.push(api);
        var target = opts.initialFocus ? card.querySelector(opts.initialFocus) : null;
        target = target || focusables(body)[0] || card.querySelector("[data-modal-x]");
        if (target) {
            try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        }
        return api;
    }

    return { open: open, _stack: stack };
});
