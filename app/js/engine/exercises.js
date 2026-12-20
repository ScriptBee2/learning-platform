// Exercise and solution (design/exercise.md). No input field: the child works on paper and compares.
// Colour by level during the round (easy blue, medium amber, hard red); start screen and panel blue.
import { cloneTemplate, translateDom, make } from "../core/dom.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { PHONE } from "../core/phone.js";
import { showResult, createNarrator } from "../core/mascot.js";
import { openLearnWindow, startScreen, paper, LEVELS, panelStart } from "../core/learning-round.js";
import { shuffle } from "../core/random.js";
import { stepPlayer } from "./explainer.js";

export const PANEL = { title: "exercises.title", icon: "pencil", accent: "blue", key: "exercises", start: "exercises.start" };

const ROUND = 8;
const LEVEL_ACCENT = { easy: "blue", medium: "amber", hard: "red" };
const TEXTS = { title: "exercises.title", quitQuestion: "exercises.quit-question", quitText: "exercises.quit-text", stay: "exercises.stay" };

// exercises.json → the tasks
function adapt(raw, t) {
  const data = resolveTexts(raw, t);
  return (data.tasks ?? []).map(task => ({
    topic: task.topic,
    level: task.level,
    type: task.type,
    prompt: task.question ?? "",
    promptHtml: task.questionHtml ?? null,
    tip: task.note,
    result: task.result ?? "",
    resultHtml: task.resultHtml ?? null,
    solution: (task.solution ?? []).map(step => ({ title: step.title, text: step.text, tex: step.tex ?? "" })),
  }));
}

// a line of working: „⇒“ always starts a new row; inside a row it is cut before every „=“ on the top level
function rows(tex) {
  return tex.split(/\\;\s*\\Rightarrow\s*\\;|\\Rightarrow/).map((part, i) => (i === 0 ? part : `\\Rightarrow ${part}`).trim()).filter(Boolean);
}
// the rows of every step of a solution; before: the last row of the step before, if it differs from the first own row
export function solutionRows(solution) {
  let previous = null;
  return solution.map(step => {
    const own = rows(step.tex ?? "");
    const before = previous !== null && own.length && previous !== own[0] ? previous : null;
    if (own.length) previous = own.at(-1);
    return { before, rows: own };
  });
}
export function splitTerms(row) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === "{") depth++;
    if (char === "}") depth--;
    const isEquals = char === "=" && depth === 0 && row[i - 1] !== "\\";
    if (isEquals && current.trim()) {
      parts.push(current.trim());
      current = "";
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

// a fixed break \\ in a row of the solution stage (design/data.md, „Probetest“)
export const BREAK = /\s*\\\\\s*/;
const tall = term => `\\displaystyle ${term}`;
// a row coloured as a whole (\st{red}{a = b} or \textcolor{#…}{a = b}) → each side coloured on its own
// (\st{red}{a} = \st{red}{b}), so its „=“ stands in the column of the others; any other row stays as it is
const WHOLE_COLOUR = /^\\(st|textcolor)\{([^{}]*)\}\{/;
function unwrapColour(row) {
  const text = row.trim();
  const head = text.match(WHOLE_COLOUR);
  if (!head) return row;
  let depth = 1;
  let end = head[0].length;
  for (; end < text.length && depth; end++) {
    if (text[end] === "{") depth++;
    if (text[end] === "}") depth--;
  }
  if (end !== text.length) return row;   // the colour does not hold the whole row
  const terms = splitTerms(text.slice(head[0].length, -1));
  if (terms.length < 2) return row;
  const wrap = term => `\\${head[1]}{${head[2]}}{${term}}`;
  return [wrap(terms[0]), ...terms.slice(1).map(term => `= ${wrap(term.replace(/^=\s*/, ""))}`)].join(" ");
}
// one row of the solution stage (design/player.md, „Lösungsweg-Bühne“): [left, "=", right], cut at its first „=“ on
// the top level, both sides \displaystyle; a fixed break \\ is read as a space
export function solutionLine(row) {
  const [first, ...rest] = splitTerms(unwrapColour(row).split(BREAK).join(" "));
  if (!rest.length) return ["", "", tall(first ?? "")];
  return [tall(first), "=", tall(rest.join(" ").replace(/^=\s*/, ""))];
}
// the task: questionHtml as it is (text tasks, no KaTeX), otherwise the formula of question
// (design/exercise.md, „Text-Aufgaben (Sprachen)“)
const promptMarkup = item => item.promptHtml ?? MathTex.big(item.prompt);

function formulaRow(row, t, before = false) {
  const line = make("div", before ? "exercise-step-formula exercise-step-before" : "exercise-step-formula");
  for (const term of splitTerms(row)) line.append(setMath(make("span", "exercise-term"), MathTex.big(term), t));
  return line;
}

function openExercises(tasks, ctx, view) {
  const { t } = ctx;
  let narrator = null;
  const onClose = () => {
    narrator?.destroy();
    view?.onClose?.();
  };
  const win = openLearnWindow({ ctx, kind: "exercise", icon: "pencil", accent: PANEL.accent, texts: TEXTS, onClose });
  const topics = ctx.chapters
    .filter(chapter => tasks.some(task => task.topic === chapter.id))
    .map(chapter => ({ id: chapter.id, label: chapter.title }));
  const topicLabel = id => topics.find(entry => entry.id === id)?.label ?? t("exercises.all-topics");
  const fits = (topic, level) => task => task.level === level && (topic === null || task.topic === topic);

  const showStart = () => {
    win.setRunning(false);
    win.setAccent(PANEL.accent);
    win.dialog.classList.remove("is-solution");
    win.setDots([]);
    win.counter.hidden = true;
    const { start, focus } = startScreen({
      ctx,
      icon: "pencil",
      title: "exercises.title",
      topics,
      levels: LEVELS.map(id => ({ id, name: t(`exercises.level.${id}`), desc: t(`exercises.level-desc.${id}`) })),
      available: (topic, level) => tasks.some(fits(topic, level)),
      onStart: (topic, level) => run(topic, level),
    });
    win.show(start);
    focus();
  };

  const run = (topic, level) => {
    const round = shuffle(tasks.filter(fits(topic, level))).slice(0, ROUND);
    const lead = `${topicLabel(topic)} · ${t(`exercises.level.${level}`)}`;
    win.setAccent(LEVEL_ACCENT[level]);
    win.setLevel(t(`exercises.level.${level}`));
    win.setRunning(true);
    win.counter.hidden = false;

    const task = (index, { resultOpen = false, tipOpen = false } = {}) => {
      const item = round[index];
      const last = index === round.length - 1;
      narrator?.destroy();
      narrator = null;
      win.dialog.classList.remove("is-solution");
      win.counter.textContent = t("exercises.counter", { n: index + 1, total: round.length });
      win.setDots(round.map((_, i) => (i < index ? "ok" : i === index ? "current" : "")));

      const { paper: sheet, content } = paper("exercise-stage");
      content.append(cloneTemplate("exercise-stage"));
      content.querySelector(".exercise-lead").textContent = lead;
      content.querySelector(".exercise-type").textContent = item.type;
      setMath(content.querySelector(".exercise-prompt"), promptMarkup(item), t);
      const tip = content.querySelector("p.exercise-tip__body");
      setMath(tip, MathTex.html(item.tip ?? ""), t);
      const result = content.querySelector(".exercise-tip__body--result");
      setMath(result, item.resultHtml ?? MathTex.big(item.result), t);
      const main = content.querySelector(".exercise-main");
      const tipButton = content.querySelector(".exercise-link--tip");
      tipButton.textContent = `💡 ${t("exercises.hint")}`;
      if (!item.tip) tipButton.hidden = true;
      const next = content.querySelector(".exercise-link--next");
      next.textContent = last ? t("common.done") : t("common.next");

      const setTip = open => {
        tip.hidden = !open;
        tipButton.setAttribute("aria-expanded", String(open));
      };
      const setResult = open => {
        result.hidden = !open;
        main.textContent = open ? t("exercises.show-solution") : t("exercises.show-result");
      };
      setTip(tipOpen);
      setResult(resultOpen);
      tipButton.addEventListener("click", () => setTip(tip.hidden));
      main.addEventListener("click", () => {
        if (result.hidden) setResult(true);
        else solution(index, !tip.hidden);
      });
      next.addEventListener("click", () => (last ? finish() : task(index + 1)));
      win.show(sheet);
      main.focus();
    };

    // solution: replaces the sheet of the task; on the phone the task stays on top in a first sheet
    const solution = (index, tipOpen) => {
      const item = round[index];
      win.dialog.classList.add("is-solution");
      const first = paper("exercise-stage");
      setMath(first.content.appendChild(make("p", "exercise-prompt")), promptMarkup(item), t);
      if (tipOpen) setMath(first.content.appendChild(make("p", "exercise-tip__body")), MathTex.html(item.tip ?? ""), t);

      const second = paper("exercise-solution");
      second.content.append(cloneTemplate("exercise-solution"));
      const card = second.content;
      setMath(card.querySelector(".exercise-step-prompt"), promptMarkup(item), t);
      const steps = card.querySelector(".expl-steps");
      const dots = card.querySelector(".expl-dots");
      solutionRows(item.solution).forEach(({ before, rows: lines }, i) => {
        const section = make("section");
        setMath(section.appendChild(make("div", "exercise-step-explain")), MathTex.html(item.solution[i].text ?? ""), t);
        const calculation = section.appendChild(make("div", "exercise-calculation"));
        if (before) calculation.append(formulaRow(before, t, true));
        for (const line of lines) calculation.append(formulaRow(line, t));
        steps.append(section);
        dots.append(make("span"));
      });
      const back = card.querySelector(".expl-back");
      const next = card.querySelector(".expl-next");
      back.setAttribute("aria-label", t("exercises.back-to-task"));
      const backToTask = () => task(index, { resultOpen: true, tipOpen });
      win.show(first.paper, second.paper);
      stepPlayer({
        steps, dots, back, next, t,
        label: card.querySelector(".expl-card__step"),
        title: card.querySelector(".expl-card__title"),
        titles: item.solution.map(step => step.title),
        onBack: backToTask,
        onEnd: backToTask,
        onShow(n, last) {
          back.setAttribute("aria-label", n === 0 ? t("exercises.back-to-task") : t("common.back"));
          next.querySelector(".btn__text").textContent = last ? t("common.done") : "→";
          next.setAttribute("aria-label", last ? t("common.done") : t("common.next"));
        },
        talk: () => narrator?.talk(),
      });
      next.focus();
      createNarrator(ctx.profile, card.querySelector(".expl-narrator"))
        .then(figure => {
          if (!card.isConnected) return figure.destroy();
          narrator = figure;
          narrator.talk();
        })
        .catch(error => console.warn(error));
    };

    const finish = () => {
      narrator?.destroy();
      narrator = null;
      win.dialog.classList.remove("is-solution");
      win.setDots(round.map(() => "ok"));
      const done = cloneTemplate("exercise-result").firstElementChild;
      translateDom(done, t);
      done.querySelector(".exercise-score").textContent = t("exercises.all-done", { total: round.length });
      done.querySelector(".learn-again").addEventListener("click", () => run(topic, level));
      done.querySelector(".learn-finish").addEventListener("click", win.close);
      done.querySelector(".learn-end").addEventListener("click", win.close);
      win.show(done);
      win.running = false;   // the result belongs to the round (title stays), but quitting no longer asks
      showResult(ctx.profile, done.querySelector(".exercise-result__figure"), round.length, round.length, t)
        .catch(error => console.warn(error));
      done.querySelector(PHONE.matches ? ".learn-end" : ".learn-finish").focus();
    };

    if (round.length) task(0);
  };

  showStart();
  return win;
}

// builds the panel content (start button) in slot; returns how the page opens the window:
// open(done) shows it, calls done() when it closes by itself, and returns a function that closes it
export function mount(slot, raw, ctx) {
  const data = adapt(raw, ctx.t);
  panelStart(slot, ctx.t(PANEL.start), PANEL.key, ctx);
  return {
    open(done) {
      const win = openExercises(data, ctx, { onClose: done });
      return () => win.close();
    },
  };
}
