import { appendHtml, closeOnBackdrop, closeOnEscape, setAccent } from "../core/dom.js";
import { shuffle } from "../core/random.js";
import { panelHtml } from "../core/panel.js";
import { startHtml, bindStart, LEVELS } from "../core/start.js";

export const PANEL = { title: "uebungen.title", icon: "stift", accent: "blue", rank: 2 };

const LEVEL_ACCENT = { easy: "blue", medium: "amber", hard: "red" };
const SET_SIZE = 8;

function panelBody(t) {
  return '<button type="button" class="btn btn--primary btn--block" id="uebBtn">' + t("uebungen.start") + "</button>";
}

function dialogHtml(t) {
  return '<div class="overlay" id="uebOverlay" hidden>' +
    '<div class="dialog quiz" id="uebBox" role="dialog" aria-modal="true" aria-labelledby="uebLead">' +
      '<button type="button" class="close" id="uebClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div id="uebIntro"></div>' +
      '<div class="quiz__bar" id="uebBar"><p class="quiz__counter" id="uebCounter"></p></div>' +
      '<div id="uebStage" class="paper">' +
        '<p class="quiz__lead" id="uebLead"></p>' +
        '<p class="eyebrow ueb-type" id="uebType" hidden></p>' +
        '<p class="quiz__prompt" id="uebPrompt" tabindex="-1"></p>' +
        '<p class="ueb-tipp__body" id="uebTippBody" hidden></p>' +
        '<div class="ueb-tipp__body ueb-tipp__body--result" id="uebResultBody" hidden></div>' +
        // Unten auf dem Blatt: ein Hauptknopf (erst Ergebnis, dann Lösungsweg), darunter Tipp links und Weiter rechts
        '<div class="ueb-actions">' +
          '<button type="button" class="btn btn--primary btn--block ueb-main" id="uebResultBtn">' + t("uebungen.showResult") + "</button>" +
          '<button type="button" class="btn btn--primary btn--block ueb-main" id="uebSolutionBtn">' + t("uebungen.showSolution") + "</button>" +
          '<div class="ueb-actions__row">' +
            '<button type="button" class="ueb-link ueb-link--tip" id="uebTippBtn" aria-expanded="false">&#128161; ' + t("uebungen.hint") + "</button>" +
            '<button type="button" class="ueb-link ueb-link--next" id="uebNext"></button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div id="uebSolutionStage" class="paper" hidden>' +
        '<div class="expl-card">' +
          '<div class="expl-card__head">' +
            '<div class="expl-narrator" id="uebNarrator"></div>' +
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
        '<div id="uebMascotResult"></div>' +
        '<p class="quiz__score" id="uebScore"></p>' +
        '<div class="ueb-result-btns">' +
          '<button type="button" class="btn" id="uebAgain">' + t("common.again") + "</button>" +
          '<button type="button" class="btn btn--primary" id="uebFinish">' + t("common.finish") + "</button>" +
        "</div>" +
      "</div>" +
    "</div>" +
  "</div>";
}

function stepSectionHtml(step, math) {
  let html = "";
  if (step.rule) html += "<div class='ueb-rule-box'>" + math.big(step.rule) + "</div>";
  if (step.text) html += "<div class='ueb-step-explain'>" + math.html(step.text) + "</div>";
  if (step.tex) html += "<div class='ueb-step-formula'>" + math.big(step.tex) + "</div>";
  return "<section>" + html + "</section>";
}

export function mount(slot, data, ctx) {
  const { t, sections, math, mascot } = ctx;
  const panel = appendHtml(slot, panelHtml(t, PANEL, panelBody(t)));
  const overlay = appendHtml(document.body, dialogHtml(t));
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

  const intro = $("uebIntro"), bar = $("uebBar");
  const sectionById = id => sections.find(section => section.id === id);
  const poolFor = (topic, level) => data.tasks.filter(candidate => (!topic || candidate.topic === topic) && candidate.level === level);

  // Startfenster: Thema und Stufe wählen, Klick auf eine Stufe startet
  function showIntro() {
    removeNarrator();
    setAccent(box, PANEL.accent);
    for (const el of [bar, stage, solutionStage, resultEl]) el.hidden = true;
    intro.hidden = false;
    intro.innerHTML = startHtml(t, {
      icon: PANEL.icon, title: t("uebungen.title"), sub: ctx.text(ctx.modul.titel),
      topics: [{ id: "", title: t("uebungen.allTopics") }, ...sections.map(section => ({ id: section.id, title: section.title }))],
      levels: LEVELS.map(id => ({ id, desc: t("uebungen.levelDesc." + id) }))
    });
    bindStart(intro, {
      isEmpty: (topic, level) => poolFor(topic, level).length === 0,
      onStart: (topic, level) => { currentTopic = topic; currentLevel = level; start(); }
    });
  }

  function open() {
    overlay.hidden = false;
    showIntro();
  }
  panel.querySelector("#uebBtn").addEventListener("click", open);

  function start() {
    taskSet = shuffle(poolFor(currentTopic, currentLevel)).slice(0, SET_SIZE);
    intro.hidden = true;
    bar.hidden = false;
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

    stepContent.innerHTML = task.solution.map(step => stepSectionHtml(step, math)).join("");
    stepDots.innerHTML = task.solution.map((_, i) => "<span" + (i === 0 ? " class='on'" : "") + "></span>").join("");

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
