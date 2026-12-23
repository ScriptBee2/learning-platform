import { brickExplanation } from "./bricks.js";
import { rootPicture } from "./root-basics.js";
// Dividing roots, like multiplying, only as a fraction. One task through the whole card: √50 / √2 (one by one the
// roots do not work out, divided first they do). Overview with the bricks of root-basics (all red, like the rule
// cards): √(4 × 4 block) / √(2 × 2 block) = 4 bricks / 2 bricks = 2 bricks = √(2 × 2 block), so √16 / √4 = √4.
// Then both roots under one root, the fraction under the root worked out, the root taken, and all steps together.
// Colors: the two roots red (in the overview their bricks), the fraction under the root purple (in the overview the
// bricks of the quotient, the side 2 and its 2 × 2 square), taking the root green (as in root-basics).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (rootPicture, units = px); the other scenes are rows, the last ends in the box.
// Layout sheets: edge of a brick, gap between rows.
const SHEET = { pc: { root: { q: 26, rowGap: 22 } }, phone: { root: { q: 18, rowGap: 16 } } };

const roots = "\\dfrac{\\sqrt{50}}{\\sqrt{2}}";

export default brickExplanation([
  // overview: each root is the side of its square; side divided by side is the side of the 2 × 2 square
  async ({ D, M, board, cheer }) => {
    await rootPicture(D, board, P => [
      [P.fraction(P.root(P.block(4, 4)), P.root(P.block(2, 2))), P.eq(), P.fraction(P.row(4), P.row(2))],
      [P.eq(), P.row(2, "purple"), P.eq(), P.root(P.block(2, 2, "purple"))]
    ], M.root);
    cheer();
  },
  // both roots under one root
  async ({ board, cheer }) => {
    board({
      top: [`\\st{red}{${roots}}`],
      lines: [[`\\st{red}{${roots}}`, "=", "\\st{red}{\\sqrt{\\dfrac{50}{2}}}"]],
      result: ["\\st{red}{\\sqrt{\\dfrac{50}{2}}}"]
    }, { grey: true });
    cheer();
  },
  // the fraction under the root first
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\st{purple}{\\dfrac{50}{2}}}"],
      lines: [["\\st{purple}{\\dfrac{50}{2}}", "=", "\\st{purple}{50 : 2}"], ["= \\st{purple}{25}"]],
      result: ["\\sqrt{\\st{purple}{25}}"]
    }, { grey: true });
    cheer();
  },
  // the root: the factor that stands twice
  async ({ board, cheer }) => {
    board({
      top: ["\\st{green}{\\sqrt{25}}"],
      lines: [["\\st{green}{\\sqrt{25}}", "=", "\\st{green}{\\sqrt{5 · 5}}"], ["= \\st{green}{5}"]],
      result: ["\\st{green}{5}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [`\\st{red}{${roots}}`],
      lines: [["= \\sqrt{\\st{purple}{\\dfrac{50}{2}}}"], ["= \\st{green}{\\sqrt{25}}"]],
      final: ["5"]
    });
    cheer();
  }
], { accent: "purple", ...SHEET });
