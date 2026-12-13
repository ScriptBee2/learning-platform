// Feste HTML-Gerüste der Bausteine (Panel, Startschirm, Quiz, Übungen, Regelkarten) liegen als <template> in
// html/vorlagen/<datei>.html. Die Seite lädt sie einmal vor dem Aufbau (ladeVorlagen); danach klont vorlage() sie
// ohne Warten. JS füllt nur noch Inhalte ein (textContent; innerHTML nur für Inhalte mit HTML/KaTeX aus den Daten).
// Texte: data-i18n / data-i18n-attr wie auf den festen Seiten (translateDom).
import { siteUrl } from "./site.js";
import { translateDom } from "./dom.js";

let ablage = null;   // erst beim ersten Laden: Module werden auch ohne Browser importiert (Tests)
const geladen = new Map();

export function ladeVorlagen(dateien) {
  return Promise.all([...new Set(dateien)].map(datei => {
    if (!geladen.has(datei)) {
      const url = siteUrl("html/vorlagen/" + datei + ".html");
      geladen.set(datei, fetch(url, { cache: "no-cache" }).then(response => {
        if (!response.ok) throw new Error("Vorlagen nicht geladen: " + url);
        return response.text();
      }).then(text => {
        const holder = document.createElement("template");
        holder.innerHTML = text;
        ablage ??= document.createDocumentFragment();
        ablage.append(...holder.content.querySelectorAll("template"));
      }));
    }
    return geladen.get(datei);
  }));
}

// Klont <template data-vorlage="name"> und übersetzt die Texte. Gibt das erste Element zurück.
export function vorlage(name, t) {
  const template = ablage?.querySelector('template[data-vorlage="' + name + '"]');
  if (!template) throw new Error("Vorlage fehlt: " + name + " (ladeVorlagen vergessen?)");
  const kopie = template.content.cloneNode(true);   // im Fragment übersetzen: so zählt auch das oberste Element
  if (t) translateDom(kopie, t);
  return kopie.firstElementChild;
}

// Kurzform für Teile im geklonten Gerüst: <… data-ref="name">
export function refs(root) {
  const out = {};
  for (const node of root.querySelectorAll("[data-ref]")) out[node.dataset.ref] = node;
  return out;
}

// Übersetzter Text mit einer hervorgehobenen Stelle (z. B. „<b>7</b> von 10“): Platzhalter LUECKE, dann
// vor/Lücke/nach in drei Knoten. Kein HTML aus Übersetzungen.
export const LUECKE = "\u0001";
export function textMitLuecke(node, text) {
  const [vor, nach = ""] = text.split(LUECKE);
  node.querySelector('[data-ref="vor"]').textContent = vor;
  node.querySelector('[data-ref="nach"]').textContent = nach;
}
