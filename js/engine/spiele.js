// Engine „spiele": Panel in der Seitenleiste, Spielauswahl und die einzelnen Spiele.
// Ein Spiel ist ein Paket in spiele/<id>/ (HTML-Templates, CSS, JS) mit create(spiel, data, ctx) → { open, close, fenster }.
//   fenster      Promise auf das Overlay des Spiels (hier kommt der Spielkopf fürs Handy hinein)
//   ctx.nachSchliessen  ruft das Spiel, nachdem es sich geschlossen hat
// Handy: die Spielauswahl ist eine Ansicht der unteren Leiste (.overlay--ansicht, js/page/leiste.js). Ein gewähltes Spiel
// übernimmt die Ansicht; schließt es sich selbst (Alle Spiele, Aufhören, Escape), kommt die Spielauswahl zurück.
// Spiele aus den Daten, die es hier nicht gibt (oder mit "soon": true), erscheinen als „Bald".
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import * as wortfangen from "../../spiele/wortfangen/wortfangen.js";
import * as wortrennen from "../../spiele/wortrennen/wortrennen.js";
import * as forscherlabor from "../../spiele/forscherlabor/forscherlabor.js";
import * as sortierband from "../../spiele/sortierband/sortierband.js";
import { panel, ICONS } from "../core/panel.js";
import { vorlage } from "../core/vorlagen.js";

export const GAMES = { wortfangen, wortrennen, forscherlabor, sortierband };
export const PANEL = { key: "spiele", title: "spiele.panelTitle", icon: "wuerfel", accent: "green", rank: 4 };
export const VORLAGEN = ["kern", "spiele"];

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

  const ANSICHT = "overlay--ansicht";
  const fenster = new Map();   // id → Overlay des Spiels, sobald sein Paket geladen ist
  const games = new Map(data.spiele.filter(isPlayable).map(spiel => {
    const game = GAMES[spiel.id].create(spiel, data, { ...ctx, nachSchliessen: () => nachSpiel(spiel.id) });
    game.fenster.then(overlay => {
      fenster.set(spiel.id, overlay);
      const kopf = vorlage("spiel-kopf", t);
      const name = kopf.querySelector(".spiel-kopf__name");
      name.textContent = spiel.titel;
      name.insertAdjacentHTML("afterbegin", ICONS.wuerfel);
      overlay.querySelector(".spiel-dialog").prepend(kopf);
    });
    return [spiel.id, game];
  }));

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
      const id = button.dataset.spiel;
      // Ansicht der Leiste geht von der Auswahl auf das Spiel über (im selben Schritt, bevor die Leiste nachsieht)
      if (chooseOverlay.classList.contains(ANSICHT)) {
        chooseOverlay.classList.remove(ANSICHT);
        fenster.get(id)?.classList.add(ANSICHT);
      }
      closeChoose();
      games.get(id).open();
    }));

  // Spiel hat sich selbst geschlossen: war es eine Ansicht, kommt die Spielauswahl zurück
  function nachSpiel(id) {
    const overlay = fenster.get(id);
    if (!overlay?.classList.contains(ANSICHT)) return;
    overlay.classList.remove(ANSICHT);
    chooseOverlay.classList.add(ANSICHT);
    openChoose();
  }

  function close() {
    closeChoose();
    games.forEach(game => game.close());
  }
  return { close };
}
