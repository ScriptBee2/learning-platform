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

// Echter modaler Dialog: solange overlay offen ist, ist alles andere auf der Seite inert (kein Tab-Fokus, kein
// Screenreader). Beim Schließen wieder frei, der Fokus kehrt zum Auslöser zurück. Gibt { oeffnen, schliessen } zurück.
export function modal(overlay) {
  let ausloeser = null;
  let inert = [];
  return {
    oeffnen(fokus) {
      if (!overlay.hidden) return;
      ausloeser = document.activeElement;
      inert = [...document.body.children].filter(node => node !== overlay && !node.inert);
      inert.forEach(node => { node.inert = true; });
      overlay.hidden = false;
      fokus?.focus();
    },
    schliessen() {
      if (overlay.hidden) return;
      overlay.hidden = true;
      inert.forEach(node => { node.inert = false; });
      inert = [];
      if (ausloeser?.isConnected) ausloeser.focus();
      ausloeser = null;
    }
  };
}

// Erklär-Tipps (.tip, css/base.css) antippbar machen: Antippen öffnet die Sprechblase, nochmal Antippen oder Tippen
// daneben schließt sie. Mit Maus genügt Darüberfahren (CSS); Klicks mit der Maus ändern nichts. Gibt alleZu() zurück.
export function tippsAntippbar(root) {
  const alleZu = () => root.querySelectorAll(".tip.is-open").forEach(tip => tip.classList.remove("is-open"));
  root.addEventListener("click", event => {
    const tip = event.target.closest(".tip");
    if (event.pointerType === "mouse") return;
    const warOffen = tip?.classList.contains("is-open");
    alleZu();
    if (tip && !warOffen) tip.classList.add("is-open");
  });
  return alleZu;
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
  for (const node of root.querySelectorAll("[data-i18n]")) {
    node.textContent = (node.dataset.i18nVor ?? "") + t(node.dataset.i18n);   // data-i18n-vor: Zeichen davor, z. B. „← “
    if (node.dataset.icon) node.insertAdjacentHTML("afterbegin", ICONS[node.dataset.icon]);   // Panel-Titel fester Seiten
  }
  for (const node of root.querySelectorAll("[data-i18n-html]")) node.innerHTML = t(node.dataset.i18nHtml);
  for (const node of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of node.dataset.i18nAttr.split(";")) {
      const [attribute, key] = pair.split(":");
      node.setAttribute(attribute, t(key));
    }
  }
}
