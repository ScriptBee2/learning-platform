import { brickExplanation, cancelPairs, factors, pictureRows, show, showTogether } from "./bricks.js";
// Same base, quotient. One task through the whole card: 3⁵ : 3² (the example of the rule card). Overview: red⁵ : red²
// as a fraction, one brick above and one below cancel each other, three are left: red³. Then the exponents
// subtracted, the power worked out, and all steps together in one piece.
// Colors: base red (the brick), exponents blue, the power being worked out purple (as in order-of-operations);
// cancelled bricks crossed out black (red is the base).
// The division sign is the one of the language (label "divided" on the bricks, the macro \div in the formulas).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px); the other scenes are rows, the last ends in the box.
// One layout sheet per stage: bricks (see bricks.js), y of the three rows of the picture, its height.
const PC = { bricks: { w: 36, h: 20, gap: 8, sign: 22, bracket: 12, exp: 14, q: 30, line: 34 }, ys: [30, 118, 206], height: 228 };
const PHONE = { bricks: { w: 26, h: 15, gap: 5, sign: 17, bracket: 9, exp: 11, q: 24, line: 28 }, ys: [26, 100, 174], height: 192 };

// base red, exponent blue
const power = n => `\\st{red}{3}^{\\st{blue}{${n}}}`;
const task = `${power(5)} \\div ${power(2)}`;

export default brickExplanation([
  // overview: red⁵ : red² as a fraction, the pairs cancelled one after the other, the bricks that are left
  async ({ D, M, board, cheer }) => {
    const [first, fraction, rest] = pictureRows(D, board, [
      ["red^5", D.t("divided"), "red^2"],
      ["=", { top: factors(5), bottom: factors(2) }],
      ["=", ...factors(3), "=", "red^3"]
    ], { size: M.bricks, ys: M.ys, height: M.height });
    await showTogether(D, first.items, 400);
    await D.wait(300);
    await show(D, fraction.items, { ms: 420, pause: 300 });
    await cancelPairs(D, fraction.items[1], { tone: "dark" });
    await showTogether(D, rest.items.slice(0, -2), 420);
    await D.wait(350);
    await show(D, rest.items.slice(-2));
    cheer();
  },
  // the exponents subtracted, the base stays
  async ({ board, cheer }) => {
    board({
      top: [task],
      lines: [[task, "=", "\\st{red}{3}^{\\st{blue}{5 - 2}}"], [`= ${power(3)}`]],
      result: [power(3)]
    }, { grey: true });
    cheer();
  },
  // the power worked out
  async ({ board, cheer }) => {
    board({
      top: ["\\st{purple}{3^3}"],
      lines: [["\\st{purple}{3^3}", "=", "\\st{purple}{3 · 3 · 3}"], ["= \\st{purple}{27}"]],
      result: ["\\st{purple}{27}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (the base stays, the exponents subtracted, the power worked out)
  async ({ board, cheer }) => {
    board({
      top: ["\\st{red}{3}^5 \\div \\st{red}{3}^2"],
      lines: [["= 3^{\\st{blue}{5 - 2}}"], ["= \\st{purple}{3^3}"]],
      final: ["27"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
