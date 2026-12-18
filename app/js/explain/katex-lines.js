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

// Rows below each other, one after the other, centred on the stage (width × height in viewBox units).
// isGrey(i): whether row i turns grey.
export async function katexLines(D, { width, height }, rows, { long = false, isGrey = () => false } = {}) {
  COLOR = readColors(D.svg);
  const fo = D.el("foreignObject", { x: 0, y: 0, width, height });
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
