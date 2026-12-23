import { bracket, brickExplanation, bricksOf, counts, groupRows, pictureRows, show, showTogether } from "./bricks.js";
// Power of a power. One task through the whole card: (2²)³ (the example of the rule card). Overview: the bricks
// (red²)³ = (red · red) · (red · red) · (red · red) = red⁶, the six bricks counted. Then the exponents multiplied,
// the power worked out, and all steps together in one piece.
// Colors: base red (the brick), the exponent inside the bracket and the new exponent blue (bricks per bracket, the
// exponent of the base), the exponent outside green (how many brackets), the power being worked out purple (as in
// order-of-operations); the counting numbers are black.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px); the other scenes are rows, the last ends in the box.
// One layout sheet per stage: bricks (see bricks.js), groups: bracket groups in one row (the phone breaks the long
// row), y of the rows of the picture, its height, distance of the counting numbers.
const PC = {
  bricks: { w: 28, h: 16, gap: 6, sign: 18, bracket: 10, exp: 12, q: 24, line: 30 },
  groups: 3, ys: [26, 96, 166], height: 190, count: 26
};
const PHONE = {
  bricks: { w: 28, h: 16, gap: 5, sign: 16, bracket: 9, exp: 11, q: 24, line: 30 },
  groups: 1, ys: [22, 82, 142, 202, 266], height: 284, count: 24
};

// base red, inside exponent blue, outside exponent green
const task = "\\left(\\st{red}{2}^{\\st{blue}{2}}\\right)^{\\st{green}{3}}";
const power = n => `\\st{red}{2}^{\\st{blue}{${n}}}`;

export default brickExplanation([
  // overview: (red²)³ as three bracket groups of two bricks, counted
  async ({ D, M, board, cheer }) => {
    const middle = groupRows([bracket(2), bracket(2), bracket(2)], M.groups);
    const rows = pictureRows(D, board, [
      ["(", { brick: "red", exp: "2" }, ")", { exp: "3", expTone: "green" }],
      ...middle,
      ["=", "red^6"]
    ], { size: M.bricks, ys: M.ys, height: M.height });
    await showTogether(D, rows[0].items, 400);
    await D.wait(400);
    // one bracket group after the other: (red · red), three times
    for (const row of rows.slice(1, -1)) {
      const items = row.items;
      for (let k = 0; k < items.length; k += 6) {
        await show(D, [items[k]], { ms: 240, pause: 0 });
        await showTogether(D, items.slice(k + 1, k + 6), 420);
        await D.wait(300);
      }
    }
    let start = 1;
    for (const row of rows.slice(1, -1)) {
      const numbers = counts(D, bricksOf(row), { dy: M.count, start, hidden: true });
      start += numbers.length;
      for (const number of numbers) {
        await D.fadeIn(number, 220);
        await D.wait(120);
      }
    }
    await D.wait(300);
    await show(D, rows[rows.length - 1].items);
    cheer();
  },
  // the exponents multiplied, the base stays
  async ({ board, cheer }) => {
    board({
      top: [task],
      lines: [[task, "=", "\\st{red}{2}^{\\st{blue}{2} · \\st{green}{3}}"], [`= ${power(6)}`]],
      result: [power(6)]
    }, { grey: true });
    cheer();
  },
  // the power worked out
  async ({ board, cheer }) => {
    board({
      top: ["\\st{purple}{2^6}"],
      lines: [["\\st{purple}{2^6}", "=", "\\st{purple}{2 · 2 · 2 · 2 · 2 · 2}"], ["= \\st{purple}{64}"]],
      result: ["\\st{purple}{64}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (inner exponent on top, outer exponent, the power worked out); the base stays black here (three
  // rows, its card word is bold)
  async ({ board, cheer }) => {
    board({
      top: ["\\left(2^{\\st{blue}{2}}\\right)^3"],
      lines: [["= 2^{2 · \\st{green}{3}}"], ["= \\st{purple}{2^6}"]],
      final: ["64"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
