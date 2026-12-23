import { bracket, brickExplanation, brickRow, bricksOf, counts, groupRows, rowWidth, show, showTogether } from "./bricks.js";
// Same base, product. One task through the whole card: 2³ · 2² (the example of the rule card). Overview: the bricks
// red³ · red² = (red · red · red) · (red · red) = red⁵, the five bricks counted. Then the exponents added, the power
// worked out, and all steps together in one piece.
// Colors: base red (the brick), exponents blue, the power being worked out purple (as in order-of-operations).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks, drawn into the picture of the step; the other scenes are rows, the last ends in the box.
// One layout sheet per stage: PC landscape, phone portrait. picture: size of the picture (units = px), the rows of
// bricks in it; groups: how many bracket groups stand in one row (the phone breaks the long row).
const PC = {
  picture: [460, 215],
  bricks: { w: 34, h: 18, gap: 8, sign: 22, bracket: 12, exp: 14, q: 26, line: 36 },
  rows: [30, 105, 190], groups: 2, count: 26
};
const PHONE = {
  picture: [300, 300],
  bricks: { w: 28, h: 16, gap: 5, sign: 20, bracket: 10, exp: 12, q: 24, line: 30 },
  rows: [24, 96, 168, 270], groups: 1, count: 26
};

// base red, exponent blue (in the rows as \\st{…}{…})
const power = n => `\\st{red}{2}^{\\st{blue}{${n}}}`;
const task = `${power(3)} · ${power(2)}`;

export default brickExplanation([
  async ({ D, M, board, cheer }) => {
    const [width, height] = M.picture;
    board({}, { picture: `0 0 ${width} ${height}` });
    const S = M.bricks;
    // the rows of the bracket groups: "=" before the first, "·" before each further row
    const middle = groupRows([bracket(3), bracket(2)], M.groups);
    const widest = Math.max(...middle.map(parts => rowWidth(parts, S)));
    const x = width / 2 - widest / 2;                         // where the "=" stand
    const term = x + S.sign + S.gap;                          // where the terms start
    const y = M.rows;
    const task = brickRow(D, ["red^3", "·", "red^2"], { x: term, y: y[0], size: S, anchor: "start", hidden: true });
    await showTogether(D, task.items, 400);
    await D.wait(400);
    let start = 1;
    for (const [i, parts] of middle.entries()) {
      const row = brickRow(D, parts, { x, y: y[1 + i], size: S, anchor: "start", hidden: true });
      await show(D, [row.items[0]], { ms: 260, pause: 0 });
      await showTogether(D, row.items.slice(1), 420);
      const numbers = counts(D, bricksOf(row), { dy: M.count, start, hidden: true, tone: "blue" });
      start += numbers.length;
      row.numbers = numbers;
      middle[i] = row;
      await D.wait(300);
    }
    for (const row of middle) {
      for (const number of row.numbers) {
        await D.fadeIn(number, 220);
        await D.wait(120);
      }
    }
    await D.wait(300);
    const result = brickRow(D, ["=", "red^5"], { x, y: y[y.length - 1], size: S, anchor: "start", hidden: true });
    await show(D, result.items);
    cheer();
  },
  // the exponents added, the base stays
  async ({ board, cheer }) => {
    board({
      top: [task],
      lines: [[task, "=", "\\st{red}{2}^{\\st{blue}{3 + 2}}"], [`= ${power(5)}`]],
      result: [power(5)]
    }, { grey: true });
    cheer();
  },
  // the power worked out
  async ({ board, cheer }) => {
    board({
      top: ["\\st{purple}{2^5}"],
      lines: [["\\st{purple}{2^5}", "=", "\\st{purple}{2 · 2 · 2 · 2 · 2}"], ["= \\st{purple}{32}"]],
      result: ["\\st{purple}{32}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (the base stays, the exponents added, the power worked out)
  async ({ board, cheer }) => {
    board({
      top: ["\\st{red}{2}^3 · \\st{red}{2}^2"],
      lines: [["= 2^{\\st{blue}{3 + 2}}"], ["= \\st{purple}{2^5}"]],
      final: ["32"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
