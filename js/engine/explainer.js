import { appendHtml } from "../core/dom.js";
import { siteUrl } from "../core/site.js";
import { createTranslator, loadResolved } from "../core/i18n.js";
import { HANDY } from "../core/handy.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const explanations = {};
const PC_BUEHNE = "0 0 600 340";   // Bühne quer; eine Handy-Fassung bringt ihre eigene mit

let ui = null, closeOthers = null, mascot = null;
let returnTo = null;   // Overlay (z. B. Lernkarte), aus dem die Erklärung geöffnet wurde; Zurück auf Schritt 1 führt dorthin
let currentId = null, current = null, sceneIndex = 0, token = 0, narrator = null, accentClass = null;

// definition.handy (optional): { viewBox, scenes: [{ run }] } – eigene Fassung im Hochformat fürs Handy,
// gleich viele Szenen wie scenes (die Texte gelten für beide). Ohne sie zeigt auch das Handy die PC-Bühne.
// definition.ausschnitte (optional): je PC-Szene eine viewBox oder null. Die PC-Bühne ist fast quadratisch
// (460 × 376 px), die Zeichnungen flach (600 × 340); der Ausschnitt zeigt nur den genutzten Teil, alles wird größer.
export function register(id, definition) {
  explanations[id] = definition;
}

function has(id) {
  return id in explanations;
}

function el(tag, attrs, parent) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const key in attrs) node.setAttribute(key, attrs[key]);
  (parent || ui.svg).appendChild(node);
  return node;
}
function txt(text, attrs, parent) {
  const node = el("text", attrs, parent);
  node.textContent = text;
  return node;
}
const easeInOut = t => 0.5 - Math.cos(Math.PI * t) / 2;
const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function tween(ms, step, ease) {
  const myToken = token;
  return new Promise(resolve => {
    const t0 = performance.now();
    (function frame(now) {
      if (myToken !== token) return;
      const progress = Math.min(1, (now - t0) / ms);
      step((ease || easeInOut)(progress));
      if (progress < 1) requestAnimationFrame(frame); else resolve();
    })(t0);
  });
}
const wait = ms => tween(ms, () => {});
const fadeIn = (node, ms) => tween(ms || 400, t => node.setAttribute("opacity", t));
const fadeOut = (node, ms) => tween(ms || 400, t => node.setAttribute("opacity", 1 - t));
function pol(r, deg) {
  const a = deg * Math.PI / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
}
function sparkle(x, y, rad) {
  for (let i = 0; i < 6; i++) {
    const p = pol(rad + 8, i * 60 + 15);
    const star = el("path", { d: "M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z", class: "spark",
      transform: "translate(" + (x + p[0]) + " " + (y + p[1]) + ") scale(0)" });
    tween(900, t => {
      star.setAttribute("transform", "translate(" + (x + p[0]) + " " + (y + p[1]) + ") scale(" + Math.sin(Math.PI * t) + ")");
    });
  }
}
function cheer() { if (narrator) narrator.cheer(); }
function calm() { if (narrator) narrator.calm(); }

function toolbox() {
  const tools = {
    svg: ui.svg, ease: { io: easeInOut, back: easeBack },
    el, txt, tween, wait, fadeIn, fadeOut, pol, sparkle, cheer, calm, t: current.t
  };
  const withPrepared = { ...tools, ...current.prepared };
  return current.werkzeug ? { ...withPrepared, ...current.werkzeug(withPrepared) } : withPrepared;
}

function dialogHtml(t) {
  return '<div class="overlay" id="explOverlay" hidden>' +
    '<div class="dialog expl-dialog" role="dialog" aria-modal="true" aria-labelledby="explTitle">' +
      '<button type="button" class="close" id="explClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<header class="expl-dialog__head"><h2 class="expl-dialog__title" id="explTitle"></h2><span class="muted" id="explSubtitle"></span></header>' +
      '<div class="expl">' +
        '<div class="expl-stage"><svg id="explStage" viewBox="' + PC_BUEHNE + '" role="img" aria-label="' + t("explainer.stage") + '"></svg></div>' +
        '<div class="expl-card">' +
          '<div class="expl-card__head">' +
            '<div class="expl-narrator" id="explNarrator"></div>' +
            '<div><span class="eyebrow expl-card__step" id="explStepNo"></span><h3 class="expl-card__title" id="explStepTitle"></h3></div>' +
          "</div>" +
          '<div class="expl-steps" id="explSteps" aria-live="polite"></div>' +
          '<div class="expl-nav">' +
            '<button type="button" class="btn" id="explPrev">&#8592; ' + t("common.back") + "</button>" +
            '<div class="expl-dots" id="explDots" aria-hidden="true"></div>' +
            '<button type="button" class="btn" id="explAgain" title="' + t("explainer.replay") + '" aria-label="' + t("explainer.replay") + '">&#8635;</button>' +
            '<button type="button" class="btn btn--primary" id="explNext"></button>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>" +
  "</div>";
}


function build() {
  ui.dots.innerHTML = "";
  ui.steps.innerHTML = "";
  for (const scene of current.scenes) {
    ui.dots.appendChild(document.createElement("span"));
    appendHtml(ui.steps, "<section></section>").innerHTML = scene.text;
  }
  ui.title.textContent = current.title;
  ui.subtitle.textContent = current.subtitle || "";
  if (accentClass) ui.dialog.classList.remove(accentClass);
  accentClass = "accent-" + current.accent;
  ui.dialog.classList.add(accentClass);
  ui.dialog.classList.toggle("expl-dialog--breit", Boolean(current.breit));
}

function clearStage() {
  token++;
  while (ui.svg.firstChild) ui.svg.removeChild(ui.svg.firstChild);
}

function show(i) {
  const { t } = ui;
  sceneIndex = Math.max(0, Math.min(current.scenes.length - 1, i));
  clearStage();
  const scene = current.scenes[sceneIndex];
  ui.stepNo.textContent = t("common.stepOf", { n: sceneIndex + 1, total: current.scenes.length });
  ui.stepTitle.textContent = scene.title;
  ui.steps.scrollTop = 0;
  Array.from(ui.steps.children).forEach((section, k) => section.classList.toggle("on", k === sceneIndex));
  Array.from(ui.dots.children).forEach((dot, k) => dot.classList.toggle("on", k === sceneIndex));
  ui.prev.disabled = sceneIndex === 0 && !returnTo;

  // Am Ende immer „Fertig“: keine Kette zur nächsten Erklärung
  const last = sceneIndex === current.scenes.length - 1;
  ui.next.disabled = false;
  ui.next.textContent = last ? t("common.done") : t("common.next");
  ui.next.classList.toggle("is-done", last);
  if (narrator) narrator.talk();
  const handy = HANDY.matches && current.handy;
  ui.svg.setAttribute("viewBox", handy ? current.handy.viewBox : (current.ausschnitte?.[sceneIndex] || PC_BUEHNE));
  ui.stage.classList.toggle("expl-stage--hoch", Boolean(handy));
  (handy ? current.handy.scenes[sceneIndex] : scene).run(toolbox());
}

function open(id) {
  if (!has(id)) return;
  currentId = id;
  current = explanations[id];
  build();
  ui.overlay.hidden = false;
  if (!narrator) narrator = mascot.createNarrator(ui.narrator);
  show(0);
  ui.dialog.scrollTop = 0;
  ui.next.focus({ preventScroll: true });
}

// Zurück auf Schritt 1: Erklärung zu, die Lernkarte darunter wieder zeigen
function back() {
  const target = returnTo;
  hide();
  if (target) target.hidden = false;
}

// ✕ und Escape: Erklärung und die Lernkarte, aus der sie kam, schließen
function close() {
  hide();
  closeOthers();
}

function hide() {
  returnTo = null;
  clearStage();
  if (narrator) narrator.destroy();
  narrator = null;
  ui.overlay.hidden = true;
  if (currentId && location.hash === "#" + currentId) history.replaceState(null, "", location.pathname + location.search);
}

export function initExplainer(t, pageMascot, closeOtherDialogs) {
  if (Object.keys(explanations).length === 0) return;
  mascot = pageMascot;
  closeOthers = closeOtherDialogs;
  const overlay = appendHtml(document.body, dialogHtml(t));
  const $ = id => overlay.querySelector("#" + id);
  ui = {
    t, overlay,
    dialog: overlay.querySelector(".expl-dialog"),
    svg: $("explStage"), stage: $("explStage").parentElement, steps: $("explSteps"), dots: $("explDots"),
    title: $("explTitle"), subtitle: $("explSubtitle"), stepNo: $("explStepNo"), stepTitle: $("explStepTitle"),
    narrator: $("explNarrator"), prev: $("explPrev"), next: $("explNext")
  };
  // auf Schritt 1 führt Zurück wieder zur Lernkarte, von der die Erklärung geöffnet wurde
  ui.prev.addEventListener("click", () => (sceneIndex === 0 ? back() : show(sceneIndex - 1)));
  ui.next.addEventListener("click", () => {
    if (sceneIndex === current.scenes.length - 1) close();
    else show(sceneIndex + 1);
  });
  $("explAgain").addEventListener("click", () => show(sceneIndex));
  $("explClose").addEventListener("click", close);
  document.addEventListener("keydown", event => {
    if (overlay.hidden) return;
    if (event.key === "ArrowRight") show(sceneIndex + 1);
    if (event.key === "ArrowLeft") show(Math.max(0, sceneIndex - 1));
    if (event.key === "Escape") close();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-explain]");
    if (!button || !has(button.dataset.explain)) return;
    event.stopPropagation();
    // aus einer offenen Lernkarte heraus: Karte nur ausblenden, Zurück holt sie wieder
    const from = button.closest(".overlay");
    closeOthers();
    returnTo = from;
    open(button.dataset.explain);
  }, true);
}

function addTexts(id, texts, prepared) {
  const definition = explanations[id];
  if (texts.scenes.length !== definition.scenes.length) throw new Error(`${id}: ${texts.scenes.length} scene texts for ${definition.scenes.length} scenes`);
  if (definition.handy && definition.handy.scenes.length !== definition.scenes.length) throw new Error(`${id}: ${definition.handy.scenes.length} handy scenes for ${definition.scenes.length} scenes`);
  explanations[id] = {
    ...definition,
    prepared,
    title: texts.title,
    short: texts.short,
    subtitle: texts.subtitle,
    scenes: definition.scenes.map((scene, i) => ({ ...scene, ...texts.scenes[i] })),
    t: createTranslator(texts.labels)
  };
}

export async function loadExplanations(names, lang) {
  await Promise.all(names.map(async name => {
    const [, texts] = await Promise.all([
      import(siteUrl(`js/explain/${name}.js`).href),
      loadResolved(`data/explain/${name}.json`, lang)
    ]);
    addTexts(name, texts, await explanations[name].prepare?.(lang));
  }));
}

export function openFromHash() {
  const id = location.hash.slice(1);
  if (has(id)) open(id);
}
