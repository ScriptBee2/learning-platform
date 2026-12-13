// SVG-Bilder (assets/bilder/<fach>/*.svg) werden geladen und direkt ins HTML gesetzt, nicht als <img>:
// So erreicht die Übersetzung ihre Texte. Jedes Bild gibt es nur einmal für alle Sprachen. Jeder Text im SVG ist leer
// und trägt data-i18n="<fach>.bild.<bild>.<n>"; die Wörter stehen nur in i18n/<sprache>.json.
import { siteUrl } from "./site.js";
import { loadTranslator, STANDARD_SPRACHE } from "./i18n.js";
import { translateDom } from "./dom.js";

const quellen = new Map();       // URL → Promise<SVG-Text>
let sprache = null;              // Inhaltssprache der Seite (bildSprache); sonst die Sprache des Dokuments
let laufnummer = 0;              // macht IDs eindeutig, wenn mehrere Bilder auf einer Seite stehen

export function bildSprache(lang) {
  sprache = lang;
}

function quelle(src) {
  const url = siteUrl(src).href;
  if (!quellen.has(url)) {
    quellen.set(url, fetch(url).then(response => {
      if (!response.ok) throw new Error("Bild nicht geladen: " + url);
      return response.text();
    }));
  }
  return quellen.get(url);
}

// IDs (z. B. Pfeilspitzen) mit einem Vorsatz versehen, damit zwei Bilder auf einer Seite sich nicht stören
function eigeneIds(text) {
  const vorsatz = "b" + (++laufnummer) + "-";
  const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  for (const id of ids) {
    text = text.replaceAll(`id="${id}"`, `id="${vorsatz}${id}"`)
      .replaceAll(`url(#${id})`, `url(#${vorsatz}${id})`)
      .replaceAll(`href="#${id}"`, `href="#${vorsatz}${id}"`);
  }
  return text;
}

// Setzt das SVG in hülle (leer) ein. Größe über CSS; das Seitenverhältnis kommt aus der viewBox.
export async function bildEinsetzen(huelle, src, lang = sprache ?? document.documentElement.lang ?? STANDARD_SPRACHE) {
  const [text, t] = await Promise.all([quelle(src), loadTranslator(lang)]);
  const svg = new DOMParser().parseFromString(eigeneIds(text), "image/svg+xml").documentElement;
  if (svg.nodeName !== "svg") throw new Error("Kein SVG: " + src);
  svg.querySelectorAll("script").forEach(node => node.remove());
  translateDom(svg, t);
  const [, , breite, hoehe] = svg.getAttribute("viewBox").split(/[\s,]+/).map(Number);
  svg.style.aspectRatio = breite + " / " + hoehe;
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  huelle.replaceChildren(document.importNode(svg, true));
}

// Alle Platzhalter <span class="svg-bild" data-svg="pfad"> in root füllen (z. B. nach innerHTML)
export function bilderEinsetzen(root) {
  return Promise.all([...root.querySelectorAll(".svg-bild[data-svg]")].map(huelle => bildEinsetzen(huelle, huelle.dataset.svg)));
}

export function platzhalterHtml(src) {
  return '<span class="svg-bild" data-svg="' + src + '"></span>';
}
