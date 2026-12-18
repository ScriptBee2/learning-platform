// Word catch: words rise, only those of the round's word class are caught.
// Game package: frame in word-catch.html, look in word-catch.css, here only the behaviour.
import { setAccent } from "../../../js/core/dom.js";
import { pick, pickOther } from "../../../js/core/random.js";
import { createNarrator, showResult } from "../../../js/core/mascot.js";
import { createTimers } from "../timers.js";
import { loadPackage, template, textWithGap, GAP, showFrame } from "../package.js";
import { notesNode, resultNode } from "../notes.js";

const ROUND_MS = 30000;      // half a minute per round
const SPAWN_MS = 1100;       // ~54 words/minute
const TARGET_SHARE = 0.42;   // share of target words (~22 target / ~32 distractors)
const MAX_ACTIVE = 8;
const INTRO_MS = 2600;       // how long the word-class reminder shows before the round
const POINTS_HIT = 10;
const POINTS_MISS = 5;
const BUBBLES = 9;

const between = (min, max) => min + Math.random() * (max - min);

export function create(game, data, ctx) {
  const { t, profile } = ctx;
  const kinds = data.kinds;
  const keys = Object.keys(kinds);
  const timers = createTimers();
  let total = 0;          // points of the running round
  let round = null;       // state of the current round
  let narrator = null;    // mascot on the start screen
  let screenToken = 0;    // changes with every screen: a narrator that arrives late is destroyed
  let entry = null;       // overlay entry while the game is open
  let parts = null, dialog, field, screen, timebar, bubbles, targetEl, scoreEl, cancelButton, hudRight, hud, closeButton;
  const words = new Map();   // button → word in the game

  const ready = loadPackage(new URL("./", import.meta.url), "word-catch").then(templates => {
    parts = name => template(templates, name, t);
    dialog = parts("window").firstElementChild;
    const ref = name => dialog.querySelector('[data-ref="' + name + '"]');
    field = ref("field");
    screen = ref("screen");
    timebar = ref("timebar");
    bubbles = ref("bubbles");
    targetEl = ref("target");
    scoreEl = ref("score");
    cancelButton = ref("cancel");
    hudRight = ref("hud-right");
    hud = dialog.querySelector(".game-hud");
    closeButton = ref("close");
    setAccent(dialog, game.accent);   // everything in the colour of the game, none of its own per word class
    targetEl.textContent = game.title;

    const actions = {
      close: () => entry?.close(),
      cancel,
      stop: () => entry?.close(),
      start: () => showIntro(pick(keys)),
      // again: another word class at random (like in word race)
      again: () => showIntro(pickOther(keys, round?.key) ?? round?.key ?? pick(keys)),
      catch: button => catchWord(words.get(button))
    };
    dialog.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (button && Object.hasOwn(actions, button.dataset.action)) actions[button.dataset.action](button);
    });
    return dialog;
  });

  function dropNarrator() {
    if (narrator) { narrator.destroy(); narrator = null; }
  }

  function clearWords() {
    words.forEach((record, button) => button.remove());
    words.clear();
  }

  // Stops everything still running before a new screen comes.
  function reset({ closeVisible, hudVisible }) {
    screenToken++;
    timers.clear();
    dropNarrator();
    clearWords();
    timebar.style.setProperty("--remaining", 0);
    cancelButton.hidden = true;
    hudRight.hidden = !hudVisible;
    hud.classList.toggle("game-hud--goal", hudVisible);   // during the round the title bar shows the goal
    if (!hudVisible) targetEl.textContent = game.title;   // outside a round the title bar shows the name
    closeButton.hidden = !closeVisible;
  }

  function showScreen(...content) {
    screen.hidden = false;
    screen.replaceChildren(...content);
  }

  function buildBubbles() {
    bubbles.replaceChildren(...Array.from({ length: BUBBLES }, () => {
      const bubble = parts("bubble").firstElementChild;
      bubble.style.setProperty("--size", between(14, 46) + "px");
      bubble.style.setProperty("--x", between(4, 96) + "%");
      bubble.style.setProperty("--duration", between(7, 13) + "s");
      bubble.style.setProperty("--delay", (-between(0, 10)) + "s");
      return bubble;
    }));
  }

  // ---- start screen: game title + „Spiel starten" ----
  function showStart() {
    reset({ closeVisible: true, hudVisible: false });
    round = null;
    total = 0;
    scoreEl.textContent = "0";
    const node = parts("start");
    node.querySelector('[data-ref="title"]').textContent = game.title;
    node.querySelector('[data-ref="subtitle"]').textContent = game.subtitle;
    showScreen(node);
    const token = screenToken;
    createNarrator(profile, screen.querySelector('[data-ref="mascot"]')).then(created => {
      if (token === screenToken) narrator = created;
      else created.destroy();
    });
  }

  // ---- short reminder of the word class, then the round ----
  function showIntro(key) {
    reset({ closeVisible: true, hudVisible: false });
    round = null;
    const node = parts("intro");
    node.querySelector('[data-ref="kind"]').textContent = kinds[key].label;
    node.querySelector('[data-ref="hint"]').textContent = kinds[key].hint;
    showScreen(node);
    buildBubbles();
    timers.later(() => startRound(key), INTRO_MS);
  }

  // ---- start a round ----
  function startRound(key) {
    reset({ closeVisible: false, hudVisible: true });
    cancelButton.hidden = false;
    total = 0;
    scoreEl.textContent = "0";
    const target = parts("target");
    textWithGap(target, t("games.catch-all", { kind: GAP }));
    target.querySelector('[data-ref="kind"]').textContent = kinds[key].label;
    targetEl.replaceChildren(target);
    screen.hidden = true;
    buildBubbles();
    round = { key, right: 0, wrong: 0, targetSpawns: 0, active: [], t0: 0, lastSpawn: 0, finished: false };
    timers.frame(loop);
  }

  function spawn() {
    const distractorKind = Math.random() < TARGET_SHARE ? null : pickOther(keys, round.key);
    const kind = distractorKind ?? round.key;
    const hit = kind === round.key;
    const word = pick(kinds[kind].words);
    if (hit) round.targetSpawns++;

    const el = parts("word").firstElementChild;
    el.textContent = word;
    el.style.left = between(12, 88) + "%";
    const record = { el, y: 108, vy: between(0.18, 0.34), hit, word, done: false };
    el.style.top = record.y + "%";
    words.set(el, record);
    field.appendChild(el);
    round.active.push(record);
  }

  function removeWord(record) {
    record.el.remove();
    words.delete(record.el);
  }

  function catchWord(record) {
    if (!record || record.done || !round || round.finished) return;
    record.done = true;
    record.el.disabled = true;
    if (record.hit) {
      total += POINTS_HIT;
      round.right++;
      record.el.classList.add("wc-word--right");
    } else {
      total = Math.max(0, total - POINTS_MISS);
      round.wrong++;
      record.el.classList.add("wc-word--wrong");
    }
    scoreEl.textContent = total;
    timers.later(() => removeWord(record), 400);   // stays green/red for a moment
    const i = round.active.indexOf(record);
    if (i > -1) round.active.splice(i, 1);
  }

  function loop(ts) {
    if (!round || round.finished) return;
    if (!round.t0) { round.t0 = ts; round.lastSpawn = ts - SPAWN_MS; }

    const remaining = ROUND_MS - (ts - round.t0);
    timebar.style.setProperty("--remaining", Math.max(0, remaining / ROUND_MS));
    if (remaining <= 0) { finishRound(); return; }

    if (ts - round.lastSpawn > SPAWN_MS && round.active.length < MAX_ACTIVE) {
      round.lastSpawn = ts;
      spawn();
    }

    for (let i = round.active.length - 1; i >= 0; i--) {
      const record = round.active[i];
      record.y -= record.vy;
      record.el.style.top = record.y + "%";
      if (record.y < -8) {
        removeWord(record);
        round.active.splice(i, 1);
      }
    }
    timers.frame(loop);
  }

  // ---- round over: result with mascot + choice ----
  function finishRound() {
    round.finished = true;
    reset({ closeVisible: true, hudVisible: false });   // result: × again, target and points go

    const points = Math.max(0, round.right * POINTS_HIT - round.wrong * POINTS_MISS);
    const possible = round.targetSpawns * POINTS_HIT;

    // less than half: explain the word class once more; otherwise only a few missed – no list
    const notes = points * 2 < possible ? notesNode(kinds, [round.key], t) : null;

    const head = parts("result");
    head.querySelector('[data-ref="title"]').textContent = t("games.result", { points, total: possible });
    showScreen(resultNode(head, notes, parts("buttons")));
    const mascot = screen.querySelector('[data-ref="mascot"]');
    if (possible > 0) showResult(profile, mascot, points, possible, t);
    else showResult(profile, mascot, 0, 1, t);
  }

  // ---- cancel early: result without points, sad mascot ----
  function cancel() {
    if (!round) { showStart(); return; }
    round.finished = true;
    reset({ closeVisible: true, hudVisible: false });   // result: × again, target and points go
    showScreen(parts("cancelled"), parts("buttons"));
    showResult(profile, screen.querySelector('[data-ref="mascot"]'), 0, 1, t);
  }

  // Escape and a click beside: during a round like „Abbrechen“, otherwise close
  function escape() {
    if (round && !round.finished) cancel();
    else entry?.close();
  }

  // ---- the game's overlay has gone (Aufhören / × / Escape / click beside): stop everything ----
  function onClose() {
    entry = null;
    reset({ closeVisible: true, hudVisible: false });
    if (round) round.finished = true;
    round = null;
    ctx.afterClose?.();
  }

  function open() {
    return ready.then(() => {
      entry = showFrame(dialog, { id: game.id, escape, onClose });
      showStart();
    });
  }

  function close() {
    entry?.close();
  }

  return { dialog: ready, open, close };
}
