import * as MathTex from "../core/math.js";
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";

export function sectionsOf(content) {
  return content.regelkarten?.sections ?? [];
}

export function sectionAccent(content, sectionId) {
  return sectionsOf(content).find(section => section.id === sectionId)?.accent ?? null;
}

function accentVar(name) {
  return "var(--" + name + ")";
}

function sectionHtml(section, sectionIndex) {
  return '<section class="rule-section accent-' + section.accent + '" id="' + section.id + '">' +
    '<header class="rule-section__head"><h2 class="rule-section__title">' + section.title + "</h2></header>" +
    '<div class="rule-grid">' +
      section.rules.map((rule, ruleIndex) =>
        '<button type="button" class="rule-card" data-section="' + sectionIndex + '" data-rule="' + ruleIndex + '">' +
          '<span class="rule-card__label">' + rule.label + "</span>" +
          '<span class="rule-card__formula">' + MathTex.big(rule.card) + "</span>" +
        "</button>"
      ).join("") +
    "</div>" +
  "</section>";
}

function exampleHtml(example) {
  if (typeof example === "string") example = { tex: example };
  let note = "";
  if (example.note) {
    const verdict = example.ok === true ? " math-lines__note--ok" : example.ok === false ? " math-lines__note--no" : "";
    note = '<span class="math-lines__note' + verdict + '">' + MathTex.html(example.note) + "</span>";
  }
  return "<li>" + MathTex.big(example.tex) + note + "</li>";
}

function mistakeHtml(mistake, t) {
  return "<li>" +
    '<div class="mistake__line mistake__line--wrong"><span class="mistake__mark" aria-label="' + t("common.wrong") + '">✗</span>' + MathTex.big(mistake.wrong) + "</div>" +
    '<div class="mistake__line mistake__line--right"><span class="mistake__mark" aria-label="' + t("common.right") + '">✓</span>' + MathTex.big(mistake.right) + "</div>" +
    (mistake.note ? '<p class="mistake__note">' + MathTex.html(mistake.note) + "</p>" : "") +
  "</li>";
}

function detailHtml(rule, t) {
  let html = '<div class="math-block">' + MathTex.tex(rule.formula, true) +
    (rule.condition ? '<p class="rule-detail__condition">' + MathTex.html(rule.condition) + "</p>" : "") +
  "</div>";
  if (rule.inWords) html += '<p class="rule-detail__words">' + MathTex.html(rule.inWords) + "</p>";
  if (rule.steps) {
    html += '<ol class="steps">' + rule.steps.map(step => "<li><span>" + MathTex.html(step) + "</span></li>").join("") + "</ol>";
  }
  html +=
    '<section class="rule-detail__box">' +
      '<h3 class="eyebrow">' + (rule.whyLabel || t("regelkarten.why")) + "</h3>" +
      "<p>" + MathTex.html(rule.why) + "</p>" +
      (rule.derivation ? '<div class="rule-detail__derivation">' + MathTex.tex(rule.derivation, true) + "</div>" : "") +
    "</section>" +
    '<section class="rule-detail__box">' +
      '<h3 class="eyebrow">' + t(rule.examples.length > 1 ? "regelkarten.examples" : "regelkarten.example") + "</h3>" +
      '<ul class="math-lines">' + rule.examples.map(exampleHtml).join("") + "</ul>" +
    "</section>";
  if (rule.mistakes) {
    html +=
      '<section class="rule-detail__box rule-detail__box--mistake">' +
        '<h3 class="eyebrow">' + t(rule.mistakes.length > 1 ? "regelkarten.mistakes" : "regelkarten.mistake") + "</h3>" +
        '<ul class="mistakes">' + rule.mistakes.map(mistake => mistakeHtml(mistake, t)).join("") + "</ul>" +
      "</section>";
  }
  return html;
}

function detailDialogHtml(t) {
  return '<div class="overlay" id="detailOverlay" hidden>' +
    '<div class="dialog dialog--lg bigcard" id="detailCard" role="dialog" aria-modal="true" aria-labelledby="detailTitle">' +
      '<button type="button" class="close close--on-accent" id="detailClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="bigcard__title" id="detailTitle"></div>' +
      '<div class="bigcard__body rule-detail" id="detailBody"></div>' +
    "</div>" +
  "</div>";
}

export function mount(slot, data, ctx) {
  const { t } = ctx;
  slot.innerHTML = data.sections.map(sectionHtml).join("");

  const overlay = appendHtml(document.body, detailDialogHtml(t));
  const card = overlay.querySelector("#detailCard");
  const title = overlay.querySelector("#detailTitle");
  const body = overlay.querySelector("#detailBody");
  const closeButton = overlay.querySelector("#detailClose");

  function open(sectionIndex, ruleIndex) {
    const section = data.sections[sectionIndex];
    const rule = section.rules[ruleIndex];
    card.style.setProperty("--accent", accentVar(section.accent));
    title.textContent = rule.title || rule.label;
    body.innerHTML = detailHtml(rule, t);
    body.scrollTop = 0;
    overlay.hidden = false;
    closeButton.focus();
  }
  function close() {
    overlay.hidden = true;
  }

  slot.addEventListener("click", event => {
    const ruleCard = event.target.closest(".rule-card");
    if (ruleCard) open(Number(ruleCard.dataset.section), Number(ruleCard.dataset.rule));
  });
  closeButton.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
}
