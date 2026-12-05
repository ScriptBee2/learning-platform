// Engine „spiele": Panel in der Seitenleiste, Spielauswahl und die einzelnen Spiele.
// Ein Spiel ist ein Modul in ./spiele/<id>.js mit create(spiel, data, ctx) → { open, close }.
// Spiele aus den Daten, die es hier nicht gibt (oder mit "soon": true), erscheinen als „Bald".
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import * as wortfangen from "./spiele/wortfangen.js";
import * as wortrennen from "./spiele/wortrennen.js";

export const GAMES = { wortfangen, wortrennen };

function panelHtml(t, accent) {
  return '<section class="panel' + (accent ? " accent-" + accent : "") + '">' +
    '<h2 class="panel__title">' + t("spiele.panelTitle") + "</h2>" +
    '<button type="button" class="btn btn--primary btn--block spiel-panel__btn" id="spielOpen">' + t("spiele.open") + "</button>" +
  "</section>";
}

function postitHtml(spiel, playable, t) {
  const icon = '<span class="spiel-postit__icon" aria-hidden="true">' + spiel.icon + "</span>" +
               '<span class="spiel-postit__title">' + spiel.titel + "</span>";
  if (!playable) {
    return '<div class="spiel-postit spiel-postit--soon accent-' + spiel.accent + '">' + icon +
      '<span class="spiel-postit__badge">' + t("spiele.soon") + "</span></div>";
  }
  return '<button type="button" class="spiel-postit accent-' + spiel.accent + '" data-spiel="' + spiel.id + '">' + icon + "</button>";
}

function chooseHtml(t, spiele, isPlayable) {
  return '<div class="overlay" id="spielChoose" hidden>' +
    '<div class="dialog spiel-choose" role="dialog" aria-modal="true" aria-labelledby="spielChooseTitle">' +
      '<button type="button" class="close" id="spielChooseClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="spiel-choose__head"><h2 id="spielChooseTitle">' + t("spiele.chooseTitle") + "</h2></div>" +
      '<div class="spiel-grid">' + spiele.map(spiel => postitHtml(spiel, isPlayable(spiel), t)).join("") + "</div>" +
    "</div>" +
  "</div>";
}

export function mount(slot, data, ctx) {
  const { t } = ctx;
  const isPlayable = spiel => !spiel.soon && Object.hasOwn(GAMES, spiel.id);

  const games = new Map(data.spiele.filter(isPlayable)
    .map(spiel => [spiel.id, GAMES[spiel.id].create(spiel, data, ctx)]));

  const panel = appendHtml(slot, panelHtml(t, ctx.typ.accent));
  const chooseOverlay = appendHtml(document.body, chooseHtml(t, data.spiele, isPlayable));

  function openChoose() {
    chooseOverlay.hidden = false;
    chooseOverlay.querySelector("#spielChooseClose").focus();
  }

  function closeChoose() {
    chooseOverlay.hidden = true;
  }

  panel.querySelector("#spielOpen").addEventListener("click", openChoose);
  chooseOverlay.querySelector("#spielChooseClose").addEventListener("click", closeChoose);
  closeOnBackdrop(chooseOverlay, closeChoose);
  closeOnEscape(chooseOverlay, closeChoose);
  chooseOverlay.querySelectorAll(".spiel-postit[data-spiel]").forEach(button =>
    button.addEventListener("click", () => {
      closeChoose();
      games.get(button.dataset.spiel).open();
    }));

  function close() {
    closeChoose();
    games.forEach(game => game.close());
  }
  return { close };
}
