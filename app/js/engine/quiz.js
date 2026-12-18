// Quiz (design/quiz.md): 10 questions per round; the right answer is options[a] (without a: the first).
// No feedback sentence, no explanation; after a right answer it goes on by itself, after a wrong one „Weiter →“.
import { cloneTemplate, translateDom, make } from "../core/dom.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { PHONE } from "../core/phone.js";
import { showResult } from "../core/mascot.js";
import { openLearnWindow, startScreen, paper, LEVELS, panelStart } from "../core/learning-round.js";
import { shuffle } from "../core/random.js";

export const PANEL = { title: "quiz.title", icon: "quiz", accent: "purple", key: "quiz", start: "quiz.start" };

export const ROUND = 10;
// after a right answer it goes on by itself after this time (ms)
const NEXT_DELAY = { phone: 1300, desktop: 900 };
const TEXTS = { title: "quiz.title", quitQuestion: "quiz.quit-question", quitText: "quiz.quit-text", stay: "quiz.stay" };
const MARKS = {
  ok: '<svg class="qz-opt__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg class="qz-opt__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
};

// quiz.json → the questions
function adapt(raw, t) {
  const data = resolveTexts(raw, t);
  const questions = [];
  for (const entry of data.questions ?? []) {
    const options = entry.options ?? [];
    const right = entry.a ?? 0;
    if (!Number.isInteger(right) || right < 0 || right >= options.length) {
      console.warn(`quiz: question left out, answer ${right} is not one of its ${options.length} options:`, entry.question);
      continue;
    }
    questions.push({
      level: entry.level,
      term: entry.term,
      question: entry.question,
      options,
      right,
      fixed: entry.fixed === true,
    });
  }
  return questions;
}

// at most ROUND questions of the level; the same question with the same first answer of the data,
// or the same term, not twice in a round (design/quiz.md, „Richtige Antwort und Reihenfolge“)
function pickRound(questions, level, random = Math.random) {
  const seenQuestions = new Set();
  const seenTerms = new Set();
  const round = [];
  for (const question of shuffle(questions.filter(entry => entry.level === level), random)) {
    const key = `${question.question}\u0000${question.options[0] ?? ""}`;
    if (seenQuestions.has(key) || (question.term && seenTerms.has(question.term))) continue;
    seenQuestions.add(key);
    if (question.term) seenTerms.add(question.term);
    round.push(question);
    if (round.length === ROUND) break;
  }
  return round;
}

// the options: options[right] is the right one (without a: the first); mixed, or in the order of the data with fixed
function shuffleOptions(options, random = Math.random, { right = 0, fixed = false } = {}) {
  const list = options.map((text, i) => ({ text, right: i === right }));
  return fixed ? list : shuffle(list, random);
}

function openQuiz(questions, ctx, view) {
  const { t } = ctx;
  let timer;
  const onClose = () => {
    clearTimeout(timer);
    view?.onClose?.();
  };
  const win = openLearnWindow({ ctx, kind: "quiz", icon: "quiz", accent: PANEL.accent, texts: TEXTS, onClose });

  const showStart = () => {
    win.setRunning(false);
    win.setDots([]);
    const { start, focus } = startScreen({
      ctx,
      icon: "quiz",
      title: "quiz.title",
      topics: null,
      levels: LEVELS.map(id => ({ id, name: t(`exercises.level.${id}`), desc: t(`quiz.level-desc.${id}`) })),
      available: (topic, level) => questions.some(entry => entry.level === level),
      onStart: (topic, level) => run(level),
    });
    win.show(start);
    focus();
  };

  const run = level => {
    const round = pickRound(questions, level);
    const states = round.map((_, i) => (i === 0 ? "current" : ""));
    let score = 0;
    win.setLevel(t(`exercises.level.${level}`));
    win.setRunning(true);

    const ask = index => {
      win.setDots(states);
      const question = round[index];
      const { paper: sheet, content } = paper("qz-stage");
      content.append(cloneTemplate("quiz-stage"));
      if (question.term) setMath(content.querySelector(".qz-term"), MathTex.html(`$${question.term}$`, true), t);
      setMath(content.querySelector(".qz-q"), MathTex.html(question.question, true), t);
      const next = content.querySelector(".qz-next");
      const last = index === round.length - 1;
      next.querySelector(".qz-next__text").textContent = last ? t("quiz.result") : t("common.next");
      next.setAttribute("aria-label", last ? t("quiz.result") : t("common.next"));
      const go = () => (last ? finish() : ask(index + 1));
      next.addEventListener("click", go);

      const list = content.querySelector(".qz-opts");
      const options = shuffleOptions(question.options, Math.random, question);
      const buttons = options.map((option, i) => {
        const button = cloneTemplate("quiz-option").firstElementChild;
        button.querySelector(".qz-opt__letter").textContent = String.fromCharCode(65 + i);
        setMath(button.querySelector(".qz-opt__text"), MathTex.html(option.text, true), t);
        if (option.right) button.dataset.right = "";
        button.addEventListener("click", () => answer(button));
        list.append(button);
        return { button, option };
      });

      const answer = chosen => {
        for (const { button } of buttons) {
          button.disabled = true;
          const state = "right" in button.dataset ? "ok" : button === chosen ? "no" : "dim";
          button.classList.add(`qz-opt--${state}`);
          if (state !== "dim") button.insertAdjacentHTML("beforeend", MARKS[state]);
        }
        const right = "right" in chosen.dataset;   // the right answer is known only by its button
        if (right) score++;
        states[index] = right ? "ok" : "no";
        if (!last) states[index + 1] = "current";
        win.setDots(states);
        if (right) timer = setTimeout(go, PHONE.matches ? NEXT_DELAY.phone : NEXT_DELAY.desktop);
        else {
          next.hidden = false;
          next.focus();
        }
      };
      win.show(sheet);
      buttons[0]?.button.focus();
    };

    const finish = () => {
      const done = cloneTemplate("quiz-done").firstElementChild;
      translateDom(done, t);
      done.querySelector(".qz-done__score").innerHTML = t("quiz.score", { score: `<b>${score}</b>`, total: round.length });
      done.querySelector(".learn-again").addEventListener("click", () => run(level));
      done.querySelector(".learn-finish").addEventListener("click", win.close);
      done.querySelector(".learn-end").addEventListener("click", win.close);
      win.show(done);
      win.running = false;   // the result belongs to the round (title stays), but quitting no longer asks
      showResult(ctx.profile, done.querySelector(".qz-done__mascot"), score, round.length, t).catch(error => console.warn(error));
      done.querySelector(PHONE.matches ? ".learn-end" : ".learn-finish").focus();
    };

    if (round.length) ask(0);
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
      const win = openQuiz(data, ctx, { onClose: done });
      return () => win.close();
    },
  };
}
