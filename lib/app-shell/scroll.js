/**
 * Lleva al comienzo de la sección en las pantallas de Next que usan la estructura
 * principal: en escritorio desplaza #content; en celular (desplaza el documento)
 * vuelve al comienzo del contenido, debajo de la barra lateral.
 */
export function scrollToSectionTop() {
  const content = document.getElementById("content");
  if (!content) return window.scrollTo({ top: 0 });
  if (/(auto|scroll)/.test(getComputedStyle(content).overflowY)) {
    content.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const top = content.getBoundingClientRect().top + window.scrollY;
  if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
}
