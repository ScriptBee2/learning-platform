// Engine „uebungen": Aufgaben mit Tipp, Ergebnis und Lösungsweg. Gerüst: html/vorlagen/uebungen.html.
import { closeOnBackdrop, closeOnEscape, setAccent } from "../core/dom.js";
import { shuffle } from "../core/random.js";
import { panel } from "../core/panel.js";
import { startSchirm, bindStart, LEVELS } from "../core/start.js";
import { vorlage } from "../core/vorlagen.js";

export const PANEL = { key: "uebungen", title: "uebungen.title", icon: "stift", accent: "blue", rank: 2 };
export const VORLAGEN = ["kern", "uebungen"];

const LEVEL_ACCENT = { easy: "blue", medium: "amber", hard: "red" };
const SET_SIZE = 8;

// Ein Schritt des Lösungswegs; Regel, Erklärung und Formel kommen aus den Daten (KaTeX/HTML)
function schritt(step, math) {
  const node = vorlage("uebungen-schritt");
  const [regel, text, formel] = node.children;
  if (step.rule) regel.innerHTML = math.big(step.rule); else regel.remove();
  if (step.text) text.innerHTML = math.html(step.text); else text.remove();
  if (step.tex) formel.innerHTML = math.big(step.tex); else formel.remove();
  return node;
}

export function mount(slot, data, ctx) {
  const { t, sections, math, mascot } = ctx;
  const openBtn = vorlage("uebungen-panel", t);
  slot.append(panel(t, PANEL, openBtn));
  const overlay = vorlage("uebungen-fenster", t);
  document.body.append(overlay);
  const $ = id => overlay.querySelector("#" + id);

  const box = $("uebBox"), counter = $("uebCounter"), lead = $("uebLead"), typeEl = $("uebType");
  const prompt = $("uebPrompt"), tippBtn = $("uebTippBtn"), tippBody = $("uebTippBody");
  const resultBtn = $("uebResultBtn"), resultBody = $("uebResultBody");
  const solutionBtn = $("uebSolutionBtn"), nextBtn = $("uebNext");
  const stage = $("uebStage"), solutionStage = $("uebSolutionStage"), narratorEl = $("uebNarrator");
  const stepNoEl = $("uebStepNo"), stepTitleEl = $("uebStepTitle"), stepContent = $("uebStepContent");
  const stepPromptEl = $("uebStepPrompt"), stepDots = $("uebStepDots");
  const stepPrevBtn = $("uebStepPrev"), stepNextBtn = $("uebStepNext"), backBtn = $("uebBackBtn");
  const resultEl = $("uebResult"), scoreEl = $("uebScore");

  let taskSet = [], taskIndex = 0, stepIndex = 0;
  let currentLevel = LEVELS[0], currentTopic = "";
  let narrator = null, task = null;

  const intro = $("uebIntro");
  const sectionById = id => sections.find(section => section.id === id);
  const poolFor = (topic, level) => data.tasks.filter(candidate => (!topic || candidate.topic === topic) && candidate.level === level);

  // Startfenster: Thema und Stufe wählen, Klick auf eine Stufe startet
  function showIntro() {
    removeNarrator();
    setAccent(box, PANEL.accent);
    for (const el of [counter, stage, solutionStage, resultEl]) el.hidden = true;
    intro.hidden = false;
    intro.replaceChildren(startSchirm(t, {
      icon: PANEL.icon, title: t("uebungen.title"), sub: ctx.text(ctx.modul.titel),
      topics: [{ id: "", title: t("uebungen.allTopics") }, ...sections.map(section => ({ id: section.id, title: section.title }))],
      levels: LEVELS.map(id => ({ id, desc: t("uebungen.levelDesc." + id) }))
    }));
    bindStart(intro, {
      isEmpty: (topic, level) => poolFor(topic, level).length === 0,
      onStart: (topic, level) => { currentTopic = topic; currentLevel = level; start(); }
    });
  }

  function open() {
    overlay.hidden = false;
    showIntro();
  }
  openBtn.addEventListener("click", open);

  function start() {
    taskSet = shuffle(poolFor(currentTopic, currentLevel)).slice(0, SET_SIZE);
    intro.hidden = true;
    counter.hidden = false;
    taskIndex = 0;

    const topic = currentTopic ? sectionById(currentTopic) : null;
    setAccent(box, topic ? topic.accent : LEVEL_ACCENT[currentLevel]);
    lead.textContent = (topic ? topic.title : t("uebungen.allTopics")) + " · " + t("uebungen.level." + currentLevel);

    resultEl.hidden = true;
    stage.hidden = false;
    solutionStage.hidden = true;
    renderTask();
  }

  function renderTask() {
    task = taskSet[taskIndex];
    counter.textContent = t("uebungen.counter", { n: taskIndex + 1, total: taskSet.length });
    if (!solutionStage.hidden) closeSolution();

    typeEl.hidden = !task.type;
    if (task.type) typeEl.textContent = task.type.toUpperCase();

    prompt.innerHTML = task.qHtml ?? math.big(task.q);
    tippBody.innerHTML = math.html(task.note);
    tippBody.hidden = true;
    tippBtn.setAttribute("aria-expanded", "false");

    resultBody.innerHTML = task.ergebnisHtml ?? (task.ergebnis ? math.big(task.ergebnis) : "");
    resultBody.hidden = true;
    setMainButton(task.ergebnisHtml != null || task.ergebnis != null);

    stepContent.replaceChildren(...task.solution.map(step => schritt(step, math)));
    stepDots.replaceChildren(...task.solution.map((_, i) => {
      const dot = document.createElement("span");
      if (i === 0) dot.className = "on";
      return dot;
    }));

    nextBtn.textContent = taskIndex + 1 < taskSet.length ? t("common.next") : t("common.finish");
    prompt.focus();
  }

  function showStep(i) {
    const stepCount = task.solution.length;
    stepIndex = Math.max(0, Math.min(stepCount - 1, i));
    stepNoEl.textContent = t("common.stepOf", { n: stepIndex + 1, total: stepCount });
    stepTitleEl.textContent = task.solution[stepIndex].title || "";
    Array.from(stepContent.children).forEach((section, k) => section.classList.toggle("on", k === stepIndex));
    Array.from(stepDots.children).forEach((dot, k) => dot.classList.toggle("on", k === stepIndex));
    stepPrevBtn.disabled = stepIndex === 0;

    const isLast = stepIndex === stepCount - 1;
    stepNextBtn.textContent = isLast ? t("common.done") : "→";
    stepNextBtn.classList.toggle("is-done", isLast);

    if (narrator) narrator.talk();
  }

  function openSolution() {
    stage.hidden = true;
    solutionStage.hidden = false;
    stepPromptEl.innerHTML = task.qHtml ?? math.big(task.q);
    if (!narrator) narrator = mascot.createNarrator(narratorEl);
    showStep(0);
    stepPrevBtn.focus();
  }

  function removeNarrator() {
    if (narrator) narrator.destroy();
    narrator = null;
  }

  function closeSolution() {
    solutionStage.hidden = true;
    stage.hidden = false;
    removeNarrator();
    prompt.focus();
  }

  // Hauptknopf: „Ergebnis zeigen“, solange es ein verdecktes Ergebnis gibt, sonst „Lösungsweg zeigen“
  function setMainButton(resultHidden) {
    resultBtn.hidden = !resultHidden;
    solutionBtn.hidden = resultHidden;
  }
  function revealResult() {
    resultBody.hidden = false;
    setMainButton(false);
    solutionBtn.focus();
  }

  function toggle(button, body) {
    const open = body.hidden;
    body.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
  }

  function next() {
    if (taskIndex + 1 < taskSet.length) {
      taskIndex++;
      solutionStage.hidden = true;
      stage.hidden = false;
      renderTask();
      return;
    }
    stage.hidden = true;
    solutionStage.hidden = true;
    resultEl.hidden = false;
    scoreEl.textContent = t("uebungen.allDone", { total: taskSet.length });
    mascot.showResult($("uebMascotResult"), taskSet.length, taskSet.length);
  }

  function close() {
    removeNarrator();
    overlay.hidden = true;
  }

  solutionBtn.addEventListener("click", openSolution);
  backBtn.addEventListener("click", closeSolution);
  stepPrevBtn.addEventListener("click", () => showStep(stepIndex - 1));
  stepNextBtn.addEventListener("click", () => {
    if (stepIndex < task.solution.length - 1) showStep(stepIndex + 1);
    else closeSolution();
  });
  tippBtn.addEventListener("click", () => toggle(tippBtn, tippBody));
  resultBtn.addEventListener("click", revealResult);
  nextBtn.addEventListener("click", next);
  $("uebAgain").addEventListener("click", showIntro);
  $("uebFinish").addEventListener("click", () => close());
  $("uebClose").addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, () => {
    if (!solutionStage.hidden) closeSolution();
    else close();
  });
  return { close };
}
