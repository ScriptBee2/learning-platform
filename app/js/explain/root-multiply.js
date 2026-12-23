import { brickExplanation } from "./bricks.js";
import { rootPicture } from "./root-basics.js";
// Multiplying roots. One task through the whole card: √2 · √8 (one by one the roots do not work out, multiplied
// first they do). Overview with the bricks of root-basics (all red, like the rule cards):
// √(2 × 2 block) · √(2 × 2 block) = 2 bricks · 2 bricks = 4 bricks = √(4 × 4 block), so √4 · √4 = √16.
// Then both roots under one root, the product under the root worked out, the root taken, and all steps together.
// Colors: the two roots red (in the overview their bricks), the product under the root purple (in the overview the
// bricks of the product, the side 4 and its 4 × 4 square), taking the root green (as in root-basics).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (rootPicture, units = px); the other scenes are rows, the last ends in the box.
// Layout sheets: edge of a brick, gap between rows; narrow: the phone breaks the long first row.
const SHEET = { pc: { root: { q: 24, rowGap: 18 }, narrow: false }, phone: { root: { q: 20, rowGap: 16 }, narrow: true } };

const roots = "\\sqrt{2} · \\sqrt{8}";

export default brickExplanation([
  // overview: each root is the side of its square; the sides multiplied are the side of the 4 × 4 square
  async ({ D, M, board, cheer }) => {
    await rootPicture(D, board, P => {
      const left = [P.root(P.block(2, 2)), P.times(), P.root(P.block(2, 2))];
      const sides = [P.eq(), P.row(2), P.times(), P.row(2)];
      const end = [[P.eq(), P.row(4, "purple")], [P.eq(), P.root(P.block(4, 4, "purple"))]];
      return M.narrow ? [left, sides, ...end] : [[...left, ...sides], ...end];
    }, M.root);
    cheer();
  },
  // both roots under one root
  async ({ board, cheer }) => {
    board({
      top: [`\\st{red}{${roots}}`],
      lines: [[`\\st{red}{${roots}}`, "=", "\\st{red}{\\sqrt{2 · 8}}"]],
      result: ["\\st{red}{\\sqrt{2 · 8}}"]
    }, { grey: true });
    cheer();
  },
  // the product under the root first
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\st{purple}{2 · 8}}"],
      lines: [["\\st{purple}{2 · 8}", "=", "\\st{purple}{16}"]],
      result: ["\\sqrt{\\st{purple}{16}}"]
    }, { grey: true });
    cheer();
  },
  // the root: the factor that stands twice
  async ({ board, cheer }) => {
    board({
      top: ["\\st{green}{\\sqrt{16}}"],
      lines: [["\\st{green}{\\sqrt{16}}", "=", "\\st{green}{\\sqrt{4 · 4}}"], ["= \\st{green}{4}"]],
      result: ["\\st{green}{4}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [`\\st{red}{${roots}}`],
      lines: [["= \\sqrt{\\st{purple}{2 · 8}}"], ["= \\st{green}{\\sqrt{16}}"]],
      final: ["4"]
    });
    cheer();
  }
], { accent: "purple", ...SHEET });
