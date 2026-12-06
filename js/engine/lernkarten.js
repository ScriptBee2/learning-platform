import { appendHtml, closeOnBackdrop, closeOnEscape, setAccent } from "../core/dom.js";
import { panelHtml } from "../core/panel.js";

export const PANEL = { title: "lernkarten.title", icon: "karten", rank: 1 };   // Reiter tragen die Themenfarben

// Karteikasten im Seitenmenü: füllt box (ein leeres Element) mit Karten-Reitern und der Kastenfront.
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

function cardDialogHtml(t) {
  return '<div class="overlay" id="cardOverlay" hidden>' +
    '<div class="dialog bigcard" id="bigcard" role="dialog" aria-modal="true" aria-labelledby="cardTitle">' +
      '<button type="button" class="close close--on-accent" id="cardClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="bigcard__title" id="cardTitle"></div>' +
      '<div class="bigcard__body prose" id="cardBody"></div>' +
    "</div>" +
  "</div>";
}

function cardBodyHtml(card, t, math) {
  const listTag = card.ordered ? "ol" : "ul";
  return (card.intro ? "<p>" + card.intro + "</p>" : "") +
    "<" + listTag + ' class="formula-list">' +
      card.items.map(item =>
        "<li>" +
          '<span class="formula-list__label">' + item.label + "</span>" +
          '<span class="formula-list__math">' + (item.tex ? math.big(item.tex) : "<strong>" + item.text + "</strong>") + "</span>" +
        "</li>"
      ).join("") +
    "</" + listTag + ">" +
    (card.explainBtn
      ? '<button type="button" class="btn btn--primary btn--block lernkarte__explain" data-explain="' + card.explainBtn + '">&#9654; ' + t("lernkarten.explain") + "</button>"
      : "");
}

export function mount(slot, data, ctx) {
  const { t, sections, math } = ctx;
  const panel = appendHtml(slot, panelHtml(t, PANEL, '<div class="card-box"></div>'));
  const overlay = appendHtml(document.body, cardDialogHtml(t));
  const dialog = overlay.querySelector("#bigcard");
  const title = overlay.querySelector("#cardTitle");
  const body = overlay.querySelector("#cardBody");
  const closeButton = overlay.querySelector("#cardClose");

  const accentOf = card => card.accent || sections.find(section => section.id === card.section).accent;

  function open(card) {
    setAccent(dialog, accentOf(card));
    title.textContent = card.front;
    body.innerHTML = cardBodyHtml(card, t, math);
    overlay.hidden = false;
    closeButton.focus();
  }
  function close() {
    overlay.hidden = true;
  }

  fillCardBox(panel.querySelector(".card-box"), data.cards.map(card => ({ front: card.front, color: accentOf(card), open: () => open(card) })), t);

  closeButton.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
  return { close };
}
