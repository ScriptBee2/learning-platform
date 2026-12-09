// Wörter-Rennen: Jede Hürde trägt ein Wort; die richtige Wortart lässt das Maskottchen springen.
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../../core/dom.js";
import { pick, shuffle } from "../../core/random.js";
import { siteUrl } from "../../core/site.js";
import { createTimers } from "../../core/timers.js";
import { merkzettelHtml, ergebnisHtml } from "./merkzettel.js";

const HUERDEN = 10;
const STARK_AB = 7;                // so viele saubere Sprünge gelten als „stark"
const APPROACH_MS = 7000;          // langsamer Anflug = Bedenkzeit
const APPROACH_SCHMAL_MS = 10000;  // auf schmalen Bildschirmen (Handy) mehr Bedenkzeit
const SCHMAL_BIS = 500;            // Szenenbreite in px, bis zu der die längere Bedenkzeit gilt
const ARTEN_PRO_RUNDE = 3;         // so viele Wortarten pro Runde, jede Runde zufällig neu
const SPRUNG_MS = 900;             // Hürde gleitet unter dem Sprung durch
const FALL_MS = 700;               // Hürde kippt um
const WEG_MS = 480;                // umgefallene Hürde rollt aus dem Bild
const TICK_MS = 200;               // Stoppuhr
const LAEUFER_LEFT = "17%";        // hier erreicht die Hürde den Läufer
const BAHN_TILE = 900;             // = background-size der Laufbahn (px)

// Farben über CSS-Variablen in spiele.css (--hurdle-*)
const HURDLE_SVG =
  '<svg class="spiel-hurdle__svg" viewBox="0 0 320 340" aria-hidden="true">' +
  '<circle class="spiel-hurdle__bubble" cx="176" cy="122" r="4.5" stroke-width="3"/>' +
  '<circle class="spiel-hurdle__bubble" cx="182" cy="104" r="7" stroke-width="3"/>' +
  '<rect class="spiel-hurdle__bubble" x="52" y="14" width="216" height="82" rx="41" stroke-width="4"/>' +
  '<text class="spiel-hurdle__word" id="rennenWord" x="160" y="67" font-size="36" font-weight="800" text-anchor="middle"></text>' +
  '<ellipse class="spiel-hurdle__shadow" cx="168" cy="285" rx="18" ry="6"/>' +
  '<ellipse class="spiel-hurdle__shadow" cx="232" cy="247" rx="18" ry="6"/>' +
  '<g class="spiel-hurdle__frame" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path class="spiel-hurdle__shade" d="M 226 212 L 226 242 C 226 247, 238 247, 238 242 L 238 212 Z"/>' +
    '<path class="spiel-hurdle__paper" d="M 224 155 L 224 212 C 224 218, 240 218, 240 212 L 240 155 Z"/>' +
    '<path class="spiel-hurdle__shade" d="M 162 248 L 162 280 C 162 285, 174 285, 174 280 L 174 248 Z"/>' +
    '<path class="spiel-hurdle__paper" d="M 160 190 L 160 248 C 160 254, 176 254, 176 248 L 176 190 Z"/>' +
    '<path class="spiel-hurdle__paper" d="M 151 172 L 236 122 C 240 120, 243 121, 246 122 L 248 124 L 248 148 C 248 151, 246 153, 243 155 L 162 203 C 159 205, 156 205, 152 204 L 149 203 C 147 202, 147 199, 147 196 L 147 177 C 147 174, 149 173, 151 172 Z"/>' +
    '<path class="spiel-hurdle__band" d="M 171 170 L 185 162 L 185 189 L 171 197 Z"/>' +
    '<path class="spiel-hurdle__band-light" d="M 160 167 L 174 159 L 185 162 L 171 170 Z"/>' +
    '<path class="spiel-hurdle__band" d="M 222 140 L 236 132 L 236 159 L 222 167 Z"/>' +
    '<path class="spiel-hurdle__band-light" d="M 211 137 L 225 129 L 236 132 L 222 140 Z"/>' +
    '<path class="spiel-hurdle__line" d="M 158 178 L 158 203"/>' +
    '<path class="spiel-hurdle__line" d="M 158 178 L 246 126"/>' +
    '<path class="spiel-hurdle__line" d="M 149 175 L 156 177"/>' +
  "</g>" +
  "</svg>";

function rennenHtml(t, titel) {
  return '<div class="overlay" id="spielRennen" hidden>' +
    '<div class="dialog spiel-dialog accent-amber" id="rennenDialog" role="dialog" aria-modal="true" aria-labelledby="rennenTitel">' +
      '<button type="button" class="close" id="rennenClose" aria-label="' + t("common.close") + '" hidden>&times;</button>' +
      '<div class="spiel-hud">' +
        '<div class="spiel-hud__target" id="rennenTitel">' + titel + "</div>" +
        '<div class="spiel-hud__right" id="rennenHudRight" hidden>' +
          '<button type="button" class="btn btn--sm" id="rennenAbbr">' + t("spiele.cancel") + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="spiel-scene" id="rennenScene">' +
        '<img class="spiel-cloud spiel-cloud--1" src="' + siteUrl("assets/rennen/wolke1.svg").href + '" alt="">' +
        '<img class="spiel-cloud spiel-cloud--2" src="' + siteUrl("assets/rennen/wolke2.svg").href + '" alt="">' +
        '<div class="spiel-scene-layer spiel-scene-kulisse"></div>' +
        '<div class="spiel-scene-layer spiel-scene-bahn" id="rennenBahn"></div>' +
        '<div class="spiel-race-hud" id="rennenHud" hidden>' +
          '<span class="spiel-race-hud__item"><span class="eyebrow">' + t("spiele.rennen.hurdleLabel") + '</span><span class="spiel-race-hud__val" id="rennenNo">1 / ' + HUERDEN + "</span></span>" +
          '<span class="spiel-race-hud__item"><span class="eyebrow">' + t("spiele.rennen.timeLabel") + '</span><span class="spiel-race-hud__val" id="rennenClock">0:00</span></span>' +
        "</div>" +
        '<div class="spiel-runner" id="rennenRunner"><div class="spiel-runner__fig" id="rennenFig"></div></div>' +
        '<div class="spiel-hurdle" id="rennenHurdle" hidden>' + HURDLE_SVG + "</div>" +
      "</div>" +
      '<div class="spiel-race-ask" id="rennenAsk" hidden>' +
        '<p class="eyebrow spiel-race-ask__lead" id="rennenAskLead">' + t("spiele.rennen.ask") + "</p>" +
        '<div class="spiel-race-opts" id="rennenOpts"></div>' +
      "</div>" +
      '<div class="spiel-screen spiel-race-screen" id="rennenOv" hidden></div>' +
    "</div>" +
  "</div>";
}

const formatZeit = ms => {
  const s = Math.round(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

// Animation neu starten, auch wenn die Klasse schon gesetzt war
const neuAnimieren = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const arten = data.arten;
  const keys = Object.keys(arten);

  const overlay  = appendHtml(document.body, rennenHtml(t, spiel.titel));
  const scene    = overlay.querySelector("#rennenScene");
  const bahn     = overlay.querySelector("#rennenBahn");
  const hud      = overlay.querySelector("#rennenHud");
  const nrEl     = overlay.querySelector("#rennenNo");
  const clock    = overlay.querySelector("#rennenClock");
  const runner   = overlay.querySelector("#rennenRunner");
  const fig      = overlay.querySelector("#rennenFig");
  const hurdle   = overlay.querySelector("#rennenHurdle");
  const wordEl   = overlay.querySelector("#rennenWord");
  const ask      = overlay.querySelector("#rennenAsk");
  const opts     = overlay.querySelector("#rennenOpts");
  const ov       = overlay.querySelector("#rennenOv");
  const hudRight = overlay.querySelector("#rennenHudRight");
  const btnClose = overlay.querySelector("#rennenClose");

  const timers = createTimers();
  let nr = 0, sauber = 0, current = null, locked = false;
  let t0 = 0, best = null, narr = null, fehler = [], missTimer = null;
  let rundenArten = keys, anflug = APPROACH_MS;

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
    runner.classList.remove("spiel-runner--jump", "spiel-runner--trip");
  }

  function zeigeOverlay(html) {
    scene.hidden = true;
    ask.hidden = true;
    hud.hidden = true;
    hurdle.hidden = true;
    ov.hidden = false;
    ov.innerHTML = html;
  }

  function versteckeOverlay() {
    scene.hidden = false;
    ov.hidden = true;
    ov.innerHTML = "";
  }

  function bindNochmalAufhoeren() {
    ov.querySelector("#rAgain").addEventListener("click", start);
    ov.querySelector("#rStop").addEventListener("click", close);
  }

  const nochmalAufhoerenHtml = () =>
    '<div class="btn-row">' +
      '<button type="button" class="btn btn--primary" id="rAgain">' + t("spiele.again") + "</button>" +
      '<button type="button" class="btn" id="rStop">' + t("spiele.stop") + "</button>" +
    "</div>";

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    zeigeOverlay(
      '<div class="spiel-mascot" id="rStartMascot"></div>' +
      "<h2>" + spiel.titel + "</h2>" +
      "<p>" + t("spiele.rennen.startHint") +
      (best != null ? " " + t("spiele.rennen.best", { time: formatZeit(best) }) : "") + "</p>" +
      '<button type="button" class="btn btn--primary" id="rStartBtn">' + t("spiele.startCta") + "</button>");
    narr = mascot.createNarrator(ov.querySelector("#rStartMascot"));
    ov.querySelector("#rStartBtn").addEventListener("click", start);
  }

  function baueKnoepfe() {
    opts.innerHTML = "";
    rundenArten.forEach(key => {
      const button = document.createElement("button");
      button.className = "spiel-race-opt";   // Farbe des Spiels, nicht der Wortart
      button.type = "button";
      button.dataset.art = key;
      button.textContent = arten[key].label;
      button.addEventListener("click", () => antwort(key, button));
      opts.appendChild(button);
    });
  }

  function start() {
    stopAll();
    nr = 0; sauber = 0; fehler = [];
    rundenArten = waehleArten();
    versteckeOverlay();
    ask.hidden = false;
    hud.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    baueKnoepfe();
    narr = mascot.createNarrator(fig);     // Läufer = Profil-Maskottchen
    // Bahn-Tempo an die Hürden-Geschwindigkeit koppeln (breitenunabhängig)
    const breite = scene.clientWidth || BAHN_TILE;
    anflug = breite <= SCHMAL_BIS ? APPROACH_SCHMAL_MS : APPROACH_MS;
    bahn.style.animationDuration = (BAHN_TILE * anflug / ((1.06 - 0.17) * breite)) + "ms";
    t0 = performance.now();
    clock.textContent = "0:00";
    timers.every(() => { clock.textContent = formatZeit(performance.now() - t0); }, TICK_MS);
    naechste();
  }

  function naechste() {
    nr++;
    if (nr > HUERDEN) { ende(); return; }
    nrEl.textContent = nr + " / " + HUERDEN;
    locked = false;
    runner.classList.remove("spiel-runner--jump", "spiel-runner--trip");
    [...opts.children].forEach(button => button.classList.remove("spiel-right", "spiel-wrong"));

    const key = pick(rundenArten);
    current = { key, wort: pick(arten[key].words) };
    wordEl.textContent = current.wort;                 // neutral – Farbe würde verraten
    hurdle.classList.remove("spiel-hurdle--down");
    hurdle.hidden = false;
    hurdle.style.transition = "none";
    hurdle.style.left = "106%";
    void hurdle.offsetWidth;
    hurdle.style.transition = "left " + anflug + "ms linear";
    hurdle.style.left = LAEUFER_LEFT;
    missTimer = timers.later(verpasst, anflug);   // nicht getippt → Hürde fällt um
  }

  function hurdleAnhalten() {
    const left = getComputedStyle(hurdle).left;
    hurdle.style.transition = "none";
    hurdle.style.left = left;
    void hurdle.offsetWidth;
  }

  function markiereRichtige() {
    opts.querySelector('[data-art="' + current.key + '"]')?.classList.add("spiel-right");
  }

  function stolpern() {
    markiereRichtige();
    fehler.push(current.key);
    runner.classList.remove("spiel-runner--jump");
    neuAnimieren(runner, "spiel-runner--trip");
    hurdleAnhalten();
    hurdle.classList.add("spiel-hurdle--down");
    timers.later(() => {
      hurdle.style.transition = "left .5s ease-in";
      hurdle.style.left = "-15%";
      timers.later(naechste, WEG_MS);
    }, FALL_MS);
  }

  function antwort(key, button) {
    if (locked) return;
    locked = true;
    timers.cancel(missTimer);
    if (key === current.key) {
      sauber++;
      button.classList.add("spiel-right");
      runner.classList.remove("spiel-runner--trip");
      neuAnimieren(runner, "spiel-runner--jump");
      hurdleAnhalten();                                // Hürde gleitet unter dem Sprung durch
      hurdle.style.transition = "left " + SPRUNG_MS + "ms linear";
      hurdle.style.left = "-24%";
      timers.later(naechste, SPRUNG_MS);
    } else {
      button.classList.add("spiel-wrong");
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

    let titel, zeile, zeitHtml = "";
    if (perfekt) {
      titel = t("spiele.rennen.perfectTitle");
      zeitHtml = '<p class="spiel-race-time-big">' + formatZeit(elapsed) + "</p>";
      if (vorher == null) zeile = t("spiele.rennen.firstTime");
      else if (besser)    zeile = t("spiele.rennen.newBest", { prev: formatZeit(vorher) });
      else                zeile = t("spiele.rennen.keepBest", { prev: formatZeit(vorher) });
    } else if (sauber >= STARK_AB) {
      titel = t("spiele.rennen.strongTitle", { n: sauber, total: HUERDEN });
      zeitHtml = '<p class="spiel-race-time-small">' + t("spiele.rennen.timePrefix", { time: formatZeit(elapsed) }) + "</p>";
      zeile = t("spiele.rennen.strongLine");
    } else {
      titel = t("spiele.rennen.weakTitle", { n: sauber, total: HUERDEN });
      zeile = "";
    }

    // weniger als die Hälfte sauber: alle Wortarten der Runde noch einmal erklären (ein Zettel mit Reitern),
    // die mit den meisten Stolperern liegt vorn
    let merkHtml = "";
    if (sauber * 2 < HUERDEN) {
      const anzahl = key => fehler.filter(k => k === key).length;
      merkHtml = merkzettelHtml(arten, [...rundenArten].sort((a, b) => anzahl(b) - anzahl(a)), t);
    }

    zeigeOverlay(
      ergebnisHtml(
        '<div class="spiel-mascot" id="rEndMascot"></div>' +
        "<h2>" + titel + "</h2>" +
        zeitHtml +
        (zeile ? "<p>" + zeile + "</p>" : ""),
        merkHtml, nochmalAufhoerenHtml()));
    mascot.showResult(ov.querySelector("#rEndMascot"), sauber, HUERDEN);
    bindNochmalAufhoeren();
  }

  // ---- vorzeitig abbrechen: Zwischenschirm „Nochmal / Aufhören" (wie bei Fangen) ----
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = true;
    zeigeOverlay('<div class="spiel-mascot spiel-mascot--bare" id="rAbbrMascot"></div>' + nochmalAufhoerenHtml());
    mascot.showResult(ov.querySelector("#rAbbrMascot"), 0, 1);
    bindNochmalAufhoeren();
  }

  function open() {
    overlay.hidden = false;
    zeigeStart();
  }

  function close() {
    stopAll();
    current = null;
    overlay.hidden = true;
  }

  overlay.querySelector("#rennenAbbr").addEventListener("click", abbrechen);
  btnClose.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);

  return { open, close };
}
