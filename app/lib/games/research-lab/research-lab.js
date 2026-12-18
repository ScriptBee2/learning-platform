// Research lab: an experiment is set up, the player predicts what happens, then the experiment runs.
// The mascot explains in its speech bubble why. Every right prediction gives a point.
// Texts in the game file under `experiments`, drawings in ./research-lab-experiments.js.
// Game package: frame in research-lab.html, look in research-lab.css, here only the behaviour.
import * as mascot from "../../../js/core/mascot.js";
import { createSpeaker } from "../speaker.js";
import { setAccent } from "../../../js/core/dom.js";
import { shuffle } from "../../../js/core/random.js";
import { createTimers } from "../timers.js";
import { loadPackage, template, restartAnimation, showFrame } from "../package.js";
import { createLab } from "./research-lab-experiments.js";

const TYPE_MS = 35;     // about this fast the speech bubble types one character (with pauses at punctuation)
const READ_MS = 3500;   // then this much longer for reading

export function create(game, data, ctx) {
  const { t, profile } = ctx;
  const timers = createTimers();
  let order = [], index = 0, points = 0, missed = [], narrator = null, speaker = null, current = null;
  let screenToken = 0, entry = null;
  let part = null, lab, dialog, play, screen, ask, question, answers, scoreEl, hudRight, closeButton, speakerSlot;

  const ready = loadPackage(new URL("./", import.meta.url), "research-lab").then(templates => {
    part = name => template(templates, name, t);
    dialog = part("window").firstElementChild;
    const ref = name => dialog.querySelector('[data-ref="' + name + '"]');
    play = ref("play");
    screen = ref("screen");
    ask = ref("ask");
    question = ref("question");
    answers = ref("answers");
    scoreEl = ref("score");
    hudRight = ref("hud-right");
    closeButton = ref("close");
    speakerSlot = ref("speaker");
    setAccent(dialog, game.accent);
    dialog.querySelector("#researchLabTitle").textContent = game.title;
    lab = createLab(ref("stage"), timers);

    const actions = {
      close: () => entry?.close(),
      cancel,
      start,
      again: start,
      stop: () => entry?.close(),
      answer: button => tap(current, button),
    };
    dialog.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (button && Object.hasOwn(actions, button.dataset.action)) actions[button.dataset.action](button);
    });
    return dialog;
  });

  const playing = () => !play.hidden;

  function stopAll() {
    timers.clear();
    lab.stop();
    screenToken++;
    if (narrator) { narrator.destroy(); narrator = null; }
    if (speaker) { speaker.destroy(); speaker = null; }
  }

  function showScreen(...content) {
    play.hidden = true;
    screen.hidden = false;
    screen.replaceChildren(...content);
  }

  // the mascot on a screen: narrator (start) or result; a figure that comes after the screen changed goes at once
  async function showNarrator(el) {
    const token = screenToken;
    const created = await mascot.createNarrator(profile, el);
    if (token !== screenToken) created.destroy();
    else narrator = created;
  }

  function showStart() {
    stopAll();
    hudRight.hidden = true;
    closeButton.hidden = false;
    const node = part("start");
    node.querySelector('[data-ref="title"]').textContent = game.title;
    node.querySelector('[data-ref="hint"]').textContent = t("games.lab.start-hint", { n: data.experiments.length });
    const slot = node.querySelector('[data-ref="mascot"]');
    showScreen(node);
    showNarrator(slot);
  }

  async function start() {
    stopAll();
    order = shuffle(data.experiments);
    index = 0; points = 0; missed = [];
    scoreEl.textContent = "0";
    screen.hidden = true;
    play.hidden = false;
    hudRight.hidden = false;
    closeButton.hidden = true;
    const token = screenToken;
    next();
    // speaker with bubble (lib/games/speaker.js)
    const created = await createSpeaker(profile, speakerSlot, t).catch(error => console.warn("research lab: no speaker", error));
    if (!created) return;
    if (token !== screenToken) created.destroy();
    else speaker = created;
  }

  function next() {
    if (index >= order.length) { finish(); return; }
    const experiment = current = order[index++];
    speaker?.hide();
    ask.classList.remove("is-right", "is-wrong");
    lab.show(experiment.id, experiment.labels);
    question.innerHTML = experiment.question;     // question from the game file, with <b> for what matters
    // answers[0] is right; shown shuffled (or sorted by text, e.g. A, B, C)
    const list = experiment.answers.map((text, k) => ({ text, right: k === 0 }));
    const row = experiment.sorted ? list.sort((a, b) => a.text.localeCompare(b.text)) : shuffle(list);
    answers.replaceChildren(...row.map(answer => {
      const button = part("answer").firstElementChild;
      button.textContent = answer.text;
      if (answer.right) button.dataset.right = "";
      return button;
    }));
  }

  async function tap(experiment, button) {
    if (button.disabled) return;
    const buttons = [...answers.children];
    buttons.forEach(b => { b.disabled = true; b.classList.toggle("lab-dim", b !== button); });
    await lab.run();
    if (!playing()) return;                       // cancelled in the meantime
    const ok = button.hasAttribute("data-right");
    buttons.forEach(b => b.classList.remove("lab-dim"));
    answers.querySelector("[data-right]").classList.add("game-answer--right");
    if (ok) {
      points++;
      scoreEl.textContent = points;
      restartAnimation(scoreEl, "lab-pop");
    } else {
      button.classList.add("game-answer--wrong");
      missed.push(experiment.name);
    }
    ask.classList.add(ok ? "is-right" : "is-wrong");
    speaker?.say(experiment.why, t(ok ? "games.lab.right" : "games.lab.wrong"));
    // time to read: as long as the mascot types, plus a few seconds; then it goes on by itself
    timers.later(next, experiment.why.length * TYPE_MS + READ_MS);
  }

  function finish() {
    stopAll();
    hudRight.hidden = true;
    closeButton.hidden = false;   // × before and after the round (design/games.md, „Spiele: Auswahl und Rahmen“)
    const perfect = points === order.length;
    const head = part("result");
    const ref = name => head.querySelector('[data-ref="' + name + '"]');
    ref("title").textContent = perfect ? t("games.lab.perfect-title") : t("games.lab.result-title", { n: points, total: order.length });
    ref("line").textContent = t(perfect ? "games.lab.perfect-line" : "games.lab.line");
    if (missed.length) {
      ref("chips").append(...missed.map(name => {
        const chip = part("chip").firstElementChild;
        chip.textContent = name;
        return chip;
      }));
    } else {
      ref("tricky").remove();
      ref("chips").remove();
    }
    const slot = ref("mascot");
    showScreen(head, part("buttons"));
    mascot.showResult(profile, slot, points, order.length, t);
  }

  // cancel early: sad mascot, Again / Stop (like the other games)
  function cancel() {
    stopAll();
    hudRight.hidden = true;
    closeButton.hidden = false;   // × before and after the round (design/games.md, „Spiele: Auswahl und Rahmen“)
    const node = part("cancelled");
    const slot = node.querySelector('[data-ref="mascot"]');
    showScreen(node, part("buttons"));
    mascot.showResult(profile, slot, 0, 1, t);
  }

  function open() {
    return ready.then(() => {
      entry = showFrame(dialog, {
        id: game.id,
        escape: () => (playing() ? cancel() : entry.close()),
        onClose() {
          stopAll();
          entry = null;
          ctx.afterClose?.();
        },
      });
      showStart();
    });
  }

  function close() {
    entry?.close();
  }

  return { dialog: ready, open, close };
}
