import { brickExplanation, bricksOf, counts, pictureRows, show } from "./bricks.js";
// What is a power? One task through the whole card: 2³ (the example of the rule card). Overview: the bricks of the
// rule card (red³ = red · red · red, the bricks counted by the exponent). Then 2³ written as a chain of factors,
// multiplied from left to right, and all steps together in one piece.
// Colors: base red (the brick), exponent blue (it counts), the chain being multiplied purple (as the power in
// order-of-operations).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js); the overview is only the
// picture of the bricks (units = px), the last scene ends in the box.
// One layout sheet per stage: bricks (see bricks.js), y of the row, distance of the counting numbers, picture height.
const PC = { bricks: { w: 44, h: 24, gap: 10, sign: 26, bracket: 14, exp: 16, q: 34, line: 40 }, y: 36, count: 38, height: 100 };
const PHONE = { bricks: { w: 34, h: 19, gap: 6, sign: 20, bracket: 10, exp: 13, q: 24, line: 30 }, y: 32, count: 32, height: 86 };

const two = "\\st{red}{2}";
const power = "\\st{red}{2}^{\\st{blue}{3}}";

export default brickExplanation([
  // overview: red³ = red · red · red, one brick after the other, each with its number
  async ({ D, M, board, cheer }) => {
    const [row] = pictureRows(D, board, [["red^3", "=", "red", "·", "red", "·", "red"]], { size: M.bricks, ys: [M.y], height: M.height });
    await show(D, row.items.slice(0, 2));
    const numbers = counts(D, bricksOf(row).slice(1), { dy: M.count, hidden: true, tone: "blue" });
    const factors = row.items.slice(2);
    for (let i = 0; i < factors.length; i++) {
      const brick = factors[i].kind === "brick";
      await Promise.all([D.fadeIn(factors[i].node, 320), brick ? D.fadeIn(numbers[i / 2], 320) : null]);
      await D.wait(brick ? 260 : 80);
    }
    cheer();
  },
  // the power as a chain of factors
  async ({ board, cheer }) => {
    board({
      top: [power],
      lines: [[power, "=", `\\underbrace{${two} · ${two} · ${two}}_{\\st{blue}{3}}`]],
      result: [`${two} · ${two} · ${two}`]
    }, { grey: true });
    cheer();
  },
  // multiply from left to right
  async ({ board, cheer }) => {
    board({
      top: ["\\st{purple}{2 · 2 · 2}"],
      lines: [["\\st{purple}{2 · 2 · 2}", "=", "\\st{purple}{4 · 2}"], ["= \\st{purple}{8}"]],
      result: ["\\st{purple}{8}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (base on top, exponent in the chain, the chain being multiplied)
  async ({ board, cheer }) => {
    board({
      top: [`${two}^3`],
      lines: [["= \\underbrace{2 · 2 · 2}_{\\st{blue}{3}}"], ["= \\st{purple}{4 · 2}"]],
      final: ["8"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
