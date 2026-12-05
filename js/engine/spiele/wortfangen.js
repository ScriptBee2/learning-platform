// Wörter-Fangen: Wörter steigen auf, gefangen werden nur die der Runden-Wortart.
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../../core/dom.js";
import { pick, pickOther } from "../../core/random.js";
import { createTimers } from "../../core/timers.js";

const RUNDE_MS = 60000;   // eine Minute pro Runde
const SPAWN_MS = 1100;    // ~54 Wörter/Minute
const ZIEL_QUOTE = 0.42;  // Anteil Ziel-Wörter (~22 Ziel / ~32 Störer)
const MAX_AKTIV = 8;
const INTRO_MS = 2600;    // Dauer der Wortart-Erinnerung vor der Runde
const PUNKTE_TREFFER = 10;
const PUNKTE_FEHLER = 5;
const BLASEN = 9;

const rnd = (min, max) => min + Math.random() * (max - min);

function gameHtml(t) {
  return '<div class="overlay" id="spielGame" hidden>' +
    '<div class="dialog spiel-game" id="spielDialog" role="dialog" aria-modal="true" aria-labelledby="spielTarget">' +
      '<button type="button" class="close" id="spielClose" aria-label="' + t("common.close") + '" hidden>&times;</button>' +
      '<div class="spiel-hud">' +
        '<div class="spiel-hud__target" id="spielTarget"></div>' +
        '<div class="spiel-hud__right" id="spielHudRight" hidden>' +
          '<span class="spiel-hud__score">' + t("spiele.scoreLabel") + ' <b id="spielScore">0</b></span>' +
          '<button type="button" class="btn btn--sm" id="spielAbbr" hidden>' + t("spiele.cancel") + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="spiel-field" id="spielField">' +
        '<div class="spiel-bubbles" id="spielBubbles"></div>' +
        '<div class="spiel-timebar" id="spielTimebar"></div>' +
        '<div class="spiel-overlay" id="spielOv"></div>' +
      "</div>" +
    "</div>" +
  "</div>";
}

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const arten = data.arten;
  const keys = Object.keys(arten);

  const overlay = appendHtml(document.body, gameHtml(t));
  const dialog   = overlay.querySelector("#spielDialog");
  const field    = overlay.querySelector("#spielField");
  const ov       = overlay.querySelector("#spielOv");
  const timebar  = overlay.querySelector("#spielTimebar");
  const bubbles  = overlay.querySelector("#spielBubbles");
  const targetEl = overlay.querySelector("#spielTarget");
  const scoreEl  = overlay.querySelector("#spielScore");
  const btnAbbr  = overlay.querySelector("#spielAbbr");
  const hudRight = overlay.querySelector("#spielHudRight");
  const btnClose = overlay.querySelector("#spielClose");

  const timers = createTimers();
  let total = 0;        // Punkte der laufenden Runde
  let runde = null;     // aktueller Rundenzustand
  let narr = null;      // Maskottchen auf dem Startschirm

  const setAccent = accent => { dialog.className = "dialog spiel-game accent-" + accent; };

  function dropNarr() {
    if (narr) { narr.destroy(); narr = null; }
  }

  function clearWords() {
    field.querySelectorAll(".spiel-word").forEach(word => word.remove());
  }

  // Stoppt alles, was noch läuft, bevor ein neuer Schirm kommt.
  function reset({ closeVisible, hudVisible }) {
    timers.clear();
    dropNarr();
    clearWords();
    timebar.style.width = "0%";
    btnAbbr.hidden = true;
    hudRight.hidden = !hudVisible;
    btnClose.hidden = !closeVisible;
  }

  function baueBubbles() {
    bubbles.innerHTML = "";
    for (let i = 0; i < BLASEN; i++) {
      const bubble = document.createElement("div");
      bubble.className = "spiel-bubble";
      const size = rnd(14, 46);
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      bubble.style.left = rnd(4, 96) + "%";
      bubble.style.animationDuration = rnd(7, 13) + "s";
      bubble.style.animationDelay = (-rnd(0, 10)) + "s";
      bubbles.appendChild(bubble);
    }
  }

  // ---- Startschirm: Spieltitel + „Spiel starten" ----
  function zeigeStart() {
    reset({ closeVisible: true, hudVisible: false });
    runde = null;
    setAccent(spiel.accent);
    targetEl.innerHTML = spiel.titel;
    total = 0;
    scoreEl.textContent = "0";
    ov.hidden = false;
    ov.innerHTML =
      '<div class="spiel-mascot" id="spielMascot"></div>' +
      "<h2>" + spiel.titel + "</h2>" +
      "<p>" + spiel.untertitel + "</p>" +
      '<button type="button" class="btn btn--primary" id="spielStart">' + t("spiele.startCta") + "</button>";
    narr = mascot.createNarrator(ov.querySelector("#spielMascot"));
    ov.querySelector("#spielStart").addEventListener("click", () => zeigeIntro(pick(keys)));
  }

  // ---- kurze Erinnerung an die Wortart, dann Runde ----
  function zeigeIntro(key) {
    reset({ closeVisible: true, hudVisible: false });
    runde = null;
    setAccent(arten[key].accent);
    ov.hidden = false;
    ov.innerHTML =
      '<p class="spiel-intro__eyebrow">' + t("spiele.roundEyebrow") + "</p>" +
      '<h2 class="spiel-intro__art">' + arten[key].label + "</h2>" +
      '<p class="spiel-intro__hint">' + arten[key].hint + "</p>";
    baueBubbles();
    timers.later(() => startRunde(key), INTRO_MS);
  }

  // ---- eine Runde starten ----
  function startRunde(key) {
    reset({ closeVisible: false, hudVisible: true });
    btnAbbr.hidden = false;
    total = 0;
    scoreEl.textContent = "0";
    setAccent(arten[key].accent);
    targetEl.innerHTML = t("spiele.catchAll", { art: "<b>" + arten[key].label + "</b>" });
    ov.hidden = true;
    baueBubbles();
    runde = { key, richtig: 0, fehler: 0, verpasst: [], gefangen: [], zielSpawns: 0, aktiv: [], t0: 0, lastSpawn: 0, fertig: false };
    timers.frame(loop);
  }

  function spawn() {
    const stoerArt = Math.random() < ZIEL_QUOTE ? null : pickOther(keys, runde.key);
    const art = stoerArt ?? runde.key;
    const treffer = art === runde.key;
    const wort = pick(arten[art].words);
    if (treffer) runde.zielSpawns++;

    const el = document.createElement("button");
    el.className = "spiel-word";
    el.type = "button";
    el.textContent = wort;
    el.style.left = rnd(12, 88) + "%";
    el.style.top = "108%";
    const rec = { el, vy: rnd(0.18, 0.34), treffer, wort, done: false };
    el.addEventListener("click", () => fang(rec));
    field.appendChild(el);
    runde.aktiv.push(rec);
  }

  function fang(rec) {
    if (rec.done || !runde || runde.fertig) return;
    rec.done = true;
    rec.el.disabled = true;
    rec.el.style.pointerEvents = "none";
    if (rec.treffer) {
      total += PUNKTE_TREFFER;
      runde.richtig++;
      if (!runde.gefangen.includes(rec.wort)) runde.gefangen.push(rec.wort);
      rec.el.classList.add("spiel-word--hit");
    } else {
      total = Math.max(0, total - PUNKTE_FEHLER);
      runde.fehler++;
      rec.el.classList.add("spiel-word--miss");
    }
    scoreEl.textContent = total;
    timers.later(() => rec.el.remove(), 160);
    const i = runde.aktiv.indexOf(rec);
    if (i > -1) runde.aktiv.splice(i, 1);
  }

  function loop(ts) {
    if (!runde || runde.fertig) return;
    if (!runde.t0) { runde.t0 = ts; runde.lastSpawn = ts - SPAWN_MS; }

    const rest = RUNDE_MS - (ts - runde.t0);
    timebar.style.width = Math.max(0, rest / RUNDE_MS * 100) + "%";
    if (rest <= 0) { rundeFertig(); return; }

    if (ts - runde.lastSpawn > SPAWN_MS && runde.aktiv.length < MAX_AKTIV) {
      runde.lastSpawn = ts;
      spawn();
    }

    for (let i = runde.aktiv.length - 1; i >= 0; i--) {
      const rec = runde.aktiv[i];
      const top = parseFloat(rec.el.style.top) - rec.vy;
      rec.el.style.top = top + "%";
      if (top < -8) {
        if (rec.treffer && !rec.done) runde.verpasst.push(rec.wort);
        rec.el.remove();
        runde.aktiv.splice(i, 1);
      }
    }
    timers.frame(loop);
  }

  // ---- Runde vorbei: Auswertung mit Maskottchen + Auswahl ----
  function rundeFertig() {
    runde.fertig = true;
    reset({ closeVisible: false, hudVisible: true });

    const uebersehen = [...new Set(runde.verpasst)].filter(wort => !runde.gefangen.includes(wort));
    const erreicht = Math.max(0, runde.richtig * PUNKTE_TREFFER - runde.fehler * PUNKTE_FEHLER);
    const moeglich = runde.zielSpawns * PUNKTE_TREFFER;

    let missedHtml = "";
    if (uebersehen.length) {
      const chips = uebersehen.map(wort => '<span class="spiel-missed__chip">' + wort + "</span>").join("");
      missedHtml = '<p class="spiel-missed__title">' + t("spiele.missed", { art: arten[runde.key].label }) + "</p>" +
                   '<div class="spiel-missed">' + chips + "</div>";
    }

    ov.hidden = false;
    ov.innerHTML =
      '<div class="spiel-mascot" id="spielMascotEnd"></div>' +
      "<p>" + t("spiele.result", { erreicht: "<b>" + erreicht + "</b>", moeglich }) + "</p>" +
      missedHtml +
      auswertungButtonsHtml();
    if (moeglich > 0) mascot.showResult(ov.querySelector("#spielMascotEnd"), erreicht, moeglich);
    else mascot.showResult(ov.querySelector("#spielMascotEnd"), 0, 1);
    bindAuswertungButtons(runde.key);
  }

  // ---- vorzeitig abbrechen: Auswertung ohne Punkte, trauriges Maskottchen ----
  function abbrechen() {
    if (!runde) { zeigeStart(); return; }
    runde.fertig = true;
    reset({ closeVisible: false, hudVisible: true });
    ov.hidden = false;
    ov.innerHTML = '<div class="spiel-mascot spiel-mascot--bare" id="spielMascotEnd"></div>' + auswertungButtonsHtml();
    mascot.showResult(ov.querySelector("#spielMascotEnd"), 0, 1);
    bindAuswertungButtons(runde.key);
  }

  function auswertungButtonsHtml() {
    return '<div class="btn-row">' +
      '<button type="button" class="btn btn--primary" id="spielAgain">' + t("spiele.again") + "</button>" +
      (keys.length > 1 ? '<button type="button" class="btn" id="spielOther">' + t("spiele.other") + "</button>" : "") +
      '<button type="button" class="btn" id="spielStop">' + t("spiele.stop") + "</button>" +
    "</div>";
  }

  function bindAuswertungButtons(key) {
    ov.querySelector("#spielAgain").addEventListener("click", () => zeigeIntro(key));
    ov.querySelector("#spielOther")?.addEventListener("click", () => zeigeIntro(pickOther(keys, key)));
    ov.querySelector("#spielStop").addEventListener("click", close);
  }

  function open() {
    overlay.hidden = false;
    zeigeStart();
  }

  // ---- Spielfenster schließen (Aufhören / ✕ / Escape / Hintergrund) ----
  function close() {
    reset({ closeVisible: true, hudVisible: false });
    if (runde) runde.fertig = true;
    runde = null;
    overlay.hidden = true;
  }

  btnAbbr.addEventListener("click", abbrechen);
  btnClose.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);

  return { open, close };
}
