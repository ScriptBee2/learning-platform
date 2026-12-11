// Spiel-Pakete: ein Spiel liegt mit HTML, CSS und JS in einem eigenen Ordner (spiele/<id>/).
// ladePaket holt die Templates (<id>.html) und hängt das Stylesheet (<id>.css) einmal an die Seite.
// Die Seite selbst kennt die Dateien des Spiels nicht; sie ruft nur create(spiel, data, ctx) → { open, close } auf.
import { translateDom } from "../../core/dom.js";

export function ladePaket(ordner, id) {
  const css = new Promise((resolve, reject) => {
    const href = new URL(id + ".css", ordner).href;
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
    link.onload = resolve;
    link.onerror = () => reject(new Error("Spiel-CSS nicht geladen: " + href));
    document.head.appendChild(link);
  });
  const html = fetch(new URL(id + ".html", ordner), { cache: "no-cache" }).then(response => {
    if (!response.ok) throw new Error("Spiel-Templates nicht geladen: " + response.url);
    return response.text();
  });
  return Promise.all([html, css]).then(([text]) => {
    const holder = document.createElement("template");
    holder.innerHTML = text;
    // Bildpfade in den Templates gelten wie im CSS relativ zum Paketordner, nicht zur Seite
    for (const vorlage of holder.content.querySelectorAll("template")) {
      for (const node of vorlage.content.querySelectorAll("[src]")) node.src = new URL(node.getAttribute("src"), ordner).href;
    }
    return holder.content;
  });
}

// Klont ein Template (<template data-vorlage="name">) und übersetzt seine data-t-Texte
export function vorlage(vorlagen, name, t) {
  const node = vorlagen.querySelector('template[data-vorlage="' + name + '"]').content.cloneNode(true);
  translateDom(node, t);
  return node;
}

// Startet eine CSS-Animation neu, die über eine Klasse läuft (dieselbe Klasse zweimal hintereinander)
export function neuAnimieren(element, klasse) {
  element.classList.remove(klasse);
  void element.offsetWidth;
  element.classList.add(klasse);
}

// Ein übersetzter Satz mit hervorgehobenem Teil, z. B. „Fang alle {art}!": t(…, { art: LUECKE }) liefert den Satz mit Lücke,
// textMitLuecke verteilt ihn auf [data-ref="vor"] und [data-ref="nach"]; das Spiel füllt den Teil dazwischen selbst.
export const LUECKE = "\u0001";
export function textMitLuecke(node, text) {
  const [vor, nach = ""] = text.split(LUECKE);
  node.querySelector('[data-ref="vor"]').textContent = vor;
  node.querySelector('[data-ref="nach"]').textContent = nach;
}
