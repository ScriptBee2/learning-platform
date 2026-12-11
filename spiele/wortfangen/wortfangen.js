// Wörter-Fangen: Wörter steigen auf, gefangen werden nur die der Runden-Wortart.
// Spiel-Paket: Gerüst in wortfangen.html, Aussehen in wortfangen.css, hier nur das Verhalten.
import { closeOnBackdrop, closeOnEscape } from "../../js/core/dom.js";
import { pick, pickOther } from "../../js/core/random.js";
import { createTimers } from "../../js/core/timers.js";
import { ladePaket, vorlage, textMitLuecke, LUECKE } from "../../js/engine/spiele/paket.js";
import { merkzettelHtml, ergebnisKnoten } from "../../js/engine/spiele/merkzettel.js";

const RUNDE_MS = 30000;   // eine halbe Minute pro Runde
const SPAWN_MS = 1100;    // ~54 Wörter/Minute
const ZIEL_QUOTE = 0.42;  // Anteil Ziel-Wörter (~22 Ziel / ~32 Störer)
const MAX_AKTIV = 8;
const INTRO_MS = 2600;    // Dauer der Wortart-Erinnerung vor der Runde
const PUNKTE_TREFFER = 10;
const PUNKTE_FEHLER = 5;
const BLASEN = 9;

const rnd = (min, max) => min + Math.random() * (max - min);

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const arten = data.arten;
  const keys = Object.keys(arten);
  const timers = createTimers();
  let total = 0;        // Punkte der laufenden Runde
  let runde = null;     // aktueller Rundenzustand
  let narr = null;      // Maskottchen auf dem Startschirm
  let teile = null, overlay, field, ov, timebar, bubbles, targetEl, scoreEl, btnAbbr, hudRight, btnClose;
  const woerter = new Map();   // Knopf → Wort im Spiel

  const bereit = ladePaket(new URL("./", import.meta.url), "wortfangen").then(vorlagen => {
    teile = name => vorlage(vorlagen, name, t);
    overlay = teile("fenster").firstElementChild;
    document.body.appendChild(overlay);
    const $ = id => overlay.querySelector("#" + id);
    field = $("spielField");
    ov = $("spielOv");
    timebar = $("spielTimebar");
    bubbles = $("spielBubbles");
    targetEl = $("spielTarget");
    scoreEl = $("spielScore");
    btnAbbr = $("spielAbbr");
    hudRight = $("spielHudRight");
    btnClose = $("spielClose");
    $("spielDialog").classList.add("accent-" + spiel.accent);   // alles in der Farbe des Spiels, keine eigene je Wortart
    $("spielTitel").textContent = spiel.titel;

    const aktionen = {
      close, cancel: abbrechen, stop: close,
      start: () => zeigeIntro(pick(keys)),
      // Nochmal: zufällig eine andere Wortart (wie beim Wörter-Rennen)
      again: () => zeigeIntro(pickOther(keys, runde?.key) ?? runde?.key ?? pick(keys)),
      fang: knopf => fang(woerter.get(knopf))
    };
    overlay.addEventListener("click", event => {
      const knopf = event.target.closest("[data-action]");
      if (knopf) aktionen[knopf.dataset.action](knopf);
    });
    closeOnBackdrop(overlay, close);
    closeOnEscape(overlay, close);
  });

  function dropNarr() {
    if (narr) { narr.destroy(); narr = null; }
  }

  function clearWords() {
    woerter.forEach((rec, knopf) => knopf.remove());
    woerter.clear();
  }

  // Stoppt alles, was noch läuft, bevor ein neuer Schirm kommt.
  function reset({ closeVisible, hudVisible }) {
    timers.clear();
    dropNarr();
    clearWords();
    timebar.style.setProperty("--rest", 0);
    btnAbbr.hidden = true;
    hudRight.hidden = !hudVisible;
    btnClose.hidden = !closeVisible;
  }

  function zeigeSchirm(...inhalt) {
    ov.hidden = false;
    ov.replaceChildren(...inhalt);
  }

  function baueBubbles() {
    bubbles.replaceChildren(...Array.from({ length: BLASEN }, () => {
      const bubble = teile("blase").firstElementChild;
      bubble.style.setProperty("--size", rnd(14, 46) + "px");
      bubble.style.setProperty("--x", rnd(4, 96) + "%");
      bubble.style.setProperty("--dauer", rnd(7, 13) + "s");
      bubble.style.setProperty("--verz", (-rnd(0, 10)) + "s");
      return bubble;
    }));
  }

  // ---- Startschirm: Spieltitel + „Spiel starten" ----
  function zeigeStart() {
    reset({ closeVisible: true, hudVisible: false });
    runde = null;
    total = 0;
    scoreEl.textContent = "0";
    const schirm = teile("start");
    schirm.querySelector('[data-ref="titel"]').textContent = spiel.titel;
    schirm.querySelector('[data-ref="untertitel"]').textContent = spiel.untertitel;
    zeigeSchirm(schirm);
    narr = mascot.createNarrator(ov.querySelector("#spielMascot"));
  }

  // ---- kurze Erinnerung an die Wortart, dann Runde ----
  function zeigeIntro(key) {
    reset({ closeVisible: true, hudVisible: false });
    runde = null;
    const schirm = teile("intro");
    schirm.querySelector('[data-ref="art"]').textContent = arten[key].label;
    schirm.querySelector('[data-ref="hint"]').textContent = arten[key].hint;
    zeigeSchirm(schirm);
    baueBubbles();
    timers.later(() => startRunde(key), INTRO_MS);
  }

  // ---- eine Runde starten ----
  function startRunde(key) {
    reset({ closeVisible: false, hudVisible: true });
    btnAbbr.hidden = false;
    total = 0;
    scoreEl.textContent = "0";
    const ziel = teile("ziel");
    textMitLuecke(ziel, t("spiele.catchAll", { art: LUECKE }));
    ziel.querySelector('[data-ref="art"]').textContent = arten[key].label;
    targetEl.replaceChildren(ziel);
    ov.hidden = true;
    baueBubbles();
    runde = { key, richtig: 0, fehler: 0, zielSpawns: 0, aktiv: [], t0: 0, lastSpawn: 0, fertig: false };
    timers.frame(loop);
  }

  function spawn() {
    const stoerArt = Math.random() < ZIEL_QUOTE ? null : pickOther(keys, runde.key);
    const art = stoerArt ?? runde.key;
    const treffer = art === runde.key;
    const wort = pick(arten[art].words);
    if (treffer) runde.zielSpawns++;

    const el = teile("wort").firstElementChild;
    el.textContent = wort;
    el.style.left = rnd(12, 88) + "%";
    const rec = { el, y: 108, vy: rnd(0.18, 0.34), treffer, wort, done: false };
    el.style.top = rec.y + "%";
    woerter.set(el, rec);
    field.appendChild(el);
    runde.aktiv.push(rec);
  }

  function entferne(rec) {
    rec.el.remove();
    woerter.delete(rec.el);
  }

  function fang(rec) {
    if (!rec || rec.done || !runde || runde.fertig) return;
    rec.done = true;
    rec.el.disabled = true;
    if (rec.treffer) {
      total += PUNKTE_TREFFER;
      runde.richtig++;
      rec.el.classList.add("spiel-right");
    } else {
      total = Math.max(0, total - PUNKTE_FEHLER);
      runde.fehler++;
      rec.el.classList.add("spiel-wrong");
    }
    scoreEl.textContent = total;
    timers.later(() => entferne(rec), 400);   // kurz grün/rot stehen lassen
    const i = runde.aktiv.indexOf(rec);
    if (i > -1) runde.aktiv.splice(i, 1);
  }

  function loop(ts) {
    if (!runde || runde.fertig) return;
    if (!runde.t0) { runde.t0 = ts; runde.lastSpawn = ts - SPAWN_MS; }

    const rest = RUNDE_MS - (ts - runde.t0);
    timebar.style.setProperty("--rest", Math.max(0, rest / RUNDE_MS));
    if (rest <= 0) { rundeFertig(); return; }

    if (ts - runde.lastSpawn > SPAWN_MS && runde.aktiv.length < MAX_AKTIV) {
      runde.lastSpawn = ts;
      spawn();
    }

    for (let i = runde.aktiv.length - 1; i >= 0; i--) {
      const rec = runde.aktiv[i];
      rec.y -= rec.vy;
      rec.el.style.top = rec.y + "%";
      if (rec.y < -8) {
        entferne(rec);
        runde.aktiv.splice(i, 1);
      }
    }
    timers.frame(loop);
  }

  // ---- Runde vorbei: Auswertung mit Maskottchen + Auswahl ----
  function rundeFertig() {
    runde.fertig = true;
    reset({ closeVisible: false, hudVisible: false });   // Auswertung: Ziel und Punkte im Feld verschwinden

    const erreicht = Math.max(0, runde.richtig * PUNKTE_TREFFER - runde.fehler * PUNKTE_FEHLER);
    const moeglich = runde.zielSpawns * PUNKTE_TREFFER;

    // weniger als die Hälfte: die Wortart noch einmal erklären; sonst nur ein paar übersehen – keine Liste
    const merkHtml = erreicht * 2 < moeglich ? merkzettelHtml(arten, [runde.key], t) : "";

    const kopf = teile("ergebnis");
    kopf.querySelector('[data-ref="titel"]').textContent = t("spiele.result", { erreicht, moeglich });
    zeigeSchirm(ergebnisKnoten(kopf, merkHtml, teile("knoepfe")));
    if (moeglich > 0) mascot.showResult(ov.querySelector("#spielMascotEnd"), erreicht, moeglich);
    else mascot.showResult(ov.querySelector("#spielMascotEnd"), 0, 1);
  }

  // ---- vorzeitig abbrechen: Auswertung ohne Punkte, trauriges Maskottchen ----
  function abbrechen() {
    if (!runde) { zeigeStart(); return; }
    runde.fertig = true;
    reset({ closeVisible: false, hudVisible: false });   // Auswertung: Ziel und Punkte im Feld verschwinden
    zeigeSchirm(teile("abbruch"), teile("knoepfe"));
    mascot.showResult(ov.querySelector("#spielMascotEnd"), 0, 1);
  }

  function open() {
    return bereit.then(() => {
      overlay.hidden = false;
      zeigeStart();
    });
  }

  // ---- Spielfenster schließen (Aufhören / ✕ / Escape / Hintergrund) ----
  function close() {
    if (!overlay) return;
    reset({ closeVisible: true, hudVisible: false });
    if (runde) runde.fertig = true;
    runde = null;
    overlay.hidden = true;
    ctx.nachSchliessen?.();
  }

  return { open, close, fenster: bereit.then(() => overlay) };
}
