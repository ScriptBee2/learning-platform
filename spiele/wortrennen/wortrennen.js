// Wörter-Rennen: Jede Hürde trägt ein Wort; die richtige Wortart lässt das Maskottchen springen.
// Spiel-Paket: Gerüst in wortrennen.html, Aussehen in wortrennen.css, hier nur das Verhalten.
// Die Hürde läuft über Zustandsklassen (is-anflug, is-halt, is-drunter, is-weg); Dauern und Haltepunkt als CSS-Variablen.
import { closeOnBackdrop, closeOnEscape } from "../../js/core/dom.js";
import { pick, shuffle } from "../../js/core/random.js";
import { createTimers } from "../../js/core/timers.js";
import { ladePaket, vorlage, neuAnimieren } from "../../js/engine/spiele/paket.js";
import { merkzettelHtml, ergebnisKnoten } from "../../js/engine/spiele/merkzettel.js";

const HUERDEN = 10;
const STARK_AB = 7;                // so viele saubere Sprünge gelten als „stark"
const ARTEN_PRO_RUNDE = 3;         // so viele Wortarten pro Runde, jede Runde zufällig neu
const SPRUNG_MS = 900;             // Hürde gleitet unter dem Sprung durch
const FALL_MS = 700;               // Hürde kippt um
const WEG_MS = 480;                // umgefallene Hürde rollt aus dem Bild
const TICK_MS = 200;               // Stoppuhr
const HUERDE_START = 1.06;         // Hürde startet rechts außerhalb (Anteil der Szenenbreite) …
const LAEUFER = 0.17;              // … und erreicht hier den Läufer
const BAHN_TILE = 900;             // = background-size der Laufbahn (px)
// Bedenkzeit (Anflug der Hürde): steht in wortrennen.css als --bedenkzeit, auf schmalen Szenen (Handy) länger

const formatZeit = ms => {
  const s = Math.round(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

const HUERDE_ZUSTAENDE = ["is-anflug", "is-halt", "is-drunter", "is-weg", "wr-hurdle--down"];

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const arten = data.arten;
  const keys = Object.keys(arten);
  const timers = createTimers();
  let nr = 0, sauber = 0, current = null, locked = false;
  let t0 = 0, best = null, narr = null, fehler = [], missTimer = null;
  let rundenArten = keys, anflug = 0;
  let teile = null, overlay, scene, bahn, hud, nrEl, clock, runner, fig, hurdle, wordEl, ask, opts, ov, hudRight, btnClose;

  const bereit = ladePaket(new URL("./", import.meta.url), "wortrennen").then(vorlagen => {
    teile = name => vorlage(vorlagen, name, t);
    overlay = teile("fenster").firstElementChild;
    document.body.appendChild(overlay);
    const $ = id => overlay.querySelector("#" + id);
    scene = $("rennenScene");
    bahn = $("rennenBahn");
    hud = $("rennenHud");
    nrEl = $("rennenNo");
    clock = $("rennenClock");
    runner = $("rennenRunner");
    fig = $("rennenFig");
    hurdle = $("rennenHurdle");
    wordEl = $("rennenWord");
    ask = $("rennenAsk");
    opts = $("rennenOpts");
    ov = $("rennenOv");
    hudRight = $("rennenHudRight");
    btnClose = $("rennenClose");
    $("rennenTitel").textContent = spiel.titel;
    nrEl.textContent = "1 / " + HUERDEN;
    scene.style.setProperty("--start", HUERDE_START * 100 + "%");
    scene.style.setProperty("--laeufer", LAEUFER * 100 + "%");
    scene.style.setProperty("--sprung", SPRUNG_MS + "ms");

    const aktionen = { close, cancel: abbrechen, start, again: start, stop: close, antwort: knopf => antwort(knopf.dataset.art, knopf) };
    overlay.addEventListener("click", event => {
      const knopf = event.target.closest("[data-action]");
      if (knopf) aktionen[knopf.dataset.action](knopf);
    });
    closeOnBackdrop(overlay, close);
    closeOnEscape(overlay, close);
  });

  // Wortarten dieser Runde: zufällig, aber nicht genau dieselben wie in der Runde davor
  function waehleArten() {
    if (keys.length <= ARTEN_PRO_RUNDE) return keys;
    const vorher = [...rundenArten].sort().join();
    let neu;
    do neu = shuffle(keys).slice(0, ARTEN_PRO_RUNDE);
    while ([...neu].sort().join() === vorher);
    return keys.filter(key => neu.includes(key));   // Knöpfe in der gewohnten Reihenfolge
  }

  function dropNarr() {
    if (narr) { narr.destroy(); narr = null; }
  }

  // Stoppt alles, was noch läuft: Stoppuhr, Hürden-Timer, Maskottchen.
  function stopAll() {
    timers.clear();
    missTimer = null;
    dropNarr();
    locked = true;
    runner.classList.remove("wr-runner--jump", "wr-runner--trip");
  }

  function zeigeSchirm(...inhalt) {
    scene.hidden = true;
    ask.hidden = true;
    hud.hidden = true;
    hurdle.hidden = true;
    ov.hidden = false;
    ov.replaceChildren(...inhalt);
  }

  function versteckeSchirm() {
    scene.hidden = false;
    ov.hidden = true;
    ov.replaceChildren();
  }

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    const schirm = teile("start");
    schirm.querySelector('[data-ref="titel"]').textContent = spiel.titel;
    schirm.querySelector('[data-ref="hinweis"]').textContent = t("spiele.rennen.startHint") +
      (best != null ? " " + t("spiele.rennen.best", { time: formatZeit(best) }) : "");
    zeigeSchirm(schirm);
    narr = mascot.createNarrator(ov.querySelector("#rStartMascot"));
  }

  function baueKnoepfe() {
    opts.replaceChildren(...rundenArten.map(key => {
      const knopf = teile("antwort").firstElementChild;
      knopf.dataset.art = key;
      knopf.textContent = arten[key].label;
      return knopf;
    }));
  }

  function start() {
    stopAll();
    nr = 0; sauber = 0; fehler = [];
    rundenArten = waehleArten();
    versteckeSchirm();
    ask.hidden = false;
    hud.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    baueKnoepfe();
    narr = mascot.createNarrator(fig);     // Läufer = Profil-Maskottchen
    // Bedenkzeit aus dem CSS (hängt von der Szenenbreite ab); Bahn-Tempo daran koppeln (breitenunabhängig)
    anflug = parseFloat(getComputedStyle(scene).getPropertyValue("--bedenkzeit"));
    scene.style.setProperty("--anflug", anflug + "ms");
    const breite = scene.clientWidth || BAHN_TILE;
    bahn.style.setProperty("--bahn-dauer", (BAHN_TILE * anflug / ((HUERDE_START - LAEUFER) * breite)) + "ms");
    t0 = performance.now();
    clock.textContent = "0:00";
    timers.every(() => { clock.textContent = formatZeit(performance.now() - t0); }, TICK_MS);
    naechste();
  }

  // Hürde in einen neuen Zustand; is-halt hält sie dort fest, wo sie gerade ist
  function huerde(...zustaende) {
    hurdle.classList.remove(...HUERDE_ZUSTAENDE);
    hurdle.classList.add(...zustaende);
  }

  function hurdleAnhalten() {
    hurdle.style.setProperty("--halt", getComputedStyle(hurdle).left);
    huerde("is-halt");
    void hurdle.offsetWidth;
  }

  function naechste() {
    nr++;
    if (nr > HUERDEN) { ende(); return; }
    nrEl.textContent = nr + " / " + HUERDEN;
    locked = false;
    runner.classList.remove("wr-runner--jump", "wr-runner--trip");
    [...opts.children].forEach(knopf => knopf.classList.remove("spiel-right", "spiel-wrong"));

    const key = pick(rundenArten);
    current = { key, wort: pick(arten[key].words) };
    wordEl.textContent = current.wort;                 // neutral – Farbe würde verraten
    huerde();                                          // rechts außerhalb, ohne Übergang
    hurdle.hidden = false;
    void hurdle.offsetWidth;
    huerde("is-anflug");
    missTimer = timers.later(verpasst, anflug);   // nicht getippt → Hürde fällt um
  }

  function markiereRichtige() {
    opts.querySelector('[data-art="' + current.key + '"]')?.classList.add("spiel-right");
  }

  function stolpern() {
    markiereRichtige();
    fehler.push(current.key);
    runner.classList.remove("wr-runner--jump");
    neuAnimieren(runner, "wr-runner--trip");
    hurdleAnhalten();
    huerde("is-halt", "wr-hurdle--down");
    timers.later(() => {
      huerde("is-weg", "wr-hurdle--down");
      timers.later(naechste, WEG_MS);
    }, FALL_MS);
  }

  function antwort(key, knopf) {
    if (locked) return;
    locked = true;
    timers.cancel(missTimer);
    if (key === current.key) {
      sauber++;
      knopf.classList.add("spiel-right");
      runner.classList.remove("wr-runner--trip");
      neuAnimieren(runner, "wr-runner--jump");
      hurdleAnhalten();                                // Hürde gleitet unter dem Sprung durch
      huerde("is-drunter");
      timers.later(naechste, SPRUNG_MS);
    } else {
      knopf.classList.add("spiel-wrong");
      stolpern();
    }
  }

  function verpasst() {
    if (locked) return;
    locked = true;
    stolpern();
  }

  function ende() {
    const elapsed = performance.now() - t0;
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    const perfekt = sauber === HUERDEN;

    const vorher = best;
    const besser = perfekt && (vorher == null || elapsed < vorher);
    if (besser) best = elapsed;

    const kopf = teile("ergebnis");
    const ref = name => kopf.querySelector('[data-ref="' + name + '"]');
    let titel, zeile = "", gross = "", klein = "";
    if (perfekt) {
      titel = t("spiele.rennen.perfectTitle");
      gross = formatZeit(elapsed);
      if (vorher == null) zeile = t("spiele.rennen.firstTime");
      else if (besser)    zeile = t("spiele.rennen.newBest", { prev: formatZeit(vorher) });
      else                zeile = t("spiele.rennen.keepBest", { prev: formatZeit(vorher) });
    } else if (sauber >= STARK_AB) {
      titel = t("spiele.rennen.strongTitle", { n: sauber, total: HUERDEN });
      klein = t("spiele.rennen.timePrefix", { time: formatZeit(elapsed) });
      zeile = t("spiele.rennen.strongLine");
    } else {
      titel = t("spiele.rennen.weakTitle", { n: sauber, total: HUERDEN });
    }
    ref("titel").textContent = titel;
    for (const [name, text] of [["zeitGross", gross], ["zeitKlein", klein], ["zeile", zeile]]) {
      if (text) ref(name).textContent = text; else ref(name).remove();
    }

    // weniger als die Hälfte sauber: alle Wortarten der Runde noch einmal erklären (ein Zettel mit Reitern),
    // die mit den meisten Stolperern liegt vorn
    let merkHtml = "";
    if (sauber * 2 < HUERDEN) {
      const anzahl = key => fehler.filter(k => k === key).length;
      merkHtml = merkzettelHtml(arten, [...rundenArten].sort((a, b) => anzahl(b) - anzahl(a)), t);
    }

    zeigeSchirm(ergebnisKnoten(kopf, merkHtml, teile("knoepfe")));
    mascot.showResult(ov.querySelector("#rEndMascot"), sauber, HUERDEN);
  }

  // ---- vorzeitig abbrechen: Zwischenschirm „Nochmal / Aufhören" (wie bei Fangen) ----
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    zeigeSchirm(teile("abbruch"), teile("knoepfe"));
    mascot.showResult(ov.querySelector("#rAbbrMascot"), 0, 1);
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
    current = null;
    overlay.hidden = true;
    ctx.nachSchliessen?.();
  }

  return { open, close, fenster: bereit.then(() => overlay) };
}
