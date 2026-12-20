// Main part „mock test“ of a topic page (design/mock-test.md): a real test on one sheet. First blurred with the
// choice „timed“ or „practice“; timed runs a clock and shows results only when done; practice shows tips and results
// at once. Result first, then the worked solution of the exercises (openSolution). The tests: list in the sidebar
// (PC) and a picker over the sheet (phone). Nothing is stored: a reload starts with the choice again.
import { cloneTemplate, translateDom, loadTemplates } from "../core/dom.js";
import { url } from "../core/paths.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { iconSvg } from "../core/icons.js";
import { openWorkedSolution } from "./explainer.js";

export const MAIN = {
  tab: { label: "mock-test.tab", icon: "pencil" },
  frame: "scroll",
};

const SECOND = 1000;
const clock = ms => {
  const total = Math.max(0, Math.round(ms / SECOND));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};
const pointsOf = test => test.tasks.reduce((sum, task) => sum + task.points, 0);

// one test as a card: title, below points and time (or the line given)
function card(test, desc, t) {
  const button = cloneTemplate("mock-test-card").firstElementChild;
  button.querySelector(".level-card__name").textContent = test.title;
  button.querySelector(".level-card__desc").textContent = desc ?? t("mock-test.points", { points: pointsOf(test) })
    + " · " + t("mock-test.minutes", { minutes: test.minutes });
  return button;
}

export async function mount(container, raw, ctx) {
  const { t } = ctx;
  await loadTemplates(url("html/templates/exercises.html"));
  const tests = resolveTexts(raw, t).tests ?? [];
  if (!tests.length) throw new Error("mock test without tests");

  const root = cloneTemplate("mock-test").firstElementChild;
  translateDom(root, t);
  container.append(root);
  const sheet = root.querySelector(".mock-test__sheet");
  const content = sheet.querySelector(".paper__content");
  const head = root.querySelector(".mock-test__head");
  const clockEl = head.querySelector(".mock-test__clock");
  const [infoTop, infoBottom] = head.querySelectorAll(".mock-test__info");
  const stop = head.querySelector(".mock-test__stop");
  const start = root.querySelector(".mock-test__start");

  let current = 0;
  let timer = null;
  let began = 0;
  const stopTimer = () => {
    clearInterval(timer);
    timer = null;
  };

  // the state decides what the head shows and which buttons the parts have (design/mock-test.md, Ablauf)
  const setState = (state, { used = 0, over = false } = {}) => {
    const test = tests[current];
    const points = pointsOf(test);
    root.dataset.state = state;
    sheet.inert = state === "waiting";
    stop.hidden = state !== "timed";
    clockEl.classList.toggle("is-over", over);
    infoBottom.textContent = "";
    if (state === "waiting") {
      clockEl.textContent = "";
      infoTop.textContent = t("mock-test.points", { points });
      infoBottom.textContent = t("mock-test.minutes", { minutes: test.minutes });
    } else if (state === "timed") {
      infoTop.textContent = t("mock-test.time-of", { minutes: test.minutes, points });
    } else if (state === "done") {
      clockEl.textContent = over ? t("mock-test.time-up") : t("mock-test.done");
      infoTop.textContent = t("mock-test.done-after", { used: clock(used), minutes: test.minutes });
    } else {
      clockEl.textContent = t("mock-test.mode.practice");
      infoTop.textContent = t("mock-test.practice-meta", { points });
    }
    for (const tip of root.querySelectorAll(".mock-test__tip-button")) tip.hidden = state !== "practice" || !tip.dataset.tip;
  };

  const finish = over => {
    const used = Math.min(Date.now() - began, tests[current].minutes * 60 * SECOND);
    stopTimer();
    setState("done", { used, over });
    root.querySelector(".mock-test__result-button")?.focus();
  };
  const tick = () => {
    const left = tests[current].minutes * 60 * SECOND - (Date.now() - began);
    if (left <= 0) return finish(true);
    clockEl.textContent = clock(left);
  };

  const part = (item, number) => {
    const box = cloneTemplate("mock-test-part").firstElementChild;
    translateDom(box, t);
    box.querySelector(".mock-test__label").textContent = `${item.label})`;
    setMath(box.querySelector(".mock-test__question"), MathTex.big(item.question), t);
    const tipButton = box.querySelector(".mock-test__tip-button");
    const tip = box.querySelector(".mock-test__tip");
    tipButton.textContent = `💡 ${t("exercises.hint")}`;
    if (item.note) {
      tipButton.dataset.tip = "1";
      setMath(tip, MathTex.html(item.note), t);
    }
    tipButton.addEventListener("click", () => {
      tip.hidden = !tip.hidden;
      tipButton.setAttribute("aria-expanded", String(!tip.hidden));
    });
    const resultButton = box.querySelector(".mock-test__result-button");
    const result = box.querySelector(".mock-test__result");
    const solution = box.querySelector(".mock-test__solution");
    setMath(result.querySelector(".mock-test__result-formula"), MathTex.big(item.result), t);
    solution.textContent = `${t("exercises.show-solution")} →`;
    resultButton.addEventListener("click", () => {
      result.hidden = false;
      solution.hidden = false;
      resultButton.hidden = true;
      solution.focus();
    });
    solution.addEventListener("click", async () => {
      solution.disabled = true;
      try {
        await openWorkedSolution(item.solution, ctx, {
          title: `${t("mock-test.task", { n: number })} ${item.label})`,
          subtitle: t("mock-test.solution-title"),
        });
      } catch (error) {
        console.warn(error);
      } finally {
        solution.disabled = false;
      }
    });
    return box;
  };

  const show = index => {
    stopTimer();
    current = index;
    const test = tests[index];
    root.querySelector(".mock-test__title").textContent = test.title;
    root.querySelector(".mock-test__start-title").textContent = test.title;
    root.querySelector(".mock-test__start-summary").textContent = t("mock-test.summary", {
      tasks: test.tasks.length, points: pointsOf(test), minutes: test.minutes,
    });
    const lead = root.querySelector(".mock-test__lead");
    lead.textContent = test.lead ?? "";
    lead.hidden = !test.lead;
    for (const old of content.querySelectorAll(".mock-test__task")) old.remove();
    test.tasks.forEach((task, n) => {
      const section = cloneTemplate("mock-test-task").firstElementChild;
      section.querySelector(".mock-test__number").textContent = t("mock-test.task", { n: n + 1 });
      section.querySelector(".mock-test__points").textContent = t("mock-test.points", { points: task.points });
      section.querySelector(".mock-test__prompt").textContent = task.prompt;
      section.querySelector(".mock-test__parts").append(...task.parts.map(item => part(item, n + 1)));
      content.append(section);
    });
    setState("waiting");
    for (const list of lists) {
      list.querySelectorAll(".level-card").forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    }
    if (pickerButton) {
      pickerButton.querySelector(".level-card__name").textContent = test.title;
      pickerButton.querySelector(".level-card__desc").textContent = `${t("mock-test.of", { n: index + 1, total: tests.length })} · `
        + t("mock-test.points", { points: pointsOf(test) }) + " · " + t("mock-test.minutes", { minutes: test.minutes });
    }
  };

  start.querySelector('[data-mode="timed"]').addEventListener("click", () => {
    began = Date.now();
    setState("timed");
    tick();
    timer = setInterval(tick, SECOND);
    stop.focus();
  });
  start.querySelector('[data-mode="practice"]').addEventListener("click", () => {
    setState("practice");
    root.querySelector(".mock-test__actions button:not([hidden])")?.focus();
  });
  stop.addEventListener("click", () => finish(false));

  // the tests: a list in the sidebar (PC) and the picker over the sheet (phone), also for a single test
  const lists = [];
  let pickerButton = null;
  let panel = null;
  {
    panel = cloneTemplate("panel").firstElementChild;
    panel.dataset.block = "mock-test";
    const title = panel.querySelector(".panel__title");
    title.innerHTML = iconSvg("pencil");
    title.append(t("mock-test.tests"));
    const list = document.createElement("div");
    list.className = "mock-test__list";
    list.append(...tests.map((test, i) => {
      const button = card(test, null, t);
      button.addEventListener("click", () => show(i));
      return button;
    }));
    panel.append(list);
    lists.push(list);

    const picker = root.querySelector(".mock-test__picker");
    picker.hidden = false;
    pickerButton = picker.querySelector(".mock-test__picker-button");
    pickerButton.setAttribute("aria-label", t("mock-test.choose"));
    const arrow = picker.querySelector(".mock-test__picker-arrow");
    const pickerList = picker.querySelector(".mock-test__picker-list");
    const setOpen = open => {
      pickerList.hidden = !open;
      pickerButton.setAttribute("aria-expanded", String(open));
      arrow.textContent = open ? "▴" : "▾";
    };
    pickerList.append(...tests.map((test, i) => {
      const button = card(test, null, t);
      button.addEventListener("click", () => {
        setOpen(false);
        show(i);
        pickerButton.focus();
      });
      return button;
    }));
    lists.push(pickerList);
    pickerButton.addEventListener("click", () => setOpen(pickerList.hidden));
    picker.addEventListener("keydown", event => {
      if (event.key !== "Escape" || pickerList.hidden) return;
      event.stopPropagation();
      setOpen(false);
      pickerButton.focus();
    });
    picker.addEventListener("focusout", event => {
      if (!picker.contains(event.relatedTarget)) setOpen(false);
    });
    setOpen(false);
  }

  show(0);
  return { panel };
}
