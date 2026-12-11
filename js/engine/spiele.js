// Engine „spiele": Panel in der Seitenleiste, Spielauswahl und die einzelnen Spiele.
// Ein Spiel ist ein Paket in spiele/<id>/ (HTML-Templates, CSS, JS) mit create(spiel, data, ctx) → { open, close }.
// Spiele aus den Daten, die es hier nicht gibt (oder mit "soon": true), erscheinen als „Bald".
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import * as wortfangen from "../../spiele/wortfangen/wortfangen.js";
import * as wortrennen from "../../spiele/wortrennen/wortrennen.js";
import * as forscherlabor from "../../spiele/forscherlabor/forscherlabor.js";
import * as sortierband from "../../spiele/sortierband/sortierband.js";
import { panel, ICONS } from "../core/panel.js";

export const GAMES = { wortfangen, wortrennen, forscherlabor, sortierband };
export const PANEL = { key: "spiele", title: "spiele.panelTitle", icon: "wuerfel", accent: "green", rank: 4 };
export const VORLAGEN = ["kern"];

function panelKnopf(t) {
  const knopf = Object.assign(document.createElement("button"), { type: "button", className: "btn btn--primary btn--block", id: "spielOpen" });
  knopf.textContent = t("spiele.open");
  return knopf;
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
      '<div class="spiel-choose__head"><h2 id="spielChooseTitle">' + ICONS.wuerfel + t("spiele.chooseTitle") + "</h2></div>" +
      '<div class="spiel-grid">' + spiele.map(spiel => postitHtml(spiel, isPlayable(spiel), t)).join("") + "</div>" +
    "</div>" +
  "</div>";
}

export function mount(slot, data, ctx) {
  const { t } = ctx;
  const isPlayable = spiel => !spiel.soon && Object.hasOwn(GAMES, spiel.id);

  const games = new Map(data.spiele.filter(isPlayable)
    .map(spiel => [spiel.id, GAMES[spiel.id].create(spiel, data, ctx)]));

  const openBtn = panelKnopf(t);
  slot.append(panel(t, PANEL, openBtn));
  const chooseOverlay = appendHtml(document.body, chooseHtml(t, data.spiele, isPlayable));

  function openChoose() {
    chooseOverlay.hidden = false;
    chooseOverlay.querySelector("#spielChooseClose").focus();
  }

  function closeChoose() {
    chooseOverlay.hidden = true;
  }

  openBtn.addEventListener("click", openChoose);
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
