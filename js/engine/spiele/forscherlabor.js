// Forscher-Labor: Ein Versuch ist aufgebaut, man sagt voraus, was passiert, dann läuft der Versuch ab.
// Das Maskottchen erklärt in seiner Sprechblase, warum. Jede richtige Vorhersage gibt einen Punkt.
// Texte in der Spieldatei unter `versuche`, Zeichnungen in ./forscherlabor-versuche.js.
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../../core/dom.js";
import { createTimers } from "../../core/timers.js";
import { createLab } from "./forscherlabor-versuche.js";

const TIPP_MS = 35;     // etwa so schnell tippt die Sprechblase ein Zeichen (mit Pausen an Satzzeichen)
const LESE_MS = 3500;  // danach noch so lange zum Lesen

const shuffle = list => list.map(value => [Math.random(), value]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

function laborHtml(t, spiel) {
  return '<div class="overlay" id="spielLabor" hidden>' +
    '<div class="dialog spiel-dialog accent-' + spiel.accent + '" role="dialog" aria-modal="true" aria-labelledby="laborTitel">' +
      '<button type="button" class="close" id="laborClose" aria-label="' + t("common.close") + '" hidden>&times;</button>' +
      '<div class="spiel-hud">' +
        '<div class="spiel-hud__target" id="laborTitel">' + spiel.titel + "</div>" +
        '<div class="spiel-hud__right" id="laborHudRight" hidden>' +
          '<span class="spiel-hud__score">' + t("spiele.scoreLabel") + ' <b id="laborScore">0</b></span>' +
          '<button type="button" class="btn btn--sm" id="laborAbbr">' + t("spiele.cancel") + "</button>" +
        "</div>" +
      "</div>" +
      '<div id="laborPlay" hidden>' +
        '<div class="labor-scene"><svg id="laborStage" viewBox="0 0 600 300" role="img" aria-label="' + t("spiele.labor.stage") + '"></svg>' +
        "</div>" +
        '<div class="labor-ask" id="laborAsk">' +
          '<div class="labor-ask__mascot" id="laborMascot"></div>' +
          '<div class="labor-ask__main"><p class="labor-q" id="laborQ"></p><div class="spiel-race-opts" id="laborOpts"></div></div>' +
        "</div>" +
      "</div>" +
      '<div class="spiel-screen labor-screen" id="laborOv" hidden></div>' +
    "</div>" +
  "</div>";
}

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const overlay  = appendHtml(document.body, laborHtml(t, spiel));
  const $        = id => overlay.querySelector("#" + id);
  const play     = $("laborPlay");
  const ov       = $("laborOv");
  const ask      = $("laborAsk");
  const opts     = $("laborOpts");
  const scoreEl  = $("laborScore");
  const hudRight = $("laborHudRight");
  const btnClose = $("laborClose");

  const timers = createTimers();
  const lab = createLab($("laborStage"), timers);
  let order = [], nr = 0, punkte = 0, fehler = [], narr = null, sprecher = null;

  function stopAll() {
    timers.clear();
    lab.stop();
    if (narr) { narr.destroy(); narr = null; }
    if (sprecher) { sprecher.destroy(); sprecher = null; }
  }

  function zeigeSchirm(html) {
    play.hidden = true;
    ov.hidden = false;
    ov.innerHTML = html;
  }

  const nochmalAufhoerenHtml = () =>
    '<div class="btn-row">' +
      '<button type="button" class="btn btn--primary" id="lAgain">' + t("spiele.again") + "</button>" +
      '<button type="button" class="btn" id="lStop">' + t("spiele.stop") + "</button>" +
    "</div>";

  function bindNochmalAufhoeren() {
    ov.querySelector("#lAgain").addEventListener("click", start);
    ov.querySelector("#lStop").addEventListener("click", close);
  }

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    zeigeSchirm(
      '<div class="spiel-mascot" id="lStartMascot"></div>' +
      "<h2>" + spiel.titel + "</h2>" +
      "<p>" + t("spiele.labor.startHint", { n: data.versuche.length }) + "</p>" +
      '<button type="button" class="btn btn--primary" id="lStartBtn">' + t("spiele.startCta") + "</button>");
    narr = mascot.createNarrator(ov.querySelector("#lStartMascot"));
    ov.querySelector("#lStartBtn").addEventListener("click", start);
  }

  function start() {
    stopAll();
    order = shuffle(data.versuche);
    nr = 0; punkte = 0; fehler = [];
    scoreEl.textContent = "0";
    ov.hidden = true;
    play.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    sprecher = mascot.createSpeaker($("laborMascot"));
    naechster();
  }

  function naechster() {
    if (nr >= order.length) { ende(); return; }
    const versuch = order[nr++];
    sprecher.hide();
    ask.classList.remove("is-right", "is-wrong");
    lab.show(versuch.id, versuch.labels);
    $("laborQ").innerHTML = versuch.frage;
    opts.innerHTML = "";
    // antworten[0] ist richtig; angezeigt gemischt (oder nach Text sortiert, z. B. A, B, C)
    const liste = versuch.antworten.map((text, k) => ({ text, richtig: k === 0 }));
    const reihe = versuch.sortiert ? liste.sort((a, b) => a.text.localeCompare(b.text)) : shuffle(liste);
    reihe.forEach(antwort => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "spiel-race-opt";
      button.textContent = antwort.text;
      if (antwort.richtig) button.dataset.richtig = "";
      button.addEventListener("click", () => tippen(versuch, button));
      opts.appendChild(button);
    });
  }

  async function tippen(versuch, button) {
    const buttons = [...opts.children];
    buttons.forEach(b => { b.disabled = true; b.classList.toggle("labor-dim", b !== button); });
    await lab.run();
    if (play.hidden) return;                      // inzwischen abgebrochen
    const ok = button.hasAttribute("data-richtig");
    buttons.forEach(b => b.classList.remove("labor-dim"));
    opts.querySelector("[data-richtig]").classList.add("spiel-right");
    if (ok) {
      punkte++;
      scoreEl.textContent = punkte;
      scoreEl.classList.remove("labor-pop");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("labor-pop");
    } else {
      button.classList.add("spiel-wrong");
      fehler.push(versuch.name);
    }
    ask.classList.add(ok ? "is-right" : "is-wrong");
    sprecher.say(versuch.warum, t(ok ? "spiele.labor.right" : "spiele.labor.wrong"));
    // Zeit zum Lesen: so lange, wie das Maskottchen tippt, plus ein paar Sekunden; dann geht es von selbst weiter
    timers.later(naechster, versuch.warum.length * TIPP_MS + LESE_MS);
  }

  function ende() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    const perfekt = punkte === order.length;
    const chips = fehler.length
      ? '<p class="spiel-chips__title">' + t("spiele.labor.tricky") + '</p><div class="spiel-chips">' +
        fehler.map(name => '<span class="spiel-chip">' + name + "</span>").join("") + "</div>"
      : "";
    zeigeSchirm(
      '<div class="spiel-mascot" id="lEndMascot"></div>' +
      "<h2>" + (perfekt ? t("spiele.labor.perfectTitle") : t("spiele.labor.resultTitle", { n: punkte, total: order.length })) + "</h2>" +
      "<p>" + t(perfekt ? "spiele.labor.perfectLine" : "spiele.labor.line") + "</p>" +
      chips + nochmalAufhoerenHtml());
    mascot.showResult(ov.querySelector("#lEndMascot"), punkte, order.length);
    bindNochmalAufhoeren();
  }

  // vorzeitig abbrechen: trauriges Maskottchen, Nochmal / Aufhören (wie bei den anderen Spielen)
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    zeigeSchirm('<div class="spiel-mascot spiel-mascot--bare" id="lAbbrMascot"></div>' + nochmalAufhoerenHtml());
    mascot.showResult(ov.querySelector("#lAbbrMascot"), 0, 1);
    bindNochmalAufhoeren();
  }

  function open() {
    overlay.hidden = false;
    zeigeStart();
  }

  function close() {
    stopAll();
    overlay.hidden = true;
  }

  $("laborAbbr").addEventListener("click", abbrechen);
  btnClose.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);

  return { open, close };
}
