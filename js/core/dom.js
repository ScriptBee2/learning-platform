import { ICONS } from "./panel.js";
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => HTML_ESCAPES[char]);
}

export function appendHtml(parent, html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  const element = template.content.firstElementChild;
  parent.appendChild(element);
  return element;
}

// Setzt die Akzentfarbe eines Elements: Palettenname ("blue") oder "var(--blue)".
// --accent-text bekommt die dunkle Stufe derselben Farbe (Schrift), siehe base.css.
export function setAccent(element, color) {
  const name = String(color).replace(/^var\(--(.+)\)$/, "$1");
  element.style.setProperty("--accent", "var(--" + name + ")");
  element.style.setProperty("--accent-text", "var(--" + name + "-text)");
}

export function closeOnBackdrop(overlay, close) {
  overlay.addEventListener("click", event => {
    if (event.target === overlay) close();
  });
}

export function closeOnEscape(overlay, close) {
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) close();
  });
}

export function translateDom(root, t) {
  for (const node of root.querySelectorAll("[data-t]")) {
    node.textContent = (node.dataset.tVor ?? "") + t(node.dataset.t);   // data-t-vor: Zeichen davor, z. B. „← “
    if (node.dataset.icon) node.insertAdjacentHTML("afterbegin", ICONS[node.dataset.icon]);   // Panel-Titel fester Seiten
  }
  for (const node of root.querySelectorAll("[data-t-html]")) node.innerHTML = t(node.dataset.tHtml);
  for (const node of root.querySelectorAll("[data-t-attr]")) {
    for (const pair of node.dataset.tAttr.split(";")) {
      const [attribute, key] = pair.split(":");
      node.setAttribute(attribute, t(key));
    }
  }
}
