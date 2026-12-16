/*
 * Basket Lab · Preparación física · Videos de referencia
 *
 * Solo videos de YouTube comprobados (oEmbed público: existe, es público y permite insertarlo) y
 * cuyo título y canal corresponden al ejercicio. Si no hay uno adecuado, el ejercicio queda sin
 * video. Se registran en el catálogo audiovisual (BasketVideos.register) con la misma tarjeta y las
 * mismas reglas que los de Fundamentos, pero no aparecen en la sección Videos de Fundamentos.
 * Cada video se relaciona con su ejercicio por "fisica:<id del ejercicio>" y el ejercicio lo
 * nombra en su campo `video`.
 */
(function (root, factory) {
    var list = factory();
    if (typeof module === "object" && module.exports) module.exports = list;
    if (root) {
        if (root.BasketVideos && root.BasketVideos.register) root.BasketVideos.register(list);
        else (root.BasketVideosQueue = root.BasketVideosQueue || []).push.apply(root.BasketVideosQueue = root.BasketVideosQueue || [], list);
    }
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";
    return [];
});
