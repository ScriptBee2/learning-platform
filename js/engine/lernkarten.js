import { appendHtml, closeOnBackdrop, closeOnEscape, setAccent } from "../core/dom.js";
import { panel } from "../core/panel.js";
import { explainKnopf, explainZeilen } from "../core/explain-knopf.js";
import { bilderEinsetzen, platzhalterHtml } from "../core/bilder.js";

export const PANEL = { key: "lernkarten", title: "lernkarten.title", icon: "karten", rank: 1 };   // Reiter tragen die Themenfarben
export const VORLAGEN = ["kern"];

// Karteikasten im Seitenmenü (nur die Reiter, ohne Dialog): füllt box (ein leeres Element) mit Karten-Reitern und der Kastenfront.
// cards: [{ front, open, color? }]; color ist eine Akzentfarbe für setAccent, oder style(button) färbt selbst.
export function fillCardBox(box, cards, t) {
  box.classList.add("card-box");
  box.innerHTML = '<div class="card-box__cards" style="--n:' + cards.length + '"></div>' +
    '<div class="card-box__front"><div class="card-box__label"><i></i><span></span><i></i></div></div>';
  box.querySelector(".card-box__label span").textContent =
    cards.length === 1 ? t("lernkarten.countOne") : t("lernkarten.count", { n: cards.length });
  const list = box.firstChild;
  for (const card of cards) {
    const button = appendHtml(list, '<button type="button" class="card-box__card"><span class="card-box__tab"></span><span class="card-box__peek" aria-hidden="true"></span></button>');
    const tab = button.firstChild;
    tab.textContent = card.front;
    tab.title = card.front;
    button.lastChild.textContent = t("lernkarten.open");
    if (card.color) setAccent(button, card.color);
    card.style?.(button);
    button.addEventListener("click", card.open);
  }
}

// Lern- und Lochkarten haben immer dieselbe Größe: die Standardgröße von .dialog (design/grundbausteine.md, Dialoge)
function cardDialogHtml(t) {
  return '<div class="overlay" id="cardOverlay" hidden>' +
    '<div class="dialog bigcard" id="bigcard" role="dialog" aria-modal="true" aria-labelledby="cardTitle">' +
      '<button type="button" class="close close--on-accent" id="cardClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="bigcard__title" id="cardTitle"></div>' +
      '<div class="bigcard__body prose" id="cardBody"></div>' +
    "</div>" +
  "</div>";
}

// Lernkarten einer Seite: Karteikasten in box und der Dialog für die große Karte.
// cards: [{ front, body, color?, style? }]
//   body   HTML der Rückseite (fertig gebaut: aus JSON, aus Formeln oder von der Seite erzeugt)
//   color  Akzentfarbe für setAccent, oder style(element) färbt Reiter und Dialog selbst (z. B. data-cat)
// ctx: { t }
// Gibt { open(index), close } zurück; close schließt die offene Karte (für Seiten, die alle Dialoge schließen).
export function createLernkarten(box, cards, { t }) {
  const overlay = appendHtml(document.body, cardDialogHtml(t));
  const dialog = overlay.querySelector("#bigcard");
  const title = overlay.querySelector("#cardTitle");
  const body = overlay.querySelector("#cardBody");
  const closeButton = overlay.querySelector("#cardClose");

  function open(index) {
    const card = cards[index];
    dialog.removeAttribute("style");
    delete dialog.dataset.cat;
    if (card.color) setAccent(dialog, card.color);
    card.style?.(dialog);
    title.textContent = card.front;
    body.innerHTML = card.body;
    bilderEinsetzen(body);
    overlay.hidden = false;
    closeButton.focus();
  }
  function close() {
    overlay.hidden = true;
  }

  fillCardBox(box, cards.map((card, index) => ({ front: card.front, color: card.color, style: card.style, open: () => open(index) })), t);
  closeButton.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
  return { open, close };
}

// Rückseite aus JSON: merksatz?, intro?, items? (Formel-Liste, itemsInRow: nebeneinander), points? (Stichpunkte), Schritt-für-Schritt-Knopf,
// explains? (mehrere Schritt-für-Schritt-Knöpfe, jeder mit eigener Überschrift), pictures?

function cardBodyHtml(card, t, math) {
  const listTag = card.ordered ? "ol" : "ul";
  const formulas = card.items?.length
    ? "<" + listTag + ' class="formula-list' + (card.itemsInRow ? " formula-list--row" : "") + '">' +
        card.items.map(item =>
          "<li>" +
            '<span class="formula-list__label">' + item.label + "</span>" +
            '<span class="formula-list__math">' + (item.tex ? math.big(item.tex) : "<strong>" + item.text + "</strong>") + "</span>" +
          "</li>"
        ).join("") +
      "</" + listTag + ">"
    : "";
  const points = card.points?.length
    ? '<ul class="card-list">' + card.points.map(point => "<li><strong>" + point.term + "</strong>: " + point.text + "</li>").join("") + "</ul>"
    : "";
  const pictures = card.pictures?.length
    ? '<div class="card-example card-example--bilder">' +
        card.pictures.map(picture =>
          '<div class="card-example__item' + (picture.nurPc ? " card-example__item--nur-pc" : "") + '">' + platzhalterHtml(picture.src) +
            (picture.caption ? '<span class="card-example__cap' + (picture.captionNurPc ? " card-example__cap--nur-pc" : "") + '">' + picture.caption + "</span>" : "") + "</div>"
        ).join("") +
      "</div>"
    : "";
  return (card.merksatz ? '<p class="merksatz">' + card.merksatz + "</p>" : "") +
    (card.intro ? "<p>" + card.intro + "</p>" : "") +
    formulas +
    points +
    (card.explainBtn ? explainKnopf(card.explainBtn, t) : "") +
    (card.explains?.length ? explainZeilen(card.explains.map(e => ({ id: e.explainBtn, label: e.label }))) : "") +
    pictures;
}

export function mount(slot, data, ctx) {
  const { t, sections, math } = ctx;
  const box = Object.assign(document.createElement("div"), { className: "card-box" });
  slot.append(panel(t, PANEL, box));
  const accentOf = card => card.accent || sections.find(section => section.id === card.section).accent;
  const cards = data.cards.map(card => ({ front: card.front, color: accentOf(card), body: cardBodyHtml(card, t, math) }));
  return createLernkarten(box, cards, { t });
}
