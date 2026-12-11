// Forscher-Labor: Ein Versuch ist aufgebaut, man sagt voraus, was passiert, dann läuft der Versuch ab.
// Das Maskottchen erklärt in seiner Sprechblase, warum. Jede richtige Vorhersage gibt einen Punkt.
// Texte in der Spieldatei unter `versuche`, Zeichnungen in ./forscherlabor-versuche.js.
// Spiel-Paket: Gerüst in forscherlabor.html, Aussehen in forscherlabor.css, hier nur das Verhalten.
import { closeOnBackdrop, closeOnEscape } from "../../js/core/dom.js";
import { createTimers } from "../../js/core/timers.js";
import { ladePaket, vorlage, neuAnimieren } from "../../js/engine/spiele/paket.js";
import { createLab } from "./forscherlabor-versuche.js";

const TIPP_MS = 35;     // etwa so schnell tippt die Sprechblase ein Zeichen (mit Pausen an Satzzeichen)
const LESE_MS = 3500;  // danach noch so lange zum Lesen

const shuffle = list => list.map(value => [Math.random(), value]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const timers = createTimers();
  let order = [], nr = 0, punkte = 0, fehler = [], narr = null, sprecher = null, aktuell = null;
  let teile = null, lab, overlay, play, ov, ask, frage, opts, scoreEl, hudRight, btnClose, mascotSlot;

  const bereit = ladePaket(new URL("./", import.meta.url), "forscherlabor").then(vorlagen => {
    teile = name => vorlage(vorlagen, name, t);
    overlay = teile("fenster").firstElementChild;
    document.body.appendChild(overlay);
    const $ = id => overlay.querySelector("#" + id);
    play = $("laborPlay");
    ov = $("laborOv");
    ask = $("laborAsk");
    frage = $("laborQ");
    opts = $("laborOpts");
    scoreEl = $("laborScore");
    hudRight = $("laborHudRight");
    btnClose = $("laborClose");
    mascotSlot = $("laborMascot");
    overlay.querySelector(".dialog").classList.add("accent-" + spiel.accent);
    $("laborTitel").textContent = spiel.titel;
    lab = createLab($("laborStage"), timers);

    const aktionen = { close, cancel: abbrechen, start, again: start, stop: close, antwort: knopf => tippen(aktuell, knopf) };
    overlay.addEventListener("click", event => {
      const knopf = event.target.closest("[data-action]");
      if (knopf) aktionen[knopf.dataset.action](knopf);
    });
    closeOnBackdrop(overlay, close);
    closeOnEscape(overlay, close);
  });

  function stopAll() {
    timers.clear();
    lab.stop();
    if (narr) { narr.destroy(); narr = null; }
    if (sprecher) { sprecher.destroy(); sprecher = null; }
  }

  function zeigeSchirm(...inhalt) {
    play.hidden = true;
    ov.hidden = false;
    ov.replaceChildren(...inhalt);
  }

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    const schirm = teile("start");
    schirm.querySelector('[data-ref="titel"]').textContent = spiel.titel;
    schirm.querySelector('[data-ref="hinweis"]').textContent = t("spiele.labor.startHint", { n: data.versuche.length });
    zeigeSchirm(schirm);
    narr = mascot.createNarrator(ov.querySelector("#lStartMascot"));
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
    sprecher = mascot.createSpeaker(mascotSlot);
    naechster();
  }

  function naechster() {
    if (nr >= order.length) { ende(); return; }
    const versuch = aktuell = order[nr++];
    sprecher.hide();
    ask.classList.remove("is-right", "is-wrong");
    lab.show(versuch.id, versuch.labels);
    frage.innerHTML = versuch.frage;              // Frage aus der Spieldatei, mit <b> für das Wichtige
    // antworten[0] ist richtig; angezeigt gemischt (oder nach Text sortiert, z. B. A, B, C)
    const liste = versuch.antworten.map((text, k) => ({ text, richtig: k === 0 }));
    const reihe = versuch.sortiert ? liste.sort((a, b) => a.text.localeCompare(b.text)) : shuffle(liste);
    opts.replaceChildren(...reihe.map(antwort => {
      const knopf = teile("antwort").firstElementChild;
      knopf.textContent = antwort.text;
      if (antwort.richtig) knopf.dataset.richtig = "";
      return knopf;
    }));
  }

  async function tippen(versuch, knopf) {
    if (knopf.disabled) return;
    const knoepfe = [...opts.children];
    knoepfe.forEach(k => { k.disabled = true; k.classList.toggle("labor-dim", k !== knopf); });
    await lab.run();
    if (play.hidden) return;                      // inzwischen abgebrochen
    const ok = knopf.hasAttribute("data-richtig");
    knoepfe.forEach(k => k.classList.remove("labor-dim"));
    opts.querySelector("[data-richtig]").classList.add("spiel-right");
    if (ok) {
      punkte++;
      scoreEl.textContent = punkte;
      neuAnimieren(scoreEl, "labor-pop");
    } else {
      knopf.classList.add("spiel-wrong");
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
    const kopf = teile("ergebnis");
    const ref = name => kopf.querySelector('[data-ref="' + name + '"]');
    ref("titel").textContent = perfekt ? t("spiele.labor.perfectTitle") : t("spiele.labor.resultTitle", { n: punkte, total: order.length });
    ref("zeile").textContent = t(perfekt ? "spiele.labor.perfectLine" : "spiele.labor.line");
    if (fehler.length) {
      ref("chips").append(...fehler.map(name => {
        const chip = teile("chip").firstElementChild;
        chip.textContent = name;
        return chip;
      }));
    } else {
      ref("knifflig").remove();
      ref("chips").remove();
    }
    zeigeSchirm(kopf, teile("knoepfe"));
    mascot.showResult(ov.querySelector("#lEndMascot"), punkte, order.length);
  }

  // vorzeitig abbrechen: trauriges Maskottchen, Nochmal / Aufhören (wie bei den anderen Spielen)
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    zeigeSchirm(teile("abbruch"), teile("knoepfe"));
    mascot.showResult(ov.querySelector("#lAbbrMascot"), 0, 1);
  }

  function open() {
    return bereit.then(() => {
      overlay.hidden = false;
      zeigeStart();
    });
  }

  function close() {
    if (!overlay) return;
    stopAll();
    overlay.hidden = true;
    ctx.nachSchliessen?.();
  }

  return { open, close, fenster: bereit.then(() => overlay) };
}
