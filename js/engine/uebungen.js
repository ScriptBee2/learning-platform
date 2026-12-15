// Engine „uebungen": Aufgaben mit Tipp, Ergebnis und Lösungsweg. Gerüst: html/vorlagen/uebungen.html.
import { closeOnBackdrop, closeOnEscape, setAccent } from "../core/dom.js";
import { shuffle } from "../core/random.js";
import { panel } from "../core/panel.js";
import { startSchirm, bindStart, LEVELS } from "../core/start.js";
import { vorlage } from "../core/vorlagen.js";
import { lernRunde } from "../core/lernrunde.js";

export const PANEL = { key: "uebungen", title: "uebungen.title", icon: "stift", accent: "blue", rank: 2 };
export const VORLAGEN = ["kern", "uebungen"];

const LEVEL_ACCENT = { easy: "blue", medium: "amber", hard: "red" };
const SET_SIZE = 8;

// Lange Rechenketten brechen nur vor „=“ oder „⇒“ um, nie mitten im Term: Teile auf oberster Ebene
// (außerhalb von {…}, \left…\right und \begin…\end)
function glieder(tex) {
  const teile = [];
  let tiefe = 0, start = 0;
  const schnitt = bis => { if (tex.slice(start, bis).trim()) { teile.push(tex.slice(start, bis)); start = bis; } };
  for (let i = 0; i < tex.length; i++) {
    const zeichen = tex[i];
    if (zeichen === "\\") {
      const befehl = /^\\([a-zA-Z]+|.)/.exec(tex.slice(i))[1];
      if (befehl === "left" || befehl === "begin") tiefe++;
      else if (befehl === "right" || befehl === "end") tiefe--;
      else if (befehl === ";" && tiefe === 0 && tex.startsWith("\\;\\Rightarrow", i)) schnitt(i);
      i += befehl.length;
    } else if (zeichen === "{") tiefe++;
    else if (zeichen === "}") tiefe--;
    else if (zeichen === "=" && tiefe === 0) schnitt(i);
  }
  teile.push(tex.slice(start));
  // Steht ein „⇒“ darin, sind das Gleichungen: dann nur vor dem Pfeil trennen, nicht mitten in einer Gleichung
  if (teile.some(teil => teil.startsWith("\\;\\Rightarrow"))) {
    return teile.reduce((neu, teil) => (teil.startsWith("\\;\\Rightarrow") || !neu.length ? neu.push(teil) : (neu[neu.length - 1] += teil), neu), []);
  }
  return teile;
}

// „⇒ …“ (Folgerung beim Umstellen) steht immer in einer eigenen Zeile, „= …“ nur, wenn der Platz nicht reicht
const formelHtml = (tex, math) => glieder(tex).map(teil =>
  '<span class="ueb-glied' + (teil.startsWith("\\;\\Rightarrow") ? " ueb-glied--folge" : "") + '">' + math.big(teil) + "</span>").join(" ");

// Ein Schritt des Lösungswegs (auch vom Formel-Test genutzt): oben der Satz, was jetzt passiert, dann die Regel,
// dann die Rechnung. Ab Schritt 2 steht darin zuerst grau die Zeile des vorigen Schritts, direkt darunter die neue.
export function schritt(step, math, vorher) {
  const node = vorlage("uebungen-schritt");
  const [text, regel, rechnung] = node.children;
  const [alt, formel] = rechnung.children;
  if (step.text) text.innerHTML = math.html(step.text); else text.remove();
  if (step.rule) regel.innerHTML = math.big(step.rule); else regel.remove();
  // Grau nur, wenn der neue Schritt nicht ohnehin mit derselben Gleichung beginnt (Umstellen: „Gleichung | … ⇒ …“)
  const ohneLeer = tex => tex.replace(/\s+/g, "");
  if (vorher && step.tex && !ohneLeer(step.tex).startsWith(ohneLeer(vorher))) alt.innerHTML = formelHtml(vorher, math); else alt.remove();
  if (step.tex) formel.innerHTML = formelHtml(step.tex, math); else rechnung.remove();
  return node;
}

// Wo die Rechnung des vorigen Schritts aufgehört hat (grau über dem neuen Schritt): bei Gleichungen die letzte
// Gleichung nach „⇒“, bei Rechenketten mit mehreren „=“ nur das letzte Glied, sonst die ganze Formel
export function vorigeFormel(solution, i) {
  const tex = solution.slice(0, i).reverse().find(step => step.tex)?.tex;
  if (!tex) return tex;
  const teile = glieder(tex);
  const letzte = teile[teile.length - 1];
  if (letzte.startsWith("\\;\\Rightarrow")) return letzte.replace(/^\\;\\Rightarrow\\;\s*/, "");
  if (teile.length >= 3) return letzte.replace(/^=\s*/, "");
  return tex;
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
  const stepPrevBtn = $("uebStepPrev"), stepNextBtn = $("uebStepNext");
  const resultEl = $("uebResult"), scoreEl = $("uebScore"), punkte = overlay.querySelector(".ueb-punkte");

  let taskSet = [], taskIndex = 0, stepIndex = 0;
  let currentLevel = LEVELS[0], currentTopic = "";
  let narrator = null, task = null;

  const intro = $("uebIntro");
  const runde = lernRunde(overlay, t, {
    name: t("uebungen.title"), icon: PANEL.icon,
    frage: t("uebungen.frageBeenden"), text: t("uebungen.textBeenden"), bleiben: t("uebungen.bleiben"),
    mittendrin: () => taskIndex > 0 && resultEl.hidden,
    beenden: () => showIntro()
  });

  // Fortschritt als Punkte (nur auf dem Handy zu sehen): erledigt, aktuell, offen
  function renderPunkte() {
    const fertig = !resultEl.hidden;
    punkte.replaceChildren(...taskSet.map((_, i) => {
      const punkt = document.createElement("span");
      punkt.className = "lern-punkt" + (i < taskIndex || fertig ? " lern-punkt--ok" : i === taskIndex ? " lern-punkt--jetzt" : "");
      return punkt;
    }));
  }
  const sectionById = id => sections.find(section => section.id === id);
  const poolFor = (topic, level) => data.tasks.filter(candidate => (!topic || candidate.topic === topic) && candidate.level === level);

  // Startfenster: Thema und Stufe wählen, Klick auf eine Stufe startet
  function showIntro() {
    removeNarrator();
    setAccent(box, PANEL.accent);
    box.classList.remove("is-loesung");
    runde.laeuft(false);
    punkte.replaceChildren();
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
    runde.stufe((topic ? topic.title + " · " : "") + t("uebungen.level." + currentLevel));
    runde.laeuft(true);

    resultEl.hidden = true;
    stage.hidden = false;
    solutionStage.hidden = true;
    renderTask();
  }

  function renderTask() {
    task = taskSet[taskIndex];
    counter.textContent = t("uebungen.counter", { n: taskIndex + 1, total: taskSet.length });
    renderPunkte();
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

    stepContent.replaceChildren(...task.solution.map((step, i) => schritt(step, math, vorigeFormel(task.solution, i))));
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
    // Im ersten Schritt führt ← zurück zur Aufgabe (eigener Knopf dafür ist nicht nötig)
    stepPrevBtn.title = stepIndex === 0 ? t("uebungen.backToTask") : "";

    const isLast = stepIndex === stepCount - 1;
    stepNextBtn.textContent = isLast ? t("common.done") : "→";
    stepNextBtn.classList.toggle("is-done", isLast);

    if (narrator) narrator.talk();
  }

  function openSolution() {
    box.classList.add("is-loesung");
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
    box.classList.remove("is-loesung");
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
      renderTask();
      return;
    }
    stage.hidden = true;
    solutionStage.hidden = true;
    box.classList.remove("is-loesung");
    resultEl.hidden = false;
    renderPunkte();
    scoreEl.textContent = t("uebungen.allDone", { total: taskSet.length });
    mascot.showResult($("uebMascotResult"), taskSet.length, taskSet.length);
  }

  function close() {
    removeNarrator();
    overlay.hidden = true;
  }

  solutionBtn.addEventListener("click", openSolution);
  stepPrevBtn.addEventListener("click", () => {
    if (stepIndex > 0) showStep(stepIndex - 1);
    else closeSolution();
  });
  stepNextBtn.addEventListener("click", () => {
    if (stepIndex < task.solution.length - 1) showStep(stepIndex + 1);
    else closeSolution();
  });
  tippBtn.addEventListener("click", () => toggle(tippBtn, tippBody));
  resultBtn.addEventListener("click", revealResult);
  nextBtn.addEventListener("click", next);
  $("uebAgain").addEventListener("click", showIntro);
  $("uebEnde").addEventListener("click", showIntro);
  $("uebFinish").addEventListener("click", () => close());
  $("uebClose").addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, () => {
    if (!solutionStage.hidden) closeSolution();
    else close();
  });
  return { close };
}
