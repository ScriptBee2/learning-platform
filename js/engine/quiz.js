// Engine „quiz": Multiple-Choice-Quiz mit Stufenwahl. Erkennen statt Rechnen – gerechnet wird in den Übungen.
// Daten (quiz.<lang>.json):
//   { "fragen": [{ "topic": "<id>", "level": "easy|medium|hard", "q": "…", "term": "TeX", "opts": ["richtig", "falsch", …],
//                  "tip": "…" }] }                          term und tip optional
//   Das Thema wird nicht angezeigt (wäre ein Lösungshinweis), es sorgt nur für gute Mischung.
//   Die erste Antwort ist die richtige; angezeigt wird gemischt. Mit "fixed": true und "a": <index>
//   bleibt die Reihenfolge (z. B. Ionen-/Atom-/Metallbindung immer gleich).
// Damit sich nichts ständig wiederholt, merkt sich das Quiz je Modul, welche Fragen schon dran waren,
// und nimmt zuerst ungesehene – verteilt über alle Themen der Stufe.
// Gerüst: html/vorlagen/quiz.html (Fenster, Frage, Antwort, Ergebnis); hier wird nur gefüllt.
import { closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { panel } from "../core/panel.js";
import { startSchirm, bindStart, LEVELS } from "../core/start.js";
import { vorlage, refs, LUECKE, textMitLuecke } from "../core/vorlagen.js";
import { shuffle } from "../core/random.js";
import { lernRunde } from "../core/lernrunde.js";
import { HANDY } from "../core/handy.js";

export const PANEL = { key: "quiz", title: "quiz.title", icon: "quiz", accent: "purple", rank: 3 };
export const VORLAGEN = ["kern", "quiz"];

const SET_SIZE = 10;
const AUTO_NEXT_MS = 900;
const AUTO_NEXT_HANDY_MS = 1300;   // auf dem Handy steht die richtige Antwort etwas länger
const SEEN_KEY = "lernzentrum-quiz-gesehen:";

// --- Auswahl: ungesehene zuerst, Themen reihum, Rest zufällig ---------------------------------
const keyOf = frage => frage.topic + "|" + frage.q;

function loadSeen(storeKey) {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY + storeKey)) ?? []); } catch { return new Set(); }
}
function saveSeen(storeKey, seen) {
  try { localStorage.setItem(SEEN_KEY + storeKey, JSON.stringify([...seen])); } catch { /* privat: ohne Gedächtnis */ }
}

function roundRobin(fragen) {
  const byTopic = new Map();
  for (const frage of shuffle(fragen)) {
    if (!byTopic.has(frage.topic)) byTopic.set(frage.topic, []);
    byTopic.get(frage.topic).push(frage);
  }
  const queues = shuffle([...byTopic.values()]), out = [];
  while (queues.some(queue => queue.length)) for (const queue of queues) if (queue.length) out.push(queue.shift());
  return out;
}

export function pickSet(pool, seen, size = SET_SIZE) {
  const fresh = roundRobin(pool.filter(frage => !seen.has(keyOf(frage))));
  if (fresh.length >= size) return fresh.slice(0, size);
  const rest = roundRobin(pool.filter(frage => seen.has(keyOf(frage))));
  return [...fresh, ...rest].slice(0, size);
}

// --- Dialog ------------------------------------------------------------------------------------
export function createQuiz(data, ctx) {
  const { t, math, mascot, title, storeKey } = ctx;
  const overlay = vorlage("quiz-fenster", t);
  document.body.append(overlay);
  const dotsEl = overlay.querySelector(".lern-punkte");
  const body = overlay.querySelector(".lern-fenster__inhalt");
  const fragen = data.fragen;
  let set = [], index = 0, results = [], level = null, timer = null;
  const runde = lernRunde(overlay, t, {
    name: t("quiz.title"), icon: "quiz",
    frage: t("quiz.frageBeenden"), text: t("quiz.textBeenden"), bleiben: t("quiz.bleiben"),
    mittendrin: () => results.length > 0 && index < set.length,
    beenden: () => showIntro()
  });

  // Formeln voll setzen: Brüche und Exponenten sonst gestaucht wie im Fließtext
  const html = text => (math ? math.html(text.replace(/\$([^$]+)\$/g, (_, tex) => "$\\displaystyle " + tex + "$")) : text);

  function renderDots() {
    dotsEl.replaceChildren(...set.map((_, i) => {
      const dot = document.createElement("span");
      dot.className = "lern-punkt" + (i < results.length ? (results[i] ? " lern-punkt--ok" : " lern-punkt--no") : i === index ? " lern-punkt--jetzt" : "");
      return dot;
    }));
  }

  function showIntro() {
    clearTimeout(timer);
    set = []; renderDots();
    runde.laeuft(false);
    body.replaceChildren(startSchirm(t, {
      icon: "quiz", title: t("quiz.title"), sub: title,
      levels: LEVELS.map(id => ({ id, desc: t("quiz.levelDesc." + id), disabled: !fragen.some(frage => frage.level === id) }))
    }));
    bindStart(body, { onStart: (_, id) => start(id) });
  }

  function start(id) {
    level = id;
    runde.stufe(t("uebungen.level." + id));
    runde.laeuft(true);
    const pool = fragen.filter(frage => frage.level === level);
    const seen = loadSeen(storeKey);
    set = pickSet(pool, seen);
    for (const frage of set) seen.add(keyOf(frage));
    // Alles einmal gesehen: Gedächtnis neu beginnen, nur die eben gezogenen bleiben gemerkt
    if (pool.every(frage => seen.has(keyOf(frage)))) {
      for (const frage of pool) seen.delete(keyOf(frage));
      for (const frage of set) seen.add(keyOf(frage));
    }
    saveSeen(storeKey, seen);
    index = 0; results = [];
    renderQuestion();
  }

  function renderQuestion() {
    const frage = set[index];
    const answers = frage.opts.map((text, i) => ({ text, right: i === (frage.a ?? 0) }));
    renderDots();
    const blatt = vorlage("quiz-frage", t);
    const term = blatt.querySelector(".qz-term"), q = blatt.querySelector(".qz-q");
    if (frage.term) term.innerHTML = html("$" + frage.term + "$"); else term.remove();
    q.innerHTML = html(frage.q);   // Frage aus den Daten: HTML/KaTeX
    blatt.querySelector(".qz-opts").append(...(frage.fixed ? answers : shuffle(answers)).map(answer => {
      const btn = vorlage("quiz-antwort");
      if (answer.right) btn.dataset.right = "";
      btn.firstElementChild.innerHTML = html(answer.text);
      return btn;
    }));
    if (frage.tip) blatt.querySelector(".qz-tip").innerHTML = html(frage.tip);
    else blatt.querySelectorAll(".qz-tipbtn, .qz-tip").forEach(el => el.remove());
    const weiterText = index + 1 < set.length ? t("common.next") : t("quiz.result");
    blatt.querySelector(".qz-next").textContent = weiterText;
    blatt.querySelector(".qz-rueck .lern-rund").setAttribute("aria-label", weiterText.replace(/\s*→$/, ""));   // runder Knopf: Pfeil statt Text
    body.replaceChildren(blatt);
    body.querySelector(".qz-q").focus();
  }

  function answer(chosen) {
    const opts = [...body.querySelectorAll(".qz-opt")];
    if (opts[0].disabled) return;
    const right = opts.find(btn => btn.hasAttribute("data-right"));
    const ok = chosen === right;
    opts.forEach(btn => { btn.disabled = true; });
    right.classList.add("qz-opt--ok");
    right.append(vorlage("quiz-haken"));
    if (!ok) {
      chosen.classList.add("qz-opt--no");
      chosen.append(vorlage("quiz-kreuz"));
    }
    opts.forEach(btn => btn !== right && btn !== chosen && btn.classList.add("qz-opt--dim"));
    results.push(ok);
    renderDots();
    const tipBtn = body.querySelector(".qz-tipbtn");
    if (tipBtn) { tipBtn.hidden = true; body.querySelector(".qz-tip").hidden = true; }
    // Rückmeldung unten auf dem Blatt (zeigt nur das Handy-CSS)
    const rueck = body.querySelector(".qz-rueck");
    rueck.hidden = false;
    rueck.classList.add(ok ? "qz-rueck--ok" : "qz-rueck--no");
    rueck.querySelector(".qz-rueck__titel").textContent = t(ok ? "quiz.richtig" : "quiz.nichtGanz");
    if (ok) rueck.querySelector(".qz-rueck__text").remove();
    else rueck.querySelector(".qz-rueck__text b").innerHTML = right.firstElementChild.innerHTML;
    if (ok) timer = setTimeout(next, HANDY.matches ? AUTO_NEXT_HANDY_MS : AUTO_NEXT_MS);
    else {
      const nextBtn = body.querySelector(".qz-next");
      nextBtn.hidden = false;
      (HANDY.matches ? rueck.querySelector(".lern-rund") : nextBtn).focus({ preventScroll: true });
      if (HANDY.matches) rueck.scrollIntoView({ block: "nearest" });   // auf niedrigen Handys liegt „Weiter“ sonst unter dem Rand
    }
  }

  function next() {
    clearTimeout(timer);
    if (index + 1 < set.length) { index++; renderQuestion(); return; }
    index = set.length;
    renderDots();
    const score = results.filter(Boolean).length;
    const ende = vorlage("quiz-ergebnis", t);
    textMitLuecke(ende, t("quiz.score", { score: LUECKE, total: set.length }));
    refs(ende).punkte.textContent = score;
    body.replaceChildren(ende);
    mascot?.showResult(ende.querySelector(".qz-done__mascot"), score, set.length);
    body.querySelector(".qz-again").focus();
  }

  function open() {
    overlay.hidden = false;
    showIntro();
  }
  function close() {
    clearTimeout(timer);
    overlay.hidden = true;
  }

  // Alle Knöpfe im Fenster über data-action (die Stufen-Karten verdrahtet bindStart)
  function tippUmschalten(tipBtn) {
    const tip = body.querySelector(".qz-tip");
    tip.hidden = !tip.hidden;
    tipBtn.setAttribute("aria-expanded", String(!tip.hidden));
    if (HANDY.matches && !tip.hidden) tip.scrollIntoView({ block: "nearest" });
  }
  const AKTIONEN = { close, nochmal: showIntro, weiter: next, tipp: tippUmschalten, antwort: answer };
  overlay.addEventListener("click", event => {
    const knopf = event.target.closest("[data-action]");
    if (knopf && overlay.contains(knopf)) AKTIONEN[knopf.dataset.action](knopf);
  });
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
  return { open, close };
}

export function mount(slot, data, ctx) {
  const { t, modul, text } = ctx;
  const knopf = vorlage("quiz-panel", t);
  slot.append(panel(t, PANEL, knopf));
  const quiz = createQuiz(data, {
    ...ctx,
    title: text(modul.titel),
    storeKey: modul.id
  });
  knopf.addEventListener("click", quiz.open);
  return { close: quiz.close };
}
