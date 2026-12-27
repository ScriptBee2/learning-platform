// Punch cards (design/topic-page.md, „Themenseite: Kapitel und Lochkarten“): one chapter per section, one card per rule.
// A click opens the back in the card dialog (design/cards.md, „Die Karte im Dialog“).
// Phone: every chapter starts closed and opens on its own; the head is a button only there.
import { cloneTemplate, setAccent, inlineSvg, translateDom, make } from "../core/dom.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { PHONE } from "../core/phone.js";
import { openBigcard } from "../parts/bigcard.js";

function cardCount(n, t) {
  return n === 1 ? t("rule-cards.count-one", { n }) : t("rule-cards.count", { n });
}

// the chapter head is a button only on the phone (DESIGN.md, Barrierefreiheit)
function setHeadMode(section, head) {
  if (PHONE.matches) {
    head.setAttribute("role", "button");
    head.tabIndex = 0;
    head.setAttribute("aria-expanded", String(!section.classList.contains("is-closed")));
  } else {
    head.removeAttribute("role");
    head.removeAttribute("tabindex");
    head.removeAttribute("aria-expanded");
    section.classList.remove("is-closed");
  }
}

function chapter(data, ctx) {
  const { t } = ctx;
  const section = cloneTemplate("rule-section").firstElementChild;
  setAccent(section, data.accent);
  section.id = `chapter-${data.id}`;
  section.querySelector(".rule-section__title").textContent = data.title;
  section.querySelector(".rule-section__count").textContent = cardCount(data.rules.length, t);
  const grid = section.querySelector(".rule-grid");
  grid.id = `chapter-grid-${data.id}`;
  for (const rule of data.rules) grid.append(card(rule, data, ctx));

  const head = section.querySelector(".rule-section__head");
  head.setAttribute("aria-controls", grid.id);
  const toggle = () => {
    if (!PHONE.matches) return;
    section.classList.toggle("is-closed");
    head.setAttribute("aria-expanded", String(!section.classList.contains("is-closed")));
  };
  head.addEventListener("click", toggle);
  head.addEventListener("keydown", event => {
    if (!PHONE.matches || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    toggle();
  });
  if (PHONE.matches) section.classList.add("is-closed");
  setHeadMode(section, head);
  return section;
}

function card(rule, section, ctx) {
  const button = cloneTemplate("rule-card").firstElementChild;
  button.querySelector(".rule-card__label").textContent = rule.label;
  const front = button.querySelector(".rule-card__formula");
  if (section.text) {
    // text mode (design/cards.md, „Sprach-Themen“): example word and short term instead of the formula
    const parts = [];
    if (rule.kind !== SENTENCE) parts.push(setMath(make("span", "rc-word"), MathTex.html(rule.word ?? ""), ctx.t));
    parts.push(make("span", "rc-rule", rule.rule ?? ""));
    front.replaceWith(...parts);
  } else if (rule.cardText) {
    // text instead of the formula (design/topic-page.md, „Ergänzungen“): one line per \n, no HTML;
    // a chemical formula in $…$ is set with KaTeX (design/chemistry.md)
    front.classList.add("rule-card__formula--text");
    rule.cardText.split("\n").forEach((line, i) => {
      if (i > 0) front.append(make("br"));
      front.append(line.includes("$") ? setMath(make("span"), MathTex.html(line), ctx.t) : line);
    });
  } else if (rule.card) {
    setMath(front, MathTex.big(rule.card), ctx.t);
  }
  button.addEventListener("click", () => openRule(rule, section, ctx));
  return button;
}

// kind of a punch card: only the sentence example has an effect (design/cards.md, „Ergänzungen“)
const SENTENCE = "sentence";

const examplesTitle = (examples, t) => t(examples.length > 1 ? "rule-cards.examples" : "rule-cards.example");
const isWordExample = example => typeof example === "object" && example !== null && !example.tex && "word" in example;

// word examples (text mode, and the formula mode when no example is a formula): „der <b>Hund</b> — ein Tier“
function wordExamples(examples, t) {
  const list = make("ul", "rc-ex");
  for (const example of examples) {
    const li = setMath(make("li"), MathTex.html(example.word ?? ""), t);
    if (example.note) li.append(" ", setMath(make("span"), MathTex.html(`— ${example.note}`), t));
    list.append(li);
  }
  return list;
}

// formula examples: one line each, the note after it (--ok / --no from ok)
function formulaExamples(examples, t) {
  const lines = make("ul", "math-lines");
  for (const example of examples) {
    const li = make("li");
    const tex = typeof example === "string" ? example : example.tex;
    li.append(setMath(make("span", "math-lines__math"), MathTex.big(tex), t));
    if (typeof example === "object" && example.note) {
      const note = make("span", "math-lines__note");
      if (example.ok === true) note.classList.add("math-lines__note--ok");
      if (example.ok === false) note.classList.add("math-lines__note--no");
      li.append(setMath(note, MathTex.html(example.note), t));
    }
    lines.append(li);
  }
  return lines;
}

// the box „Beispiel“/„Beispiele“; words or formulas (one formula among them: formula mode)
function examplesBox(examples, text, t) {
  const box = cloneTemplate("rule-detail-box").firstElementChild;
  box.querySelector(".eyebrow").textContent = examplesTitle(examples, t);
  box.append(text || examples.every(isWordExample) ? wordExamples(examples, t) : formulaExamples(examples, t));
  return box;
}

// sentence example: the sentence large with one chip per word and a full stop, then the legend of the colors
function sentence(rule, body, t) {
  const big = make("div", "rc-sentence-big");
  rule.words.forEach((word, i) => {
    if (i > 0) big.append(" ");
    const chip = setMath(setAccent(make("span", "rc-chip"), word.color), MathTex.html(word.w ?? ""), t);
    big.append(chip);
  });
  big.append(".");
  const box = cloneTemplate("rule-detail-box").firstElementChild;
  box.querySelector(".eyebrow").textContent = t("rule-cards.colors");
  const legend = make("div", "rc-legend");
  for (const item of rule.legend) {
    const entry = setAccent(make("span", "rc-leg"), item.color);
    entry.append(make("span", "rc-leg__dot"), item.label);
    legend.append(entry);
  }
  box.append(legend);
  body.append(big, box);
}

function appendImage(rule, body, t) {
  if (!rule.image) return;
  const figure = make("figure", "rule-detail__image");
  body.append(figure);
  inlineSvg(rule.image).then(svg => {
    if (!svg) return figure.remove();
    translateDom(svg, t);
    figure.append(svg);
  });
}

// short back: image → key sentence → examples
function shortBack(rule, section, body, t) {
  appendImage(rule, body, t);
  if (section.text && rule.kind === SENTENCE) return sentence(rule, body, t);
  if (rule.keyFact) body.append(setMath(make("p", "rule-detail__words"), MathTex.html(rule.keyFact), t));   // texts may carry <b>
  if (rule.examples.length) body.append(examplesBox(rule.examples, section.text, t));
}

// long back (design/cards.md, „Die Karte im Dialog“, Übergang: lange Rückseite): image, formula box, in words, steps, why,
// examples
function longBack(rule, body, t) {
  appendImage(rule, body, t);
  const block = setMath(make("div", "math-block"), MathTex.tex(rule.formula, true), t);
  if (rule.condition) block.append(setMath(make("p", "rule-detail__condition"), MathTex.html(rule.condition), t));
  body.append(block);
  if (rule.inWords) body.append(setMath(make("p", "rule-detail__words"), MathTex.html(rule.inWords), t));
  if (rule.steps.length) {
    const steps = make("ol", "steps steps--lines");
    rule.steps.forEach((step, i) => {
      const li = make("li");
      li.append(make("span", "steps__num", String(i + 1)), setMath(make("span", "steps__text"), MathTex.html(step), t));
      steps.append(li);
    });
    body.append(steps);
  }
  if (rule.why) {
    const box = cloneTemplate("rule-detail-box").firstElementChild;
    box.querySelector(".eyebrow").textContent = rule.whyLabel || t("rule-cards.why");
    box.append(setMath(make("p"), MathTex.html(rule.why), t));
    if (rule.derivation) {
      const derivation = make("div", "rule-detail__derivation");
      box.append(setMath(derivation, MathTex.tex(rule.derivation, true), t));
    }
    body.append(box);
  }
  if (rule.examples.length) body.append(examplesBox(rule.examples, false, t));
}

function openRule(rule, section, ctx) {
  const { t } = ctx;
  const long = Boolean(rule.formula) && !section.text;
  openBigcard({
    title: long ? rule.title || rule.label : rule.label,
    accent: section.accent,
    bodyClass: "rule-detail",
    t,
    fill(body) {
      if (long) longBack(rule, body, t);
      else shortBack(rule, section, body, t);
    },
  });
}

// rule-cards.json → the objects of the punch cards
function adapt(raw, t) {
  const data = resolveTexts(raw, t);
  return (data.sections ?? []).map(section => ({
    id: section.id,
    title: section.title,
    accent: section.accent,
    text: section.text === true,
    rules: (section.rules ?? []).map(rule => ({
      kind: rule.kind,
      label: rule.label,
      title: rule.title,
      card: rule.card,
      cardText: rule.cardText,
      word: rule.word,
      rule: rule.rule,
      words: rule.words ?? [],
      legend: rule.legend ?? [],
      image: rule.image,
      keyFact: rule.keyFact,
      formula: rule.formula,
      condition: rule.condition,
      inWords: rule.inWords,
      steps: rule.steps ?? [],
      whyLabel: rule.whyLabel,
      why: rule.why,
      derivation: rule.derivation,
      examples: rule.examples ?? [],
    })),
  }));
}

// first tab of the bottom bar („Wissen“), the hint in the head and the page frame for this main part
export const MAIN = {
  tab: { label: "bar.knowledge", icon: "punch-card" },
  hint: "rule-cards.hint",
  frame: "scroll",
};

// hole and corner are drawn once per page; every card refers to them with <use>
function addSprite() {
  if (document.querySelector(".rule-card-sprite")) return;
  document.body.append(cloneTemplate("rule-card-sprite"));
}

export function mount(slot, raw, ctx) {
  addSprite();
  const sections = adapt(raw, ctx.t);
  const built = sections.map(section => chapter(section, ctx));
  slot.append(...built);
  // one listener for all chapters: on the phone they start closed, on the PC the head is no button
  PHONE.addEventListener("change", () => {
    for (const section of built) {
      if (PHONE.matches) section.classList.add("is-closed");
      setHeadMode(section, section.querySelector(".rule-section__head"));
    }
  });
  return { chapters: sections };
}
