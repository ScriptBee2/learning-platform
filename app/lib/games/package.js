// Game packages: a game lives with HTML, CSS and JS in its own folder (games/<id>/).
// loadPackage fetches the templates (<id>.html) and attaches the stylesheet (<id>.css) to the page once.
// The page does not know the game's files; it only calls create(game, data, ctx) → { dialog, open, close }.
import { translateDom } from "../../js/core/dom.js";
import { openOverlay } from "../../js/core/dialog.js";
import { fetchText } from "../../js/core/paths.js";

export function loadPackage(folder, id) {
  const css = new Promise((resolve, reject) => {
    const href = new URL(id + ".css", folder).href;
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
    link.onload = resolve;
    link.onerror = () => reject(new Error("game CSS not loaded: " + href));
    document.head.appendChild(link);
  });
  const html = fetchText(new URL(id + ".html", folder).href);
  return Promise.all([html, css]).then(([text]) => {
    const holder = document.createElement("template");
    holder.innerHTML = text;
    // image paths in the templates are relative to the package folder (like in the CSS), not to the page
    for (const template of holder.content.querySelectorAll("template")) {
      for (const node of template.content.querySelectorAll("[src]")) node.src = new URL(node.getAttribute("src"), folder).href;
    }
    return holder.content;
  });
}

// clones a template (<template data-template="name">) and translates its data-i18n texts
export function template(templates, name, t) {
  const holder = templates.querySelector('template[data-template="' + name + '"]');
  if (!holder) throw new Error(`game template missing: ${name}`);
  const node = holder.content.cloneNode(true);
  translateDom(node, t);
  return node;
}

// restarts a CSS animation that runs through a class (the same class twice in a row)
export function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

// A translated sentence with a highlighted part, e.g. „Fang alle {kind}!“: t(…, { kind: GAP }) gives the sentence
// with a gap; textWithGap spreads it over [data-ref="before"] and [data-ref="after"]; the game fills the part
// in between itself. No HTML from translations.
export const GAP = "\u0001";
export function textWithGap(node, text) {
  const [before, after = ""] = text.split(GAP);
  node.querySelector('[data-ref="before"]').textContent = before;
  node.querySelector('[data-ref="after"]').textContent = after;
}

// Shows the game's dialog (built once) in an overlay, the app's one way of closing (design/base-components.md,
// Dialoge). Phone: as a view of the bottom bar, which stays usable. escape: what Escape and a click beside do
// (during the game: cancel, otherwise close). onClose runs when the overlay is gone. id: the overlay gets
// the class game-<id>. Returns the overlay entry.
export function showFrame(dialog, { id, escape, onClose }) {
  const entry = openOverlay(dialog, { view: "phone", escape, onClose });
  entry.overlay.classList.add("game-" + id);
  return entry;
}
