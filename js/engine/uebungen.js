import * as MathTex from "../core/math.js";
import { appendHtml, escapeHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { shuffle } from "../core/random.js";
import { showResult } from "../core/mascot.js";
import { sectionsOf } from "./regelkarten.js";

const LEVELS = ["easy", "medium", "hard"];
const LEVEL_ACCENT = { easy: "var(--blue)", medium: "var(--amber)", hard: "var(--red)" };
const SET_SIZE = 8;

function panelHtml(sections, accent, t) {
  return '<section class="panel' + (accent ? " accent-" + accent : "") + '">' +
    '<h2 class="panel__title">' + t("uebungen.title") + "</h2>" +
    '<div class="ueb-filter">' +
      '<select class="ueb-filter__select" id="uebTopic">' +
        '<option value="">' + t("uebungen.allTopics") + "</option>" +
        sections.map(section => '<option value="' + section.id + '">' + escapeHtml(section.title) + "</option>").join("") +
      "</select>" +
      '<div class="ueb-level" role="group" aria-label="' + t("uebungen.levelGroup") + '">' +
        LEVELS.map((level, i) =>
          '<button type="button" class="ueb-level__btn' + (i === 0 ? " is-active" : "") + '" data-level="' + level + '">' + t("uebungen.level." + level) + "</button>"
        ).join("") +
      "</div>" +
    "</div>" +
    '<button type="button" class="btn btn--primary btn--block" id="uebBtn">' + t("uebungen.start") + "</button>" +
  "</section>";
}

function dialogHtml(t) {
  return '<div class="overlay" id="uebOverlay" hidden>' +
    '<div class="dialog quiz" id="uebBox" role="dialog" aria-modal="true" aria-labelledby="uebLead">' +
      '<button type="button" class="close" id="uebClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="quiz__bar"><p class="quiz__counter" id="uebCounter"></p></div>' +
      '<div id="uebStage">' +
        '<p class="quiz__lead" id="uebLead"></p>' +
        '<p class="eyebrow ueb-type" id="uebType" hidden></p>' +
        '<p class="quiz__prompt" id="uebPrompt" tabindex="-1"></p>' +
        '<div class="ueb-tipp">' +
          '<div class="ueb-tipp__btns">' +
            '<button type="button" class="btn btn--sm quiz__hint-btn" id="uebTippBtn" aria-expanded="false">&#128161; ' + t("uebungen.hint") + "</button>" +
            '<button type="button" class="btn btn--sm quiz__hint-btn" id="uebResultBtn" aria-expanded="false">&#10003; ' + t("uebungen.result") + "</button>" +
          "</div>" +
          '<p class="ueb-tipp__body" id="uebTippBody" hidden></p>' +
          '<div class="ueb-tipp__body ueb-tipp__body--result" id="uebResultBody" hidden></div>' +
        "</div>" +
        '<div class="ueb-actions">' +
          '<button type="button" class="btn btn--block" id="uebSolutionBtn">' + t("uebungen.showSolution") + "</button>" +
          '<button type="button" class="btn btn--primary btn--block quiz__next" id="uebNext" hidden></button>' +
        "</div>" +
      "</div>" +
      '<div id="uebSolutionStage" hidden>' +
        '<div class="expl-card">' +
          '<div class="expl-card__head">' +
            '<div class="expl-narrator" id="uebHamster"></div>' +
            '<div><span class="eyebrow expl-card__step" id="uebStepNo"></span><h3 class="expl-card__title" id="uebStepTitle"></h3></div>' +
          "</div>" +
          '<div class="ueb-step-prompt" id="uebStepPrompt"></div>' +
          '<div class="expl-steps" id="uebStepContent"></div>' +
          '<div class="expl-nav">' +
            '<button type="button" class="btn" id="uebStepPrev" disabled>&#8592;</button>' +
            '<div class="expl-dots" id="uebStepDots" aria-hidden="true"></div>' +
            '<button type="button" class="btn btn--primary" id="uebStepNext">&#8594;</button>' +
          "</div>" +
        "</div>" +
        '<button type="button" class="btn btn--block ueb-back" id="uebBackBtn">&#8592; ' + t("uebungen.backToTask") + "</button>" +
      "</div>" +
      '<div class="quiz__result" id="uebResult" hidden>' +
        '<div id="uebHamsterContainer"></div>' +
        '<p class="quiz__score" id="uebScore"></p>' +
        '<button type="button" class="btn btn--primary btn--block" id="uebRestart">' + t("common.again") + "</button>" +
      "</div>" +
    "</div>" +
  "</div>";
}

function stepSectionHtml(step) {
  let html = "";
  if (step.rule) html += "<div class='ueb-rule-box'>" + MathTex.big(step.rule) + "</div>";
  if (step.text) html += "<div class='ueb-step-explain'>" + MathTex.html(step.text) + "</div>";
  if (step.tex) html += "<div class='ueb-step-formula'>" + MathTex.big(step.tex) + "</div>";
  return "<section>" + html + "</section>";
}

export function mount(slot, data, ctx) {
  const { t, content } = ctx;
  const sections = sectionsOf(content);
  const panel = appendHtml(slot, panelHtml(sections, ctx.typ.accent, t));
  const overlay = appendHtml(document.body, dialogHtml(t));
  const $ = id => overlay.querySelector("#" + id);

  const box = $("uebBox"), counter = $("uebCounter"), lead = $("uebLead"), typeEl = $("uebType");
  const prompt = $("uebPrompt"), tippBtn = $("uebTippBtn"), tippBody = $("uebTippBody");
  const resultBtn = $("uebResultBtn"), resultBody = $("uebResultBody");
  const solutionBtn = $("uebSolutionBtn"), nextBtn = $("uebNext");
  const stage = $("uebStage"), solutionStage = $("uebSolutionStage"), hamsterEl = $("uebHamster");
  const stepNoEl = $("uebStepNo"), stepTitleEl = $("uebStepTitle"), stepContent = $("uebStepContent");
  const stepPromptEl = $("uebStepPrompt"), stepDots = $("uebStepDots");
  const stepPrevBtn = $("uebStepPrev"), stepNextBtn = $("uebStepNext"), backBtn = $("uebBackBtn");
  const resultEl = $("uebResult"), scoreEl = $("uebScore");

  let taskSet = [], taskIndex = 0, stepIndex = 0;
  let currentLevel = LEVELS[0], currentTopic = "";
  let narrator = null, task = null;

  const levelButtons = panel.querySelectorAll(".ueb-level__btn");
  levelButtons.forEach(button => {
    button.addEventListener("click", () => {
      levelButtons.forEach(other => other.classList.remove("is-active"));
      button.classList.add("is-active");
      currentLevel = button.dataset.level;
    });
  });

  panel.querySelector("#uebBtn").addEventListener("click", () => {
    currentTopic = panel.querySelector("#uebTopic").value;
    start();
  });

  const sectionById = id => sections.find(section => section.id === id);

  function start() {
    const pool = data.tasks.filter(candidate =>
      (!currentTopic || candidate.topic === currentTopic) && candidate.level === currentLevel);
    if (pool.length === 0) {
      alert(t("uebungen.noTasks"));
      return;
    }
    taskSet = shuffle(pool).slice(0, SET_SIZE);
    taskIndex = 0;

    const topic = currentTopic ? sectionById(currentTopic) : null;
    box.style.setProperty("--accent", topic ? "var(--" + topic.accent + ")" : LEVEL_ACCENT[currentLevel]);
    lead.textContent = (topic ? topic.title : t("uebungen.allTopics")) + " · " + t("uebungen.level." + currentLevel);

    resultEl.hidden = true;
    stage.hidden = false;
    solutionStage.hidden = true;
    overlay.hidden = false;
    renderTask();
  }

  function renderTask() {
    task = taskSet[taskIndex];
    counter.textContent = t("uebungen.counter", { n: taskIndex + 1, total: taskSet.length });
    if (!solutionStage.hidden) closeSolution();

    typeEl.hidden = !task.type;
    if (task.type) typeEl.textContent = task.type.toUpperCase();

    prompt.innerHTML = MathTex.big(task.q);
    tippBody.innerHTML = MathTex.html(task.note);
    tippBody.hidden = true;
    tippBtn.setAttribute("aria-expanded", "false");

    resultBody.innerHTML = task.ergebnis ? MathTex.big(task.ergebnis) : "";
    resultBody.hidden = true;
    resultBtn.hidden = !task.ergebnis;
    resultBtn.setAttribute("aria-expanded", "false");

    stepContent.innerHTML = task.solution.map(stepSectionHtml).join("");
    stepDots.innerHTML = task.solution.map((_, i) => "<span" + (i === 0 ? " class='on'" : "") + "></span>").join("");

    nextBtn.hidden = false;
    nextBtn.textContent = taskIndex + 1 < taskSet.length ? t("common.next") : t("common.finish");
    prompt.focus();
  }

  function calmNarrator() {
    if (narrator) narrator.setLoop(["idleCalm", "idleLook"]);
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

    if (narrator) {
      narrator.setLoop("tipTalk");
      setTimeout(calmNarrator, 2600);
    }
  }

  function openSolution() {
    stage.hidden = true;
    solutionStage.hidden = false;
    stepPromptEl.innerHTML = MathTex.big(task.q);
    if (!narrator) {
      narrator = window.Hamster.create(appendHtml(hamsterEl, "<div></div>"), { clip: "tipTalk" });
      setTimeout(calmNarrator, 2400);
    }
    showStep(0);
    stepPrevBtn.focus();
  }

  function removeNarrator() {
    if (narrator) {
      narrator.destroy();
      narrator = null;
    }
    hamsterEl.innerHTML = "";
  }

  function closeSolution() {
    solutionStage.hidden = true;
    stage.hidden = false;
    removeNarrator();
    prompt.focus();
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
    showResult($("uebHamsterContainer"), taskSet.length, taskSet.length, t);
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
  resultBtn.addEventListener("click", () => toggle(resultBtn, resultBody));
  nextBtn.addEventListener("click", next);
  $("uebRestart").addEventListener("click", start);
  $("uebClose").addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, () => {
    if (!solutionStage.hidden) closeSolution();
    else close();
  });
}
