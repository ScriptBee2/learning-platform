import { brickExplanation, cancelPairs, factors, pictureRows, show, showTogether } from "./bricks.js";
// Exponent 0. One task through the whole card: 7⁰ (the example of the rule card). Overview, derived by cancelling
// bricks: 3 bricks over 3 bricks, every pair cancels, 1 is left; the quotient rule gives red^(3−3) = red^0 for the
// same fraction, so red^0 = 1. Then the rule used on 7⁰: first the base checked (not 0), then the power is 1; the step
// ends in the box (one step only, so no "all together").
// Colors: base red (the brick), exponents blue, the 1 that is left green; cancelled bricks crossed out black (red is
// the base).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px).
// One layout sheet per stage: bricks (see bricks.js), y of the rows of the picture, its height; space: room after an
// exponent before a sign (long: 3−3, short: 0); narrow: the phone puts the long row in two.
const PC = {
  bricks: { w: 30, h: 18, gap: 7, sign: 20, bracket: 10, exp: 12, q: 24, line: 30 },
  space: { long: 16, short: 6 }, ys: [52, 176, 270], height: 300, narrow: false
};
const PHONE = {
  bricks: { w: 26, h: 15, gap: 5, sign: 17, bracket: 9, exp: 11, q: 24, line: 28 },
  space: { long: 14, short: 8 }, ys: [44, 152, 226, 292], height: 316, narrow: true
};

const one = { sign: "1", tone: "green" };
// base red, exponent blue
const task = "\\st{red}{7}^{\\st{blue}{0}}";

export default brickExplanation([
  // overview: 3 bricks over 3 bricks cancelled; the same fraction with exponents; both results are the same
  async ({ D, M, board, cheer }) => {
    const bricks = [{ top: factors(3), bottom: factors(3) }, "=", one];
    const powers = [{ top: ["red^3"], bottom: ["red^3"] }, "=", "red^3−3", { space: M.space.long }], zero = ["=", "red^0"];
    const same = ["red^0", { space: M.space.short }, "=", one];
    const rows = M.narrow ? [bricks, powers, zero, same] : [bricks, [...powers, ...zero], same];
    const drawn = pictureRows(D, board, rows, { size: M.bricks, ys: M.ys, height: M.height });
    const first = drawn[0];
    await show(D, first.items.slice(0, 1), { ms: 500, pause: 500 });
    await cancelPairs(D, first.items[0], { tone: "dark" });
    await showTogether(D, first.items.slice(1), 400);
    await D.wait(500);
    for (const row of drawn.slice(1)) {
      await showTogether(D, row.items, 400);
      await D.wait(500);
    }
    cheer();
  },
  // the rule used: the base is not 0, so the power is 1
  async ({ board, cheer }) => {
    board({
      top: [task],
      lines: [["\\st{red}{7} \\neq 0 ✓"], [task, "=", "\\st{green}{1}"]],
      final: ["1"]
    }, { grey: true });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
