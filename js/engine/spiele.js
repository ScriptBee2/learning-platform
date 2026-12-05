import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { siteUrl } from "../core/site.js";

const RUNDE_MS = 60000;   // eine Minute pro Runde
const SPAWN_MS = 1100;    // ~54 Wörter/Minute
const ZIEL_QUOTE = 0.42;  // Anteil Ziel-Wörter (~22 Ziel / ~32 Störer)
const MAX_AKTIV = 8;
const INTRO_MS = 2600;    // Dauer der Wortart-Erinnerung vor der Runde

function panelHtml(t, accent) {
  return '<section class="panel' + (accent ? " accent-" + accent : "") + '">' +
    '<h2 class="panel__title">' + t("spiele.panelTitle") + "</h2>" +
    '<button type="button" class="btn btn--primary btn--block spiel-panel__btn" id="spielOpen">' + t("spiele.open") + "</button>" +
  "</section>";
}

function postitHtml(spiel, t) {
  const icon = '<span class="spiel-postit__icon" aria-hidden="true">' + spiel.icon + "</span>" +
               '<span class="spiel-postit__title">' + spiel.titel + "</span>";
  if (spiel.soon) {
    return '<div class="spiel-postit spiel-postit--soon accent-' + spiel.accent + '">' + icon +
      '<span class="spiel-postit__badge">' + t("spiele.soon") + "</span></div>";
  }
  return '<button type="button" class="spiel-postit accent-' + spiel.accent + '" data-spiel="' + spiel.id + '">' + icon + "</button>";
}

function chooseHtml(t, spiele) {
  return '<div class="overlay" id="spielChoose" hidden>' +
    '<div class="dialog spiel-choose" role="dialog" aria-modal="true" aria-labelledby="spielChooseTitle">' +
      '<button type="button" class="close" id="spielChooseClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="spiel-choose__head"><h2 id="spielChooseTitle">' + t("spiele.chooseTitle") + "</h2></div>" +
      '<div class="spiel-grid">' + spiele.map(spiel => postitHtml(spiel, t)).join("") + "</div>" +
    "</div>" +
  "</div>";
}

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

const HURDLE_SVG =
  '<svg class="spiel-hurdle__svg" viewBox="0 0 320 340" xmlns="http://www.w3.org/2000/svg">' +
  '<circle cx="176" cy="122" r="4.5" fill="#ffffff" stroke="#102a38" stroke-width="3"/>' +
  '<circle cx="182" cy="104" r="7" fill="#ffffff" stroke="#102a38" stroke-width="3"/>' +
  '<rect x="52" y="14" width="216" height="82" rx="41" fill="#ffffff" stroke="#102a38" stroke-width="4"/>' +
  '<text id="rennenWord" x="160" y="67" font-family="\'Segoe UI\', Arial, sans-serif" font-size="36" font-weight="800" fill="#102a38" text-anchor="middle">Baum</text>' +
  '<ellipse cx="168" cy="285" rx="18" ry="6" fill="#102a38" opacity="0.14"/>' +
  '<ellipse cx="232" cy="247" rx="18" ry="6" fill="#102a38" opacity="0.14"/>' +
  '<g stroke="#102a38" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M 226 212 L 226 242 C 226 247, 238 247, 238 242 L 238 212 Z" fill="#e2e8f0"/>' +
    '<path d="M 224 155 L 224 212 C 224 218, 240 218, 240 212 L 240 155 Z" fill="#ffffff"/>' +
    '<path d="M 162 248 L 162 280 C 162 285, 174 285, 174 280 L 174 248 Z" fill="#e2e8f0"/>' +
    '<path d="M 160 190 L 160 248 C 160 254, 176 254, 176 248 L 176 190 Z" fill="#ffffff"/>' +
    '<path d="M 151 172 L 236 122 C 240 120, 243 121, 246 122 L 248 124 L 248 148 C 248 151, 246 153, 243 155 L 162 203 C 159 205, 156 205, 152 204 L 149 203 C 147 202, 147 199, 147 196 L 147 177 C 147 174, 149 173, 151 172 Z" fill="#ffffff"/>' +
    '<path d="M 171 170 L 185 162 L 185 189 L 171 197 Z" fill="#84cc16"/>' +
    '<path d="M 160 167 L 174 159 L 185 162 L 171 170 Z" fill="#a3e635"/>' +
    '<path d="M 222 140 L 236 132 L 236 159 L 222 167 Z" fill="#84cc16"/>' +
    '<path d="M 211 137 L 225 129 L 236 132 L 222 140 Z" fill="#a3e635"/>' +
    '<path d="M 158 178 L 158 203" fill="none"/>' +
    '<path d="M 158 178 L 246 126" fill="none"/>' +
    '<path d="M 149 175 L 156 177" fill="none"/>' +
  '</g>' +
  '</svg>';

function rennenHtml(t, titel) {
  return '<div class="overlay" id="spielRennen" hidden>' +
    '<div class="dialog spiel-race accent-amber" id="rennenDialog" role="dialog" aria-modal="true" aria-labelledby="rennenTitel">' +
      '<button type="button" class="close" id="rennenClose" aria-label="' + t("common.close") + '" hidden>&times;</button>' +
      '<div class="spiel-hud">' +
        '<div class="spiel-hud__target" id="rennenTitel">' + titel + '</div>' +
        '<div class="spiel-hud__right" id="rennenHudRight" hidden>' +
          '<button type="button" class="btn btn--sm" id="rennenAbbr">' + t("spiele.cancel") + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="spiel-scene" id="rennenScene">' +
        '<img class="spiel-cloud spiel-cloud--1" src="' + siteUrl("assets/rennen/wolke1.svg").href + '" alt="">' +
        '<img class="spiel-cloud spiel-cloud--2" src="' + siteUrl("assets/rennen/wolke2.svg").href + '" alt="">' +
        '<div class="spiel-scene-layer spiel-scene-kulisse"></div>' +
        '<div class="spiel-scene-layer spiel-scene-bahn" id="rennenBahn"></div>' +
        '<div class="spiel-race-hud" id="rennenHud" hidden>' +
          '<span class="spiel-race-hud__item"><span class="spiel-race-hud__label">' + t("spiele.rennen.hurdleLabel") + '</span><span class="spiel-race-hud__val" id="rennenNo">1 / 10</span></span>' +
          '<span class="spiel-race-hud__item"><span class="spiel-race-hud__label">' + t("spiele.rennen.timeLabel") + '</span><span class="spiel-race-hud__val" id="rennenClock">0:00</span></span>' +
        '</div>' +
        '<div class="spiel-runner" id="rennenRunner"><div class="spiel-runner__fig" id="rennenFig"></div></div>' +
        '<div class="spiel-hurdle" id="rennenHurdle" hidden>' + HURDLE_SVG + '</div>' +
      '</div>' +
      '<div class="spiel-race-ask" id="rennenAsk" hidden>' +
        '<p class="spiel-race-ask__lead" id="rennenAskLead">' + t("spiele.rennen.ask") + '</p>' +
        '<div class="spiel-race-opts" id="rennenOpts"></div>' +
      '</div>' +
      '<div class="spiel-race-overlay" id="rennenOv"></div>' +
    '</div>' +
  '</div>';
}

export function mount(slot, data, ctx) {
  const { t, mascot } = ctx;
  const arten = data.arten;
  const KEYS = Object.keys(arten);
  const fangSpiel = data.spiele.find(s => s.id === "wortfangen");
  const rennSpiel = data.spiele.find(s => s.id === "wortrennen");

  const panel = appendHtml(slot, panelHtml(t, ctx.typ.accent));
  const chooseOverlay = appendHtml(document.body, chooseHtml(t, data.spiele));
  const gameOverlay = appendHtml(document.body, gameHtml(t));

  const dialog  = gameOverlay.querySelector("#spielDialog");
  const field   = gameOverlay.querySelector("#spielField");
  const ov      = gameOverlay.querySelector("#spielOv");
  const timebar = gameOverlay.querySelector("#spielTimebar");
  const bubbles = gameOverlay.querySelector("#spielBubbles");
  const targetEl= gameOverlay.querySelector("#spielTarget");
  const scoreEl = gameOverlay.querySelector("#spielScore");
  const btnAbbr = gameOverlay.querySelector("#spielAbbr");
  const hudRight= gameOverlay.querySelector("#spielHudRight");
  const btnClose= gameOverlay.querySelector("#spielClose");

  let total = 0;        // Punkte der laufenden Runde
  let runde = null;     // aktueller Rundenzustand
  let raf = null;
  let narr = null;      // Idle-Maskottchen auf Start-/Intro-Schirm

  const rnd = (min, max) => min + Math.random() * (max - min);
  const pick = arr => arr[(Math.random() * arr.length) | 0];
  const setAccent = key => { dialog.className = "dialog spiel-game accent-" + arten[key].accent; };

  function dropNarr() { if (narr) { narr.destroy(); narr = null; } }

  function baueBubbles() {
    bubbles.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const b = document.createElement("div");
      b.className = "spiel-bubble";
      const size = rnd(14, 46);
      b.style.width = size + "px";
      b.style.height = size + "px";
      b.style.left = rnd(4, 96) + "%";
      b.style.animationDuration = rnd(7, 13) + "s";
      b.style.animationDelay = (-rnd(0, 10)) + "s";
      bubbles.appendChild(b);
    }
  }

  function clearWords() {
    field.querySelectorAll(".spiel-word").forEach(w => w.remove());
  }

  // ---- Startschirm: Spieltitel + „Spiel starten" ----
  function zeigeStart() {
    dropNarr();
    clearWords();
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    runde = null;
    btnAbbr.hidden = true;
    hudRight.hidden = true;
    btnClose.hidden = false;
    timebar.style.width = "0%";
    dialog.className = "dialog spiel-game accent-blue";
    targetEl.innerHTML = fangSpiel.titel;
    total = 0; scoreEl.textContent = "0";
    ov.hidden = false;
    ov.innerHTML =
      '<div class="spiel-mascot" id="spielMascot"></div>' +
      "<h2>" + fangSpiel.titel + "</h2>" +
      "<p>" + fangSpiel.untertitel + "</p>" +
      '<button type="button" class="btn btn--primary" id="spielStart">' + t("spiele.startCta") + "</button>";
    narr = mascot.createNarrator(ov.querySelector("#spielMascot"));
    ov.querySelector("#spielStart").addEventListener("click", () => zeigeIntro(pick(KEYS)));
  }

  // ---- kurze Erinnerung an die Wortart, dann Runde ----
  function zeigeIntro(key) {
    dropNarr();
    clearWords();
    btnAbbr.hidden = true;
    hudRight.hidden = true;
    btnClose.hidden = false;
    timebar.style.width = "0%";
    setAccent(key);
    ov.hidden = false;
    ov.innerHTML =
      '<p class="spiel-intro__eyebrow">' + t("spiele.roundEyebrow") + "</p>" +
      '<h2 class="spiel-intro__art">' + arten[key].label + "</h2>" +
      '<p class="spiel-intro__hint">' + arten[key].hint + "</p>";
    baueBubbles();
    setTimeout(() => { if (ov.querySelector(".spiel-intro__art")) startRunde(key); }, INTRO_MS);
  }

  // ---- eine Runde starten ----
  function startRunde(key) {
    clearWords();
    total = 0; scoreEl.textContent = "0";
    setAccent(key);
    targetEl.innerHTML = t("spiele.catchAll", { art: "<b>" + arten[key].label + "</b>" });
    ov.hidden = true;
    btnAbbr.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    baueBubbles();
    runde = { key, richtig: 0, fehler: 0, verpasst: [], gefangen: [], zielSpawns: 0, aktiv: [], t0: 0, lastSpawn: 0, fertig: false };
    raf = requestAnimationFrame(loop);
  }

  function spawn() {
    const key = runde.key;
    const treffer = Math.random() < ZIEL_QUOTE;
    let wort;
    if (treffer) {
      wort = pick(arten[key].words);
      runde.zielSpawns++;
    } else {
      let k; do { k = pick(KEYS); } while (k === key);
      wort = pick(arten[k].words);
    }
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
      total += 10; runde.richtig++;
      if (runde.gefangen.indexOf(rec.wort) < 0) runde.gefangen.push(rec.wort);
      rec.el.classList.add("spiel-word--hit");
    } else {
      total = Math.max(0, total - 5); runde.fehler++;
      rec.el.classList.add("spiel-word--miss");
    }
    scoreEl.textContent = total;
    setTimeout(() => { if (rec.el.parentNode) rec.el.remove(); }, 160);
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
      runde.lastSpawn = ts; spawn();
    }

    for (let i = runde.aktiv.length - 1; i >= 0; i--) {
      const r = runde.aktiv[i];
      const top = parseFloat(r.el.style.top) - r.vy;
      r.el.style.top = top + "%";
      if (top < -8) {
        if (r.treffer && !r.done) runde.verpasst.push(r.wort);
        r.el.remove();
        runde.aktiv.splice(i, 1);
      }
    }
    raf = requestAnimationFrame(loop);
  }

  // ---- Runde vorbei: Auswertung mit Maskottchen + Auswahl ----
  function rundeFertig() {
    runde.fertig = true;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    dropNarr();
    clearWords();
    btnAbbr.hidden = true;
    hudRight.hidden = false;
    btnClose.hidden = true;
    timebar.style.width = "0%";

    const uniq = [];
    runde.verpasst.forEach(w => {
      if (uniq.indexOf(w) < 0 && runde.gefangen.indexOf(w) < 0) uniq.push(w);
    });
    const erreicht = Math.max(0, runde.richtig * 10 - runde.fehler * 5);
    const moeglich = runde.zielSpawns * 10;

    let missedHtml = "";
    if (uniq.length) {
      const chips = uniq.map(w => '<span class="spiel-missed__chip">' + w + "</span>").join("");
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
    bindAuswertungButtons();
  }

  // ---- vorzeitig abbrechen: Auswertung ohne Punkte, trauriges Maskottchen ----
  function abbrechen() {
    if (!runde) { zeigeStart(); return; }
    runde.fertig = true;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    dropNarr();
    clearWords();
    btnAbbr.hidden = true;
    hudRight.hidden = false;
    btnClose.hidden = true;
    timebar.style.width = "0%";
    ov.hidden = false;
    ov.innerHTML = '<div class="spiel-mascot spiel-mascot--bare" id="spielMascotEnd"></div>' + auswertungButtonsHtml();
    mascot.showResult(ov.querySelector("#spielMascotEnd"), 0, 1);
    bindAuswertungButtons();
  }

  function auswertungButtonsHtml() {
    return '<div class="btn-row">' +
      '<button type="button" class="btn btn--primary" id="spielAgain">' + t("spiele.again") + "</button>" +
      '<button type="button" class="btn" id="spielOther">' + t("spiele.other") + "</button>" +
      '<button type="button" class="btn" id="spielStop">' + t("spiele.stop") + "</button>" +
    "</div>";
  }

  function bindAuswertungButtons() {
    const key = runde ? runde.key : pick(KEYS);
    ov.querySelector("#spielAgain").addEventListener("click", () => zeigeIntro(key));
    ov.querySelector("#spielOther").addEventListener("click", () => {
      let k; do { k = pick(KEYS); } while (k === key);
      zeigeIntro(k);
    });
    ov.querySelector("#spielStop").addEventListener("click", closeGame);
  }

  // ---- Spielfenster schließen (Aufhören / ✕ / Escape) ----
  function closeGame() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    dropNarr();
    if (runde) runde.fertig = true;
    runde = null;
    clearWords();
    gameOverlay.hidden = true;
  }

  function openChoose() { chooseOverlay.hidden = false; chooseOverlay.querySelector("#spielChooseClose").focus(); }
  function closeChoose() { chooseOverlay.hidden = true; }

  // =========================== Wörter-Rennen ===========================
  const rennenOverlay = appendHtml(document.body, rennenHtml(t, rennSpiel.titel));
  const rScene  = rennenOverlay.querySelector("#rennenScene");
  const rBahn   = rennenOverlay.querySelector("#rennenBahn");
  const rHud    = rennenOverlay.querySelector("#rennenHud");
  const rNo     = rennenOverlay.querySelector("#rennenNo");
  const rClock  = rennenOverlay.querySelector("#rennenClock");
  const rRunner = rennenOverlay.querySelector("#rennenRunner");
  const rFig    = rennenOverlay.querySelector("#rennenFig");
  const rHurdle = rennenOverlay.querySelector("#rennenHurdle");
  const rWord   = rennenOverlay.querySelector("#rennenWord");
  const rAsk    = rennenOverlay.querySelector("#rennenAsk");
  const rOpts   = rennenOverlay.querySelector("#rennenOpts");
  const rOv     = rennenOverlay.querySelector("#rennenOv");
  const rHudRight = rennenOverlay.querySelector("#rennenHudRight");
  const rClose  = rennenOverlay.querySelector("#rennenClose");

  const R_HUERDEN = 10;
  const R_APPROACH = 7000;          // langsamer Anflug = Bedenkzeit
  const R_HAMSTER_LEFT = "17%";     // hier erreicht die Hürde den Läufer
  const R_BAHN_TILE = 900;          // = background-size der Laufbahn (px)

  let rNr = 0, rSauber = 0, rCurrent = null, rLocked = false;
  let rT0 = 0, rTicker = null, rBest = null, rTimer = null, rNarr = null, rFehler = [];

  const rFmt = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); };
  const rStopTicker = () => { if (rTicker) { clearInterval(rTicker); rTicker = null; } };
  const rAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const rDropNarr = () => { if (rNarr) { rNarr.destroy(); rNarr = null; } };
  const rShowOv = () => { rScene.hidden = true; rAsk.hidden = true; rOv.classList.add("spiel-race-overlay--on"); };
  const rHideOv = () => { rScene.hidden = false; rOv.classList.remove("spiel-race-overlay--on"); };

  function rZeigeStart() {
    rStopTicker(); clearTimeout(rTimer); rDropNarr();
    rNr = 0; rSauber = 0; rCurrent = null; rLocked = false; rFehler = [];
    rAsk.hidden = true; rHud.hidden = true; rHurdle.hidden = true;
    rHudRight.hidden = true; rClose.hidden = false;
    rRunner.classList.remove("spiel-runner--jump", "spiel-runner--trip");
    rShowOv();
    rOv.innerHTML =
      '<div class="spiel-race-mascot" id="rStartMascot"></div>' +
      "<h2>" + rennSpiel.titel + "</h2>" +
      "<p>" + t("spiele.rennen.startHint") +
      (rBest != null ? " " + t("spiele.rennen.best", { time: rFmt(rBest) }) : "") + "</p>" +
      '<button type="button" class="btn btn--primary" id="rStartBtn">' + t("spiele.startCta") + "</button>";
    rNarr = mascot.createNarrator(rOv.querySelector("#rStartMascot"));
    rOv.querySelector("#rStartBtn").addEventListener("click", rStart);
  }

  function rBaueKnoepfe() {
    rOpts.innerHTML = "";
    KEYS.forEach(k => {
      const b = document.createElement("button");
      b.className = "spiel-race-opt accent-" + arten[k].accent;
      b.type = "button";
      b.textContent = arten[k].label;
      b.addEventListener("click", () => rAntwort(k, b));
      rOpts.appendChild(b);
    });
  }

  function rStart() {
    rDropNarr();
    rNr = 0; rSauber = 0; rLocked = false; rFehler = [];
    rHideOv(); rOv.innerHTML = "";
    rAsk.hidden = false; rHud.hidden = false;
    rHudRight.hidden = false; rClose.hidden = true;
    rBaueKnoepfe();
    rNarr = mascot.createNarrator(rFig);     // Läufer = Profil-Maskottchen
    // Bahn-Tempo an die Hürden-Geschwindigkeit koppeln (breitenunabhängig)
    const W = rScene.clientWidth || 900;
    rBahn.style.animationDuration = (R_BAHN_TILE * R_APPROACH / ((1.06 - 0.17) * W)) + "ms";
    rT0 = performance.now(); rClock.textContent = "0:00";
    rStopTicker();
    rTicker = setInterval(() => { rClock.textContent = rFmt(performance.now() - rT0); }, 200);
    rNaechste();
  }

  function rNaechste() {
    rNr++;
    if (rNr > R_HUERDEN) { rEnde(); return; }
    rNo.textContent = rNr + " / " + R_HUERDEN;
    rLocked = false;
    rRunner.classList.remove("spiel-runner--jump", "spiel-runner--trip");
    Array.prototype.slice.call(rOpts.children).forEach(c => c.classList.remove("spiel-race-opt--right", "spiel-race-opt--wrong"));

    const key = pick(KEYS);
    rCurrent = { key, wort: pick(arten[key].words) };
    rWord.textContent = rCurrent.wort;                 // neutral – Farbe würde verraten
    rHurdle.classList.remove("spiel-hurdle--down");
    rHurdle.hidden = false;
    rHurdle.style.transition = "none";
    rHurdle.style.left = "106%";
    void rHurdle.offsetWidth;
    rHurdle.style.transition = "left " + R_APPROACH + "ms linear";
    rHurdle.style.left = R_HAMSTER_LEFT;
    clearTimeout(rTimer);
    rTimer = setTimeout(rVerpasst, R_APPROACH);         // nicht getippt → Hürde fällt um
  }

  function rMarkiereRichtige() {
    Array.prototype.slice.call(rOpts.children).forEach(c => {
      if (c.textContent === arten[rCurrent.key].label) c.classList.add("spiel-race-opt--right");
    });
  }

  function rUmwerfen() {
    const cur = getComputedStyle(rHurdle).left;
    rHurdle.style.transition = "none"; rHurdle.style.left = cur; void rHurdle.offsetWidth;
    rHurdle.classList.add("spiel-hurdle--down");
    setTimeout(() => {
      rHurdle.style.transition = "left .5s ease-in";
      rHurdle.style.left = "-15%";
      setTimeout(rNaechste, 480);
    }, 700);
  }

  function rAntwort(key, btn) {
    if (rLocked) return;
    rLocked = true;
    clearTimeout(rTimer);
    if (key === rCurrent.key) {
      rSauber++;
      btn.classList.add("spiel-race-opt--right");
      rRunner.classList.remove("spiel-runner--trip");
      rAnim(rRunner, "spiel-runner--jump");
      const cur = getComputedStyle(rHurdle).left;    // Hürde gleitet unter dem Sprung durch
      rHurdle.style.transition = "none"; rHurdle.style.left = cur; void rHurdle.offsetWidth;
      rHurdle.style.transition = "left .9s linear";
      rHurdle.style.left = "-24%";
      setTimeout(rNaechste, 900);
    } else {
      btn.classList.add("spiel-race-opt--wrong");
      rMarkiereRichtige();
      rFehler.push({ wort: rCurrent.wort, art: arten[rCurrent.key].label });
      rRunner.classList.remove("spiel-runner--jump");
      rAnim(rRunner, "spiel-runner--trip");
      rUmwerfen();
    }
  }

  function rVerpasst() {
    if (rLocked) return;
    rLocked = true;
    rMarkiereRichtige();
    rFehler.push({ wort: rCurrent.wort, art: arten[rCurrent.key].label });
    rRunner.classList.remove("spiel-runner--jump");
    rAnim(rRunner, "spiel-runner--trip");
    rUmwerfen();
  }

  function rEnde() {
    rStopTicker(); clearTimeout(rTimer); rDropNarr();
    rLocked = true; rAsk.hidden = true; rHurdle.hidden = true;
    rHudRight.hidden = true; rClose.hidden = true;
    const elapsed = performance.now() - rT0;
    const perfekt = rSauber === R_HUERDEN;

    let vorher = rBest, besser = false;
    if (perfekt) { besser = (vorher == null || elapsed < vorher); if (besser) rBest = elapsed; }

    let titel, zeile, zeitHtml = "";
    if (perfekt) {
      titel = t("spiele.rennen.perfectTitle");
      zeitHtml = '<p class="spiel-race-time-big">' + rFmt(elapsed) + "</p>";
      if (vorher == null) zeile = t("spiele.rennen.firstTime");
      else if (besser)    zeile = t("spiele.rennen.newBest", { prev: rFmt(vorher) });
      else                zeile = t("spiele.rennen.keepBest", { prev: rFmt(vorher) });
    } else if (rSauber >= 7) {
      titel = t("spiele.rennen.strongTitle", { n: rSauber, total: R_HUERDEN });
      zeitHtml = '<p class="spiel-race-time-small">' + t("spiele.rennen.timePrefix", { time: rFmt(elapsed) }) + "</p>";
      zeile = t("spiele.rennen.strongLine");
    } else {
      titel = t("spiele.rennen.weakTitle", { n: rSauber, total: R_HUERDEN });
      zeile = t("spiele.rennen.weakLine");
    }

    let chipsHtml = "";
    if (rFehler.length) {
      const chips = rFehler.map(f => '<span class="spiel-race-chip">' + f.wort + ' <b>· ' + f.art + "</b></span>").join("");
      chipsHtml = '<p class="spiel-race-tricky">' + t("spiele.rennen.tricky") + "</p>" +
                  '<div class="spiel-race-chips">' + chips + "</div>";
    }

    rShowOv();
    rOv.innerHTML =
      '<div class="spiel-race-mascot" id="rEndMascot"></div>' +
      "<h2>" + titel + "</h2>" +
      zeitHtml +
      "<p>" + zeile + "</p>" +
      chipsHtml +
      '<div class="btn-row">' +
        '<button type="button" class="btn btn--primary" id="rAgain">' + t("spiele.again") + "</button>" +
        '<button type="button" class="btn" id="rStop">' + t("spiele.stop") + "</button>" +
      "</div>";
    mascot.showResult(rOv.querySelector("#rEndMascot"), rSauber, R_HUERDEN);
    rOv.querySelector("#rAgain").addEventListener("click", rStart);
    rOv.querySelector("#rStop").addEventListener("click", closeRennen);
  }

  // ---- vorzeitig abbrechen: Zwischenschirm „Nochmal / Aufhören" (wie bei Fangen) ----
  function rAbbrechen() {
    rStopTicker(); clearTimeout(rTimer); rDropNarr();
    rLocked = true; rAsk.hidden = true; rHurdle.hidden = true;
    rHudRight.hidden = true; rClose.hidden = true;
    rRunner.classList.remove("spiel-runner--jump", "spiel-runner--trip");
    rShowOv();
    rOv.innerHTML =
      '<div class="spiel-race-mascot spiel-race-mascot--bare" id="rAbbrMascot"></div>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn btn--primary" id="rAgain">' + t("spiele.again") + "</button>" +
        '<button type="button" class="btn" id="rStop">' + t("spiele.stop") + "</button>" +
      "</div>";
    mascot.showResult(rOv.querySelector("#rAbbrMascot"), 0, 1);
    rOv.querySelector("#rAgain").addEventListener("click", rStart);
    rOv.querySelector("#rStop").addEventListener("click", closeRennen);
  }

  function closeRennen() {
    rStopTicker(); clearTimeout(rTimer); rDropNarr();
    rLocked = true; rCurrent = null;
    rennenOverlay.hidden = true;
  }

  function startSpiel(id) {
    closeChoose();
    if (id === "wortfangen") { gameOverlay.hidden = false; zeigeStart(); }
    else if (id === "wortrennen") { rennenOverlay.hidden = false; rZeigeStart(); }
  }

  // ---- Verdrahtung ----
  panel.querySelector("#spielOpen").addEventListener("click", openChoose);
  chooseOverlay.querySelector("#spielChooseClose").addEventListener("click", closeChoose);
  closeOnBackdrop(chooseOverlay, closeChoose);
  chooseOverlay.querySelectorAll(".spiel-postit[data-spiel]").forEach(btn =>
    btn.addEventListener("click", () => startSpiel(btn.dataset.spiel)));

  btnAbbr.addEventListener("click", abbrechen);
  btnClose.addEventListener("click", closeGame);
  closeOnBackdrop(gameOverlay, closeGame);
  closeOnEscape(chooseOverlay, closeChoose);
  closeOnEscape(gameOverlay, closeGame);
  closeOnBackdrop(rennenOverlay, closeRennen);
  closeOnEscape(rennenOverlay, closeRennen);
  rennenOverlay.querySelector("#rennenAbbr").addEventListener("click", rAbbrechen);
  rClose.addEventListener("click", closeRennen);

  function close() { closeChoose(); closeGame(); closeRennen(); }
  return { close };
}
