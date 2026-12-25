// Explanation player (design/player.md, design/steps.md): stage on the left, text card on the right.
// Steps and titles from data/explain/<id>.json, texts from i18n. Opened by .sbs-button, .sbs-row or data-explain,
// and by an anchor #<id> on the page of its topic.
// The stage drawings are code of each explanation (js/explain/<id>.js), loaded and played by stage.js.
import { cloneTemplate, setAccent, translateDom, make, inlineSvg } from "../core/dom.js";
import { fetchJson } from "../core/paths.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { openOverlay, closeButton, uniqueId } from "../core/dialog.js";
import { createNarrator } from "../core/mascot.js";
import { cropsOf, loadStage } from "./stage.js";
import { isSolutionStep, solutionLines } from "../explain/katex-lines.js";
import { solutionLine, BREAK } from "./exercises.js";

// .sbs-button: one explanation on a card
// the button is locked while the explanation loads (no second dialog from a double click);
// if the explanation does not open, the focus goes back to the button
async function openLocked(button, open, id) {
  button.disabled = true;
  let entry = null;
  try {
    entry = await open(id);
  } finally {
    button.disabled = false;
  }
  if (!entry) button.focus();
}

export function explainButton(id, t, open) {
  const button = cloneTemplate("sbs-button").firstElementChild;
  translateDom(button, t);
  button.dataset.explain = id;
  button.addEventListener("click", () => openLocked(button, open, id));
  return button;
}

// ul.sbs-rows: several explanations on a card
export function explainRows(rows, t, open) {
  const list = make("ul", "sbs-rows");
  for (const row of rows) {
    const li = cloneTemplate("sbs-row").firstElementChild;
    const button = li.querySelector(".sbs-row");
    li.querySelector(".sbs-row__name").textContent = row.label;
    button.dataset.explain = row.id;
    button.addEventListener("click", () => openLocked(button, open, row.id));
    list.append(li);
  }
  return list;
}

// the texts still use the old class names (schritte, schritte--karten); the cards get their number and text parts
function stepHtml(html, t) {
  const holder = make("div");
  setMath(holder, MathTex.html(html), t);
  // ol: cards with numbers (an order, e.g. a calculation); ul: cards without order, an empty small circle instead
  for (const list of holder.querySelectorAll("ol, ul")) {
    const ordered = list.tagName === "OL";
    list.className = "steps steps--cards";
    [...list.children].forEach((li, index) => {
      const text = make("span", "steps__text");
      text.append(...li.childNodes);
      li.append(ordered ? make("span", "steps__num", String(index + 1)) : make("span", "steps__num steps__num--dot"), text);
    });
  }
  for (const hint of holder.querySelectorAll("p.hint")) {
    const text = make("span", "steps__text");
    text.append(...hint.childNodes);
    hint.append(make("span", "steps__num", "!"), text);
  }
  return [...holder.childNodes];
}

const cache = {};
const loadExplanation = id => (cache[id] ??= fetchJson(`data/explain/${id}.json`).catch(error => {
  delete cache[id];
  throw error;
}));

// The step player of the explainer and of the exercise solution (one helper for both): sections and dots,
// „Schritt n von m“, the step title, back and next. steps/dots hold one child per step; titles: one per step.
// onBack: back in the first step (none: back is disabled there); onEnd: next in the last step;
// onShow(n, last): what differs (labels of the buttons); talk: lets the narrator speak at every step change.
export function stepPlayer({ steps, dots, label, title, back, next, titles, t, onBack = null, onEnd, onShow, talk }) {
  let index = 0;
  const count = steps.children.length;   // titles only give the text
  const show = n => {
    index = n;
    [...steps.children].forEach((section, i) => section.classList.toggle("on", i === n));
    [...dots.children].forEach((dot, i) => dot.classList.toggle("on", i === n));
    label.textContent = t("common.step-of", { n: n + 1, total: count });
    title.textContent = titles[n] ?? "";
    back.disabled = n === 0 && !onBack;
    const last = n === count - 1;
    next.classList.toggle("is-done", last);
    onShow?.(n, last);
    talk?.();
  };
  back.addEventListener("click", () => (index > 0 ? show(index - 1) : onBack?.()));
  next.addEventListener("click", () => (index < count - 1 ? show(index + 1) : onEnd()));
  show(0);
  return { show, get index() { return index; } };
}

// options: onBack (opened from a card: „Zurück“ in the first step leads back there), accent,
// beforeOpen (called once the explanation is loaded, right before the dialog opens), onClose
export async function openExplanation(id, ctx, { onBack = null, accent, beforeOpen, onClose } = {}) {
  const { t } = ctx;
  let narrator = null;
  // texts and stage in parallel; the stage needs the labels of the texts and the crops of the scenes
  const raw = loadExplanation(id);
  const texts = raw.then(file => resolveTexts(file, t));
  const [data, stage] = await Promise.all([
    texts,
    texts.then(async resolved => loadStage(id, { t, labels: resolved.labels, narrator: () => narrator }, cropsOf(id, (await raw).scenes))),
  ]);
  if (!data.scenes?.length) throw new Error(`explanation ${id} has no scenes`);
  if (stage.count !== data.scenes.length) {
    throw new Error(`explanation ${id}: ${stage.count} stage scenes for ${data.scenes.length} scene texts`);
  }
  beforeOpen?.();
  return showExplanation(data, stage, ctx, { onBack, accent, onClose, setNarrator: figure => (narrator = figure), getNarrator: () => narrator });
}

// the dialog of an explanation: data { title, subtitle, scenes: [{ title, text }] } (texts resolved), stage from stage.js
function showExplanation(data, stage, ctx, { onBack = null, accent, onClose, setNarrator, getNarrator }) {
  const { t, profile } = ctx;
  const scenes = data.scenes;
  const dialog = cloneTemplate("explainer").firstElementChild;
  translateDom(dialog, t);
  // the accent of the explanation wins (design/player.md); without one, the given or the page's
  setAccent(dialog, stage.accent ?? accent ?? ctx.accent);
  dialog.classList.toggle("expl-dialog--wide", stage.wide);
  const svg = dialog.querySelector(".expl-stage svg");
  const heading = dialog.querySelector("h2.expl-dialog__title");
  heading.id = uniqueId("expl-title");
  heading.textContent = data.title;
  dialog.setAttribute("aria-labelledby", heading.id);
  dialog.querySelector(".expl-dialog__head .muted").textContent = data.subtitle ?? "";
  const close = closeButton(t);
  dialog.querySelector(".expl-dialog__head").append(close);

  const steps = dialog.querySelector(".expl-steps");
  const dots = dialog.querySelector(".expl-dots");
  for (const scene of scenes) {
    const section = make("section");
    section.append(...stepHtml(scene.text ?? "", t));
    steps.append(section);
    dots.append(make("span"));
  }
  const back = dialog.querySelector(".expl-back");
  const next = dialog.querySelector(".expl-next");
  const step = dialog.querySelector(".expl-card__step");
  const title = dialog.querySelector(".expl-card__title");
  back.textContent = `← ${t("common.back")}`;

  const entry = openOverlay(dialog, { focus: close, onClose: () => { stage.stop(); getNarrator()?.destroy(); setNarrator(null); onClose?.(); } });
  close.addEventListener("click", entry.close);
  const player = stepPlayer({
    steps, dots, label: step, title, back, next, t,
    titles: scenes.map(scene => scene.title),
    onBack: onBack && (() => {
      entry.close();
      onBack();
    }),
    onEnd: entry.close,
    onShow: (n, last) => {
      next.textContent = last ? t("common.done") : t("common.next");
      stage.play(svg, n);
    },
    talk: () => getNarrator()?.talk(),
  });
  dialog.querySelector(".expl-replay").addEventListener("click", () => player.show(player.index));
  createNarrator(profile, dialog.querySelector(".expl-narrator"))
    .then(figure => {
      if (entry.closed) return figure.destroy();
      setNarrator(figure);
      figure.talk();
    })
    .catch(error => console.warn(error));
  return entry;
}

// A worked solution (mock-test.json field solution [{ title, top, …, cards }], texts resolved) as an explanation
// (mock test, design/mock-test.md): the stage is the solution stage, HTML instead of the SVG (design/player.md,
// „Lösungsweg-Bühne“); the card shows the cards of the step. title, subtitle: the head of the dialog.
// The pictures of the steps (field image) are loaded before the dialog opens; one that fails is left out
// (inlineSvg reports it).
export async function openWorkedSolution(solution, ctx, { title, subtitle = "" }) {
  // a solution without steps or a step without top or cards is not shown (js-regelwerk 2.4)
  if (!Array.isArray(solution) || !solution.length) throw new Error("worked solution without steps");
  const broken = solution.findIndex(step => !isSolutionStep(step) || !Array.isArray(step.cards) || !step.cards.length);
  if (broken >= 0) throw new Error(`worked solution: step ${broken + 1} is not { title, top, cards }`);
  let narrator = null;
  // no phone version yet: a fixed break \\ in the data is read as a space (design/data.md, „Probetest“)
  const lines = tex => [`\\displaystyle ${String(tex).split(BREAK).join(" ")}`];
  const pictures = await Promise.all(solution.map(async step => {
    if (typeof step.image !== "string") return null;
    const picture = await inlineSvg(step.image);
    if (picture) translateDom(picture, ctx.t);
    return picture;
  }));
  const stage = {
    count: solution.length,
    wide: false,
    play(svg, index) {
      const host = svg.parentElement;
      svg.setAttribute("hidden", "");   // an SVG element has no .hidden property
      host.querySelector(":scope > .expl-lines")?.remove();
      const board = solutionLines(host, solution[index], {
        toLines: row => [solutionLine(row)],
        top: lines,
        picture: pictures[index],
      });
      translateDom(board, ctx.t);   // words in formulas: \htmlData{i18n=<key>}{}
      host.append(board);
      narrator?.cheer();
    },
    stop() {},
  };
  const data = {
    title,
    subtitle,
    scenes: solution.map(step => ({
      title: step.title,
      text: `<ol>${step.cards.map(card => `<li>${card}</li>`).join("")}</ol>`,
    })),
  };
  return showExplanation(data, stage, ctx, { setNarrator: figure => (narrator = figure), getNarrator: () => narrator });
}

// buttons with data-explain anywhere on the page, and the anchor #<id> of an explanation of this topic
export function connectExplanations(root, ids, open) {
  root.addEventListener("click", event => {
    const target = event.target.closest("[data-explain]:not(.sbs-button):not(.sbs-row)");
    if (target) open(target.dataset.explain);
  });
  const fromHash = () => {
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;   // broken hash: ignored
    }
    if (ids.includes(id)) open(id);
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();
}
