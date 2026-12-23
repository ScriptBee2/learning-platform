import { brickExplanation, cancelPairs, factors, pictureRows, show, showTogether } from "./bricks.js";
// Negative exponent. One task through the whole card: 2^(−2) (the example of the rule card). Overview, derived by
// cancelling bricks: 2 bricks over 4 bricks, two pairs cancel, 1 over 2 bricks is left; the quotient rule gives
// red^(2−4) = red^(−2) for the same fraction, so red^(−2) = 1 / red². Then the reciprocal, the power in the
// denominator worked out, and all steps together in one piece.
// Colors: base red (the brick), exponents blue, the 1 that is left green, the power being worked out purple (as in
// order-of-operations); cancelled bricks crossed out black (red is the base).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px); the other scenes are rows, the last ends in the box.
// One layout sheet per stage: bricks (see bricks.js), y of the rows of the picture, its height; space: room after an
// exponent before a sign (long: 2−4, short: −2); narrow: the phone puts the long rows in two.
const PC = {
  bricks: { w: 30, h: 18, gap: 7, sign: 20, bracket: 10, exp: 12, q: 24, line: 30 },
  space: { long: 16, short: 6 }, ys: [52, 176, 290], height: 340, narrow: false
};
const PHONE = {
  bricks: { w: 24, h: 14, gap: 4, sign: 16, bracket: 8, exp: 10, q: 24, line: 26 },
  space: { long: 14, short: 8 }, ys: [44, 126, 212, 282, 356], height: 402, narrow: true
};

const one = { sign: "1", tone: "green" };
// base red, exponent blue
const task = "\\st{red}{2}^{\\st{blue}{-2}}";
const reciprocal = "\\dfrac{\\st{green}{1}}{\\st{red}{2}^{\\st{blue}{2}}}";

export default brickExplanation([
  // overview: 2 bricks over 4 bricks cancelled; the same fraction with exponents; both results are the same
  async ({ D, M, board, cheer }) => {
    const bricks = [{ top: factors(2), bottom: factors(4) }], left = ["=", { top: [one], bottom: factors(2) }];
    const powers = [{ top: ["red^2"], bottom: ["red^4"] }, "=", "red^2−4", { space: M.space.long }], minus = ["=", "red^−2"];
    const same = ["red^−2", { space: M.space.short }, "=", { top: [one], bottom: ["red^2"] }];
    const rows = M.narrow ? [bricks, left, powers, minus, same] : [[...bricks, ...left], [...powers, ...minus], same];
    const drawn = pictureRows(D, board, rows, { size: M.bricks, ys: M.ys, height: M.height });
    const first = drawn[0];
    await show(D, first.items.slice(0, 1), { ms: 500, pause: 500 });
    await cancelPairs(D, first.items[0], { tone: "dark" });
    await showTogether(D, [...first.items.slice(1), ...(M.narrow ? drawn[1].items : [])], 400);
    await D.wait(500);
    for (const row of drawn.slice(M.narrow ? 2 : 1)) {
      await showTogether(D, row.items, 400);
      await D.wait(500);
    }
    cheer();
  },
  // the reciprocal: the power without the minus in the denominator
  async ({ board, cheer }) => {
    board({ top: [task], lines: [[task, "=", reciprocal]], result: [reciprocal] }, { grey: true });
    cheer();
  },
  // the power in the denominator worked out
  async ({ board, cheer }) => {
    board({
      top: ["\\dfrac{1}{\\st{purple}{2^2}}"],
      lines: [["\\st{purple}{2^2}", "=", "\\st{purple}{2 · 2}"], ["= \\st{purple}{4}"]],
      result: ["\\dfrac{1}{\\st{purple}{4}}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (the exponent on top, the numerator 1 of the reciprocal, the power worked out); the base stays
  // black here (three rows, its card word is bold)
  async ({ board, cheer }) => {
    board({
      top: ["2^{\\st{blue}{-2}}"],
      lines: [["= \\dfrac{\\st{green}{1}}{2^2}"], ["= \\dfrac{1}{\\st{purple}{2 · 2}}"]],
      final: ["\\dfrac{1}{4}"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
