import * as MathTex from "../core/math.js";
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { sectionAccent } from "./regelkarten.js";

function cardDialogHtml(t) {
  return '<div class="overlay" id="cardOverlay" hidden>' +
    '<div class="dialog bigcard" id="bigcard" role="dialog" aria-modal="true" aria-labelledby="cardTitle">' +
      '<button type="button" class="close close--on-accent" id="cardClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="bigcard__title" id="cardTitle"></div>' +
      '<div class="bigcard__body prose" id="cardBody"></div>' +
    "</div>" +
  "</div>";
}

function cardBodyHtml(card, t) {
  const listTag = card.ordered ? "ol" : "ul";
  return (card.intro ? "<p>" + card.intro + "</p>" : "") +
    "<" + listTag + ' class="formula-list">' +
      card.items.map(item =>
        "<li>" +
          '<span class="formula-list__label">' + item.label + "</span>" +
          '<span class="formula-list__math">' + (item.tex ? MathTex.big(item.tex) : "<strong>" + item.text + "</strong>") + "</span>" +
        "</li>"
      ).join("") +
    "</" + listTag + ">" +
    (card.explainBtn
      ? '<button type="button" class="btn btn--primary btn--block lernkarte__explain" data-explain="' + card.explainBtn + '">&#9654; ' + t("lernkarten.explain") + "</button>"
      : "");
}

export function mount(slot, data, ctx) {
  const { t, content } = ctx;
  const panel = appendHtml(slot,
    '<section class="panel"><h2 class="panel__title">' + t("lernkarten.title") + '</h2><div class="card-stack"></div></section>');
  const overlay = appendHtml(document.body, cardDialogHtml(t));
  const dialog = overlay.querySelector("#bigcard");
  const title = overlay.querySelector("#cardTitle");
  const body = overlay.querySelector("#cardBody");
  const closeButton = overlay.querySelector("#cardClose");

  const accentOf = card => "var(--" + (card.accent || sectionAccent(content, card.section)) + ")";

  function open(card) {
    dialog.style.setProperty("--accent", accentOf(card));
    title.textContent = card.front;
    body.innerHTML = cardBodyHtml(card, t);
    overlay.hidden = false;
    closeButton.focus();
  }
  function close() {
    overlay.hidden = true;
  }

  const stack = panel.querySelector(".card-stack");
  for (const card of data.cards) {
    const chip = appendHtml(stack, '<button type="button" class="card-chip"></button>');
    chip.style.setProperty("--accent", accentOf(card));
    chip.textContent = card.front;
    chip.addEventListener("click", () => open(card));
  }

  closeButton.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
}
