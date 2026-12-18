// Element sheet (design/periodic-table.md, "Element-Blatt"): fills the holder inside div.dialog.element-sheet.
// Frame, close button, Escape, focus and tooltip behaviour belong to the app; the lib only writes the markup.

import { isMainGroup, categoryClass, ROMAN_GROUP } from "./periodic-table.js";

const SVG = "http://www.w3.org/2000/svg";
// subshells in filling order (Aufbau principle): [shell, capacity]
const ORBITALS = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]];
const DEFAULT_OUTER = 2;
const CENTER = 100;
const RING_FIRST = 30;
const RING_LAST = 92;
const RING_SINGLE = 46;
const ELECTRON_RADIUS = 5.5;
const CORE_RADIUS = 17;
const CHEVRON_PREV = "M15 5l-7 7 7 7";
const CHEVRON_NEXT = "M9 5l7 7-7 7";

let sheetCount = 0;

function shellCounts(number) {
  const shells = [];
  let left = number;
  for (const [shell, capacity] of ORBITALS) {
    if (!left) break;
    const count = Math.min(capacity, left);
    shells[shell - 1] = (shells[shell - 1] || 0) + count;
    left -= count;
  }
  return shells;
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgNode(tag, className, attributes) {
  const node = document.createElementNS(SVG, tag);
  if (className) node.setAttribute("class", className);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  return node;
}

/** Tooltip markup of the app component: .tip[data-tip][tabindex=0] > span.tip__bubble(text + span.tip__tail). */
function addTip(node, text) {
  node.classList.add("tip");
  node.dataset.tip = text;
  node.tabIndex = 0;
  const bubble = make("span", "tip__bubble", text);
  bubble.append(make("span", "tip__tail"));
  node.append(bubble);
  return node;
}

function shellModel(number, rings, outer) {
  const svg = svgNode("svg", "shell-model", { viewBox: "0 0 200 200", "aria-hidden": "true" });
  const step = rings > 1 ? (RING_LAST - RING_FIRST) / (rings - 1) : 0;
  for (let i = 0; i < rings; i++) {
    const radius = rings === 1 ? RING_SINGLE : RING_FIRST + i * step;
    svg.append(svgNode("circle", "shell-model__ring", { cx: CENTER, cy: CENTER, r: radius }));
    if (i !== rings - 1) continue;
    for (let k = 0; k < outer; k++) {
      const angle = -Math.PI / 2 + k * 2 * Math.PI / outer;
      svg.append(svgNode("circle", "shell-model__electron", {
        cx: (CENTER + radius * Math.cos(angle)).toFixed(1),
        cy: (CENTER + radius * Math.sin(angle)).toFixed(1),
        r: ELECTRON_RADIUS,
      }));
    }
  }
  svg.append(svgNode("circle", "shell-model__core", { cx: CENTER, cy: CENTER, r: CORE_RADIUS }));
  const charge = svgNode("text", "shell-model__charge", { x: CENTER, y: CENTER });
  charge.textContent = `${number}+`;
  svg.append(charge);
  return svg;
}

function chevron(path) {
  const svg = svgNode("svg", "", { viewBox: "0 0 24 24", "aria-hidden": "true" });
  svg.append(svgNode("path", "", { d: path }));
  return svg;
}

export function fillElementSheet(holder, element, { elements, t, lang, outerExceptions = {}, onStep }) {
  const massFormat = new Intl.NumberFormat(lang, { maximumFractionDigits: 3 });
  const enFormat = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const numberFormat = new Intl.NumberFormat(lang);

  const byNumber = new Map(elements.map(item => [item.number, item]));
  const prev = byNumber.get(element.number - 1) || null;
  const next = byNumber.get(element.number + 1) || null;
  const category = categoryClass(element.category);
  const main = isMainGroup(element);
  const name = t(`element.${element.symbol}`);
  const mass = massFormat.format(element.mass);
  const en = element.en === null || element.en === undefined ? "—" : enFormat.format(element.en);
  let group = "—";
  if (element.group !== 0) group = t(main ? "detail.group.main" : "detail.group.sub", { roman: ROMAN_GROUP[element.group] });

  // head: big tile, name, category pill
  const head = make("header", "element-sheet__head");
  const card = make("div", "element-card");
  card.dataset.category = category;
  const number = addTip(make("span", "element-card__number tip--bottom", numberFormat.format(element.number)), t("detail.number.tip"));
  const cardMass = addTip(make("span", "element-card__mass tip--bottom tip--end", mass), t("detail.mass.tip"));
  const cardEn = addTip(make("span", "element-card__en tip--bottom", en), t("detail.en.tip"));
  card.append(number, cardMass, cardEn, make("span", "element-card__symbol", element.symbol), make("span", "element-card__name", name));

  sheetCount += 1;
  const titleId = `element-sheet-name-${sheetCount}`;
  const title = make("div", "element-sheet__title");
  const heading = make("h2", "element-sheet__name", name);
  heading.id = titleId;
  title.append(heading, make("span", "element-sheet__category", t(`category.${element.category}`)));
  head.append(card, title);

  // body: facts and shell model
  const body = make("div", "element-sheet__body");
  const facts = make("dl", "element-facts");
  [
    ["detail.mass", `${mass} ${t("unit.mass")}`, "detail.mass.fact-tip", false],
    ["detail.en", en, "detail.en.fact-tip", true],
    ["detail.group", group, "detail.group.tip", false],
    ["detail.period", numberFormat.format(element.period), "detail.period.tip", true],
  ].forEach(([termKey, value, tipKey, end]) => {
    const item = make("div", "element-facts__item" + (end ? " tip--end" : ""));
    const term = make("dt", "", t(termKey));
    term.append(" ");
    const info = make("span", "element-facts__info", "ⓘ");
    info.setAttribute("aria-hidden", "true");
    term.append(info);
    const data = document.createElement("dd");
    data.textContent = value;
    item.append(term, data);
    facts.append(addTip(item, t(tipKey)));
  });

  const figure = make("figure", "element-sheet__shell");
  const caption = document.createElement("figcaption");
  caption.textContent = t("detail.shell");
  const shellFigure = make("div", "element-sheet__shell-figure");
  const shellText = make("div", "element-sheet__shell-text");
  if (main || element.number <= 2) {
    const shells = shellCounts(element.number);
    shellFigure.append(shellModel(element.number, shells.length, shells[shells.length - 1]));
    shells.forEach((count, i) => {
      if (i > 0) shellText.append(" · ");
      if (i === shells.length - 1) shellText.append(make("b", "", String(count)));
      else shellText.append(String(count));
    });
  } else {
    const outer = element.symbol in outerExceptions ? outerExceptions[element.symbol] : DEFAULT_OUTER;
    shellFigure.append(shellModel(element.number, element.period, outer));
    // the text carries <b> around the number (i18n value with HTML)
    shellText.innerHTML = t("detail.outer", { n: `<b>${outer}</b>` });
  }
  figure.append(caption, shellFigure, shellText);
  body.append(facts, figure);

  // nav: previous / next
  const nav = make("nav", "element-sheet__nav");
  const stepButton = (target, direction) => {
    const button = make("button", "element-sheet__step");
    button.type = "button";
    button.setAttribute("aria-label", t(direction < 0 ? "detail.prev" : "detail.next"));
    if (!target) {
      button.disabled = true;
      return button;
    }
    const symbol = make("b", "", target.symbol);
    const small = make("small", "", numberFormat.format(target.number));
    if (direction < 0) button.append(chevron(CHEVRON_PREV), symbol, small);
    else button.append(small, symbol, chevron(CHEVRON_NEXT));
    return button;
  };
  const prevButton = stepButton(prev, -1);
  const nextButton = stepButton(next, 1);
  nav.append(prevButton, nextButton);

  holder.append(head, body, nav);

  // accent and title of the surrounding dialog
  const sheet = holder.closest(".element-sheet");
  if (sheet) sheet.dataset.category = category;
  const dialog = holder.closest("[role=dialog]");
  if (dialog) dialog.setAttribute("aria-labelledby", titleId);

  const step = target => { if (target) onStep?.(target); };
  const onPrev = () => step(prev);
  const onNext = () => step(next);
  prevButton.addEventListener("click", onPrev);
  nextButton.addEventListener("click", onNext);

  return {
    keydown(event) {
      if (event.key === "ArrowLeft") step(prev);
      else if (event.key === "ArrowRight") step(next);
    },
    destroy() {
      prevButton.removeEventListener("click", onPrev);
      nextButton.removeEventListener("click", onNext);
      head.remove();
      body.remove();
      nav.remove();
    },
  };
}
