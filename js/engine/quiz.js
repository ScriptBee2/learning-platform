// Engine „quiz": Multiple-Choice-Quiz mit Stufenwahl. Erkennen statt Rechnen – gerechnet wird in den Übungen.
// Daten (quiz.<lang>.json):
//   { "fragen": [{ "topic": "<id>", "level": "easy|medium|hard", "q": "…", "term": "TeX", "opts": ["richtig", "falsch", …],
//                  "tip": "…" }] }                          term und tip optional
//   Das Thema wird nicht angezeigt (wäre ein Lösungshinweis), es sorgt nur für gute Mischung.
//   Die erste Antwort ist die richtige; angezeigt wird gemischt. Mit "fixed": true und "a": <index>
//   bleibt die Reihenfolge (z. B. Ionen-/Atom-/Metallbindung immer gleich).
// Damit sich nichts ständig wiederholt, merkt sich das Quiz je Modul, welche Fragen schon dran waren,
// und nimmt zuerst ungesehene – verteilt über alle Themen der Stufe.
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { panelHtml } from "../core/panel.js";
import { startHtml, bindStart, LEVELS } from "../core/start.js";
import { shuffle } from "../core/random.js";

export const PANEL = { title: "quiz.title", icon: "quiz", accent: "purple", rank: 3 };

const SET_SIZE = 10;
const AUTO_NEXT_MS = 900;
const SEEN_KEY = "lernzentrum-quiz-gesehen:";

const SVG = '<svg class="qz-opt__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const CHECK = SVG + '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CROSS = SVG + '<path d="M7 7l10 10M17 7L7 17"/></svg>';
const BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';

function dialogHtml(t) {
  return '<div class="overlay" hidden>' +
    '<div class="dialog qz accent-purple" role="dialog" aria-modal="true" aria-label="' + t("quiz.title") + '">' +
      '<div class="qz__head"><div class="qz-dots" aria-hidden="true"></div>' +
        '<button type="button" class="qz__close" aria-label="' + t("common.close") + '">&times;</button></div>' +
      '<div class="qz__body"></div>' +
    "</div>" +
  "</div>";
}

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
  const overlay = appendHtml(document.body, dialogHtml(t));
  const dotsEl = overlay.querySelector(".qz-dots");
  const body = overlay.querySelector(".qz__body");
  const closeBtn = overlay.querySelector(".qz__close");
  const fragen = data.fragen;
  let set = [], index = 0, results = [], level = null, timer = null;

  // Formeln voll setzen: Brüche und Exponenten sonst gestaucht wie im Fließtext
  const html = text => (math ? math.html(text.replace(/\$([^$]+)\$/g, (_, tex) => "$\\displaystyle " + tex + "$")) : text);

  function renderDots() {
    dotsEl.innerHTML = set.map((_, i) =>
      '<span class="qz-dot' + (i < results.length ? (results[i] ? " qz-dot--ok" : " qz-dot--no") : i === index ? " qz-dot--now" : "") + '"></span>').join("");
  }

  function showIntro() {
    clearTimeout(timer);
    set = []; renderDots();
    body.innerHTML = startHtml(t, {
      icon: "quiz", title: t("quiz.title"), sub: title,
      levels: LEVELS.map(id => ({ id, desc: t("quiz.levelDesc." + id), disabled: !fragen.some(frage => frage.level === id) }))
    });
    bindStart(body, { onStart: (_, id) => start(id) });
  }

  function start(id) {
    level = id;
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
    body.innerHTML = '<div class="qz-stage paper">' +
      (frage.term ? '<div class="qz-term">' + html("$" + frage.term + "$") + "</div>" : "") +
      '<p class="qz-q" tabindex="-1">' + html(frage.q) + "</p>" +
      '<div class="qz-opts">' + (frage.fixed ? answers : shuffle(answers)).map(answer =>
        '<button type="button" class="qz-opt"' + (answer.right ? " data-right" : "") + "><span>" + html(answer.text) + "</span></button>").join("") + "</div>" +
      '<div class="qz-foot">' +
        (frage.tip ? '<button type="button" class="qz-tipbtn" aria-expanded="false">' + BULB + t("uebungen.hint") + "</button>" +
          '<p class="qz-tip" hidden>' + html(frage.tip) + "</p>" : "") +
        '<button type="button" class="qz-next" hidden>' + (index + 1 < set.length ? t("common.next") : t("quiz.result")) + "</button>" +
      "</div></div>";
    body.querySelectorAll(".qz-opt").forEach(btn => btn.addEventListener("click", () => answer(btn)));
    const tipBtn = body.querySelector(".qz-tipbtn");
    tipBtn?.addEventListener("click", () => {
      const tip = body.querySelector(".qz-tip");
      tip.hidden = !tip.hidden;
      tipBtn.setAttribute("aria-expanded", String(!tip.hidden));
    });
    body.querySelector(".qz-next").addEventListener("click", next);
    body.querySelector(".qz-q").focus();
  }

  function answer(chosen) {
    const opts = [...body.querySelectorAll(".qz-opt")];
    if (opts[0].disabled) return;
    const right = opts.find(btn => btn.hasAttribute("data-right"));
    const ok = chosen === right;
    opts.forEach(btn => { btn.disabled = true; });
    right.classList.add("qz-opt--ok");
    right.insertAdjacentHTML("beforeend", CHECK);
    if (!ok) {
      chosen.classList.add("qz-opt--no");
      chosen.insertAdjacentHTML("beforeend", CROSS);
    }
    opts.forEach(btn => btn !== right && btn !== chosen && btn.classList.add("qz-opt--dim"));
    results.push(ok);
    renderDots();
    const tipBtn = body.querySelector(".qz-tipbtn");
    if (tipBtn) { tipBtn.hidden = true; body.querySelector(".qz-tip").hidden = true; }
    if (ok) timer = setTimeout(next, AUTO_NEXT_MS);
    else {
      const nextBtn = body.querySelector(".qz-next");
      nextBtn.hidden = false;
      nextBtn.focus();
    }
  }

  function next() {
    clearTimeout(timer);
    if (index + 1 < set.length) { index++; renderQuestion(); return; }
    index = set.length;
    renderDots();
    const score = results.filter(Boolean).length;
    body.innerHTML = '<div class="qz-done">' +
      '<div class="qz-done__mascot"></div>' +
      '<p class="qz-done__score">' + t("quiz.score", { score: "<b>" + score + "</b>", total: set.length }) + "</p>" +
      '<div class="qz-done__btns">' +
        '<button type="button" class="btn qz-again">' + t("common.again") + "</button>" +
        '<button type="button" class="btn btn--primary qz-finish">' + t("common.finish") + "</button>" +
      "</div></div>";
    mascot?.showResult(body.querySelector(".qz-done__mascot"), score, set.length);
    body.querySelector(".qz-again").addEventListener("click", showIntro);
    body.querySelector(".qz-finish").addEventListener("click", close);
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

  closeBtn.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
  return { open, close };
}

export function mount(slot, data, ctx) {
  const { t, modul, text } = ctx;
  const panel = appendHtml(slot, panelHtml(t, PANEL,
    '<button type="button" class="btn btn--primary btn--block" id="quizOpen">' + t("quiz.start") + "</button>"));
  const quiz = createQuiz(data, {
    ...ctx,
    title: text(modul.titel),
    storeKey: modul.id
  });
  panel.querySelector("#quizOpen").addEventListener("click", quiz.open);
  return { close: quiz.close };
}
