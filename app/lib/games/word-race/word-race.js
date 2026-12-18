// Word race: every hurdle carries a word; the right word class makes the mascot jump.
// Game package: structure in word-race.html, look in word-race.css, here only the behaviour.
// The hurdle moves through state classes (is-approaching, is-held, is-under, is-gone); durations and hold point as CSS variables.
import { setAccent } from "../../../js/core/dom.js";
import { createNarrator, showResult } from "../../../js/core/mascot.js";
import { pick, shuffle } from "../../../js/core/random.js";
import { createTimers } from "../timers.js";
import { loadPackage, template, restartAnimation, showFrame } from "../package.js";
import { notesNode, resultNode } from "../notes.js";

const HURDLES = 10;
const STRONG_FROM = 7;             // this many clean jumps count as „strong“
const KINDS_PER_ROUND = 3;         // this many word classes per round, new at random every round
const JUMP_MS = 900;               // hurdle glides through under the jump
const FALL_MS = 700;               // hurdle tips over
const GONE_MS = 480;               // fallen hurdle rolls out of the picture
const TICK_MS = 200;               // stopwatch
const HURDLE_START = 1.06;         // hurdle starts outside on the right (share of the scene width) …
const RUNNER = 0.17;               // … and reaches the runner here
const TRACK_TILE = 900;            // = background-size of the track (px)
// thinking time (approach of the hurdle): in word-race.css as --think-time, longer on narrow scenes (phone)

const formatTime = ms => {
  const s = Math.round(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

const HURDLE_STATES = ["is-approaching", "is-held", "is-under", "is-gone", "wr-hurdle--down"];

export function create(game, data, ctx) {
  const { t, profile } = ctx;
  const kinds = data.kinds;
  const keys = Object.keys(kinds);
  const timers = createTimers();
  let number = 0, clean = 0, current = null, locked = false, playing = false;
  let t0 = 0, best = null, narrator = null, mistakes = [], missTimer = null;
  let roundKinds = keys, approach = 0, screenToken = 0, entry = null;
  let part = null, dialog, scene, track, hud, numberEl, clock, runner, figure, hurdle, wordEl, ask, answers, screen,
    hudRight, cancelButton, closeButton;

  const ready = loadPackage(new URL("./", import.meta.url), "word-race").then(templates => {
    part = name => template(templates, name, t);
    dialog = part("window").firstElementChild;
    setAccent(dialog, game.accent);
    const ref = name => dialog.querySelector('[data-ref="' + name + '"]');
    scene = ref("scene");
    track = ref("track");
    hud = ref("hud");
    numberEl = ref("number");
    clock = ref("clock");
    runner = ref("runner");
    figure = ref("figure");
    hurdle = ref("hurdle");
    wordEl = ref("word");
    ask = ref("ask");
    answers = ref("answers");
    screen = ref("screen");
    hudRight = ref("hud-right");
    cancelButton = ref("cancel");
    closeButton = ref("close");
    dialog.querySelector("#raceTitle").textContent = game.title;
    numberEl.textContent = "1 / " + HURDLES;
    scene.style.setProperty("--start", HURDLE_START * 100 + "%");
    scene.style.setProperty("--runner", RUNNER * 100 + "%");
    scene.style.setProperty("--jump", JUMP_MS + "ms");

    const actions = {
      close, cancel, start, again: start, stop: close,
      answer: button => answer(button.dataset.kind, button),
    };
    // the phone head (prepended by the engine) brings buttons with data-action="close" / "cancel"
    dialog.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (button) actions[button.dataset.action]?.(button);
    });
    return dialog;
  });

  // word classes of this round: at random, but not exactly the same as in the round before
  function chooseKinds() {
    if (keys.length <= KINDS_PER_ROUND) return keys;
    const before = [...roundKinds].sort().join();
    let next;
    do next = shuffle(keys).slice(0, KINDS_PER_ROUND);
    while ([...next].sort().join() === before);
    return keys.filter(key => next.includes(key));   // buttons in the usual order
  }

  function dropNarrator() {
    if (narrator) { narrator.destroy(); narrator = null; }
  }

  // narrator for this screen; if the screen changed while the figure loaded, it goes at once
  async function startNarrator(el) {
    const token = screenToken;
    const created = await createNarrator(profile, el);
    if (token !== screenToken) { created.destroy(); return; }
    narrator = created;
  }

  // Stops everything still running: stopwatch, hurdle timers, mascot.
  function stopAll() {
    screenToken++;
    timers.clear();
    missTimer = null;
    dropNarrator();
    locked = true;
    runner.classList.remove("wr-runner--jump", "wr-runner--trip");
  }

  // during a round: score area and „Abbrechen“ visible, × hidden
  function showRoundControls(inRound) {
    playing = inRound;
    hudRight.hidden = !inRound;
    cancelButton.hidden = !inRound;
  }

  function showScreen(...content) {
    scene.hidden = true;
    ask.hidden = true;
    hud.hidden = true;
    hurdle.hidden = true;
    screen.hidden = false;
    screen.replaceChildren(...content);
  }

  function hideScreen() {
    scene.hidden = false;
    screen.hidden = true;
    screen.replaceChildren();
  }

  function showStart() {
    stopAll();
    showRoundControls(false);
    closeButton.hidden = false;
    const node = part("start");
    node.querySelector('[data-ref="title"]').textContent = game.title;
    node.querySelector('[data-ref="hint"]').textContent = t("games.race.start-hint") +
      (best != null ? " " + t("games.race.best", { time: formatTime(best) }) : "");
    showScreen(node);
    startNarrator(screen.querySelector('[data-ref="mascot"]'));
  }

  function buildAnswers() {
    answers.replaceChildren(...roundKinds.map(key => {
      const button = part("answer").firstElementChild;
      button.dataset.kind = key;
      button.textContent = kinds[key].label;
      return button;
    }));
  }

  function start() {
    stopAll();
    number = 0; clean = 0; mistakes = [];
    roundKinds = chooseKinds();
    hideScreen();
    ask.hidden = false;
    hud.hidden = false;
    showRoundControls(true);
    closeButton.hidden = true;
    buildAnswers();
    startNarrator(figure);     // runner = profile mascot
    // thinking time from the CSS (depends on the scene width); couple the track speed to it (independent of width)
    approach = parseFloat(getComputedStyle(scene).getPropertyValue("--think-time"));
    scene.style.setProperty("--approach", approach + "ms");
    const width = scene.clientWidth || TRACK_TILE;
    track.style.setProperty("--track-duration", (TRACK_TILE * approach / ((HURDLE_START - RUNNER) * width)) + "ms");
    t0 = performance.now();
    clock.textContent = "0:00";
    timers.every(() => { clock.textContent = formatTime(performance.now() - t0); }, TICK_MS);
    nextHurdle();
  }

  // hurdle into a new state; is-held keeps it where it is right now
  function setHurdle(...states) {
    hurdle.classList.remove(...HURDLE_STATES);
    hurdle.classList.add(...states);
  }

  function holdHurdle() {
    hurdle.style.setProperty("--hold", getComputedStyle(hurdle).left);
    setHurdle("is-held");
    void hurdle.offsetWidth;
  }

  function nextHurdle() {
    number++;
    if (number > HURDLES) { finish(); return; }
    numberEl.textContent = number + " / " + HURDLES;
    locked = false;
    runner.classList.remove("wr-runner--jump", "wr-runner--trip");
    [...answers.children].forEach(button => button.classList.remove("game-answer--right", "game-answer--wrong"));

    const key = pick(roundKinds);
    current = { key, word: pick(kinds[key].words) };
    wordEl.textContent = current.word;                 // neutral – a colour would give it away
    setHurdle();                                       // outside on the right, without transition
    hurdle.hidden = false;
    void hurdle.offsetWidth;
    setHurdle("is-approaching");
    missTimer = timers.later(miss, approach);          // not tapped → hurdle falls over
  }

  function markRight() {
    answers.querySelector('[data-kind="' + current.key + '"]')?.classList.add("game-answer--right");
  }

  function trip() {
    markRight();
    mistakes.push(current.key);
    runner.classList.remove("wr-runner--jump");
    restartAnimation(runner, "wr-runner--trip");
    holdHurdle();
    setHurdle("is-held", "wr-hurdle--down");
    timers.later(() => {
      setHurdle("is-gone", "wr-hurdle--down");
      timers.later(nextHurdle, GONE_MS);
    }, FALL_MS);
  }

  function answer(key, button) {
    if (locked) return;
    locked = true;
    timers.cancel(missTimer);
    if (key === current.key) {
      clean++;
      button.classList.add("game-answer--right");
      runner.classList.remove("wr-runner--trip");
      restartAnimation(runner, "wr-runner--jump");
      holdHurdle();                                    // hurdle glides through under the jump
      setHurdle("is-under");
      timers.later(nextHurdle, JUMP_MS);
    } else {
      button.classList.add("game-answer--wrong");
      trip();
    }
  }

  function miss() {
    if (locked) return;
    locked = true;
    trip();
  }

  function finish() {
    const elapsed = performance.now() - t0;
    stopAll();
    showRoundControls(false);
    closeButton.hidden = false;   // × before and after the round (design/games.md, „Spiele: Auswahl und Rahmen“)
    const perfect = clean === HURDLES;

    const previous = best;
    const better = perfect && (previous == null || elapsed < previous);
    if (better) best = elapsed;

    const head = part("result");
    const ref = name => head.querySelector('[data-ref="' + name + '"]');
    let title, line = "", big = "", small = "";
    if (perfect) {
      title = t("games.race.perfect-title");
      big = formatTime(elapsed);
      if (previous == null) line = t("games.race.first-time");
      else if (better)      line = t("games.race.new-best", { prev: formatTime(previous) });
      else                  line = t("games.race.keep-best", { prev: formatTime(previous) });
    } else if (clean >= STRONG_FROM) {
      title = t("games.race.strong-title", { n: clean, total: HURDLES });
      small = t("games.race.time-prefix", { time: formatTime(elapsed) });
      line = t("games.race.strong-line");
    } else {
      title = t("games.race.weak-title", { n: clean, total: HURDLES });
    }
    ref("title").textContent = title;
    for (const [name, text] of [["time-big", big], ["time-small", small], ["line", line]]) {
      if (text) ref(name).textContent = text; else ref(name).remove();
    }

    // less than half clean: explain all word classes of the round once more (one note with tabs),
    // the one with the most trips comes first
    let notes = null;
    if (clean * 2 < HURDLES) {
      const count = key => mistakes.filter(k => k === key).length;
      notes = notesNode(kinds, [...roundKinds].sort((a, b) => count(b) - count(a)), t);
    }

    showScreen(resultNode(head, notes, part("buttons")));
    showResult(profile, screen.querySelector('[data-ref="mascot"]'), clean, HURDLES, t);
  }

  // ---- cancel early: in-between screen „Nochmal / Aufhören“ (like word catch) ----
  function cancel() {
    if (!playing) return;
    stopAll();
    showRoundControls(false);
    closeButton.hidden = false;   // × before and after the round (design/games.md, „Spiele: Auswahl und Rahmen“)
    showScreen(part("cancel"), part("buttons"));
    showResult(profile, screen.querySelector('[data-ref="mascot"]'), 0, 1, t);
  }

  function open() {
    return ready.then(() => {
      if (entry) return;
      entry = showFrame(dialog, {
        id: game.id,
        escape: () => (playing ? cancel() : entry.close()),
        onClose,
      });
      showStart();
    });
  }

  // runs when the overlay is gone (×, „Aufhören“, Escape, click beside, the engine)
  function onClose() {
    entry = null;
    stopAll();
    showRoundControls(false);
    current = null;
    ctx.afterClose?.();
  }

  function close() {
    entry?.close();
  }

  return { dialog: ready, open, close };
}
