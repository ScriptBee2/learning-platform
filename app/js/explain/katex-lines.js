import { MathTex } from "../core/math.js";
// Calculations on the stage with KaTeX (HTML in a foreignObject), shared by order of operations and fractions.
// A row is a list of pieces:
//   "3 + "                       text (· : − ² become TeX)
//   ["blue", "4 · 2"]            coloured piece, colour of the tier
//   { numerator, denominator }   fraction: numerator and denominator, each text or a list of pieces
// A leading "= " or a piece "=" is the equals sign: all of them stand below each other in one column,
// right-aligned to its left, left-aligned to its right. A row without "=" starts where the terms start.
// grey: everything uncoloured in the row is grey (fractions: what does not matter right now).

// KaTeX needs fixed colour values (so the spacing around + and · is right): they are read at run time from the
// variables of the player (values/player.css: --st-…, --expl-lines-dark, --expl-lines-faded); no colours in the code.
export const VARIABLES = { red: "--st-red", purple: "--st-purple", blue: "--st-blue", green: "--st-green", yellow: "--st-yellow",
  dark: "--expl-lines-dark", faded: "--expl-lines-faded" };
const WORDS = ["red", "purple", "blue", "green", "yellow", "dark"];   // colour words allowed in the rows
let COLOR = {};
const readColors = svg => {
  const style = getComputedStyle(svg);
  return Object.fromEntries(Object.entries(VARIABLES).map(([word, name]) => [word, style.getPropertyValue(name).trim()]));
};

const tex = text => String(text)
  .replace(/·/g, "\\cdot ").replace(/−/g, "-").replace(/:/g, "\\mathbin{:}").replace(/²/g, "^2").replace(/→/g, "\\;\\rightarrow\\;");

const coloured = parts => typeof parts !== "string" && parts.some(p => typeof p !== "string");

// pieces → TeX. base: colour for uncoloured parts (null = default).
// If the row holds a fraction, brackets become as tall as the fractions (\Bigl( \Bigr)).
const hasFraction = parts => typeof parts !== "string" && parts.some(p => p && p.numerator != null);
const brackets = (text, big) => big ? text.replace(/\(/g, "\\Bigl(").replace(/\)/g, "\\Bigr)") : text;
function texPieces(parts, base, big = hasFraction(parts)) {
  const raw = p => base ? "\\textcolor{" + base + "}{" + brackets(tex(p), big) + "}" : brackets(tex(p), big);
  return (typeof parts === "string" ? [parts] : parts).map(piece => {
    if (typeof piece === "string") return raw(piece);
    if (piece && piece.numerator != null) {
      const fraction = "\\dfrac{" + texPieces(piece.numerator, base, false) + "}{" + texPieces(piece.denominator, base, false) + "}";
      // fraction bar dark as soon as numerator or denominator is coloured; otherwise like the rest
      return base && (coloured(piece.numerator) || coloured(piece.denominator)) ? "\\textcolor{" + COLOR.dark + "}{" + fraction + "}" : fraction;
    }
    if (!WORDS.includes(piece[0])) {   // unknown colour word: drawn without colour
      console.warn(`katex-lines: unknown colour ${piece[0]}`);
      return raw(piece[1]);
    }
    return "\\textcolor{" + COLOR[piece[0]] + "}{" + brackets(tex(piece[1]), big) + "}";
  }).join("");
}

const katex = src => MathTex.tex(src);

// \\st{green}{…} in a piece: the colour of the tier (worked solutions write their TeX with it); element: any element
// of the dialog (the colours are its variables)
export const stageColors = (element, text) => {
  const colors = readColors(element);
  return text.replace(/\\st\{(\w+)\}/g, (match, word) => (WORDS.includes(word) ? `\\textcolor{${colors[word]}}` : match));
};

// Rows below each other, one after the other, centred on the stage (width × height in viewBox units).
// isGrey(i): whether row i turns grey.
export async function katexLines(D, { width, height }, rows, { long = false, isGrey = () => false } = {}) {
  COLOR = readColors(D.svg);
  // three times the stage, centred on it: a row wider than the stage is still drawn (the crop of the stage decides
  // what is seen, design/player.md); the rows stay centred on the stage
  const fo = D.el("foreignObject", { x: -width, y: -height, width: 3 * width, height: 3 * height });
  const frame = document.createElement("div");
  frame.className = "expl-lines" + (long ? " expl-lines--long" : "");
  const grid = document.createElement("div");
  grid.className = "expl-lines__grid";
  frame.append(grid);
  fo.append(frame);
  const nodes = rows.map((pieces, i) => {
    const parts = pieces.slice();
    if (typeof parts[0] === "string" && parts[0].startsWith("= ")) parts.splice(0, 1, "=", parts[0].slice(2));
    const base = isGrey(i) ? COLOR.faded : null;
    const equals = parts.indexOf("=");
    const left = equals < 0 ? [] : parts.slice(0, equals);
    const right = (equals < 0 ? parts : parts.slice(equals + 1)).filter(p => p !== "");
    const cells = [
      ["expl-lines__left", left.length ? katex(texPieces(left, base)) : ""],
      ["expl-lines__equals", equals < 0 ? "" : katex("=")],
      ["expl-lines__term", katex(texPieces(right, base))]
    ].map(([className, html]) => {
      const cell = Object.assign(document.createElement("span"), { className, innerHTML: html });
      cell.style.opacity = 0;
      grid.append(cell);
      return cell;
    });
    return cells;
  });
  for (const cells of nodes) {
    await D.tween(420, t => cells.forEach(c => { c.style.opacity = t; }));
    await D.wait(450);
  }
}

// The stage of a worked solution in the mock test (design/player.md, „Lösungsweg-Bühne“), one step of
// design/data.md („Probetest“): the task on top (unmarked grey, in the first working step
// dark), a dashed rule, the rows aligned at „=“, a second rule and the result; the last step ends in the box
// (final). The preview step puts the task and its pattern column by column below each other.
// toLines(tex): one row → grid rows [left, "=", right] (aligned at its first „=“);
// top(tex): task, result or final box → its lines.
const make = (tag, className) => Object.assign(document.createElement(tag), { className });
const formula = (className, tex) => Object.assign(make("div", className), { innerHTML: katex(tex) });

export function isSolutionStep(step) {
  return step !== null && typeof step === "object" && step.top !== undefined;
}

// The stage is HTML, not SVG: the frame goes straight into div.expl-stage, fixed font size, nothing measured or
// scaled (design/player.md, „Lösungsweg-Bühne“). host: an element inside the dialog (its colours are read there).
// Returns the frame.
export function solutionLines(host, step, { first = false, toLines, top }) {
  const colour = text => stageColors(host, text);
  const frame = make("div", "expl-lines expl-lines--solution");
  // everything at once, no fading in
  const add = node => {
    frame.append(node);
    return node;
  };
  const rule = () => add(make("hr", "expl-lines__rule"));

  if (step.preview) {
    // top and pattern: lists of the same length, one entry per term or sign; the frame is the grid of the columns
    frame.classList.add("expl-lines--preview");
    const cells = list => (Array.isArray(list) ? list : [list]);
    const topCells = cells(step.top);
    const patternCells = cells(step.pattern ?? []);
    if (topCells.length !== patternCells.length) console.warn("worked solution: preview top and pattern differ in length");
    frame.style.setProperty("--expl-lines-columns", String(Math.max(topCells.length, patternCells.length, 1)));
    const row = (className, list) => {
      const holder = add(make("div", className));
      for (const tex of list) holder.append(formula("expl-lines__cell", colour(`\\displaystyle ${tex}`)));
    };
    row("expl-lines__top", topCells);
    rule();
    row("expl-lines__pattern", patternCells);
  } else {
    const head = add(make("div", "expl-lines__top" + (first ? " expl-lines__top--first" : "")));
    for (const line of top(step.top)) head.append(formula("expl-lines__line", colour(line)));
    if (step.op) head.append(Object.assign(make("span", "expl-lines__op"), { innerHTML: katex(colour(`\\mid ${step.op}`)) }));
    const lines = Array.isArray(step.lines) ? step.lines : [];
    rule();
    if (lines.length) {
      const grid = add(make("div", "expl-lines__grid"));
      for (const line of lines) {
        for (const [left, equals, right] of toLines(colour(line))) {
          for (const [className, tex] of [["expl-lines__left", left], ["expl-lines__equals", equals], ["expl-lines__term", right]]) {
            grid.append(Object.assign(make("span", className), { innerHTML: tex ? katex(tex) : "" }));
          }
        }
      }
    }
    if (step.final !== undefined) {
      if (lines.length) rule();
      const box = add(make("div", "expl-lines__final"));
      for (const line of top(String(step.final).replace(/\\st\{\w+\}/g, ""))) box.append(formula("expl-lines__line", line));
    } else if (step.result !== undefined) {
      if (lines.length) rule();
      const box = add(make("div", "expl-lines__result"));
      for (const line of top(step.result)) box.append(formula("expl-lines__line", colour(line)));
    }
  }
  return frame;
}
