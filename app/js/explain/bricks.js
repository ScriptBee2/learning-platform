import { katexLines, sceneLines, stageColors, texLabel, toTex, WORDS } from "./katex-lines.js";
import { STAGE_SIZE, viewBoxOf } from "../engine/stage-size.js";
// Building bricks on the stage of the explanation player (design/player.md), shared by the explanations of powers
// and roots. Same picture language as the rule-card pictures (tools/images/math.py, „Powers“ and „Roots“):
// bricks side by side with · mean multiplying; crossed out (faint, red or black line) means cancelled; square bricks joined
// into a block are counts (2 × 2 block = 4).
// Colors come only from classes (css/values/player.css, block „bricks“), never from the code.
//
// A row is a list of parts, laid out from left to right with the same gap:
//   "red", "red^3"                       brick (color word), with an exponent at the top right
//   { brick: "red", exp: "3", gone }     the same as an object; gone: drawn cancelled at once
//   { block: [2, 2], tone: "red" }       block of square bricks (columns, lines); tone: word or (line, col) => word
//   { exp: "3" }                         exponent alone (after a bracket), at the height of a brick exponent
//   { top: [...], bottom: [...] }        fraction: a row above and a row below a fraction bar
//   { space: 20 }                        empty room
//   "·", "=", "(", ")", "1", …           any other text: a sign; { sign: "+", tone: "blue" } for a colored one
// Color words of bricks: BRICK_TONES; of exponents, signs and counts: TEXT_TONES (the colors of the stage, --st-…).
// Signs, exponents and counts are KaTeX labels (texLabel in katex-lines.js), in the size of the calculation rows.
//
// Sizes come from the layout sheet of the stage (one per stage, PC and phone), in units of the viewBox:
//   { w: 44, h: 24, gap: 10, sign: 26, bracket: 14, exp: 16, q: 34, line: 46 }
//   w, h: brick body; gap: between two parts; sign, bracket, exp: room of a sign, a bracket, an exponent;
//   q: edge of a square brick in a block; line: distance of the rows of a fraction from its bar.
// The room for signs and exponents is in the sheet; their font size is the one of the rows (24 px, an exponent as
// in a formula).

const BRICK_TONES = ["red", "yellow", "blue", "purple", "orange", "green"];
export const TEXT_TONES = WORDS;
const BRACKETS = ["(", ")"];

const toneOf = (word, list, fallback) => {
  if (word === undefined) return fallback;
  if (list.includes(word)) return word;
  console.warn(`bricks: unknown color ${word}`);
  return fallback;
};

// "red^3" → { brick: "red", exp: "3" }; other strings → { sign }
function normalise(part) {
  if (typeof part !== "string") return part;
  const [word, exp] = part.split("^");
  if (BRICK_TONES.includes(word)) return exp === undefined ? { brick: word } : { brick: word, exp };
  return { sign: part };
}

// Width of one part (pure, without drawing).
function partWidth(part, S) {
  if (part.brick) return S.w + (part.exp !== undefined ? S.exp : 0);
  if (part.block) return part.block[0] * S.q;
  if (part.exp !== undefined) return S.exp;
  if (part.top) return Math.max(rowWidth(part.top, S), rowWidth(part.bottom, S)) + S.gap * 2;
  if (part.space !== undefined) return part.space;
  return BRACKETS.includes(part.sign) ? S.bracket : S.sign;
}

// Width of a row in units of the viewBox (to place it before drawing it).
export function rowWidth(parts, S) {
  const list = parts.map(normalise);
  return list.reduce((sum, part) => sum + partWidth(part, S), 0) + S.gap * Math.max(0, list.length - 1);
}

// Draws a brick (studs, body) with its left edge at x and its middle at y, into parent; returns its <g>.
function drawBrick(D, x, y, w, h, tone, parent) {
  const g = D.el("g", { class: `bricks__piece bricks__piece--${tone}` }, parent);
  const studW = Math.round(w * 0.22), studH = Math.round(h * 0.36);
  for (const k of [1, 3]) {
    D.el("rect", { x: x + w * k / 4 - studW / 2, y: y - h / 2 - studH + 2, width: studW, height: studH, rx: 2, class: "bricks__stud" }, g);
  }
  D.el("rect", { x, y: y - h / 2, width: w, height: h, rx: 4, class: "bricks__body" }, g);
  return g;
}

// The line through a cancelled brick: from bottom left to top right, its length for drawing it bit by bit.
// Red by default; tone "dark" (black) where the bricks themselves are red: a color means one thing in an explanation.
function crossLine(D, item, tone) {
  const x1 = item.x - 4, y1 = item.y + item.h / 2 + 5, x2 = item.x + item.w + 4, y2 = item.y - item.h / 2 - 8;
  const line = D.el("line", { x1, y1, x2, y2, class: tone === "dark" ? "bricks__cross bricks__cross--dark" : "bricks__cross" }, item.node);
  return { line, length: Math.hypot(x2 - x1, y2 - y1) };
}

// a sign, an exponent (set as an exponent: smaller) or a count as a KaTeX label, its middle (an exponent: its left
// edge) at (x, y)
function text(D, value, x, y, kind, tone, parent) {
  const tex = kind === "exp" ? `\\scriptstyle ${toTex(value)}` : toTex(value);
  return texLabel(D, x, y, tex, { anchor: kind === "exp" ? "start" : "middle", tone: toneOf(tone, TEXT_TONES, "dark"), parent });
}

// Draws one part with its left edge at x, its middle at y. Returns the item (see brickRow).
function drawPart(D, part, x, y, S, parent, hidden) {
  const width = partWidth(part, S);
  const node = D.el("g", hidden ? { opacity: 0 } : {}, parent);
  const item = { node, x, y, width, cx: x + width / 2 };
  if (part.brick) {
    const tone = toneOf(part.brick, BRICK_TONES, "red");
    Object.assign(item, { kind: "brick", w: S.w, h: S.h, cx: x + S.w / 2, top: y - S.h / 2, bottom: y + S.h / 2 });
    item.piece = drawBrick(D, x, y, S.w, S.h, tone, node);
    if (part.exp !== undefined) item.exp = text(D, part.exp, x + S.w + 2, y - S.h / 2, "exp", part.expTone ?? "blue", node);
    if (part.gone) {
      item.piece.classList.add("is-gone");
      crossLine(D, item);
    }
  } else if (part.block) {
    const [cols, lines] = part.block;
    const q = S.q, y0 = y - lines * q / 2;
    const tone = typeof part.tone === "function" ? part.tone : () => part.tone;
    Object.assign(item, { kind: "block", top: y0, bottom: y0 + lines * q, cells: [] });
    for (let r = 0; r < lines; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const g = D.el("g", { class: `bricks__piece bricks__piece--${toneOf(tone(r, c), BRICK_TONES, "red")}` }, node);
        if (r === 0) {
          const studW = Math.round(q * 0.3), studH = Math.round(q * 0.225);
          for (const k of [0.27, 0.73]) {
            D.el("rect", { x: x + c * q + q * k - studW / 2, y: y0 - studH + 2, width: studW, height: studH, rx: 2, class: "bricks__stud" }, g);
          }
        }
        D.el("rect", { x: x + c * q, y: y0 + r * q, width: q, height: q, rx: 4, class: "bricks__body" }, g);
        row.push(g);
      }
      item.cells.push(row);
    }
  } else if (part.exp !== undefined) {
    item.kind = "exp";
    item.text = text(D, part.exp, x, y - S.h / 2, "exp", part.expTone ?? "blue", node);
  } else if (part.top) {
    const bar = D.el("line", { x1: x + S.gap / 2, y1: y, x2: x + width - S.gap / 2, y2: y, class: "bricks__bar" }, node);
    const top = layRow(D, part.top, x + width / 2, y - S.line, S, node, false);
    const bottom = layRow(D, part.bottom, x + width / 2, y + S.line, S, node, false);
    Object.assign(item, { kind: "fraction", bar, top, bottom });
  } else if (part.space !== undefined) {
    item.kind = "space";
  } else {
    item.kind = "sign";
    item.text = text(D, part.sign, x + width / 2, y, "sign", part.tone, node);
  }
  return item;
}

function layRow(D, parts, x, y, S, parent, hidden, anchor = "middle") {
  const list = parts.map(normalise);
  const width = rowWidth(list, S);
  const group = D.el("g", { class: "bricks" }, parent);
  const start = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  let left = start;
  const items = list.map(part => {
    const item = drawPart(D, part, left, y, S, group, hidden);
    left += item.width + S.gap;
    return item;
  });
  return { group, width, items, x: start, y };
}

// Draws a row of parts. Options: x, y (point of the anchor, y = middle of the bricks), size (the layout sheet),
// anchor ("start" | "middle" | "end"), hidden (every part starts with opacity 0, for show()), parent.
// Returns { group, width, x (left edge), y, items }; items[i] belongs to parts[i]:
//   { node (<g> of the part, fade it), kind ("brick" | "block" | "exp" | "fraction" | "sign" | "space"),
//     x (left), cx (middle of the brick), y, width; bricks: w, h, top, bottom, piece, exp;
//     blocks: top, bottom, cells[line][col] (<g> of each square brick); fractions: bar, top, bottom (rows) }
export function brickRow(D, parts, { x, y, size, anchor = "middle", hidden = false, parent } = {}) {
  return layRow(D, parts, x, y, size, parent, hidden, anchor);
}

// Rows of bricks as the picture of a step (S.board with a picture, sceneLines in katex-lines.js), one unit = 1 px.
// rows: lists of parts (see brickRow), drawn below each other at the heights ys (middle of the bricks); a row that
// starts with "=" (or with "·", a row going on) stands at the left edge, the others where the terms after the "=" begin. The picture is as wide as
// the widest row plus pad on each side and height high. step: the rows of the board ({} for the picture alone).
// Returns the rows of brickRow, hidden (fade them in with show).
export function pictureRows(D, board, rows, { size, ys, height, pad = 8, step = {}, options = {} }) {
  const isEquals = row => row[0] === "=" || row[0] === "·";
  const indent = rows.some(isEquals) ? partWidth(normalise("="), size) + size.gap : 0;
  const left = row => (isEquals(row) ? 0 : indent);
  const width = Math.ceil(Math.max(...rows.map(row => left(row) + rowWidth(row, size))) + 2 * pad);
  board(step, { ...options, picture: `0 0 ${width} ${height}` });
  return rows.map((row, i) => brickRow(D, row, { x: pad + left(row), y: ys[i], size, anchor: "start", hidden: true }));
}

// Fades in hidden items one after the other (items of a row, or a picked list).
export async function show(D, items, { ms = 320, pause = 120 } = {}) {
  for (const item of items) {
    await D.fadeIn(item.node, ms);
    if (pause) await D.wait(pause);
  }
}

// Fades several items in at the same time.
export const showTogether = (D, items, ms = 320) => Promise.all(items.map(item => D.fadeIn(item.node, ms)));

// Cancels bricks (items of kind "brick") at the same time: they turn faint and a line is drawn through them
// (tone: see crossLine).
export async function cancel(D, items, ms = 500, tone) {
  const lines = items.map(item => {
    item.piece.classList.add("is-gone");
    const { line, length } = crossLine(D, item, tone);
    line.setAttribute("stroke-dasharray", `${length} ${length}`);
    line.setAttribute("stroke-dashoffset", length);
    return { line, length };
  });
  await D.tween(ms, k => lines.forEach(({ line, length }) => line.setAttribute("stroke-dashoffset", length * (1 - k))));
}

// Numbers 1, 2, 3 … below bricks (to count them). Returns the label nodes; hidden: opacity 0.
export function counts(D, items, { dy = 30, start = 1, hidden = false, tone = "dark" } = {}) {
  return items.map((item, i) => {
    const node = text(D, String(start + i), item.cx, item.y + dy, "count", tone, item.node.parentNode);
    if (hidden) node.setAttribute("opacity", 0);
    return node;
  });
}

// Only the bricks of a row (to count or cancel them).
export const bricksOf = row => row.items.filter(item => item.kind === "brick");

// Parts of a chain of n bricks with · between them: factors(3) → ["red", "·", "red", "·", "red"]
export const factors = (n, tone = "red") => Array.from({ length: n }, (_, i) => (i ? ["·", tone] : [tone])).flat();

// n bricks in a bracket: ["(", "red", "·", "red", ")"]
export const bracket = (n, tone = "red") => ["(", ...factors(n, tone), ")"];

// Bracket groups joined by ·, perRow groups in one row; the first row starts with "=", every further row with "·".
export function groupRows(groups, perRow) {
  const rows = [];
  groups.forEach((group, i) => {
    if (i % perRow === 0) rows.push([i ? "·" : "=", ...group]);
    else rows[rows.length - 1].push("·", ...group);
  });
  return rows;
}

// Cancels the bricks of a fraction (item of kind "fraction") pair by pair: one above with one below, one after the other.
export async function cancelPairs(D, fraction, { ms = 520, pause = 250, tone } = {}) {
  const upper = bricksOf(fraction.top), lower = bricksOf(fraction.bottom);
  for (let i = 0; i < Math.min(upper.length, lower.length); i++) {
    await cancel(D, [upper[i], lower[i]], ms, tone);
    await D.wait(pause);
  }
}

// One row that the narrow phone stage breaks in two (sheet: narrow): on the PC first and second are one row, on the
// phone second is a row of its own. Works for rows of bricks and for rows of KaTeX pieces; a KaTeX row breaks before
// a sign: second starts with "=" (its own piece, so it stays in the column of the "=") or with "+ …".
export const breakRow = (M, first, second) => (M.narrow ? [first, second] : [[...first, ...second]]);

// ---------------------------------------------------------------------------------------------------------------
// The description of an explanation with bricks and formula rows. scenes: list of async (S) => …, each scene gets
//   S.D (tool box), S.M (layout sheet of this stage), S.lines(rows, { grey, long }) (rows with KaTeX, see
//   katex-lines.js; \st{blue}{…} in a text piece is the color of the stage; uncolored is black; grey: from row 2 on,
//   everything uncolored is grey, off by default), S.board(step, options) (the step in the layout of the solution
//   stage, sceneLines in katex-lines.js: { top, op, lines, result, final } as rows; options grey, picture, beside;
//   with a picture the scene then draws its bricks into it as before, in units of the picture = px), S.cheer().
// pc, phone: the layout sheets, without the size of the stage: brickExplanation adds it from STAGE_SIZE
// (M.stage = [width, height]; the phone also gets its viewBox).
export function brickExplanation(scenes, { accent, pc = {}, phone = {} }) {
  const sheet = (M, { width, height }) => ({ ...M, stage: [width, height] });
  const run = M => scenes.map(scene => ({
    run: D => scene({
      D, M,
      lines: (rows, { grey = false, long = false } = {}) => katexLines(D, { width: M.stage[0], height: M.stage[1] },
        rows.map(row => row.map(piece => color(D, piece))), { long, isGrey: i => grey && i > 0 }),
      board: (step, options) => sceneLines(D, step, options),
      cheer: () => D.cheer()
    })
  }));
  return { accent, scenes: run(sheet(pc, STAGE_SIZE.pc)),
    phone: { viewBox: viewBoxOf(STAGE_SIZE.phone), scenes: run(sheet(phone, STAGE_SIZE.phone)) } };
}

// \st{word} → color of the stage, in text pieces and colored pieces of a row
function color(D, piece) {
  if (typeof piece === "string") return stageColors(D.svg, piece);
  if (Array.isArray(piece)) return [piece[0], stageColors(D.svg, piece[1])];
  return piece;
}
