import { brickExplanation } from "./bricks.js";
import { rootPicture } from "./root-basics.js";
// Raising a root to a power. One task through the whole card: (√2)⁴ (the root alone does not work out, so the
// exponent goes under the root first). Overview with the bricks of root-basics (all red, like the rule cards):
// √(2 × 2 block) is the side, 2 bricks; the side to the 2 is the square again: (√▦)² = (▬▬)² = ▦. Root and power
// undo each other, so they may change places. Then the reason in rows: to the 4 is four factors √2, which go under
// one root (multiplying roots), so the exponent goes under the root; the product under the root worked out, the
// root taken, and all steps together in one piece.
// Colors: the root √2 red, the exponent blue (as in the powers), the product under the root purple, taking the root
// green (as in root-basics).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (rootPicture, units = px); the other scenes are rows, the last ends in the box.
// Layout sheets: edge of a brick, gap between rows.
const SHEET = { pc: { root: { q: 30, rowGap: 24 } }, phone: { root: { q: 22, rowGap: 16 } } };

const task = "\\left(\\st{red}{\\sqrt{2}}\\right)^{\\st{blue}{4}}";
const factors = "\\sqrt{2} · \\sqrt{2} · \\sqrt{2} · \\sqrt{2}";

export default brickExplanation([
  // overview: the side to the 2 is the square again
  async ({ D, M, board, cheer }) => {
    await rootPicture(D, board, P => [
      [P.paren("(", "Bigg"), P.root(P.block(2, 2)), P.paren(")", "Bigg"), P.exp("2", "blue"), P.eq(),
        P.paren("(", "big"), P.row(2), P.paren(")", "big"), P.exp("2", "blue")],
      [P.eq(), P.block(2, 2)]
    ], M.root);
    cheer();
  },
  // to the 4: four factors √2, then under one root (multiplying roots)
  async ({ board, cheer }) => {
    board({
      top: [task],
      lines: [[task, "=", `\\st{red}{${factors}}`], ["= \\st{red}{\\sqrt{2 · 2 · 2 · 2}}"]],
      result: ["\\st{red}{\\sqrt{2 · 2 · 2 · 2}}"]
    }, { grey: true });
    cheer();
  },
  // the product under the root first
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\st{purple}{2 · 2 · 2 · 2}}"],
      lines: [["\\st{purple}{2 · 2 · 2 · 2}", "=", "\\st{purple}{16}"]],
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
      top: [task],
      lines: [[`= \\st{red}{${factors}}`], ["= \\sqrt{\\st{purple}{2 · 2 · 2 · 2}}"], ["= \\st{green}{\\sqrt{16}}"]],
      final: ["4"]
    });
    cheer();
  }
], { accent: "purple", ...SHEET });
