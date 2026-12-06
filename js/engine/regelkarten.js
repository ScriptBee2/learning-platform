import { appendHtml, closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { siteUrl } from "../core/site.js";

/* ============================================================
   FORMEL-MODUS (Mathe, KaTeX) — Default
============================================================ */
// Vorderseite: `card` ist eine Formel (KaTeX), `cardText` reiner Text (Zeilen mit \n) – nie Wörter in Formeln.
function mathCardFront(rule, math) {
  const face = rule.cardText !== undefined
    ? '<span class="rule-card__formula rule-card__formula--text">' + rule.cardText.split("\n").join("<br>") + "</span>"
    : '<span class="rule-card__formula">' + math.big(rule.card) + "</span>";
  return '<span class="rule-card__label">' + rule.label + "</span>" + face;
}

function exampleHtml(example, math) {
  if (typeof example === "string") example = { tex: example };
  let note = "";
  if (example.note) {
    const verdict = example.ok === true ? " math-lines__note--ok" : example.ok === false ? " math-lines__note--no" : "";
    note = '<span class="math-lines__note' + verdict + '">' + math.html(example.note) + "</span>";
  }
  return "<li>" + math.big(example.tex) + note + "</li>";
}

function mistakeHtml(mistake, t, math) {
  return "<li>" +
    '<div class="mistake__line mistake__line--wrong"><span class="mistake__mark" aria-label="' + t("common.wrong") + '">✗</span>' + math.big(mistake.wrong) + "</div>" +
    '<div class="mistake__line mistake__line--right"><span class="mistake__mark" aria-label="' + t("common.right") + '">✓</span>' + math.big(mistake.right) + "</div>" +
    (mistake.note ? '<p class="mistake__note">' + math.html(mistake.note) + "</p>" : "") +
  "</li>";
}

// Kurze Rückseite (z. B. Physik): optional `bild` (SVG-Pfad), dann `merksatz`, `examples: [{ word, note? }]`, `mistake?` wie im Text-Modus.
function shortDetailHtml(rule, t) {
  const bild = rule.bild ? '<figure class="rule-detail__bild"><img src="' + siteUrl(rule.bild).href + '" alt=""></figure>' : "";
  return bild + textDetailHtml(rule, t);
}

function mathDetailHtml(rule, t, math) {
  if (!rule.formula && rule.merksatz) return shortDetailHtml(rule, t);
  let html = '<div class="math-block">' + math.tex(rule.formula, true) +
    (rule.condition ? '<p class="rule-detail__condition">' + math.html(rule.condition) + "</p>" : "") +
  "</div>";
  if (rule.inWords) html += '<p class="rule-detail__words">' + math.html(rule.inWords) + "</p>";
  if (rule.steps) {
    html += '<ol class="steps">' + rule.steps.map(step => "<li><span>" + math.html(step) + "</span></li>").join("") + "</ol>";
  }
  html +=
    '<section class="rule-detail__box">' +
      '<h3 class="eyebrow">' + (rule.whyLabel || t("regelkarten.why")) + "</h3>" +
      "<p>" + math.html(rule.why) + "</p>" +
      (rule.derivation ? '<div class="rule-detail__derivation">' + math.tex(rule.derivation, true) + "</div>" : "") +
    "</section>" +
    '<section class="rule-detail__box">' +
      '<h3 class="eyebrow">' + t(rule.examples.length > 1 ? "regelkarten.examples" : "regelkarten.example") + "</h3>" +
      '<ul class="math-lines">' + rule.examples.map(example => exampleHtml(example, math)).join("") + "</ul>" +
    "</section>";
  if (rule.mistakes) {
    html +=
      '<section class="rule-detail__box rule-detail__box--mistake">' +
        '<h3 class="eyebrow">' + t(rule.mistakes.length > 1 ? "regelkarten.mistakes" : "regelkarten.mistake") + "</h3>" +
        '<ul class="mistakes">' + rule.mistakes.map(mistake => mistakeHtml(mistake, t, math)).join("") + "</ul>" +
      "</section>";
  }
  return html;
}

function dialogHtml(t) {
  return '<div class="overlay" id="rkOverlay" hidden>' +
    '<div class="dialog dialog--lg bigcard" id="rkCard" role="dialog" aria-modal="true" aria-labelledby="rkTitle">' +
      '<button type="button" class="close close--on-accent" id="rkClose" aria-label="' + t("common.close") + '">&times;</button>' +
      '<div class="bigcard__title" id="rkTitle"></div>' +
      '<div class="bigcard__body rule-detail" id="rkBody"></div>' +
    "</div>" +
  "</div>";
}

/* ============================================================
   TEXT-MODUS (Sprachen, kein KaTeX) — section.text = true
============================================================ */
function chip(word) {
  return '<span class="rk-chip accent-' + word.color + '">' + word.w + "</span>";
}

function legendHtml(legend) {
  return '<div class="rk-legend">' +
    legend.map(l => '<span class="rk-leg accent-' + l.color + '"><span class="rk-leg__dot"></span>' + l.label + "</span>").join("") +
  "</div>";
}

function textCardFront(rule) {
  const label = '<span class="rule-card__label">' + rule.label + "</span>";
  if (rule.art === "satz") {
    return label + '<span class="rk-rule">' + rule.rule + "</span>";
  }
  return label +
    '<span class="rk-word">' + rule.word + "</span>" +
    '<span class="rk-rule">' + rule.rule + "</span>";
}

function textDetailHtml(rule, t) {
  if (rule.art === "satz") {
    return '<div class="rk-satz-big">' + rule.words.map(chip).join(" ") + ".</div>" +
      '<section class="rule-detail__box"><h3 class="eyebrow">' + t("regelkarten.colors") + "</h3>" + legendHtml(rule.legend) + "</section>";
  }
  let html = '<p class="rule-detail__words">' + rule.merksatz + "</p>" +
    '<section class="rule-detail__box">' +
      '<h3 class="eyebrow">' + t(rule.examples.length > 1 ? "regelkarten.examples" : "regelkarten.example") + "</h3>" +
      '<ul class="rk-ex">' +
        rule.examples.map(e => "<li>" + e.word + (e.note ? " <span>— " + e.note + "</span>" : "") + "</li>").join("") +
      "</ul>" +
    "</section>";
  if (rule.mistake) {
    html +=
      '<section class="rule-detail__box rule-detail__box--mistake">' +
        '<h3 class="eyebrow">' + t("regelkarten.mistake") + "</h3>" +
        '<div class="mistake__line mistake__line--wrong"><span class="mistake__mark" aria-label="' + t("common.wrong") + '">✗</span> ' + rule.mistake.wrong + "</div>" +
        '<div class="mistake__line mistake__line--right"><span class="mistake__mark" aria-label="' + t("common.right") + '">✓</span> ' + rule.mistake.right + "</div>" +
        '<p class="mistake__note">' + rule.mistake.note + "</p>" +
      "</section>";
  }
  return html;
}

/* ============================================================
   Gemeinsam
============================================================ */
function sectionHtml(section, sectionIndex, isText, math) {
  return '<section class="rule-section accent-' + section.accent + '" id="' + section.id + '">' +
    '<header class="rule-section__head"><h2 class="rule-section__title">' + section.title + "</h2></header>" +
    '<div class="rule-grid">' +
      section.rules.map((rule, ruleIndex) =>
        '<button type="button" class="rule-card" data-section="' + sectionIndex + '" data-rule="' + ruleIndex + '">' +
          (isText ? textCardFront(rule) : mathCardFront(rule, math)) +
        "</button>"
      ).join("") +
    "</div>" +
  "</section>";
}

export function mount(slot, data, ctx) {
  const { t, math } = ctx;
  const isText = data.sections.some(section => section.text);

  slot.insertAdjacentHTML("beforeend", data.sections.map((section, i) => sectionHtml(section, i, isText, math)).join(""));

  const overlay = appendHtml(document.body, dialogHtml(t));
  const card = overlay.querySelector("#rkCard");
  const title = overlay.querySelector("#rkTitle");
  const body = overlay.querySelector("#rkBody");
  const closeButton = overlay.querySelector("#rkClose");

  function open(sectionIndex, ruleIndex) {
    const section = data.sections[sectionIndex];
    const rule = section.rules[ruleIndex];
    card.className = "dialog dialog--lg bigcard accent-" + section.accent;
    title.textContent = rule.title || rule.label;
    body.innerHTML = isText ? textDetailHtml(rule, t) : mathDetailHtml(rule, t, math);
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
  return { close };
}
