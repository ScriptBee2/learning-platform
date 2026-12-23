import { brickExplanation } from "./bricks.js";
import { katexLines, texLabel, textTex, toTex } from "./katex-lines.js";
// What is a root? Picture language of the rule cards (tools/images/math.py, „Roots“): square bricks joined into
// blocks; here bricks are counts. A 4 × 4 block is 16 (a square), 4 bricks in a row are 4 (its side). The root
// looks for the side of the square. All bricks red, like the rule cards.
// One task through the whole card: √16. Overview: √(4 × 4 block) = 4 bricks. Then 16 written as side times side
// (4 · 4), the root taken (the factor that stands twice), and all steps together in one piece.
// Colors: the number under the root red (like the bricks), taking the root green.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (rootPicture, units = px); the other scenes are rows, the last ends in the box.
// This file also holds the drawing of the bricks for the other root cards (rootPicture) and for simplify-roots-*
// (rootExplanation).
// One layout sheet per stage for rootExplanation (simplify-roots-*): PC landscape (600 × 340), phone portrait
// (260 × 270). Colors only from classes (root-brick … in css/engine/explainer.css). Signs, numbers and notes are KaTeX
// labels (texLabel in katex-lines.js). The cards of the roots themselves draw with rootPicture (below) into the
// picture of a step.
const PC = { width: 600, height: 340, margin: 16, q: 40, rowGap: 30 };
const PHONE = { viewBox: "0 0 260 270", width: 260, height: 270, margin: 10, q: 30, rowGap: 18, phone: true };

// Path of a drawn root sign: hook starting at x (on the middle line mid), tick down to mid + down, bar at mid − up
// up to right; s scales the hook (1 = a brick edge of 40). Shared with simplify-roots-even-power (sign over bricks).
export function rootSignPath(x, mid, { s, up, down, right }) {
  const hook = 34 * s;
  return `M ${x} ${mid + 4 * s} L ${x + 10 * s} ${mid - 2 * s} L ${x + 22 * s} ${mid + down} L ${x + hook} ${mid - up} L ${right} ${mid - up}`;
}

// fraction as a piece of a calculation row, for simplify-roots-quotient and simplify-roots-rationalise
export { fr } from "./katex-lines.js";

// Parts of a row: { w, up, down, draw(D, parent, x, mid) }. up/down: how far the part reaches above/below the
// middle of its row. All sizes grow with the edge q of a brick (s = q / 40, like the rule cards); font: size of the
// signs (in a picture of a step the labels have the fixed size of the rows, LABEL_FONT).
function parts(q, font = Math.round(1.05 * q)) {
  const s = q / 40;
  const gap = 0.4 * q;
  const size = font;
  const WIDTH = { "=": 0.62, "·": 0.32, ":": 0.32 };
  const char = text => {
    const w = [...text].reduce((sum, c) => sum + (WIDTH[c] ?? 0.58), 0) * size;
    return { w, up: 0.4 * size, down: 0.4 * size,
      draw: (D, parent, x, mid) => texLabel(D, x + w / 2, mid, toTex(text), { parent }) };
  };
  // block of cols × lines square bricks, studs only on the top line. tone: a color word of the bricks of bricks.js
  // (bricks__piece--…), to tell two parts of a picture apart; without it the red bricks of the rule cards
  const block = (cols, lines, tone) => ({
    w: cols * q, up: lines * q / 2 + 0.175 * q, down: lines * q / 2, cols, lines,
    draw(D, holder, x, mid) {
      const parent = tone ? D.el("g", { class: `bricks__piece bricks__piece--${tone}` }, holder) : holder;
      const [stud, body] = tone ? ["bricks__stud", "bricks__body"] : ["root-brick__stud", "root-brick"];
      const y0 = mid - lines * q / 2;
      for (let c = 0; c < cols; c++) {
        for (const k of [0.27, 0.73]) {
          D.el("rect", { x: x + c * q + q * k - 0.15 * q, y: y0 - 0.175 * q, width: 0.3 * q, height: 0.225 * q, rx: 2 * s, class: stud }, parent);
        }
      }
      for (let r = 0; r < lines; r++) {
        for (let c = 0; c < cols; c++) {
          D.el("rect", { x: x + c * q, y: y0 + r * q, width: q, height: q, rx: 4 * s, class: body }, parent);
        }
      }
    }
  });
  const width = list => list.reduce((sum, p) => sum + p.w, 0) + gap * (list.length - 1);
  const drawAll = (D, parent, list, x, mid) => {
    for (const p of list) {
      p.draw(D, parent, x, mid);
      x += p.w + gap;
    }
  };
  // root sign over parts (drawn, because it stretches over its content)
  const root = (...inside) => {
    const hook = 34 * s;
    const inner = width(inside);
    const up = Math.max(...inside.map(p => p.up)) + 10 * s;
    const down = Math.max(...inside.map(p => p.down)) + 4 * s;
    const w = hook + 8 * s + inner + 8 * s;
    return { w, up, down,
      draw(D, parent, x, mid) {
        D.el("path", { d: rootSignPath(x, mid, { s, up, down, right: x + w }), class: "root-sign" }, parent);
        drawAll(D, parent, inside, x + hook + 8 * s, mid);
      } };
  };
  // fraction: top over bottom, bar on the middle
  const fraction = (top, bottom) => {
    const pad = 0.3 * q;
    const w = Math.max(top.w, bottom.w) + 0.5 * q;
    return { w, up: top.up + top.down + pad, down: bottom.up + bottom.down + pad,
      draw(D, parent, x, mid) {
        D.el("line", { x1: x, y1: mid, x2: x + w, y2: mid, class: "root-bar" }, parent);
        top.draw(D, parent, x + (w - top.w) / 2, mid - pad - top.down);
        bottom.draw(D, parent, x + (w - bottom.w) / 2, mid + pad + bottom.up);
      } };
  };
  // exponent after a bracket: small, at the top right, close to the bracket
  // tone: color word of the stage (default black)
  const exp = (text, tone) => {
    const w = 0.6 * size;
    return { w: w - 0.5 * gap, up: 0.6 * q + 0.5 * size, down: 0,
      draw: (D, parent, x, mid) => texLabel(D, x - 0.5 * gap, mid - 0.6 * q, `\\scriptstyle ${toTex(text)}`, { anchor: "start", tone, parent }) };
  };
  // bracket as tall as its content: tall "Bigg" (around a block of two lines), "big" (around a row of bricks)
  const paren = (text, tall) => {
    const w = 0.5 * size;
    const half = (tall === "Bigg" ? 1.2 : 0.6) * size;
    return { w, up: half, down: half,
      draw: (D, parent, x, mid) => texLabel(D, x + w / 2, mid, `\\${tall}${text}`, { parent }) };
  };
  return { q, gap, char, block, row: (n, tone) => block(n, 1, tone), root, fraction, exp, paren, width, eq: () => ({ ...char("="), isEq: true }), times: () => char("·") };
}

// Rows of parts below each other, centred on the stage; a row that starts with „=“ puts it below the first „=“
// of the first row (only „=“ made with eq() lines up). rowsOf(P, M) → [[part, …], …]. The bricks shrink until everything fits the stage.
// Each part fades in after the other. Returns { rows: [[{ part, node, x, mid }]], P }.
async function picture(D, M, rowsOf, { pace = 1 } = {}) {
  let P, rows, layout;
  for (let q = M.q; q >= 10; q -= 1) {
    P = parts(q);
    rows = rowsOf(P, M);
    layout = place(P, rows, M.rowGap);
    if (layout.w <= M.width - 2 * M.margin && layout.h <= M.height - 2 * M.margin) break;
  }
  const drawn = drawRows(D, P, rows, layout, { left: (M.width - layout.w) / 2, top: (M.height - layout.h) / 2, rowGap: M.rowGap });
  await fadeRows(D, drawn, pace);
  return { rows: drawn, P };
}

// Draws the rows (hidden) with the layout of place: left, top: corner of the layout; a row that is not aligned at
// „=“ is centred in it. Returns [[{ part, node, x, mid }]].
function drawRows(D, P, rows, layout, { left, top, rowGap }) {
  const drawn = [];
  for (const [i, row] of rows.entries()) {
    const info = layout.rows[i];
    const mid = top + info.up;
    let x = info.aligned ? left + layout.left - info.left : left + (layout.w - info.w) / 2;
    const placed = [];
    for (const part of row) {
      const node = D.el("g", { opacity: 0 });
      part.draw(D, node, x, mid);
      placed.push({ part, node, x, mid });
      x += part.w + P.gap;
    }
    drawn.push(placed);
    top += info.up + info.down + rowGap;
  }
  return drawn;
}

// each part fades in after the other
async function fadeRows(D, drawn, pace = 1) {
  for (const placed of drawn) {
    for (const { node } of placed) {
      await D.fadeIn(node, 320 * pace);
      await D.wait(140 * pace);
    }
  }
}

// Root pictures as the picture of a step (S.board of brickExplanation, sceneLines in katex-lines.js; one unit = 1 px):
// rowsOf(P) → rows of parts (see parts), laid out with the brick edge q of the layout sheet, the signs in the size of
// the rows. The picture is as wide as the widest row and as high as all rows, plus pad around; the parts fade in one
// after the other. sheet: { q, rowGap, pad }. Returns { rows, P }.
const LABEL_FONT = 24;
export async function rootPicture(D, board, rowsOf, { q, rowGap, pad = 10 }, { pace = 1 } = {}) {
  const P = parts(q, LABEL_FONT);
  const rows = rowsOf(P);
  const layout = place(P, rows, rowGap);
  const width = Math.ceil(layout.w + 2 * pad), height = Math.ceil(layout.h + 2 * pad);
  board({}, { picture: `0 0 ${width} ${height}` });
  const drawn = drawRows(D, P, rows, layout, { left: pad, top: pad, rowGap });
  await fadeRows(D, drawn, pace);
  return { rows: drawn, P };
}

// size of the rows; left: distance from the row start to its first „=“ (aligned rows only)
function place(P, rows, rowGap) {
  const info = rows.map((row, i) => {
    const w = P.width(row);
    const up = Math.max(...row.map(p => p.up));
    const down = Math.max(...row.map(p => p.down));
    const at = row.findIndex(p => p.isEq);
    const left = at < 0 ? 0 : P.width(row.slice(0, at)) + (at > 0 ? P.gap : 0);
    return { w, up, down, left, aligned: at >= 0 && (i === 0 || at === 0) };
  });
  const aligned = info.filter(r => r.aligned);
  const left = Math.max(0, ...aligned.map(r => r.left));
  const right = Math.max(0, ...aligned.map(r => r.w - r.left));
  const w = Math.max(left + right, ...info.filter(r => !r.aligned).map(r => r.w));
  const h = info.reduce((sum, r) => sum + r.up + r.down, 0) + rowGap * (rows.length - 1);
  return { w, h, left, rows: info };
}

// Calculation rows with KaTeX (katex-lines.js), all dark, only the colored pieces are marked (color words of katex-lines).
// Pieces may hold TeX; a root around a colored piece is split: "\\sqrt{", ["red", "16"], "}" (works because no
// row is grey: katex-lines wraps every piece of a grey row on its own).
function lines(D, M, rows, { long = false } = {}) {
  return katexLines(D, { width: M.width, height: M.height }, rows, { long });
}

// The description of a root explanation. Each scene gets R: picture(rowsOf, options), lines(rows, options),
// note(text, x, y), cheer(), phone (true on the phone stage), D
export function rootExplanation(sceneList) {
  const run = M => sceneList.map(scene => ({
    run: D => scene({
      picture: (rowsOf, options) => picture(D, M, rowsOf, options),
      lines: (rows, options) => lines(D, M, rows, options),
      note: (text, x, y) => texLabel(D, x, y, textTex(text), { hidden: true }),
      cheer: () => D.cheer(),
      phone: Boolean(M.phone),
      D
    })
  }));
  return { accent: "purple", scenes: run(PC), phone: { viewBox: PHONE.viewBox, scenes: run(PHONE) } };
}


// layout sheets of this card: edge of a brick, gap between rows of the picture
const SHEET = { pc: { root: { q: 34, rowGap: 24 } }, phone: { root: { q: 26, rowGap: 18 } } };

export default brickExplanation([
  // overview: the root of the 4 × 4 block is its side, 4 bricks
  async ({ D, M, board, cheer }) => {
    await rootPicture(D, board, P => [[P.root(P.block(4, 4)), P.eq(), P.row(4)]], M.root);
    cheer();
  },
  // 16 as side times side
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\st{red}{16}}"],
      lines: [["\\st{red}{16}", "=", "\\st{red}{4 · 4}"]],
      result: ["\\sqrt{\\st{red}{4 · 4}}"]
    }, { grey: true });
    cheer();
  },
  // the root: the factor that stands twice
  async ({ board, cheer }) => {
    board({
      top: ["\\st{green}{\\sqrt{4 · 4}}"],
      lines: [["\\st{green}{\\sqrt{4 · 4}}", "=", "\\st{green}{4}"]],
      result: ["\\st{green}{4}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\st{red}{16}}"],
      lines: [["= \\st{green}{\\sqrt{4 · 4}}"]],
      final: ["4"]
    });
    cheer();
  }
], { accent: "purple", ...SHEET });
