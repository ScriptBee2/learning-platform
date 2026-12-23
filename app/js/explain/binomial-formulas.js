import { brickExplanation, brickRow, cancel } from "./bricks.js";
import { texLabel, toTex } from "./katex-lines.js";
// The three binomial formulas with a square of bricks (module basics), one example through the whole card: a = 3 and
// b = 1 bricks. Overview: the square of side a + b in its four parts and the three formulas, their parts in the colors
// of the picture. Then one step for the 1st formula (the square of side a + b split into its four parts), three steps
// for the 2nd (from the square a² the column ab and the row ab are taken away, so the corner b² goes twice; it comes
// back once) and two for the 3rd (the rectangle a + b high and a − b wide; its strip at the bottom laid upright on the
// right: the square a² without the corner b²).
// Colors (the same in picture, rows and cards): square a² blue, rectangles ab yellow, corner b² green, the side
// a − b and the square (a − b)² orange, the side a + b purple; minus red (a red line through the bricks taken away;
// no brick here is red). Other side labels are black (also a − b where the column is taken away: never purple next to
// blue or orange next to yellow in one step).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the picture of the step
// beside the rows on the PC, above them on the phone (units of the picture = px).
// q: edge of a brick; pad: margin of the picture; room: room for the side labels left of and above the bricks
// (short: left of the bricks, when the labels there are single letters);
// dim: distance of a dimension line from the bricks (above them: from their studs) and of its label from the line.
// overview: q and room of its square, gap below it, the distance of the formula rows, the width of the picture
const PC = { q: 36, pad: 8, room: 72, short: 36, dim: { gap: 8, label: 18 }, arrow: 56, beside: true,
  overview: { q: 28, room: 40, gap: 14, line: 54, width: 380 } };
const PHONE = { q: 30, pad: 6, room: 66, short: 32, dim: { gap: 6, label: 17 }, arrow: 44, beside: false,
  overview: { q: 26, room: 36, gap: 12, line: 50, width: 330 } };

const STUD = 0.225;   // height of the studs of a block, in bricks (as in bricks.js)
const A = 3, B = 1;   // the example: a = 3 bricks, b = 1 brick

// size of a picture with a block of cols × lines bricks (and more room to the right)
const sizeOf = (M, cols, lines, extra = 0, left = M.room) =>
  [Math.ceil(M.pad * 2 + left + cols * M.q + extra), Math.ceil(M.pad * 2 + M.room + lines * M.q)];

// a block of cols × lines square bricks, top left corner at (x0, y0); tone(line, col) → color word.
// Returns the cells as items for cancel() in bricks.js: { node, piece, x (left), y (middle), w, h }.
function block(D, M, cols, lines, tone, x0, y0) {
  const q = M.q;
  const size = { w: q, h: q, gap: 0, sign: 0, bracket: 0, exp: 0, q, line: 0 };
  const drawn = brickRow(D, [{ block: [cols, lines], tone }], { x: x0, y: y0 + lines * q / 2, size, anchor: "start" }).items[0];
  return drawn.cells.map((row, r) => row.map((g, c) => ({ node: g, piece: g, x: x0 + c * q, y: y0 + r * q + q / 2, w: q, h: q })));
}
const recolor = (cell, tone) => cell.node.setAttribute("class", "bricks__piece bricks__piece--" + tone);

// dimension line with its label along one side: "top" (from x1 to x2 above the bricks at y) or "left" (from y1 to y2
// left of the bricks at x); tone of the label (default black)
function dim(D, M, side, from, to, at, label, tone) {
  const g = D.el("g");
  const { gap, label: off } = M.dim, mid = (from + to) / 2;
  if (side === "top") {
    const y = at - M.q * STUD - gap;
    D.el("line", { x1: from + 2, y1: y, x2: to - 2, y2: y, class: "measure", "stroke-width": 1.5 }, g);
    texLabel(D, mid, y - off, toTex(label), { tone, parent: g });
  } else {
    const x = at - gap;
    D.el("line", { x1: x, y1: from + 2, x2: x, y2: to - 2, class: "measure", "stroke-width": 1.5 }, g);
    texLabel(D, x - 6, mid, toTex(label), { anchor: "end", tone, parent: g });
  }
  return g;
}

// a second red line through a brick (bottom right to top left): the brick is taken away twice
function secondCross(D, item) {
  return D.el("line", { x1: item.x - 4, y1: item.y - item.h / 2 - 8, x2: item.x + item.w + 4, y2: item.y + item.h / 2 + 5, class: "bricks__cross" }, item.node);
}

// a brick taken away at once (faint, red line), as cancel() in bricks.js leaves it
function crossed(D, item) {
  item.node.classList.add("is-gone");
  D.el("line", { x1: item.x - 4, y1: item.y + item.h / 2 + 5, x2: item.x + item.w + 4, y2: item.y - item.h / 2 - 8, class: "bricks__cross" }, item.node);
}

// grey outline where a brick was
const ghost = (D, item) => D.el("rect", { x: item.x, y: item.y - item.h / 2, width: item.w, height: item.h, rx: 4, class: "area-ghost", "stroke-width": 1.5 });

// the colors of the square of side a + b: a² blue, the rectangles ab yellow, the corner b² green
const parts = (r, c) => (r < A && c < A ? "blue" : r >= A && c >= A ? "green" : "yellow");

// The square of the 2nd formula: a = 3 bricks, blue; stage 1: the column on the right yellow (the step crosses it out).
// Returns the cells, the column, the row at the bottom, the corner and the places of the dimension lines.
function minusSquare(D, M, stage) {
  const x0 = M.pad + M.room, y0 = M.pad + M.room, q = M.q;
  const cells = block(D, M, A, A, () => "blue", x0, y0);
  const column = cells.map(row => row[A - 1]), bottom = cells[A - 1], corner = cells[A - 1][A - 1];
  if (stage >= 1) column.forEach(cell => recolor(cell, "yellow"));
  return { x0, y0, q, cells, column, bottom, corner,
    side: x0 + A * q, foot: y0 + A * q, cut: x0 + (A - B) * q, low: y0 + (A - B) * q };
}

// a picture of size [width, height] on the board, with the rows of the step
// (grey: unmarked parts of the task on top grey; false when the step looks at the whole task)
const boardWith = (board, M, step, [width, height], grey = true) =>
  board(step, { grey, picture: `0 0 ${width} ${height}`, beside: M.beside });

export default brickExplanation([
  // Overview: the square of side a + b in its parts, below it the three formulas, a² blue, 2ab yellow, b² green
  async ({ D, M, board, cheer }) => {
    const rows = [
      "\\text{1.}\\quad (a + b)^2 = \\st{blue}{a^2} + \\st{yellow}{2ab} + \\st{green}{b^2}",
      "\\text{2.}\\quad (a - b)^2 = \\st{blue}{a^2} - \\st{yellow}{2ab} + \\st{green}{b^2}",
      "\\text{3.}\\quad (a + b)(a - b) = \\st{blue}{a^2} - \\st{green}{b^2}"
    ];
    const V = { ...M, ...M.overview }, n = A + B, q = V.q;
    const square = V.pad + V.room + n * q + V.gap;            // below the square
    // phone: the formulas are the rows of the step (the stage switches between picture and rows), the picture only
    // the square
    const split = !M.beside;
    const { line } = V, width = split ? 2 * (V.pad + V.room) + n * q : V.width;
    const height = split ? square - V.gap + V.pad : square + rows.length * line;
    // number | left side | "=" and right side, each in its own column
    const table = "\\begin{alignedat}{2}" +
      rows.map(row => "&" + row.replace("\\quad", "\\quad &").replace(" = ", " &= ")).join("\\\\") + "\\end{alignedat}";
    board(split ? { top: table } : {}, { picture: `0 0 ${width} ${height}`, long: split });
    const x0 = width / 2 - n * q / 2, y0 = V.pad + V.room;
    block(D, V, n, n, parts, x0, y0);
    dim(D, V, "top", x0, x0 + A * q, y0, "a");
    dim(D, V, "top", x0 + A * q, x0 + n * q, y0, "b");
    dim(D, V, "left", y0, y0 + A * q, x0, "a");
    dim(D, V, "left", y0 + A * q, y0 + n * q, x0, "b");
    await D.wait(500);
    for (const [i, tex] of (split ? [] : rows).entries()) {
      const label = texLabel(D, M.pad, square + line / 2 + i * line, tex, { anchor: "start", hidden: true });
      await D.fadeIn(label, 380);
      await D.wait(200);
    }
    cheer();
  },
  // 1st formula: the square of side a + b split into a², two rectangles ab and the corner b²
  async ({ D, M, board, cheer }) => {
    const n = A + B, size = sizeOf(M, n, n);
    boardWith(board, M, {
      top: ["(a + b)²"],
      lines: [["= ", ["blue", "a²"], " + ", ["yellow", "ab"], " + ", ["yellow", "ab"], " + ", ["green", "b²"]]],
      result: [["blue", "a²"], " + ", ["yellow", "2ab"], " + ", ["green", "b²"]]
    }, size, false);
    const x0 = M.pad + M.room, y0 = M.pad + M.room, q = M.q, cut = A * q;
    const cells = block(D, M, n, n, () => "blue", x0, y0);
    dim(D, M, "top", x0, x0 + cut, y0, "a");
    dim(D, M, "top", x0 + cut, x0 + n * q, y0, "b");
    dim(D, M, "left", y0, y0 + cut, x0, "a");
    dim(D, M, "left", y0 + cut, y0 + n * q, x0, "b");
    await D.wait(700);
    for (const color of ["yellow", "green"]) {
      cells.forEach((row, r) => row.forEach((cell, c) => parts(r, c) === color && recolor(cell, color)));
      await D.wait(600);
    }
    cheer();
  },
  // 2nd formula: from the square a² the column on the right (a high, b wide) is taken away; the goal side a − b black
  async ({ D, M, board, cheer }) => {
    boardWith(board, M, {
      top: [["blue", "a²"]],
      lines: [[["yellow", "a · b"], "=", ["yellow", "ab"]]],
      result: [["blue", "a²"], ["red", " − "], ["yellow", "ab"]]
    }, sizeOf(M, A, A));
    const S = minusSquare(D, M, 0);
    dim(D, M, "top", S.x0, S.cut, S.y0, "a − b");
    dim(D, M, "top", S.cut, S.side, S.y0, "b");
    dim(D, M, "left", S.y0, S.foot, S.x0, "a");
    await D.wait(700);
    S.column.forEach(cell => recolor(cell, "yellow"));
    await D.wait(600);
    await cancel(D, S.column);
    cheer();
  },
  // 2nd formula: the row at the bottom (again a long) is taken away; the corner is crossed out a second time
  async ({ D, M, board, cheer }) => {
    boardWith(board, M, {
      top: ["a² − ab"],
      lines: [[["yellow", "b · a"], "=", ["yellow", "ab"]], [["yellow", "ab + ab"], "=", ["yellow", "2ab"]]],
      result: [["blue", "a²"], ["red", " − "], ["yellow", "2ab"]]
    }, sizeOf(M, A, A));
    const S = minusSquare(D, M, 1);
    S.column.forEach(cell => crossed(D, cell));
    dim(D, M, "top", S.x0, S.side, S.y0, "a");
    dim(D, M, "left", S.y0, S.low, S.x0, "a − b");
    dim(D, M, "left", S.low, S.foot, S.x0, "b");
    await D.wait(700);
    S.bottom.slice(0, -1).forEach(cell => recolor(cell, "yellow"));
    await D.wait(600);
    await cancel(D, S.bottom.slice(0, -1));
    const line = secondCross(D, S.corner);
    line.setAttribute("opacity", 0);
    await D.fadeIn(line, 500);
    cheer();
  },
  // 2nd formula: the corner was taken away twice but is there only once, so it comes back once; (a − b)² is left
  async ({ D, M, board, cheer }) => {
    boardWith(board, M, {
      top: ["a² − 2ab"],
      lines: [["a² − 2ab", ["green", " + b²"]]],
      result: [["orange", "(a − b)²"], " = a² − 2ab + b²"]
    }, sizeOf(M, A, A));
    const S = minusSquare(D, M, 0);
    const strips = [...S.column.slice(0, -1), ...S.bottom.slice(0, -1)];
    // the strips are gone: only a grey outline is left where they were
    for (const cell of strips) {
      cell.node.setAttribute("opacity", 0);
      ghost(D, cell);
    }
    recolor(S.corner, "green");
    crossed(D, S.corner);
    const twice = secondCross(D, S.corner);
    dim(D, M, "top", S.x0, S.cut, S.y0, "a − b", "orange");
    dim(D, M, "left", S.y0, S.low, S.x0, "a − b", "orange");
    await D.wait(900);
    // one of the two lines goes: the corner is taken away once only, like the other bricks of the strips
    await D.fadeOut(twice, 600);
    await D.wait(400);
    S.cells.slice(0, A - B).forEach(row => row.slice(0, A - B).forEach(cell => recolor(cell, "orange")));
    cheer();
  },
  // 3rd formula: the rectangle a + b high (purple) and a − b wide (orange): 4 · 2 = 8 places of bricks
  async ({ D, M, board, cheer }) => {
    const c = A - B, n = A + B, q = M.q;
    boardWith(board, M, {
      top: [["purple", "(a + b)"], ["orange", "(a − b)"]],
      lines: [[["purple", "(a + b)"], ["orange", "(a − b)"], "=", ["purple", "4"], " · ", ["orange", "2"]], ["= ", ["purple", "8"]]],
      result: [["purple", "8"]]
    }, sizeOf(M, c, n), false);
    const x0 = M.pad + M.room, y0 = M.pad + M.room;
    // only the shape: grey outlines of the bricks (the colors of a² and the strip come in the next step)
    for (let r = 0; r < n; r++) for (let col = 0; col < c; col++) ghost(D, { x: x0 + col * q, y: y0 + r * q + q / 2, w: q, h: q });
    dim(D, M, "top", x0, x0 + c * q, y0, "a − b", "orange");
    dim(D, M, "left", y0, y0 + n * q, x0, "a + b", "purple");
    await D.wait(500);
    cheer();
  },
  // 3rd formula: the strip at the bottom of the rectangle (b high) is laid upright on the right: the square a²
  // without the corner b²
  async ({ D, M, board, cheer }) => {
    const c = A - B, n = A + B, q = M.q;
    const [width, height] = sizeOf(M, c, n, M.arrow + M.short + A * q, M.short);
    board({
      top: ["(a + b)(a − b)"],
      lines: [["= ", ["blue", "a · a"], " − ", ["green", "b · b"]]],
      final: ["a² − b²"]
    }, { picture: `0 0 ${width} ${height}` });
    const x0 = M.pad + M.short, y0 = M.pad + M.room;
    // before: the rectangle, its strip at the bottom yellow
    block(D, M, c, n, r => (r >= A ? "yellow" : "blue"), x0, y0);
    dim(D, M, "top", x0, x0 + c * q, y0, "a − b");
    dim(D, M, "left", y0, y0 + A * q, x0, "a");
    dim(D, M, "left", y0 + A * q, y0 + n * q, x0, "b");
    const x1 = x0 + c * q + M.arrow + M.short;
    const arrow = texLabel(D, x0 + c * q + M.arrow / 2, y0 + n * q / 2, "\\longrightarrow", { hidden: true });
    // after: the same bricks, the strip upright on the right, the corner b² missing
    const after = D.el("g", { opacity: 0 });
    const rest = block(D, M, c, A, () => "blue", x1, y0);
    const strip = block(D, M, B, c, () => "yellow", x1 + c * q, y0);
    for (const cell of [...rest.flat(), ...strip.flat()]) after.append(cell.node.closest(".bricks"));
    const corner = D.el("rect", { x: x1 + c * q, y: y0 + c * q, width: q, height: q, class: "area-ghost", "stroke-width": 1.5 }, after);
    texLabel(D, x1 + c * q + q / 2, y0 + c * q + q / 2, "b^2", { tone: "green", parent: after });
    corner.setAttribute("stroke-dasharray", "5 4");
    after.append(dim(D, M, "top", x1, x1 + A * q, y0, "a"), dim(D, M, "left", y0, y0 + A * q, x1, "a"));
    await D.wait(700);
    await D.fadeIn(arrow, 400);
    await D.fadeIn(after, 600);
    cheer();
  }
], { accent: "red", pc: PC, phone: PHONE });
