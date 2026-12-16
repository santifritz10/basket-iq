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
    var CHECK = { date: "2026-12-16", method: "oembed", note: "oEmbed público de YouTube respondió con título y canal: el video existe, es público y su propietario permite insertarlo. No confirma restricciones por país o edad." };
    return [
        {
            id: "pf-video-nordico",
            title: "Nordic Hamstring Exercise: Level 1 (FIFA 11+ Strength/Plyometrics/Balance Exercises)",
            author: "E3 Rehab Exercise Library",
            channel: "E3 Rehab Exercise Library",
            channelUrl: "https://www.youtube.com/@e3rehabexerciselibrary",
            institution: "E3 Rehab (canal de ejercicios; el ejercicio pertenece al programa FIFA 11+)",
            platform: "youtube",
            externalId: "v31DMiLfM4U",
            url: "https://www.youtube.com/watch?v=v31DMiLfM4U",
            language: "Inglés (título en inglés; el ejercicio se entiende sin audio). No verificamos subtítulos.",
            languageShort: "Inglés",
            captions: "No verificado",
            duration: null,
            type: "demo",
            concepts: [{ id: "fisica:pff-nordico-asistido", why: "Muestra el curl nórdico con un compañero que sujeta los tobillos, la misma forma que propone la ficha.", timestamps: [] }],
            availability: "available",
            embed: "allowed",
            check: CHECK,
            contentReviewed: false,
            license: "No informada en lo que pudimos consultar. Se trata como contenido con derechos reservados: solo se inserta con el reproductor oficial.",
            foundAt: "Búsqueda en YouTube, 2026-12-16",
            notes: "Elegido porque el título y el canal corresponden exactamente al ejercicio de la ficha."
        },
        {
            id: "pf-video-pase-un-pie",
            title: "Single Leg Balance: Level 2 - Throwing Ball with Partner (FIFA 11+ Strength/Plyometrics/Balance)",
            author: "E3 Rehab Exercise Library",
            channel: "E3 Rehab Exercise Library",
            channelUrl: "https://www.youtube.com/@e3rehabexerciselibrary",
            institution: "E3 Rehab (canal de ejercicios; el ejercicio pertenece al programa FIFA 11+)",
            platform: "youtube",
            externalId: "7L7ATJhjo8Y",
            url: "https://www.youtube.com/watch?v=7L7ATJhjo8Y",
            language: "Inglés (título en inglés; el ejercicio se entiende sin audio). No verificamos subtítulos.",
            languageShort: "Inglés",
            captions: "No verificado",
            duration: null,
            type: "demo",
            concepts: [{ id: "fisica:pfp-pase-un-pie", why: "Equilibrio en un pie pasándose una pelota con un compañero. En el video la pelota es de fútbol; en Basket Lab se hace con pelota de tenis.", timestamps: [] }],
            availability: "available",
            embed: "allowed",
            check: CHECK,
            contentReviewed: false,
            license: "No informada en lo que pudimos consultar. Se trata como contenido con derechos reservados: solo se inserta con el reproductor oficial.",
            foundAt: "Búsqueda en YouTube, 2026-12-16",
            notes: "Elegido porque el título y el canal corresponden exactamente al ejercicio de la ficha."
        },
        {
            id: "pf-video-saltos-laterales",
            title: "Jumping: Level 2 - Lateral Jumps (FIFA 11+ Strength/Plyometrics/Balance Exercises)",
            author: "E3 Rehab Exercise Library",
            channel: "E3 Rehab Exercise Library",
            channelUrl: "https://www.youtube.com/@e3rehabexerciselibrary",
            institution: "E3 Rehab (canal de ejercicios; el ejercicio pertenece al programa FIFA 11+)",
            platform: "youtube",
            externalId: "1WGyNm-xexo",
            url: "https://www.youtube.com/watch?v=1WGyNm-xexo",
            language: "Inglés (título en inglés; el ejercicio se entiende sin audio). No verificamos subtítulos.",
            languageShort: "Inglés",
            captions: "No verificado",
            duration: null,
            type: "demo",
            concepts: [{ id: "fisica:pff-patinador", why: "Saltos laterales de una pierna a la otra con caída controlada, el mismo gesto de los saltos de patinador.", timestamps: [] }],
            availability: "available",
            embed: "allowed",
            check: CHECK,
            contentReviewed: false,
            license: "No informada en lo que pudimos consultar. Se trata como contenido con derechos reservados: solo se inserta con el reproductor oficial.",
            foundAt: "Búsqueda en YouTube, 2026-12-16",
            notes: "Elegido porque el título y el canal corresponden exactamente al ejercicio de la ficha."
        },
        {
            id: "pf-video-plancha",
            title: "FIFA 11+ with Ontario Soccer: 7.1 - The Bench (Static)",
            author: "Ontario Soccer",
            channel: "Ontario Soccer",
            channelUrl: null,
            institution: "Ontario Soccer (programa FIFA 11+)",
            platform: "youtube",
            externalId: "Xet49p8dHN0",
            url: "https://www.youtube.com/watch?v=Xet49p8dHN0",
            language: "Inglés (título en inglés; el ejercicio se entiende sin audio). No verificamos subtítulos.",
            languageShort: "Inglés",
            captions: "No verificado",
            duration: null,
            type: "demo",
            concepts: [{ id: "fisica:pff-plancha-frontal", why: "Plancha frontal estática sobre los antebrazos, el nivel base de la ficha.", timestamps: [] }],
            availability: "available",
            embed: "allowed",
            check: CHECK,
            contentReviewed: false,
            license: "No informada en lo que pudimos consultar. Se trata como contenido con derechos reservados: solo se inserta con el reproductor oficial.",
            foundAt: "Búsqueda en YouTube, 2026-12-16",
            notes: "Elegido porque el título y el canal corresponden exactamente al ejercicio de la ficha."
        },
        {
            id: "pf-video-plancha-lateral",
            title: "FIFA 11+ Injury prevention exercises. Part 2 - The Side Bench",
            author: "Physio Club Engadine & Sutherland",
            channel: "Physio Club Engadine & Sutherland",
            channelUrl: null,
            institution: "Physio Club Engadine & Sutherland (programa FIFA 11+)",
            platform: "youtube",
            externalId: "gOarOZoLhb0",
            url: "https://www.youtube.com/watch?v=gOarOZoLhb0",
            language: "Inglés (título en inglés; el ejercicio se entiende sin audio). No verificamos subtítulos.",
            languageShort: "Inglés",
            captions: "No verificado",
            duration: null,
            type: "demo",
            concepts: [{ id: "fisica:pff-plancha-lateral", why: "Plancha lateral del programa FIFA 11+, la misma posición que describe la ficha.", timestamps: [] }],
            availability: "available",
            embed: "allowed",
            check: CHECK,
            contentReviewed: false,
            license: "No informada en lo que pudimos consultar. Se trata como contenido con derechos reservados: solo se inserta con el reproductor oficial.",
            foundAt: "Búsqueda en YouTube, 2026-12-16",
            notes: "Elegido porque el título y el canal corresponden exactamente al ejercicio de la ficha."
        }
    ];
});
