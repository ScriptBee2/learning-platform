// Learning window of quiz and exercise (design/learning-window.md): one window, start screen, sheet, result,
// and on the phone the question back before quitting a running round.
import { cloneTemplate, setAccent, translateDom, make } from "./dom.js";
import { openOverlay, closeButton } from "./dialog.js";
import { PHONE } from "./phone.js";
import { iconSvg } from "./icons.js";
import { pauseTips } from "./mascot.js";

const LEVELS = ["easy", "medium", "hard"];

// panel content of exercises and quiz: the start button. It opens the window the same way as the tab of the
// bottom bar (ctx.openView), so bar and window always match.
export function panelStart(slot, label, key, ctx) {
  const button = make("button", "btn btn--primary btn--block", label);
  button.type = "button";
  button.addEventListener("click", () => ctx.openView(key));
  slot.append(button);
}

// a sheet (div.paper) with band and red line; returns { paper, content }
export function paper(extraClass) {
  const sheet = cloneTemplate("paper").firstElementChild;
  sheet.classList.add(extraClass);
  return { paper: sheet, content: sheet.querySelector(".paper__content") };
}

// kind: "quiz" | "exercise"; texts: keys of the window (title, quit question and text, stay)
export function openLearnWindow({ ctx, kind, icon, accent, texts, onClose }) {
  const { t } = ctx;
  const dialog = cloneTemplate("learn-window").firstElementChild;
  translateDom(dialog, t);
  dialog.classList.add(kind === "quiz" ? "qz" : "exercise");
  dialog.setAttribute("aria-label", t(texts.title));
  setAccent(dialog, accent);
  if (kind === "quiz") dialog.prepend(cloneTemplate("quiz-strip"));

  const name = dialog.querySelector(".learn-title__name");
  name.innerHTML = iconSvg(icon);
  name.append(t(texts.title));
  const head = dialog.querySelector(".learn-window__head");
  const dots = head.querySelector(".learn-dots");
  const quit = head.querySelector(".learn-quit");
  if (kind === "exercise") dots.after(cloneTemplate("exercise-counter"));
  const close = closeButton(t);
  quit.before(close);
  const content = dialog.querySelector(".learn-window__content");

  const win = {
    dialog,
    content,
    dots,
    counter: head.querySelector(".exercise-counter"),
    running: false,
    setAccent: value => setAccent(dialog, value),
    setLevel: text => (dialog.querySelector(".learn-title__level").textContent = text),
    setRunning(running) {
      win.running = running;
      dialog.classList.toggle("is-running", running);
      pauseTips(ctx.tips, running && PHONE.matches);
    },
    // states: "ok" | "no" | "current" | "" per question
    setDots(states) {
      dots.replaceChildren(...states.map(state => make("span", state ? `learn-dot learn-dot--${state}` : "learn-dot")));
    },
    show(...nodes) {
      content.replaceChildren(...nodes);
      content.scrollTop = 0;
    },
    close: () => entry.close(),
  };

  // on the phone, quitting a running round asks first; on the PC × and Escape just close
  const leave = () => (win.running && PHONE.matches ? confirmQuit(ctx, dialog, texts, () => entry.close()) : entry.close());
  const entry = openOverlay(dialog, {
    view: "phone",
    escape: leave,
    onClose() {
      win.setRunning(false);
      onClose?.();
    },
  });
  close.addEventListener("click", entry.close);
  quit.addEventListener("click", leave);
  win.entry = entry;
  return win;
}

// question back (phone only): lies over the whole screen, directly in body, coloured like the window
function confirmQuit(ctx, windowEl, texts, quit) {
  const { t } = ctx;
  const layer = cloneTemplate("learn-confirm").firstElementChild;
  translateDom(layer, t);
  const style = getComputedStyle(windowEl);
  for (const name of ["--accent", "--accent-text"]) layer.style.setProperty(name, style.getPropertyValue(name));
  layer.querySelector(".learn-confirm__question").textContent = t(texts.quitQuestion);
  layer.querySelector(".learn-confirm__text").textContent = t(texts.quitText);
  const stay = layer.querySelector(".learn-confirm__stay");
  stay.textContent = t(texts.stay);
  const box = layer.querySelector(".learn-confirm__box");
  box.setAttribute("aria-label", t(texts.quitQuestion));
  const done = () => {
    layer.remove();
    document.removeEventListener("keydown", onKey, true);
  };
  const onKey = event => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    event.preventDefault();
    done();
  };
  document.addEventListener("keydown", onKey, true);
  layer.addEventListener("click", event => event.target === layer && done());
  stay.addEventListener("click", done);
  layer.querySelector(".learn-confirm__quit").addEventListener("click", () => {
    done();
    quit();
  });
  document.body.append(layer);
  stay.focus();
}

// start screen: no start button, a click on a level starts the round
// topics: [{ id, label }] or null (quiz); levels: [{ id, name, desc }]; available(topic, level) → boolean
export function startScreen({ ctx, icon, title, topics, levels, available, onStart }) {
  const { t } = ctx;
  const start = cloneTemplate("learn-start").firstElementChild;
  translateDom(start, t);
  const heading = start.querySelector(".start__title");
  heading.innerHTML = iconSvg(icon);
  heading.append(t(title));
  start.querySelector(".start__sub").textContent = ctx.moduleTitle;
  const topicRow = start.querySelector(".start__topics");
  const labels = start.querySelectorAll(".start__label");
  let topic = null;
  const cards = [];
  const refresh = () => {
    for (const { button, level } of cards) button.disabled = !available(topic, level.id);
  };
  if (topics) {
    const chips = [{ id: null, label: t("exercises.all-topics") }, ...topics].map(entry => {
      const chip = make("button", "chip topic-chip", entry.label);
      chip.type = "button";
      chip.setAttribute("aria-pressed", String(entry.id === topic));
      chip.addEventListener("click", () => {
        topic = entry.id;
        for (const other of topicRow.children) other.setAttribute("aria-pressed", String(other === chip));
        refresh();
      });
      return chip;
    });
    topicRow.append(...chips);
  } else {
    topicRow.remove();
    labels.forEach(label => label.remove());
  }
  const levelList = start.querySelector(".start__levels");
  for (const level of levels) {
    const button = cloneTemplate("level-card").firstElementChild;
    [...button.querySelectorAll(".level-card__bars i")].forEach((bar, i) => bar.classList.toggle("on", i <= LEVELS.indexOf(level.id)));
    button.querySelector(".level-card__name").textContent = level.name;
    const desc = button.querySelector(".level-card__desc");
    if (level.desc) desc.textContent = level.desc;
    else desc.remove();
    button.addEventListener("click", () => onStart(topic, level.id));
    cards.push({ button, level });
    levelList.append(button);
  }
  refresh();
  const focus = () => (topicRow.isConnected && topicRow.firstElementChild
    ? topicRow.firstElementChild
    : cards.find(card => !card.button.disabled)?.button)?.focus();
  return { start, focus };
}

export { LEVELS };
