import { MathTex } from "../core/math.js";
// Calculations on the stage with KaTeX, shared by the explanations (order of operations, fractions, bricks.js for
// powers and roots …) and the worked solutions of the mock test (solutionLines). Three ways to show them:
//   katexLines   rows in a foreignObject of the stage SVG, faded in one after the other (older scenes)
//   sceneLines   the step of a flashcard in the layout of the solution stage (HTML, fixed font size), with room for
//                an animated picture (design/player.md, „Lösungsweg-Bühne“)
//   texLabel     one label in a picture (axes, points, lengths, signs and numbers at bricks), KaTeX in a foreignObject
// A row is a list of pieces:
//   "3 + "                       text (· : − ² ✓ become TeX; : is the macro \div, set per language)
//   ["blue", "4 · 2"]            colored piece, color of the tier
//   { numerator, denominator }   fraction: numerator and denominator, each text or a list of pieces
// A leading "= " or a piece "=" is the equals sign: all of them stand below each other in one column,
// right-aligned to its left, left-aligned to its right. A row without "=" starts where the terms start.
// grey: everything uncolored in the row is grey (only on request: isGrey; rows are black by default).

// KaTeX needs fixed color values (so the spacing around + and · is right): they are read at run time from the
// variables of the player (values/player.css: --st-…, --expl-lines-dark, --expl-lines-faded); no colors in the code.
// Only the colors of design/player.md („Schrift und Farben auf der Bühne“); any other word is drawn without color and
// gives a warning.
export const VARIABLES = { red: "--st-red", purple: "--st-purple", blue: "--st-blue", green: "--st-green", yellow: "--st-yellow",
  orange: "--st-orange", dark: "--expl-lines-dark", faded: "--expl-lines-faded" };
export const WORDS = ["red", "purple", "blue", "green", "yellow", "orange", "dark"];   // color words allowed on the stage
let COLOR = {};
const readColors = svg => {
  const style = getComputedStyle(svg);
  return Object.fromEntries(Object.entries(VARIABLES).map(([word, name]) => [word, style.getPropertyValue(name).trim()]));
};

// fraction as a piece of a row: numerator over denominator (each text or a list of pieces)
export const fr = (numerator, denominator) => ({ numerator, denominator });

// text of a piece → TeX (also for the labels of pictures: bricks.js, coordinate-plane.js …)
export const toTex = text => String(text)
  .replace(/·/g, "\\cdot ").replace(/−/g, "-").replace(/:/g, "\\div ").replace(/²/g, "^2").replace(/³/g, "^3")
  .replace(/→/g, "\\;\\rightarrow\\;").replace(/✓/g, "\\;\\checkmark");
const tex = toTex;

const colored = parts => typeof parts !== "string" && parts.some(p => typeof p !== "string");

// pieces → TeX. base: color for uncolored parts (null = default).
// If the row holds a fraction, brackets become as tall as the fractions (\Bigl( \Bigr)).
const hasFraction = parts => typeof parts !== "string" && parts.some(p => p && p.numerator != null);
const brackets = (text, big) => big ? text.replace(/\(/g, "\\Bigl(").replace(/\)/g, "\\Bigr)") : text;
function texPieces(parts, base, big = hasFraction(parts)) {
  const raw = p => base ? "\\textcolor{" + base + "}{" + brackets(tex(p), big) + "}" : brackets(tex(p), big);
  return (typeof parts === "string" ? [parts] : parts).map(piece => {
    if (typeof piece === "string") return raw(piece);
    if (piece && piece.numerator != null) {
      const fraction = "\\dfrac{" + texPieces(piece.numerator, base, false) + "}{" + texPieces(piece.denominator, base, false) + "}";
      // fraction bar dark as soon as numerator or denominator is colored; otherwise like the rest
      return base && (colored(piece.numerator) || colored(piece.denominator)) ? "\\textcolor{" + COLOR.dark + "}{" + fraction + "}" : fraction;
    }
    if (!WORDS.includes(piece[0])) {   // unknown color word: drawn without color
      console.warn(`katex-lines: unknown color ${piece[0]}`);
      return raw(piece[1]);
    }
    return "\\textcolor{" + COLOR[piece[0]] + "}{" + brackets(tex(piece[1]), big) + "}";
  }).join("");
}

const katex = src => MathTex.tex(src);

// \\st{green}{…} in a piece: the color of the tier (worked solutions write their TeX with it); element: any element
// of the dialog (the colors are its variables)
// An unknown word is drawn without color, with a warning (design/player.md).
export const stageColors = (element, text) => {
  const colors = readColors(element);
  return text.replace(/\\st\{(\w+)\}/g, (match, word) => {
    if (WORDS.includes(word)) return `\\textcolor{${colors[word]}}`;
    console.warn(`katex-lines: unknown color ${word}`);
    return "";
  });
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
// design/data.md („Probetest“): the task on top (unmarked grey in every working step;
// dark only with the option dark), a dashed rule, the rows aligned at „=“, a second rule, the picture of the step (if it has one) and the
// result; the last step ends in the box (final) or, in a drawing task, in its picture. The preview step puts the
// task and its pattern column by column below each other.
// toLines(tex): one row → grid rows [left, "=", right] (aligned at its first „=“);
// top(tex): task, result or final box → its lines.
const make = (tag, className) => Object.assign(document.createElement(tag), { className });
const formula = (className, tex) => Object.assign(make("div", className), { innerHTML: katex(tex) });

export function isSolutionStep(step) {
  return step !== null && typeof step === "object" && step.top !== undefined;
}

// The stage is HTML, not SVG: the frame goes straight into div.expl-stage, fixed font size, nothing measured or
// scaled (design/player.md, „Lösungsweg-Bühne“). host: an element inside the dialog (its colors are read there).
// picture: the loaded <svg> of step.image (null: the step has none, or it could not be loaded). Returns the frame.
export function solutionLines(host, step, { dark = false, toLines, top, picture = null }) {
  // rows that are not TeX text (lists of pieces of sceneLines) are colored by toLines itself
  const color = text => (typeof text === "string" ? stageColors(host, text) : text);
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
      for (const tex of list) holder.append(formula("expl-lines__cell", color(`\\displaystyle ${tex}`)));
    };
    row("expl-lines__top", topCells);
    rule();
    row("expl-lines__pattern", patternCells);
  } else {
    const head = add(make("div", "expl-lines__top" + (dark ? " expl-lines__top--dark" : "")));
    for (const line of top(step.top)) head.append(formula("expl-lines__line", color(line)));
    if (step.op) head.append(Object.assign(make("span", "expl-lines__op"), { innerHTML: katex(color(`\\mid ${step.op}`)) }));
    const lines = Array.isArray(step.lines) ? step.lines : [];
    const closing = picture || step.final !== undefined || step.result !== undefined;
    // a step that is only the task (an overview) has no rule below it
    if (lines.length || closing) rule();
    if (lines.length) {
      const grid = add(make("div", "expl-lines__grid"));
      for (const line of lines) {
        for (const [left, equals, right] of toLines(color(line))) {
          for (const [className, tex] of [["expl-lines__left", left], ["expl-lines__equals", equals], ["expl-lines__term", right]]) {
            grid.append(Object.assign(make("span", className), { innerHTML: tex ? katex(tex) : "" }));
          }
        }
      }
    }
    if (lines.length && closing) rule();
    // the picture stands where the result of the rows begins; result or final box below it
    if (picture) add(make("div", "expl-lines__image")).append(picture);
    if (step.final !== undefined) {
      const box = add(make("div", "expl-lines__final"));
      for (const line of top(String(step.final).replace(/\\st\{\w+\}/g, ""))) box.append(formula("expl-lines__line", line));
    } else if (step.result !== undefined) {
      const box = add(make("div", "expl-lines__result"));
      for (const line of top(step.result)) box.append(formula("expl-lines__line", color(line)));
    }
  }
  return frame;
}

// ---------------------------------------------------------------------------------------------------------------
// A step of a flashcard in the layout of the solution stage (design/player.md, „Lösungsweg-Bühne“): the same frame as
// solutionLines, HTML straight in div.expl-stage, fixed font size, everything at once, no crop. The stage SVG is
// hidden; with a picture it becomes the picture of the step (div.expl-lines__image) and the scene draws and animates
// in it as before (D.el …), 1 unit of its viewBox = 1 px, so its labels (texLabel) have the size of the rows.
// step: { top, op, lines, result, final }, the fields of a worked solution (design/data.md, „Probetest“), written as
//   rows of pieces (see above; top, result and final: a row or one TeX text; op: TeX after the bar „|“).
//   Without top the step is only the picture (and its result).
// options: grey (uncolored parts on top grey, as in the mock test; default: dark, for a step that does not single out
//   a part of the task, e.g. the whole calculation in one piece),
//   picture (viewBox "x y width height" of the picture in units of the scene's layout sheet; none: rows only;
//   with a picture the rows stand in div.expl-lines__calc below it), beside (the rows to the right of the picture),
//   long (rows too wide for the phone stage: the smaller font of .expl-lines--long).
// Returns the frame. stage.js puts the SVG back and removes the frame when the next scene starts.
export function sceneLines(D, step, { grey = false, picture = null, beside = false, long = false } = {}) {
  const host = D.stage;
  const svg = D.svg;
  COLOR = readColors(host);
  const asRow = row => (Array.isArray(row) ? row : [row]);
  const tex = row => stageColors(host, texPieces(asRow(row), null));
  // the box of the end shows no colors (solutionLines strips \st)
  const plain = row => texPieces(asRow(row).map(piece => (Array.isArray(piece) ? piece[1] : piece)), null);
  const toLines = pieces => {
    const parts = pieces.slice();
    if (typeof parts[0] === "string" && parts[0].startsWith("= ")) parts.splice(0, 1, "=", parts[0].slice(2));
    const equals = parts.indexOf("=");
    const left = equals < 0 ? [] : parts.slice(0, equals);
    const right = (equals < 0 ? parts : parts.slice(equals + 1)).filter(p => p !== "");
    return [[left.length ? tex(left) : "", equals < 0 ? "" : "=", tex(right)]];
  };
  let frame;
  if (step.top === undefined) {
    frame = make("div", "expl-lines expl-lines--solution");
    if (picture) frame.append(make("div", "expl-lines__image"));
  } else {
    frame = solutionLines(host, {
      top: tex(step.top),
      op: step.op,
      lines: (step.lines ?? []).map(asRow),
      ...(step.result !== undefined ? { result: tex(step.result) } : {}),
      ...(step.final !== undefined ? { final: plain(step.final) } : {}),
    }, { dark: !grey, toLines, top: line => [line], picture: picture ? make("span") : null });
  }
  frame.classList.toggle("expl-lines--long", long);
  host.querySelector(":scope > .expl-lines")?.remove();
  svg.setAttribute("hidden", "");   // an SVG element has no .hidden property
  if (picture) {
    frame.classList.add("expl-lines--drawn");
    const slot = frame.querySelector(".expl-lines__image");
    slot.replaceChildren(svg);
    svg.removeAttribute("hidden");
    svg.setAttribute("viewBox", picture);
    const [width, height] = picture.split(" ").slice(2).map(Number);
    svg.style.setProperty("--expl-lines-image-width", `${width}px`);
    // width : height of the picture, for the small picture of a stage that switches (design/player.md, „Bild und
    // Rechnung umschalten“); on the frame, which goes with the scene
    frame.style.setProperty("--expl-lines-image-ratio", String(width / height));
    // the rows below or beside the picture, in their own column (the picture is not between rows and result here)
    if (step.top !== undefined) {
      const calc = make("div", "expl-lines__calc");
      calc.append(...[...frame.children].filter(child => child !== slot));
      // the second rule stands before a result only
      if (calc.lastElementChild?.classList.contains("expl-lines__rule")) calc.lastElementChild.remove();
      frame.append(calc);
    }
    frame.classList.toggle("expl-lines--beside", beside);
  }
  host.append(frame);
  return frame;
}

// A label in a picture of the stage (design/player.md, „Schrift und Farben auf der Bühne“): KaTeX in a foreignObject,
// in the size of the rows (.expl-lines). tex: TeX (toTex for text with · − ²; words as \text{…} with textTex);
// \st{word}{…} colors a part. (x, y): the point of the anchor in units of the SVG; anchor "start" | "middle" | "end"
// (horizontal), always centred vertically on y. tone: color word of the whole label (default dark).
// hidden: opacity 0, to fade it in with D.fadeIn. Returns the <foreignObject>.
const LABEL_BOX = [480, 120];   // room of a label around its anchor (a label is never larger)
export function texLabel(D, x, y, tex, { anchor = "middle", tone, hidden = false, parent } = {}) {
  const [width, height] = LABEL_BOX;
  const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  const fo = D.el("foreignObject", { x: left, y: y - height / 2, width, height, class: "expl-label", ...(hidden ? { opacity: 0 } : {}) }, parent);
  let source = tex;
  if (tone !== undefined && tone !== "dark") {
    if (WORDS.includes(tone)) source = `\\st{${tone}}{${tex}}`;
    else console.warn(`katex-lines: unknown color ${tone}`);
  }
  const box = make("div", "expl-lines expl-lines--label" + (anchor === "start" ? " expl-lines--start" : anchor === "end" ? " expl-lines--end" : ""));
  box.innerHTML = katex(stageColors(D.svg, source));
  fo.append(box);
  return fo;
}

// text as TeX words: \text{…} with the special characters of TeX escaped
export const textTex = text => `\\text{${String(text).replace(/[\\{}$&#^_%~]/g, c => `\\${c}`)}}`;
