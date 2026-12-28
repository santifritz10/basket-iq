/*
 * Basket Lab · Documentos para imprimir o guardar (window.BasketPrintDoc)
 *
 * Muestra el documento dentro de la app y abre el diálogo de impresión desde ahí. Antes se usaba
 * window.open: si el navegador (o la app que lo contiene) descartaba la ventana, no pasaba nada.
 * En celulares y tablets se sigue abriendo en otra pestaña, porque ahí imprimir un marco no es
 * confiable; si la pestaña no se abre, se usa el mismo visor.
 */
(function (root, factory) {
    var api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BasketPrintDoc = api;
})(typeof window !== "undefined" ? window : null, function (root) {
    "use strict";

    function isTouchDevice() {
        return !!(root.matchMedia && root.matchMedia("(hover: none) and (pointer: coarse)").matches);
    }

    function openTab(html) {
        var w = null;
        try { w = root.open("", "_blank"); } catch (e) { w = null; }
        if (!w) return false;
        w.document.open();
        w.document.write(html);
        w.document.close();
        return true;
    }

    /** Nombre de archivo a partir del título: sin tildes ni signos, que algunos navegadores descartan. */
    function fileName(title) {
        var base = String(title || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 90);
        return (base || "documento") + ".html";
    }

    function saveCopy(html, title) {
        var doc = root.document;
        // La copia guardada no abre la impresión sola: se imprime cuando la persona quiera.
        var clean = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
        var url = root.URL.createObjectURL(new root.Blob([clean], { type: "text/html;charset=utf-8" }));
        var a = doc.createElement("a");
        a.href = url;
        a.download = fileName(title);
        doc.body.appendChild(a);
        a.click();
        a.remove();
        root.setTimeout(function () { root.URL.revokeObjectURL(url); }, 4000);
    }

    /** Abre un documento HTML completo. El propio documento lanza la impresión si no es vista previa. */
    function open(html) {
        if (isTouchDevice() && openTab(html)) return;
        if (!root.BasketModal) { openTab(html); return; }

        var doc = root.document;
        var prevTitle = doc.title;
        var frame = doc.createElement("iframe");
        frame.className = "bl-print-frame";
        frame.title = "Documento";
        var m = root.BasketModal.open({
            title: "Documento listo",
            subtitle: "En la ventana de impresión, en «Destino», elegí <strong>Guardar como PDF</strong> o tu impresora.",
            body: frame,
            footer: '<button type="button" class="tb-btn" data-modal-close>Cerrar</button>' +
                '<button type="button" class="tb-btn" data-print-copy>Guardar una copia</button>' +
                '<button type="button" class="tb-btn tb-btn--accent" data-print-now>Imprimir o guardar</button>',
            size: "lg",
            className: "bl-print-modal",
            initialFocus: "[data-print-now]",
            closeOnBackdrop: false,
            onClose: function () { doc.title = prevTitle; }
        });
        frame.addEventListener("load", function () {
            var inner = frame.contentDocument;
            if (!inner || !inner.title) return;
            // Algunos navegadores proponen como nombre del PDF el título de la página, no el del marco.
            doc.title = inner.title;
            // El visor ya tiene sus botones: sobran la barra y la ayuda del documento.
            var st = inner.createElement("style");
            st.textContent = ".preview-bar,.hint,.printHint{display:none!important}";
            inner.head.appendChild(st);
        });
        frame.srcdoc = html;
        m.footer.querySelector("[data-print-now]").addEventListener("click", function () {
            frame.contentWindow.focus();
            frame.contentWindow.print();
        });
        m.footer.querySelector("[data-print-copy]").addEventListener("click", function () {
            saveCopy(html, frame.contentDocument && frame.contentDocument.title);
        });
    }

    return { open: open, fileName: fileName };
});
