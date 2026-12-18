// Conveyor: things ride past on a conveyor belt and are dragged into the right bin.
// Each round one topic (e.g. conductor / insulator). Wrong or missed: the right bin lights up,
// a note in the hall explains briefly. The belt gets faster with every item.
// Data in the game file under `conveyor: [{ name, keyFact, examples, bins: [{ name, color, things: [{ name, icon, why? }] }] }]`.
// Game package: skeleton in conveyor.html, look in conveyor.css, here only the behaviour.
import { setAccent } from "../../../js/core/dom.js";
import { createNarrator, showResult } from "../../../js/core/mascot.js";
import { shuffle } from "../../../js/core/random.js";
import { createTimers } from "../timers.js";
import { loadPackage, template, restartAnimation, showFrame } from "../package.js";
import { notesNode, resultNode } from "../notes.js";

const ROUND = 10;            // items per round
// Speed and spacing in belt lengths: on a narrow belt (phone) the ride takes as long as on the PC.
// Reference: the belt on the PC is 630 px long (there 48 px/s, 5 px/s faster per item, 200 px spacing).
const START_SPEED = 48 / 630;  // belt lengths per second
const SPEED_STEP = 5 / 630;    // faster per item
const SPACING = 200 / 630;     // next item only when the last one has travelled this far …
const SPACING_GAP = 16;        // … but at least one item width plus this gap (px)
const BELT_PATTERN = 22;     // width of one belt stripe in px (for the belt speed)
const NOTE_MS = 3000;        // how long the hint stays, longer with its own explanation
const NOTE_WHY_MS = 5000;

export function create(game, data, ctx) {
  const { t, profile } = ctx;
  const topics = data.conveyor;
  const timers = createTimers();
  let topic = 0, round = null, narrator = null, noteTimer = null, screenToken = 0, entry = null;
  let parts = null, dialog, hall, belt, chute, bins, note, screen, scoreEl, hudRight, closeButton;

  const ready = loadPackage(new URL("./", import.meta.url), "conveyor").then(templates => {
    parts = name => template(templates, name, t);
    dialog = parts("window").firstElementChild;
    const $ = id => dialog.querySelector("#" + id);
    hall = $("conveyorHall");
    belt = $("conveyorBelt");
    chute = $("conveyorChute");
    bins = $("conveyorBins");
    note = $("conveyorNote");
    screen = $("conveyorScreen");
    scoreEl = $("conveyorScore");
    hudRight = $("conveyorHudRight");
    closeButton = $("conveyorClose");
    setAccent(dialog, game.accent);
    $("conveyorTitle").textContent = game.title;

    // All buttons via data-action, one listener for the whole dialog (screens are refilled, listeners stay)
    const actions = { close, cancel, start, again: showStart, stop: close, topic: chooseTopic };
    dialog.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (button) actions[button.dataset.action]?.(button);
    });
    return dialog;
  });

  function stopAll() {
    timers.clear();
    round = null;
    note.hidden = true;
    belt.classList.remove("is-running");
    hall.querySelectorAll(".cv-item, .cv-plus").forEach(node => node.remove());
    if (narrator) { narrator.destroy(); narrator = null; }
  }

  function showScreen(...content) {
    screenToken++;
    closeButton.hidden = false;   // × before and after the round (design/games.md, „Spiele: Auswahl und Rahmen“)
    hall.hidden = true;
    screen.hidden = false;
    screen.replaceChildren(...content);
  }

  const boxesText = index => t("games.sort.boxes", { boxes: topics[index].bins.map(bin => bin.name).join(" · ") });

  function showStart() {
    stopAll();
    hudRight.hidden = true;
    closeButton.hidden = false;
    const startScreen = parts("start");
    startScreen.querySelector('[data-ref="title"]').textContent = game.title;
    startScreen.querySelector("#cvTopics").append(...topics.map((choice, index) => {
      const button = parts("topic").firstElementChild;
      button.textContent = choice.name;
      button.dataset.index = index;
      button.classList.toggle("is-on", index === topic);
      return button;
    }));
    startScreen.querySelector("#cvBoxes").textContent = boxesText(topic);
    showScreen(startScreen);
    const token = screenToken;
    createNarrator(profile, screen.querySelector("#cvStartMascot")).then(created => {
      if (token !== screenToken) created.destroy();
      else narrator = created;
    });
  }

  function chooseTopic(button) {
    topic = Number(button.dataset.index);
    screen.querySelectorAll("#cvTopics button").forEach(other => other.classList.toggle("is-on", other === button));
    screen.querySelector("#cvBoxes").textContent = boxesText(topic);
  }

  function start() {
    stopAll();
    screenToken++;
    const current = topics[topic];
    screen.hidden = true;
    hall.hidden = false;
    hudRight.hidden = false;
    closeButton.hidden = true;
    scoreEl.textContent = "0";
    bins.replaceChildren(...current.bins.map(box => {
      const bin = parts("bin").firstElementChild;
      bin.dataset.bin = box.name;
      bin.style.setProperty("--sign", box.color);
      bin.firstElementChild.textContent = box.name;
      return bin;
    }));
    const list = shuffle(current.bins.flatMap(box => box.things.map(thing => ({ ...thing, bin: box.name })))).slice(0, ROUND);
    const r = round = { items: list, onBelt: [], dropped: 0, done: 0, points: 0, mistakes: [], speed: START_SPEED, itemWidth: 0, nextAt: 0.4, time: 0 };
    belt.classList.add("is-running");
    chute.classList.remove("is-empty");
    let last = performance.now();
    const step = now => {
      if (round !== r) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      r.time += dt;
      // sizes from the layout (CSS sets belt and items), read first, then write
      const beltLength = belt.offsetWidth, beltEnd = belt.offsetLeft + beltLength;
      const speed = r.speed * beltLength;   // px per second
      belt.style.setProperty("--belt-s", (BELT_PATTERN / speed) + "s");
      const spacing = Math.max(SPACING * beltLength, r.itemWidth + SPACING_GAP);
      const room = r.onBelt.every(item => item.gone || item.x > spacing);
      if (r.dropped < r.items.length && r.time >= r.nextAt && room) dropItem(r);
      for (const item of r.onBelt) {
        if (item.gone || item.dragging) continue;
        item.x += speed * dt;
        item.node.style.left = item.x + "px";
        // falls off as soon as two thirds of it stick out over the end of the belt
        if (item.x + r.itemWidth / 3 > beltEnd) sortItem(item, null);
      }
      if (r.dropped >= r.items.length) chute.classList.add("is-empty");
      if (r.done >= r.items.length) { timers.later(() => round === r && showEvaluation(r), 700); return; }
      timers.frame(step);
    };
    timers.frame(step);
  }

  function dropItem(r) {
    const thing = r.items[r.dropped++];
    const node = parts("item").firstElementChild;
    node.querySelector(".cv-item__icon").textContent = thing.icon;
    node.querySelector(".cv-item__name").textContent = thing.name;
    hall.appendChild(node);
    r.itemWidth ||= node.offsetWidth;   // all items are equally wide (CSS), measure once per round
    const item = { ...thing, node, x: 6, gone: false, dragging: false };
    node.style.left = item.x + "px";
    makeDraggable(item, r);
    r.onBelt.push(item);
    r.nextAt = r.time + Math.max(1.6, 3 - r.dropped * 0.13);
    r.speed = START_SPEED + r.dropped * SPEED_STEP;
  }

  const binAt = (x, y) => [...bins.children].find(bin => {
    const rect = bin.getBoundingClientRect();
    return x > rect.left - 12 && x < rect.right + 12 && y > rect.top - 40 && y < rect.bottom + 10;
  });

  function makeDraggable(item, r) {
    item.node.addEventListener("pointerdown", event => {
      if (item.gone || round !== r) return;
      event.preventDefault();
      item.dragging = true;
      item.node.classList.add("is-dragging");
      try { item.node.setPointerCapture(event.pointerId); } catch { /* synthetic events have no real pointer */ }
      const hallRect = hall.getBoundingClientRect(), rect = item.node.getBoundingClientRect();
      const dx = event.clientX - rect.left, dy = event.clientY - rect.top;
      const move = ev => {
        item.node.style.left = (ev.clientX - hallRect.left - dx) + "px";
        item.node.style.top = (ev.clientY - hallRect.top - dy) + "px";
        const target = binAt(ev.clientX, ev.clientY);
        [...bins.children].forEach(bin => bin.classList.toggle("is-hover", bin === target));
      };
      const release = ev => {
        item.node.removeEventListener("pointermove", move);
        item.node.removeEventListener("pointerup", release);
        [...bins.children].forEach(bin => bin.classList.remove("is-hover"));
        item.dragging = false;
        item.node.classList.remove("is-dragging");
        const target = binAt(ev.clientX, ev.clientY);
        if (target && round === r) { sortItem(item, target); return; }
        // back onto the belt, not behind its old place
        item.x = Math.max(item.x, parseFloat(item.node.style.left) || item.x);
        item.node.style.top = "";
        item.node.style.left = item.x + "px";
      };
      item.node.addEventListener("pointermove", move);
      item.node.addEventListener("pointerup", release);
    });
  }

  function flash(bin, className, ms) {
    restartAnimation(bin, className);
    timers.later(() => bin.classList.remove(className), ms);
  }

  function sortItem(item, bin) {
    const r = round;
    if (!r || item.gone) return;
    item.gone = true;
    r.done++;
    const right = [...bins.children].find(box => box.dataset.bin === item.bin);
    if (bin === right) {
      r.points++;
      scoreEl.textContent = r.points;
      restartAnimation(scoreEl, "cv-pop");
      flash(bin, "is-ok", 450);
      const hallRect = hall.getBoundingClientRect(), rect = bin.getBoundingClientRect();
      const middle = rect.left - hallRect.left + rect.width / 2;
      const top = rect.top - hallRect.top;   // item and „+1“ start above the middle of the bin, the CSS sets the offset
      item.node.style.left = middle + "px";
      item.node.style.top = top + "px";
      item.node.classList.add("is-in");
      timers.later(() => item.node.remove(), 350);
      const plus = parts("plus").firstElementChild;
      plus.style.left = middle + "px";
      plus.style.top = top + "px";
      hall.appendChild(plus);
      timers.later(() => plus.remove(), 900);
      return;
    }
    r.mistakes.push(item);
    if (bin) flash(bin, "is-no", 450);
    flash(right, "is-hint", 1400);
    item.node.classList.add("is-falling");
    timers.later(() => item.node.remove(), 750);
    note.querySelector('[data-ref="what"]').textContent = t(bin ? "games.sort.wrong" : "games.sort.missed");
    note.querySelector('[data-ref="why"]').textContent =
      item.why || item.icon + " " + t("games.sort.belongs", { item: item.name, box: item.bin });
    note.hidden = false;
    restartAnimation(note, "is-shown");
    timers.cancel(noteTimer);
    noteTimer = timers.later(() => { note.hidden = true; }, item.why ? NOTE_WHY_MS : NOTE_MS);
  }

  function showEvaluation(r) {
    stopAll();
    hudRight.hidden = true;
    const total = r.items.length;
    // less than half right: explain the topic once more (key fact and examples); otherwise no list
    const current = topics[topic];
    const notes = r.points * 2 < total
      ? notesNode({ topic: { label: current.name, keyFact: current.keyFact, examples: current.examples } }, ["topic"], t)
      : null;
    const head = parts("result");
    head.querySelector('[data-ref="title"]').textContent = r.points === total
      ? t("games.sort.perfect-title")
      : t("games.sort.result-title", { n: r.points, total });
    head.querySelector('[data-ref="topic"]').textContent = t("games.sort.topic-line", { topic: current.name });
    showScreen(resultNode(head, notes, parts("buttons")));
    showResult(profile, screen.querySelector("#cvEndMascot"), r.points, total, t);
  }

  // cancel early: sad mascot, again / stop (like the other games)
  function cancel() {
    stopAll();
    hudRight.hidden = true;
    showScreen(parts("cancelled"), parts("buttons"));
    showResult(profile, screen.querySelector("#cvCancelMascot"), 0, 1, t);
  }

  function open() {
    return ready.then(() => {
      entry = showFrame(dialog, {
        id: game.id,
        escape: () => (round ? cancel() : entry.close()),
        onClose: () => {
          stopAll();
          screenToken++;
          entry = null;
          ctx.afterClose?.();
        }
      });
      showStart();
    });
  }

  function close() {
    entry?.close();
  }

  return { dialog: ready, open, close };
}
